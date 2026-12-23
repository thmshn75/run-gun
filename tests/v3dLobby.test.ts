import { describe, expect, it, vi } from 'vitest'
import { fuelleLobby } from '../src/v3d/oberflaeche'

class ElementProbe {
  disabled = false
  style: Record<string, string> = {}
  dataset: Record<string, string> = {}
  children: ElementProbe[] = []
  textContent = ''
  private attribute = new Map<string, string>()
  private listeners = new Map<string, () => void>()
  setAttribute(name: string, value: string) { this.attribute.set(name, value) }
  getAttribute(name: string) { return this.attribute.get(name) }
  addEventListener(name: string, listener: () => void) { this.listeners.set(name, listener) }
  click() { this.listeners.get('click')?.() }
  append(...children: ElementProbe[]) { this.children.push(...children) }
  replaceChildren(...children: ElementProbe[]) { this.children = children }
}

describe('3D-Lobby Testgelände', () => {
  it('zeigt Fahrzeuge erst nach Tippen und klappt bei jedem Öffnen wieder zu', () => {
    vi.stubGlobal('document', { createElement: () => new ElementProbe() })
    try {
      const lobby = new ElementProbe()
      const teste = vi.fn()
      const stand = { hoechstes: 1, levelAnzahl: 1, beste: {}, fahrzeuge: ['humvee', 'mecha'] }
      const fuellen = () => fuelleLobby(lobby as unknown as HTMLDivElement, stand, vi.fn(), teste, vi.fn())
      fuellen()
      const schalter = lobby.children[4], fahrzeuge = lobby.children[5]
      expect(schalter.textContent).toBe('▸ TESTGELÄNDE')
      expect(schalter.getAttribute('aria-expanded')).toBe('false')
      expect(fahrzeuge.style.display).toBe('none')
      const knoepfe = fahrzeuge.children
      expect(knoepfe.map(b => b.dataset.fahrzeug)).toEqual(['humvee', 'mecha'])
      const beschriftungen = (element: ElementProbe): string[] => [element.textContent, ...element.children.flatMap(beschriftungen)]
      expect(beschriftungen(lobby).some(text => text.includes('NEUE ANSICHT'))).toBe(false)
      expect(lobby.children[3].children.map(knopf => knopf.textContent)).toEqual(['SPIELEN · LEVEL 1', 'WERKSTATT'])
      schalter.click()
      expect(schalter.textContent).toBe('▾ TESTGELÄNDE')
      expect(schalter.getAttribute('aria-expanded')).toBe('true')
      expect(fahrzeuge.style.display).toBe('grid')
      knoepfe[1].click()
      expect(teste).toHaveBeenCalledWith('mecha')
      schalter.click()
      expect(fahrzeuge.style.display).toBe('none')
      fuellen()
      expect(lobby.children[4].textContent).toBe('▸ TESTGELÄNDE')
      expect(lobby.children[5].style.display).toBe('none')
    } finally { vi.unstubAllGlobals() }
  })
})

describe('3D-Lobby Endlos', () => {
  it('bietet Endlos auch neben dem gesperrten Level 10 an und zeigt den Rekord', () => {
    vi.stubGlobal('document', { createElement: () => new ElementProbe() })
    try {
      const lobby = new ElementProbe()
      const spieleEndlos = vi.fn()
      const stand = { hoechstes: 1, levelAnzahl: 10, beste: {}, fahrzeuge: [] }
      fuelleLobby(lobby as unknown as HTMLDivElement, stand, vi.fn(), vi.fn(), undefined, spieleEndlos)
      const [spielen, endlos, rekord] = lobby.children[3].children
      expect(lobby.children[2].children[9].disabled).toBe(true)
      expect(spielen.textContent).toBe('SPIELEN · LEVEL 1')
      expect(endlos.textContent).toBe('ENDLOS')
      expect(endlos.disabled).toBe(false)
      expect(endlos.style).toEqual(spielen.style)
      expect(rekord.textContent).toBe('Noch kein Rekord')
      endlos.click()
      expect(spieleEndlos).toHaveBeenCalledOnce()

      fuelleLobby(lobby as unknown as HTMLDivElement, { ...stand, endlosRekord: { welle: 8, besiegt: 435 } },
        vi.fn(), vi.fn(), undefined, spieleEndlos)
      expect(lobby.children[3].children[2].textContent).toBe('Rekord: Welle 8 · 435 besiegt')
    } finally { vi.unstubAllGlobals() }
  })
})
