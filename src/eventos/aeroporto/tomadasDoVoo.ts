import * as THREE from 'three';

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** as tomadas de dentro: os dois na fileira 12, a janela da 12A e a cabine dos pilotos */
export const TOMADAS = {
  dois: { de: V(3.0, 1.98, -0.72), para: V(1.05, 0.8, -1.58), fov: 52 },
  janela: { de: V(1.42, 1.36, -2.16), para: V(2.35, -0.35, -8), fov: 62, fovEmPe: 74, fixa: true },
  pilotos: { de: V(11.35, 2.35, 1.5), para: V(8.95, 0.86, -0.02), fov: 48, fovEmPe: 68 },
  ele: { de: V(11.05, 1.72, 0.0), para: V(9.25, 1.2, -0.82), fov: 38 },
  ela: { de: V(11.0, 1.62, 0.1), para: V(9.25, 0.98, 0.8), fov: 36 },
  // ---- a cabine na partida: por trás dos dois (a pista pelo para-brisa), o console, as telas, o painel do alto e as manetes
  tras: { de: V(7.98, 2.04, 0.36), para: V(10.3, 1.04, -0.08), deEmPe: V(7.6, 2.1, -0.02), fov: 58, fovEmPe: 104, fixa: true },
  console: { de: V(9.44, 1.56, 1.06), para: V(9.17, 0.96, -0.02), fov: 54, fovEmPe: 80, fixa: true },
  telas: { de: V(9.0, 1.17, 0.02), para: V(10.06, 0.9, 0), fov: 58, fovEmPe: 84, fixa: true },
  alto: { de: V(9.72, 1.8, 0.86), para: V(9.62, 1.62, -1.02), fov: 48, fovEmPe: 58, fixa: true },
  manetes: { de: V(9.7, 1.58, 1.0), para: V(9.6, 0.94, -0.16), fov: 52, fovEmPe: 80, fixa: true },
  // de dentro do painel, olhando para trás: as duas manetes na frente e os dois empurrando
  juntos: { de: V(10.03, 1.05, -0.06), para: V(9.5, 1.03, -0.12), fov: 98, fovEmPe: 122, fixa: true },
  trem: { de: V(9.5, 1.5, 1.1), para: V(9.82, 0.9, 0.18), fov: 52, fovEmPe: 78, fixa: true },
  ceu: { de: V(7.98, 2.0, 0.3), para: V(10.3, 1.46, -0.04), deEmPe: V(7.1, 1.95, 0), fov: 60, fovEmPe: 92, fixa: true },
  asa: { de: V(-7.6, 2.3, -5.2), para: V(-3.1, -0.85, -6.3), fov: 54, fovEmPe: 70, fixa: true },
  // os dois pilotos DE FRENTE, com a cabine inteira atrás (o casal na fileira 12)
  frente: { de: V(10.72, 1.98, 0), para: V(9.15, 1.0, 0), fov: 62, fovEmPe: 96, fixa: true },
  corredor: { de: V(1.4, 1.75, 0.85), para: V(5.4, 1.12, -0.3), fov: 50 },
} as const;
