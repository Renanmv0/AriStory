/**
 * A GUERRA DE NEVE NO CAMPINHO (`docs/NATAL.md` §5.3, parte 2): a cena.
 *
 * TIME CONTRA TIME (pedido do Renan: "nós estaríamos em um time com mais
 * alguns personagens, contra outro time; quem for acertado vai para a
 * arquibancada assistir; o time que tiver o último vivo ganha"): os dois, o
 * Flynn e a Luna de um lado; o Rocco, a Sol, a Estrella e a Tia Liz do outro.
 *
 * As regras moram em `minigames/guerraDeNeve/` (sem gráfico); aqui é o que se
 * vê e se toca: a Gina convidando na boca do campinho de frisbee, a arrumação
 * (quem não joga nas duas arquibancadas do fundo, os dois times nas suas
 * metades), o jogo (o E faz e joga, os gestos de cada um, a bolinha voando,
 * os farelos), quem leva indo para a arquibancada do seu lado (sentado, se o
 * corpo senta; em pé ao lado, se não), o fim com a memória e a revanche, e a
 * volta de todo mundo para onde estava.
 *
 * Quem anda é o motor (o jogador e o par) e os bichos: a cada quadro a cena
 * copia as posições para a partida, pede aos cérebros para onde ir e leva
 * cada corpo até lá. A partida devolve os eventos ("abaixou", "armou",
 * "soltou", "acertou"…) e a cena só anima — cada tipo de corpo pelo seu
 * jeito (`CorpoNaGuerra`): o Flynn e o Rocco com o arremesso de basquete, as
 * coelhinhas com o gesto novo (`pegarDoChao`/`arremessar`), a Tia Liz pela
 * pata na cena (`maoPara`) e abaixando (`curvar`).
 *
 * OS DOIS DA DUPLA: quem joga leva e o par está de pé, o controle passa para o
 * par (o T fica travado durante a guerra); o par leva, vai andando para o
 * lado da arquibancada. Os dois fora: a tela escurece um instante e os dois
 * aparecem sentados juntos na arquibancada, torcendo pelo Flynn e pela Luna
 * até o fim da rodada.
 *
 * Enquanto a guerra dura (`estado.ativa`), o resto do parque fica de lado: a
 * corrida em volta da árvore, a dança das irmãs e as conversas
 * (`noParque.ts`), o frisbee da quadra (`scenes/villaLobos.ts`) e as bolinhas
 * soltas (`bolinhasDeNeve.ts`).
 */
import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { ARREMESSO as ARREMESSO_DO_FLYNN, type Flynn } from '../../entities/bichos/Flynn';
import type { Gina } from '../../entities/bichos/Gina';
import { BOLINHA_DA_COELHA, type CoelhaDaTorcida } from '../../entities/bichos/CoelhaDaTorcida';
import type { TiaLiz } from '../../entities/bichos/TiaLiz';
import { ABAIXAR, MAOS_NO_CHAO } from '../../characters/CharacterRig';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { bleachers } from '../../world/props';
import { fundir } from '../../world/fundir';
import { Farelos, geometriaDaBolinha } from './bolinhasDeNeve';
import { BARRICADA, BARRICADAS_DO_CAMPINHO, BOLA, CAMPO_DO_CAMPINHO, Partida, type EventoDaGuerra, type Time } from '../../minigames/guerraDeNeve/regras';
import { BarricadasDeNeve } from '../../world/natal/barricadasDeNeve';
import { KIT_DE_BONECO_DE_NEVE } from '../../world/itens';
import type { Collider } from '../../core/types';
import { Cerebro, JEITOS, type JeitoNaGuerra } from '../../minigames/guerraDeNeve/cerebro';
import { comMira, miraDoSorteio, sortearTimes, type Sorteado, type TimesSorteados } from '../../minigames/guerraDeNeve/sorteio';

/** o que o resto do parque olha para saber se fica de lado */
export interface EstadoDaGuerra {
  ativa: boolean;
}

interface V2 { x: number; z: number }

/** a turma do parque de Natal, por papel */
export interface ElencoDaGuerra {
  gina: Gina;
  flynn: Flynn;
  rocco: Flynn;
  /** a Luna, a Sol e a Estrella, nesta ordem */
  coelhas: CoelhaDaTorcida[];
  noel: Bicho;
  gatito: Bicho;
  valentina: Bicho;
  pietro: Bicho;
  liz: TiaLiz;
  josefina: Bicho;
  capy: Bicho;
  walter: Bicho;
  /** quem estava "de serviço" no parque (a cena manda nele) e quem passeava sozinho */
  deServico: ReadonlySet<Bicho>;
}

const C = CAMPO_DO_CAMPINHO;
/** a Gina na boca do campinho (ao lado do vão do alambrado oeste), onde convida */
export const GINA_NO_CAMPINHO: V2 = { x: 3.7, z: -7.4 };
const CONVITE: V2 = { x: 4.3, z: -6.6 };
/** a árbitra: em pé entre as duas arquibancadas, do lado de lá (não tapa nada na câmera) */
const ARBITRA: V2 = { x: 18, z: -11.2 };
const MEIO_DO_CAMPO: V2 = { x: C.meio, z: (C.zMin + C.zMax) / 2 };
/** as duas arquibancadas do Natal, no fundo do campinho, viradas para a câmera: a de cada time atrás da metade dele */
const BANCO_Z = -12.3;
const BANCOS = { eles: 14.2, nos: 21.8 } as const;
const LARGURA_DO_BANCO = 5.6;
/** o degrau de cada fila: a altura do assento e o recuo */
const FILAS = [{ y: 0.33, dz: 0 }, { y: 0.67, dz: -0.5 }, { y: 1.01, dz: -1 }] as const;
/** o quadril do rig sentado fica ~0,45 acima da origem (ver a canga da clareira) */
const QUADRIL_SENTADO = 0.45;
const MEMORIA = 'natal-2026-guerra-no-campinho';
/** o kit de boneco de neve da Valentina: o prêmio da PRIMEIRA vitória (pedido do Renan) */
const FLAG_DO_KIT = 'natal:dia:guerra-kit-de-neve';
const PROMESSA_DO_PREMIO = 'E se o time de vocês dois ganhar, eu tenho um prêmio: um kit de boneco de neve completo, desenhado por mim! Da cartola às botinhas. Fabuloso!';
const R_JOGADOR = 0.42;

/**
 * Quem joga em cada time SAI NO SORTEIO (`minigames/guerraDeNeve/sorteio.ts`):
 * a dupla sempre junta, mais dois da turma; os outros quatro do outro lado.
 */
