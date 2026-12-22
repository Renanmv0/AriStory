import * as THREE from 'three';

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** as tomadas de dentro: os dois na fileira 12, a janela da 12A e a cabine dos pilotos */
export const TOMADAS = {
  dois: { de: V(3.0, 1.98, -0.72), para: V(1.05, 0.8, -1.58), fov: 52 },
  janela: { de: V(1.42, 1.36, -2.16), para: V(2.35, -0.35, -8), fov: 62, fovEmPe: 74, fixa: true },
  pilotos: { de: V(11.35, 2.35, 1.5), para: V(8.95, 0.86, -0.02), fov: 48, fovEmPe: 68 },
  ele: { de: V(11.05, 1.72, 0.0), para: V(9.25, 1.2, -0.82), fov: 38 },
  ela: { de: V(11.0, 1.62, 0.1), para: V(9.25, 0.98, 0.8), fov: 36 },
  corredor: { de: V(1.4, 1.75, 0.85), para: V(5.4, 1.12, -0.3), fov: 50 },
} as const;
