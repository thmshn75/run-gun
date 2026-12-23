import { BUEHNE, DARSTELLUNG, FIGUREN, LEVELS, type Level } from './balance3d'
import { neuerLauf, schritt, saeulenStartP, type Ereignis, type Trupp, type Zustand } from './rechnung'
import { glaetteX, kernX } from './steuerung'
import { saeulenZiele, type Welt } from './szene'
import { eisZahl } from './eis'
import type { SoldatEintrag, SoldatenBau } from './soldaten'
import { SoldatenMasse } from './soldaten'
import { BossBalken, BossTrefferZahlen, Muendungsblitze, ZahlAnzeige } from './anzeigen'
import { setzeSchildText } from './schilder'
import { Einsatzbilder, type PruefDiagnose } from './einsatzbilder'
import { ZAHL_HOEHEN, baueHorde, HordeLoecher } from './horde'
import * as THREE from 'three'
import { streckeZuWeltZ } from './ansicht'

export { Einsatzbilder, panzerSchusszeiten, PruefDiagnose, type HordeTreffer } from './einsatzbilder'
export { ZAHL_HOEHEN, HordeGasse, baueHorde, HordeLoecher } from './horde'

const SPUR_FOLGE = [4, 7, 1, 9, 2, 5, 0, 8, 3, 6] as const
type Sicht = {
  x: number
  soldaten: {
    nummer: number
    spur: number
    phase: number
    startX: number
  }[]
  vervielfachtUm?: number
}
export interface LaufSoldat {
  nummer: number
  pos: number
  x: number
  ziel: Trupp['ziel']
  vervielfacht: boolean
  k: number
  spur: number
  phase: number
  aufklappen: number
  startX?: number
}

export function formationsFiguren(T: number, bewegung: SoldatEintrag['bewegung'] = 'stehen'): SoldatEintrag[] {
  return Array.from({ length: Math.min(DARSTELLUNG.FORMATION_MAX, Math.max(0, Math.floor(T))) }, (_, i) => ({
    x: (i % 10 - 4.5) * .6, z: Math.floor(i / 10) * .7, dreh: 0, bewegung, phase: i % 8,
  }))
}

export function saeulenBlick(x: number, figurX: number, figurZ: number, saeuleZ: number): number {
  const dx = BUEHNE.SAEULE_X - x - figurX
  const dz = saeuleZ - figurZ
  return Math.atan2(-dx, -dz)
}

export function formationsBewegung(ereignisse: readonly Ereignis[]): SoldatEintrag['bewegung'] {
  return ereignisse.some(e => e.art === 'saeuleTreffer') ? 'schiessen' : 'stehen'
}

export function wandText(z: Zustand): string { return `×${z.kAktuell}` }

export function soldatenBlitzPunkt(pruefung: SoldatenBau['pruefung'], dreh = 0): THREE.Vector3 {
  const muendung = pruefung.muendung, richtung = pruefung.laufrichtung
  if (!Array.isArray(muendung) || !Array.isArray(richtung)) throw new Error('Soldaten-Mündung fehlt')
  return new THREE.Vector3(...muendung as [number, number, number])
    .addScaledVector(new THREE.Vector3(...richtung as [number, number, number]).normalize(), .1)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), dreh)
}

export class BlitzTakt {
  readonly enden: number[] = []
  private rest = 0
  schritt(dt: number, zeit: number, schiesst: boolean): number {
    for (let i = this.enden.length - 1; i >= 0; i--) if (this.enden[i] <= zeit) this.enden.splice(i, 1)
    if (!schiesst) {
      this.rest = 0
      return 0
    }
    this.rest += dt * DARSTELLUNG.BLITZE_PRO_SEKUNDE
    let neu = 0
    while (this.rest >= 1) {
      this.rest--
      if (this.enden.length < DARSTELLUNG.BLITZE_MAX) {
        this.enden.push(zeit + DARSTELLUNG.BLITZ_DAUER)
        neu++
      }
    }
    return neu
  }
}

// Ein Kernsoldat behält seine Spur und wird hinter der Wand als k Figuren gezeigt.
export function baueLaufSpuren(soldaten: readonly LaufSoldat[], faktor: number, max = DARSTELLUNG.TRUPPS_MAX, streckenSkala = 1): SoldatEintrag[] {
  const gruppen: SoldatEintrag[][] = []
  let anzahl = 0
  const gewicht = Math.max(1, Math.floor(faktor))
  // Bei voller Sichtgrenze fallen die ältesten Läufer zuerst weg; Paare bleiben ganz.
  for (let i = soldaten.length - 1; i >= 0; i--) {
    if (soldaten[i].nummer % gewicht !== 0) continue
    const s = soldaten[i], kopien = s.vervielfacht ? s.k : 1
    if (anzahl + kopien > max) break
    const spuren = 10
    const spur = s.spur
    const spurX = s.x + (spur - (spuren - 1) / 2) * .6
    const startX = s.startX ?? spurX
    const seitweg = THREE.MathUtils.clamp(spurX - startX, -s.pos * .5, s.pos * .5)
    const gruppe: SoldatEintrag[] = []
    for (let j = 0; j < kopien; j++) gruppe.push({
      x: startX + seitweg + (j - (kopien - 1) / 2) * .35 * s.aufklappen,
      z: streckeZuWeltZ(s.pos, streckenSkala), dreh: 0, bewegung: 'laufen',
      phase: (s.phase + j) % FIGUREN.SOLDAT_PHASENGRUPPEN,
    })
    gruppen.push(gruppe)
    anzahl += kopien
  }
  return gruppen.reverse().flat()
}

export function spurFaktor(soldaten: readonly LaufSoldat[], max = DARSTELLUNG.TRUPPS_MAX): number {
  let faktor = 1
  while (soldaten.reduce((n, s) => n + (s.nummer % faktor === 0 ? s.vervielfacht ? s.k : 1 : 0), 0) > max) faktor++
  return faktor
}
export function hatKontakt(z: Zustand): boolean {
  return z.F > 0 && (z.Z > 0 || (z.miniBoss.imFeld && z.miniBoss.B > 0) || (z.eliteBoss.imFeld && z.eliteBoss.B > 0))
}

