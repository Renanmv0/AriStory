import * as THREE from 'three';
import { toon } from '../core/materials';
import { PALETTE as P } from '../palette';
import type { GameAPI } from '../core/types';
import type { WorldBuilder } from '../world/WorldBuilder';
import type { Bicho } from '../entities/bichos/Bicho';
import type { Valentina } from '../entities/bichos/Valentina';
import type { Mano } from '../entities/bichos/Mano';
import type { Cookie } from '../entities/bichos/Cookie';
import type { JeanLuc } from '../entities/bichos/JeanLuc';
import type { Estella } from '../entities/bichos/Estella';
import { LOOKS_DA_VALENTINA, type LookDaValentina } from '../world/looksDaValentina';
import { fantasiarCookieDeFantasma, fantasiarJeanLucDaOpera, fantasiarManoDeVampiro } from '../world/halloween/fantasiasDoParque';
import {
  fantasiarCapyDeTubarao, fantasiarGinaDeNoiva, fantasiarJosefinaDeDragao, fantasiarNoelCientista, fantasiarWalterDeMumia,
} from '../world/halloween/fantasiasDoClube';
import { FANTASIAS_DAS_COELHINHAS, fantasiarFlynnDeLobisomem, fantasiarGatitoDeWalter } from '../world/halloween/fantasiasDaEscola';
import { fantasiarEstellaDeAranha } from '../world/halloween/fantasiasDosBichos';
import { vestirNoelDePapaiNoel } from '../world/natal/papaiNoel';
import { vestirProvaDoNoel, type ProvaDoNoel } from '../world/natal/provaDoNoel';
import { LOOK_DE_NATAL_DA_VALENTINA, vestirDeNatal } from '../world/natal/gorrosDaTurma';

/*
 * OS FIGURINOS DA TURMA (`docs/NATAL.md`, §3): com o Caderno de Figurinos que a
 * Estella dá na ceia, a dupla escolhe a roupa que cada personagem usa no jogo
 * de todo dia. Como as fantasias do Halloween, a roupa é uma camada POR FORA da
 * classe do bicho, achada pela etiqueta (`userData.peca`) em qualquer cena.
 *
 * TIRAR UMA ROUPA DESFAZ EXATAMENTE O QUE ELA FEZ. Antes de vestir, o motor
 * fotografa o bicho (cada objeto: se aparece, a posição, o giro, a escala, o
 * material e o gatilho de animação); depois, compara: o que entrou sai, o que
 * saiu volta para o mesmo pai, e o que mudou volta ao que era. Por isso as
 * fantasias do Halloween, que não sabem se despir, servem aqui sem mudar uma
 * linha. A Valentina, que tem guarda-roupa por ficha, se troca pelo dela.
 *
 * Onde vale: só nas cenas que chamam `vestirFigurinos(w)` — os lugares de todo
 * dia. Nunca em veículo, na Portaria, no turno do Mania nem na rodada do jardim.
 * Sem o caderno nada muda: a chamada não acrescenta nenhum objeto.
 */

/** o caderno foi entregue (a Estella, na ceia de Natal) */
export const CADERNO_DE_FIGURINOS = 'natal:2026:caderno-de-figurinos';
/**
 * A história do Noel na boutique foi vista (o dia 25, `eventos/natal/naBoutique.ts`). Mora aqui, e não lá, porque
 * ela destranca as provas dele no caderno — e a boutique já importa daqui.
 */
export const HISTORIA_DO_NOEL = 'natal:2026:historia-do-noel';

export interface Look {
  id: string;
  nome: string;
  icone: string;
  vestir(b: Bicho): void;
  /** quem sabe se despir sozinho (a Valentina); os outros, o motor desfaz */
  despir?(b: Bicho): void;
  /** só aparece no caderno com esta flag (as provas do Noel, depois da história dele na boutique) */
  soDepois?: string;
}

/** o look aparece no caderno? (os trancados por uma história só depois dela) */
export const lookAberto = (g: GameAPI, l: Look): boolean => !l.soDepois || g.flag(l.soDepois);

export interface Figurino {
  /** a etiqueta do bicho (`userData.peca`) */
  etiqueta: string;
  nome: string;
  icone: string;
  looks: Look[];
}

export const DE_SEMPRE = 'de-sempre';

const natal: Look = { id: 'natal', nome: 'Natal', icone: '🎄', vestir: (b) => vestirDeNatal(b) };
const halloween = (vestir: (b: Bicho) => unknown): Look => ({ id: 'halloween', nome: 'Halloween', icone: '🎃', vestir: (b) => { vestir(b); } });
/** o que o Noel provou na boutique antes de achar a roupa de Papai Noel (pedido do Renan: ganhar todas no caderno) */
const prova = (id: ProvaDoNoel, nome: string, icone: string): Look => ({
  id: `prova:${id}`, nome, icone, vestir: (b) => { vestirProvaDoNoel(b, id); }, soDepois: HISTORIA_DO_NOEL,
});

