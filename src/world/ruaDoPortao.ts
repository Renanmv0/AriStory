import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { WorldBuilder } from './WorldBuilder';
import { PALETTE as P } from '../palette';
import { toon } from '../core/materials';
import { fundir, fundirComoFundo } from './fundir';
import { quina } from './lojaDeRoupas';
import { lamp, meioFio, sebe } from './props';
import { asfalto, calcadaDePedrinha } from './texturasDeChao';
import { RIO } from './beiraDoRio';
import { setaDoOnibus } from './pontoDeOnibus';

/**
 * ================================================== A RUA DO PORTÃO DO VILLA LOBOS
 *
 * O Renan (2026-12-25): "no Villa Lobos não tem uma indicação nenhuma de onde que vamos pegar esse ônibus". O caminho
 * principal passava pela cerca e acabava num largo solto no gramado; agora ele dá numa rua de verdade, a que passa na
 * frente do parque e faz ESQUINA com a do clube:
 *
 *        o parque          │cal│ a rua  │
 *   ───────┐     ┌─────────┤çad│   do   │  o estacionamento
 *    cerca │     │  cerca  │ a │ clube  │
 *   ═══════ a calçada ═════╝   │        ╚═══════════   z 32,6 a 35,4
 *   ·········· a rua do portão ·····················   z 35,4 a 44,2
 *   ══════════ a calçada de lá, com a sebe ═════════
 *
 * O ponto do ônibus de casa fica na calçada, à direita de quem sai. A oeste ela cruza o rio numa ponte (o chão do jogo é
 * um plano só: a ponte é a rua por cima da água, com a mureta dos dois lados). No Natal o asfalto e a pedrinha viram o
 * chão varrido sozinhos (`eventos/natal/neveNoParque.ts` troca pela cor).
 */
export const RUA_DO_PORTAO = {
  calcada: { z0: 32.6, z1: 35.4 },
  rua: { z0: 35.4, z1: 44.2 },
  /** até onde a dupla anda (a guia) */
  limite: 35.1,
} as const;
/** o abrigo do ônibus de casa, com a boca para a rua */
export const PONTO_DO_PORTAO = { x: 9.4, z: 34.0, giro: 0 } as const;

/** de onde a onde a rua vai (some nas duas pontas), e a rua do clube, que chega nela */
const PONTAS = 110;
const DO_CLUBE = { x0: 36.4, x1: 45.2 };

/** a mureta da ponte: a base, os balaústres e o corrimão de concreto, ao longo do `x` */
function mureta(comprimento: number): THREE.Group {
  const g = new THREE.Group(), pedra = toon(P.concrete), claro = toon(P.metalWhite);
  const por = (l: number, a: number, p: number, x: number, y: number, m: THREE.Material): void => { const b = new THREE.Mesh(quina(l, a, p, 0.03), m); b.position.set(x, y, 0); g.add(b); };
  por(comprimento, 0.2, 0.3, 0, 0.08, pedra);
  por(comprimento, 0.12, 0.34, 0, 0.92, claro);
  const n = Math.round(comprimento / 0.42);
  for (let i = 0; i <= n; i++) {
    const x = -comprimento / 2 + 0.12 + ((comprimento - 0.24) * i) / n;
    if (i % 10 === 0) por(0.34, 1.08, 0.38, x, 0.54, pedra); else por(0.13, 0.7, 0.13, x, 0.52, pedra);
  }
  return g;
}

export function montarARuaDoPortao(w: WorldBuilder): void {
  const { calcada: C, rua: R } = RUA_DO_PORTAO, LARGA = R.z1 - R.z0, meioDaRua = (R.z0 + R.z1) / 2;
  // o chão: as duas calçadas (a de cá se abre na rua do clube) e o asfalto
  const passeio = (x0: number, x1: number, z0: number, z1: number): void => { w.patch((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, P.concrete, 0, 0.014, calcadaDePedrinha()); };
  passeio(-PONTAS, DO_CLUBE.x0, C.z0, C.z1);
  passeio(DO_CLUBE.x1, PONTAS, C.z0, C.z1);
  passeio(-PONTAS, PONTAS, R.z1, R.z1 + 2.4);
  w.patch(0, meioDaRua, PONTAS * 2, LARGA, P.asphalt, 0, 0.018, asfalto());
  // a faixa tracejada (uma malha só; ela para na boca da rua do clube)
  const tracos: THREE.BufferGeometry[] = [];
  for (let x = -PONTAS + 2; x < PONTAS; x += 5) if (x < DO_CLUBE.x0 - 1 || x > DO_CLUBE.x1 + 1) tracos.push(new THREE.PlaneGeometry(2, 0.22).translate(x, 0, 0));
  w.patch(0, meioDaRua, 2, 0.22, P.metalWhite, 0, 0.022).geometry = mergeGeometries(tracos);
  // a guia
  const guia = (x0: number, x1: number, z: number): void => { w.add(w.place(meioFio(x1 - x0), (x0 + x1) / 2, 0, z, Math.PI / 2)); };
  guia(-PONTAS, DO_CLUBE.x0 + 0.15, R.z0); guia(DO_CLUBE.x1 - 0.15, PONTAS, R.z0); guia(-PONTAS, PONTAS, R.z1);

  // do outro lado, a sebe (baixa: é o lado da câmera), e a ponte por cima do rio
  const fundo = new THREE.Group(); fundo.userData.peca = 'rua-do-portao';
  for (const [x0, x1] of [[-52, -20.5], [-19.5, 12], [13, 45], [46, 70]] as const) fundo.add(w.place(sebe(x1 - x0, 0.9), (x0 + x1) / 2, 0, R.z1 + 3.1));
  for (const z of [C.z0 + 0.1, R.z1 + 2.3]) fundo.add(w.place(mureta(RIO.largura + 2.4), RIO.x + 0.4, 0, z));
  w.add(fundirComoFundo(fundo));

  // os postes da calçada
  for (const x of [-32, -14.5, 14.8, 26]) { w.add(w.place(lamp(), x, 0, C.z0 + 0.45)); w.blockCircle(x, C.z0 + 0.45, 0.25); }

  /*
   * AS SETAS: o Villa Lobos tem dois pontos, e de um se acha o outro. No portão, para o ônibus do clube; no vão da cerca
   * (onde desce quem vem do clube), para o de casa; e na esquina, uma para cada lado.
   */
  const LESTE = 0, OESTE = Math.PI, SUL = -Math.PI / 2, NORTE = Math.PI / 2;
  const seta = (x: number, z: number, ...bracos: Parameters<typeof setaDoOnibus>[0]): void => { w.add(fundir(w.place(setaDoOnibus(bracos), x, 0, z))); w.blockCircle(x, z, 0.2); };
  seta(2.95, 32.9, { linha: 'azul', para: 'clube', rumo: LESTE });
  seta(33.7, 9.1, { linha: 'verde', para: 'casa', rumo: SUL });
  seta(33.9, 32.9, { linha: 'azul', para: 'clube', rumo: NORTE }, { linha: 'verde', para: 'casa', rumo: OESTE });
}