export type BossZustand = 'weg' | 'laeuft' | 'kaempft' | 'stirbt'
// D6: Der Elite-Boss hat nur eine Bewegungsaufnahme; sein Tod wird gerechnet:
// 1,6 s nach hinten (weg von der Truppe) umkippen, dabei 0,8 m einsinken, nach 2,5 s weg.
export const ELITE_TOD = { KIPP_S: 1.6, DAUER_S: 2.5, SINKEN_M: .8, EXPLOSIONEN_S: [0, .45, 1] } as const
export function eliteSterben(alter: number): {
  kipp: number
  sinken: number
  sichtbar: boolean
} {
  const a = Math.min(1, Math.max(0, alter / ELITE_TOD.KIPP_S)), weich = a * a * (3 - 2 * a)
  return { kipp: -Math.PI / 2 * weich, sinken: ELITE_TOD.SINKEN_M * weich, sichtbar: alter < ELITE_TOD.DAUER_S }
}
export interface BossStand {
  zustand: BossZustand
  clip: string
  einmal: boolean
  sichtbar: boolean
  balken: boolean
  z: number
  todSeit: number
}
export function bossBewegung(vorher: BossStand, eingabe: {
  t: number
  y: number
  kontakt: boolean
  imFeld: boolean
  B: number
  todesDauer: number
}): BossStand {
  const { t, y, kontakt, imFeld, B, todesDauer } = eingabe
  if (vorher.zustand === 'stirbt') return t - vorher.todSeit >= Math.max(2, todesDauer)
    ? { ...vorher, zustand: 'weg', sichtbar: false, balken: false }
    : vorher
  if (vorher.zustand !== 'weg' && B <= 0) return { zustand: 'stirbt', clip: 'death_1', einmal: true, sichtbar: true, balken: false, z: vorher.z, todSeit: t }
  if (!imFeld || B <= 0 || y <= 0) return { zustand: 'weg', clip: 'walk', einmal: false, sichtbar: false, balken: false, z: -y - 1, todSeit: -Infinity }
  const kampf = kontakt
  return { zustand: kampf ? 'kaempft' : 'laeuft', clip: kampf ? 'attack_1' : 'walk', einmal: false, sichtbar: true, balken: true, z: -y - 1,
    todSeit: -Infinity }
}

export interface LaufDiag {
  frontBewegung: SoldatEintrag['bewegung']
  frontBlitze: number
  fallSoldatenAktiv: number
  fallSoldatenEntstanden: number
  bossZustand: BossZustand
}
export interface LaufDarstellung {
  zeige(z: Zustand, trupps: ReadonlyMap<Trupp, Sicht>, ereignisse: Ereignis[], dt: number, x: number): void
  nachlauf?(dt: number): void
  diag?(): Readonly<LaufDiag>
  setzeSeed?(seed: number): void
  gibFrei?(): void
}
const weltDarstellungen = new WeakMap<Welt, WeltDarstellung>()
const bossFarben = new WeakMap<THREE.Object3D, Map<THREE.MeshStandardMaterial, THREE.Color>>()
function originalBossFarben(objekt: THREE.Object3D): Map<THREE.MeshStandardMaterial, THREE.Color> {
  let farben = bossFarben.get(objekt)
  if (!farben) {
    farben = new Map()
    objekt.traverse(o => {
      if (o instanceof THREE.Mesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m instanceof THREE.MeshStandardMaterial)
        farben!.set(m, m.color.clone())
    })
    bossFarben.set(objekt, farben)
  }
  return farben
}
export class SpielLauf {
  zustand: Zustand
  x = 0
  private sichten = new Map<Trupp, Sicht>()
  private soldatNummer = 0
  private darstellung?: LaufDarstellung
  protokollFehler: string | null = null
  private basis!: {
    T: number
    miniBoss: number
    eliteBoss: number
  }
  private summen!: Record<
    'eingesammelt' | 'ausgesandt' | 'welle' | 'zombieGefallen' | 'spezialTreffer' | 'angekommenFront' | 'soldatGefallen' | 'miniBoss' | 'eliteBoss',
    number
  >
  private nachlaufZeit = 0
  constructor(level: Level = LEVELS[0], seed = Date.now(), darstellung?: LaufDarstellung) {
    this.zustand = neuerLauf(level, seed)
    this.darstellung = darstellung
    darstellung?.setzeSeed?.(seed)
    this.protokollNeuBasieren()
  }
  protokollNeuBasieren(): void {
    const z = this.zustand
    this.basis = { T: z.T, miniBoss: z.miniBoss.B, eliteBoss: z.eliteBoss.B }
    this.summen = { eingesammelt: 0, ausgesandt: 0, welle: z.Z, zombieGefallen: 0, spezialTreffer: 0, angekommenFront: z.F, soldatGefallen: 0, miniBoss: 0,
      eliteBoss: 0 }
    this.protokollFehler = null
  }
  private pruefe(ereignisse: readonly Ereignis[]): void {
    for (const e of ereignisse) {
      if (e.art === 'bossTreffer' && e.boss) this.summen[e.boss] += e.menge
      else if (e.art in this.summen) this.summen[e.art as keyof typeof this.summen] += e.menge
    }
    const z = this.zustand, s = this.summen
    const werte: [string, number, number][] = [
      ['T', this.basis.T + s.eingesammelt - s.ausgesandt, z.T],
      ['Z', s.welle - s.zombieGefallen - s.spezialTreffer, z.Z],
      ['F', s.angekommenFront - s.soldatGefallen, z.F],
      ['miniBoss.B', this.basis.miniBoss - s.miniBoss, z.miniBoss.B],
      ['eliteBoss.B', this.basis.eliteBoss - s.eliteBoss, z.eliteBoss.B],
    ]
    const diag = this.darstellung?.diag?.()
    if (diag) {
      werte.push(['Fall-Soldaten', s.soldatGefallen, diag.fallSoldatenEntstanden])
    }
    for (const [name, soll, ist] of werte) {
      const toleranz = 1e-6 * Math.max(1, Math.abs(soll))
      const zuViel = name.startsWith('Fall-') ? ist > soll + toleranz : Math.abs(ist - soll) > toleranz
      if (zuViel && this.protokollFehler === null) this.protokollFehler = `${z.t.toFixed(2)} s: ${name} Soll ${soll}, Ist ${ist}`
    }
  }
  schritt(dt: number, ziel: number | null, pausiert = false): Ereignis[] {
    if (pausiert || !Number.isFinite(dt) || dt <= 0) return []
    dt = Math.min(dt, 0.1)
    if (this.zustand.ergebnis !== 'laeuft') {
      if (this.nachlaufZeit < 3) {
        this.darstellung?.nachlauf?.(Math.min(dt, 3 - this.nachlaufZeit))
        this.nachlaufZeit += dt
      }
      return []
    }
    if (ziel !== null) this.x = glaetteX(this.x, ziel, dt)
    const vorherT = this.zustand.T
    const alt = new Set(this.zustand.trupps)
    const ereignisse = schritt(this.zustand, { x: kernX(this.x) }, dt)
    for (const trupp of this.zustand.trupps) {
      if (!alt.has(trupp)) this.sichten.set(trupp, { x: this.x, soldaten: Array.from({length: trupp.anzahl / trupp.k}, () => {
        const nummer = this.soldatNummer++
        return { nummer, spur: SPUR_FOLGE[nummer % SPUR_FOLGE.length], phase: nummer % FIGUREN.SOLDAT_PHASENGRUPPEN,
          startX: this.x + (nummer % Math.min(10, Math.max(1, Math.floor(vorherT))) - 4.5) * .6 }
      }) })
      else if (trupp.vervielfacht && this.sichten.get(trupp)?.vervielfachtUm === undefined) this.sichten.get(trupp)!.vervielfachtUm = this.zustand.t
    }
    for (const trupp of this.sichten.keys()) if (!this.zustand.trupps.includes(trupp)) this.sichten.delete(trupp)
    this.darstellung?.zeige(this.zustand, this.sichten, ereignisse, dt, this.x)
    this.pruefe(ereignisse)
    return ereignisse
  }
  gibLaufFrei(): void {
    this.darstellung?.gibFrei?.()
    this.sichten.clear()
  }
  get sichtzahlen() {
    return { formation: Math.min(Math.floor(this.zustand.T), 30), trupps: Math.min(50, this.zustand.trupps.reduce((n, t) => n + Math.min(t.anzahl, 10), 0)),
      front: Math.min(Math.floor(this.zustand.F), 40), zombies: Math.min(Math.ceil(this.zustand.Z), 600) }
  }
}

