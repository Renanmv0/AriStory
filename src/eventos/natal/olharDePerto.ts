import { ARI, RENAN } from '../../characters/cast';
import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { Interactable } from '../../world/Interactable';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { circuloEncosta } from '../../world/collision';
import { zoomDaConversa, type Tomada } from '../halloween/conversaComZoom';

/*
 * VER OS ENFEITES DE PERTO (pedido do Renan, 2026-12-03: "quando interagíssemos com os enfeites, a câmera desse um
 * close neles para poder vê-los no detalhe"). A isométrica dá lugar a uma câmera de perspectiva que nasce no mesmo
 * enquadramento (o deslize da conversa com zoom do Halloween, `conversaComZoom.ts`), desliza até a peça, vai
 * chegando mais perto devagar enquanto os dois comentam, e volta para a isométrica no fim.
 *
 * As tomadas foram escolhidas olhando a foto de cada peça num campo de visão mais fechado (45° a 50°); a conta
 * `noCampoDeSempre` as passa para os 58° do deslize sem mudar o enquadramento (a câmera só chega mais perto). No
 * celular em pé a tela é estreita: a câmera recua até a peça caber de lado a lado, e mira um tico abaixo, para a
 * peça subir e não ficar debaixo da caixa de fala.
 */

export interface Pose {
  de: THREE.Vector3;
  para: THREE.Vector3;
  /** o campo de visão em que a pose foi escolhida (padrão 50°) */
  fov?: number;
}

/** quem diz: quem joga, ou quem acompanha */
export type FalaDePerto = readonly ['eu' | 'par', string];

export interface EnfeiteDePerto {
  id: string;
  /** o texto do E e da dica do mouse */
  label: string;
  icone: string;
  /** o meio da peça no mundo (o clique no lote juntado acha a peça mais perto dele); função se a peça mexe */
  centro: THREE.Vector3 | (() => THREE.Vector3);
  /** o ponto do E, rente à peça (sem ele, a peça só se toca/clica) */
  ponto?: { x: number; z: number; raio?: number };
  /** a tomada de chegada, e a de onde ela termina, chegando devagar enquanto os dois falam */
  chegada: Pose;
  deriva?: Pose;
  /** só vale enquanto isto disser que sim (os flocos da janela da frente, atrás da cortina fechada) */
  disponivel?(): boolean;
  /** a distância de um ponto do mundo à peça, quando ela é comprida (o festão): sem isto, a distância ao `centro` */
  distancia?(p: THREE.Vector3): number;
  /** perto de onde os dois vão se estiverem na frente da câmera (o lugar livre fora do quadro mais perto daqui) */
  dupla: readonly [{ x: number; z: number }, { x: number; z: number }];
  /** o que eles dizem (sem `miolo`) */
  falas?: (api: GameAPI) => readonly FalaDePerto[];
  /** no lugar das falas: o que acontece com a câmera perto (a árvore pergunta que luz acender) */
  miolo?: (api: GameAPI) => Promise<void>;
}

export interface OlharDePerto {
  /** a câmera vai até a peça, os dois comentam e ela volta */
  ver(api: GameAPI, e: EnfeiteDePerto): Promise<void>;
  /** o ponto do E da peça (se ela tiver), com prioridade sobre o móvel de baixo só bem rente a ela */
  registrar(e: EnfeiteDePerto): Interactable | null;
  /** a peça mais perto de um ponto do mundo (o clique num lote juntado) */
  maisPerto(p: THREE.Vector3, lista: readonly EnfeiteDePerto[]): EnfeiteDePerto | null;
  /** quem está em (x, z) apareceria no quadro do close da peça (o teste confere os lugares da `dupla`) */
  tapa(e: EnfeiteDePerto, x: number, z: number): boolean;
  /** para onde vai quem estiver em (x, z) quando a peça é olhada (o teste confere que é livre e fora do quadro) */
  lugarPara(e: EnfeiteDePerto, x: number, z: number): { x: number; z: number };
  /** tem um close no ar */
  readonly olhando: boolean;
}

const TAN_DE_SEMPRE = Math.tan(THREE.MathUtils.degToRad(29));

export const centroDe = (e: EnfeiteDePerto): THREE.Vector3 => (typeof e.centro === 'function' ? e.centro() : e.centro);

