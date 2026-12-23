const SPEICHERSCHLUESSEL = 'rg3d.d10.v1'
let schreibfehler = false

export function d10Aktiv(): boolean {
  try {
    return !schreibfehler && localStorage.getItem(SPEICHERSCHLUESSEL) === 'an'
  } catch {
    return false
  }
}

export function speichereD10(an: boolean): void {
  try {
    localStorage.setItem(SPEICHERSCHLUESSEL, an ? 'an' : 'aus')
    schreibfehler = false
  } catch {
    schreibfehler = true
  }
}

export function streckeZuWeltZ(y: number, skala = 1): number {
  return -(y * skala)
}
