import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { GeloDoRinque as Gelo, type GeloDoRinque } from '../../core/shaders';
import { PALETTE as P } from '../../palette';
import { fundir, juntarPorCor } from '../../world/fundir';
import { geloDetalhe, geloPorDentro } from '../../world/texturasDeGelo';
import { bordaDeGelo } from '../../world/pracaDeGelo';
import { CabanaDoCurling } from '../../world/natal/cabanaDoCurling';
import {
  DESENHO_DA_PISTA, PedrasDeCurling, PlacarDoCurling, apoioDaLargada, cordaDeBandeirinhas, desenhoDaPista,
  placaDeGeloFino, type TimeDaPedra,
} from '../../world/natal/pistaDeCurling';
import { PISTA } from '../../minigames/curling';

/*
 * O CURLING NO RIO CONGELADO (`docs/NATAL.md` §5.12; pedido do Renan, 2026-12-15). No dia 25 o rio atrás da
 * clareira congela junto com o lago (`scenes/villaLobos.ts` troca o material dele), e a Josefina, com a ajuda do
 * Rocco e do Cookie, montou ali a CABANA (`world/natal/cabanaDoCurling.ts`) e a PISTA de curling
 * (`world/natal/pistaDeCurling.ts`). Este arquivo põe tudo no mundo e dá vida.
 *
 * ONDE: a cabana na neve entre a clareira e a calçada do rio, com a porta virada para o parque (`+X`); a pista no
 * gelo, a largada na altura da cabana e a casa para o lado da câmera (`+Z`). O pedaço do rio onde se anda é fechado
 * por duas cordas de bandeirinhas (ao norte e ao sul), e o limite do parque se abre até a outra margem só no dia.
 */

export interface RioDoCurling {
  /** a malha do rio (o gelo dela já está trocado) */
  malha: THREE.Mesh;
  gelo: GeloDoRinque;
  noRio(x: number, z: number): boolean;
}

/** o lugar de tudo no mundo */
export const CURLING = {
  /** o meio da pista no `x` do mundo e o apoio da largada no `z` */
  cx: -63.5,
  z0: 0,
  cabana: { x: -49.2, z: 1.0 },
  /** o pedaço do rio fechado pelas cordas */
  cordas: { oeste: -74.6, leste: -44, norte: -7, sul: 26 },
  placar: { x: -59.0, z: 17.6 },
} as const;

type V2 = { x: number; z: number };

/** um ponto do quadro da cabana (a porta para `+Z` dela) no mundo: ela é girada um quarto de volta (a porta para `+X`) */
export const daCabana = (lx: number, lz: number): V2 => ({ x: CURLING.cabana.x + lz, z: CURLING.cabana.z - lx });
/** e o contrário */
export const naCabana = (x: number, z: number): V2 => ({ x: CURLING.cabana.z - z, z: x - CURLING.cabana.x });
/** um ponto da pista (o `x` das regras, à direita de quem lança, e o `s`) no mundo */
export const daPista = (x: number, s: number): V2 => ({ x: CURLING.cx - x, z: CURLING.z0 + s });
/**
 * onde a Josefina passa o dia 25: na porta da cabana, do lado de fora (ela conta na listinha do dia — "Feliz Natal à
 * turma" —, e de dentro, com o telhado em cima, ninguém a acharia)
 */
export const JOSEFINA_NA_CABANA = daCabana(1.55, 2.95);

/** os times das oito pedras: as quatro da dupla (alça vermelha) e as quatro da Cabana (alça amarela) */
export const TIMES_DAS_PEDRAS: TimeDaPedra[] = ['dupla', 'dupla', 'dupla', 'dupla', 'cabana', 'cabana', 'cabana', 'cabana'];

export interface CurlingNoMundo {
  cabana: CabanaDoCurling;
  pedras: PedrasDeCurling;
  placar: PlacarDoCurling;
  geloDaPista: GeloDoRinque;
  /** a pedra `i` de volta à prateleira da cabana */
  guardar(i: number): void;
  /** o ponto do mundo está no assoalho da cabana (com uma folga) */
  dentroDaCabana(x: number, z: number, folga?: number): boolean;
}