/** a pose escolhida num campo de visão, refeita nos 58° do deslize (e na tela estreita do celular) */
function noCampoDeSempre(p: Pose): Tomada {
  const fov = p.fov ?? 50;
  let k = Math.tan(THREE.MathUtils.degToRad(fov / 2)) / TAN_DE_SEMPRE;
  const aspecto = window.innerWidth / Math.max(1, window.innerHeight);
  const estreita = aspecto < 1.2;
  if (estreita) k *= Math.min(2.1, Math.sqrt(1.5 / aspecto));
  const recuo = p.de.clone().sub(p.para);
  const de = p.para.clone().addScaledVector(recuo, k);
  const para = p.para.clone();
  if (estreita) para.y -= recuo.length() * k * 0.12;
  return { de, para };
}

/**
 * Alguém aparece no quadro da tomada (na frente da peça, do lado dela ou do lado da câmera, grande na tela): a canela, o
 * peito ou a cabeça dele cai dentro da tela (contando o raio de cada pedaço: a cabeça chibi é larga), numa
 * profundidade até um pouco além da peça. Bem atrás dela é fundo, e não tapa nada. No celular em pé a câmera recua, e
 * quem estava ao lado dela entra no quadro.
 */
const olho = new THREE.PerspectiveCamera(58, 1, 0.1, 100);
const ponto = new THREE.Vector3();
/** a altura e o raio de cada pedaço do corpo (a canela, o peito, a cabeça com o cabelo, que no chibi é larga) */
const CORPO: readonly (readonly [number, number])[] = [[0.45, 0.22], [0.95, 0.26], [1.4, 0.4]];
const ALEM_DA_PECA = 1.2;
function naFrente(p: { x: number; z: number }, t: Tomada): boolean {
  olho.aspect = window.innerWidth / Math.max(1, window.innerHeight);
  olho.position.copy(t.de);
  olho.lookAt(t.para);
  olho.updateMatrixWorld();
  const ate = t.de.distanceTo(t.para);
  for (const [y, raio] of CORPO) {
    ponto.set(p.x, y, p.z).applyMatrix4(olho.matrixWorldInverse);
    const fundura = -ponto.z;
    if (fundura < 0.05 || fundura > ate + ALEM_DA_PECA) continue;
    const meia = fundura * TAN_DE_SEMPRE;
    if (Math.abs(ponto.y) < meia + raio && Math.abs(ponto.x) < meia * olho.aspect + raio) return true;
  }
  return false;
}

/** quem está em (x, z) aparece no quadro de alguma tomada da peça */
function tapaAPeca(e: EnfeiteDePerto, x: number, z: number): boolean {
  return [e.chegada, ...(e.deriva ? [e.deriva] : [])].some((p) => naFrente({ x, z }, noCampoDeSempre(p)));
}

const RAIO_DO_CORPO = 0.42;
const ANEIS = [0.35, 0.7, 1.05, 1.4, 1.75, 2.1];

