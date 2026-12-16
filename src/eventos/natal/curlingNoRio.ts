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
import { GELO_DO_RIO, PASSARELA, beiraDoRio } from '../../world/beiraDoRio';

/*
 * O CURLING DO DIA 25 (`docs/NATAL.md` §5.12; pedido do Renan, 2026-12-15). A Josefina, com a ajuda do Rocco e do
 * Cookie, levantou a CABANA (`world/natal/cabanaDoCurling.ts`) na beira do rio atrás da clareira, e no dia 25 montou a
 * PISTA de curling (`world/natal/pistaDeCurling.ts`). Este arquivo põe tudo no mundo e dá vida.
 *
 * ONDE (a remontagem da beira do rio, 2026-12-16, `world/beiraDoRio.ts`): a cabana no gramado entre a clareira e a
 * passarela, com a porta virada para o parque (`+X`) — e ela FICA lá depois do Natal (`montarACabana`, a cena chama
 * o ano inteiro); a pista no gramado logo ao sul dela, a largada na altura da porta e a casa para o lado da câmera
 * (`+Z`). O rio congelado continua de patinar, no pedaço fechado pelas duas cordas de bandeirinhas.
 */

export interface RioDoCurling {
  /** a malha do rio (o gelo dela já está trocado) */
  malha: THREE.Mesh;
  gelo: GeloDoRinque;
  noRio(x: number, z: number): boolean;
  /** a cabana, que a cena já pôs na beira (ela fica lá o ano inteiro: `montarACabana`) */
  cabana: CabanaNoMundo;
  /** diz à cena que mais um pedaço de chão é gelo (escorrega e risca de patins como o rinque) */
  maisGelo(dentro: (x: number, z: number) => boolean, gelo: GeloDoRinque): void;
}

/**
 * O lugar de tudo no mundo. A pista fica no GRAMADO da beira do rio (pedido do Renan, 2026-12-16: "a pista de
 * curling acho que é melhor ficar na parte do gramado"), entre a passarela e a clareira, ao sul da cabana: a
 * largada uns 6 m depois da porta e a casa para o lado da câmera (`+Z`), como era no rio. A cabana fica para trás da
 * largada (no `−Z`) e não do lado: as tomadas da cena e da partida olham da largada para a casa, e com a cabana do
 * lado o telhado dela entrava na frente da câmera.
 */
export const CURLING = {
  /** o meio da pista no `x` do mundo e o apoio da largada no `z` */
  cx: -52.2,
  z0: 6.2,
  cabana: { x: -49.2, z: -3.5 },
  placar: { x: -47.5, z: 24.4 },
} as const;

type V2 = { x: number; z: number };

/** um ponto do quadro da cabana (a porta para `+Z` dela) no mundo: ela é girada um quarto de volta (a porta para `+X`) */
export const daCabana = (lx: number, lz: number): V2 => ({ x: CURLING.cabana.x + lz, z: CURLING.cabana.z - lx });
/** e o contrário */
export const naCabana = (x: number, z: number): V2 => ({ x: CURLING.cabana.z - z, z: x - CURLING.cabana.x });
/** um ponto da pista (o `x` das regras, à direita de quem lança, e o `s`) no mundo */
export const daPista = (x: number, s: number): V2 => ({ x: CURLING.cx - x, z: CURLING.z0 + s });
/** o ponto do mundo está no gelo da pista (com o banco de neve em volta, e uma folga)? */
export const naPistaDeCurling = (x: number, z: number, folga = 0): boolean =>
  Math.abs(x - CURLING.cx) < DESENHO_DA_PISTA.largura / 2 + folga
  && z > CURLING.z0 + DESENHO_DA_PISTA.inicio - folga && z < CURLING.z0 + DESENHO_DA_PISTA.fim + folga;
/**
 * onde a Josefina passa o dia 25: na porta da cabana, do lado de fora (ela conta na listinha do dia — "Feliz Natal à
 * turma" —, e de dentro, com o telhado em cima, ninguém a acharia)
 */
export const JOSEFINA_NA_CABANA = daCabana(1.55, 2.95);

