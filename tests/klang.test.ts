import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Ereignis, EreignisArt } from '../src/v3d/rechnung'

function parameter() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  }
}
class AudioKnoten {
  connect = vi.fn()
  disconnect = vi.fn()
  gain = parameter()
  frequency = parameter()
  type = ''
}
class Quelle extends AudioKnoten {
  constructor(readonly art: 'puffer' | 'oszillator') { super() }
  buffer?: unknown
  onended: (() => void) | null = null
  start = vi.fn()
  stop = vi.fn()
}
class AudioAttrappe {
  static kontexte: AudioAttrappe[] = []
  state = 'suspended'
  currentTime = 20
  sampleRate = 100
  destination = new AudioKnoten()
  knoten: AudioKnoten[] = []
  quellen: Quelle[] = []
  constructor() { AudioAttrappe.kontexte.push(this) }
  resume = vi.fn(() => {
    this.state = 'running'
    return Promise.resolve()
  })
  suspend = vi.fn(() => {
    this.state = 'suspended'
    return Promise.resolve()
  })
  createBuffer = vi.fn(() => ({ getChannelData: () => new Float32Array(this.sampleRate) }))
  createGain = vi.fn(() => this.erzeugeKnoten())
  createDynamicsCompressor = vi.fn(() => this.erzeugeKnoten())
  createBiquadFilter = vi.fn(() => this.erzeugeKnoten())
  createBufferSource = vi.fn(() => this.erzeugeQuelle('puffer'))
  createOscillator = vi.fn(() => this.erzeugeQuelle('oszillator'))
  private erzeugeKnoten() {
    const knoten = new AudioKnoten()
    this.knoten.push(knoten)
    return knoten
  }
  private erzeugeQuelle(art: Quelle['art']) {
    const quelle = new Quelle(art)
    this.quellen.push(quelle)
    this.knoten.push(quelle)
    return quelle
  }
}

function ereignis(art: EreignisArt): Ereignis { return { art, menge: 1, t: 0 } }
function mehrfach(art: EreignisArt, anzahl: number): Ereignis[] {
  return Array.from({ length: anzahl }, () => ereignis(art))
}
async function bereit() {
  const klang = await import('../src/v3d/klang')
  klang.freischalten()
  return { klang, ctx: AudioAttrappe.kontexte[0] }
}

beforeEach(() => {
  vi.resetModules()
  AudioAttrappe.kontexte = []
  vi.stubGlobal('AudioContext', AudioAttrappe)
  vi.stubGlobal('window', { localStorage: { getItem: vi.fn(() => null), setItem: vi.fn() } })
})
afterEach(() => vi.unstubAllGlobals())

