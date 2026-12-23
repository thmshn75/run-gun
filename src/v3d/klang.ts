import type { SpezialName } from './balance3d'
import type { Ereignis, EreignisArt } from './rechnung'

type Klangart = 'pling' | 'saeuleTreffer' | 'einheitFrei' | 'spezialTreffer' | 'bossTreffer' | 'sieg' | 'niederlage' | 'dauerfeuer'
type Klangteil = { dauer: number; pegel: number; ab?: number } & (
  { filter: BiquadFilterType; hz: number } |
  { form: OscillatorType; hz: number; bisHz?: number }
)

const klaenge: Record<Klangart, { startsProSekunde: number; teile: Klangteil[] }> = {
  pling: { startsProSekunde: 8, teile: [{ form: 'sine', hz: 880, bisHz: 1320, dauer: .08, pegel: .35 }] },
  saeuleTreffer: { startsProSekunde: 6, teile: [{ filter: 'highpass', hz: 3000, dauer: .06, pegel: .26 }] },
  einheitFrei: { startsProSekunde: 2, teile: [
    { filter: 'highpass', hz: 2200, dauer: .4, pegel: .41 },
    { form: 'sine', hz: 2100, bisHz: 1300, dauer: .16, pegel: .20 },
    { form: 'sine', hz: 1680, bisHz: 890, ab: .05, dauer: .20, pegel: .18 },
    { form: 'sine', hz: 1200, bisHz: 510, ab: .12, dauer: .28, pegel: .16 },
  ] },
  spezialTreffer: { startsProSekunde: 4, teile: [{ filter: 'lowpass', hz: 400, dauer: .35, pegel: .65 }] },
  bossTreffer: { startsProSekunde: 6, teile: [
    { form: 'square', hz: 220, dauer: .09, pegel: .24 },
    { filter: 'bandpass', hz: 2900, dauer: .09, pegel: .30 },
  ] },
  sieg: { startsProSekunde: 1, teile: [
    { form: 'sine', hz: 523.25, dauer: .18, pegel: .38 },
    { form: 'sine', hz: 659.25, ab: .18, dauer: .18, pegel: .38 },
    { form: 'sine', hz: 783.99, ab: .36, dauer: .18, pegel: .38 },
    { form: 'sine', hz: 1046.50, ab: .54, dauer: .35, pegel: .38 },
  ] },
  niederlage: { startsProSekunde: 1, teile: [
    { form: 'sine', hz: 392, dauer: .23, pegel: .38 },
    { form: 'sine', hz: 329.63, ab: .23, dauer: .23, pegel: .38 },
    { form: 'sine', hz: 261.63, ab: .46, dauer: .40, pegel: .38 },
  ] },
  dauerfeuer: { startsProSekunde: 10, teile: [{ filter: 'bandpass', hz: 1500, dauer: .025, pegel: .15 }] },
}

const ereignisKlang: Partial<Record<EreignisArt, Klangart>> = {
  eingesammelt: 'pling', vervielfacht: 'pling', saeuleTreffer: 'saeuleTreffer', einheitFrei: 'einheitFrei',
  spezialTreffer: 'spezialTreffer', bossTreffer: 'bossTreffer',
}

interface Stimme {
  art: Klangart
  ablauf: number
  quellen: AudioScheduledSourceNode[]
  knoten: AudioNode[]
}

const SPEICHERSCHLUESSEL = 'rg3d.ton.v1'
let an = true
try { an = globalThis.window?.localStorage.getItem(SPEICHERSCHLUESSEL) !== 'aus' } catch { /* Standard bleibt an. */ }

let kontext: AudioContext | undefined
let ausgang: GainNode | undefined
let rauschen: AudioBuffer | undefined
const stimmen = new Set<Stimme>()
const starts = new Map<Klangart, number[]>()
let endeGespielt = false
let letzteSpielzeit = 0

export function d9Aktiv(test: SpezialName | null): boolean { return test !== null }

export function istAn(): boolean { return an }

export function freischalten(): void {
  try {
    if (!kontext) {
      if (typeof AudioContext === 'undefined') return
      kontext = new AudioContext()
      const puffer = kontext.createBuffer(1, kontext.sampleRate, kontext.sampleRate)
      const daten = puffer.getChannelData(0)
      for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1
      const gesamt = kontext.createGain()
      gesamt.gain.value = .5
      const kompressor = kontext.createDynamicsCompressor()
      gesamt.connect(kompressor)
      kompressor.connect(kontext.destination)
      rauschen = puffer
      ausgang = gesamt
    }
    if (kontext.state !== 'running') void kontext.resume().catch(() => {})
  } catch { /* Ton ist optional. */ }
}

function istEndklang(art: Klangart): boolean { return art === 'sieg' || art === 'niederlage' }

function beende(stimme: Stimme, sofort: boolean): void {
  stimmen.delete(stimme)
  for (const quelle of stimme.quellen) {
    quelle.onended = null
    if (sofort) {
      try { quelle.stop() } catch { /* Quelle wurde noch nicht gestartet oder ist schon fertig. */ }
    }
  }
  for (const knoten of stimme.knoten) {
    try { knoten.disconnect() } catch { /* Übrige Knoten trotzdem freigeben. */ }
  }
}