/** os times das oito pedras: as quatro da dupla (alça vermelha) e as quatro da Cabana (alça amarela) */
export const TIMES_DAS_PEDRAS: TimeDaPedra[] = ['dupla', 'dupla', 'dupla', 'dupla', 'cabana', 'cabana', 'cabana', 'cabana'];

/** a cabana na beira do rio, posta pela cena (o ano inteiro: ela continua lá depois do Natal) */
export interface CabanaNoMundo {
  cabana: CabanaDoCurling;
  pedras: PedrasDeCurling;
  /** a pedra `i` de volta à prateleira da cabana */
  guardar(i: number): void;
  /** o ponto do mundo está no assoalho da cabana (com uma folga) */
  dentroDaCabana(x: number, z: number, folga?: number): boolean;
}

export interface CurlingNoMundo extends CabanaNoMundo {
  placar: PlacarDoCurling;
  geloDaPista: GeloDoRinque;
}

/**
 * A CABANA DA JOSEFINA na beira do rio, com as pedras na prateleira (`world/natal/cabanaDoCurling.ts`): a da neve e
 * dos enfeites no Natal (`inverno`), a de telhado limpo no resto do ano. Quem entra tira o telhado.
 */
export function montarACabana(w: WorldBuilder, opcoes: { inverno: boolean }): CabanaNoMundo {
  const C = CURLING;
  const cabana = new CabanaDoCurling({ inverno: opcoes.inverno });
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

  // as pedras: nascem na prateleira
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
  const dentroDaCabana = (x: number, z: number, folga = 0.3): boolean => {
    const l = naCabana(x, z);
    return cabana.dentro(l.x, l.z, folga);
  };
  const pronta: CabanaNoMundo = { cabana, pedras, guardar, dentroDaCabana };
  w.root.userData.cabanaDoCurling = pronta;
  return pronta;
}

/**
 * O CURLING DO DIA 25: as cordas de bandeirinhas no gelo do rio (o pedaço em que se anda), a pista no gramado da
 * beira com o banco de neve em volta, o apoio da largada e o placar. A cabana já está lá (`rio.cabana`).
 */
export function montarOCurlingNoMundo(w: WorldBuilder, rio: RioDoCurling): CurlingNoMundo {
  const C = CURLING;
  const D = DESENHO_DA_PISTA;
  const G = GELO_DO_RIO;

  // ------------------------------------------------ as cordas de bandeirinhas (de oeste até a passarela ou a margem)
  // (quem fecha a passagem é a cena, com os colisores da beira: `scenes/villaLobos.ts`)
  for (const [z, semente] of [[G.norte, 1], [G.sul, 2]] as const) {
    const naPassarela = z > PASSARELA.z0 && z < PASSARELA.z1;
    const leste = naPassarela ? PASSARELA.x + PASSARELA.postes - 0.06 : beiraDoRio(z) + 0.1;
    const corda = cordaDeBandeirinhas(leste - G.oeste, semente);
    w.add(fundir(w.place(corda, G.oeste, 0, z)));
  }
  w.add(fundir(w.place(placaDeGeloFino(), -66.4, 0, G.norte + 0.35)));
  w.blockCircle(-66.4, G.norte + 0.35, 0.2);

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
  // a pista no gramado é gelo para a cena: escorrega e risca de patins (só a lâmina, não o banco de neve)
  rio.maisGelo((x, z) => naPistaDeCurling(x, z, -0.05), geloDaPista);

  // ------------------------------------------------ o placar de lousa, virado para a câmera
  const placar = new PlacarDoCurling();
  w.add(fundir(w.place(placar.group, C.placar.x, 0, C.placar.z, Math.PI / 4)));
  w.blockCircle(C.placar.x, C.placar.z, 0.55);

  w.onUpdate((dt) => geloDaPista.tique(dt));
  const { cabana, pedras } = rio.cabana;
  // o teste acha tudo por aqui
  w.root.userData.curling = { cabana, pedras, placar, geloDaPista, rio };
  return { ...rio.cabana, placar, geloDaPista };
}

/** o rótulo de quem fala no curling (as falas do Natal têm rótulo fixo) */
export type FalaDoCurling = readonly [string, string];
export const falar = async (g: GameAPI, falas: readonly FalaDoCurling[]): Promise<void> => {
  for (const [quem, texto] of falas) await g.say([texto], quem);
};
