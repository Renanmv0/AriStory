import { capsula, disco, uniaoSuave, type Distancia } from '../caminhos';
import { LIMITES } from './planta';

/**
 * ONDE FICA o pé da subida (`pocoDaSubida.ts`): o lugar, a trilha até lá, e o que a mata não pode ocupar. Mora num arquivo só
 * dele porque a floresta pergunta aqui, e a peça usa as plantas da floresta.
 */
export const POCO = { x: 1.55, z: 39.7, giro: Math.PI / 2 - 0.12, /** onde a dupla fica para subir */ dupla: { x: -0.75, z: 34.15 }, pedra: { x: -3.15, z: 32.55, giro: 0.72 }, /** o pedaço de chão que passa do limite de sempre */ x0: -8.6, z1: 35.35 } as const;
const c0 = Math.cos(POCO.giro), s0 = Math.sin(POCO.giro);
/** do quadro da peça para o mundo */
export const doPocoDaSubida = (x: number, z: number): [number, number] => [POCO.x + c0 * x + s0 * z, POCO.z - s0 * x + c0 * z];
const noQuadro = (x: number, z: number): [number, number] => { const dx = x - POCO.x, dz = z - POCO.z; return [c0 * dx - s0 * dz, s0 * dx + c0 * dz]; };

/** a trilha que chega aqui, vinda do tablado da pescaria (a mesma terra das outras, e fora da conta que sorteia a mata) */
export const TRILHA_DO_POCO: Distancia = uniaoSuave(1.2, ...([[-14.6, 18.7], [-12.6, 22.4], [-9.6, 26.8], [-6.6, 30.6], [-3.9, 33.0], [-2.0, 33.7]] as const).map((p, i, l) => (i ? capsula(l[i - 1][0], l[i - 1][1], p[0], p[1], 0.62) : disco(p[0], p[1], 0.62))), disco(-1.9, 33.7, 1.25));

/**
 * o que a mata não pode ocupar: o morrinho, o largo, a trilha e, para o que é alto (`alto` metros), a linha da câmera de
 * sempre até aqui. A mata sorteada não anda: ela pergunta depois do sorteio, e o que cai aqui só não entra no mundo.
 */
export function noPocoDaSubida(x: number, z: number, folga = 0.4, alto = 0): boolean {
  const aqui = (a: number, b: number, f: number): boolean => { const [u, v] = noQuadro(a, b); return (u > -4.6 - f && u < 3.9 + f && v > -7.2 - f && v < 1.5) || (a > POCO.x0 + 1.2 - f && a < 2.4 && b > 32 - f && b < 36 + f); };
  if (z < 17 || x < -20) return false; if (TRILHA_DO_POCO(x, z) < folga || aqui(x, z, folga)) return true;
  for (let t = 1; t < alto; t += 1) if (aqui(x - t * 0.707, z - t * 0.707, 0.6)) return true; return false;
}
/** até onde se anda neste canto: `true` do lado de fora do limite de sempre, e dentro do daqui */
export const noLargoDoPoco = (x: number, z: number): boolean => z > LIMITES.z1 && z < POCO.z1 && x > POCO.x0 && x < 2.5;