/** põe a cabana, a pista, as pedras, o placar e as cordas no mundo (o dia 25 com o rio congelado) */
export function montarOCurlingNoMundo(w: WorldBuilder, rio: RioDoCurling): CurlingNoMundo {
  const C = CURLING;
  const D = DESENHO_DA_PISTA;

  // ------------------------------------------------ o limite do parque abre até a outra margem, entre as cordas
  const b = w.bounds;
  w.setBounds(C.cordas.oeste, b.minZ, b.maxX, b.maxZ);
  const meioX = (C.cordas.oeste + C.cordas.leste) / 2, meiaX = (C.cordas.leste - C.cordas.oeste) / 2;
  w.blockBox(meioX, (b.minZ - 1 + C.cordas.norte) / 2, meiaX, (C.cordas.norte - b.minZ + 1) / 2);
  w.blockBox(meioX, (C.cordas.sul + b.maxZ + 1) / 2, meiaX, (b.maxZ + 1 - C.cordas.sul) / 2);
  // as cordas de bandeirinhas (de oeste para leste) e a plaquinha de gelo fino
  for (const [z, semente] of [[C.cordas.norte, 1], [C.cordas.sul, 2]] as const) {
    const corda = cordaDeBandeirinhas(C.cordas.leste - C.cordas.oeste, semente);
    w.add(fundir(w.place(corda, C.cordas.oeste, 0, z)));
  }
  w.add(fundir(w.place(placaDeGeloFino(), -66.4, 0, C.cordas.norte + 0.35)));
  w.blockCircle(-66.4, C.cordas.norte + 0.35, 0.2);

  // ------------------------------------------------ a pista: o desenho no gelo, o banco de neve em volta e o apoio
  const meioS = (D.inicio + D.fim) / 2;
  const comp = D.fim - D.inicio;
  const geloDaPista = new Gelo({
    cor: P.geloPiso, pista: desenhoDaPista(), detalhe: geloDetalhe(2), ladoDoDetalhe: 2, porDentro: geloPorDentro(3.2),
    ladoPorDentro: 3.2, corDoFundo: P.geloFundo, centro: [C.cx, C.z0 + meioS], tamanho: [D.largura, comp],
  });
  const lamina = w.patch(C.cx, C.z0 + meioS, D.largura, comp, P.geloPiso, 0, 0.025);
  lamina.material = geloDaPista.material;
  lamina.name = 'pista-de-curling';
  lamina.userData.geloDoRinque = geloDaPista;
  // o banco de neve em volta, aberto na largada (o vão do banco fica no `+Z` dele: meia volta)
  const borda = bordaDeGelo(PISTA.largura / 2 + 0.22, comp / 2 + 0.18, 0.6, 1.3);
  borda.name = 'borda-da-pista';
  w.add(w.place(borda, C.cx, 0, C.z0 + meioS, Math.PI));
  w.add(fundir(w.place(apoioDaLargada(), C.cx, 0, C.z0)));

  // ------------------------------------------------ o placar de lousa, virado para a câmera
  const placar = new PlacarDoCurling();
  w.add(fundir(w.place(placar.group, C.placar.x, 0, C.placar.z, Math.PI / 4)));
  w.blockCircle(C.placar.x, C.placar.z, 0.55);

  // ------------------------------------------------ a cabana
  const cabana = new CabanaDoCurling();
  // as dezenas de miudezas de cor lisa (vasos, pedras da prateleira, chaleira, lenha…) viram uma malha só, com a cor
  // nos vértices, e o resto se junta por material: a mesma imagem, com uma fração dos desenhos
  w.place(cabana.group, C.cabana.x, 0, C.cabana.z, Math.PI / 2);
  juntarPorCor(cabana.group);
  // e dentro dos dois grupos que somem quando a dupla entra (cada um continua inteiro, só mais leve)
  for (const nome of ['teto', 'paredes-que-saem']) {
    const grupo = cabana.group.getObjectByName(nome);
    if (grupo instanceof THREE.Group) juntarPorCor(grupo);
  }
  w.add(fundir(cabana.group));
  for (const c of cabana.colisores) {
    const p = daCabana(c.x, c.z);
    // girada um quarto de volta: a meia largura vira a meia fundura
    w.blockBox(p.x, p.z, c.hd, c.hw);
  }
  // de dentro, o telhado e a metade de cima das paredes do lado da câmera saem
  let dentro = false;
  w.onUpdate((dt) => {
    cabana.update(dt);
    const g = w.game;
    const p = g.playerPosition(), q = g.companionPosition();
    const l1 = naCabana(p.x, p.z), l2 = naCabana(q.x, q.z);
    const agora = cabana.dentro(l1.x, l1.z, 0.15) || cabana.dentro(l2.x, l2.z, 0.15);
    if (agora !== dentro) {
      dentro = agora;
      cabana.porDentro(dentro);
    }
  });

  // ------------------------------------------------ as pedras: nascem na prateleira
  const pedras = new PedrasDeCurling(TIMES_DAS_PEDRAS);
  w.add(pedras.group);
  const vagaNoMundo = new THREE.Vector3();
  const guardar = (i: number): void => {
    const vaga = cabana.vagas[i];
    vagaNoMundo.copy(vaga.p);
    cabana.group.localToWorld(vagaNoMundo);
    pedras.por(i, vagaNoMundo.x, vagaNoMundo.z, vaga.giro + Math.PI / 2, vagaNoMundo.y);
  };
  cabana.group.updateMatrixWorld(true);
  for (let i = 0; i < pedras.quantas; i++) guardar(i);

  w.onUpdate((dt) => geloDaPista.tique(dt));
  // o teste acha tudo por aqui
  w.root.userData.curling = { cabana, pedras, placar, geloDaPista, rio };
  const dentroDaCabana = (x: number, z: number, folga = 0.3): boolean => {
    const l = naCabana(x, z);
    return cabana.dentro(l.x, l.z, folga);
  };
  return { cabana, pedras, placar, geloDaPista, guardar, dentroDaCabana };
}

/** o rótulo de quem fala no curling (as falas do Natal têm rótulo fixo) */
export type FalaDoCurling = readonly [string, string];
export const falar = async (g: GameAPI, falas: readonly FalaDoCurling[]): Promise<void> => {
  for (const [quem, texto] of falas) await g.say([texto], quem);
};
