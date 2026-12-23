import { afterEach, describe, expect, it, vi } from 'vitest'
import { ENDLOS } from '../src/v3d/balance3d'
import { neuerLauf, schritt } from '../src/v3d/rechnung'
import { ladeEndlosRekord, merkeEndlosRekord } from '../src/v3d/speicher'

afterEach(() => vi.unstubAllGlobals())

describe('3D-Endloslauf', () => {
  it('hat 200 wachsende Wellen im 20-Sekunden-Takt und keinen Endboss', () => {
    expect(ENDLOS.wellen).toHaveLength(200)
    ENDLOS.wellen.forEach(({ t, groesse }, j) => {
      expect(t).toBe(j * 20)
      expect(Number.isSafeInteger(groesse)).toBe(true)
      if (j > 0) expect(groesse).toBeGreaterThan(ENDLOS.wellen[j - 1].groesse)
    })
    expect(ENDLOS.eliteBossZeit).toBe(Infinity)
  })

  it('endet passiv durch Niederlage, ohne dass ein Endboss erscheint', () => {
    const lauf = neuerLauf(ENDLOS, 1)
    while (lauf.ergebnis === 'laeuft' && lauf.t < 400) schritt(lauf, { x: 0 }, 1 / 30)
    expect(lauf.gestarteteWellen).toBeGreaterThan(1)
    expect(lauf.ergebnis).toBe('niederlage')
    expect(lauf.eliteErschienen).toBe(false)
    expect(lauf.eliteBoss.imFeld).toBe(false)
  })
})

describe('3D-Endlosrekord', () => {
  it('speichert separat und vergleicht zuerst die Welle, dann die besiegten Gegner', () => {
    const daten = new Map<string, string>([['rg3d.v1', 'fortschritt'], ['rg3d.beste.v1', 'bestlaeufe']])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => daten.get(key) ?? null,
      setItem: (key: string, value: string) => daten.set(key, value),
    })
    expect(ladeEndlosRekord()).toBeNull()
    expect(merkeEndlosRekord({ welle: 5, besiegt: 100 })).toBe(true)
    expect(merkeEndlosRekord({ welle: 4, besiegt: 200 })).toBe(false)
    expect(merkeEndlosRekord({ welle: 5, besiegt: 100 })).toBe(false)
    expect(merkeEndlosRekord({ welle: 5, besiegt: 101 })).toBe(true)
    expect(merkeEndlosRekord({ welle: 6, besiegt: 10 })).toBe(true)
    expect(ladeEndlosRekord()).toEqual({ welle: 6, besiegt: 10 })
    expect(JSON.parse(daten.get('rg3d.endlos.v1')!)).toEqual({ version: 1, welle: 6, besiegt: 10 })
    expect(daten.get('rg3d.v1')).toBe('fortschritt')
    expect(daten.get('rg3d.beste.v1')).toBe('bestlaeufe')
  })

  it('meldet bei Lese- und Schreibfehlern keinen Rekord', () => {
    const fehler = () => { throw new Error('Speicher gesperrt') }
    const schreiben = vi.fn()
    vi.stubGlobal('localStorage', { getItem: fehler, setItem: schreiben })
    expect(ladeEndlosRekord()).toBeNull()
    expect(merkeEndlosRekord({ welle: 5, besiegt: 100 })).toBe(false)
    expect(schreiben).not.toHaveBeenCalled()
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: fehler })
    expect(merkeEndlosRekord({ welle: 5, besiegt: 100 })).toBe(false)
    expect(ladeEndlosRekord()).toBeNull()
  })
})
