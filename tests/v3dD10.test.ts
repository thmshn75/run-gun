import { afterEach, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { d10Aktiv, speichereD10, streckeZuWeltZ } from '../src/v3d/ansicht'
import { ANSICHT_D10, BUEHNE, LEVELS } from '../src/v3d/balance3d'
import { bucheEndeEinmal, eisPruefLevel, laufLevel, zaehltFuerKonto } from '../src/v3d/einstieg'
import { baueKamera, passeKameraAn, setzeAnsicht } from '../src/v3d/kamera'
import { FingerSteuerung } from '../src/v3d/steuerung'

afterEach(() => vi.unstubAllGlobals())

it('speichert den Schalter und fällt bei Speicherfehlern auf AUS zurück', () => {
  let wert: string | null = null
  const speicher = { getItem: vi.fn(() => wert), setItem: vi.fn((_key: string, neu: string) => { wert = neu }) }
  vi.stubGlobal('localStorage', speicher)
  expect(d10Aktiv()).toBe(false)
  speichereD10(true)
  expect(speicher.setItem).toHaveBeenLastCalledWith('rg3d.d10.v1', 'an')
  expect(d10Aktiv()).toBe(true)
  speicher.setItem.mockImplementationOnce(() => { throw Error('Speicher voll') })
  expect(() => speichereD10(false)).not.toThrow()
  expect(d10Aktiv()).toBe(false)
  speichereD10(true)
  speicher.getItem.mockImplementationOnce(() => { throw Error('Speicher gesperrt') })
  expect(d10Aktiv()).toBe(false)
  speichereD10(false)
  expect(d10Aktiv()).toBe(false)
})

it('staucht nur AN und ändert den Säulenschaden in allen Laufarten', () => {
  for (const y of [0, 10, 60]) {
    expect(streckeZuWeltZ(y)).toBe(-y)
    expect(streckeZuWeltZ(y, ANSICHT_D10.STRECKE_SKALA)).toBe(-y * .75)
  }
  for (const [test, direkt] of [[null, false], ['mecha', false], [null, true]] as const) {
    expect(laufLevel(1, test, direkt, false).saeuleSchaden).toBe(LEVELS[0].saeuleSchaden)
    expect(eisPruefLevel('?pruefung=1&schnell=1', laufLevel(1, test, direkt, true)).saeuleSchaden).toBe(.6)
    expect(zaehltFuerKonto(test, direkt, true)).toBe(false)
  }
  const schreibe = vi.fn()
  vi.stubGlobal('localStorage', { setItem: schreibe })
  const gutschrift = { gutgeschrieben: false, betrag: 0 }
  expect(bucheEndeEinmal(gutschrift, 1, 'sieg', 100, null, false, true)).toBe(0)
  expect(schreibe).not.toHaveBeenCalled()
  expect(zaehltFuerKonto(null, false, false)).toBe(true)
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
  setze(true)
  expect(camera.fov).toBe(23)
  expect([camera.near, camera.far]).toEqual([BUEHNE.KAMERA_NAH, BUEHNE.KAMERA_FERN])
  expect([scene.fog!.near, scene.fog!.far]).toEqual([70, 180])
  passeKameraAn(camera, 320, 659, ANSICHT_D10.KAMERA_SICHTFELD)
  expect(camera.fov).toBeGreaterThan(23)
  passeKameraAn(camera, 450, 659, ANSICHT_D10.KAMERA_SICHTFELD)
  expect(camera.fov).toBe(23)
  setze(false)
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
