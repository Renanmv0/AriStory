import * as THREE from 'three';
import type { Repintura } from '../halloween/repintar';

/**
 * AS CORES DA VILLA KOISA (`docs/O-AVESSO.md`, §6): o resort de sempre, com as mesmas peças, repintado. Cada cor do dia vai para UM
 * lugar só do lado de lá, pelo matiz dela, e a claridade fica (é ela que desenha a telha, o veio e a folha):
 *
 *   a grama e a folha clara ... azul-petróleo      o pinheiro fundo ... anil
 *   a moita amarelada ......... violeta            a madeira .......... ameixa
 *   a terra e a areia ......... lilás              o que é rosa ....... turquesa
 *   o que é vermelho .......... rosa-choque        o azul e a água .... anil
 *   a janela acesa ............ verde-água, fria
 *
 * Quem NÃO passa por aqui: os dois, e o que é novo de lá (já nasce com a cor certa).
 */
const C = new THREE.Color(), H = { h: 0, s: 0, l: 0 };
const ponte = (x: number, a: number, b: number, de: number, para: number): number => { const k = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return de + (para - de) * k; };
export const doAvesso: Repintura = (r, g, b) => {
  C.setRGB(r, g, b); C.getHSL(H); let h = H.h * 360, s = H.s, l = H.l;
  // quase cinza (pedra, ferro, tecido branco): só esfria
  if (s < 0.1) { const k = 0.3 + 0.5 * l; C.setHSL(0.7, 0.16 + 0.1 * (1 - l), Math.max(0, l * 0.9)); return [C.r, C.g, C.b + 0.0 * k]; }
  if (h >= 62 && h < 78) { h = ponte(h, 62, 78, 292, 268); s = Math.min(0.62, s * 0.95); l *= 0.86; }
  else if (h >= 78 && h < 150) { h = l > 0.32 ? ponte(h, 78, 150, 176, 204) : ponte(h, 78, 150, 206, 232); s = Math.min(0.6, s * 1.02); l *= l > 0.32 ? 0.84 : 1.08; }
  else if (h >= 150 && h < 200) { h = ponte(h, 150, 200, 232, 248); s = Math.min(0.62, s); l *= 0.85; }
  else if (h >= 200 && h < 300) { h = ponte(h, 200, 300, 246, 288); l *= 0.92; }
  else if (h >= 300 && h < 345) { h = ponte(h, 300, 345, 172, 190); s = Math.min(0.72, s); l *= 0.9; }
  else if (h >= 345 || h < 14) { h = 322; s = Math.min(0.72, s); l *= 0.96; }
  else if (l > 0.74 && s > 0.55) { h = 168; s *= 0.62; } // a luz acesa
  else if (h < 42) { h = ponte(h, 14, 42, 306, 276); s = Math.min(0.4, s * 0.62); l = l * 0.9; } // madeira
  else { h = 274; s = Math.min(0.5, s * 0.75); l = Math.min(0.86, l * 1.04); } // terra e areia
  C.setHSL((((h % 360) + 360) % 360) / 360, s, Math.min(1, l)); return [C.r, C.g, C.b];
};