/** a roupa da Valentina pelo guarda-roupa dela: o look de antes volta ao tirar */
function daValentina(look: LookDaValentina, icone: string): Look {
  return {
    id: `valentina:${look.id}`, nome: look.nome, icone,
    vestir: (b) => {
      const v = b as unknown as Valentina;
      b.group.userData.lookDeAntes ??= (b as unknown as { look: LookDaValentina | null }).look;
      v.vestir(look);
    },
    despir: (b) => {
      const v = b as unknown as Valentina;
      const antes = b.group.userData.lookDeAntes as LookDaValentina | undefined;
      if (antes) v.vestir(antes);
    },
  };
}

/** a turma do caderno, na ordem em que aparece nele */
export const FIGURINOS: readonly Figurino[] = [
  { etiqueta: 'noel', nome: 'Noel', icone: '🦃', looks: [
    { id: 'papai-noel', nome: 'Papai Noel', icone: '🎅', vestir: (b) => { vestirNoelDePapaiNoel(b); } },
    natal, halloween(fantasiarNoelCientista),
    prova('rena', 'Rena', '🦌'), prova('elfo', 'Elfo', '🧝'), prova('presente', 'Presente', '🎁'), prova('arvore', 'Árvore', '🌲'),
  ] },
  { etiqueta: 'estella', nome: 'Estella', icone: '🧵', looks: [natal, halloween((b) => fantasiarEstellaDeAranha(b as Estella))] },
  { etiqueta: 'mano', nome: 'Mano', icone: '🍦', looks: [natal, halloween((b) => fantasiarManoDeVampiro(b as Mano))] },
  { etiqueta: 'cookie', nome: 'Cookie', icone: '🐘', looks: [natal, halloween((b) => fantasiarCookieDeFantasma(b as Cookie))] },
  { etiqueta: 'jean-luc', nome: 'Jean-Luc', icone: '🦆', looks: [natal, halloween((b) => fantasiarJeanLucDaOpera(b as JeanLuc))] },
  { etiqueta: 'girafa', nome: 'Gina', icone: '🦒', looks: [natal, halloween(fantasiarGinaDeNoiva)] },
  { etiqueta: 'capy', nome: 'Capy', icone: '🛟', looks: [natal, halloween(fantasiarCapyDeTubarao)] },
  { etiqueta: 'josefina', nome: 'Josefina', icone: '🌻', looks: [natal, halloween(fantasiarJosefinaDeDragao)] },
  { etiqueta: 'garcom-canino', nome: 'Walter', icone: '🐕', looks: [natal, halloween(fantasiarWalterDeMumia)] },
  { etiqueta: 'gatito', nome: 'Gatito', icone: '📖', looks: [natal, halloween(fantasiarGatitoDeWalter)] },
  { etiqueta: 'tia-liz', nome: 'Tia Liz', icone: '🥄', looks: [natal] },
  { etiqueta: 'luna', nome: 'Luna', icone: '🌙', looks: [natal, halloween(FANTASIAS_DAS_COELHINHAS.luna)] },
  { etiqueta: 'sol', nome: 'Sol', icone: '☀️', looks: [natal, halloween(FANTASIAS_DAS_COELHINHAS.sol)] },
  { etiqueta: 'estrella', nome: 'Estrella', icone: '⭐', looks: [natal, halloween(FANTASIAS_DAS_COELHINHAS.estrella)] },
  { etiqueta: 'flynn', nome: 'Flynn', icone: '🏀', looks: [natal, halloween(fantasiarFlynnDeLobisomem)] },
  { etiqueta: 'rocco', nome: 'Rocco', icone: '🐺', looks: [natal] },
  { etiqueta: 'valentina', nome: 'Valentina', icone: '🦩', looks: [
    daValentina(LOOK_DE_NATAL_DA_VALENTINA, '🎄'),
    ...Object.values(LOOKS_DA_VALENTINA).filter((l) => l.id !== 'gatitos-chique').map((l) => daValentina(l, '🕶️')),
  ] },
  { etiqueta: 'pietro', nome: 'Pietro', icone: '🦚', looks: [natal] },
  { etiqueta: 'pelusa', nome: 'Pelusa', icone: '🐈', looks: [natal] },
];

export const figurinoDe = (etiqueta: string): Figurino | undefined => FIGURINOS.find((f) => f.etiqueta === etiqueta);

// ---------------------------------------------------------------- o save

const chave = (etiqueta: string, look: string): string => `figurino:${etiqueta}:${look}`;