export function olharDePerto(w: WorldBuilder): OlharDePerto {
  /** dá para estar ali: fora de todo colisor e dos limites */
  const cabe = (x: number, z: number): boolean => {
    const b = w.bounds;
    return x > b.minX + RAIO_DO_CORPO && x < b.maxX - RAIO_DO_CORPO && z > b.minZ + RAIO_DO_CORPO && z < b.maxZ - RAIO_DO_CORPO
      && !circuloEncosta(x, z, RAIO_DO_CORPO, w.colliders);
  };
  /** dá para ir de um ponto ao outro sem atravessar parede nem móvel (o lugar novo é no mesmo cômodo) */
  const caminhoLivre = (a: { x: number; z: number }, x: number, z: number): boolean => {
    const passos = Math.ceil(Math.hypot(x - a.x, z - a.z) / 0.15);
    for (let i = 1; i < passos; i++) {
      const t = i / passos;
      if (circuloEncosta(a.x + (x - a.x) * t, a.z + (z - a.z) * t, 0.15, w.colliders)) return false;
    }
    return true;
  };
  /**
   * O lugar livre mais perto de `de` que não aparece no quadro da peça e não fica em cima do `outro`: em anéis cada vez
   * maiores, com caminho livre até lá. Sem achar nenhum, `null`.
   */
  const lugarFora = (e: EnfeiteDePerto, de: { x: number; z: number }, outro: { x: number; z: number } | null) => {
    for (const r of ANEIS) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const x = de.x + Math.sin(a) * r, z = de.z + Math.cos(a) * r;
        if (outro && Math.hypot(x - outro.x, z - outro.z) < 0.85) continue;
        if (!cabe(x, z) || tapaAPeca(e, x, z) || !caminhoLivre(de, x, z)) continue;
        return { x, z };
      }
    }
    return null;
  };
  /** para onde vai quem tapa: perto de onde está, se der; se não, perto do lugar da ficha; e, sem nada, o da ficha */
  const sair = (e: EnfeiteDePerto, agora: { x: number; z: number }, daFicha: { x: number; z: number }, outro: { x: number; z: number } | null) => {
    if (!tapaAPeca(e, agora.x, agora.z)) return { x: agora.x, z: agora.z };
    if (cabe(agora.x, agora.z)) { const l = lugarFora(e, agora, outro); if (l) return l; }
    if (!tapaAPeca(e, daFicha.x, daFicha.z) && !(outro && Math.hypot(daFicha.x - outro.x, daFicha.z - outro.z) < 0.85)) return daFicha;
    return lugarFora(e, daFicha, outro) ?? daFicha;
  };

  const zoom = zoomDaConversa(w);
  let olhando = false;
  let vivo = true;
  w.aoDesmontar(() => { vivo = false; });

  const dizer = async (api: GameAPI, falas: readonly FalaDePerto[]): Promise<void> => {
    for (const [quem, texto] of falas) {
      if (!vivo) return;
      await api.say(texto, quem === 'eu' ? ARI.name : RENAN.name);
    }
  };

  const ver = async (api: GameAPI, e: EnfeiteDePerto): Promise<void> => {
    if (olhando || api.emDialogo() || e.disponivel?.() === false) return;
    olhando = true;
    const c = centroDe(e);
    const iso = zoom.tomadaDaIsometrica(api);
    // os dois viram para a peça; quem estiver entre ela e a câmera vai para o lado, fora do quadro (quem tocou de longe
    // fica onde está: sem pular pela sala)
    const [eu, par] = e.dupla;
    const euAgora = api.playerPosition(), parAgora = api.companionPosition();
    // quem não tapa fica parado; o par conta com o lugar de quem joga para não ficarem um em cima do outro
    const euFica = sair(e, euAgora, eu, tapaAPeca(e, parAgora.x, parAgora.z) ? null : parAgora);
    const parFica = sair(e, parAgora, par, euFica);
    api.releasePlayer(euFica.x, euFica.z, Math.atan2(c.x - euFica.x, c.z - euFica.z));
    api.releaseCompanion(parFica.x, parFica.z, Math.atan2(c.x - parFica.x, c.z - parFica.z));
    api.holdCompanion(c.x, c.z);
    api.lockPlayer(true);
    zoom.cortarPara(api, iso);
    try {
      await zoom.deslizar(noCampoDeSempre(e.chegada), 1.25);
      if (!vivo) return;
      // chegando mais perto devagar enquanto falam (o deslize da volta interrompe este)
      if (e.deriva) void zoom.deslizar(noCampoDeSempre(e.deriva), 6.5);
      if (e.miolo) await e.miolo(api);
      else await dizer(api, e.falas?.(api) ?? []);
      if (!vivo) return;
      await zoom.deslizar(zoom.tomadaDaIsometrica(api), 0.9);
    } finally {
      if (vivo) {
        api.setCameraOmbro(null);
        api.freeCompanion();
        api.lockPlayer(false);
      }
      olhando = false;
    }
  };

  return {
    ver,
    tapa: tapaAPeca,
    lugarPara: (e, x, z) => sair(e, { x, z }, e.dupla[0], null),
    registrar(e) {
      if (!e.ponto) return null;
      return w.interact({
        id: `natal:de-perto:${e.id}`, x: e.ponto.x, z: e.ponto.z, radius: e.ponto.raio ?? 0.6, priority: 1,
        label: e.label, icon: e.icone, onInteract: (api) => ver(api, e),
      });
    },
    maisPerto(p, lista) {
      let melhor: EnfeiteDePerto | null = null;
      let d = Infinity;
      for (const e of lista) {
        if (e.disponivel?.() === false) continue;
        const dd = e.distancia?.(p) ?? centroDe(e).distanceTo(p);
        if (dd < d) { d = dd; melhor = e; }
      }
      return melhor;
    },
    get olhando() {
      return olhando;
    },
  };
}
