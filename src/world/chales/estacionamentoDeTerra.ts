import * as THREE from 'three';
import type { Vento } from '../../core/shaders';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../WorldBuilder';
import { BeiraDoCaminho, beiraTorta, caixaRedonda, capsula, mancha, uniaoSuave, type Caixa, type Distancia } from '../caminhos';
import { poca } from '../estrada';
import { fundir, juntarCores } from '../fundir';
import { por, torneado } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { pedra, tabua, tora, v3 } from './kit';
import { LIMITES, LUGARES } from './planta';

/**
 * O ESTACIONAMENTO DE TERRA do lado de fora do pórtico (pedido do Renan, 2026-12-24: "faça um pequeno estacionamento de terra
 * do lado de fora do chalezinho"): um largo de terra batida cercado de tora, cinco vagas com um tronco para encostar a roda, a
 * poça, o carrinho de mão do Seu Toco e a estradinha chegando pelo oeste. É daqui que se entra a pé no condomínio.
 *
 * A mata sorteada não anda: ela pergunta a `noEstacionamento` depois do sorteio, e o que cai aqui (ou entre ele e a câmera de
 * sempre) só não entra no mundo.
 */
const PO = LUGARES.portico;
export const LOTE = { x: -38.4, z: 21.7, meiaX: 5.5, meiaZ: 5.2, /** o limite de andar */ x0: -44.6 } as const;
/** onde o táxi para, e onde os dois descem */
export const VAGA_DO_TAXI = { x: -38.3, z: 19.7, giro: Math.PI / 2 } as const;
export const DESCIDA = { x: -37.4, z: 21.75 } as const;
/** o caminho do táxi na chegada: o `z` da estradinha em cada `x` */
export const zDoTaxi = (x: number): number => { const k = Math.max(0, Math.min(1, (-41.5 - x) / 12)); return VAGA_DO_TAXI.z + 3.9 * k * k * (3 - 2 * k); };
const estrada = uniaoSuave(1.5, capsula(-110, 25.4, -56, 23.8, 1.75), capsula(-56, 23.8, -45, 22.4, 1.8)), corredor = capsula(-34.5, 21.7, PO.x, PO.z, 1.75);
const largo: Distancia = uniaoSuave(2.2, caixaRedonda(LOTE.x, LOTE.z, LOTE.meiaX, LOTE.meiaZ, 2.7), estrada, corredor);
/** a mata não entra aqui: `folga` metros em volta e, para o que é alto, a janela da câmera (a diagonal `+X/+Z`) */
export function noEstacionamento(x: number, z: number, folga = 0.5, alto = 0): boolean {
  if (x > PO.x - 0.4) return alto > 0 && x < PO.x + 2 && z > 25 && z < 25 + alto * 0.4; if (largo(x, z) < folga) return true; for (let t = 1; t < alto; t += 1) if (caixaRedonda(LOTE.x, LOTE.z, LOTE.meiaX, LOTE.meiaZ, 2)(x - t * 0.707, z - t * 0.707) < 0.4 || corredor(x - t * 0.707, z - t * 0.707) < 0.4) return true; return false;
}