export class WeltDarstellung implements LaufDarstellung {
  private welt: Welt
  private vorgaenger?: WeltDarstellung
  private letzterStand?: {
    z: Zustand
    trupps: ReadonlyMap<Trupp, Sicht>
    x: number
  }
  private truppeZahl = new ZahlAnzeige()
  private frontZahl = new ZahlAnzeige()
  private hordeZahl = new ZahlAnzeige(1.8, 'ceil', '#6e1414')
  readonly bossTrefferZahlen = new BossTrefferZahlen()
  private miniBalken: BossBalken
  private eliteBalken: BossBalken
  private letzteSaeulenZahl: number | null = null
  private letzteSchildSaeule = -1
  private letzteHorde = -1
  private letzteLochVersion = -1
  private loecher = new HordeLoecher()
  private bossZiel = new THREE.Vector3()
  private bossPunkte = [new THREE.Vector3(), new THREE.Vector3()]
  private bossListe: (THREE.Vector3 | undefined)[] = [undefined, undefined]
  private letzteGasseVersion = -1
  private basisLaenge = 0
  private hordeZeit = -Infinity
  private tempo: number = DARSTELLUNG.SCHILDER_TEMPO_LANGSAM
  private plusOffset = 0
  private letzteSaeule = -1
  private saeulenStart = 0
  private saeulenVon: number[] = []
  private letzteT = -1
  private letzteF = -1
  private letzteTrupps = ''
  private figurFaktor = 1
  private faktorZeit = -Infinity
  private aufblenden: THREE.Sprite[]
  private aufblendTextur: THREE.CanvasTexture
  private aufblendMaterial: THREE.SpriteMaterial
  private letzterFaktor = NaN
  private drehAnteil = 0
  private letzteDrehung = NaN
  private letztesX = NaN
  private letzteBewegung: SoldatEintrag['bewegung'] = 'stehen'
  private blitzTakt = new BlitzTakt()
  private blitzPunkte: {
    ende: number
    pos: THREE.Vector3
  }[] = []
  private blitze = new Muendungsblitze(DARSTELLUNG.BLITZE_MAX)
  private frontBlitze = new Muendungsblitze(DARSTELLUNG.FRONT_BLITZE_MAX)
  readonly einsatz: Einsatzbilder
  private frontBlitzPunkte = Array.from({ length: DARSTELLUNG.FRONT_BLITZE_MAX }, () => new THREE.Vector3())
  private frontBlitzEnden = new Float64Array(DARSTELLUNG.FRONT_BLITZE_MAX)
  private frontBlitzAktiv = 0
  private frontBlitzRest = 0
  private frontFiguren: SoldatEintrag[] = []
  private letzteFrontBewegung: SoldatEintrag['bewegung'] = 'stehen'
  private fallSoldaten: SoldatenMasse
  private fallSoldatenListe: SoldatEintrag[] = []
  private fallSoldatenEnden = new Float64Array(DARSTELLUNG.FALL_SOLDATEN_MAX)
  private fallSoldatRest = 0
  private fallSoldatenGesamt = 0
  private uhr = 0
  private zufallZustand: number
  private bossStand: BossStand = { zustand: 'weg', clip: 'walk', einmal: false, sichtbar: false, balken: false, z: 0, todSeit: -Infinity }
  private bossBlitzBis = -Infinity
  private letzterBossBlitz = -Infinity
  private bossOriginal: Map<THREE.MeshStandardMaterial, THREE.Color>
  private wandPulsBis = -Infinity
  private glasBlitzBis = -Infinity
  private letzterGlasBlitz = -Infinity
  private bild = 0
  private blockZuordnung: number[] = []
  private saeulenZiele: number[] = []
  private letzteZahlZeit = -Infinity
  private readonly streckenSkala: number
  constructor(welt: Welt, seed = 12345, pruefDiagnose?: PruefDiagnose, level: Level = LEVELS[0], streckenSkala = 1) {
    this.streckenSkala = streckenSkala
    this.welt=welt
    const ziele = saeulenZiele(level, 0, welt.miniaturen, welt.saeulen.length)
    welt.saeulen.forEach((saeule, i) => {
      saeule.position.z = ziele[i]
      saeule.visible = i <= DARSTELLUNG.SAEULEN_VORSCHAU
      welt.saeulenBloecke[i].visible = saeule.visible
    })
    this.zufallZustand = seed >>> 0
    this.fallSoldaten = new SoldatenMasse(welt.soldatBau, DARSTELLUNG.FALL_SOLDATEN_MAX)
    this.einsatz = new Einsatzbilder(welt, streckenSkala)
    this.einsatz.pruefDiagnose = pruefDiagnose
    this.bossOriginal = originalBossFarben(welt.miniboss.objekt)
    this.eliteBasisY = welt.eliteboss.objekt.position.y
    this.setzeBossZurueck()
    this.miniBalken = new BossBalken(LEVELS[0].B_mini)
    this.eliteBalken = new BossBalken(LEVELS[0].B_elite)
    this.vorgaenger = weltDarstellungen.get(welt)
    weltDarstellungen.set(welt, this)
    this.setzeEisZurueck(level)
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 64
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 48px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`×${LEVELS[0].kStart}`, 64, 32)
    this.aufblendTextur = new THREE.CanvasTexture(canvas)
    this.aufblendMaterial = new THREE.SpriteMaterial({map:this.aufblendTextur,transparent:true,depthTest:false})
    this.aufblenden = Array.from({ length: 8 }, () => {
      const s = new THREE.Sprite(this.aufblendMaterial)
      s.visible = false
      s.scale.set(1.5, .75, 1)
      s.renderOrder = 11
      welt.scene.add(s)
      return s
    })
    welt.scene.add(this.truppeZahl.objekt, this.frontZahl.objekt, this.hordeZahl.objekt, this.miniBalken.objekt, this.eliteBalken.objekt)
    welt.scene.add(this.blitze.objekt, this.frontBlitze.objekt, this.fallSoldaten.gruppe, this.bossTrefferZahlen.objekt)
    welt.laufGruppen.push(this.truppeZahl.objekt, this.frontZahl.objekt, this.hordeZahl.objekt, this.miniBalken.objekt, this.eliteBalken.objekt,
      this.bossTrefferZahlen.objekt, this.blitze.objekt, this.frontBlitze.objekt, this.fallSoldaten.gruppe, ...this.aufblenden)
  }
  private zufall(): number {
    let n = this.zufallZustand = (this.zufallZustand + 0x6D2B79F5) >>> 0
    n = Math.imul(n ^ (n >>> 15), n | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
  setzeSeed(seed: number): void {
    this.zufallZustand = seed >>> 0
    this.einsatz.setzeSeed(seed)
  }
  private eliteTodSeit = -Infinity
  private eliteWarSichtbar = false
  private eliteExplosionen = 0
  private eliteBasisY = 0
  private truppeGefallen = false
  private niederlageSeit = -Infinity
  private niederlageHordeZ = 0
  private aktualisiereElite(): void {
    if (this.eliteTodSeit === -Infinity) return
    const boss = this.welt.eliteboss.objekt, alter = this.uhr - this.eliteTodSeit, s = eliteSterben(alter)
    while (this.eliteExplosionen < ELITE_TOD.EXPLOSIONEN_S.length && alter >= ELITE_TOD.EXPLOSIONEN_S[this.eliteExplosionen]) {
      this.einsatz.explosionen.starte(boss.position.clone().add(new THREE.Vector3((this.eliteExplosionen - 1) * .9, 1.6 + this.eliteExplosionen * .6, 0)), 3)
      this.eliteExplosionen++
    }
    boss.visible = s.sichtbar
    boss.rotation.x = s.kipp
    boss.position.y = this.eliteBasisY - s.sinken
    this.eliteBalken.objekt.visible = false
  }
  private setzeBossZurueck(): void {
    this.eliteTodSeit = -Infinity
    this.eliteWarSichtbar = false
    this.eliteExplosionen = 0
    this.truppeGefallen = false
    this.niederlageSeit = -Infinity
    this.welt.eliteboss.objekt.rotation.x = 0
    this.welt.eliteboss.objekt.position.y = this.eliteBasisY
    this.welt.miniboss.spiele('walk')
    this.welt.miniboss.objekt.visible = false
    this.bossOriginal.forEach((farbe, material) => material.color.copy(farbe))
    this.bossStand = { zustand: 'weg', clip: 'walk', einmal: false, sichtbar: false, balken: false, z: 0, todSeit: -Infinity }
    this.bossBlitzBis = this.letzterBossBlitz = -Infinity
  }
  diag(): Readonly<LaufDiag> {
    return { frontBewegung: this.letzteFrontBewegung, frontBlitze: this.frontBlitzAktiv, fallSoldatenAktiv: this.fallSoldatenListe.length,
      fallSoldatenEntstanden: this.fallSoldatenGesamt, bossZustand: this.bossStand.zustand }
  }
  setzeBild(bild: number): void { this.bild = bild }
  private ordneMiniaturen(level: Level, index: number): void {
    for (const mini of this.welt.miniaturen) mini.removeFromParent()
    const vergeben = new Set<THREE.Object3D>()
    for (let j = 0; j < this.welt.saeulen.length; j++) {
      const name = level.saeulen[(index + j) % level.saeulen.length]
      const mini = this.welt.miniaturen.find(m => m.name === `fahrzeug-${name}` && !vergeben.has(m))
      if (mini) {
        vergeben.add(mini)
        const i = this.blockZuordnung[j], block = this.welt.saeulenBloecke[i]
        block.add(mini)
        mini.visible = true
        this.welt.saeulenSchilder[i].position.y = (mini.userData.hoehe as number ?? 0) + .85
      }
    }
  }
  private setzeEisZurueck(level: Level = this.letzterStand?.z.level ?? LEVELS[0]): void {
    const w = this.welt
    w.eis.zuruecksetzen()
    this.blockZuordnung = w.saeulen.map((_, i) => i)
    this.saeulenZiele = saeulenZiele(level, 0, w.miniaturen, w.saeulen.length)
    w.saeulen.forEach((s, i) => {
      s.position.set(BUEHNE.SAEULE_X, 0, this.saeulenZiele[i])
      s.visible = true
      w.saeulenBloecke[i].visible = true
      w.saeulenBloecke[i].scale.setScalar(1)
      w.saeulenSchilder[i].visible = true
    })
    this.ordneMiniaturen(level, 0)
    w.saeulenBloecke.forEach((block, i) => w.eis.setzeMaterial(block, i === 0))
    w.eis.setzeAktiv(w.saeulenBloecke[0], 0)
    this.letzteSaeule = -1
    this.letzteSchildSaeule = -1
    this.letzteSaeulenZahl = null
  }
  private zeichneTafel(schild: THREE.Mesh, wert: number): void {
    const canvas = schild.userData.canvas as HTMLCanvasElement, ctx = canvas.getContext('2d')!
    const zahl = eisZahl(wert)
    ctx.clearRect(0, 0, 256, 128)
    ctx.fillStyle = '#142d39e8'
    ctx.fillRect(0, 0, 256, 94)
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    let px = 96
    ctx.font = `bold ${px}px system-ui`
    while (px > 30 && ctx.measureText(zahl).width > 238) ctx.font = `bold ${--px}px system-ui`
    ctx.fillText(zahl, 128, 56);
    ((schild.material as THREE.MeshBasicMaterial).map as THREE.CanvasTexture).needsUpdate = true
  }
  private tickeNeu(): void {
    let geaendert = false
    for (let i = this.fallSoldatenListe.length - 1; i >= 0; i--) if (this.fallSoldatenEnden[this.fallSoldatenListe[i].phase!] <= this.uhr) {
      this.fallSoldatenListe.splice(i, 1)
      geaendert = true
    }
    if (geaendert) this.fallSoldaten.setze(this.fallSoldatenListe)
    this.fallSoldaten.aktualisiere(this.uhr)
    let aktiv = 0
    for (let i = 0; i < this.frontBlitzAktiv; i++) if (this.frontBlitzEnden[i] > this.uhr) {
      this.frontBlitzPunkte[aktiv].copy(this.frontBlitzPunkte[i])
      this.frontBlitzEnden[aktiv++] = this.frontBlitzEnden[i]
    }
    this.frontBlitzAktiv = aktiv
    this.frontBlitze.setze(this.frontBlitzPunkte, this.welt.camera, aktiv)
    this.bossOriginal.forEach((farbe, material) => material.color.copy(farbe).multiplyScalar(this.uhr < this.bossBlitzBis ? 1.7 : 1))
    this.bossTrefferZahlen.schritt(this.uhr, this.welt.camera)
    if (this.bossStand.zustand === 'stirbt') this.aktualisiereBoss(null)
  }
  nachlauf(dt: number): void {
    this.uhr += Math.max(0, dt)
    this.tickeNeu()
    this.einsatz.nachlauf(dt)
    this.loecher.schritt(dt)
    this.aktualisiereElite()
    const stand = this.letzterStand?.z
    if (stand?.ergebnis === 'niederlage' && !this.truppeGefallen) {
      this.truppeGefallen = true
      this.niederlageSeit = this.uhr - Math.max(0, dt)
      this.niederlageHordeZ = this.welt.zombieMasse.gruppe.position.z
      this.welt.truppe.setze(formationsFiguren(stand.T, 'fallen').map(e => ({ ...e, start: this.uhr })))
    }
    if (stand?.ergebnis === 'niederlage') this.welt.truppe.aktualisiere(this.uhr)
    if (stand?.ergebnis === 'niederlage') this.welt.zombieMasse.gruppe.position.z = this.niederlageHordeZ + 4 * Math.min(1,
      (this.uhr - this.niederlageSeit) / 1.5)
    this.welt.eis.aktualisiere(dt, this.bild)
    if (stand) {
      if (this.streckenSkala !== 1) this.uebertrageEinschlaege(stand)
      this.aktualisiereHorde(stand)
    }
  }
  private aktualisiereHorde(z: Zustand): number {
    const zombies = z.y <= 0 && z.ergebnis !== 'niederlage' ? 0 : Math.min(DARSTELLUNG.HORDE_MAX, Math.ceil(z.Z))
    if (this.basisLaenge) this.loecher.passeAn(this.basisLaenge)
    if ((zombies !== this.letzteHorde || this.loecher.version !== this.letzteLochVersion || this.einsatz.gasse.version !== this.letzteGasseVersion)
      && this.uhr - this.hordeZeit >= .1) {
      const gebaut = baueHorde(zombies, this.loecher.indizes, this.einsatz.gasse)
      this.welt.zombieMasse.setze(gebaut.eintraege)
      this.basisLaenge = gebaut.basisLaenge
      this.letzteHorde = zombies
      this.hordeZeit = this.uhr
      this.letzteLochVersion = this.loecher.version
      this.letzteGasseVersion = this.einsatz.gasse.version
    }
    return zombies
  }
  private aktualisiereBoss(z: Zustand | null): void {
    const alt = this.bossStand
    const neu = bossBewegung(alt, { t: this.uhr, y: z?.y ?? 0, kontakt: z ? hatKontakt(z) : false, imFeld: z?.miniBoss.imFeld ?? false,
      B: z?.miniBoss.B ?? 0, todesDauer: 2 })
    if (neu.zustand !== alt.zustand) this.welt.miniboss.spiele(neu.clip, neu.einmal)
    this.bossStand = neu
    this.welt.miniboss.objekt.visible = neu.sichtbar
    this.welt.miniboss.objekt.position.z = streckeZuWeltZ(-neu.z, this.streckenSkala)
    this.miniBalken.objekt.visible = neu.balken
  }
  private uebertrageEinschlaege(z: Zustand): void {
    const treffListe = this.einsatz.nimmTreffer()
    if (!treffListe.length) return
    const sichtbar = z.y <= 0 && z.ergebnis !== 'niederlage' ? 0 : Math.min(DARSTELLUNG.HORDE_MAX, Math.ceil(z.Z))
    if (!this.basisLaenge) this.basisLaenge = baueHorde(sichtbar, this.loecher.indizes, this.einsatz.gasse).basisLaenge
    const gruppenZ = this.welt.zombieMasse.gruppe.position.z
    for (const treffer of treffListe) this.loecher.treffer(sichtbar, gruppenZ, treffer.punkt, treffer.menge, treffer.radius, this.basisLaenge,
      this.einsatz.gasse)
  }
  zeige(z: Zustand, trupps: ReadonlyMap<Trupp, Sicht>, ereignisse: Ereignis[], dt: number, x: number): void {
    this.letzterStand = { z, trupps, x }
    this.miniBalken.setzeMaximum(z.level.B_mini)
    this.eliteBalken.setzeMaximum(z.level.B_elite)
    const w = this.welt
    const t = z.t
    this.uhr += dt
    this.bossListe[0] = w.miniboss.objekt.visible ? this.bossPunkte[0].copy(w.miniboss.objekt.position).add(this.bossZiel.set(0, 1.5, 0)) : undefined
    this.bossListe[1] = w.eliteboss.objekt.visible ? this.bossPunkte[1].copy(w.eliteboss.objekt.position).add(this.bossZiel.set(0, 1.5, 0)) : undefined
    const horde = w.zombieMasse.gruppe
    if (z.ergebnis === 'niederlage' && this.niederlageSeit === -Infinity) this.niederlageHordeZ = horde.position.z
    horde.position.z = z.ergebnis === 'niederlage' ? this.niederlageHordeZ : streckeZuWeltZ(z.y, this.streckenSkala)
    this.einsatz.abgleichen(z, ereignisse, dt, this.bossListe[0] ?? this.bossListe[1], this.bossListe, horde.position.z)
    this.loecher.schritt(dt)
    this.uebertrageEinschlaege(z)
    if (z.kAktuell !== this.letzterFaktor) {
      this.letzterFaktor = z.kAktuell
      setzeSchildText(w.wand, { breite: 2 * BUEHNE.MITTE_HALB, hoehe: BUEHNE.WAND_HOEHE, text: wandText(z), farbe: BUEHNE.WAND_FARBE })
    }
    if (ereignisse.some(e => e.art === 'wandStufe')) this.wandPulsBis = t + .4
    const pulsRest = this.wandPulsBis - t
    const puls = pulsRest > 0 ? Math.sin(Math.PI * (1 - pulsRest / .4)) : 0
    w.wand.scale.setScalar(1 + .08 * puls)
    const wandFront = w.wand.getObjectByName('schild-vorderseite')
    if (wandFront instanceof THREE.Mesh && wandFront.material instanceof THREE.MeshBasicMaterial)
      wandFront.material.color.setScalar(pulsRest > .32 ? 1.7 : 1)
    const gesammelt = ereignisse.some(e => e.art === 'eingesammelt')
    const soll = gesammelt ? DARSTELLUNG.SCHILDER_TEMPO_SCHNELL : DARSTELLUNG.SCHILDER_TEMPO_LANGSAM
    this.tempo += Math.max(-DARSTELLUNG.SCHILDER_BESCHLEUNIGUNG * dt, Math.min(DARSTELLUNG.SCHILDER_BESCHLEUNIGUNG * dt, soll - this.tempo))
    this.plusOffset = (this.plusOffset + this.tempo * dt) % BUEHNE.PLUS_ABSTAND
    w.plusSchilder.forEach((schild,i) => {
      schild.position.z = -(i + 1) * BUEHNE.PLUS_ABSTAND + this.plusOffset
      schild.visible = schild.position.z < 0
      schild.scale.setScalar(gesammelt && schild.position.z > -1 ? 1.1 : 1)
    })
    this.truppeZahl.setze(z.T, t)
    this.truppeZahl.objekt.position.set(x, 2.8, 1)
    this.frontZahl.setze(z.F, t)
    this.frontZahl.objekt.position.set(0, ZAHL_HOEHEN.front, streckeZuWeltZ(Math.max(1, z.y - 2.5), this.streckenSkala))
    const formation = Math.min(DARSTELLUNG.FORMATION_MAX, Math.floor(z.T))
    const schiesst = formationsBewegung(ereignisse) === 'schiessen'
    this.drehAnteil = THREE.MathUtils.clamp(this.drehAnteil + (schiesst ? 1 : -1) * dt / .3, 0, 1)
    const bewegung = schiesst ? 'schiessen' : 'stehen'
    if (formation !== this.letzteT || this.drehAnteil !== this.letzteDrehung || bewegung !== this.letzteBewegung || (this.drehAnteil > 0
      && x !== this.letztesX)) {
      w.truppe.setze(formationsFiguren(z.T, bewegung).map(e => ({ ...e, dreh: saeulenBlick(x, e.x, e.z, this.saeulenZiele[0]) * this.drehAnteil })))
      this.letzteT = formation
      this.letzteDrehung = this.drehAnteil
      this.letztesX = x
      this.letzteBewegung = bewegung
    }
    w.truppe.gruppe.position.x = x
    this.blitzPunkte = this.blitzPunkte.filter(b => b.ende > t)
    const neueBlitze = this.blitzTakt.schritt(dt, t, schiesst && formation > 0)
    for (let i = 0; i < neueBlitze; i++) {
      const figur = formationsFiguren(z.T)[Math.floor(this.zufall() * formation)]
      const dreh = saeulenBlick(x, figur.x, figur.z, this.saeulenZiele[0]) * this.drehAnteil
      const pos = soldatenBlitzPunkt(w.soldatBau.pruefung, dreh).add(new THREE.Vector3(x + figur.x,0,figur.z))
      this.blitzPunkte.push({ ende: t + DARSTELLUNG.BLITZ_DAUER, pos })
    }
    this.blitze.setze(this.blitzPunkte.map(b => b.pos), w.camera)
    const front = Math.min(DARSTELLUNG.FRONT_MAX,Math.floor(z.F))
    const frontBewegung = hatKontakt(z) ? 'schiessen' : 'stehen'
    if (front !== this.letzteF || frontBewegung !== this.letzteFrontBewegung) {
      this.frontFiguren = Array.from({length:front},(_,i):SoldatEintrag=>({x:(i%10-4.5)*.6,z:Math.floor(i/10)*.7,dreh:0,bewegung:frontBewegung,phase:i%8}))
      w.front.setze(this.frontFiguren)
      this.letzteF = front
      this.letzteFrontBewegung = frontBewegung
    }
    w.front.gruppe.position.z = streckeZuWeltZ(Math.max(3.1, z.y - 1.5), this.streckenSkala)
    let soldatNeuBild = 0
    if (frontBewegung === 'schiessen' && front > 0) {
      this.frontBlitzRest += dt * DARSTELLUNG.FRONT_BLITZE_PRO_SEKUNDE
      const blitz = soldatenBlitzPunkt(w.soldatBau.pruefung)
      while (this.frontBlitzRest >= 1) {
        this.frontBlitzRest--
        if (this.frontBlitzAktiv < DARSTELLUNG.FRONT_BLITZE_MAX) {
          const f = this.frontFiguren[Math.floor(this.zufall() * front)]
          const i = this.frontBlitzAktiv++
          this.frontBlitzPunkte[i].set(f.x + blitz.x, blitz.y, w.front.gruppe.position.z + f.z + blitz.z)
          this.frontBlitzEnden[i] = this.uhr + .06
        }
      }
    } else this.frontBlitzRest = 0
    if (z.y > 0 && z.ergebnis === 'laeuft') {
      for (const e of ereignisse) {
        if (e.art === 'soldatGefallen') {
          this.fallSoldatRest += e.menge
          const anzahl = Math.floor(this.fallSoldatRest)
          this.fallSoldatRest -= anzahl
          let neu = Math.min(anzahl, DARSTELLUNG.FALL_SOLDATEN_MAX - this.fallSoldatenListe.length, 2 - soldatNeuBild)
          while (neu-- > 0) {
            let phase = 0
            while (this.fallSoldatenListe.some(s => s.phase === phase)) phase++
            const platz = this.frontFiguren[Math.floor(this.zufall() * Math.min(front, 10))]
            if (!platz) break
            this.fallSoldatenListe.push({ x: platz.x, z: w.front.gruppe.position.z + platz.z, dreh: 0, bewegung: 'fallen', phase, start: this.uhr })
            this.fallSoldatenEnden[phase] = this.uhr + Math.max(1.2, w.soldatBau.dauer.fallen + .4)
            this.fallSoldatenGesamt++
            soldatNeuBild++
          }
          this.fallSoldaten.setze(this.fallSoldatenListe)
        }
      }
    }
    const laufSoldaten: LaufSoldat[] = []
    for (const [trupp,sicht] of trupps) {
      const zielX = trupp.pos < z.level.wand ? sicht.x : 0
      sicht.x += Math.max(-8*dt,Math.min(8*dt,zielX-sicht.x))
      if (trupp.ziel === 'front') sicht.x = Math.max(-2.8, Math.min(2.8, sicht.x))
      const pos = Math.min(trupp.pos,Math.max(1,z.y-1.5))
      if (trupp.pos >= Math.max(1,z.y-1.5)) continue
      for (const soldat of sicht.soldaten) laufSoldaten.push({nummer:soldat.nummer, pos, x:sicht.x, ziel:trupp.ziel, vervielfacht:trupp.vervielfacht,
        k:trupp.k, spur:soldat.spur, phase:soldat.phase, startX:soldat.startX,
        aufklappen:sicht.vervielfachtUm === undefined ? 1 : Math.min(1, Math.max(0, (t-sicht.vervielfachtUm)/.3))})
    }
    if (t-this.faktorZeit >= 2) {
      this.figurFaktor = Math.max(this.figurFaktor, spurFaktor(laufSoldaten))
      this.faktorZeit = t
    }
    const sichtbar = baueLaufSpuren(laufSoldaten, this.figurFaktor, DARSTELLUNG.TRUPPS_MAX, this.streckenSkala)
    const frische = laufSoldaten.filter(s => s.aufklappen < 1)
    this.aufblenden.forEach((sprite, i) => {
      const soldat = frische[i]
      sprite.visible = !!soldat
      if (soldat) sprite.position.set(soldat.x, 3.2, streckeZuWeltZ(soldat.pos, this.streckenSkala))
    })
    const key = sichtbar.map(e=>`${e.x},${e.z},${e.phase}`).join(';')
    if (key !== this.letzteTrupps) {
      w.laufTrupp.setze(sichtbar)
      this.letzteTrupps = key
    }
    const zombies = this.aktualisiereHorde(z)
    this.hordeZahl.objekt.visible=z.y>0&&z.Z>0
    if (this.hordeZahl.objekt.visible) this.hordeZahl.setze(z.Z,t)
    this.hordeZahl.objekt.position.set(FIGUREN.ZOMBIE_X_MAX+.6, ZAHL_HOEHEN.horde, streckeZuWeltZ(z.y - 1, this.streckenSkala))
    this.aktualisiereBoss(z)
    if (ereignisse.some(e => e.art === 'bossTreffer' && e.boss === 'miniBoss') && this.uhr - this.letzterBossBlitz >= 1 / 3) {
      this.letzterBossBlitz = this.uhr
      this.bossBlitzBis = this.uhr + .1
    }
    if (this.miniBalken.objekt.visible) this.miniBalken.setze(z.miniBoss.B,t)
    this.miniBalken.objekt.position.set(w.miniboss.objekt.position.x,FIGUREN.MINIBOSS_HOEHE+.5,w.miniboss.objekt.position.z)
    const eliteLebt=z.y>0&&z.eliteBoss.imFeld&&z.eliteBoss.B>0
    if (!eliteLebt && this.eliteWarSichtbar && z.eliteBoss.B <= 0 && this.eliteTodSeit === -Infinity) {
      this.eliteTodSeit = this.uhr
      this.eliteExplosionen = 0
    }
    this.eliteWarSichtbar=eliteLebt
    const spalten=Math.floor((FIGUREN.ZOMBIE_X_MAX-FIGUREN.ZOMBIE_X_MIN)/FIGUREN.ZOMBIE_SPALTENABSTAND)+1
    if(this.eliteTodSeit===-Infinity){
      w.eliteboss.objekt.visible=eliteLebt
      w.eliteboss.objekt.position.z=streckeZuWeltZ(z.y, this.streckenSkala)-(zombies?Math.ceil(zombies/spalten)*FIGUREN.ZOMBIE_REIHENABSTAND+2:0)
    }
    this.eliteBalken.objekt.visible=w.eliteboss.objekt.visible&&this.eliteTodSeit===-Infinity
    this.aktualisiereElite()
    if (this.eliteBalken.objekt.visible) this.eliteBalken.setze(z.eliteBoss.B,t)
    this.eliteBalken.objekt.position.set(w.eliteboss.objekt.position.x,FIGUREN.ELITEBOSS_HOEHE+.5,w.eliteboss.objekt.position.z)
    for (const e of ereignisse) if (e.art === 'bossTreffer' && e.boss && e.menge > 0) {
      const boss = e.boss === 'miniBoss' ? w.miniboss.objekt : w.eliteboss.objekt
      const hoehe = e.boss === 'miniBoss' ? FIGUREN.MINIBOSS_HOEHE : FIGUREN.ELITEBOSS_HOEHE
      this.bossTrefferZahlen.treffer(e.boss, e.menge, this.uhr, boss.position.clone().add(new THREE.Vector3(0, hoehe + .7, 0)))
    }
    const fall = ereignisse.some(e => e.art === 'einheitFrei')
    const treffer = !fall && ereignisse.some(e => e.art === 'saeuleTreffer') && t - this.letzterGlasBlitz >= .2
    if (treffer) {
      this.letzterGlasBlitz = t
      this.glasBlitzBis = t + .08
      const aktiv = w.saeulenBloecke[this.blockZuordnung[0]]
      if (aktiv) w.eis.trefferSplitter(new THREE.Box3().setFromObject(aktiv).getCenter(new THREE.Vector3()), this.bild)
    }
    w.eis.treffer.color.copy(w.eis.grundfarbe).lerp(w.eis.blitzfarbe, t < this.glasBlitzBis ? .65 : 0)
    if (z.saeulenIndex !== this.letzteSaeule) {
      if (this.letzteSaeule >= 0 && fall) {
        const alt = this.blockZuordnung.shift()!
        const block = w.saeulenBloecke[alt]
        w.eis.zerspringe(new THREE.Box3().setFromObject(block).getCenter(new THREE.Vector3()), this.bild)
        block.visible = false
        w.saeulenSchilder[alt].visible = false
        this.blockZuordnung.push(alt)
        this.saeulenZiele = saeulenZiele(z.level, z.saeulenIndex, w.miniaturen, w.saeulen.length)
        w.saeulen[alt].position.z = this.saeulenZiele.at(-1)!
        block.scale.setScalar(.3)
        w.eis.treffer.color.copy(w.eis.grundfarbe)
        this.ordneMiniaturen(z.level, z.saeulenIndex)
        w.eis.setzeAktiv(w.saeulenBloecke[this.blockZuordnung[0]], z.saeulenIndex)
      } else {
        this.ordneMiniaturen(z.level, z.saeulenIndex)
        this.saeulenZiele = saeulenZiele(z.level, z.saeulenIndex, w.miniaturen, w.saeulen.length)
      }
      this.saeulenVon = this.blockZuordnung.map(i => w.saeulen[i].position.z)
      this.saeulenStart = this.uhr
      this.letzteSaeule = z.saeulenIndex
      this.letzteSchildSaeule = -1
      w.saeulenBloecke.forEach((block, i) => w.eis.setzeMaterial(block, i === this.blockZuordnung[0]))
    }
    const anteil = Math.min(1, (this.uhr - this.saeulenStart) / .6)
    this.blockZuordnung.forEach((i, j) => {
      const saeule = w.saeulen[i]
      const ziel = this.saeulenZiele[j]
      saeule.position.z = THREE.MathUtils.lerp(this.saeulenVon[j] ?? ziel, ziel, anteil)
      if (j === w.saeulen.length - 1 && w.saeulenBloecke[i].scale.x < 1) {
        w.saeulenBloecke[i].visible = true
        w.saeulenBloecke[i].scale.setScalar(anteil >= 1 - 1e-9 ? 1 : .3 + .7 * anteil)
        w.saeulenSchilder[i].visible = anteil >= 1 - 1e-9
      }
      w.saeulenSchilder[i].quaternion.copy(w.camera.quaternion)
    })
    w.eis.risse(z.P ?? 0, z.PStart ?? 0)
    w.eis.aktualisiere(dt, this.bild)
    const zahl = z.P === null ? null : Math.ceil(z.P)
    if (z.saeulenIndex !== this.letzteSchildSaeule || (zahl !== this.letzteSaeulenZahl && t - this.letzteZahlZeit >= .1)) {
      this.blockZuordnung.forEach((i, j) => this.zeichneTafel(w.saeulenSchilder[i], j === 0 ? z.P ?? 0 : saeulenStartP(z.level, z.saeulenIndex + j)))
      this.letzteSchildSaeule = z.saeulenIndex
      this.letzteSaeulenZahl = zahl
      this.letzteZahlZeit = t
    }
    this.tickeNeu()
  }
  gibFrei():void {
    this.einsatz.gibFrei()
    this.loecher.zuruecksetzen()
    this.setzeBossZurueck()
    this.truppeZahl.gibFrei()
    this.frontZahl.gibFrei()
    this.hordeZahl.gibFrei()
    this.miniBalken.gibFrei()
    this.eliteBalken.gibFrei()
    this.bossTrefferZahlen.gibFrei()
    this.aufblenden.forEach(s=>s.removeFromParent())
    this.aufblendMaterial.dispose()
    this.aufblendTextur.dispose()
    this.blitze.gibFrei()
    this.frontBlitze.gibFrei()
    this.fallSoldaten.gruppe.removeFromParent()
    this.fallSoldaten.gibNetzeFrei()
    this.welt.wand.scale.setScalar(1)
    this.setzeEisZurueck()
    this.welt.scene.remove(this.truppeZahl.objekt, this.frontZahl.objekt, this.hordeZahl.objekt, this.miniBalken.objekt, this.eliteBalken.objekt)
    this.welt.laufGruppen = this.welt.laufGruppen.filter(
      obj => obj !== this.truppeZahl.objekt && obj !== this.frontZahl.objekt && obj !== this.hordeZahl.objekt && obj !== this.miniBalken.objekt
        && obj !== this.eliteBalken.objekt && obj !== this.bossTrefferZahlen.objekt && obj !== this.blitze.objekt && obj !== this.frontBlitze.objekt
        && obj !== this.fallSoldaten.gruppe && !this.aufblenden.includes(obj as THREE.Sprite))
    if (weltDarstellungen.get(this.welt) === this) {
      if (this.vorgaenger) {
        weltDarstellungen.set(this.welt, this.vorgaenger)
        this.vorgaenger.einsatz.zuruecksetzen()
        this.vorgaenger.loecher.zuruecksetzen()
        if (this.vorgaenger.letzterStand) {
          this.vorgaenger.letzteT = this.vorgaenger.letzteF = this.vorgaenger.letzteHorde = -1
          this.vorgaenger.letzteFrontBewegung = 'stehen'
          this.vorgaenger.hordeZeit = -Infinity
          this.vorgaenger.letzteTrupps = ''
          this.vorgaenger.letzterFaktor = NaN
          this.vorgaenger.setzeEisZurueck()
          this.vorgaenger.letzteSaeule = -1
          this.vorgaenger.eliteTodSeit = -Infinity
          this.vorgaenger.eliteWarSichtbar = false
          this.vorgaenger.truppeGefallen = false
          this.welt.eliteboss.objekt.rotation.x = 0
          this.welt.eliteboss.objekt.position.y = this.vorgaenger.eliteBasisY
          this.vorgaenger.letzteSchildSaeule = -1
          this.vorgaenger.uhr = 0
          this.vorgaenger.fallSoldatRest = 0
          this.vorgaenger.fallSoldatenGesamt = 0
          this.vorgaenger.frontBlitzAktiv = this.vorgaenger.frontBlitzRest = 0
          this.vorgaenger.frontBlitze.setze(this.vorgaenger.frontBlitzPunkte, this.welt.camera, 0)
          this.vorgaenger.fallSoldatenListe.length = 0
          this.vorgaenger.fallSoldaten.setze([])
          this.vorgaenger.setzeBossZurueck()
          const { z, trupps, x } = this.vorgaenger.letzterStand
          this.vorgaenger.zeige(z, trupps, [], 0, x)
        }
      } else weltDarstellungen.delete(this.welt)
    }
  }
}
