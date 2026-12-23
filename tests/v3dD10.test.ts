import { afterEach, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { d10Aktiv, streckeZuWeltZ } from '../src/v3d/ansicht'
import { ANSICHT_D10, BUEHNE, LEVELS } from '../src/v3d/balance3d'
import { bucheEndeEinmal, eisPruefLevel, laufLevel, zaehltFuerKonto } from '../src/v3d/einstieg'
import { baueKamera, passeKameraAn, setzeAnsicht } from '../src/v3d/kamera'
import { FingerSteuerung } from '../src/v3d/steuerung'

afterEach(() => vi.unstubAllGlobals())

it('aktiviert die neue Ansicht standardmäßig', () => {
  expect(d10Aktiv()).toBe(true)
})

it('staucht die dargestellte Strecke und nutzt Säulenschaden 0,6 in allen Laufarten', () => {
  for (const y of [0, 10, 60]) {
    expect(streckeZuWeltZ(y)).toBe(-y)
    expect(streckeZuWeltZ(y, ANSICHT_D10.STRECKE_SKALA)).toBe(-y * .75)
  }
  expect(LEVELS.every(level => level.saeuleSchaden === .6)).toBe(true)
  for (const [test, direkt] of [[null, false], ['mecha', false], [null, true]] as const) {
    expect(eisPruefLevel('?pruefung=1&schnell=1', laufLevel(1, test, direkt)).saeuleSchaden).toBe(.6)
  }
})

it('rechnet nur den normalen Level-Lauf fürs Konto an', () => {
  const speicher = new Map<string, string>()
  const schreibe = vi.fn((name: string, wert: string) => { speicher.set(name, wert) })
  vi.stubGlobal('localStorage', { getItem: (name: string) => speicher.get(name) ?? null, setItem: schreibe })
  for (const [test, direkt, zaehlt] of [[null, false, true], ['mecha', false, false], [null, true, false]] as const) {
    expect(zaehltFuerKonto(test, direkt)).toBe(zaehlt)
    const gutschrift = { gutgeschrieben: false, betrag: 0 }
    expect(bucheEndeEinmal(gutschrift, 1, 'sieg', 760, test, direkt)).toBe(zaehlt ? 151 : 0)
  }
  expect(schreibe).toHaveBeenCalledTimes(1)
})

it('verwendet bei allen Laufarten die Standardsäulenfolge trotz früherer Arsenal-Einstellung', () => {
  const schluessel = 'rg3d.arsenal.v1'
  const altwert = JSON.stringify({ version: 1, reihenfolge: [...LEVELS[0].saeulen].reverse() })
  const speicher = new Map([[schluessel, altwert]])
  const lesen = vi.fn((name: string) => speicher.get(name) ?? null)
  const schreiben = vi.fn()
  const loeschen = vi.fn()
  vi.stubGlobal('localStorage', { getItem: lesen, setItem: schreiben, removeItem: loeschen })

  for (const [index, level] of LEVELS.entries()) {
    expect(laufLevel(index + 1, null, false).saeulen).toEqual(level.saeulen)
    expect(laufLevel(index + 1, null, true).saeulen).toEqual(level.saeulen)
  }
  expect(laufLevel(1, 'mecha', false).saeulen).toEqual(LEVELS[0].saeulen)
  expect(lesen).not.toHaveBeenCalledWith(schluessel)
  expect(schreiben).not.toHaveBeenCalled()
  expect(loeschen).not.toHaveBeenCalled()
})

it('stellt nach AN die Kamera und den Dunst bitgleich wieder her und nutzt bei Resize 23 Grad als Basis', () => {
  const camera = baueKamera(390, 659)
  const scene = new THREE.Scene()
  const setze = (an: boolean) => {
    setzeAnsicht(camera, scene, an)
    passeKameraAn(camera, 390, 659, camera.fov)
    camera.updateMatrixWorld()
  }
  const stand = () => ({
    welt: camera.matrixWorld.toArray(), sicht: camera.matrixWorldInverse.toArray(), projektion: camera.projectionMatrix.toArray(),
    dunst: (scene.fog as THREE.Fog).toJSON(),
  })
  setze(false)
  const aus = stand()
  setze(d10Aktiv())
  expect(camera.fov).toBe(23)
  expect([camera.near, camera.far]).toEqual([BUEHNE.KAMERA_NAH, BUEHNE.KAMERA_FERN])
  expect([scene.fog!.near, scene.fog!.far]).toEqual([70, 180])
  passeKameraAn(camera, 320, 659, ANSICHT_D10.KAMERA_SICHTFELD)
  expect(camera.fov).toBeGreaterThan(23)
  passeKameraAn(camera, 450, 659, ANSICHT_D10.KAMERA_SICHTFELD)
  expect(camera.fov).toBe(23)
  setze(false)
  expect(stand()).toEqual(aus)
})

it('trifft mit dem Finger links, mittig und rechts innerhalb von 10 cm', () => {
  const rect = { left: 37, top: 90, width: 390, height: 659 }
  const camera = baueKamera(rect.width, rect.height)
  setzeAnsicht(camera, new THREE.Scene(), true)
  passeKameraAn(camera, rect.width, rect.height, camera.fov)
  camera.updateMatrixWorld()
  vi.stubGlobal('window', new EventTarget())
  vi.stubGlobal('document', new EventTarget())
  const canvas = Object.assign(new EventTarget(), {
    getBoundingClientRect: () => rect, setPointerCapture() {}, hasPointerCapture: () => false,
  })
  const finger = new FingerSteuerung(canvas as unknown as HTMLCanvasElement, camera, 1)
  try {
    for (const x of [-2, 0, 2]) {
      const p = new THREE.Vector3(x, 0, 0).project(camera)
      const send = (art: string) => canvas.dispatchEvent(Object.assign(new Event(art), {
        pointerId: 1, clientX: rect.left + (p.x + 1) * rect.width / 2, clientY: rect.top + (1 - p.y) * rect.height / 2,
      }))
      send('pointerdown')
      expect(finger.ziel).not.toBeNull()
      expect(Math.abs(finger.ziel! - x)).toBeLessThanOrEqual(.1)
      send('pointerup')
    }
  } finally { finger.gibFrei() }
})