/** o look guardado de um personagem (`de-sempre` se nenhum) */
export function lookGuardado(g: GameAPI, etiqueta: string): string {
  const f = figurinoDe(etiqueta);
  return f?.looks.find((l) => g.flag(chave(etiqueta, l.id)))?.id ?? DE_SEMPRE;
}

/** guarda a escolha (uma flag por personagem; as outras dele se apagam) */
export function guardarLook(g: GameAPI, etiqueta: string, look: string): void {
  const f = figurinoDe(etiqueta);
  if (!f) return;
  for (const l of f.looks) if (l.id !== look && g.flag(chave(etiqueta, l.id))) g.setFlag(chave(etiqueta, l.id), false);
  if (look !== DE_SEMPRE) g.setFlag(chave(etiqueta, look), true);
}

// ---------------------------------------------------------------- vestir e desfazer

interface Estado {
  visible: boolean;
  p: THREE.Vector3;
  q: THREE.Quaternion;
  s: THREE.Vector3;
  material: unknown;
  antesDeDesenhar: unknown;
  pai: THREE.Object3D | null;
  indice: number;
}

function fotografar(raiz: THREE.Object3D): Map<THREE.Object3D, Estado> {
  const m = new Map<THREE.Object3D, Estado>();
  raiz.traverse((o) => {
    m.set(o, {
      visible: o.visible, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(),
      material: (o as THREE.Mesh).material, antesDeDesenhar: o.onBeforeRender,
      pai: o.parent, indice: o.parent ? o.parent.children.indexOf(o) : -1,
    });
  });
  return m;
}

/** compara com a foto de antes e devolve o que desfaz a diferença */
function desfazedor(raiz: THREE.Object3D, antes: Map<THREE.Object3D, Estado>): () => void {
  const agora = new Set<THREE.Object3D>();
  raiz.traverse((o) => agora.add(o));
  const entraram: THREE.Object3D[] = [];
  for (const o of agora) if (!antes.has(o) && o.parent && antes.has(o.parent)) entraram.push(o);
  const sairam: Array<[THREE.Object3D, Estado]> = [];
  const mudaram: Array<[THREE.Object3D, Estado]> = [];
  for (const [o, e] of antes) {
    if (!agora.has(o)) {
      if (e.pai && agora.has(e.pai)) sairam.push([o, e]);
      continue;
    }
    if (o.visible !== e.visible || !o.position.equals(e.p) || !o.quaternion.equals(e.q) || !o.scale.equals(e.s)
      || (o as THREE.Mesh).material !== e.material || o.onBeforeRender !== e.antesDeDesenhar) mudaram.push([o, e]);
  }
  return () => {
    for (const o of entraram) {
      o.removeFromParent();
      o.traverse((n) => (n as THREE.Mesh).geometry?.dispose());
    }
    for (const [o, e] of sairam.sort((a, b) => a[1].indice - b[1].indice)) {
      const pai = e.pai!;
      pai.add(o);
      // de volta ao mesmo lugar na fila dos filhos (a ordem conta para quem acha "o terceiro filho")
      pai.children.splice(pai.children.indexOf(o), 1);
      pai.children.splice(Math.min(e.indice, pai.children.length), 0, o);
    }
    for (const [o, e] of mudaram) {
      o.visible = e.visible;
      o.position.copy(e.p);
      o.quaternion.copy(e.q);
      o.scale.copy(e.s);
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = e.material as THREE.Material;
      o.onBeforeRender = e.antesDeDesenhar as THREE.Object3D['onBeforeRender'];
    }
  };
}

interface Vestido { look: string; desfazer: () => void }

/** o look que o bicho está usando agora */
export const lookAtual = (b: Bicho): string => (b.group.userData.figurino as Vestido | undefined)?.look ?? DE_SEMPRE;

/**
 * Troca a roupa de um bicho que está em cena: tira a de agora (desfazendo
 * exatamente) e veste a nova. `de-sempre` só tira. Devolve se trocou.
 */
export function trocarLook(b: Bicho, look: string): boolean {
  const f = figurinoDe(b.group.userData.peca as string);
  if (!f) return false;
  const atual = b.group.userData.figurino as Vestido | undefined;
  if ((atual?.look ?? DE_SEMPRE) === look) return false;
  if (atual) {
    atual.desfazer();
    delete b.group.userData.figurino;
  }
  const def = f.looks.find((l) => l.id === look);
  if (!def) return true;
  if (def.despir) {
    def.vestir(b);
    b.group.userData.figurino = { look, desfazer: () => def.despir!(b) } satisfies Vestido;
    return true;
  }
  const antes = fotografar(b.group);
  def.vestir(b);
  b.group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !antes.has(o)) o.castShadow = true;
  });
  b.group.userData.figurino = { look, desfazer: desfazedor(b.group, antes) } satisfies Vestido;
  return true;
}

