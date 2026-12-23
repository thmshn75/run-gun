import { PerspectiveCamera, Scene } from 'three'
import { expect, it, vi } from 'vitest'
import type { starte3D } from '../src/v3d/einstieg'
import type { Level } from '../src/v3d/balance3d'
import { neuerLauf } from '../src/v3d/rechnung'

class ElementProbe extends EventTarget {
  style: Record<string, string> = {}
  dataset: Record<string, string> = {}
  children: ElementProbe[] = []
  textContent = ''
  setAttribute() {}
  append(...children: ElementProbe[]) { this.children.push(...children) }
  appendChild(child: ElementProbe) { this.append(child) }
  replaceChildren(...children: ElementProbe[]) { this.children = children }
  click() { this.dispatchEvent(new Event('click')) }
  suche(text: string): ElementProbe | undefined {
    if (this.textContent === text) return this
    for (const kind of this.children) {
      const gefunden = kind.suche(text)
      if (gefunden) return gefunden
    }
  }
}

vi.mock('../src/v3d/renderer', () => ({
  holeRenderer: () => ({
    domElement: new ElementProbe(),
    info: {},
    setSize() {},
    render() {},
    setAnimationLoop(zeichne: ((zeit: number) => void) | null) { naechstesBild = zeichne },
  }),
}))
vi.mock('../src/v3d/szene', () => ({
  DATEIEN_FEHLER: '3D-Dateien nicht ladbar',
  baueSzene: async () => {
    const animation = { aktualisiere() {} }
    return {
      scene: new Scene(), camera: new PerspectiveCamera(), wasser: animation,
      zombieMasse: animation, truppe: animation, laufTrupp: animation, front: animation,
      miniboss: animation, eliteboss: animation,
    }
  },
  gibSzeneFrei() {},
}))
vi.mock('../src/v3d/lauf', () => ({
  WeltDarstellung: class { setzeBild() {} },
  SpielLauf: class {
    zustand: ReturnType<typeof neuerLauf>
    constructor(level: Level, seed: number) { this.zustand = neuerLauf(level, seed) }
    schritt(sekunden: number) { this.zustand.t += sekunden; return [] }
    gibLaufFrei() {}
    protokollNeuBasieren() {}
  },
}))

let naechstesBild: ((zeit: number) => void) | null = null

it.each([
  ['', 'SPIELEN · LEVEL 1', 'Level 1', false],
  ['', 'HUMVEE', 'Testgelände · HUMVEE', false],
  ['&pruefung=0', null, 'Level 1', false],
  ['&pruefung=1', null, 'Level 1', true],
])('zeigt die Messzeile abhängig vom Prüfmodus (%s, %s)', async (parameter, startknopf, titel, sichtbar) => {
  const body = new ElementProbe()
  vi.resetModules()
  vi.stubGlobal('document', Object.assign(new EventTarget(), { body, createElement: () => new ElementProbe() }))
  vi.stubGlobal('window', new EventTarget())
  vi.stubGlobal('location', { search: `?vorwaermen=0${parameter}` })
  vi.stubGlobal('navigator', {})
  vi.stubGlobal('localStorage', { getItem: () => null })
  vi.stubGlobal('innerWidth', 390)
  vi.stubGlobal('innerHeight', 659)
  const game = { canvas: new ElementProbe(), loop: { sleep() {}, wake() {} }, input: { enabled: true, pointers: [] } }
  const { starte3D: start } = await import('../src/v3d/einstieg')
  try {
    await start(game as unknown as Parameters<typeof starte3D>[0], vi.fn())
    if (startknopf === 'HUMVEE') body.suche('▸ TESTGELÄNDE')!.click()
    if (startknopf) body.suche(startknopf)!.click()
    expect(naechstesBild).toBeTypeOf('function')
    naechstesBild!(100)
    naechstesBild!(150)
    const kopf = body.children[0]
    const [levelText, messzeile] = kopf.children.slice(2, 4)
    expect(levelText.textContent).toBe(titel)
    if (sichtbar) {
      expect(messzeile.style.display).not.toBe('none')
      expect(messzeile.textContent).toMatch(/^Level 1 · .+ s · T \d+ · F \d+ · Welle \d+\/\d+$/)
    } else {
      expect(messzeile.style.display).toBe('none')
      expect(messzeile.textContent).toBe('')
    }
  } finally {
    body.suche('ZURÜCK')?.click()
    if (naechstesBild) body.suche('ZURÜCK')?.click()
    vi.unstubAllGlobals()
  }
})
