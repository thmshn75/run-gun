import { afterEach, describe, expect, it, vi } from 'vitest'
import { ENDLOS, LEVELS } from '../src/v3d/balance3d'
import { neuerLauf, schritt } from '../src/v3d/rechnung'
import { ladeEndlosRekord, merkeEndlosRekord } from '../src/v3d/speicher'

afterEach(() => vi.unstubAllGlobals())

describe('3D-Endloslauf', () => {
  it('hat 200 wachsende Wellen mit 20 Sekunden maximalem Startabstand und keinen Endboss', () => {
    expect(ENDLOS.wellen).toHaveLength(200)
    ENDLOS.wellen.forEach(({ t, groesse }, j) => {
      expect(t).toBe(j * 20)
      expect(Number.isSafeInteger(groesse)).toBe(true)
      if (j > 0) expect(groesse).toBeGreaterThan(ENDLOS.wellen[j - 1].groesse)
    })
    expect(ENDLOS.wellenNachfolgeS).toBe(3)
    expect(ENDLOS.eliteBossZeit).toBe(Infinity)
  })

  it('startet drei Sekunden nach Räumung und rechnet den nächsten 20-s-Abstand ab diesem Start', () => {
    const lauf = neuerLauf({ ...ENDLOS, streuung: 0, soldatenVerlust: 0 }, 1)
    const dt = 1 / 8
    const takt = () => schritt(lauf, { x: -1 }, dt).find(e => e.art === 'welle')
    expect(takt()).toMatchObject({ t: 0, menge: ENDLOS.wellen[0].groesse })
    lauf.F = ENDLOS.C
    for (let t = lauf.t; t < 17 && lauf.Z > 0; t += dt) expect(takt()).toBeUndefined()
    expect(lauf.Z).toBe(0)
    const zweiterStart = lauf.t + 3
    expect(zweiterStart).toBeLessThan(20)
    lauf.F = 0
    for (let t = lauf.t; t < zweiterStart; t += dt) expect(takt()).toBeUndefined()
    expect(takt()).toMatchObject({ t: zweiterStart, menge: ENDLOS.wellen[1].groesse })

    // Die zweite Welle und ihr Mini-Boss sind beim Zeitlimit noch im Feld.
    for (let t = lauf.t; t < zweiterStart + 20; t += dt) expect(takt()).toBeUndefined()
    expect(takt()).toMatchObject({ t: zweiterStart + 20, menge: ENDLOS.wellen[2].groesse })
  })

  it.each(['miniBoss', 'eliteBoss'] as const)('setzt die Räumungsfrist zurück, wenn %s wieder im Feld ist', boss => {
    const lauf = neuerLauf(ENDLOS, 1)
    const takt = () => schritt(lauf, { x: -1 }, 1).find(e => e.art === 'welle')
    expect(takt()?.t).toBe(0)
    lauf.Z = 0
    expect(takt()).toBeUndefined()
    lauf[boss].imFeld = true
    for (let t = lauf.t; t < 6; t++) expect(takt()).toBeUndefined()
    lauf[boss].imFeld = false
    for (let t = lauf.t; t < 9; t++) expect(takt()).toBeUndefined()
    expect(takt()?.t).toBe(9)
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

it('behält die absoluten Startzeiten aller zehn normalen Level auch bei freier Front bei', () => {
  for (const level of LEVELS) {
    const lauf = neuerLauf(level, 1)
    const starts: number[] = []
    for (let t = 0; t <= level.wellen.at(-1)!.t; t++) {
      lauf.Z = 0
      lauf.miniBoss.imFeld = false
      for (const e of schritt(lauf, { x: -1 }, 1)) if (e.art === 'welle') starts.push(e.t)
    }
    expect(starts).toEqual(level.wellen.map(welle => welle.t))
  }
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
