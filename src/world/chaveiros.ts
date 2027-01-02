import * as THREE from 'three';
import { toon } from '../core/materials';
import { PALETTE as P } from '../palette';
import { chaveiroPorId, type FichaDeChaveiro, type FiguraDoChaveiro } from './chaveirosData';
import { COISAS } from './chaveiros/coisas';
import { PRIMEIRA_LEVA } from './chaveiros/figuras';
import { DUAS_CARPAS_NO_ARO } from './chaveiros/duasCarpas';
import { ESQUISITAS } from './chaveiros/esquisitos';
import { TURMA } from './chaveiros/turma';
import { Forja, girarRodas, halos, type Monta, type Montada } from './chaveiros/forja';
import { retratoDe } from './retrato';

/**
 * OS CHAVEIROS QUE A DUPLA PENDURA NA CINTURA (`chaveirosData.ts` diz quais existem).
 *
 * A peça tem duas partes que balançam uma atrás da outra: a `corrente` (o mosquetão e os elos, com a origem no alto) e,
 * pendurado na ponta dela, o `pingente` (a figura). Quem balança é o corpo (`characters/ChaveiroNaCintura.ts`).
 *
 * Cada figura é UMA malha com a cor nos vértices (o `toon` das árvores), então um chaveiro inteiro são dois ou três
 * desenhos. As medidas daqui são em UNIDADES DA FIGURA (a cabeça de um bicho tem ~0,8); a escala de gente é o
 * `TAMANHO_DO_CHAVEIRO`, bem maior que um chaveiro de verdade: miudeza no tamanho real some na câmera do jogo.
 */

/** quantos metros tem uma unidade da figura, para uma pessoa de altura 1 */
export const TAMANHO_DO_CHAVEIRO = 0.1;
/** o comprimento da corrente, em unidades da figura */
export const COMPRIMENTO_DA_CORRENTE = 0.52;

const FIGURA: Record<FiguraDoChaveiro, Monta> = { ...PRIMEIRA_LEVA, ...COISAS, ...TURMA, ...ESQUISITAS, ...DUAS_CARPAS_NO_ARO };
export { girarRodas };

/** o mosquetão, os elos e a argola da figura, do metal da raridade; a origem é o ponto preso no cós */
function corrente(ficha: FichaDeChaveiro): THREE.Mesh {
  const metal = ficha.figura === 'duas-carpas' ? P.chaveiroAco : ficha.roda === 'avesso' ? (ficha.raridade === 'comum' ? P.esqMetal : ficha.raridade === 'rara' ? P.esqMetalRoxo : P.esqMetalFinal) : ficha.raridade === 'comum' ? P.chaveiroAco : ficha.raridade === 'rara' ? P.chaveiroRose : P.chaveiroOuro, f = new Forja(false);
  f.peca(new THREE.TorusGeometry(0.1, 0.027, 7, 20), metal, [0, -0.09, 0], undefined, [0.86, 1.12, 1]); f.bola(metal, [0.04, 0.032, 0.04], [0, -0.215, 0], undefined, 8);
  for (let i = 0; i < 3; i++) f.peca(new THREE.TorusGeometry(0.044, 0.0155, 6, 12), metal, [0, -0.272 - i * 0.066, 0], [0, i % 2 ? Math.PI / 2 : 0, 0], [0.8, 1.15, 1]);
  f.peca(new THREE.TorusGeometry(0.066, 0.019, 6, 16), metal, [0, -COMPRIMENTO_DA_CORRENTE + 0.045, 0], [0, Math.PI / 2, 0]);
  return new THREE.Mesh(f.geometria(), toon(0xffffff, { corPorVertice: true }));
}

/** as geometrias já forjadas (o chaveiro de cada um é uma malha nova, mas a forja é uma vez só) */
const forjadas = new Map<string, { geo: THREE.BufferGeometry; montada: Montada; ponta?: number }>();

/** quanto a figura tem de costas lá embaixo (a ilha da barraca é larga até o fim; o cone da casquinha, não) */
function costasDaPonta(geo: THREE.BufferGeometry): number {
  const p = geo.attributes.position, b = geo.boundingBox!, ate = b.min.y + (b.max.y - b.min.y) * 0.24; let z = 0;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < ate) z = Math.min(z, p.getZ(i));
  return -z;
}

