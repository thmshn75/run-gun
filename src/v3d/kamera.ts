import * as THREE from 'three'
import { ANSICHT_D10, BUEHNE } from './balance3d'

export function passeKameraAn(camera: THREE.PerspectiveCamera, breite: number, hoehe: number, sichtfeld: number = BUEHNE.KAMERA_SICHTFELD): void {
  const aspekt = breite / hoehe
  camera.aspect = aspekt
  camera.fov = aspekt < BUEHNE.REFERENZ_ASPEKT
    ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(sichtfeld / 2)) * BUEHNE.REFERENZ_ASPEKT / aspekt))
    : sichtfeld
  camera.updateProjectionMatrix()
}

export function setzeAnsicht(camera: THREE.PerspectiveCamera, scene: THREE.Scene, an: boolean): void {
  const ansicht = an ? ANSICHT_D10 : BUEHNE
  camera.position.set(ansicht.KAMERA_POSITION[0], ansicht.KAMERA_POSITION[1], ansicht.KAMERA_POSITION[2])
  camera.rotation.set(-THREE.MathUtils.degToRad(ansicht.KAMERA_NEIGUNG), 0, 0)
  camera.fov = ansicht.KAMERA_SICHTFELD
  if (scene.fog instanceof THREE.Fog) {
    scene.fog.near = ansicht.DUNST_NAH
    scene.fog.far = ansicht.DUNST_FERN
    scene.fog.color.set(BUEHNE.DUNST_FARBE)
  } else {
    scene.fog = new THREE.Fog(BUEHNE.DUNST_FARBE, ansicht.DUNST_NAH, ansicht.DUNST_FERN)
  }
}

export function baueKamera(breite: number, hoehe: number): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(BUEHNE.KAMERA_SICHTFELD, BUEHNE.REFERENZ_ASPEKT, BUEHNE.KAMERA_NAH, BUEHNE.KAMERA_FERN)
  camera.position.set(...BUEHNE.KAMERA_POSITION)
  camera.rotation.x = -THREE.MathUtils.degToRad(BUEHNE.KAMERA_NEIGUNG)
  camera.layers.enable(1)
  passeKameraAn(camera, breite, hoehe)
  camera.updateMatrixWorld()
  return camera
}