export function stoppeAlle(endklangAusspielen = false): void {
  try {
    for (const stimme of stimmen) {
      if (endklangAusspielen && istEndklang(stimme.art)) stimme.ablauf -= letzteSpielzeit
      else beende(stimme, true)
    }
    letzteSpielzeit = 0
    starts.clear()
    endeGespielt = false
  } catch { /* Ton ist optional. */ }
}

export function pausiere(): void {
  try {
    for (const stimme of stimmen) beende(stimme, true)
    if (kontext) void kontext.suspend().catch(() => {})
  } catch { /* Ton ist optional. */ }
}

export function setzeAn(neu: boolean): void {
  try {
    an = neu
    if (!an) stoppeAlle()
    globalThis.window?.localStorage.setItem(SPEICHERSCHLUESSEL, an ? 'an' : 'aus')
  } catch { /* Der gewählte Wert gilt im Speicher weiter. */ }
}

function spieleTeil(ctx: AudioContext, ziel: GainNode, puffer: AudioBuffer, stimme: Stimme, teil: Klangteil, jetzt: number,
  fertig: () => void): void {
  const ab = jetzt + (teil.ab ?? 0)
  const bis = ab + teil.dauer
  const huelle = ctx.createGain()
  stimme.knoten.push(huelle)
  huelle.gain.setValueAtTime(0, ab)
  huelle.gain.linearRampToValueAtTime(teil.pegel, ab + .003)
  huelle.gain.exponentialRampToValueAtTime(.001, bis)
  huelle.connect(ziel)

  let quelle: AudioScheduledSourceNode
  if ('filter' in teil) {
    const geraeusch = ctx.createBufferSource()
    stimme.quellen.push(geraeusch)
    stimme.knoten.push(geraeusch)
    geraeusch.buffer = puffer
    const filter = ctx.createBiquadFilter()
    stimme.knoten.push(filter)
    filter.type = teil.filter
    filter.frequency.value = teil.hz
    geraeusch.connect(filter)
    filter.connect(huelle)
    quelle = geraeusch
  } else {
    const ton = ctx.createOscillator()
    stimme.quellen.push(ton)
    stimme.knoten.push(ton)
    ton.type = teil.form
    ton.frequency.setValueAtTime(teil.hz, ab)
    if (teil.bisHz !== undefined) ton.frequency.linearRampToValueAtTime(teil.bisHz, bis)
    ton.connect(huelle)
    quelle = ton
  }
  quelle.onended = fertig
  quelle.start(ab)
  quelle.stop(bis)
}

function starte(ctx: AudioContext, ziel: GainNode, puffer: AudioBuffer, art: Klangart, t: number): boolean {
  const klang = klaenge[art]
  const endklang = istEndklang(art)
  if (endklang && endeGespielt) return false
  const letzteStarts = starts.get(art) ?? []
  while (letzteStarts.length && letzteStarts[0] + 1 <= t) letzteStarts.shift()
  if (letzteStarts.length >= klang.startsProSekunde) return false

  const dauerfeuer = art === 'dauerfeuer'
  const letzterStart = letzteStarts.at(-1)
  if (dauerfeuer && letzterStart !== undefined && t < letzterStart + 1 / klang.startsProSekunde) return false
  const klasse = [...stimmen].filter(stimme => (stimme.art === 'dauerfeuer') === dauerfeuer)
  if (klasse.length >= (dauerfeuer ? 2 : 10)) {
    const aelteste = dauerfeuer ? undefined : klasse.find(stimme => !istEndklang(stimme.art))
    if (!aelteste) return false
    beende(aelteste, true)
  }

  const dauer = Math.max(...klang.teile.map(teil => (teil.ab ?? 0) + teil.dauer))
  const stimme: Stimme = { art, ablauf: t + dauer + .1, quellen: [], knoten: [] }
  stimmen.add(stimme)
  try {
    let offen = klang.teile.length
    const fertig = () => {
      try { if (--offen === 0) beende(stimme, false) } catch { /* Ton ist optional. */ }
    }
    const jetzt = ctx.currentTime
    for (const teil of klang.teile) spieleTeil(ctx, ziel, puffer, stimme, teil, jetzt, fertig)
  } catch {
    beende(stimme, true)
    return false
  }
  letzteStarts.push(t)
  starts.set(art, letzteStarts)
  if (endklang) endeGespielt = true
  return true
}

export function verarbeite(ereignisse: readonly Ereignis[], kontakt: boolean, t: number): void {
  try {
    letzteSpielzeit = t
    for (const stimme of stimmen) if (t >= stimme.ablauf) beende(stimme, true)
    if (!an || !kontext || kontext.state !== 'running' || !ausgang || !rauschen) return

    let anzahl = 0
    const ende = ereignisse.find(e => e.art === 'sieg' || e.art === 'niederlage')?.art
    if ((ende === 'sieg' || ende === 'niederlage') && starte(kontext, ausgang, rauschen, ende, t)) anzahl++
    for (const ereignis of ereignisse) {
      const art = ereignisKlang[ereignis.art]
      if (art && starte(kontext, ausgang, rauschen, art, t)) anzahl++
      if (anzahl === 4) return
    }
    if (kontakt) starte(kontext, ausgang, rauschen, 'dauerfeuer', t)
  } catch { /* Ton ist optional. */ }
}
