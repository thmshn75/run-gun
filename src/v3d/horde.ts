import { DARSTELLUNG, FIGUREN } from './balance3d'
import { bossFreieAufstellung } from './bosse'
import type { ZombieEintrag } from './figuren'
import type * as THREE from 'three'

export const ZAHL_HOEHEN = { front: 2.8, horde: 2.4 } as const
export class HordeGasse {
  aktiv = false
  x = 0
  halb = 0
  bis = 0
  version = 0
  private schliessZeit = -1
  private startBis = 0
  beginne(x: number, halb: number): void {
    this.aktiv = true
    this.x = x
    this.halb = halb
    this.bis = 0
    this.schliessZeit = -1
    this.version++
  }
  enthaelt(e: ZombieEintrag): boolean { return this.aktiv && Math.abs(e.x - this.x) < this.halb && e.z >= this.bis }
  erweitere(bis: number): void { if (this.aktiv && this.schliessZeit < 0 && bis < this.bis) {
      this.bis = bis
      this.version++
    } }
  schritt(dt: number, welle: boolean): void {
    if (!this.aktiv) return
    if (welle && this.schliessZeit < 0) {
      this.schliessZeit = 0
      this.startBis = this.bis
    }
    if (this.schliessZeit >= 0) {
      this.schliessZeit += Math.max(0, dt)
      this.bis = this.startBis * Math.max(0, 1 - this.schliessZeit / DARSTELLUNG.GASSE_SCHLIESSEN_S)
      this.version++
      if (this.schliessZeit >= DARSTELLUNG.GASSE_SCHLIESSEN_S) {
        this.aktiv = false
        this.version++
      }
    }
  }
  zuruecksetzen(): void {
    this.aktiv = false
    this.bis = 0
    this.schliessZeit = -1
    this.version++
  }
}

function basis(n: number): ZombieEintrag[] { return bossFreieAufstellung(n, 0, FIGUREN.MINIBOSS_FREIRADIUS, 73291, -1, true) }
export function baueHorde(zahl: number, loecher: ReadonlySet<number>, gasse?: HordeGasse): {
  eintraege: ZombieEintrag[]
  basisLaenge: number
} {
  if (!zahl) return { eintraege: [], basisLaenge: 0 }
  const f = gasse?.aktiv ? Math.min(.95, 2 * gasse.halb / (FIGUREN.ZOMBIE_X_MAX - FIGUREN.ZOMBIE_X_MIN)) : 0
  let n = Math.ceil((zahl + loecher.size) / (1 - f)) + 20
  for (let versuch = 0; versuch < 4; versuch++) {
    const eintraege = basis(n).filter((e, i) => !loecher.has(i) && !gasse?.enthaelt(e)).slice(0, zahl)
    if (eintraege.length === zahl) return { eintraege, basisLaenge: n }
    n += Math.ceil((zahl - eintraege.length) / (1 - f)) + 20
  }
  throw new Error('Horde in vier Durchgängen nicht vollständig')
}

export class HordeLoecher {
  readonly indizes = new Set<number>()
  private entstanden = new Map<number, number>()
  private zeit = 0
  private naechsteHeilung = 0
  version = 0
  passeAn(basisLaenge: number): void {
    for (const index of [...this.indizes].sort((a, b) => b - a)) {
      if (index < basisLaenge) continue
      this.indizes.delete(index)
      this.entstanden.delete(index)
      this.version++
    }
    if (!this.indizes.size) this.naechsteHeilung = 0
  }
  treffer(zahl: number, gruppenZ: number, punkt: THREE.Vector3, menge: number, radius: number, basisLaenge = zahl + this.indizes.size,
    gasse?: HordeGasse): number {
    this.passeAn(basisLaenge)
    if (zahl <= 0 || menge <= 0) return 0
    const moeglich = basis(basisLaenge)
      .map((eintrag, index) => ({ index, eintrag, abstand: Math.hypot(eintrag.x - punkt.x, eintrag.z + gruppenZ - punkt.z) }))
      .filter(k => !this.indizes.has(k.index) && !gasse?.enthaelt(k.eintrag) && k.abstand <= radius)
      .sort((a, b) => a.abstand - b.abstand || a.index - b.index)
    const anzahl = Math.min(Math.floor(menge), moeglich.length, DARSTELLUNG.LOECHER_MAX - this.indizes.size)
    for (let i = 0; i < anzahl; i++) {
      this.indizes.add(moeglich[i].index)
      this.entstanden.set(moeglich[i].index, this.zeit)
    }
    if (anzahl) this.version++
    return anzahl
  }
  schritt(dt: number): void {
    this.zeit += Math.max(0, dt)
    for (const [index, entstanden] of this.entstanden) {
      const faellig = Math.max(entstanden + DARSTELLUNG.LOCH_STANDZEIT_S, this.naechsteHeilung)
      if (faellig > this.zeit + 1e-9) break
      this.indizes.delete(index)
      this.entstanden.delete(index)
      this.version++
      this.naechsteHeilung = faellig + DARSTELLUNG.LOCH_HEILEN_S
    }
    if (!this.indizes.size) this.naechsteHeilung = 0
  }
  zuruecksetzen(): void {
    this.indizes.clear()
    this.entstanden.clear()
    this.naechsteHeilung = this.zeit = 0
    this.version++
  }
}