type Ponto = readonly [number, number];
/** a cerca de tora: do pórtico para fora, em volta do largo, com o vão da estradinha */
const CERCA: ReadonlyArray<readonly Ponto[]> = [
  [[PO.x - 0.2, PO.z - 2.85], [-30.8, 18.2], [-33.0, 16.3], [-38.2, 15.6], [-43.0, 16.7], [-44.9, 19.6]],
  [[PO.x - 0.2, PO.z + 2.85], [-30.6, 24.9], [-33.1, 27.2], [-38.2, 27.9], [-43.0, 27.1], [-44.9, 25.0]],
];
function cercaDeTora(): THREE.Group {
  const g = new THREE.Group(), r = sorteio(505); g.userData.peca = 'cerca-de-tora';
  for (const linha of CERCA) for (let i = 0; i < linha.length; i++) {
    const [x, z] = linha[i], alto = 0.86 + r() * 0.12; tora(g, v3(x, -0.1, z), v3(x + (r() - 0.5) * 0.06, alto, z + (r() - 0.5) * 0.06), 0.105, P.casacaClara, { comCasca: true, gomos: 9 }); pedra(g, 0.15, x * 3, x + 0.14, 0, z + 0.08, { musgo: 0.5 }); const q = linha[i + 1]; if (!q) continue;
    const n = Math.max(1, Math.round(Math.hypot(q[0] - x, q[1] - z) / 2.7)); for (let k = 0; k < n; k++) { const a = [x + (q[0] - x) * (k / n), z + (q[1] - z) * (k / n)], b = [x + (q[0] - x) * ((k + 1) / n), z + (q[1] - z) * ((k + 1) / n)]; if (k) tora(g, v3(a[0], -0.1, a[1]), v3(a[0], 0.84 + r() * 0.1, a[1]), 0.095, P.casacaClara, { comCasca: true, gomos: 9 }); for (const y of [0.34, 0.68]) tora(g, v3(a[0], y + (r() - 0.5) * 0.06, a[1]), v3(b[0], y + (r() - 0.5) * 0.06, b[1]), 0.055, P.chaleTora, { gomos: 8 }); }
  } return fundir(juntarCores(g));
}
/** os troncos de encostar a roda (cinco vagas viradas para o norte) */
export const VAGAS: readonly number[] = [-42.1, -40.2, -38.3, -36.4, -34.5];
function troncosDasVagas(): THREE.Group { const g = new THREE.Group(); g.userData.peca = 'troncos-das-vagas'; VAGAS.forEach((x, i) => { tora(g, v3(x - 0.68, 0.11, 17.05 + (i % 2) * 0.08), v3(x + 0.68, 0.11, 17.1 - (i % 3) * 0.05), 0.12, P.casacaClara, { comCasca: true, gomos: 10 }); for (const s of [-1, 1]) pedra(g, 0.09, x + s, x + s * 0.55, 0.0, 17.27, { musgo: 0.2 }); }); return fundir(juntarCores(g)); }
/** o CARRINHO DE MÃO do Seu Toco, cheio de lenha roída */
function carrinhoDeMao(): THREE.Group {
  const g = new THREE.Group(), r = sorteio(909); g.userData.peca = 'carrinho-de-lenha'; tabua(g, 0.62, 0.035, 0.8, P.chaleTora, 0, 0.36, 0); for (const s of [-1, 1]) { tabua(g, 0.035, 0.26, 0.84, P.chaleTora, s * 0.32, 0.48, 0, [0, 0, -s * 0.16]); tora(g, v3(s * 0.22, 0.3, 0.72), v3(s * 0.3, 0.44, -0.98), 0.028, P.casacaClara, { gomos: 7 }); tora(g, v3(s * 0.27, 0, -0.4), v3(s * 0.27, 0.36, -0.36), 0.03, P.casacaClara, { gomos: 7 }); } tabua(g, 0.62, 0.26, 0.035, P.chaleTora, 0, 0.48, 0.41, [0.16, 0, 0]);
  por(g, torneado([[0, -0.045], [0.2, -0.045], [0.2, 0.045], [0, 0.045]], 20), P.casacaClara, 0, 0.2, 0.72).rotation.z = Math.PI / 2; for (let i = 0; i < 9; i++) { const y = 0.47 + Math.floor(i / 4) * 0.12, x = -0.21 + (i % 4) * 0.14 + (i > 3 ? 0.05 : 0); tora(g, v3(x, y, -0.36 + r() * 0.06), v3(x + (r() - 0.5) * 0.05, y + 0.02, 0.34 + r() * 0.12), 0.055 + r() * 0.012, P.casacaClara, { comCasca: true, gomos: 8 }); } return fundir(juntarCores(g));
}
export const LAMPIOES_DO_LOTE: ReadonlyArray<readonly [number, number, number]> = [[-31.4, 24.3, 2.4], [-43.7, 18.9, -0.6], [-33.4, 17.3, -2.3]];

/** pinta o chão, a beira e as peças (sem as que a cena anima) */
export function estacionamentoDeTerra(w: WorldBuilder, vento: Vento, pintar: (d: THREE.Mesh, g: THREE.BufferGeometry) => void, terra: THREE.CanvasTexture): void {
  const CX: Caixa = { x0: -84, z0: 13, x1: PO.x + 2, z1: 30 }, torta = beiraTorta(largo, 5131, 0.34, 0.1), beira: Distancia = (x, z) => torta(x, z) - 0.24;
  pintar(w.patch(0, 0, 1, 1, P.trilhaBeira, 0, 0.01, terra), mancha(beira, CX)); pintar(w.patch(0, 0, 1, 1, P.chaleTrilhaDeTerra, 0, 0.012, terra), mancha(torta, CX));
  // os dois trilhos de roda, do oeste até a vaga do táxi
  for (const s of [-0.8, 0.8]) { const trilho: Distancia = (x, z) => Math.max(Math.abs(z - (x < -56 ? 23.8 - (x + 56) * 0.0296 : zDoTaxi(x) + (x < -53.5 ? 0.2 * Math.min(1, (-53.5 - x) / 2.5) : 0)) - s) - 0.2, x - VAGA_DO_TAXI.x - 1.4); pintar(w.patch(0, 0, 1, 1, P.trilhaBeira, 0, 0.013, terra), mancha(beiraTorta(trilho, 5140 + s * 5, 0.12, 0.05), CX)); }
  w.root.add(new BeiraDoCaminho(beira, { ...CX, x0: -58, x1: -31 }, vento, (x) => x < -31).grupo);
  w.add(cercaDeTora()); w.add(troncosDasVagas()); w.add(w.place(carrinhoDeMao(), -42.6, 0, 25.6, 0.7)); w.add(w.place(poca(6), -35.2, 0, 24.6, 0.6));
}
/** o que segura quem anda: a divisa antiga (com o vão do pórtico) e a cerca */
export function colisoresDoEstacionamento(w: WorldBuilder, muro: (x0: number, z0: number, x1: number, z1: number, meia?: number) => void): void {
  const X = LIMITES.x0 - 0.65; muro(X, LIMITES.z0 - 1, X, 18.3, 0.3); muro(X, 24.8, X, LIMITES.z1 + 1, 0.3); for (const l of CERCA) for (let i = 1; i < l.length; i++) muro(l[i - 1][0], l[i - 1][1], l[i][0], l[i][1], 0.14);
  for (const x of VAGAS) w.blockBox(x, 17.1, 0.74, 0.16); w.blockBox(-42.6, 25.6, 0.5, 0.95, -0.7); for (const [x, z] of LAMPIOES_DO_LOTE) w.blockCircle(x, z, 0.16);
}