/**
 * UM CHAVEIRO PRONTO, na unidade da figura (quem pendura dá a escala). `quem` só importa para a metade do coração: o
 * Ari leva a esquerda, o Renan a direita, e sem ninguém (o retrato do painel) vêm as duas.
 */
export function chaveiro(id: string, quem: string | null = null): THREE.Group {
  const ficha = chaveiroPorId(id), raiz = new THREE.Group();
  if (!ficha) return raiz;
  const lado = ficha.figura === 'meio-coracao' && (quem === 'ari' || quem === 'renan') ? quem : null, chave = `${id}|${lado ?? ''}`, ouro = ficha.raridade === 'dourada';
  let pronta = forjadas.get(chave);
  if (!pronta) {
    const f = new Forja(ouro), montada = FIGURA[ficha.figura](f, ficha.raridade === 'rara', lado, ouro);
    pronta = { geo: f.geometria().scale(1, 1, montada.chato ?? 1).translate(0, -montada.topo - 0.02, -(montada.z ?? 0)), montada }; forjadas.set(chave, pronta);
  }
  const elos = new THREE.Group(), pingente = new THREE.Group(), figura = new THREE.Mesh(pronta.geo, toon(0xffffff, { corPorVertice: true }));
  raiz.name = 'chaveiro'; raiz.userData.chaveiro = id; elos.name = 'corrente'; pingente.name = 'pingente'; pingente.position.y = -COMPRIMENTO_DA_CORRENTE;
  elos.add(corrente(ficha), pingente); pingente.add(figura); raiz.add(elos);
  let extra: THREE.Group | null = null;
  if (pronta.montada.extra) { const g = extra = new THREE.Group(); g.position.set(0, -pronta.montada.topo - 0.02, -(pronta.montada.z ?? 0)); g.scale.z = pronta.montada.chato ?? 1; pronta.montada.extra(g); pingente.add(g); }
  if (pronta.montada.bobo) {
    // o corpo inteiro num grupo com o pivô onde a figura foi modelada: o movimento bobo gira e estica em volta dali
    const { bobo, topo, z = 0 } = pronta.montada, corpo = new THREE.Group(); corpo.name = 'corpo'; corpo.position.set(0, -topo - 0.02, -z); corpo.userData.y = corpo.position.y; figura.position.set(0, topo + 0.02, z); figura.userData.y = figura.position.y; corpo.add(figura); if (extra) { extra.position.set(0, 0, 0); corpo.add(extra); } pingente.add(corpo);
    raiz.userData.bobo = (t: number): void => bobo(t, corpo, extra, figura); bobo(0, corpo, extra, figura); raiz.userData.toca = pronta.montada.toca;
  }
  if (ouro) { if (!pronta.geo.boundingBox) pronta.geo.computeBoundingBox(); const b = pronta.geo.boundingBox!, l = b.max.x - b.min.x, a = b.max.y - b.min.y; halos(pingente, P.chaveiroOuroClaro, [[b.min.x + l * 0.2, b.max.y - a * 0.22, b.max.z + 0.05, 0.24], [b.max.x - l * 0.16, b.max.y - a * 0.42, b.max.z + 0.05, 0.18], [b.min.x + l * 0.36, b.min.y + a * 0.2, b.max.z + 0.05, 0.2]], 'faiscas'); }
  // quanto a figura tem de costas e de comprido: o corpo usa para ela não entrar na coxa nem na saia
  pronta.geo.computeBoundingBox(); raiz.userData.costas = -pronta.geo.boundingBox!.min.z; raiz.userData.comprido = -pronta.geo.boundingBox!.min.y; raiz.userData.ponta = (pronta.ponta ??= costasDaPonta(pronta.geo));
  raiz.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = !o.userData.semSombra; });
  return raiz;
}

/** o retrato 3D de um chaveiro, tirado uma vez (o painel, o mini slot e o mural do condomínio) */
export const retratoDoChaveiro = (id: string): string => retratoDe(`chaveiro:${id}`, () => chaveiro(id), 0.32);
/** o mesmo retrato para virar SOMBRA: sem o halo nem as faíscas, que sujariam o contorno */
export const sombraDoChaveiro = (id: string): string => retratoDe(`sombra:${id}`, () => { const c = chaveiro(id); for (const nome of ['halo', 'faiscas']) for (let o = c.getObjectByName(nome); o; o = c.getObjectByName(nome)) o.removeFromParent(); return c; }, 0.32);
