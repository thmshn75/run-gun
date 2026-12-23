import { DARSTELLUNG, FAHRZEUGE, type Ablauf, type FahrzeugName } from './balance3d'
import { phaseBei, gesamtDauer, type AktiveEinheit, type Ereignis, type Zustand } from './rechnung'
import type { Welt } from './szene'
import { Explosionen, Muendungsblitze, Rauchwolken } from './anzeigen'
import { baueFeldFahrzeug } from './fahrzeuge'
import { MECHA_ACHSEN, mechaPose } from './mecha'
import { HordeGasse, baueHorde } from './horde'
import * as THREE from 'three'
import { streckeZuWeltZ } from './ansicht'

function letztePhase(ablauf: Ablauf, art: Ablauf[number]['art']) { return [...ablauf].reverse().find(phase => phase.art === art) }
export function panzerSchusszeiten(ablauf: Ablauf): {
  zeit: number
  feuer: number
  phaseIndex: number
}[] {
  let start = 0, feuer = 0
  const zeiten: {
    zeit: number
    feuer: number
    phaseIndex: number
  }[] = []
  for (const [phaseIndex, phase] of ablauf.entries()) {
    if (phase.art === 'feuer') {
      zeiten.push({ zeit: start + .25, feuer, phaseIndex }, { zeit: start + .65, feuer, phaseIndex })
      feuer++
    }
    start += phase.dauer
  }
  return zeiten
}
type FeldStand = {
  gruppe: THREE.Group
  name: FahrzeugName
  halt1: number
  halt2?: number
  schneiseZ?: number
  gasseBegonnen?: boolean
  abgang: number
  abgangPos?: THREE.Vector3
  abgangKurs?: number
  schuss: number
  schussUhr: number
  rest: number
  ziel?: THREE.Vector3
  zielPhase?: number
  offsetX: number
  kreisVersatz: number
  bossSchuss: number
  bossExplosionen: Set<string>
  letzteZiele: THREE.Vector3[]
  raketenSalven?: number
  feuert?: boolean
}
type Rakete = {
  start: THREE.Vector3
  ziel: THREE.Vector3
  alter: number
  menge: number
  bilder: number
  puffs: number
}
export type HordeTreffer = {
  punkt: THREE.Vector3
  menge: number
  radius: number
}

type PruefSchuss = {
  name: 'haubitze' | 'panzer'
  nummer: number
  t: number
  zeit: number
  blitzId: number
  explosionId: number
  blitzBilder: number
  explosionsBilder: number
  laengstesBild: number
  programmeVorher: number
  neueProgramme: number
}
export class PruefDiagnose {
  private schuesse: PruefSchuss[] = []
  private letzteBilder: {
    zeit: number
    dauer: number
  }[] = []
  private zeit = 0
  private programmeVorher = 0
  private programmeNachZweitem: number | null = null
  readonly vorwaermen: boolean
  constructor(vorwaermen: boolean) { this.vorwaermen = vorwaermen }
  vorBild(zeit: number, programmeVorher: number): void {
    this.zeit = zeit
    this.programmeVorher = programmeVorher
  }
  schuss(name: 'haubitze' | 'panzer', nummer: number, t: number, blitzId: number, explosionId: number): void {
    const letzte = this.letzteBilder.filter(b => this.zeit - b.zeit <= 500)
    this.schuesse.push({ name, nummer, t, zeit: this.zeit, blitzId, explosionId, blitzBilder: 0, explosionsBilder: 0,
      laengstesBild: Math.max(0, ...letzte.map(b => b.dauer)), programmeVorher: this.programmeVorher, neueProgramme: 0 })
  }
  bild(zeit: number, dauer: number, programme: number, bilder: Einsatzbilder): void {
    this.letzteBilder.push({ zeit, dauer })
    this.letzteBilder = this.letzteBilder.filter(b => zeit - b.zeit <= 500)
    for (const s of this.schuesse) {
      if (zeit - s.zeit <= 500) s.laengstesBild = Math.max(s.laengstesBild, dauer)
      if (zeit >= s.zeit) {
        if (bilder.blitzAktiv(s.blitzId)) s.blitzBilder++
        if (bilder.explosionen.istAktiv(s.explosionId)) s.explosionsBilder++
        if (zeit - s.zeit <= 500) s.neueProgramme = Math.max(s.neueProgramme, programme - s.programmeVorher)
      }
    }
    const zweiter = this.schuesse.find(s => s.name === 'haubitze' && s.nummer === 2)
    if (zweiter && zeit - zweiter.zeit >= 1000 && this.programmeNachZweitem === null) this.programmeNachZweitem = programme
  }
  get anzahl(): number { return this.schuesse.length }
  get programmZahlen(): readonly [number | null, number | null] {
    return [this.schuesse.find(s => s.name === 'haubitze' && s.nummer === 1)?.programmeVorher ?? null, this.programmeNachZweitem]
  }
  text(): string {
    const [vor, nach] = this.programmZahlen
    return this.schuesse.map(s =>
      `${s.name === 'haubitze' ? 'Haubitze' : 'Panzer'} Schuss ${s.nummer} · t ${s.t.toFixed(2)} s` +
      ` · Blitz ${s.blitzBilder} Bilder · Explosion ${s.explosionsBilder} Bilder · laengstes Bild ${Math.round(s.laengstesBild)} ms` +
      ` · neue Programme ${s.neueProgramme} · Vorwaermen ${this.vorwaermen ? 'an' : 'aus'}`
    ).join('\n') + (vor === null ? '' : `\nProgramme vor Schuss 1: ${vor} · 1 s nach Schuss 2: ${nach ?? 'ausstehend'}`)
  }
}