const NOMES: Record<string, string> = { flynn: 'Flynn', rocco: 'Rocco', luna: 'Luna', sol: 'Sol', estrella: 'Estrella', liz: 'Tia Liz' };
const ARTIGO: Record<string, string> = { flynn: 'no', rocco: 'no', luna: 'na', sol: 'na', estrella: 'na', liz: 'na' };
/** o artigo de cada um ("o Flynn", "a Tia Liz") e o "do"/"da" do nome do time */
const O: Record<string, string> = { flynn: 'o', rocco: 'o', luna: 'a', sol: 'a', estrella: 'a', liz: 'a' };
const DO: Record<string, string> = { flynn: 'do', rocco: 'do', luna: 'da', sol: 'da', estrella: 'da', liz: 'da' };
/** quem dá nome ao time do outro lado: o primeiro desta lista que caiu lá */
const CAPITAES: Sorteado[] = ['rocco', 'flynn', 'liz', 'sol', 'estrella', 'luna'];
/** quem só fica de pé na ponta da arquibancada (as coelhinhas sentam) */
const DE_PE = new Set<string>(['flynn', 'rocco', 'liz']);
/** "o Rocco, a Sol, a Estrella e a Tia Liz" */
const lista = (ids: readonly string[]): string => {
  const n = ids.map((id) => `${O[id]} ${NOMES[id]}`);
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n.at(-1)}` : n[0] ?? '';
};
/** o que cada um diz quando leva */
const AI: Record<string, string> = {
  flynn: 'Uau! Bem no número!',
  rocco: 'Ei! Essa pegou no pelo!',
  luna: 'Ai! Eu… vou torcer daqui.',
  sol: 'Nããão! Eu ia acertar!',
  estrella: '…Bem jogado.',
  liz: '¡Ay, mi madre! Que pontaria!',
};
/** quem ganhou comemora (do lado da dupla ou do outro) */
const FESTA: Record<string, string> = {
  flynn: 'Isso aí, time! Toca aqui!',
  rocco: 'Ahá! Os Dogões não perdoam nem no Natal.',
  luna: 'A gente… ganhou? A gente ganhou!',
  sol: 'GANHAMOS! Eu sabia!',
  estrella: '…Como previsto.',
  liz: '¡Eso! A tia ainda tem braço!',
};
/** quem perdeu PARA a dupla */
const PERDEU_PRA_DUPLA: Record<string, string> = {
  flynn: 'Que jogo! Na próxima eu pego vocês!',
  rocco: 'Tá, tá… foi sorte de principiante.',
  luna: 'Vocês jogaram tão bonito…',
  sol: 'Revanche! Revanche!',
  estrella: '…Dessa vez passa.',
  liz: '¡Ay! Ganharam da tia… merecido!',
};
/** quem perdeu JUNTO com a dupla */
const PERDEMOS: Record<string, string> = {
  flynn: 'Foi por pouco! Bora mais uma?',
  rocco: 'Hmpf. Na revanche eu jogo sério.',
  luna: 'Foi divertido mesmo assim…',
  sol: 'Não valeu! Revanche!',
  estrella: '…Quase.',
  liz: 'Tranquilo, mis niños: na revanche a gente devolve!',
};

/**
 * O LUGAR DE FORA de cada um: na arquibancada do seu lado. Quem senta (as
 * coelhinhas) ganha um degrau livre (sem a plateia); quem não senta (o Flynn,
 * o Rocco, a Tia Liz) fica em pé na ponta dela, olhando o campo. Com o
 * sorteio, o lugar sai do TIME de cada partida. Os da dupla esperam na ponta da
 * deles até o outro sair, e aí sentam juntos na fila do meio.
 */
interface LugarDeFora { x: number; z: number; fila: 0 | 1 | 2 | null }
const banco = (time: Time, fila: 0 | 1 | 2, dx: number): LugarDeFora => ({ x: BANCOS[time] + dx, z: BANCO_Z + FILAS[fila].dz - 0.04, fila });
const ASSENTOS_LIVRES: Record<Time, LugarDeFora[]> = {
  nos: [banco('nos', 0, 0.6), banco('nos', 0, 1.9)],
  eles: [banco('eles', 0, 0), banco('eles', 0, 2.45), banco('eles', 0, -2.45)],
};
const EM_PE: Record<Time, LugarDeFora[]> = {
  nos: [{ x: 25.3, z: -12.4, fila: null }, { x: 26.2, z: -11.85, fila: null }],
  eles: [{ x: 10.7, z: -12.4, fila: null }, { x: 10.5, z: -11.2, fila: null }, { x: 9.85, z: -11.85, fila: null }],
};
/** os da dupla, saindo um de cada vez: esperam aqui, na ponta da arquibancada deles */
const ESPERA_DA_DUPLA: V2[] = [{ x: 24.4, z: -10.95 }, { x: 25.35, z: -11.2 }];
/** e, os dois fora, sentados juntos na fila do meio */
const ASSENTOS_DA_DUPLA = [banco('nos', 1, 1.45), banco('nos', 1, 2.3)];

/** Monta a guerra de neve: as arquibancadas, o convite e o jogo. */
export function montarGuerraDeNeve(w: WorldBuilder, elenco: ElencoDaGuerra, estado: EstadoDaGuerra): void {
  const g0 = w.game;
  const { gina, flynn, rocco, liz } = elenco;
  const [luna, sol, estrella] = elenco.coelhas;

  // ------------------------------------------------- as arquibancadas do Natal
  for (const x of [BANCOS.eles, BANCOS.nos]) {
    const b = fundir(bleachers(LARGURA_DO_BANCO));
    b.name = 'arquibancada-da-guerra';
    w.add(w.place(b, x, 0, BANCO_Z));
    w.blockBox(x, BANCO_Z - 0.5, LARGURA_DO_BANCO / 2, 0.78);
  }

  // ------------------------------------------------- as bolinhas e os farelos
  const geo = geometriaDaBolinha();
  const mat = toon(P.flocoDeNeve);
  const sobra: THREE.Mesh[] = [];
  const nova = (): THREE.Mesh => {
    const b = sobra.pop() ?? new THREE.Mesh(geo, mat);
    b.name = 'bolinha-da-guerra';
    b.castShadow = true;
    b.position.set(0, 0, 0);
    b.visible = true;
    return b;
  };
  const guardar = (b: THREE.Mesh): void => {
    b.removeFromParent();
    sobra.push(b);
  };
  const farelos = new Farelos(96);
  w.add(farelos.lote);

  // ------------------------------------------------- as muretas de neve (só na guerra)
  const muretas = new BarricadasDeNeve(BARRICADAS_DO_CAMPINHO, C.meio);
  muretas.group.visible = false;
  w.add(muretas.group);
  /** o colisor de cada mureta de pé (o mesmo objeto que foi para a lista do mundo, para tirar depois) */
  const colisoresDasMuretas: Array<Collider | null> = BARRICADAS_DO_CAMPINHO.map(() => null);
  const tirarColisor = (i: number): void => {
    const c = colisoresDasMuretas[i];
    if (!c) return;
    const k = w.colliders.indexOf(c);
    if (k >= 0) w.colliders.splice(k, 1);
    colisoresDasMuretas[i] = null;
  };
  /** as muretas de pé, com colisor, para a rodada que começa (ou nada, fora da guerra) */
  const levantarMuretas = (sim: boolean): void => {
    BARRICADAS_DO_CAMPINHO.forEach((_, i) => tirarColisor(i));
    muretas.reconstruir();
    muretas.group.visible = sim;
    if (!sim) return;
    BARRICADAS_DO_CAMPINHO.forEach((b, i) => {
      w.blockBox(b.x, b.z, BARRICADA.MEIA_ESPESSURA, BARRICADA.MEIA_LARGURA);
      colisoresDasMuretas[i] = w.colliders[w.colliders.length - 1];
    });
  };

  // ------------------------------------------------- o relógio do jogo
  let agora = 0;
  const esperas: Array<{ quando: number; pronto: () => void }> = [];
  const esperar = (s: number): Promise<void> => new Promise((pronto) => esperas.push({ quando: agora + s, pronto }));
  const pulos: Array<{ b: Bicho; y0: number; t: number }> = [];
  const pular = (b: Bicho): void => {
    if (pulos.some((p) => p.b === b)) return;
    pulos.push({ b, y0: b.group.position.y, t: 0 });
  };

  // ------------------------------------------------- o corpo de cada bicho na guerra
  /**
   * O que a cena precisa de cada corpo: começar o gesto de pegar (e quando a
   * bolinha aparece na pata), onde ela fica na mão, o arremesso (a bolinha
   * sai no `BOLA.SOLTA` depois de começar), correr, comemorar, levar — e o
   * que liga e desliga entrando e saindo da guerra.
   */
  interface CorpoNaGuerra {
    b: Bicho;
    /** do começo do gesto de pegar até a bolinha aparecer na pata (s) */
    pega: number;
    pegar(): void;
    mao(): THREE.Object3D;
    arremessar(): void;
    correr(sim: boolean): void;
    comemorar(): void;
    levou(): void;
    /** sentado na arquibancada, depois de sair (as coelhinhas torcem) */
    torcer(): void;
    /** entrando na guerra (e a cada rodada nova) */
    preparar(): void;
    /** fora da guerra: tudo como era */
    devolver(): void;
    /** saindo para a arquibancada: larga o que o gesto deixou */
    largar(): void;
  }
  const deAtleta = (b: Flynn): CorpoNaGuerra => ({
    b, pega: ARREMESSO_DO_FLYNN.PEGA,
    pegar: () => b.pegarDoChao(),
    mao: () => b.maoDaBola,
    arremessar: () => b.arremessarDaMao(ARREMESSO_DO_FLYNN.SOLTA - BOLA.SOLTA),
    correr: (sim) => b.correr(sim),
    comemorar: () => b.comemorar(1.2),
    levou: () => pular(b),
    torcer: () => b.comemorar(1.2),
    preparar: () => b.correr(false),
    devolver: () => undefined,
    largar: () => b.correr(false),
  });
  const deCoelha = (c: CoelhaDaTorcida): CorpoNaGuerra => ({
    b: c, pega: BOLINHA_DA_COELHA.PEGA,
    pegar: () => c.pegarDoChao(),
    mao: () => c.maoDaBola,
    arremessar: () => c.arremessar(),
    // a coelhinha corre de saltinho: o passo no ritmo de quem corre
    correr: (sim) => { c.ritmoDoPasso = sim ? 4 : 3.2; },
    comemorar: () => c.torcer(1.1),
    levou: () => { pular(c); c.ficarTimida(1.4); },
    torcer: () => c.torcer(1.6),
    preparar: () => { c.pararAFesta(); c.semPompons(true); c.ritmoDoPasso = 3.2; },
    devolver: () => { c.semPompons(false); c.ritmoDoPasso = 1; },
    // sentada na arquibancada, os pompons voltam: é para torcer
    largar: () => { c.semPompons(false); c.ritmoDoPasso = 1; },
  });
  /** a Tia Liz não tem gesto de bolinha: a pata dela vai aos pontos pela cena (`maoPara`), e ela abaixa (`curvar`) */
  const pegaDaLiz = new THREE.Object3D();
  pegaDaLiz.name = 'mao-da-bola-da-liz';
  let gestoDaLiz = 0;
  const ponto = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  const corpoDaLiz: CorpoNaGuerra = {
    b: liz, pega: 0.42,
    pegar: () => {
      const n = ++gestoDaLiz;
      liz.curvar(1);
      liz.maoPara(1, ponto(0.14, 0.06, 0.5), true);
      liz.olharPara(null);
      void esperar(BOLA.FAZER * 0.78).then(() => {
        if (n !== gestoDaLiz) return;
        liz.curvar(0);
        liz.maoPara(1, ponto(0.22, 1.0, 0.32), true);
      });
    },
    mao: () => pegaDaLiz,
    arremessar: () => {
      const n = ++gestoDaLiz;
      liz.curvar(0);
      // para trás e para o alto, por cima do ombro, e solta na frente
      liz.maoPara(1, ponto(0.3, 1.8, -0.3), true);
      void esperar(BOLA.SOLTA - 0.1).then(() => { if (n === gestoDaLiz) liz.maoPara(1, ponto(0.18, 1.45, 0.75), true); });
      void esperar(BOLA.SOLTA + BOLA.RECUPERA).then(() => { if (n === gestoDaLiz) liz.maoPara(1, null); });
    },
    correr: (sim) => { liz.ritmoDoPasso = sim ? 3.6 : 3; },
    comemorar: () => liz.acenar(1.2),
    levou: () => { pular(liz); gestoDaLiz++; liz.curvar(0); liz.maoPara(1, null); liz.maosNaCintura(1.6); },
    torcer: () => liz.acenar(1.4),
    preparar: () => { liz.largarTudo(); liz.segurar(pegaDaLiz, 1); liz.ritmoDoPasso = 3; liz.curvar(0); liz.maoPara(1, null); },
    devolver: () => { gestoDaLiz++; liz.largarTudo(); liz.curvar(0); liz.maoPara(1, null); liz.olharPara(null); liz.ritmoDoPasso = 1; },
    largar: () => { gestoDaLiz++; liz.curvar(0); liz.maoPara(1, null); liz.ritmoDoPasso = 1; },
  };
  const corpos: Record<string, CorpoNaGuerra> = {
    flynn: deAtleta(flynn), rocco: deAtleta(rocco),
    luna: deCoelha(luna), sol: deCoelha(sol), estrella: deCoelha(estrella),
    liz: corpoDaLiz,
  };

  // ------------------------------------------------- a partida
  type Fase = 'fora' | 'arrumando' | 'rodada' | 'fim';
  let fase: Fase = 'fora';
  let partida: Partida | null = null;
  const cerebros = new Map<string, Cerebro>();
  /** o sorteio da cena, com o `this` dele (passado solto, `w.rng` perde a semente) */
  const sorte = (): number => w.rng();
  /** na mão de cada um, a bolinha que ainda não saiu */
  const naMao = new Map<string, THREE.Mesh>();
  /** as que voam, com a diferença da mão até o ponto das regras (some em 0,1 s) */
  const noAr = new Map<number, { malha: THREE.Mesh; desvio: THREE.Vector3 }>();
  /** quem saiu e está indo para a arquibancada (o `lugar` é onde para) */
  const saindo = new Map<string, V2 & { chegou: boolean; lugar: LugarDeFora | null }>();
  let travado = false;
  /** uma fala, a troca de quem joga ou a dupla indo sentar: o jogador fica parado */
  let segurando = 0;
  /** os dois da dupla fora, sentados juntos na arquibancada */
  let duplaSentada = false;
  /** a ida dos dois para a arquibancada (o fim da rodada espera ela acabar) */
  let sentando: Promise<void> | null = null;
  /** o último ponto mandado ao par (para não mandar de novo a cada quadro) */
  let ultimoDoPar: V2 | null = null;
  /**
   * para o teste: os jeitos de quem joga contra e do par, e a PRESSA (`vezes`):
   * o Chromium sem placa roda esta vista a poucos quadros, e a partida inteira
   * levaria meia hora — com `vezes` o relógio da guerra (as regras, os
   * cérebros, as esperas e o passo dos bichos) anda mais depressa; `times` fixa
   * o sorteio e `semAcertoDeMira` tira o acerto da mira. Só o teste mexe.
   */
  const ajustes: { jeitoDeles: JeitoNaGuerra | null; jeitoDosNossos: JeitoNaGuerra | null; jeitoDoPar: JeitoNaGuerra | null; vezes: number; muretas: boolean; times: TimesSorteados | null; semAcertoDeMira: boolean } = { jeitoDeles: null, jeitoDosNossos: null, jeitoDoPar: null, vezes: 1, muretas: true, times: null, semAcertoDeMira: false };
  /** quantas partidas cada time ganhou nesta visita (o placar das revanches) */
  const vitorias: Record<Time, number> = { nos: 0, eles: 0 };

  const ehDupla = (g: GameAPI, id: string): boolean => id === g.playerId() || id === g.companionId();
  const nomeDe = (g: GameAPI, id: string): string => (id === g.playerId() ? g.playerName() : id === g.companionId() ? g.companionName() : NOMES[id] ?? id);
  const quemDe = (g: GameAPI, id: string): 'jogador' | 'parceiro' => (id === g.playerId() ? 'jogador' : 'parceiro');

  /** a altura de cada um (o cilindro do acerto) */
  const alturaDo = (b: Bicho): number => {
    const caixa = new THREE.Box3().setFromObject(b.group);
    return caixa.isEmpty() ? 1.6 : Math.max(1.1, caixa.max.y - b.group.position.y);
  };

  /** os times desta partida (o sorteio; o teste pode fixar por `ajustes.times`) */
  let times: TimesSorteados = { nos: ['flynn', 'luna'], eles: ['rocco', 'sol', 'estrella', 'liz'] };
  /** o lugar de fora de cada bicho NESTA partida (o mesmo objeto, refeito a cada sorteio) */
  const LUGARES: Record<string, LugarDeFora> = {};
  const bichoDe: Record<Sorteado, Bicho> = { flynn, rocco, luna, sol, estrella, liz };
  const MEDIDA: Record<Sorteado, { teto: number; raio: number }> = {
    flynn: { teto: 2.1, raio: 0.3 }, rocco: { teto: 2.2, raio: 0.3 }, liz: { teto: 1.9, raio: 0.36 },
    luna: { teto: 1.6, raio: 0.22 }, sol: { teto: 1.6, raio: 0.22 }, estrella: { teto: 1.6, raio: 0.22 },
  };
  /** o nome do time do outro lado: "Time do Rocco" */
  const capitaoDeles = (): Sorteado => CAPITAES.find((id) => times.eles.includes(id)) ?? times.eles[0];
  const timeDeles = (): string => `time ${DO[capitaoDeles()]} ${NOMES[capitaoDeles()]}`;

  const novaPartida = (g: GameAPI): Partida => {
    // o sorteio é de verdade (o `w.rng()` da cena tem semente: todo save começaria com os mesmos dois)
    times = ajustes.times ?? sortearTimes(Math.random, times);
    const atleta = (id: Sorteado, time: Time) => ({ id, time, altura: Math.min(MEDIDA[id].teto, alturaDo(bichoDe[id])), raio: MEDIDA[id].raio });
    const p = new Partida({
      campo: C,
      atletas: [
        // a ordem é a do comprido do campo: a dupla no meio do time dela
        atleta(times.nos[0], 'nos'),
        { id: g.playerId(), time: 'nos', altura: 1.75 },
        { id: g.companionId(), time: 'nos', altura: 1.75 },
        atleta(times.nos[1], 'nos'),
        ...times.eles.map((id) => atleta(id, 'eles')),
      ],
      rodadasParaVencer: 1,
      rng: sorte,
      barricadas: ajustes.muretas ? BARRICADAS_DO_CAMPINHO : [],
    });
    // o lugar de fora de cada um, do lado do time dele
    for (const k of Object.keys(LUGARES)) delete LUGARES[k];
    for (const time of ['nos', 'eles'] as const) {
      let sentados = 0, emPe = 0;
      for (const id of times[time]) LUGARES[id] = DE_PE.has(id) ? EM_PE[time][emPe++] : ASSENTOS_LIVRES[time][sentados++];
    }
    // a mira acertada pelo sorteio: o time favorecido erra um pouco mais
    const k = ajustes.semAcertoDeMira ? 1 : miraDoSorteio(times.nos);
    cerebros.clear();
    for (const id of times.nos) cerebros.set(id, new Cerebro(p, id, ajustes.jeitoDosNossos ?? comMira(JEITOS[id], 1 / k), sorte));
    for (const id of times.eles) cerebros.set(id, new Cerebro(p, id, ajustes.jeitoDeles ?? comMira(JEITOS[id], k), sorte));
    // os dois da dupla têm cérebro: só pensa quem NÃO é controlado (e troca quando quem joga leva)
    cerebros.set('ari', new Cerebro(p, 'ari', ajustes.jeitoDoPar ?? comMira(JEITOS.par, 1 / k), sorte));
    cerebros.set('renan', new Cerebro(p, 'renan', ajustes.jeitoDoPar ?? comMira(JEITOS.par, 1 / k), sorte));
    return p;
  };

  // ------------------------------------------------- quem estava onde (para devolver)
  interface Guardado { b: Bicho; pos: THREE.Vector3; giro: number }
  let guardados: Guardado[] = [];
  const todos = (): Bicho[] => [gina, flynn, rocco, ...elenco.coelhas, elenco.noel, elenco.gatito, elenco.valentina, elenco.pietro, liz, elenco.josefina, elenco.capy, elenco.walter];
  const guardar0 = (): void => {
    guardados = todos().map((b) => ({ b, pos: b.group.position.clone(), giro: b.group.rotation.y }));
  };

  /** quem não joga vai para a arquibancada: sentados nos degraus, de frente para o campo */
  const plateia = (): void => {
    const sentar = (b: Bicho, l: LugarDeFora): void => b.sentarEm(l.x, l.z, 0, FILAS[l.fila ?? 0].y);
    sentar(elenco.gatito, banco('eles', 0, -1.25));
    sentar(elenco.walter, banco('eles', 0, 1.2));
    sentar(elenco.noel, banco('eles', 1, -0.4));
    sentar(elenco.josefina, banco('eles', 1, 1.7));
    sentar(elenco.capy, banco('eles', 2, -1.6));
    sentar(elenco.pietro, banco('nos', 0, -1.5));
    sentar(elenco.valentina, banco('nos', 1, 0.2));
    gina.entrarEmServico();
    gina.group.position.set(ARBITRA.x, 0, ARBITRA.z);
    gina.group.rotation.y = 0;
    gina.encarar(MEIO_DO_CAMPO.x, MEIO_DO_CAMPO.z + 4);
  };

  /** cada um no lugar de começo da rodada */
  const arrumar = (g: GameAPI, p: Partida): void => {
    for (const m of naMao.values()) guardar(m);
    naMao.clear();
    g.segurarNaCena(g.playerId(), null);
    g.segurarNaCena(g.companionId(), null);
    g.setSitting(false);
    for (const v of noAr.values()) guardar(v.malha);
    noAr.clear();
    saindo.clear();
    duplaSentada = false;
    for (const a of p.atletas) {
      const ini = p.posicaoInicial(a);
      if (a.id === g.playerId()) g.releasePlayer(ini.x, ini.z, ini.olhar);
      else if (a.id === g.companionId()) g.releaseCompanion(ini.x, ini.z, ini.olhar);
      else {
        const c = corpos[a.id];
        c.b.levantar();
        c.b.entrarEmServico();
        c.preparar();
        c.b.group.position.set(ini.x, 0, ini.z);
        c.b.group.rotation.y = ini.olhar;
        c.b.encarar(C.meio, ini.z);
      }
      a.x = ini.x; a.z = ini.z; a.olhar = ini.olhar;
    }
    levantarMuretas(p.barricadas.length > 0);
    g.lockPlayer(true);
    travado = true;
    g.limitarJogador({ minX: C.meio + C.folgaDoMeio - R_JOGADOR, maxX: C.fundoNos + R_JOGADOR, minZ: C.zMin - R_JOGADOR, maxZ: C.zMax + R_JOGADOR });
    g.holdCompanion(C.meio - 4, g.companionPosition().z);
    ultimoDoPar = null;
    for (const c of cerebros.values()) c.reiniciar();
  };

  /** o placar: quantos de cada time ainda estão de pé */
  const mostrarPlacar = (g: GameAPI): void => {
    if (!partida) return;
    g.showPlacar({ eu: 'Nosso time', ele: `Time ${DO[capitaoDeles()]} ${NOMES[capitaoDeles()]}`, meus: partida.vivosDo('nos').length, dele: partida.vivosDo('eles').length });
  };

  const rodar = (g: GameAPI): void => {
    if (!partida) return;
    mostrarPlacar(g);
    g.som('apito');
    g.toast(vitorias.nos + vitorias.eles === 0 ? 'Gina: “Valendo!”' : 'Gina: “Revanche… valendo!”', '🦒');
    fase = 'rodada';
    travado = true; // a sincronia do quadro solta
  };

  /**
   * A Gina diz como o sorteio saiu, e quem caiu longe de quem comenta: as
   * irmãs separadas, o Flynn e o Rocco do mesmo lado (ou não), a Tia Liz.
   */
  const apresentarTimes = async (g: GameAPI): Promise<void> => {
    await g.say([`Os times saíram no sorteio! Vocês dois, ${lista(times.nos)} de um lado; ${lista(times.eles)} do outro.`], 'Gina');
    const coelhas = ['luna', 'sol', 'estrella'] as const;
    const comAGente = coelhas.filter((c) => times.nos.includes(c));
    const doOutro = coelhas.filter((c) => times.eles.includes(c));
    if (comAGente.length && doOutro.length) {
      const fala = comAGente[0];
      const irmas = doOutro.length > 1 ? 'as minhas irmãs' : `a ${NOMES[doOutro[0]]}`;
      const DE_CA: Record<string, string> = { luna: `Eu contra ${irmas}?!`, sol: `Eu contra ${irmas}? Vai ter troco!`, estrella: `…Contra ${irmas}. Interessante.` };
      await g.say([DE_CA[fala]], NOMES[fala]);
      const resp = doOutro.includes('sol') ? 'sol' : doOutro[0];
      const DE_LA: Record<string, string> = { luna: 'Desculpa desde já, maninha…', sol: 'Sem dó, maninha!', estrella: '…Nada pessoal, maninha.' };
      await g.say([DE_LA[resp]], NOMES[resp]);
    } else if (doOutro.length === 3) {
      await g.say(['As três irmãs no mesmo time! Ninguém segura a gente!'], 'Sol');
    }
    const flynnCa = times.nos.includes('flynn'), roccoCa = times.nos.includes('rocco');
    if (flynnCa && roccoCa) {
      await g.say(['Eu e o Flynn no mesmo time? Só hoje, hein. Não espalha.'], 'Rocco');
    } else if (flynnCa !== roccoCa) {
      await g.say(['Gatitos contra Dogões até na neve, Flynn. Hoje eu te pego.'], 'Rocco');
      await g.say(['Vem, Rocco!'], 'Flynn');
    } else {
      await g.say(['Eu e o Rocco do mesmo lado? Agora ninguém escapa!'], 'Flynn');
    }
    if (times.nos.includes('liz')) await g.say(['¡Vamos, mis niños! A tia joga com vocês!'], 'Tia Liz');
  };

  /** a primeira vitória da dupla: a Valentina desce da arquibancada com o kit de boneco de neve */
  const premioDaVitoria = async (g: GameAPI): Promise<void> => {
    if (g.flag(FLAG_DO_KIT)) return;
    g.setFlag(FLAG_DO_KIT);
    await g.say([
      'Bravíssimo! Prometido é devido: o kit de boneco de neve, um para cada!',
      'A cartola com o azevinho, o cachecol listrado, a barriga de duas bolas, a calça fofinha, as luvinhas de floco e as botinhas de pompom. Vão ficar um ARRASO.',
    ], 'Valentina');
    for (const peca of KIT_DE_BONECO_DE_NEVE) g.ganharPeca(peca);
    g.toast('O kit de boneco de neve foi para o guarda-roupa dos dois!', '☃️');
  };

  // ------------------------------------------------- começar
  const comecar = async (g: GameAPI): Promise<void> => {
    // a bolinha solta devolvida pelo par tem que terminar antes
    const soltas = w.root.userData.bolinhasDeNeve as { ocupado?: () => boolean } | undefined;
    for (let i = 0; i < 60 && soltas?.ocupado?.(); i++) await esperar(0.1);
    estado.ativa = true;
    fase = 'arrumando';
    g.lockPlayer(true);
    await g.escurecerTela(true);
    guardar0();
    plateia();
    vitorias.nos = 0; vitorias.eles = 0;
    partida = novaPartida(g);
    g.bloquearTroca(true);
    arrumar(g, partida);
    g.focusCamera(alvoDaCamera);
    g.enquadrar(17, 14.5, { rente: true });
    await esperar(0.3);
    await g.escurecerTela(false);
    await apresentarTimes(g);
    if (partida.barricadas.length && !g.flag('natal:dia:guerra-muretas')) {
      g.setFlag('natal:dia:guerra-muretas');
      await g.say([
        'E olha as muretas de neve, duas de cada lado! Abaixado atrás delas, fazendo a bolinha, quem joga de lá acerta os blocos.',
        'De pé, o peito passa da mureta — cuidado! E cada bolinha leva um pedaço: na quarta, ela desmancha.',
      ], 'Gina');
    }
    rodar(g);
  };

  const alvoDaCamera = new THREE.Object3D();
  alvoDaCamera.position.set(MEIO_DO_CAMPO.x + 0.6, 0, MEIO_DO_CAMPO.z - 0.4);
  w.root.add(alvoDaCamera);

  // ------------------------------------------------- terminar (revanche ou volta)
  const terminar = async (g: GameAPI, p: Partida): Promise<void> => {
    fase = 'fim';
    const ganhamos = p.vencedor === 'nos';
    vitorias[ganhamos ? 'nos' : 'eles'] += 1;
    g.lockPlayer(true);
    travado = true;
    g.mirarJogador(null);
    if (sentando) await sentando;
    await esperar(1.1);
    if (partida !== p) return;
    g.som('apito');
    const ultimo = p.vivosDo(p.vencedor ?? 'nos')[0];
    if (ganhamos) {
      if (!duplaSentada) {
        if (p.atleta(g.playerId()).vivo) g.comemorar('jogador');
        if (p.atleta(g.companionId()).vivo) g.comemorar('parceiro');
      }
      for (const id of times.nos) (p.atleta(id).vivo ? corpos[id].comemorar : corpos[id].torcer)();
      g.bump('natal.guerra.vitorias');
      const quem = ultimo ? nomeDe(g, ultimo.id) : g.playerName();
      const sobrou = p.vivosDo('nos').length;
      await g.say([sobrou > 1 ? `Fim de jogo! Ainda tem ${sobrou} de pé no time de vocês… vitória do time de ${g.playerName()} e ${g.companionName()}!` : `Fim de jogo! ${quem} é o último de pé — vitória do time de ${g.playerName()} e ${g.companionName()}!`], 'Gina');
      const nossoQueFala = [...times.nos].sort((x, y) => CAPITAES.indexOf(x) - CAPITAES.indexOf(y))[0];
      await g.say([FESTA[nossoQueFala]], NOMES[nossoQueFala]);
      await g.say([PERDEU_PRA_DUPLA[capitaoDeles()]], NOMES[capitaoDeles()]);
      if (!g.flag(MEMORIA)) {
        g.setFlag(MEMORIA);
        g.unlock({
          id: MEMORIA, title: 'Guerra de neve no campinho', place: 'Parque Villa Lobos', icon: '☃️',
          note: `No dia de Natal, o campinho de frisbee virou campo de batalha: a Gina apitou, a turma lotou a arquibancada e os times saíram no sorteio — os dois, com ${lista(times.nos)}, contra ${lista(times.eles)}. Na bolinha de neve — abaixa, aperta, joga e sai do caminho; quem levava ia para a arquibancada — sobrou gente do time deles de pé.`,
        });
      }
      await premioDaVitoria(g);
    } else {
      for (const id of times.eles) (p.atleta(id).vivo ? corpos[id].comemorar : corpos[id].torcer)();
      g.bump('natal.guerra.derrotas');
      await g.say([ultimo ? `Fim de jogo! ${NOMES[ultimo.id] ?? ultimo.id} ficou de pé — vitória do ${timeDeles()}!` : `Fim de jogo! Vitória do ${timeDeles()}!`], 'Gina');
      await g.say([FESTA[capitaoDeles()]], NOMES[capitaoDeles()]);
      const outraFesta = ultimo && ultimo.id !== capitaoDeles() ? ultimo.id : null;
      if (outraFesta && FESTA[outraFesta]) await g.say([FESTA[outraFesta]], NOMES[outraFesta]);
      const nossoQueFala = times.nos.includes('flynn') ? 'flynn' : times.nos[0];
      await g.say([PERDEMOS[nossoQueFala]], NOMES[nossoQueFala]);
    }
    const i = await g.ask(`Mais uma? (${vitorias.nos} a ${vitorias.eles} hoje)`, ['Revanche!', 'Chega por hoje']);
    if (i === 0) {
      await g.escurecerTela(true);
      partida = novaPartida(g);
      arrumar(g, partida);
      await esperar(0.3);
      await g.escurecerTela(false);
      rodar(g);
      return;
    }
    await sair(g);
  };

  /** todo mundo de volta para onde estava, e o parque volta a ser o parque */
  const sair = async (g: GameAPI): Promise<void> => {
    fase = 'fora';
    await g.escurecerTela(true);
    for (const m of naMao.values()) guardar(m);
    naMao.clear();
    for (const v of noAr.values()) guardar(v.malha);
    noAr.clear();
    saindo.clear();
    duplaSentada = false;
    g.segurarNaCena(g.playerId(), null);
    g.segurarNaCena(g.companionId(), null);
    g.setSitting(false);
    g.mirarJogador(null);
    g.limitarJogador(null);
    g.bloquearTroca(false);
    g.showPlacar(null);
    levantarMuretas(false);
    g.focusCamera(null);
    g.setZoom(14);
    for (const c of Object.values(corpos)) c.devolver();
    for (const { b, pos, giro } of guardados) {
      b.levantar();
      b.group.position.copy(pos);
      b.group.rotation.y = giro;
      b.pararDeEncarar();
      if (elenco.deServico.has(b)) b.entrarEmServico();
      else b.voltarAPassear();
    }
    flynn.correr(true);
    rocco.correr(true);
    g.releasePlayer(CONVITE.x - 0.4, CONVITE.z + 0.9, -Math.PI / 2);
    g.releaseCompanion(CONVITE.x - 1.3, CONVITE.z + 0.4, -Math.PI / 2);
    g.freeCompanion();
    partida = null;
    estado.ativa = false;
    await esperar(0.2);
    await g.escurecerTela(false);
    g.lockPlayer(false);
    travado = false;
  };

  // ------------------------------------------------- o convite
  const convite = w.interact({
    id: 'natal:dia:guerra-de-neve',
    x: CONVITE.x, z: CONVITE.z, radius: 1.6,
    label: 'Guerra de neve com a Gina', icon: '☃️',
    priority: 2,
    highlight: gina.group,
    onInteract: async (g) => {
      if (estado.ativa) return;
      gina.encarar(g.playerPosition().x, g.playerPosition().z);
      const primeira = !g.flag('natal:dia:guerra-convite');
      if (primeira) {
        await g.say(['Ei, vocês dois! O campinho tá todo branquinho… que tal uma guerra de neve, time contra time?'], 'Gina');
        await g.say(['Os times saem no sorteio: vocês dois e mais dois da turma contra outros quatro. O resto da turma quer arquibancada!'], 'Gina');
        if (!g.flag(FLAG_DO_KIT)) await g.say([PROMESSA_DO_PREMIO], 'Valentina');
      } else {
        await g.say(['Mais uma guerra de neve? O apito tá aqui esperando — e os times saem no sorteio de novo.'], 'Gina');
        if (!g.flag(FLAG_DO_KIT)) await g.say(['O kit de boneco de neve continua esperando o time de vocês ganhar, hein!'], 'Valentina');
      }
      const i = await g.ask('Topam?', ['Bora!', 'Agora não']);
      gina.pararDeEncarar();
      if (i !== 0) {
        await g.say(['Tá bom. Quando quiserem, é só chamar.'], 'Gina');
        return;
      }
      if (primeira) {
        g.setFlag('natal:dia:guerra-convite');
        await g.say([
          'Cada time do seu lado da risca do meio. Na neve, aperta E (ou o ✨) para abaixar e fazer a bolinha — abaixado não dá pra fugir, hein!',
          'Com ela na mão, E de novo joga em quem estiver na sua frente.',
          'A bolinha voa de verdade: viu vindo, sai do caminho! Quem leva vai pra arquibancada assistir.',
          'Se quem está jogando levar, o jogo passa pro outro de vocês dois. O time que tiver o último de pé ganha!',
        ], 'Gina');
      }
      await comecar(g);
    },
  });

  // ------------------------------------------------- o botão do jogo (anda com quem joga)
  const botao = w.interact({
    id: 'natal:guerra:bolinha',
    x: 0, z: 0, radius: 1.5,
    label: 'Fazer bolinha de neve', icon: '❄️',
    priority: 8,
    onInteract: (g) => {
      if (!partida || fase !== 'rodada' || segurando > 0) return;
      const eu = g.playerId();
      const a = partida.atleta(eu);
      if (!a.vivo || !partida.livre(a)) return;
      if (!a.comBola) partida.fazer(eu);
      else {
        const alvo = partida.alvoNaFrente(eu, g.playerFacing());
        partida.jogar(eu, alvo?.id ?? null);
      }
    },
  });
  botao.enabled = false;

  // ------------------------------------------------- os eventos da partida, no corpo
  /** a direção da última bolinha que bateu numa mureta (o desmanche cai para lá) */
  let ultimaBatida = { vx: 0, vz: 0 };
  const tratar = (g: GameAPI, p: Partida, e: EventoDaGuerra): void => {
    switch (e.tipo) {
      case 'abaixou': {
        const id = e.atleta;
        if (ehDupla(g, id)) {
          const quem = quemDe(g, id);
          if (quem === 'parceiro') {
            const f = g.companionFacing(), q = g.companionPosition();
            g.holdCompanion(q.x + Math.sin(f), q.z + Math.cos(f));
            ultimoDoPar = null;
          }
          g.abaixarParaPegar(quem);
          void esperar(ABAIXAR * MAOS_NO_CHAO).then(() => {
            const a = p.atleta(id);
            if (!a.vivo || a.fazendo <= 0 || partida !== p) return;
            const pos = id === g.playerId() ? g.playerPosition() : g.companionPosition();
            g.som('cavar');
            farelos.espirrar(new THREE.Vector3(pos.x - 0.3, 0.05, pos.z), 5);
            const m = nova();
            naMao.set(id, m);
            g.segurarNaCena(id, m, 'upright');
          });
        } else {
          const c = corpos[id];
          c.b.seguir(c.b.x, c.b.z);
          c.pegar();
          void esperar(c.pega).then(() => {
            const a = p.atleta(id);
            if (!a.vivo || a.fazendo <= 0 || partida !== p) return;
            const f = c.b.group.rotation.y;
            farelos.espirrar(new THREE.Vector3(c.b.x + Math.sin(f) * 0.35, 0.05, c.b.z + Math.cos(f) * 0.35), 5);
            const m = nova();
            c.mao().add(m);
            naMao.set(id, m);
          });
        }
        break;
      }
      case 'fez':
        // a malha já está na mão (pôs-se no meio do gesto); se o gesto foi rápido demais, põe agora
        if (!naMao.has(e.atleta)) {
          const m = nova();
          naMao.set(e.atleta, m);
          if (ehDupla(g, e.atleta)) g.segurarNaCena(e.atleta, m, 'upright');
          else corpos[e.atleta].mao().add(m);
        }
        break;
      case 'armou': {
        const alvo = e.alvo ? p.atleta(e.alvo) : null;
        if (ehDupla(g, e.atleta)) {
          const quem = quemDe(g, e.atleta);
          if (alvo) {
            if (quem === 'jogador') g.mirarJogador({ x: alvo.x, z: alvo.z });
            else g.holdCompanion(alvo.x, alvo.z);
          }
          if (quem === 'parceiro') ultimoDoPar = null;
          g.arremessar(quem);
        } else {
          const c = corpos[e.atleta];
          c.b.seguir(c.b.x, c.b.z);
          if (alvo) {
            c.b.group.rotation.y = Math.atan2(alvo.x - c.b.x, alvo.z - c.b.z);
            c.b.encarar(alvo.x, alvo.z);
          }
          c.arremessar();
        }
        break;
      }
      case 'soltou': {
        const id = e.atleta;
        g.som('lancar');
        const m = naMao.get(id) ?? nova();
        naMao.delete(id);
        const mao = m.parent ? m.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(e.bola.x, e.bola.y, e.bola.z);
        if (ehDupla(g, id)) g.segurarNaCena(id, null);
        w.root.add(m);
        m.position.copy(mao);
        m.scale.setScalar(1);
        noAr.set(e.bola.id, { malha: m, desvio: mao.sub(new THREE.Vector3(e.bola.x, e.bola.y, e.bola.z)) });
        break;
      }
      case 'caiu': {
        const v = noAr.get(e.bola.id);
        if (v) { guardar(v.malha); noAr.delete(e.bola.id); }
        farelos.espirrar(new THREE.Vector3(e.x, 0.06, e.z), 10);
        g.som('ploc');
        break;
      }
      case 'bateu': {
        const v = noAr.get(e.bola.id);
        if (v) { guardar(v.malha); noAr.delete(e.bola.id); }
        const pt = new THREE.Vector3(e.bola.x, e.bola.y, e.bola.z);
        farelos.espirrar(pt, 16, new THREE.Vector3(-e.bola.vx, 0, -e.bola.vz).normalize());
        muretas.bater(e.barricada, pt, e.bola.vx, e.bola.vz);
        ultimaBatida = { vx: e.bola.vx, vz: e.bola.vz };
        g.som('ploc');
        break;
      }
      case 'desmanchou': {
        const b = p.barricadas[e.barricada];
        muretas.desmanchar(e.barricada, ultimaBatida.vx, ultimaBatida.vz);
        tirarColisor(e.barricada);
        for (let k = -1; k <= 1; k++) farelos.espirrar(new THREE.Vector3(b.x, 0.5, b.z + k * 0.6), 10);
        g.som('cavar');
        break;
      }
      case 'acertou': {
        const v = noAr.get(e.bola.id);
        if (v) { guardar(v.malha); noAr.delete(e.bola.id); }
        const pt = new THREE.Vector3(e.bola.x, e.bola.y, e.bola.z);
        farelos.espirrar(pt, 18, new THREE.Vector3(-e.bola.vx, 0, -e.bola.vz).normalize());
        g.som('ploc');
        const quem = e.atleta;
        // a bolinha que estava na mão de quem levou cai junto
        const naMaoDele = naMao.get(quem);
        if (naMaoDele) { guardar(naMaoDele); naMao.delete(quem); }
        mostrarPlacar(g);
        if (ehDupla(g, quem)) aoLevarDaDupla(g, p, quem);
        else {
          const c = corpos[quem];
          c.b.seguir(c.b.x, c.b.z);
          c.levou();
          c.b.aoSoar?.();
          g.toast(`${NOMES[quem]}: “${AI[quem]}”`, '❄️');
          const l = LUGARES[quem];
          void esperar(0.6).then(() => {
            if (partida !== p) return;
            c.largar();
            // até a frente da arquibancada; quem senta sobe no degrau dali
            saindo.set(quem, { x: l.x, z: l.fila === null ? l.z : BANCO_Z + 0.85, chegou: false, lugar: l });
          });
        }
        // quem acertou comemora, e quem já saiu do time dele torce da arquibancada
        if (!ehDupla(g, e.dono)) corpos[e.dono]?.comemorar();
        for (const [id, s] of saindo) {
          if (s.chegou && !ehDupla(g, id) && p.atleta(id).time === p.atleta(e.dono).time) corpos[id].torcer();
        }
        break;
      }
      case 'fimDaRodada':
        mostrarPlacar(g);
        if (p.fase === 'fim') void terminar(g, p);
        break;
      case 'fim':
        break;
    }
  };

  /** alguém da dupla levou: quem era controlado passa o controle ao par (se o par ainda está de pé) */
  const aoLevarDaDupla = (g: GameAPI, p: Partida, quem: string): void => {
    g.som('grito');
    g.segurarNaCena(quem, null);
    const outro = quem === g.playerId() ? g.companionId() : g.playerId();
    const outroDePe = p.atleta(outro).vivo;
    const espera = ESPERA_DA_DUPLA[quem === 'ari' ? 0 : 1];
    if (quem === g.playerId()) {
      g.pularJogador(0.14, 0.32);
      g.mirarJogador(null);
      if (outroDePe) {
        segurando += 1;
        void esperar(0.7).then(() => {
          segurando -= 1;
          if (partida !== p || fase !== 'rodada') return;
          if (!p.atleta(outro).vivo) { sentarADupla(g, p); return; }
          const saiu = g.playerName();
          g.swapCharacters();
          g.toast(`${saiu}: “Fui! Agora é com você, ${g.playerName()}!”`, '❄️');
          ultimoDoPar = null;
          g.commandCompanion(espera.x, espera.z);
          saindo.set(quem, { x: espera.x, z: espera.z, chegou: false, lugar: null });
        });
      } else {
        g.toast(`${g.playerName()}: “Ai! Me pegaram!”`, '❄️');
        sentarADupla(g, p);
      }
    } else {
      g.toast(`${g.companionName()}: “Ai! Me pegaram!”`, '❄️');
      ultimoDoPar = null;
      const f = g.companionFacing(), q = g.companionPosition();
      g.holdCompanion(q.x + Math.sin(f), q.z + Math.cos(f));
      if (!outroDePe) { sentarADupla(g, p); return; }
      void esperar(0.55).then(() => {
        if (partida !== p || duplaSentada) return;
        g.commandCompanion(espera.x, espera.z);
        saindo.set(quem, { x: espera.x, z: espera.z, chegou: false, lugar: null });
      });
    }
  };

  /**
   * OS DOIS FORA: quem joga não tem como andar sozinho até a arquibancada (o
   * motor só anda com ele pelas teclas), então a tela escurece um instante e
   * os dois aparecem sentados juntos na fila do meio — e a rodada continua,
   * com a câmera no campo, até o Flynn e a Luna (ou o time do Rocco) decidirem.
   */
  const sentarADupla = (g: GameAPI, p: Partida): void => {
    if (sentando || duplaSentada) return;
    segurando += 1;
    sentando = (async () => {
      await esperar(0.9);
      if (partida === p && fase === 'rodada') {
        await g.escurecerTela(true);
        if (partida === p) {
          const [a, b] = ASSENTOS_DA_DUPLA;
          g.limitarJogador(null);
          g.mirarJogador(null);
          g.segurarNaCena(g.playerId(), null);
          g.segurarNaCena(g.companionId(), null);
          g.ridePlayer(assentoDaDupla, new THREE.Vector3(a.x - assentoDaDupla.position.x, FILAS[1].y - QUADRIL_SENTADO, 0.04), 1, 0);
          g.rideCompanion(assentoDaDupla, new THREE.Vector3(b.x - assentoDaDupla.position.x, FILAS[1].y - QUADRIL_SENTADO, 0.04), 1, 0);
          g.setSitting(true);
          saindo.delete(g.playerId());
          saindo.delete(g.companionId());
          duplaSentada = true;
        }
        await esperar(0.25);
        await g.escurecerTela(false);
        if (partida === p && fase === 'rodada' && p.vivosDo('nos').length) {
          const deFe = times.nos.filter((id) => p.atleta(id).vivo).map((id) => `${O[id] === 'o' ? 'pelo' : 'pela'} ${NOMES[id]}`);
          g.toast(`${g.playerName()}: “Agora é torcer ${deFe.join(' e ')}!”`, '📣');
        }
      }
      segurando -= 1;
      sentando = null;
    })();
  };
  const assentoDaDupla = new THREE.Object3D();
  assentoDaDupla.name = 'assento-da-dupla-na-guerra';
  assentoDaDupla.position.set(BANCOS.nos, 0, BANCO_Z + FILAS[1].dz - 0.04);
  w.root.add(assentoDaDupla);

  // ------------------------------------------------- todo quadro
  const olharDe = (p: Partida, id: string): V2 => {
    const c = cerebros.get(id);
    const alvo = c?.alvoAtual ? p.atleta(c.alvoAtual) : null;
    if (alvo?.vivo) return alvo;
    const a = p.atleta(id);
    const vivos = p.vivosDo(p.adversario(a.time));
    return vivos.sort((x, y) => Math.hypot(x.x - a.x, x.z - a.z) - Math.hypot(y.x - a.x, y.z - a.z))[0] ?? { x: C.meio, z: a.z };
  };

  w.onUpdate((dtDoJogo) => {
    const dt = dtDoJogo * ajustes.vezes;
    agora += dt;
    for (let i = esperas.length - 1; i >= 0; i--) {
      if (esperas[i].quando <= agora) esperas.splice(i, 1)[0].pronto();
    }
    for (let i = pulos.length - 1; i >= 0; i--) {
      const q = pulos[i];
      q.t += dt / 0.42;
      q.b.group.position.y = q.y0 + Math.sin(Math.min(1, q.t) * Math.PI) * 0.2;
      if (q.t >= 1) { q.b.group.position.y = q.y0; pulos.splice(i, 1); }
    }
    farelos.update(dt);
    if (muretas.group.visible) muretas.update(dt);

    // o convite: só com a guerra parada, e anda com a Gina (ela passeia um pouquinho)
    convite.enabled = !estado.ativa;
    if (!estado.ativa) convite.moveTo(gina.x + 0.6, gina.z + 0.8);

    const g = g0;
    const p = partida;
    const eu = g.playerPosition();
    botao.moveTo(eu.x, eu.z);
    if (!p || fase === 'fora' || fase === 'arrumando') {
      botao.enabled = false;
      return;
    }

    // 1. as posições, de quem anda pelo motor e pelos bichos, para a partida
    const idEu = g.playerId(), idPar = g.companionId();
    const aEu = p.atleta(idEu), aPar = p.atleta(idPar);
    const par = g.companionPosition();
    if (!duplaSentada) {
      aEu.x = eu.x; aEu.z = eu.z; aEu.olhar = g.playerFacing();
      aPar.x = par.x; aPar.z = par.z; aPar.olhar = g.companionFacing();
    }
    for (const [id, c] of Object.entries(corpos)) {
      const a = p.atleta(id);
      // os bichos andam sem colisor: a mureta de pé segura eles aqui
      const q = p.empurrar(c.b.x, c.b.z, a.raio);
      c.b.group.position.x = q.x; c.b.group.position.z = q.z;
      a.x = c.b.x; a.z = c.b.z; a.olhar = c.b.group.rotation.y;
    }

    // 2. quem o jogo controla: o cérebro diz para onde, o corpo vai
    if (fase === 'rodada') {
      for (const [id, c] of Object.entries(corpos)) {
        const a = p.atleta(id), cer = cerebros.get(id)!;
        if (!a.vivo) continue;
        const i = cer.pensar(dt);
        if (!p.livre(a)) continue;
        if (i.andar) {
          c.b.pararDeEncarar();
          c.correr(i.correr);
          c.b.seguir(i.x, i.z, (i.correr ? cer.jeito.correndo : cer.jeito.velocidade) * ajustes.vezes);
        } else {
          c.b.seguir(c.b.x, c.b.z);
          c.correr(false);
          const o = olharDe(p, id);
          c.b.encarar(o.x, o.z);
        }
      }
      if (aPar.vivo && !duplaSentada) {
        const c = cerebros.get(idPar)!;
        const i = c.pensar(dt);
        if (p.livre(aPar)) {
          if (i.andar) {
            /*
             * indo para trás de uma mureta, o par é mandado meio metro para
             * DENTRO dela: ele para a 55 cm do ponto, e o colisor o segura
             * encostado (sem isso ele parava longe, e o peito passava da mureta)
             */
            let alvo = { x: i.x, z: i.z };
            const muro = c.abrigoAtual !== null ? p.barricadas[c.abrigoAtual] : null;
            if (muro && Math.abs(i.x - muro.x) < 0.9 && Math.abs(i.z - muro.z) < muro.meiaLargura + 0.1) alvo = { x: i.x - Math.sign(i.x - muro.x) * 0.5, z: i.z };
            if (!ultimoDoPar || Math.hypot(ultimoDoPar.x - alvo.x, ultimoDoPar.z - alvo.z) > 0.3) {
              g.commandCompanion(alvo.x, alvo.z);
              ultimoDoPar = alvo;
            }
          } else {
            const o = olharDe(p, idPar);
            g.holdCompanion(o.x, o.z);
            ultimoDoPar = null;
          }
        }
      }
    }

    // 3. quem saiu vai para a arquibancada do seu lado e fica assistindo
    for (const [id, s] of saindo) {
      if (s.chegou) continue;
      if (ehDupla(g, id)) {
        const q = id === idPar ? par : eu;
        if (Math.hypot(q.x - s.x, q.z - s.z) < 0.7) { s.chegou = true; if (id === idPar) g.holdCompanion(MEIO_DO_CAMPO.x, MEIO_DO_CAMPO.z); }
        continue;
      }
      const c = corpos[id];
      if (Math.hypot(c.b.x - s.x, c.b.z - s.z) < 0.15) {
        s.chegou = true;
        c.correr(false);
        if (s.lugar?.fila != null) {
          const l = s.lugar;
          c.b.sentarEm(l.x, l.z, 0, FILAS[l.fila!].y);
        } else {
          c.b.seguir(c.b.x, c.b.z);
          c.b.encarar(MEIO_DO_CAMPO.x, MEIO_DO_CAMPO.z);
        }
      } else {
        c.correr(true);
        // a mureta no caminho da arquibancada: pela ponta dela
        const via = p.contornar(c.b.x, c.b.z, s.x, s.z, 0.35) ?? s;
        c.b.seguir(via.x, via.z, 2.6 * ajustes.vezes);
      }
    }

    // 4. a partida anda
    for (const e of p.passo(dt)) tratar(g, p, e);

    // 5. as bolinhas no ar: o ponto das regras, com a diferença da mão sumindo
    const k = Math.exp(-dt * 14);
    for (const bola of p.bolas) {
      const v = noAr.get(bola.id);
      if (!v) continue;
      v.desvio.multiplyScalar(k);
      v.malha.position.set(bola.x, bola.y, bola.z).add(v.desvio);
      v.malha.rotation.x += dt * 9;
    }

    // 6. quem joga: trava enquanto abaixa, arremessa, assiste ou fala; e o botão diz o que o E faz agora
    const livre = fase === 'rodada' && aEu.vivo && p.livre(aEu) && segurando === 0;
    const quer = !livre;
    if (quer !== travado) {
      g.lockPlayer(quer);
      if (!quer) g.mirarJogador(null);
      travado = quer;
    }
    botao.enabled = fase === 'rodada' && aEu.vivo && !duplaSentada;
    if (aEu.comBola) {
      const alvo = p.alvoNaFrente(idEu, aEu.olhar);
      botao.label = alvo ? `Jogar a bolinha ${ARTIGO[alvo.id] ?? ''} ${nomeDe(g, alvo.id)}`.replace('  ', ' ') : 'Jogar a bolinha';
      botao.icon = '☃️';
    } else {
      botao.label = 'Fazer bolinha de neve';
      botao.icon = '❄️';
    }
  });

  w.aoDesmontar(() => {
    estado.ativa = false;
    BARRICADAS_DO_CAMPINHO.forEach((_, i) => tirarColisor(i));
  });

  // o teste olha (e ajusta) por aqui
  w.root.userData.guerraDeNeve = {
    emJogo: () => estado.ativa,
    fase: () => fase,
    partida: () => partida,
    duplaSentada: () => duplaSentada,
    vitorias,
    cerebros,
    ajustes,
    jeitos: JEITOS,
    convite,
    botao,
    naMao,
    noAr,
    saindo,
    farelos,
    muretas,
    colisoresDasMuretas,
    arbitra: ARBITRA,
    elenco,
    lugares: LUGARES,
    times: () => times,
    assentosDaDupla: ASSENTOS_DA_DUPLA,
    bancoZ: BANCO_Z,
  };
}