describe('D9a-Klang', () => {
  it('ist auf das Testgelände beschränkt und bleibt bis zur Freischaltung stumm', async () => {
    const klang = await import('../src/v3d/klang')
    expect(klang.d9Aktiv(null)).toBe(false)
    expect(klang.d9Aktiv('panzer')).toBe(true)
    expect(AudioAttrappe.kontexte).toHaveLength(0)
    expect(() => klang.verarbeite([ereignis('eingesammelt')], true, 0)).not.toThrow()
    expect(AudioAttrappe.kontexte).toHaveLength(0)
  })

  it('verwendet über Freischalten, Unterbrechung und Laufwechsel denselben Kontext und Rauschpuffer', async () => {
    const { klang, ctx } = await bereit()
    klang.freischalten()
    expect(ctx.resume).toHaveBeenCalledTimes(1)
    ctx.state = 'interrupted'
    klang.freischalten()
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    klang.verarbeite([ereignis('saeuleTreffer')], true, 0)
    expect(ctx.quellen).toHaveLength(2)
    expect(ctx.quellen[0].buffer).toBe(ctx.quellen[1].buffer)
    klang.stoppeAlle()
    klang.pausiere()
    expect(ctx.suspend).toHaveBeenCalledTimes(1)
    klang.verarbeite([ereignis('saeuleTreffer')], false, .1)
    expect(ctx.quellen).toHaveLength(2)
    klang.freischalten()
    klang.verarbeite([ereignis('saeuleTreffer')], false, .2)
    expect(AudioAttrappe.kontexte).toHaveLength(1)
    expect(ctx.resume).toHaveBeenCalledTimes(3)
    expect(ctx.createBuffer).toHaveBeenCalledExactlyOnceWith(1, ctx.sampleRate, ctx.sampleRate)
    expect(ctx.quellen[2].buffer).toBe(ctx.quellen[0].buffer)
    expect(ctx.knoten[0].gain.value).toBe(.5)
    expect(ctx.knoten[0].connect).toHaveBeenCalledWith(ctx.knoten[1])
    expect(ctx.knoten[1].connect).toHaveBeenCalledWith(ctx.destination)
  })

  it('erlaubt bei 30 Säulentreffern pro Spielsekunde genau 6 Starts und gibt danach wieder frei', async () => {
    const { klang, ctx } = await bereit()
    for (let i = 0; i < 30; i++) klang.verarbeite([ereignis('saeuleTreffer')], false, i / 30)
    expect(ctx.createBufferSource).toHaveBeenCalledTimes(6)
    klang.verarbeite([ereignis('saeuleTreffer')], false, 1)
    expect(ctx.createBufferSource).toHaveBeenCalledTimes(7)
  })

  it('begrenzt Starts pro Frame auf 4 und aktive Stimmen auf 10 plus höchstens 2 Dauerfeuerstimmen', async () => {
    const { klang, ctx } = await bereit()
    klang.verarbeite(mehrfach('eingesammelt', 10), true, 0)
    expect(ctx.quellen).toHaveLength(4)
    klang.verarbeite(mehrfach('vervielfacht', 6), false, .01)
    klang.verarbeite(mehrfach('spezialTreffer', 2), true, .015)
    klang.verarbeite([], true, .115)
    const aktiv = () => ctx.quellen.filter(quelle => !quelle.disconnect.mock.calls.length)
    expect(aktiv()).toHaveLength(12)
    klang.verarbeite([ereignis('spezialTreffer')], true, .12)
    expect(aktiv()).toHaveLength(12)
    expect(aktiv().filter(quelle => quelle.art === 'puffer')).toHaveLength(5)
    expect(ctx.quellen[0].stop).toHaveBeenLastCalledWith()
    expect(ctx.quellen[0].disconnect).toHaveBeenCalledOnce()
  })

  it('hält auch bei Kontakt über alle Frames höchstens zehn Dauerfeuerstarts pro Spielsekunde ein', async () => {
    const { klang, ctx } = await bereit()
    for (let i = 0; i < 60; i++) klang.verarbeite([], true, i / 60)
    expect(ctx.quellen.length).toBeGreaterThan(0)
    expect(ctx.quellen.length).toBeLessThanOrEqual(10)
    expect(ctx.quellen.every(quelle => quelle.art === 'puffer')).toBe(true)
  })

  it('verdrängt die älteste gewöhnliche Stimme und lässt den Sieg beim Laufwechsel ausklingen', async () => {
    const { klang, ctx } = await bereit()
    klang.verarbeite([ereignis('sieg'), ...mehrfach('eingesammelt', 3)], false, 0)
    klang.verarbeite(mehrfach('eingesammelt', 4), false, .01)
    klang.verarbeite([ereignis('eingesammelt'), ...mehrfach('spezialTreffer', 2)], false, .02)
    klang.verarbeite([ereignis('sieg')], false, .03)
    expect(ctx.quellen).toHaveLength(14)
    const sieg = ctx.quellen.slice(0, 4)
    expect(sieg.every(quelle => !quelle.disconnect.mock.calls.length)).toBe(true)
    expect(ctx.quellen[4].stop).toHaveBeenLastCalledWith()
    expect(ctx.quellen[4].disconnect).toHaveBeenCalledOnce()
    klang.stoppeAlle(true)
    expect(ctx.quellen.slice(4).every(quelle => quelle.disconnect.mock.calls.length === 1)).toBe(true)
    expect(sieg.every(quelle => !quelle.disconnect.mock.calls.length)).toBe(true)
    expect(ctx.suspend).not.toHaveBeenCalled()
    klang.pausiere()
    expect(sieg.every(quelle => quelle.disconnect.mock.calls.length === 1)).toBe(true)
  })

  it('trennt alle Stimmknoten auch ohne onended nach Dauer plus 0,1 s Spielzeit', async () => {
    const { klang, ctx } = await bereit()
    klang.verarbeite([ereignis('einheitFrei')], false, 2)
    const stimme = ctx.knoten.slice(2)
    expect(stimme).toHaveLength(9)
    klang.verarbeite([], false, 2.49)
    for (const knoten of stimme) expect(knoten.disconnect).not.toHaveBeenCalled()
    klang.verarbeite([], false, 2.51)
    for (const knoten of stimme) expect(knoten.disconnect).toHaveBeenCalledOnce()
    for (const quelle of ctx.quellen) expect(quelle.stop).toHaveBeenLastCalledWith()
  })

  it('gibt eine mehrteilige Stimme mit dem letzten onended frei', async () => {
    const { klang, ctx } = await bereit()
    klang.verarbeite([ereignis('bossTreffer')], false, 0)
    ctx.quellen[0].onended?.()
    expect(ctx.quellen[0].disconnect).not.toHaveBeenCalled()
    ctx.quellen[1].onended?.()
    for (const knoten of ctx.knoten.slice(2)) expect(knoten.disconnect).toHaveBeenCalledOnce()
  })

  it('liest die gespeicherte Wahl einmal und stoppt bei Ton aus alle Stimmen', async () => {
    const lesen = vi.fn(() => 'aus')
    const schreiben = vi.fn()
    vi.stubGlobal('window', { localStorage: { getItem: lesen, setItem: schreiben } })
    const { klang, ctx } = await bereit()
    klang.verarbeite([ereignis('sieg')], true, 0)
    expect(klang.istAn()).toBe(false)
    expect(ctx.quellen).toHaveLength(0)
    klang.setzeAn(true)
    klang.verarbeite([ereignis('eingesammelt')], false, .01)
    klang.setzeAn(false)
    klang.verarbeite([ereignis('saeuleTreffer')], true, .02)
    expect(ctx.quellen).toHaveLength(1)
    expect(ctx.quellen[0].disconnect).toHaveBeenCalledOnce()
    expect(lesen).toHaveBeenCalledExactlyOnceWith('rg3d.ton.v1')
    expect(schreiben.mock.calls).toEqual([['rg3d.ton.v1', 'an'], ['rg3d.ton.v1', 'aus']])
  })

  it('behält bei Lesefehler den Standard und bei Schreibfehler die neue Einstellung im Speicher', async () => {
    const fehler = () => { throw new Error('Speicher gesperrt') }
    vi.stubGlobal('window', { localStorage: { getItem: fehler, setItem: fehler } })
    const { klang, ctx } = await bereit()
    expect(klang.istAn()).toBe(true)
    expect(() => klang.setzeAn(false)).not.toThrow()
    klang.verarbeite([ereignis('eingesammelt')], true, 0)
    expect(klang.istAn()).toBe(false)
    expect(ctx.quellen).toHaveLength(0)
  })

  it('fängt synchrone Audiofehler und abgelehnte resume- und suspend-Promises ab', async () => {
    const { klang, ctx } = await bereit()
    ctx.state = 'interrupted'
    ctx.resume.mockRejectedValueOnce(new Error('Audio unterbrochen'))
    expect(() => klang.freischalten()).not.toThrow()
    ctx.state = 'running'
    ctx.createBiquadFilter.mockImplementationOnce(() => { throw new Error('Filter nicht verfügbar') })
    expect(() => klang.verarbeite([ereignis('saeuleTreffer')], false, 0)).not.toThrow()
    expect(ctx.quellen[0].start).not.toHaveBeenCalled()
    for (const knoten of ctx.knoten.slice(2)) expect(knoten.disconnect).toHaveBeenCalledOnce()
    ctx.suspend.mockRejectedValueOnce(new Error('Audio unterbrochen'))
    expect(() => klang.pausiere()).not.toThrow()
    await Promise.resolve()
  })
})