export class Einsatzbilder {
  private welt: Welt
  readonly explosionen = new Explosionen()
  readonly blitze = new Muendungsblitze(4)
  readonly rauch = new Rauchwolken()
  // Acht wiederverwendete Instanzen für überlappende Salven; inaktive Matrizen haben Skalierung null.
  readonly raketen = new THREE.InstancedMesh(new THREE.ConeGeometry(.15, .68, 6), new THREE.MeshBasicMaterial({ color: '#d03920' }), 8)
  private laufGeometrie = new THREE.CylinderGeometry(.035, .035, .38, 6)
  private laufMaterial = new THREE.MeshStandardMaterial({ color: '#252b30', metalness: 0, roughness: .8 })
  private raketenFlug: (Rakete | null)[] = Array(8).fill(null)
  private wartendeRaketen: Rakete[] = []
  private raketenMatrix = new THREE.Matrix4()
  private raketenPunkt = new THREE.Vector3()
  private raketenRauchPunkt = new THREE.Vector3()
  private raketenTangente = new THREE.Vector3()
  private raketenBogen = new THREE.Vector3()
  private raketenDrehung = new THREE.Quaternion()
  private raketenAchse = new THREE.Vector3(0, 1, 0)
  private raketenSkala = new THREE.Vector3(1, 1, 1)
  private fahrzeuge = new Map<AktiveEinheit, FeldStand>()
  private blitzPunkte: {
    id: number
    pos: THREE.Vector3
    rest: number
    dauer: number
    durchmesser: number
    klein: boolean
    bilder?: number
  }[] = []
  private blitzPositionen: THREE.Vector3[] = []
  private blitzGroessen: number[] = []
  private blitzHelligkeiten: number[] = []
  private naechsterBlitz = 0
  pruefDiagnose?: PruefDiagnose
  private treffer: HordeTreffer[] = []
  private offeneTreffer: Ereignis[] = []
  private zufallZustand = 1
  private wegwerf = new THREE.Vector3()
  private rotorUhr = 0
  readonly gasse = new HordeGasse()
  private readonly streckenSkala: number
  constructor(welt: Welt, streckenSkala = 1) {
    this.streckenSkala = streckenSkala
    this.welt = welt
    this.raketen.count = 0
    welt.scene.add(this.explosionen.objekt, this.blitze.objekt, this.rauch.objekt, this.raketen)
    welt.laufGruppen.push(this.explosionen.objekt, this.blitze.objekt, this.rauch.objekt, this.raketen)
  }
  setzeSeed(seed: number): void { this.zufallZustand = (seed ^ 0x9e3779b9) >>> 0 }
  private zufall(): number {
    let n = this.zufallZustand = (this.zufallZustand + 0x6D2B79F5) >>> 0
    n = Math.imul(n ^ (n >>> 15), n | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
  private schussTiefe(z: Zustand, haubitze: boolean): number {
    const sichtbar = z.y <= 0 ? 0 : Math.min(DARSTELLUNG.HORDE_MAX, Math.ceil(z.Z))
    const aufstellung = baueHorde(sichtbar, new Set()).eintraege
    const tiefe = aufstellung.length ? -Math.min(...aufstellung.map(e => e.z)) : 0
    const nah = Math.max(haubitze ? 4.5 : 4, .4 * tiefe)
    const fern = Math.max(6, .85 * tiefe)
    return nah + (fern - nah) * this.zufall()
  }
  nimmTreffer(): HordeTreffer[] { return this.treffer.splice(0) }
  get anzahl(): number { return this.fahrzeuge.size }
  schuesse(a: AktiveEinheit): number { return this.fahrzeuge.get(a)?.schuss ?? 0 }
  letzteZiele(a: AktiveEinheit): readonly THREE.Vector3[] { return this.fahrzeuge.get(a)?.letzteZiele ?? [] }
  private muendung(stand: FeldStand): THREE.Vector3 {
    const p = FAHRZEUGE[stand.name].MUENDUNG
    stand.gruppe.updateMatrixWorld(true)
    return stand.gruppe.localToWorld(this.wegwerf.set(p[0], p[1], p[2]).clone().multiplyScalar(FAHRZEUGE[stand.name].SPIEL_SKALA))
  }
  private mechaPunkt(stand: FeldStand, links: boolean, rakete: boolean, nummer = 0): THREE.Vector3 {
    stand.gruppe.updateMatrixWorld(true)
    const x = (links ? -1 : 1) * (rakete ? .7 : 1.15) + (rakete ? (nummer % 2 ? .1 : -.1) : 0)
    return stand.gruppe.localToWorld(new THREE.Vector3(x, rakete ? 3.95 : 2.65, rakete ? -.35 : -1.15))
  }
  private starteRaketen(stand: FeldStand, z: Zustand, menge: number, gruppenZ: number): void {
    const tiefe = this.schussTiefe(z, true)
    const ziel = new THREE.Vector3((this.zufall() - .5) * 2.5, .2, gruppenZ - tiefe)
    for (let i = 0; i < 4; i++) {
      const slot = this.raketenFlug.findIndex(r => r === null)
      const punkt = ziel.clone().add(new THREE.Vector3((i % 2 ? 1 : -1) * .55, 0, i < 2 ? -.5 : .5))
      const start = this.mechaPunkt(stand, i < 2, true, i)
      const rakete = { start, ziel: punkt, alter: 0, menge: menge / 4, bilder: 0, puffs: 0 }
      if (slot < 0) this.wartendeRaketen.push(rakete)
      else this.raketenFlug[slot] = rakete
      if (this.blitzPunkte.length >= 4) this.blitzPunkte.splice(Math.max(0, this.blitzPunkte.findIndex(b => b.klein)), 1)
      this.blitzPunkte.push({ id: ++this.naechsterBlitz, pos: start.clone(), rest: .12, dauer: .12, durchmesser: .8, klein: false, bilder: 0 })
      this.rauch.starte(start, 1, 2.4, .9, .75)
      stand.letzteZiele.push(punkt.clone())
    }
  }
  private setzeMecha(stand: FeldStand, zeit: number, laufend: boolean): void {
    const p = mechaPose(zeit, laufend), rumpf = stand.gruppe.getObjectByName('rumpf')
    if (!rumpf) return
    rumpf.position.y = p.rumpfY
    rumpf.rotation.z = THREE.MathUtils.degToRad(p.rumpfPendel)
    for (const [seite, bein] of [['l', p.links], ['r', p.rechts]] as const) {
      const o = stand.gruppe.getObjectByName(`oberschenkel_${seite}`)
      const u = stand.gruppe.getObjectByName(`unterschenkel_${seite}`)
      const f = stand.gruppe.getObjectByName(`fuss_${seite}`)
      const achse = (werte: readonly [number, number, number]) => new THREE.Vector3(...werte).normalize()
      if (o) o.quaternion.setFromAxisAngle(achse(MECHA_ACHSEN.huefte), THREE.MathUtils.degToRad(bein.huefte))
      if (u) u.quaternion.setFromAxisAngle(achse(seite === 'l' ? MECHA_ACHSEN.knieL : MECHA_ACHSEN.knieR), THREE.MathUtils.degToRad(bein.knie))
      if (f) f.quaternion.setFromAxisAngle(achse(MECHA_ACHSEN.knoechel), THREE.MathUtils.degToRad(bein.fuss))
    }
  }
  private baueMechaLaeufe(gruppe: THREE.Group): void {
    for (const links of [true, false]) {
      const rotator = new THREE.Group()
      rotator.name = links ? 'mecha-lauf-l' : 'mecha-lauf-r'
      rotator.position.set(links ? -1.15 : 1.15, 2.65, -1.15)
      for (let i = 0; i < 3; i++) {
        const lauf = new THREE.Mesh(this.laufGeometrie, this.laufMaterial)
        const winkel = i * 2 * Math.PI / 3
        lauf.position.set(Math.cos(winkel) * .11, Math.sin(winkel) * .11, -.2)
        lauf.rotation.x = Math.PI / 2
        lauf.layers.set(1)
        rotator.add(lauf)
      }
      gruppe.add(rotator)
    }
  }
  blitzAktiv(id: number): boolean { return this.blitze.objekt.count > 0 && this.blitzPunkte.some(b => b.id === id) }
  private schiesse(stand: FeldStand, ziel: THREE.Vector3, durchmesser: number, menge = 0, radius = 0, t = 0, mechaSeite?: boolean): void {
    stand.schuss++
    stand.letzteZiele.push(ziel.clone())
    const werte = DARSTELLUNG.FAHRZEUG_BLITZ[stand.name]
    const klein = stand.name === 'humvee' || stand.name === 'hubschrauber' || stand.name === 'mecha'
    if (this.blitzPunkte.length >= 4 && !klein) {
      const index = this.blitzPunkte.findIndex(b => b.klein)
      this.blitzPunkte.splice(index >= 0 ? index : 0, 1)
    }
    let blitzId = -1
    if (this.blitzPunkte.length < 4) {
      const richtung = new THREE.Vector3(0, 0, -1)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), FAHRZEUGE[stand.name].FELD_DREHUNG * Math.PI / 180)
        .applyQuaternion(stand.gruppe.getWorldQuaternion(new THREE.Quaternion()))
      blitzId = ++this.naechsterBlitz
      const pos = stand.name === 'mecha' ? this.mechaPunkt(stand, mechaSeite ?? true, false) : this.muendung(stand)
      this.blitzPunkte.push({ id: blitzId, pos: pos.addScaledVector(richtung, .3 * werte.durchmesser), rest: werte.dauer, dauer: werte.dauer,
        durchmesser: werte.durchmesser, klein, bilder: 0 })
    }
    const explosionId = stand.name === 'mecha' ? -1 : this.explosionen.starte(ziel, durchmesser)
    if (stand.name === 'haubitze' || stand.name === 'panzer') this.pruefDiagnose?.schuss(stand.name, stand.schuss, t, blitzId, explosionId)
    if (menge > 0) this.treffer.push({ punkt: ziel.clone(), menge, radius })
  }
  private entferne(a: AktiveEinheit, stand: FeldStand): void {
    stand.gruppe.removeFromParent()
    this.welt.laufGruppen = this.welt.laufGruppen.filter(o => o !== stand.gruppe)
    this.fahrzeuge.delete(a)
  }
  private ticke(dt: number): void {
    this.rotorUhr += Math.max(0, dt)
    this.explosionen.schritt(dt, this.welt.camera)
    let sichtbar = false
    for (let i = 0; i < this.raketenFlug.length; i++) {
      const rakete = this.raketenFlug[i]
      if (!rakete) {
        this.raketen.setMatrixAt(i, this.raketenMatrix.makeScale(0, 0, 0))
        continue
      }
      rakete.alter += Math.max(0, dt)
      rakete.bilder++
      const anteil = Math.min(1, rakete.alter / .6)
      const punkt = this.raketenPunkt.copy(rakete.start).lerp(rakete.ziel, anteil)
      punkt.y += 3 * 4 * anteil * (1 - anteil)
      while (rakete.puffs < 7 && anteil >= (rakete.puffs + 1) / 8) {
        const spur = ++rakete.puffs / 8
        const pos = this.raketenRauchPunkt.copy(rakete.start).lerp(rakete.ziel, spur)
        pos.y += 12 * spur * (1 - spur)
        this.rauch.starte(pos, .45, .9, .7, .6)
      }
      const tangent = this.raketenTangente.copy(rakete.ziel).sub(rakete.start)
        .add(this.raketenBogen.set(0, 12 * (1 - 2 * anteil), 0)).normalize()
      this.raketenDrehung.setFromUnitVectors(this.raketenAchse, tangent)
      this.raketenMatrix.compose(punkt, this.raketenDrehung, this.raketenSkala)
      this.raketen.setMatrixAt(i, this.raketenMatrix)
      sichtbar = true
      if (anteil === 1 && rakete.bilder >= 3) {
        this.explosionen.starte(rakete.ziel, 4)
        this.treffer.push({ punkt: rakete.ziel.clone(), menge: rakete.menge, radius: 2 })
        this.raketenFlug[i] = null
      }
    }
    this.raketen.count = sichtbar ? 8 : 0
    this.raketen.instanceMatrix.needsUpdate = true
    this.rauch.schritt(dt, this.welt.camera)
    while (this.wartendeRaketen.length) {
      const slot = this.raketenFlug.findIndex(r => r === null)
      if (slot < 0) break
      this.raketenFlug[slot] = this.wartendeRaketen.shift()!
    }
    this.blitzPositionen.length = 0
    this.blitzGroessen.length = 0
    this.blitzHelligkeiten.length = 0
    for (let i = this.blitzPunkte.length - 1; i >= 0; i--) {
      const blitz = this.blitzPunkte[i]
      const bilder = blitz.bilder ?? 0
      if (bilder > 0) blitz.rest -= dt
      blitz.bilder = bilder + 1
      if (blitz.rest <= 0 && blitz.bilder > 3) this.blitzPunkte.splice(i, 1)
      else {
        const anteil = blitz.rest > 0 ? blitz.rest / blitz.dauer : .2
        this.blitzPositionen.push(blitz.pos)
        this.blitzGroessen.push(blitz.durchmesser * (.6 + .4 * anteil))
        this.blitzHelligkeiten.push(anteil)
      }
    }
    this.blitze.setze(this.blitzPositionen, this.welt.camera, this.blitzPositionen.length, this.blitzGroessen, this.blitzHelligkeiten)
    for (const stand of this.fahrzeuge.values()) if (stand.name === 'hubschrauber') {
      stand.gruppe.getObjectByName('rotor')?.rotation.set(0, this.rotorUhr * 8 * Math.PI, 0)
      stand.gruppe.getObjectByName('heckrotor')?.rotation.set(this.rotorUhr * 12 * Math.PI, 0, 0)
    }
    for (const stand of this.fahrzeuge.values()) if (stand.name === 'mecha') {
      stand.gruppe.getObjectByName('mecha-lauf-l')?.rotation.set(0, 0, stand.feuert ? this.rotorUhr * 20 : 0)
      stand.gruppe.getObjectByName('mecha-lauf-r')?.rotation.set(0, 0, stand.feuert ? -this.rotorUhr * 20 : 0)
    }
    for (const [a, stand] of this.fahrzeuge) if (stand.abgang >= 0) {
      stand.abgang += dt
      const dauer = stand.name === 'panzer' ? .6 : stand.name === 'hubschrauber' ? 1 : .8
      stand.gruppe.scale.setScalar(Math.max(0, 1 - stand.abgang / dauer))
      const p = stand.abgangPos!
      if ((stand.name === 'panzer' || stand.name === 'humvee') && stand.schneiseZ !== undefined) {
        const start = stand.name === 'panzer' ? stand.halt2! : stand.halt1
        const schneiseDauer = letztePhase(a.ablauf, 'schneise')?.dauer ?? 1
        stand.gruppe.position.z = p.z - (start - stand.schneiseZ) / schneiseDauer * Math.min(stand.abgang, dauer)
      }
      else if (stand.name === 'hubschrauber') stand.gruppe.position.set(p.x + 12 * Math.min(stand.abgang, dauer) * -Math.sin(stand.abgangKurs!),
        p.y + 3 * Math.min(stand.abgang, dauer), p.z - 12 * Math.min(stand.abgang, dauer) * Math.cos(stand.abgangKurs!))
      if (stand.abgang >= dauer) this.entferne(a, stand)
    }
  }
  private erweitereGasse(bugZ: number, gruppenZ: number): void {
    // Die Rückrechnung nutzt Kern-Einheiten, das Hordenraster behält seine Weltmeter.
    const tiefe = (gruppenZ - bugZ) / this.streckenSkala
    this.gasse.erweitere(streckeZuWeltZ(tiefe, this.streckenSkala))
  }
  abgleichen(z: Zustand, ereignisse: readonly Ereignis[], dt: number, bossPunkt?: THREE.Vector3, bossPunkte?: readonly (THREE.Vector3 | undefined)[],
    gruppenZ = streckeZuWeltZ(z.y, this.streckenSkala)): void {
    this.gasse.schritt(dt, ereignisse.some(e => e.art === 'welle'))
    for (const a of z.aktiv) {
      if (!this.fahrzeuge.has(a)) {
        const name = a.einheit, bau = this.welt.fahrzeuge?.[name]
        if (!bau) continue
        const gruppe = baueFeldFahrzeug(bau, name)
        if (name === 'mecha') this.baueMechaLaeufe(gruppe)
        const boden = name !== 'hubschrauber'
        const belegte = [...this.fahrzeuge.values()].filter(s => s.name !== 'hubschrauber' && s.abgang < 0).map(s => s.offsetX)
        const offsetX = boden ? (belegte.includes(0) ? belegte.includes(2) ? -2 : 2 : 0) : 0
        const kreisVersatz = !boden && [...this.fahrzeuge.values()].some(s => s.name === 'hubschrauber' && s.abgang < 0) ? Math.PI : 0
        gruppe.position.set(offsetX, name === 'hubschrauber' ? 9 : 0, 10)
        this.welt.scene.add(gruppe)
        this.welt.laufGruppen.push(gruppe)
        const halt1 = streckeZuWeltZ(name === 'mecha' ? (5 + Math.max(5, z.y)) / 2
          : 5 + FAHRZEUGE[name].LAENGE * FAHRZEUGE[name].SPIEL_SKALA / 2 + 1, this.streckenSkala)
        const phase = phaseBei(a, a.verstrichen)
        const geplant = name === 'panzer' ? panzerSchusszeiten(a.ablauf).filter(s => s.zeit <= a.verstrichen + 1e-9).length : 0
        const stand: FeldStand = { gruppe, name, halt1, abgang: -1, schuss: geplant, schussUhr: 0, rest: 0, offsetX, kreisVersatz, bossSchuss: 0,
          bossExplosionen: new Set(), letzteZiele: [], raketenSalven: 0 }
        this.fahrzeuge.set(a, stand)
        if (phase.art === 'schneise' && (name === 'panzer' || name === 'humvee')) {
          this.gasse.beginne(offsetX, FAHRZEUGE[name].SCHNEISE_HALB)
          stand.gasseBegonnen = true
        }
      }
    }
    for (const [a, stand] of this.fahrzeuge) {
      if (stand.abgang >= 0) continue
      const phase = phaseBei(a, a.verstrichen)
      const vorher = a.ablauf.slice(0, phase.index)
      const fahrtenVorher = vorher.filter(p => p.art === 'fahrt').length
      const letzteFahrt = !a.ablauf.slice(phase.index + 1).some(p => p.art === 'fahrt')
      if (stand.name === 'mecha') {
        stand.feuert = phase.art === 'feuer'
        if (phase.art === 'fahrt' && fahrtenVorher === 0) stand.gruppe.position.z = THREE.MathUtils.lerp(10, stand.halt1, phase.anteil)
        else if (phase.art === 'fahrt' && letzteFahrt) stand.gruppe.position.z = THREE.MathUtils.lerp(stand.halt1, 10, phase.anteil)
        else stand.gruppe.position.z = stand.halt1
        this.setzeMecha(stand, phase.art === 'fahrt' && letzteFahrt && fahrtenVorher > 0 ? -phase.lokal : phase.lokal, phase.art === 'fahrt')
      } else if (stand.name === 'hubschrauber') {
        const theta = 2 * Math.PI * phase.lokal / FAHRZEUGE.hubschrauber.KREIS_S + stand.kreisVersatz
        const mitte = streckeZuWeltZ(z.y + 5, this.streckenSkala), r = FAHRZEUGE.hubschrauber.KREIS_RADIUS
        if (phase.art === 'fahrt') {
          stand.gruppe.position.set(THREE.MathUtils.lerp(0, r * Math.cos(stand.kreisVersatz), phase.anteil),
            THREE.MathUtils.lerp(9, FAHRZEUGE.hubschrauber.FLUGHOEHE, phase.anteil),
            THREE.MathUtils.lerp(10, mitte - r * Math.sin(stand.kreisVersatz), phase.anteil))
          const dx = r * Math.cos(stand.kreisVersatz)
          const dz = mitte - r * Math.sin(stand.kreisVersatz) - 10
          const kursFahrt = Math.atan2(-dx, -dz)
          const blend = Math.max(0, (phase.lokal - 1.6) / .4)
          stand.gruppe.rotation.y = kursFahrt + Math.atan2(Math.sin(stand.kreisVersatz - kursFahrt), Math.cos(stand.kreisVersatz - kursFahrt)) * blend
        } else {
          stand.gruppe.position.set(r * Math.cos(theta), FAHRZEUGE.hubschrauber.FLUGHOEHE, mitte - r * Math.sin(theta))
          stand.gruppe.rotation.y = theta
        }
      } else if (stand.name === 'humvee') {
        if (phase.art === 'fahrt') stand.gruppe.position.z = THREE.MathUtils.lerp(10, stand.halt1, phase.anteil)
        else {
          if (stand.schneiseZ === undefined) {
            const sichtbar = z.y <= 0 ? 0 : Math.min(DARSTELLUNG.HORDE_MAX, Math.ceil(z.Z))
            const aufstellung = baueHorde(sichtbar, new Set()).eintraege
            const tiefe = aufstellung.length ? -Math.min(...aufstellung.map(e => e.z)) : 0
            stand.schneiseZ = gruppenZ - tiefe - 4
          }
          stand.gruppe.position.z = THREE.MathUtils.lerp(stand.halt1, stand.schneiseZ, phase.anteil)
          if (!stand.gasseBegonnen) {
            this.gasse.beginne(stand.offsetX, FAHRZEUGE.humvee.SCHNEISE_HALB)
            stand.gasseBegonnen = true
          }
          this.erweitereGasse(stand.gruppe.position.z - FAHRZEUGE.humvee.LAENGE * FAHRZEUGE.humvee.SPIEL_SKALA / 2, gruppenZ)
        }
      } else if (stand.name === 'haubitze') stand.gruppe.position.z = phase.art === 'fahrt' && letzteFahrt && fahrtenVorher > 0
        ? THREE.MathUtils.lerp(stand.halt1, 10, phase.anteil) : phase.art === 'fahrt' ? THREE.MathUtils.lerp(10, stand.halt1, phase.anteil) : stand.halt1
      else {
        if (vorher.some(p => p.art === 'feuer') && stand.halt2 === undefined) {
          const ziel = 5 + Math.max(0, z.y - 5) / 2
          const halt1 = -stand.halt1 / this.streckenSkala
          stand.halt2 = streckeZuWeltZ(ziel >= halt1 + 2 ? ziel : halt1, this.streckenSkala)
        }
        if (phase.art === 'fahrt' && fahrtenVorher === 0) stand.gruppe.position.z = THREE.MathUtils.lerp(10, stand.halt1, phase.anteil)
        else if (phase.art === 'fahrt' && fahrtenVorher === 1) stand.gruppe.position.z = THREE.MathUtils.lerp(stand.halt1, stand.halt2!, phase.anteil)
        else if (phase.art === 'feuer' || phase.art === 'fahrt') stand.gruppe.position.z = vorher.some(p => p.art === 'feuer') ? stand.halt2! : stand.halt1
        if (phase.art === 'schneise') {
          if (stand.schneiseZ === undefined) {
            const sichtbar = z.y <= 0 ? 0 : Math.min(DARSTELLUNG.HORDE_MAX, Math.ceil(z.Z))
            const aufstellung = baueHorde(sichtbar, new Set()).eintraege
            const tiefe = aufstellung.length ? -Math.min(...aufstellung.map(e => e.z)) : 0
            stand.schneiseZ = gruppenZ - tiefe - 4
          }
          stand.gruppe.position.z = THREE.MathUtils.lerp(stand.halt2!, stand.schneiseZ, phase.anteil)
          if (!stand.gasseBegonnen) {
            this.gasse.beginne(stand.offsetX, FAHRZEUGE.panzer.SCHNEISE_HALB)
            stand.gasseBegonnen = true
          }
          this.erweitereGasse(stand.gruppe.position.z - FAHRZEUGE.panzer.LAENGE * FAHRZEUGE.panzer.SPIEL_SKALA / 2, gruppenZ)
        }
      }
    }
    const offen = this.offeneTreffer
    offen.length = 0
    for (const ereignis of ereignisse) if (ereignis.art === 'spezialTreffer') offen.push(ereignis)
    for (const [a, stand] of this.fahrzeuge) {
      const ereignisIndex = offen.findIndex(e => e.einheit === stand.name)
      const ereignis = ereignisIndex < 0 ? undefined : offen.splice(ereignisIndex, 1)[0]
      const aktuellePhase = phaseBei(a, a.verstrichen)
      const phasenWert = a.ablauf[aktuellePhase.index]
      if (stand.name === 'mecha') {
        if (aktuellePhase.art === 'feuer') {
          if (ereignis) stand.rest += ereignis.menge
          if (ereignis || bossPunkt) {
            stand.schussUhr = Math.min(stand.schussUhr + dt, .5)
            while (stand.schussUhr >= .25 - 1e-9) {
              stand.schussUhr -= .25
              const menge = Math.floor(stand.rest + 1e-9)
              stand.rest -= menge
              for (const links of [true, false]) {
                const boss = !!bossPunkt && (stand.bossSchuss++ % 3 === 0)
                const ziel = boss ? bossPunkt!.clone() : new THREE.Vector3((this.zufall() - .5) * 4, .2, gruppenZ - this.schussTiefe(z, false))
                this.schiesse(stand, ziel, 0, boss ? 0 : links ? Math.ceil(menge / 2) : Math.floor(menge / 2), 1.2, a.verstrichen, links)
              }
            }
          }
        } else if (phasenWert.art === 'einschlaege' && ereignis && (stand.raketenSalven ?? 0) < phasenWert.einschlaege) {
          this.starteRaketen(stand, z, ereignis.menge, gruppenZ)
          stand.raketenSalven = (stand.raketenSalven ?? 0) + 1
        }
        continue
      }
      if (stand.name === 'humvee' || stand.name === 'hubschrauber') {
        if (ereignis) stand.rest += ereignis.menge
        const ausloeser = !!ereignis || stand.name === 'hubschrauber' && aktuellePhase.art === 'feuer' && !!bossPunkt
        if (ausloeser) {
          const takt = stand.name === 'humvee' ? DARSTELLUNG.HUMVEE_TAKT_S : DARSTELLUNG.HUBSCHRAUBER_TAKT_S
          stand.schussUhr = Math.min(stand.schussUhr + dt, 2 * takt)
          while (stand.schussUhr >= takt - 1e-9) {
            stand.schussUhr -= takt
            const boss = stand.name === 'hubschrauber' && !!bossPunkt && (!ereignis || (stand.bossSchuss + 1) % 3 === 0)
            if (stand.name === 'hubschrauber') stand.bossSchuss++
            const s = stand.schuss
            const x = stand.name === 'humvee' ? stand.offsetX - 1.2 + 2.4 * (s % 24 <= 12 ? s % 24 : 24 - s % 24) / 12 : -2.8 + 5.6 * this.zufall()
            const tief = stand.name === 'humvee' ? .5 + 2 * this.zufall() : DARSTELLUNG.HUBSCHRAUBER_FRONTABSTAND + (9
              - DARSTELLUNG.HUBSCHRAUBER_FRONTABSTAND) * this.zufall()
            const ziel = boss ? bossPunkt!.clone() : new THREE.Vector3(x, .2,
              stand.name === 'humvee' ? stand.gruppe.position.z - FAHRZEUGE.humvee.LAENGE * FAHRZEUGE.humvee.SPIEL_SKALA / 2 - tief : gruppenZ - tief)
            if (boss) ziel.z = Math.min(ziel.z - DARSTELLUNG.HUBSCHRAUBER_BOSS_VERSATZ, gruppenZ - DARSTELLUNG.HUBSCHRAUBER_FRONTABSTAND)
            const menge = boss ? 0 : Math.floor(stand.rest + 1e-9)
            if (stand.name === 'humvee') stand.rest = 0
            else if (!boss) stand.rest -= menge
            this.schiesse(stand, ziel, stand.name === 'humvee' ? 3 : 2.5, stand.name === 'humvee' ? 0 : menge, stand.name === 'humvee' ? 0 : 2, a.verstrichen)
          }
        }
        continue
      }
      if (stand.name === 'panzer' && ereignis && aktuellePhase.art === 'feuer' && stand.zielPhase !== aktuellePhase.index) {
        const feuer = a.ablauf.slice(0, aktuellePhase.index).filter(p => p.art === 'feuer').length
        const links = feuer % 2 === 0
        stand.ziel = new THREE.Vector3((links ? -1.7 : 1.7) + (this.zufall() - .5), .2, gruppenZ - this.schussTiefe(z, false))
        stand.zielPhase = aktuellePhase.index
      }
      const zeiten = stand.name === 'panzer' ? panzerSchusszeiten(a.ablauf) : []
      const geplant = zeiten.filter(s => s.zeit <= a.verstrichen + 1e-9).length
      const schuesse = stand.name === 'haubitze' ? (ereignis ? 1 : 0) : geplant - stand.schuss
      for (let i = 0; i < Math.max(0, schuesse); i++) {
        const nummer = stand.schuss
        const links = (stand.name === 'haubitze' ? nummer : zeiten[nummer].feuer) % 2 === 0
        if (stand.name === 'haubitze' || !stand.ziel || stand.zielPhase !== zeiten[nummer].phaseIndex) {
          const zielX = (links ? -1.7 : 1.7) + (this.zufall() - .5)
          const tief = this.schussTiefe(z, stand.name === 'haubitze')
          stand.ziel = new THREE.Vector3(zielX, .2, gruppenZ - tief)
          if (stand.name === 'panzer') stand.zielPhase = zeiten[nummer].phaseIndex
        }
        this.schiesse(stand, stand.ziel!, stand.name === 'haubitze' ? 7 : 4, 0, 0, a.verstrichen)
      }
      if (ereignis && stand.name === 'haubitze' && stand.ziel) this.treffer.push({ punkt: stand.ziel.clone(), menge: ereignis.menge, radius: 3 })
      if (ereignis && stand.name === 'panzer') {
        if (aktuellePhase.art === 'schneise') stand.rest = 0
        else stand.rest += ereignis.menge
        const menge = Math.floor(stand.rest + 1e-9)
        stand.rest -= menge
        if (menge && stand.ziel) this.treffer.push({ punkt: stand.ziel.clone(), menge, radius: 2 })
      }
      if (stand.name === 'panzer' && aktuellePhase.art === 'schneise' && bossPunkte) for (let i = 0; i < bossPunkte.length; i++) {
        const ziel = bossPunkte[i]
        if (!ziel || stand.bossExplosionen.has(String(i)) || Math.abs(
          stand.gruppe.position.z - FAHRZEUGE.panzer.LAENGE * FAHRZEUGE.panzer.SPIEL_SKALA / 2 - ziel.z) >= 1.5) continue
        stand.bossExplosionen.add(String(i))
        this.explosionen.starte(ziel, 2.5)
      }
    }
    for (const [a, stand] of this.fahrzeuge) if ((z.ergebnis !== 'laeuft' || !z.aktiv.includes(a)) && stand.abgang < 0) {
      if (stand.name === 'haubitze' && a.verstrichen >= gesamtDauer(a) - 1e-9) this.entferne(a, stand)
      else {
        stand.abgang = 0
        stand.abgangPos = stand.gruppe.position.clone()
        stand.abgangKurs = stand.gruppe.rotation.y
      }
    }
    this.ticke(dt)
  }
  nachlauf(dt: number): void { this.ticke(dt) }
  zuruecksetzen(): void {
    for (const [a, stand] of this.fahrzeuge) this.entferne(a, stand)
    this.explosionen.zuruecksetzen()
    this.rauch.zuruecksetzen()
    this.blitzPunkte.length = 0
    this.blitzPositionen.length = 0
    this.blitze.setze(this.blitzPositionen, this.welt.camera)
    this.treffer.length = 0
    this.offeneTreffer.length = 0
    this.rotorUhr = 0
    this.gasse.zuruecksetzen()
    this.raketenFlug.fill(null)
    this.wartendeRaketen.length = 0
    this.raketen.count = 0
  }
  gibFrei(): void {
    this.zuruecksetzen()
    this.explosionen.gibFrei()
    this.blitze.gibFrei()
    this.rauch.gibFrei()
    this.raketen.removeFromParent()
    this.raketen.geometry.dispose();
    (this.raketen.material as THREE.Material).dispose()
    this.laufGeometrie.dispose()
    this.laufMaterial.dispose()
    this.welt.laufGruppen = this.welt.laufGruppen.filter(
      o => o !== this.explosionen.objekt && o !== this.blitze.objekt && o !== this.rauch.objekt && o !== this.raketen)
  }
}