/**
 * VESTE POR UM TEMPO, fora do caderno (a prova do Noel na boutique): retrata o
 * bicho, veste, e devolve quem desfaz exatamente — o que a roupa escondeu volta,
 * o que ela pendurou sai. O que é novo faz sombra, como no `trocarLook`.
 */
export function vestirPorUmTempo(b: Bicho, vestir: (b: Bicho) => unknown): () => void {
  const antes = fotografar(b.group);
  vestir(b);
  b.group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !antes.has(o)) o.castShadow = true;
  });
  return desfazedor(b.group, antes);
}

/** os bichos do caderno que estão nesta cena (um por etiqueta, o primeiro achado) */
export function turmaNaCena(raiz: THREE.Object3D): Map<string, Bicho> {
  const achados = new Map<string, Bicho>();
  const visitar = (o: THREE.Object3D): void => {
    // o que virou fundo (`fundirComoFundo` marca), e tudo dentro dele, não se troca mais
    if (o.userData?.fundo) return;
    const etiqueta = o.userData?.peca as string | undefined;
    const bicho = o.userData?.bicho as Bicho | undefined;
    if (etiqueta && bicho && bicho.group === o && !achados.has(etiqueta) && figurinoDe(etiqueta)) achados.set(etiqueta, bicho);
    for (const filho of o.children) visitar(filho);
  };
  visitar(raiz);
  return achados;
}

/**
 * Veste, nesta cena, quem tem roupa guardada no caderno. Uma chamada no fim da
 * cena (os lugares de todo dia). Sem o caderno, não faz nada. Devolve quantos
 * vestiu (para o teste).
 */
export function vestirFigurinos(w: WorldBuilder): number {
  const g = w.game;
  // a cena é um lugar onde a roupa vale: o caderno troca quem está aqui na hora
  w.root.userData.figurinosValem = true;
  if (!g.flag(CADERNO_DE_FIGURINOS)) return 0;
  let n = 0;
  for (const [etiqueta, bicho] of turmaNaCena(w.root)) {
    // quem já está fantasiado por um evento (a festa do Halloween) fica com a fantasia
    if (bicho.group.userData.fantasiado) continue;
    const look = lookGuardado(g, etiqueta);
    if (look !== DE_SEMPRE && trocarLook(bicho, look)) n++;
  }
  return n;
}

// ---------------------------------------------------------------- a nuvenzinha de brilho

/**
 * A NUVENZINHA DE BRILHO da troca de roupa: estrelinhas douradas e brancas
 * saindo do bicho em todas as direções, girando e sumindo em menos de um
 * segundo. Ela mesma se apaga (um lote só, o tempo pelo relógio do quadro).
 */
export function nuvemDeBrilho(alvo: THREE.Object3D): void {
  const pai = alvo.parent;
  if (!pai) return;
  const caixa = new THREE.Box3().setFromObject(alvo);
  const centro = caixa.getCenter(new THREE.Vector3());
  const tam = caixa.getSize(new THREE.Vector3());
  const r = Math.max(0.12, Math.max(tam.x, tam.y, tam.z) * 0.5);
  pai.worldToLocal(centro);
  const N = 34;
  const malha = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), toon(0xffffff, { glow: 0.85 }), N);
  malha.frustumCulled = false;
  malha.name = 'nuvem-de-brilho';
  const cores = [P.fivelaDourada, P.peluciaBranca, P.cachecolCreme];
  const dirs: THREE.Vector3[] = [];
  const cor = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996, y = 1 - (2 * (i + 0.5)) / N;
    const rr = Math.sqrt(1 - y * y);
    dirs.push(new THREE.Vector3(Math.cos(a) * rr, y * 0.8 + 0.25, Math.sin(a) * rr));
    malha.setColorAt(i, cor.setHex(cores[i % cores.length]));
  }
  pai.add(malha);
  const inicio = performance.now();
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
  malha.onBeforeRender = () => {
    const t = (performance.now() - inicio) / 900;
    if (t >= 1) {
      queueMicrotask(() => { malha.removeFromParent(); malha.geometry.dispose(); malha.dispose(); });
      return;
    }
    for (let i = 0; i < N; i++) {
      const k = 1 - (1 - t) ** 2.2;
      p.copy(centro).addScaledVector(dirs[i], r * (0.25 + 0.95 * k));
      p.y += Math.sin(t * Math.PI) * 0.08;
      const tamanho = r * 0.075 * Math.sin(Math.PI * Math.min(1, t * 1.6 + 0.08)) * (0.7 + 0.3 * ((i * 7) % 3));
      q.setFromEuler(e.set(t * 6 + i, t * 4 + i * 0.5, 0));
      malha.setMatrixAt(i, m.compose(p, q, s.set(tamanho, tamanho * 1.5, tamanho)));
    }
    malha.instanceMatrix.needsUpdate = true;
  };
}
