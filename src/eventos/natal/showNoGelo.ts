import * as T from 'three';
import type { GameAPI, ItemDef, SceneAmbient } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import type { JeanLuc, PoseNoGelo } from '../../entities/bichos/JeanLuc';
import type { PatoDoLago } from '../../entities/bichos/PatoDoLago';
import type { CoelhaDaTorcida } from '../../entities/bichos/CoelhaDaTorcida';
import type { Gatito } from '../../entities/bichos/Gatito';
import type { Valentina } from '../../entities/bichos/Valentina';
import type { Pavao } from '../../entities/bichos/Pavao';
import type { TiaLiz } from '../../entities/bichos/TiaLiz';
import type { Flynn } from '../../entities/bichos/Flynn';
import type { Walter } from '../../entities/bichos/Walter';
import { NuvemDeParticulas } from '../../core/shaders';
import { pocaDeHolofote, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { KIT_CISNE_DE_INVERNO, KIT_INVERNO_EM_PARIS, KIT_QUEBRA_NOZES } from '../../world/itens';
import { fundir } from '../../world/fundir';
import { haloDeLampada } from '../../world/furniture';
import { circuloEncosta } from '../../world/collision';
import { HolofoteDoShow, NAMORADEIRA, caboDosHolofotes, namoradeiraDoCamarote, placaDeReservado } from '../../world/natal/palcoDoGelo';
import { luzDoMomento, momentoDoDia, momentoEmBranco, momentoNaFila, type MomentoDoCeu } from '../../world/noite';
import { NOITE_NO_PARQUE } from './fotoNaArvore';
import { CEU_DE_INVERNO } from './neveNoParque';
import type { EstadoDaGuerra } from './guerraDeNeve';

/*
 * O SHOW NO GELO DO JEAN-LUC (`docs/NATAL.md` §5.11, parte 2; pedido do Renan: "quero que faça o show engraçado…
 * uma cena do Jean-Luc engraçada, e todo o show pode ser mais extenso, com holofotes em volta da pista").
 *
 * No dia 25, com o lago congelado, oito HOLOFOTES de teatro ficam em volta do lago (apagados), ligados por um cabo
 * na neve, e na ponta do trapiche há um CAMAROTE: a namoradeira de veludo com a plaquinha "Réservé". Sentar nela
 * abre o show (na listinha do dia como "A apresentação no lago", desde 2026-12-16). Tudo é uma conta do relógio da cena (`C`, em segundos, com a câmera
 * lenta já dentro), como a entrada do Noel na ceia: a pose do Jean-Luc, a dos patos, os holofotes, a luz e a câmera
 * saem de `posar(C)`. As falas param o relógio entre os atos.
 *
 *  0. AS LUZES: o parque escurece como plateia de teatro, e os holofotes ligam um a um (o "tum" de cada um) e
 *     varrem o gelo.
 *  1. A BUSCA: os oito juntam no meio do lago… vazio. Toc, toc, toc — por baixo do gelo. Os holofotes procuram,
 *     perdidos, e o gelo RACHA: o Jean-Luc sai por um buraco, de gorro e já de patins ("o lago congelou com a minha
 *     casa embaixo").
 *  2. LE CYGNE: a passada larga, a curva deitada, o ARABESCO passando na frente do camarote (o flash do Pietro), a
 *     PIRUETA que acelera… e para de costas para a plateia, agradecendo para o lado errado; os pulinhos de volta.
 *  3. LE CORPS DE BALLET: o assobio, e a pata e os patinhos deslizam em fila atrás dele, imitando cada passo em
 *     cânone. O último está girando como pião longe dali; volta disparado e bate na fila: dominó de patos, e o
 *     Jean-Luc girando os braços para não cair.
 *  4. LE QUADRUPLE: os patos viram plateia, o rufar, a volta para pegar velocidade, o salto de quatro voltas e meia
 *     em câmera lenta — o gorro voa —, o pouso perfeito, a ovação e a reverência funda…
 *  5. O GORRO: …que cai no patinho atrasado, que sai às cegas, um gorro com pé, e bate no traseiro do Jean-Luc no
 *     meio da reverência: ele sai DE BARRIGA pelo gelo, os holofotes correndo atrás, os patos atrás dos holofotes,
 *     e para bem embaixo do camarote: "…C'était prévu."
 *  6. O FINAL: o gorro de volta, os sete patos em V atrás dele, as luzes de cor, a volta com as asas no alto e a
 *     reverência de todos — e a turma aplaudindo na beira.
 *
 * NÃO ENTRAM o Capy e o Noel (cada um já tem a sua cena engraçada no Natal — a moto e a árvore). A plateia é o
 * resto da turma do dia 25, na beira de cá do lago. O Jean-Luc do show é o MORADOR do parque emprestado (mesmo
 * quem ainda não o conheceu o vê: ele morava no lago), e tudo volta como estava no fim — sem mexer em nenhuma
 * flag dele. O teste para o relógio (`parar`) e fotografa, pelo gancho `w.root.userData.showNoGelo`.
 */

/** a memória do show (no diário) */
export const MEMORIA_DO_SHOW = 'natal-2026-show-no-gelo';

/**
 * OS PRÊMIOS DO SHOW: o Jean-Luc dá UM kit por show assistido, na ordem da
 * lista — o primeiro show (ou o próximo, para quem já tinha visto antes de o
 * prêmio existir) dá o primeiro kit que falta. Cada kit tem a flag dele, e não
 * a memória do show: quem já tem a memória ainda ganha. Hoje são três: o
 * quebra-nozes, o cisne de inverno e o inverno em Paris (o terceiro show em
 * diante não dá mais nada). Kit novo é uma entrada a mais no fim.
 * As falas são PROVISÓRIAS (escritas aqui, não pelo Renan).
 */
export const PREMIOS_DO_SHOW: readonly {
  flag: string;
  pecas: readonly ItemDef[];
  falas: readonly (readonly [string, string])[];
  toast: string;
  icone: string;
}[] = [
  {
    flag: 'natal:2026:kit-quebra-nozes',
    pecas: KIT_QUEBRA_NOZES,
    falas: [
      ['Jean-Luc', 'Attendez! Um presente para o meu público mais fiel.'],
      ['Jean-Luc', 'O uniforme do quebra-nozes do balé de Natal: a barretina, a jaqueta de gala, as botas… Um vermelho e um azul. Soldadinhos que combinam!'],
      [ARI.name, 'A gente vai ficar igualzinho ao quebra-nozes do baú!'],
      [RENAN.name, 'Merci, Jean-Luc!'],
    ],
    toast: 'O kit quebra-nozes foi para o guarda-roupa dos dois!',
    icone: '💂',
  },
  {
    flag: 'natal:2026:kit-cisne-de-inverno',
    pecas: KIT_CISNE_DE_INVERNO,
    falas: [
      ['Jean-Luc', 'Vocês voltaram! Então merecem o figurino do meu número mais difícil: o cisne.'],
      ['Jean-Luc', 'O capuz com o bico, as asinhas, o tutu de penas e as botinhas de gala. Um cisne branco e um cisne negro: o balé inteiro!'],
      [ARI.name, 'Asinhas que batem! Eu vou andar pela casa batendo asa.'],
      [RENAN.name, 'Eu fico com o cisne negro. Merci, Jean-Luc!'],
    ],
    toast: 'O kit cisne de inverno foi para o guarda-roupa dos dois!',
    icone: '🦢',
  },
  {
    flag: 'natal:2026:kit-inverno-em-paris',
    pecas: KIT_INVERNO_EM_PARIS,
    falas: [
      ['Jean-Luc', 'Três shows! Vocês já são de casa. Este é o meu estilo de inverno, direto de Paris.'],
      ['Jean-Luc', 'A boina com o azevinho, o cachecol azul, branco e vermelho, o trench creme e as luvas sem dedos — para aplaudir sem passar frio. Oh là là!'],
      [ARI.name, 'A gente vai parecer dois parisienses passeando no Villa-Lobos.'],
      [RENAN.name, 'Merci beaucoup, Jean-Luc!'],
    ],
    toast: 'O kit inverno em Paris foi para o guarda-roupa dos dois!',
    icone: '🗼',
  },
];

/** o próximo kit que o show dá (o primeiro da lista que ainda falta), ou nada */
export const proximoPremioDoShow = (g: GameAPI) => PREMIOS_DO_SHOW.find((k) => !g.flag(k.flag)) ?? null;

type V2 = { x: number; z: number };

/** o lago do parque, como o show precisa dele (montado pelo `scenes/villaLobos.ts` só no dia do gelo) */
export interface LagoDoShow {
  centro: V2;
  /** > 0 em cima do gelo (a fundura da água congelada) */
  fundura(x: number, z: number): number;
  /** um ponto da beira (`recuo` negativo é para fora, na terra) */
  naBeira(a: number, recuo?: number): V2;
  /** os riscos dos patins no gelo */
  riscar(x0: number, z0: number, x1: number, z1: number, forca: number): void;
  /** o trapiche: um ponto do referencial dele levado ao mundo, o giro, o comprimento e a altura do deque */
  doTrapiche(lx: number, lz: number): V2;
  giroDoTrapiche: number;
  comprimentoDoTrapiche: number;
  alturaDoTrapiche: number;
  /** os patos: enquanto `pausa.ativa`, o laço do lago não mexe neles (quem mexe é o show) */
  patos: { mae: PatoDoLago; patinhos: readonly PatoDoLago[]; outros: readonly PatoDoLago[]; pausa: { ativa: boolean } };
  /** o Jean-Luc morador do parque */
  jeanLuc: JeanLuc;
}

/**
 * O PALCO do lago, que o show monta e empresta (a dança dos dois no gelo usa o mesmo): o referencial, os holofotes, a
 * luz de teatro e os lugares da plateia. `f` vai do meio do lago para o camarote; `s` é a direita de quem olha de lá.
 */
export interface PalcoDoGelo {
  O: V2;
  f: V2;
  s: V2;
  /** um ponto do palco: `a` metros na direção do camarote, `b` para a direita */
  Pa(a: number, b: number): V2;
  /** do mundo para o palco */
  naoPalco(x: number, z: number): { a: number; b: number };
  /** do meio do lago até a beirada do trapiche */
  fl: number;
  /** onde a dupla fica de pé na frente do camarote, e o giro do trapiche */
  frenteDoCamarote(lado: number): V2;
  giroDoTrapiche: number;
  /** quantos holofotes, e onde cada um mora */
  pes: readonly V2[];
  /** `poca` é o quanto a poça de luz no gelo pinta (o padrão: o mesmo do holofote; vários no mesmo ponto somam) */
  apontar(i: number, tx: number, tz: number, y: number, raio: number, cor: number, k: number, poca?: number): void;
  apagarHolofotes(): void;
  coresDoFinal: readonly number[];
  /** guarda se é noite agora (antes de escurecer) e pinta a luz: 0 a de sempre, 1 a de teatro */
  prepararLuz(): void;
  luzDoPalco(k: number): void;
  devolverLuz(g: GameAPI): void;
  lugaresDaPlateia(): Map<Bicho, V2>;
  /** o show está tocando agora? */
  tocando(): boolean;
}

/** a plateia (a turma do dia 25, sem o Capy e o Noel) */
export interface PlateiaDoShow {
  todos: readonly Bicho[];
  deServico: ReadonlySet<Bicho>;
  gatito: Gatito;
  irmas: readonly CoelhaDaTorcida[];
  valentina: Valentina;
  pietro: Pavao;
  liz: TiaLiz;
  flynn: Flynn;
  rocco: Bicho;
  /** o Walter (só late: na dança, os latidos da torcida) */
  walter?: Walter;
  /** a cena ocupada (o estado da guerra de neve: as conversas, as bolinhas e a foto esperam) */
  ocupado: EstadoDaGuerra;
  corrida(ligada: boolean): void;
}

const suave = (t: number): number => T.MathUtils.smoothstep(t, 0, 1);
const entre = (C: number, a: number, b: number): number => T.MathUtils.clamp((C - a) / (b - a), 0, 1);
/** 1 dentro de [a, b], subindo e descendo em `borda` segundos */
const janela = (C: number, a: number, b: number, borda: number): number => suave((C - a + borda) / borda) * suave((b + borda - C) / borda);
/** um sino de 0 a 1 a 0 entre `a` e `b` */
const sino = (C: number, a: number, b: number): number => (C <= a || C >= b ? 0 : Math.sin(Math.PI * (C - a) / (b - a)));
const sorte = (i: number, k: number): number => T.MathUtils.euclideanModulo(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
const angulo = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

// ----------------------------------------------------------------- os marcos do relógio
const C_LUZ = 0.2;
const C_LIGA = 1.6;
const ENTRE_HOLOFOTES = 0.42;
const C_VARRE = 4.9;
const C_CENTRO = 8.6;
const C_TOC = [10.3, 10.85, 11.4] as const;
const C_RACHA = 12.5;
const C_FORA = 13.7;
const C_SACODE = 14.4;
const C_POSE0 = 15.3;
const C_APRESENTA = 16.0;
// ato 1: le cygne
const C_ARABESCO = [22.2, 25.0] as const;
const C_FLASH = 23.6;
const C_PIRUETA = 26.8;
const C_PARA = 29.8;
const C_OLHA = 30.8;
const C_PULOS = 31.5;
const PULO = 0.36;
const C_MESURA = 33.1;
const C_ATO1 = 34.2;
// ato 2: le corps de ballet
const C_ASSOBIO = 34.4;
const C_PATOS = 35.0;
const C_TREM = 36.8;
const VEL_DO_TREM = 0.7;
const C_GESTOS = { asas: 37.4, arabesco: 39.0, pulinho: 40.8, volta: 41.8 } as const;
const C_TONTO = 40.2;
const C_DISPARA = 41.0;
const C_BATE = 43.0;
const DOMINO = 0.18;
const C_BATE_NELE = C_BATE + 4 * DOMINO;
const C_RECUPERA = 45.2;
const C_OLHAR_FEIO = 45.4;
const C_TCHAN = 46.8;
const C_ATO2 = 48.0;
// ato 3: le quadruple
const C_RUFAR = 53.4;
const C_AGACHA = 55.4;
const C_SALTO = 56.0;
const C_POUSO = 57.0;
const C_CHAPEU_SOLTA = 56.5;
const C_OVACAO = 58.2;
const C_CHAPEU_CAI = 59.1;
const C_REVERENCIA = 59.5;
// ato 4: o gorro
const C_EMPURRA = 62.4;
const C_AOS_PES = 66.4;
const C_PREVU = 66.8;
const C_DEVOLVE = 67.4;
const C_GORRO_VOLTA = [67.8, 68.4] as const;
const C_LEVANTA = [68.5, 69.3] as const;
// o final
const C_FINAL = 69.4;
const C_CORES = 71.4;
const C_VOLTA_FINAL = [72.0, 73.6] as const;
const C_POSE_FINAL = 74.6;
const C_MESURA_FINAL = [75.6, 77.0] as const;
const C_PLATEIA = 76.8;
const C_FIM = 78.6;

export const MARCOS_DO_SHOW = {
  C_LIGA, C_VARRE, C_CENTRO, C_TOC: C_TOC[1], C_RACHA: C_RACHA + 0.35, C_FORA: C_FORA + 0.3, C_APRESENTA,
  C_CURVA: 19.0, C_ARABESCO: C_FLASH, C_PIRUETA: C_PIRUETA + 1.6, C_COSTAS: C_OLHA + 0.4, C_ATO1,
  C_TREM: 38.2, C_PEAO: 40.6, C_DOMINO: C_BATE + 0.5, C_JANELA: 44.2, C_TCHAN: C_TCHAN + 0.5, C_ATO2,
  C_VOLTA: 51.0, C_AGACHA: C_AGACHA + 0.3, C_SALTO: C_SALTO + 0.5, C_POUSO: C_POUSO + 0.4, C_CHAPEU: C_CHAPEU_CAI + 0.1,
  C_REVERENCIA: 61.2, C_BARRIGA: 64.2, C_AOS_PES: C_PREVU, C_GORRO: C_GORRO_VOLTA[1] + 0.2,
  C_CORES: 72.6, C_POSE_FINAL: C_POSE_FINAL + 0.4, C_PLATEIA: C_PLATEIA + 0.6, C_FIM,
};

/** a câmera lenta: o salto anda a 32% */
const escala = (C: number): number => 1 - 0.68 * janela(C, C_SALTO, C_POUSO, 0.25);

/** o ritmo do show (o teste acelera) */
export const ritmoDoShow = { vezes: 1 };

interface Plano { nome: string; de: T.Vector3; para: T.Vector3; fov: number }

export function montarShowNoGelo(w: WorldBuilder, lago: LagoDoShow, plateia: PlateiaDoShow): PalcoDoGelo {
  const g0 = w.game;
  const A = ARI.name, R = RENAN.name;
  const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
  const O = lago.centro;
  const jl = lago.jeanLuc;
  const { mae, patinhos, outros } = lago.patos;
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------- o palco: o referencial do show
  // `f` vai do meio do lago para o camarote; `s` é a direita de quem olha do camarote para o lago
  const beirada = lago.doTrapiche(0, lago.comprimentoDoTrapiche - 0.02);
  const fx0 = beirada.x - O.x, fz0 = beirada.z - O.z, fl = Math.hypot(fx0, fz0);
  const f = { x: fx0 / fl, z: fz0 / fl };
  const s = { x: f.z, z: -f.x };
  /** um ponto do palco: `a` metros na direção do camarote, `b` para a direita de quem olha do camarote */
  const Pa = (a: number, b: number): V2 => ({ x: O.x + f.x * a + s.x * b, z: O.z + f.z * a + s.z * b });
  const pc = (a: number, b: number, y: number): T.Vector3 => { const p = Pa(a, b); return v(p.x, y, p.z); };
  /** o giro de quem olha na direção (da, db) do palco */
  const giroDe = (da: number, db: number): number => Math.atan2(f.x * da + s.x * db, f.z * da + s.z * db);
  const naoPalco = (x: number, z: number): { a: number; b: number } => {
    const dx = x - O.x, dz = z - O.z;
    return { a: dx * f.x + dz * f.z, b: dx * s.x + dz * s.z };
  };
  const PARA_O_CAMAROTE = giroDe(1, 0);
  const PARA_O_FUNDO = giroDe(-1, 0);
  const anguloDoTrapiche = Math.atan2(f.z, f.x);

  // ------------------------------------------------- o camarote na ponta do trapiche
  const LZ_DO_CAMAROTE = lago.comprimentoDoTrapiche - 0.6;
  const noCamarote = lago.doTrapiche(0, LZ_DO_CAMAROTE);
  const giro = lago.giroDoTrapiche;
  const namoradeira = namoradeiraDoCamarote();
  namoradeira.name = 'namoradeira-do-camarote';
  namoradeira.position.set(noCamarote.x, lago.alturaDoTrapiche, noCamarote.z);
  namoradeira.rotation.y = giro;
  w.add(fundir(namoradeira));
  w.blockBox(noCamarote.x, noCamarote.z, 0.72, 0.42, giro);
  const placa = placaDeReservado();
  placa.position.set(noCamarote.x + Math.sin(giro) * 0.05, lago.alturaDoTrapiche + NAMORADEIRA.assento - 0.01, noCamarote.z + Math.cos(giro) * 0.05);
  placa.rotation.y = giro;
  w.add(placa);
  // a âncora dos dois no camarote (a do banco: o `+ π` porque o `ridePlayer` vira o rig para o −Z dela)
  const assento = new T.Object3D();
  assento.position.set(noCamarote.x, 0, noCamarote.z);
  assento.rotation.y = giro + Math.PI;
  w.root.add(assento);
  /** a altura do corpo na âncora: o assento a 0,52 em cima do deque, e o quadril do rig ~0,47 acima da origem */
  const ALTURA_SENTADO = lago.alturaDoTrapiche + NAMORADEIRA.assento - 0.53 + 0.06;
  const pAnc = naoPalco(noCamarote.x, noCamarote.z);

  // ------------------------------------------------- os holofotes em volta do lago
  /*
   * Oito, de 36° em 36°, em toda a volta menos a beira do camarote (a de cá, onde a plateia fica), na terra,
   * um metro e pouco além do gelo. Quem cair em cima de colisor (pedra, árvore) escorrega um tico na beira.
   */
  const N_HOLOFOTES = 8;
  const VAO = 0.98;
  const holofotes: HolofoteDoShow[] = [];
  const pes: V2[] = [];
  for (let i = 0; i < N_HOLOFOTES; i++) {
    const a0 = anguloDoTrapiche + VAO + (i * (Math.PI * 2 - 2 * VAO)) / (N_HOLOFOTES - 1);
    let onde: V2 | null = null;
    busca: for (const da of [0, 0.06, -0.06, 0.12, -0.12, 0.18, -0.18]) {
      for (const recuo of [-1.15, -1.45, -0.9, -1.8]) {
        const p = lago.naBeira(a0 + da, recuo);
        if (lago.fundura(p.x, p.z) > -0.45) continue;
        if (circuloEncosta(p.x, p.z, 0.7, w.colliders)) continue;
        if (w.interactables.some((it) => Math.hypot(it.x - p.x, it.z - p.z) < 1.2)) continue;
        onde = p;
        break busca;
      }
    }
    onde ??= lago.naBeira(a0, -1.15);
    const h = new HolofoteDoShow();
    h.group.position.set(onde.x, 0, onde.z);
    h.group.rotation.y = Math.atan2(O.x - onde.x, O.z - onde.z);
    w.add(fundir(h.group));
    w.blockCircle(onde.x, onde.z, 0.55);
    holofotes.push(h);
    pes.push(onde);
  }
  const cabo = w.add(caboDosHolofotes(pes, (x, z) => {
    const dx = x - O.x, dz = z - O.z, l = Math.hypot(dx, dz) || 1;
    return { x: dx / l, z: dz / l };
  }));
  /** onde cada um descansa a mira (o gelo na frente dele) */
  const casa = pes.map((p) => v(p.x + (O.x - p.x) * 0.45, 0, p.z + (O.z - p.z) * 0.45));
  for (const [i, h] of holofotes.entries()) { h.mirar(casa[i], 0.6); h.acender(0); }

  // as poças de luz no gelo: a tinta que pinta o gelo da cor do holofote e um brilho que soma (luz pintada)
  const pocas = holofotes.map(() => {
    const grupo = new T.Group();
    grupo.name = 'poca-do-holofote';
    const tinta = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), pocaDeHolofote(P.luzDoShowBranca, 'tinta', 0.55));
    const soma = new T.Mesh(tinta.geometry, pocaDeHolofote(P.luzDoShowBranca, 'soma', 0.22));
    tinta.position.y = 0.036;
    soma.position.y = 0.038;
    tinta.renderOrder = 6;
    soma.renderOrder = 7;
    for (const m of [tinta, soma]) { m.userData.semSombra = true; grupo.add(m); }
    grupo.visible = false;
    w.root.add(grupo);
    return { grupo, tinta, soma };
  });

  // ------------------------------------------------- o que só existe no show
  const pecas: T.Object3D[] = [];
  // o buraco no gelo por onde ele sai: a água escura, a borda de gelo moído e os cacos em volta
  const buraco = new T.Group();
  buraco.name = 'buraco-no-gelo';
  const agua = new T.Mesh(new T.CircleGeometry(0.36, 22).rotateX(-Math.PI / 2), toon(P.geloDoLagoMaisFundo));
  // por cima das poças de luz (que pintam o gelo em 0,036–0,038): senão a luz apaga a água escura do buraco
  agua.position.y = 0.042;
  agua.renderOrder = 8;
  buraco.add(agua);
  const borda = new T.Mesh(new T.RingGeometry(0.34, 0.5, 22, 1).rotateX(-Math.PI / 2), toon(P.geadaDoLago));
  borda.position.y = 0.044;
  borda.renderOrder = 8;
  buraco.add(borda);
  const N_CACOS = 9;
  const cacos: T.Mesh[] = [];
  const geoCaco = new T.IcosahedronGeometry(0.09, 0);
  for (let i = 0; i < N_CACOS; i++) {
    const caco = new T.Mesh(geoCaco, toon(i % 3 ? P.geloDoLagoRaso : P.geadaDoLago));
    caco.scale.set(0.8 + sorte(i, 1) * 0.9, 0.35 + sorte(i, 2) * 0.3, 0.7 + sorte(i, 3) * 0.8);
    buraco.add(caco);
    cacos.push(caco);
  }
  buraco.visible = false;
  w.root.add(buraco);
  pecas.push(buraco);
  // o flash da câmera do Pietro na plateia
  const flash = haloDeLampada(1, P.flashDaFoto, 0.95);
  flash.visible = false;
  w.root.add(flash);
  pecas.push(flash);
  // a neve que os patins levantam, os cacos de gelo e os pingos da sacudida
  const neve = new NuvemDeParticulas(220, P.neveDoChao);
  const lascas = new NuvemDeParticulas(90, P.geloDoLagoRaso);
  const pingos = new NuvemDeParticulas(60, P.geloDoLagoMeio);
  const nuvens = [neve, lascas, pingos];
  // (cada nuvem é um desenho por quadro mesmo vazia: fica escondida enquanto não tem bolinha no ar)
  for (const n of nuvens) { n.malha.userData.semSombra = true; n.malha.userData.doShow = true; n.malha.visible = false; w.root.add(n.malha); }

  // ------------------------------------------------- onde as coisas do show moram, no palco
  const H = Pa(-1.4, 2.9);
  const SAIDA = Pa(-2.1, 2.2);
  const SP = Pa(0.6, 1.0);
  const D0 = Pa(-4.4, -3.2);
  /** a plateia dos patos no ato 3 (a fila do fundo, olhando o meio) */
  const fileira = (k: number): V2 => Pa(-4.3, -2.0 + 1.0 * k);
  const AOS_PES = Pa(fl - 0.42, 0);
  const CENTRO_FINAL = Pa(0.4, 0);

  // ------------------------------------------------- a trilha (Catmull-Rom no relógio)
  type Chave = readonly [number, number, number];
  const trilha = (chaves: readonly Chave[]) => (C: number): V2 => {
    let i = 0;
    while (i < chaves.length - 2 && C > chaves[i + 1][0]) i++;
    const k1 = chaves[i], k2 = chaves[i + 1];
    const k0 = chaves[Math.max(0, i - 1)], k3 = chaves[Math.min(chaves.length - 1, i + 2)];
    const u = T.MathUtils.clamp((C - k1[0]) / (k2[0] - k1[0]), 0, 1);
    const cr = (p0: number, p1: number, p2: number, p3: number): number =>
      0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
    return Pa(cr(k0[1], k1[1], k2[1], k3[1]), cr(k0[2], k1[2], k2[2], k3[2]));
  };
  const SP_PALCO = naoPalco(SP.x, SP.z);
  const SAIDA_PALCO = naoPalco(SAIDA.x, SAIDA.z);
  const cisne = trilha([
    [C_APRESENTA, SAIDA_PALCO.a, SAIDA_PALCO.b],
    [17.4, -4.0, 0.7],
    [18.9, -4.3, -2.1],
    [20.3, -2.1, -3.9],
    [21.4, 0.4, -3.6],
    [22.2, 2.2, -2.5],
    [23.6, 2.85, 0.0],
    [25.0, 2.55, 2.2],
    [26.0, 1.5, 2.3],
    [C_PIRUETA, SP_PALCO.a, SP_PALCO.b],
    [C_PIRUETA + 0.5, SP_PALCO.a, SP_PALCO.b],
  ]);
  const bDoTrem = (C: number): number => -2.4 + VEL_DO_TREM * (Math.min(C, C_BATE_NELE) - C_TREM) + 0.32 * suave(entre(C, C_BATE_NELE, C_BATE_NELE + 0.5));
  const A_DO_TREM = 1.2;
  /** o último lugar do trem (k = 0 a mãe … 4 o atrasado) */
  const vagaNoTrem = (k: number, C: number): V2 => Pa(A_DO_TREM, bDoTrem(C) - 0.62 - 0.48 * k);
  const FIM_DO_TREM = Pa(A_DO_TREM, bDoTrem(C_ATO2));
  const FIM_DO_TREM_P = naoPalco(FIM_DO_TREM.x, FIM_DO_TREM.z);
  const volta = trilha([
    [C_ATO2, FIM_DO_TREM_P.a, FIM_DO_TREM_P.b],
    [49.4, 0.2, 3.3],
    [50.8, -2.4, 3.0],
    [52.0, -3.4, 0.6],
    [53.2, -2.7, -2.1],
    [54.4, -0.7, -3.3],
    [55.4, -0.35, -2.2],
    [C_SALTO, -0.4, -1.2],
    [C_SALTO + 0.2, -0.4, -0.9],
  ]);
  const DECOLA = Pa(-0.4, -1.2), POUSA = Pa(-0.4, 1.0), PARA_DEPOIS = Pa(-0.6, 2.6);
  const deBarriga = trilha([
    [C_EMPURRA, -0.6, 2.6],
    [C_EMPURRA + 0.6, 0.35, 2.4],
    [C_EMPURRA + 1.6, 1.9, 1.6],
    [C_EMPURRA + 2.8, 3.4, 0.55],
    [C_AOS_PES, fl - 0.42, 0],
    [C_AOS_PES + 1, fl - 0.42, 0],
  ]);
  const progressoDaBarriga = (C: number): number => {
    // desliza depressa e freia: o relógio da trilha anda numa curva que perde força
    const u = entre(C, C_EMPURRA, C_AOS_PES);
    return C_EMPURRA + (1 - (1 - u) ** 2.2) * (C_AOS_PES - C_EMPURRA);
  };

  // ------------------------------------------------- O JEAN-LUC num instante
  interface EstadoDoPato { x: number; z: number; y: number; giro: number; pose: PoseNoGelo; visivel: boolean }
  const poseZero = (C: number): PoseNoGelo => ({
    remada: 0, forcaDaRemada: 0, curva: 0, arabesco: 0, asas: 0, noAlto: 0, agacha: 0, encolhe: 0, barriga: 0,
    reverencia: 0, tonto: 0, susto: 0, olhar: 0, t: C,
  });
  /** o giro de quem anda pela trilha `tr` em `C` (para onde ela vai) */
  const rumoDa = (tr: (C: number) => V2, C: number, antes: number): number => {
    const a = tr(C - 0.05), b = tr(C + 0.05);
    const dx = b.x - a.x, dz = b.z - a.z;
    return Math.hypot(dx, dz) < 1e-4 ? antes : Math.atan2(dx, dz);
  };
  /** a curva (o quanto a trilha vira por segundo), para o corpo deitar para dentro */
  const curvaDa = (tr: (C: number) => V2, C: number): number => {
    const r0 = rumoDa(tr, C - 0.15, 0), r1 = rumoDa(tr, C + 0.15, 0);
    return T.MathUtils.clamp(angulo(r1 - r0) / 0.3 * 0.28, -1, 1);
  };
  const estadoDoJeanLuc = (C: number): EstadoDoPato => {
    const pose = poseZero(C);
    const e: EstadoDoPato = { x: H.x, z: H.z, y: -0.9, giro: PARA_O_CAMAROTE, pose, visivel: false };
    if (C < C_RACHA) return e;
    e.visivel = true;
    // ---------------------------------------------- o buraco: a cabeça aparece, olha em volta e sai
    if (C < C_FORA) {
      const u = C - C_RACHA;
      // sobe num tranco, passa um tico e assenta
      e.y = -0.68 + 0.5 * suave(u / 0.25) + 0.06 * Math.exp(-u * 5) * Math.sin(u * 18);
      e.giro = PARA_O_CAMAROTE + 0.9 * Math.sin((C - C_RACHA) * 2.3) * suave(entre(C, C_RACHA + 0.4, C_RACHA + 0.8));
      pose.olhar = -0.6 * Math.sin((C - C_RACHA) * 3.1) * suave(entre(C, C_RACHA + 0.3, C_RACHA + 0.6));
      pose.susto = 0.6 * sino(C, C_RACHA, C_RACHA + 0.7);
      pose.asas = 0.4;
      return e;
    }
    if (C < C_SACODE) {
      // o pulo para fora: um arco do buraco para o gelo, batendo as asas
      const u = entre(C, C_FORA, C_SACODE - 0.1);
      e.x = H.x + (SAIDA.x - H.x) * suave(u);
      e.z = H.z + (SAIDA.z - H.z) * suave(u);
      e.y = -0.18 + 0.18 * u + 0.42 * Math.sin(Math.PI * u);
      e.giro = Math.atan2(SAIDA.x - H.x, SAIDA.z - H.z);
      pose.asas = 0.55 + 0.45 * Math.sin(C * 34);
      pose.encolhe = 0.4 * sino(C, C_FORA, C_SACODE - 0.1);
      return e;
    }
    e.x = SAIDA.x; e.z = SAIDA.z; e.y = 0;
    if (C < C_POSE0) {
      // a sacudida de pato molhado (de patins, em cima do gelo)
      const k = sino(C, C_SACODE, C_POSE0);
      e.giro = Math.atan2(SAIDA.x - H.x, SAIDA.z - H.z) + (PARA_O_CAMAROTE - Math.atan2(SAIDA.x - H.x, SAIDA.z - H.z)) * suave(entre(C, C_SACODE + 0.5, C_POSE0));
      pose.curva = Math.sin(C * 46) * 0.9 * k;
      pose.asas = 0.25 * k;
      pose.olhar = Math.sin(C * 46 + 1) * 0.4 * k;
      return e;
    }
    if (C <= C_APRESENTA) {
      // a pose de apresentação (e ela segura enquanto ele fala: a fala para o relógio em C_APRESENTA): as asas abertas e a cabeça erguida
      e.giro = PARA_O_CAMAROTE;
      const k = suave(entre(C, C_POSE0, C_POSE0 + 0.35));
      pose.asas = 1.0 * k;
      pose.noAlto = 0.35 * k;
      pose.arabesco = 0.25 * k;
      return e;
    }
    // ---------------------------------------------- ATO 1: le cygne
    if (C < C_PIRUETA) {
      const p = cisne(C);
      e.x = p.x; e.z = p.z;
      // sai da pose de apresentação virando para o rumo da trilha, sem estalo
      const solta = suave(entre(C, C_APRESENTA, C_APRESENTA + 0.55));
      e.giro = PARA_O_CAMAROTE + angulo(rumoDa(cisne, C, PARA_O_CAMAROTE) - PARA_O_CAMAROTE) * solta;
      pose.noAlto = 0.35 * (1 - solta);
      const arab = janela(C, C_ARABESCO[0], C_ARABESCO[1], 0.45);
      const fim = 1 - suave(entre(C, C_PIRUETA - 0.9, C_PIRUETA - 0.2));
      pose.remada = (C - C_APRESENTA) * Math.PI * 2 / 1.05;
      pose.forcaDaRemada = (1 - arab) * fim * suave(entre(C, C_APRESENTA, C_APRESENTA + 0.4));
      pose.curva = curvaDa(cisne, C) * (1 - arab);
      pose.arabesco = arab;
      pose.asas = 0.35 + 0.65 * arab + 0.25 * sino(C, 18.4, 20.0) + 0.65 * (1 - solta);
      pose.olhar = 0.5 * arab;
      return e;
    }
    if (C < C_PARA) {
      // a pirueta: acelera até virar borrão e PARA de uma vez — de costas para a plateia
      e.x = SP.x; e.z = SP.z;
      const giro0 = rumoDa(cisne, C_PIRUETA - 0.01, PARA_O_CAMAROTE);
      const total = angulo(PARA_O_FUNDO - giro0) + Math.PI * 2 * 7;
      const u = entre(C, C_PIRUETA, C_PARA);
      e.giro = giro0 + total * u ** 2.2;
      pose.noAlto = suave(entre(C, C_PIRUETA, C_PIRUETA + 0.6));
      pose.encolhe = 0.45 * suave(entre(C, C_PIRUETA + 0.6, C_PARA - 0.4));
      pose.agacha = 0.3 * (1 - suave(entre(C, C_PIRUETA, C_PIRUETA + 0.5)));
      return e;
    }
    e.x = SP.x; e.z = SP.z;
    if (C < C_PULOS) {
      // o "tchan!" para o fundo vazio; um piado; ele olha por cima do ombro
      e.giro = PARA_O_FUNDO;
      pose.asas = 1;
      pose.noAlto = 0.25;
      pose.arabesco = 0.3;
      pose.olhar = 1.55 * suave(entre(C, C_OLHA, C_OLHA + 0.35));
      pose.susto = 0.7 * sino(C, C_OLHA + 0.1, C_PULOS);
      return e;
    }
    if (C < C_MESURA) {
      // quatro pulinhos sem graça de volta para a plateia
      const u = (C - C_PULOS) / PULO;
      const n = Math.min(4, Math.floor(u));
      const dentro = Math.min(1, u - n);
      const fracao = n >= 4 ? 4 : n + suave(Math.min(1, dentro / 0.75));
      e.giro = PARA_O_FUNDO + fracao * (Math.PI / 4);
      e.y = n >= 4 ? 0 : 0.1 * Math.sin(Math.PI * Math.min(1, dentro / 0.8));
      pose.asas = 0.25;
      pose.encolhe = n >= 4 ? 0 : 0.3 * Math.sin(Math.PI * Math.min(1, dentro / 0.8));
      pose.olhar = 1.55 * (1 - suave(entre(C, C_PULOS, C_PULOS + 0.5)));
      return e;
    }
    if (C < C_ASSOBIO) {
      // a mesura curta, meio sem jeito
      e.giro = PARA_O_CAMAROTE;
      pose.reverencia = 0.75 * sino(C, C_MESURA, C_MESURA + 0.9);
      return e;
    }
    // ---------------------------------------------- ATO 2: le corps de ballet
    if (C < C_TREM) {
      // o assobio (o bico para o taboal), e ele desliza até a cabeça do trem
      const u = entre(C, C_ASSOBIO + 0.6, C_TREM);
      const ini = SP, fim = Pa(A_DO_TREM, bDoTrem(C_TREM));
      e.x = ini.x + (fim.x - ini.x) * suave(u);
      e.z = ini.z + (fim.z - ini.z) * suave(u);
      e.giro = u > 0.02 ? Math.atan2(fim.x - ini.x, fim.z - ini.z) : PARA_O_CAMAROTE;
      e.giro += (giroDe(0, 1) - e.giro) * suave(entre(C, C_TREM - 0.6, C_TREM));
      pose.olhar = angulo(Math.atan2(D0.x - e.x, D0.z - e.z) - e.giro) * 0.8 * sino(C, C_ASSOBIO, C_ASSOBIO + 1.4);
      pose.forcaDaRemada = 0.6 * sino(C, C_ASSOBIO + 0.6, C_TREM);
      pose.remada = C * 5.6;
      pose.asas = 0.3;
      return e;
    }
    if (C < C_ATO2) {
      const p = Pa(A_DO_TREM, bDoTrem(C));
      e.x = p.x; e.z = p.z;
      e.giro = giroDe(0, 1);
      // os gestos que os patos copiam em cânone
      const ga = janela(C, C_GESTOS.asas, C_GESTOS.asas + 1.0, 0.3);
      const gb = janela(C, C_GESTOS.arabesco, C_GESTOS.arabesco + 1.1, 0.35);
      const pul = sino(C, C_GESTOS.pulinho, C_GESTOS.pulinho + 0.42);
      const vt = entre(C, C_GESTOS.volta, C_GESTOS.volta + 0.8);
      e.giro += Math.PI * 2 * suave(vt);
      e.y = 0.11 * pul;
      pose.asas = 0.3 + 0.9 * ga + 0.5 * gb;
      pose.arabesco = gb;
      pose.noAlto = 0.6 * janela(C, C_GESTOS.volta, C_GESTOS.volta + 0.8, 0.2);
      pose.encolhe = 0.4 * pul;
      pose.forcaDaRemada = C < C_BATE_NELE ? 0.18 : 0;
      pose.remada = C * 3;
      // o dominó chega nele: o tranco para a frente e os braços girando para não cair
      const bate = entre(C, C_BATE_NELE, C_RECUPERA);
      if (C >= C_BATE_NELE && C < C_RECUPERA) {
        const k = Math.sin(Math.PI * bate);
        pose.susto = 0.9 * k;
        pose.arabesco = 0.75 * k;
        pose.asas = 0.6 + 0.6 * Math.sin((C - C_BATE_NELE) * 19) * k;
        pose.noAlto = 0.5 * (0.5 + 0.5 * Math.sin((C - C_BATE_NELE) * 19 + 1.5)) * k;
        pose.curva = 0.5 * Math.sin((C - C_BATE_NELE) * 7) * k;
      }
      if (C >= C_RECUPERA) {
        // "c'est voulu": a pose, e o olhar feio para o atrasado
        pose.noAlto = 0.6 * (1 - suave(entre(C, C_OLHAR_FEIO, C_OLHAR_FEIO + 0.4))) + 0.5 * suave(entre(C, C_TCHAN, C_TCHAN + 0.4));
        pose.asas = 0.6 + 0.4 * suave(entre(C, C_TCHAN, C_TCHAN + 0.4));
        pose.olhar = -1.7 * janela(C, C_OLHAR_FEIO + 0.2, C_TCHAN - 0.3, 0.3);
      }
      return e;
    }
    // ---------------------------------------------- ATO 3: le quadruple
    if (C < C_SALTO) {
      const p = volta(C);
      e.x = p.x; e.z = p.z;
      e.giro = rumoDa(volta, C, giroDe(0, 1));
      const ag = suave(entre(C, C_AGACHA, C_SALTO - 0.15));
      pose.remada = C * Math.PI * 2 / 0.8;
      pose.forcaDaRemada = (1 - ag) * suave(entre(C, C_ATO2, C_ATO2 + 0.5));
      pose.curva = curvaDa(volta, C) * 1.3 * (1 - ag);
      pose.agacha = ag;
      pose.asas = 0.3 + 0.4 * ag;
      pose.olhar = -0.25 * ag;
      return e;
    }
    if (C < C_POUSO) {
      // o salto: quatro voltas e meia, encolhido, e pousa de costas para onde ia (como o axel de verdade)
      const u = entre(C, C_SALTO, C_POUSO);
      e.x = DECOLA.x + (POUSA.x - DECOLA.x) * u;
      e.z = DECOLA.z + (POUSA.z - DECOLA.z) * u;
      e.y = 4 * 1.05 * u * (1 - u);
      const g0r = giroDe(0, 1);
      e.giro = g0r + Math.PI * 2 * 4.5 * suave(u);
      pose.encolhe = Math.sin(Math.PI * Math.min(1, u * 1.15));
      pose.noAlto = 0.3 * (1 - pose.encolhe);
      return e;
    }
    if (C < C_EMPURRA) {
      // o pouso num pé só, de costas, deslizando e parando; a ovação; a reverência funda (três vezes)
      const u = entre(C, C_POUSO, C_OVACAO - 0.4);
      const k = 1 - (1 - u) ** 2;
      e.x = POUSA.x + (PARA_DEPOIS.x - POUSA.x) * k;
      e.z = POUSA.z + (PARA_DEPOIS.z - POUSA.z) * k;
      const deCostas = giroDe(0, -1);
      e.giro = deCostas + angulo(PARA_O_CAMAROTE - deCostas) * suave(entre(C, C_OVACAO, C_REVERENCIA));
      pose.arabesco = 0.85 * (1 - suave(entre(C, C_OVACAO - 0.2, C_OVACAO + 0.3)));
      pose.asas = 1.1 * (1 - suave(entre(C, C_REVERENCIA - 0.3, C_REVERENCIA)));
      pose.agacha = 0.5 * Math.exp(-(C - C_POUSO) * 9);
      const mesuras = [C_REVERENCIA, C_REVERENCIA + 1.0, C_REVERENCIA + 2.0];
      let rv = 0;
      for (const t0 of mesuras) rv = Math.max(rv, janela(C, t0 + 0.25, t0 + 0.7, 0.25));
      pose.reverencia = C >= C_REVERENCIA + 2.0 ? Math.max(rv, suave(entre(C, C_REVERENCIA + 2.0, C_REVERENCIA + 2.25))) : rv;
      return e;
    }
    // ---------------------------------------------- ATO 4: de barriga até o camarote
    if (C < C_LEVANTA[0]) {
      const cb = Math.min(C, C_AOS_PES);
      const p = deBarriga(progressoDaBarriga(cb));
      e.x = p.x; e.z = p.z;
      // o tranco no traseiro, a barriga no gelo, girando devagar e parando de cabeça para o camarote
      const u = entre(C, C_EMPURRA, C_AOS_PES);
      const giro0 = PARA_O_CAMAROTE;
      e.giro = giro0 + (Math.PI * 2 * 1.0) * (1 - (1 - u) ** 2.2) + 0.25 * Math.sin(u * 9) * (1 - u);
      pose.barriga = suave(entre(C, C_EMPURRA, C_EMPURRA + 0.25));
      pose.susto = 0.9 * sino(C, C_EMPURRA - 0.05, C_EMPURRA + 1.2) + 0.5 * sino(C, C_DEVOLVE, C_DEVOLVE + 0.5);
      pose.reverencia = 1 - suave(entre(C, C_EMPURRA, C_EMPURRA + 0.2));
      pose.olhar = C > C_AOS_PES ? 0.1 * Math.sin(C * 1.3) : 0;
      return e;
    }
    if (C < C_FINAL) {
      // ele levanta (a barriga sai do gelo, agachado), com o gorro de volta
      e.x = AOS_PES.x; e.z = AOS_PES.z;
      e.giro = PARA_O_CAMAROTE;
      const u = entre(C, C_LEVANTA[0], C_LEVANTA[1]);
      pose.barriga = 1 - suave(u);
      pose.agacha = Math.sin(Math.PI * u) * 0.8;
      pose.asas = 0.3 * u;
      return e;
    }
    // ---------------------------------------------- O FINAL
    {
      const u = entre(C, C_FINAL, C_CORES);
      const k = suave(u);
      e.x = AOS_PES.x + (CENTRO_FINAL.x - AOS_PES.x) * k;
      e.z = AOS_PES.z + (CENTRO_FINAL.z - AOS_PES.z) * k;
      // de ré até o meio, de frente para o camarote
      e.giro = PARA_O_CAMAROTE;
      pose.remada = C * 4.5;
      pose.forcaDaRemada = 0.5 * sino(C, C_FINAL, C_CORES);
      const vt = entre(C, C_VOLTA_FINAL[0], C_VOLTA_FINAL[1]);
      e.giro += Math.PI * 2 * suave(vt);
      pose.noAlto = janela(C, C_VOLTA_FINAL[0], C_VOLTA_FINAL[1], 0.3) + suave(entre(C, C_POSE_FINAL, C_POSE_FINAL + 0.4)) * (1 - suave(entre(C, C_MESURA_FINAL[0], C_MESURA_FINAL[0] + 0.3)));
      pose.asas = 0.5 + 0.6 * suave(entre(C, C_POSE_FINAL, C_POSE_FINAL + 0.4));
      pose.reverencia = janela(C, C_MESURA_FINAL[0] + 0.3, C_MESURA_FINAL[1] - 0.3, 0.3);
      return e;
    }
  };

  // ------------------------------------------------- OS PATOS num instante
  /** 0 a mãe, 1–3 os patinhos da fila, 4 o atrasado; 5 e 6 os dois soltos (plateia do fundo, e o V do final) */
  const todosOsPatos: PatoDoLago[] = [mae, ...patinhos.slice(0, 4), ...outros.slice(0, 2)];
  const ATRASADO = 4;
  interface PoseDoPatinho { x: number; z: number; y: number; giro: number; tomba: number; rola: number }
  const ondeEspera = (k: number): V2 => {
    // reunidos perto do taboal, esperando a deixa
    if (k >= 5) return Pa(-4.9, 3.6 + (k - 5) * 0.9);
    const a = (k / 5) * Math.PI * 2;
    return { x: D0.x + Math.cos(a) * 0.45, z: D0.z + Math.sin(a) * 0.45 };
  };
  const paraOMeio = (p: V2): number => Math.atan2(O.x - p.x, O.z - p.z);
  /** um "toque" de 0 a 1 que volta (o tranco do dominó) */
  const tranco = (C: number, t0: number): number => (C < t0 ? 0 : Math.exp(-(C - t0) * 4.5) * Math.sin(Math.min(Math.PI, (C - t0) * 9)));
  /** a vaga do V do final */
  const noV = (k: number): V2 => {
    if (k === 0) return Pa(-0.45, 0);
    const lado = k % 2 ? 1 : -1;
    const fileiraV = Math.ceil(k / 2);
    return Pa(-0.45 - 0.48 * fileiraV, lado * 0.55 * fileiraV);
  };
  const ordemNoV = [0, 1, 2, 3, 4, 5, 6];
  const poseDoPato = (k: number, C: number, ant: PoseDoPatinho): PoseDoPatinho => {
    const r: PoseDoPatinho = { x: ant.x, z: ant.z, y: 0, giro: ant.giro, tomba: 0, rola: 0 };
    const espera = ondeEspera(k);
    const pos = (p: V2): void => { r.x = p.x; r.z = p.z; };
    const andaDe = (de: V2, para: V2, u: number, gingado = true): void => {
      const e = suave(u);
      r.x = de.x + (para.x - de.x) * e;
      r.z = de.z + (para.z - de.z) * e;
      if (u > 0 && u < 1) {
        r.giro = Math.atan2(para.x - de.x, para.z - de.z);
        if (gingado) r.rola = 0.22 * Math.sin(C * 13 + k);
      }
    };
    // ------------------------------- antes do ato 2: esperando
    if (C < C_PATOS) {
      pos(espera);
      r.giro = paraOMeio(espera) + 0.3 * Math.sin(C * 0.5 + k);
      return r;
    }
    // ------------------------------- os dois soltos: plateia do fundo até o final
    if (k >= 5) {
      if (C < C_FINAL) {
        pos(espera);
        r.giro = Math.atan2(Pa(0, 0).x - espera.x, Pa(0, 0).z - espera.z);
        return r;
      }
    } else if (C < C_ATO2) {
      // ------------------------------- ATO 2: o trem
      if (k === ATRASADO) {
        if (C < C_TONTO) {
          // o pião: gira no lugar e escorrega numa espiral para longe
          const u = entre(C, C_PATOS, C_TONTO);
          const a = u * 4.5;
          r.x = espera.x + Math.cos(a) * 0.9 * u - s.x * 1.2 * u;
          r.z = espera.z + Math.sin(a) * 0.9 * u - s.z * 1.2 * u;
          r.giro = (C - C_PATOS) * 11;
          return r;
        }
        const tontoEm = { x: espera.x + Math.cos(4.5) * 0.9 - s.x * 1.2, z: espera.z + Math.sin(4.5) * 0.9 - s.z * 1.2 };
        if (C < C_DISPARA) {
          // tonto: o corpo bambeando
          pos(tontoEm);
          r.giro = (C_TONTO - C_PATOS) * 11 + 0.6 * Math.sin((C - C_TONTO) * 6);
          r.rola = 0.35 * Math.sin((C - C_TONTO) * 9) * (1 - entre(C, C_TONTO, C_DISPARA));
          return r;
        }
        if (C < C_BATE) {
          // dispara até o fim do trem, acelerando
          const u = entre(C, C_DISPARA, C_BATE);
          const alvo = vagaNoTrem(4, C);
          const e = u * u;
          r.x = tontoEm.x + (alvo.x - tontoEm.x) * e;
          r.z = tontoEm.z + (alvo.z - tontoEm.z) * e;
          r.giro = Math.atan2(alvo.x - tontoEm.x, alvo.z - tontoEm.z);
          r.tomba = 0.25 * u;
          r.rola = 0.15 * Math.sin(C * 20);
          return r;
        }
        // bateu: quica para trás, e no "olhar feio" vira de lado, sem graça
        const p = vagaNoTrem(4, C);
        const quica = tranco(C, C_BATE);
        r.x = p.x - s.x * 0.25 * quica;
        r.z = p.z - s.z * 0.25 * quica;
        r.giro = giroDe(0, 1) + 0.9 * janela(C, C_OLHAR_FEIO + 0.4, C_TCHAN - 0.2, 0.3);
        r.tomba = -0.3 * quica;
        r.y = 0.05 * quica;
        return r;
      }
      if (C < C_TREM + 0.2) {
        // escorregam do taboal para a vaga no trem
        const ini = C_PATOS + 0.25 * k;
        andaDe(espera, vagaNoTrem(k, C_TREM + 0.2), entre(C, ini, C_TREM + 0.2));
        return r;
      }
      const p = vagaNoTrem(k, C);
      // o cânone: cada um copia o gesto 0,3 s + 0,2 s por lugar depois dele
      const atraso = 0.3 + 0.2 * k;
      const gb = janela(C - atraso, C_GESTOS.arabesco, C_GESTOS.arabesco + 1.1, 0.35);
      const pul = sino(C - atraso, C_GESTOS.pulinho, C_GESTOS.pulinho + 0.42);
      const vt = entre(C - atraso, C_GESTOS.volta, C_GESTOS.volta + 0.8);
      // o dominó: de trás para a frente
      const tBate = C_BATE + (3 - k) * DOMINO;
      const q = tranco(C, tBate);
      // e ficam DEITADOS de bico no gelo, um atrás do outro, até o "tchan" (cada um levanta num tempo)
      const deitado = janela(C, tBate + 0.08, C_RECUPERA + 0.12 * (3 - k), 0.12);
      r.x = p.x + s.x * (0.3 * q + 0.18 * deitado);
      r.z = p.z + s.z * (0.3 * q + 0.18 * deitado);
      r.y = 0.07 * pul + 0.04 * q;
      r.giro = giroDe(0, 1) + Math.PI * 2 * suave(vt);
      r.tomba = 0.5 * gb + 0.6 * q * (1 - deitado) + 1.2 * deitado;
      r.rola = 0.08 * Math.sin(C * 6 + k);
      return r;
    }
    // ------------------------------- ATO 3: a fileira do fundo (k 0 a 4)
    if (k < 5 && C < C_EMPURRA) {
      const lugar = fileira(k);
      const deOnde = k === ATRASADO ? vagaNoTrem(4, C_ATO2) : vagaNoTrem(k, C_ATO2);
      if (C < C_ATO2 + 2) {
        andaDe(deOnde, lugar, entre(C, C_ATO2 + 0.1 * k, C_ATO2 + 2));
        if (C > C_ATO2 + 1.6) r.giro = paraOMeio(lugar);
        return r;
      }
      if (k !== ATRASADO || C < C_CHAPEU_CAI) {
        pos(lugar);
        // a plateia de patos acompanha o Jean-Luc com a cabeça (o corpo vira devagar)
        const j = estadoDoJeanLuc(C);
        r.giro = Math.atan2(j.x - lugar.x, j.z - lugar.z);
        // no pouso, eles pulam de alegria
        r.y = 0.06 * sino(C, C_OVACAO + 0.1 * k, C_OVACAO + 0.1 * k + 0.35);
        return r;
      }
      // o atrasado, de gorro até o pescoço: anda às cegas, em zigue-zague, até o traseiro do Jean-Luc
      const u = entre(C, C_CHAPEU_CAI + 0.4, C_EMPURRA);
      const alvo = { x: PARA_DEPOIS.x - f.x * 0.3, z: PARA_DEPOIS.z - f.z * 0.3 };
      const lx = lugar.x + (alvo.x - lugar.x) * u, lz = lugar.z + (alvo.z - lugar.z) * u;
      const zig = Math.sin(u * Math.PI * 5) * 0.7 * (1 - u);
      r.x = lx + s.x * zig;
      r.z = lz + s.z * zig;
      r.giro = Math.atan2(alvo.x - lugar.x, alvo.z - lugar.z) + Math.cos(u * Math.PI * 5) * 0.8 * (1 - u);
      r.rola = 0.25 * Math.sin(C * 14);
      r.y = C < C_CHAPEU_CAI + 0.4 ? 0.04 * sino(C, C_CHAPEU_CAI, C_CHAPEU_CAI + 0.4) : 0;
      return r;
    }
    // ------------------------------- ATO 4: atrás dele, deslizando (a fila) — e o atrasado ainda de gorro
    if (k < 5 && C < C_FINAL) {
      const j = estadoDoJeanLuc(Math.max(C_EMPURRA, C - 0.9 - 0.35 * k));
      const meio = estadoDoJeanLuc(Math.min(C, C_AOS_PES));
      if (k === ATRASADO) {
        // o gorro com pé: segue o rastro dele, perdido, e chega empurrando de leve
        const u = entre(C, C_EMPURRA + 0.3, C_DEVOLVE);
        const de = { x: PARA_DEPOIS.x - f.x * 0.3, z: PARA_DEPOIS.z - f.z * 0.3 };
        const para = { x: AOS_PES.x - f.x * 0.42, z: AOS_PES.z - f.z * 0.42 };
        const e = suave(u);
        const zig = Math.sin(u * Math.PI * 4) * 0.55 * (1 - u);
        r.x = de.x + (para.x - de.x) * e + s.x * zig;
        r.z = de.z + (para.z - de.z) * e + s.z * zig;
        r.giro = Math.atan2(para.x - de.x, para.z - de.z) + Math.cos(u * Math.PI * 4) * 0.7 * (1 - u);
        r.rola = 0.25 * Math.sin(C * 14) * (1 - entre(C, C_DEVOLVE, C_DEVOLVE + 0.2));
        r.tomba = 0.4 * tranco(C, C_DEVOLVE);
        // tira o gorro e fica tonto, balançando a cabeça
        if (C > C_GORRO_VOLTA[0]) r.rola = 0.3 * Math.sin((C - C_GORRO_VOLTA[0]) * 8) * Math.exp(-(C - C_GORRO_VOLTA[0]) * 1.2);
        return r;
      }
      // a fila segue o rastro dele (a mãe na frente) e para em leque atrás, olhando
      const perto = { x: meio.x - f.x * (0.75 + 0.3 * k) + s.x * (k % 2 ? 0.35 : -0.35) * (k > 0 ? 1 : 0), z: meio.z - f.z * (0.75 + 0.3 * k) + s.z * (k % 2 ? 0.35 : -0.35) * (k > 0 ? 1 : 0) };
      const chega = entre(C, C_AOS_PES + 0.2 + 0.25 * k, C_AOS_PES + 1.4 + 0.25 * k);
      const persegue = { x: j.x - f.x * 0.3, z: j.z - f.z * 0.3 };
      const deFila = fileira(k);
      const sai = entre(C, C_EMPURRA + 0.2 + 0.2 * k, C_EMPURRA + 1.4 + 0.2 * k);
      const corre = { x: deFila.x + (persegue.x - deFila.x) * suave(sai), z: deFila.z + (persegue.z - deFila.z) * suave(sai) };
      r.x = corre.x + (perto.x - corre.x) * suave(chega);
      r.z = corre.z + (perto.z - corre.z) * suave(chega);
      r.giro = chega > 0.9 ? Math.atan2(meio.x - r.x, meio.z - r.z) : Math.atan2(persegue.x - deFila.x, persegue.z - deFila.z);
      r.rola = 0.22 * Math.sin(C * 12 + k) * (1 - chega);
      return r;
    }
    // ------------------------------- O FINAL: os sete em V atrás dele
    const kv = ordemNoV.indexOf(k);
    const lugar = noV(kv);
    const de = k >= 5 ? espera : { x: AOS_PES.x - f.x * (0.75 + 0.3 * k), z: AOS_PES.z - f.z * (0.75 + 0.3 * k) };
    if (C < C_CORES) {
      andaDe(de, lugar, entre(C, C_FINAL + 0.12 * kv, C_CORES - 0.2));
      if (C > C_CORES - 0.5) r.giro = PARA_O_CAMAROTE;
      return r;
    }
    pos(lugar);
    r.giro = PARA_O_CAMAROTE;
    // a volta em onda (cada um um tico depois) e a reverência de todos
    const vt = entre(C, C_VOLTA_FINAL[0] + 0.12 * kv, C_VOLTA_FINAL[1] + 0.12 * kv);
    r.giro += Math.PI * 2 * suave(vt);
    r.tomba = 0.55 * janela(C, C_MESURA_FINAL[0] + 0.35, C_MESURA_FINAL[1] - 0.3, 0.3);
    r.y = 0.05 * sino(C, C_POSE_FINAL + 0.08 * kv, C_POSE_FINAL + 0.08 * kv + 0.35);
    return r;
  };
  /** os gestos (bater as asas) que cada pato faz quando o relógio passa */
  const ASAS_DOS_PATOS: Array<[number, number]> = [];
  for (let k = 0; k < 4; k++) ASAS_DOS_PATOS.push([k, C_GESTOS.asas + 0.3 + 0.2 * k], [k, C_BATE + (3 - k) * DOMINO], [k, C_TCHAN + 0.05 * k]);
  ASAS_DOS_PATOS.push([ATRASADO, C_BATE], [ATRASADO, C_TCHAN + 0.3]);
  for (let k = 0; k < 7; k++) ASAS_DOS_PATOS.push([k, C_OVACAO + 0.1 * k], [k, C_POSE_FINAL + 0.08 * k], [k, 72.6 + 0.15 * k]);

  // ------------------------------------------------- o gorro (ou a boina) que voa
  let chapeu: T.Object3D | null = null;
  let paiDoChapeu: T.Object3D | null = null;
  const chapeuP = new T.Vector3(), chapeuQ = new T.Quaternion(), chapeuS = new T.Vector3();
  let ondeOChapeu: 'cabeca' | 'ar' | 'patinho' = 'cabeca';
  const chapeuNoMundo = new T.Vector3();
  const cabecaNoMundo = (): T.Vector3 => jl.cabecaDoPato.getWorldPosition(new T.Vector3()).add(v(0, 0.08, 0));
  /** o chapéu no patinho atrasado: em cima da cabeça dele, até o pescoço */
  /**
   * o gorro no patinho: na CABEÇA dele, do tamanho que era no Jean-Luc (grande demais: cai por cima dos olhos —
   * é a graça), um tico torto. `NO_PATINHO` é onde a boca do gorro fica, em metros do mundo acima do meio da cabeça.
   */
  const NO_PATINHO = v(0, 0.018, -0.008);
  const TAMANHO_NO_PATINHO = 0.92;
  /** a escala do gorro no mundo, quando ele ainda está no Jean-Luc */
  let escalaDoChapeu = 1;
  const noPatinho = (): T.Vector3 => {
    const cab = todosOsPatos[ATRASADO].cabecaDoPato;
    const k = cab.getWorldScale(new T.Vector3()).x;
    return cab.localToWorld(NO_PATINHO.clone().divideScalar(k));
  };
  const posarChapeu = (C: number): void => {
    if (!chapeu || !paiDoChapeu) return;
    const fase: typeof ondeOChapeu =
      C < C_CHAPEU_SOLTA ? 'cabeca' : C < C_CHAPEU_CAI ? 'ar' : C < C_GORRO_VOLTA[0] ? 'patinho' : C < C_GORRO_VOLTA[1] ? 'ar' : 'cabeca';
    if (fase !== ondeOChapeu) {
      if (fase === 'cabeca') {
        paiDoChapeu.add(chapeu);
        chapeu.position.copy(chapeuP);
        chapeu.quaternion.copy(chapeuQ);
        chapeu.scale.copy(chapeuS);
      } else if (fase === 'patinho') {
        todosOsPatos[ATRASADO].cabecaDoPato.add(chapeu);
      } else {
        w.root.attach(chapeu);
      }
      ondeOChapeu = fase;
    }
    if (fase === 'patinho') {
      const cab = todosOsPatos[ATRASADO].cabecaDoPato;
      const k = cab.getWorldScale(new T.Vector3()).x;
      chapeu.position.copy(NO_PATINHO).divideScalar(k);
      chapeu.rotation.set(0.3, 0, 0.16);
      chapeu.scale.copy(chapeuS).multiplyScalar(escalaDoChapeu * TAMANHO_NO_PATINHO / k / chapeuS.x);
      return;
    }
    if (fase !== 'ar') return;
    // o voo: um arco alto (o gorro some lá em cima e volta girando) do ponto de partida ao de chegada
    const primeiro = C < C_CHAPEU_CAI;
    const [t0, t1] = primeiro ? [C_CHAPEU_SOLTA, C_CHAPEU_CAI] : [C_GORRO_VOLTA[0], C_GORRO_VOLTA[1]];
    const u = entre(C, t0, t1);
    const ondeOPatinho = noPatinho();
    const de = primeiro ? (() => { const j = estadoDoJeanLuc(t0); return v(j.x, j.y + 0.62, j.z); })() : ondeOPatinho;
    const para = primeiro ? ondeOPatinho : cabecaNoMundo();
    const alto = primeiro ? 3.4 : 0.6;
    chapeuNoMundo.lerpVectors(de, para, u);
    chapeuNoMundo.y += 4 * alto * u * (1 - u);
    chapeu.position.copy(w.root.worldToLocal(chapeuNoMundo.clone()));
    chapeu.rotation.set(u * (primeiro ? 9 : 6.28), u * 3, Math.sin(u * 7) * 0.5);
    // no ar, o gorro mora no root: a escala é a do mundo (a da cabeça do Jean-Luc), um tico maior no meio do voo
    chapeu.scale.setScalar(escalaDoChapeu / w.root.getWorldScale(new T.Vector3()).x * (1 + 0.12 * Math.sin(Math.PI * u)));
  };

  // ------------------------------------------------- OS HOLOFOTES num instante
  const CORES_DO_FINAL = [P.luzDoShowRosa, P.luzDoShowAzul, P.luzDoShowDourada, P.luzDoShowBranca];
  const alvoTmp = new T.Vector3();
  interface Mira { x: number; z: number; y: number; raio: number }
  /** a mira de um holofote num "modo" */
  const miraNoModo = (i: number, modo: string, C: number): Mira => {
    const fase = i * 0.785;
    switch (modo) {
      case 'casa': return { x: casa[i].x, z: casa[i].z, y: 0, raio: 0.6 };
      case 'varre': {
        const r = 3.6 + 1.2 * Math.sin(C * 0.7 + i);
        const a = fase + C * (0.55 + 0.12 * (i % 3)) * (i % 2 ? 1 : -1);
        return { x: O.x + Math.cos(a) * r, z: O.z + Math.sin(a * 1.3) * r * 0.85, y: 0, raio: 0.85 };
      }
      case 'centro': {
        const a = fase + C * 1.3;
        return { x: O.x + Math.cos(a) * 0.25, z: O.z + Math.sin(a) * 0.25, y: 0, raio: 1.0 };
      }
      case 'procura': {
        // a cada toc, um lugar novo (perdidos)
        const n = C < C_TOC[1] ? 0 : C < C_TOC[2] ? 1 : 2;
        const a = sorte(i, n + 3) * Math.PI * 2, r = 1.5 + sorte(i, n + 7) * 4;
        return { x: O.x + Math.cos(a) * r, z: O.z + Math.sin(a) * r, y: 0, raio: 0.8 };
      }
      case 'jeanluc': {
        const j = estadoDoJeanLuc(C - 0.04 - 0.035 * i);
        return { x: j.x + Math.sin(fase) * 0.08, z: j.z + Math.cos(fase) * 0.08, y: 0, raio: 0.8 };
      }
      case 'persegue': {
        // de barriga: cada um correndo atrás, uns muito atrasados
        const j = estadoDoJeanLuc(Math.max(C_EMPURRA, C - 0.12 - 0.11 * i));
        return { x: j.x, z: j.z, y: 0, raio: 0.85 };
      }
      case 'trem': {
        const b = bDoTrem(C) - 1.1;
        return { ...Pa(A_DO_TREM, b + (i % 2 ? 0.9 : -0.9)), y: 0, raio: 1.25 };
      }
      case 'atrasado': {
        const p = todosOsPatos[ATRASADO].group.position;
        return { x: p.x, z: p.z, y: 0, raio: 0.55 };
      }
      case 'chapeu': return { x: chapeuNoMundo.x, z: chapeuNoMundo.z, y: Math.max(0, chapeuNoMundo.y - 0.6), raio: 0.5 };
      case 'patos': {
        const p = fileira(i % 5);
        return { x: p.x, z: p.z, y: 0, raio: 0.7 };
      }
      case 'grupo': {
        const a = fase + (C - C_CORES) * 0.9;
        const r = 1.1 * (1 - suave(entre(C, C_POSE_FINAL - 0.4, C_POSE_FINAL)));
        const c = Pa(-0.3, 0);
        return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, y: 0, raio: 1.0 + 0.5 * suave(entre(C, C_POSE_FINAL - 0.4, C_POSE_FINAL)) };
      }
      case 'camarote': {
        const p = Pa(fl - 0.55, (i % 2 ? 0.35 : -0.35));
        return { x: p.x, z: p.z, y: 0, raio: 0.7 };
      }
      default: return { x: O.x, z: O.z, y: 0, raio: 0.8 };
    }
  };
  /** que modo cada holofote segue em cada trecho (e de quando ele vale) */
  const modoEm = (i: number): Array<[number, string, number]> => [
    [0, 'casa', 0.6],
    [C_VARRE, 'varre', 1.1],
    [C_CENTRO, 'centro', 0.9],
    [C_TOC[0], 'procura', 0.3],
    [C_RACHA + 0.1 + 0.07 * i, 'jeanluc', 0.35],
    // no trem, os pares iluminam a fila e um deles caça o atrasado
    [C_PATOS + 1.2, i % 2 ? 'trem' : 'jeanluc', 0.8],
    ...(i === 7 ? [[C_TONTO - 0.3, 'atrasado', 0.5] as [number, string, number], [C_BATE + 0.3, 'trem', 0.6] as [number, string, number]] : []),
    [C_ATO2, 'jeanluc', 0.8],
    ...(i === 2 ? [[C_CHAPEU_SOLTA, 'chapeu', 0.3] as [number, string, number], [C_CHAPEU_CAI + 0.2, 'atrasado', 0.4] as [number, string, number]] : []),
    ...(i === 5 ? [[C_CHAPEU_CAI + 0.6, 'atrasado', 0.5] as [number, string, number]] : []),
    [C_EMPURRA, 'persegue', 0.25],
    [C_AOS_PES + 0.4, 'jeanluc', 0.8],
    [C_CORES, 'grupo', 0.9],
  ];
  const miraEm = (i: number, C: number): Mira => {
    const modos = modoEm(i);
    let n = 0;
    while (n + 1 < modos.length && C >= modos[n + 1][0]) n++;
    const [t0, modo, borda] = modos[n];
    const atual = miraNoModo(i, modo, C);
    if (n === 0 || C >= t0 + borda) return atual;
    const antes = miraNoModo(i, modos[n - 1][1], C);
    const k = suave((C - t0) / borda);
    return { x: antes.x + (atual.x - antes.x) * k, z: antes.z + (atual.z - antes.z) * k, y: antes.y + (atual.y - antes.y) * k, raio: antes.raio + (atual.raio - antes.raio) * k };
  };
  /** quanto cada holofote está aceso (0 a 1), com o tremido do filamento esquentando ao ligar */
  const acesoEm = (i: number, C: number): number => {
    const t0 = C_LIGA + i * ENTRE_HOLOFOTES;
    if (C < t0) return 0;
    const u = C - t0;
    const tremido = u < 0.35 ? (Math.sin(u * 90) > -0.2 ? 1 : 0.25) : 1;
    const liga = Math.min(1, u / 0.12) * tremido;
    // no rufar, todos baixam um tico (e voltam no salto); no fim, a luz da casa volta e eles apagam devagar
    return liga * (1 - 0.35 * janela(C, C_RUFAR + 0.3, C_SALTO - 0.3, 0.4)) * (1 - 0.55 * suave(entre(C, C_FIM - 0.6, C_FIM + 1.2)));
  };
  const corEm = (i: number, C: number): number => (C >= C_CORES + 0.1 * i ? CORES_DO_FINAL[i % 4] : P.luzDoShowBranca);
  const corTmp = new T.Color();
  /** um holofote apontado para (tx, tz) com o raio do foco, a cor e quanto está aceso — e a poça de luz dele no gelo */
  const apontar = (i: number, tx: number, tz: number, y: number, raio: number, cor: number, k: number, forcaDaPoca = k): void => {
    const h = holofotes[i];
    alvoTmp.set(tx, y, tz);
    h.mirar(alvoTmp, raio * 0.62);
    h.acender(k, cor, 0.17);
    // a poça no gelo: esticada na direção do feixe (quanto mais deitado, mais comprida)
    const poca = pocas[i];
    poca.grupo.visible = forcaDaPoca > 0.02;
    if (!poca.grupo.visible) return;
    const pe = pes[i];
    const dx = tx - pe.x, dz = tz - pe.z, d = Math.hypot(dx, dz);
    const estica = T.MathUtils.clamp(Math.hypot(d, HolofoteDoShow.ALTURA) / HolofoteDoShow.ALTURA, 1, 2.4);
    poca.grupo.position.set(tx, 0, tz);
    poca.grupo.rotation.y = Math.atan2(dx, dz);
    poca.grupo.scale.set(raio, 1, raio * estica);
    corTmp.setHex(cor);
    (poca.tinta.material as T.MeshBasicMaterial).color.copy(corTmp);
    (poca.soma.material as T.MeshBasicMaterial).color.copy(corTmp);
    (poca.tinta.material as T.MeshBasicMaterial).opacity = 0.55 * forcaDaPoca;
    (poca.soma.material as T.MeshBasicMaterial).opacity = 0.24 * forcaDaPoca;
  };
  const posarHolofotes = (C: number, tReal: number): void => {
    for (let i = 0; i < holofotes.length; i++) {
      const m = miraEm(i, C);
      // o tremidinho de quem opera o holofote na mão
      apontar(i, m.x + Math.sin(tReal * 1.7 + i) * 0.04, m.z + Math.cos(tReal * 1.3 + i * 2) * 0.04, m.y, m.raio, corEm(i, C), acesoEm(i, C));
    }
  };
  /** todos apagados e descansando a mira no gelo da frente */
  const apagarHolofotes = (): void => {
    for (const [i, h] of holofotes.entries()) { h.acender(0); h.mirar(casa[i], 0.6); pocas[i].grupo.visible = false; }
  };

  // ------------------------------------------------- A LUZ DO PARQUE (a plateia de teatro)
  const DIA_DE_INVERNO = momentoDoDia(CEU_DE_INVERNO as SceneAmbient);
  const LUZ_DO_SHOW: MomentoDoCeu = {
    ...NOITE_NO_PARQUE, forcaAmbiente: NOITE_NO_PARQUE.forcaAmbiente * 0.55, forcaSol: NOITE_NO_PARQUE.forcaSol * 0.45,
  };
  const luzAgora = momentoEmBranco();
  let deNoite = false;
  const ehNoite = (): boolean => ((w.root.userData.fotoNaArvore as { noite?: number } | undefined)?.noite ?? 0) >= 0.99;
  const escuroEm = (C: number): number => suave(entre(C, C_LUZ, C_LUZ + 1.3)) * (1 - suave(entre(C, C_FIM - 0.4, C_FIM + 1.4)));
  const postes = (): { noite: number } | undefined => w.root.getObjectByName('luzes-dos-postes')?.userData.luzes as { noite: number } | undefined;
  const luzNaNeve = (): { forca(k: number): void } | undefined => w.root.userData.luzDaNoiteNoParque as { forca(k: number): void } | undefined;
  /** a luz do parque: 0 a de sempre (dia ou noite), 1 a de teatro */
  const luzDoPalco = (k: number): void => {
    momentoNaFila([deNoite ? NOITE_NO_PARQUE : DIA_DE_INVERNO, LUZ_DO_SHOW], k, luzAgora);
    g0.luzDoCeu(luzDoMomento(luzAgora));
    const po = postes();
    if (po) po.noite = deNoite ? 1 : k;
    luzNaNeve()?.forca(deNoite ? 1 : k);
  };
  const posarLuz = (C: number): void => luzDoPalco(escuroEm(C));
  /** a luz de antes do show (ou da dança) de volta */
  const devolverLuz = (g: GameAPI): void => {
    if (deNoite) g.luzDoCeu(luzDoMomento(NOITE_NO_PARQUE));
    else g.luzDoCeu(null);
    const po = postes();
    if (po && !deNoite) po.noite = 0;
    luzNaNeve()?.forca(deNoite ? 1 : 0);
  };

  // ------------------------------------------------- A CÂMERA, plano por plano
  const seguindo = (C: number, dist: number, altura: number, lado: number, nome: string, fov = 46): Plano => {
    const j = estadoDoJeanLuc(C);
    const atras = estadoDoJeanLuc(C - 0.6);
    // a câmera fica do lado de cá (o do camarote), um tico atrás de por onde ele vem
    const dx = f.x + s.x * lado + (atras.x - j.x) * 0.25, dz = f.z + s.z * lado + (atras.z - j.z) * 0.25;
    const l = Math.hypot(dx, dz) || 1;
    return { nome, de: v(j.x + dx / l * dist, altura, j.z + dz / l * dist), para: v(j.x, Math.max(0.3, j.y + 0.35), j.z), fov };
  };
  const doPato = (k: number): T.Vector3 => todosOsPatos[k].group.position.clone();
  const fixo = (nome: string, de: T.Vector3, para: T.Vector3, fov: number) => (): Plano => ({ nome, de, para, fov });
  type Tomada = [number, (C: number) => Plano, number];
  /** por cima dos ombros dos dois no camarote (alto o bastante para o cabelo não tapar o palco) */
  const atrasDoCamarote = (b: number, y: number): T.Vector3 => pc(pAnc.a + 2.4, b, y);
  const TOMADAS: Tomada[] = [
    // as luzes: por cima dos ombros dos dois no camarote, o lago inteiro na frente
    [0, fixo('abertura', atrasDoCamarote(0.5, 2.35), pc(-1.2, 0, 0.3), 56), 0],
    [3.8, fixo('holofotes', pc(4.4, -6.6, 6.2), pc(-1.2, 0.2, 0), 60), 1.3],
    [C_CENTRO - 0.2, fixo('centro', pc(3.4, 0.6, 1.35), pc(0, 0, 0.15), 46), 1.0],
    // o toc-toc: o gelo de perto
    [C_TOC[0] - 0.1, fixo('toc', v(H.x + f.x * 1.7 + s.x * 0.5, 0.7, H.z + f.z * 1.7 + s.z * 0.5), v(H.x, 0.05, H.z), 44), 0],
    [C_RACHA, fixo('buraco', v(H.x + f.x * 2.0 + s.x * 0.65, 0.62, H.z + f.z * 2.0 + s.z * 0.65), v(H.x, 0.25, H.z), 46), 0],
    [C_FORA - 0.1, fixo('saindo', v(H.x + f.x * 2.6 - s.x * 0.7, 0.95, H.z + f.z * 2.6 - s.z * 0.7), v(SAIDA.x, 0.35, SAIDA.z), 48), 0.8],
    [C_POSE0 - 0.2, fixo('apresenta', v(SAIDA.x + f.x * 2.1 - s.x * 0.35, 0.72, SAIDA.z + f.z * 2.1 - s.z * 0.35), v(SAIDA.x, 0.42, SAIDA.z), 38), 0.8],
    // ato 1
    [C_APRESENTA, (C) => seguindo(C, 3.4, 1.3, 0.3, 'acompanha'), 0.7],
    [18.2, (C) => seguindo(C, 4.4, 2.0, -0.6, 'curva', 50), 0.9],
    [C_ARABESCO[0] - 0.4, (C) => { const j = estadoDoJeanLuc(C); return { nome: 'arabesco', de: pc(4.35, 1.7 + 0.55 * naoPalco(j.x, j.z).b, 0.38), para: v(j.x, 0.36, j.z), fov: 44 }; }, 0.5],
    [C_ARABESCO[1] + 0.1, (C) => seguindo(C, 2.9, 1.0, 0.1, 'aproxima', 46), 0.7],
    [C_PIRUETA - 0.2, (C) => { const a = PARA_O_CAMAROTE - 0.55 + (C - C_PIRUETA) * 0.22; return { nome: 'pirueta', de: v(SP.x + Math.sin(a) * 1.85, 0.52, SP.z + Math.cos(a) * 1.85), para: v(SP.x, 0.42, SP.z), fov: 46 }; }, 0.5],
    [C_PARA, fixo('de-costas', atrasDoCamarote(0.8, 2.9), v(SP.x, 0.45, SP.z), 28), 0],
    // ato 2
    [C_ATO1, fixo('assobio', pc(2.9, 2.6, 1.25), pc(-2.0, -1.4, 0.3), 54), 0.9],
    [C_TREM - 0.3, (C) => { const b = bDoTrem(Math.min(C, C_BATE)) - 1.0; return { nome: 'trem', de: pc(3.95, b, 0.85), para: pc(A_DO_TREM, b, 0.3), fov: 52 }; }, 1.0],
    [C_TONTO - 0.4, () => { const p = doPato(ATRASADO); return { nome: 'peao', de: v(p.x + f.x * 1.25 + s.x * 0.6, 0.5, p.z + f.z * 1.25 + s.z * 0.6), para: v(p.x, 0.12, p.z), fov: 42 }; }, 0],
    [C_DISPARA + 0.2, () => { const p = doPato(ATRASADO); return { nome: 'dispara', de: v(p.x + f.x * 2.2 - s.x * 0.9, 0.75, p.z + f.z * 2.2 - s.z * 0.9), para: v(p.x, 0.15, p.z), fov: 50 }; }, 0.6],
    [C_BATE - 0.3, () => { const b = bDoTrem(C_BATE); return { nome: 'domino', de: pc(4.5, b + 0.1, 0.85), para: pc(A_DO_TREM, b - 0.7, 0.25), fov: 62 }; }, 0],
    [C_RECUPERA, () => { const b = bDoTrem(C_BATE_NELE + 1); return { nome: 'olhar-feio', de: pc(3.6, b + 0.2, 0.85), para: pc(A_DO_TREM, b - 1.0, 0.3), fov: 56 }; }, 0.8],
    // ato 3
    [C_ATO2, fixo('volta', pc(6.2, 0.4, 4.3), pc(-1.0, 0, 0), 60), 1.0],
    [54.0, (C) => seguindo(Math.min(C, C_SALTO), 2.5, 0.55, -0.4, 'preparo', 46), 0.8],
    [C_SALTO - 0.25, fixo('salto', pc(2.55, -0.15, 0.42), pc(-0.4, -0.1, 0.85), 54), 0.35],
    [C_POUSO + 0.15, (C) => { const j = estadoDoJeanLuc(C); return { nome: 'pouso', de: pc(2.35, naoPalco(j.x, j.z).b + 0.3, 0.9), para: v(j.x, 0.4, j.z), fov: 46 }; }, 0.7],
    [C_CHAPEU_CAI - 0.75, () => { const p = fileira(ATRASADO); return { nome: 'chapeu', de: v(p.x + (O.x - p.x) * 0.36 + s.x * 0.5, 0.95, p.z + (O.z - p.z) * 0.36 + s.z * 0.5), para: v(p.x, 0.4, p.z), fov: 48 }; }, 0],
    [C_REVERENCIA - 0.1, fixo('reverencia', atrasDoCamarote(0.25, 2.6), v(PARA_DEPOIS.x - f.x * 1.4, 0.35, PARA_DEPOIS.z - f.z * 1.4), 36), 0],
    // ato 4
    [C_EMPURRA - 0.05, (C) => { const j = estadoDoJeanLuc(C); // atrás dele, rente ao gelo: ele deslizando de barriga para os pés dos dois, que olham para cá do camarote
      return { nome: 'barriga', de: v(j.x - f.x * 2.3 + s.x * 0.7, 0.55, j.z - f.z * 2.3 + s.z * 0.7), para: v(j.x + f.x * 1.6, 0.45, j.z + f.z * 1.6), fov: 50 }; }, 0],
    [C_AOS_PES - 0.6, fixo('aos-pes', pc(fl - 1.75, -2.05, 0.5), pc(fl - 0.15, 0.12, 0.78), 52), 0.9],
    // o final
    [C_FINAL, fixo('final', atrasDoCamarote(0.2, 2.3), pc(-0.3, 0, 0.35), 46), 1.2],
    [C_CORES, fixo('cores', pc(3.6, -3.6, 2.9), pc(-0.5, 0, 0.3), 50), 1.4],
    [C_POSE_FINAL - 0.3, fixo('pose-final', pc(2.95, 0.6, 0.78), pc(-0.5, 0, 0.42), 50), 0.8],
    [C_PLATEIA, fixo('plateia', pc(1.2, 0.5, 1.35), pc(pAnc.a + 0.6, 0, 1.0), 66), 0],
  ];
  const mistura = (a: Plano, b: Plano, k: number): Plano => ({
    nome: b.nome, de: a.de.clone().lerp(b.de, k), para: a.para.clone().lerp(b.para, k), fov: T.MathUtils.lerp(a.fov, b.fov, k),
  });
  const planoEm = (C: number): Plano => {
    let n = 0;
    while (n + 1 < TOMADAS.length && C >= TOMADAS[n + 1][0]) n++;
    const [t0, fn, borda] = TOMADAS[n];
    const atual = fn(C);
    if (n === 0 || borda <= 0 || C >= t0 + borda) return atual;
    return mistura(TOMADAS[n - 1][1](C), atual, suave((C - t0) / borda));
  };

  // ------------------------------------------------- a PLATEIA na beira de cá
  interface Guardado { b: Bicho; pos: T.Vector3; giro: number; visivel: boolean }
  const lugaresDaPlateia = (): Map<Bicho, V2> => {
    const lugares = new Map<Bicho, V2>();
    const usados: V2[] = [];
    const livre = (p: V2, r = 0.42): boolean => {
      if (lago.fundura(p.x, p.z) > -0.25) return false;
      if (circuloEncosta(p.x, p.z, r, w.colliders)) return false;
      const bb = w.bounds;
      if (p.x < bb.minX + 0.6 || p.x > bb.maxX - 0.6 || p.z < bb.minZ + 0.6 || p.z > bb.maxZ - 0.6) return false;
      return !usados.some((u) => Math.hypot(u.x - p.x, u.z - p.z) < 0.95);
    };
    // os dois lados do trapiche, a primeira fila rente ao gelo e a segunda atrás; os altos atrás
    const candidatos: V2[] = [];
    for (const recuo of [-0.75, -1.65, -2.5]) {
      for (let d = 0.2; d <= 0.95; d += 0.075) {
        for (const lado of [1, -1]) candidatos.push(lago.naBeira(anguloDoTrapiche + lado * d, recuo));
      }
    }
    const medir = (b: Bicho): number => new T.Box3().setFromObject(b.group).getSize(new T.Vector3()).y;
    const porAltura = [...plateia.todos].sort((a, b) => medir(a) - medir(b));
    for (const b of porAltura) {
      const alto = medir(b) > 2.0;
      const p = candidatos.find((c, i) => (alto ? i >= candidatos.length / 3 : true) && livre(c, alto ? 0.6 : 0.42));
      if (!p) continue;
      lugares.set(b, p);
      usados.push(p);
    }
    return lugares;
  };

  // ------------------------------------------------- o relógio
  let C = 0, ate = 0, rodando = false, parada: number | null = null, tocando = false, tReal = 0;
  let pronto: (() => void) | null = null;
  let plano = '';
  type Som = Parameters<GameAPI['som']>[0];
  const SONS: Array<[number, Som]> = [
    ...holofotes.map((_, i) => [C_LIGA + i * ENTRE_HOLOFOTES, 'tranco'] as [number, Som]),
    [C_CENTRO + 0.6, 'clique'],
    ...C_TOC.map((t) => [t, 'martelo'] as [number, Som]),
    [C_RACHA - 0.05, 'gelo'], [C_RACHA, 'estouro'], [C_RACHA + 0.3, 'pato'],
    [C_FORA + 0.05, 'asas'], [C_SACODE - 0.1, 'ploft'], [C_SACODE + 0.1, 'sacudida'], [C_POSE0 + 0.1, 'sino'],
    [18.6, 'gelo'], [C_FLASH, 'fotoFlash'], [C_PARA, 'sino'], [C_OLHA - 0.4, 'piado'],
    ...[0, 1, 2, 3].map((n) => [C_PULOS + n * PULO + 0.05, 'quique'] as [number, Som]), [C_MESURA + 0.3, 'aplausos'],
    [C_ASSOBIO, 'assobio'], [C_PATOS + 0.2, 'pato'], [C_PATOS + 0.5, 'piado'], [C_GESTOS.asas + 0.4, 'asas'],
    [C_TONTO + 0.2, 'piado'], [C_DISPARA, 'piado'], [C_BATE, 'quique'],
    ...[1, 2, 3].map((n) => [C_BATE + n * DOMINO, 'piado'] as [number, Som]), [C_BATE_NELE, 'pato'], [C_BATE_NELE + 0.1, 'asas'],
    [C_TCHAN, 'sino'], [C_TCHAN + 0.3, 'aplausos'],
    [C_RUFAR, 'rufar'], [C_AGACHA + 0.2, 'gelo'], [C_SALTO, 'lancar'], [C_POUSO, 'tranco'], [C_POUSO + 0.02, 'gelo'],
    [C_OVACAO, 'surpresa'], [C_OVACAO + 0.1, 'aplausos'], [C_CHAPEU_CAI, 'ploft'], [C_CHAPEU_CAI + 0.3, 'piado'],
    [C_EMPURRA, 'quique'], [C_EMPURRA + 0.05, 'pato'], [C_EMPURRA + 0.3, 'apitoDeQueda'], [C_AOS_PES - 0.1, 'pofNaNeve'],
    [C_DEVOLVE, 'quique'], [C_GORRO_VOLTA[0], 'pato'], [C_GORRO_VOLTA[1], 'ploft'], [C_LEVANTA[1] - 0.2, 'sacudida'],
    [C_CORES, 'luzesAcendendo'], [C_VOLTA_FINAL[0] + 0.3, 'asas'], [C_POSE_FINAL, 'surpresa'], [C_POSE_FINAL + 0.1, 'aplausos'],
    [C_PLATEIA + 0.1, 'fotoFlash'], [C_PLATEIA + 0.2, 'aplausos'],
  ];
  const MUSICAS: Array<[number, string | null]> = [[3.6, 'show-no-gelo'], [C_RUFAR - 0.4, 'show-no-gelo-suspense'], [C_OVACAO, 'show-no-gelo'], [C_CORES - 0.3, 'show-no-gelo-final']];
  const FLASHES = [C_FLASH, C_POUSO + 0.25, C_PLATEIA + 0.1];
  // as reações da plateia, quando o relógio passa
  const REACOES: Array<[number, () => void]> = [
    [C_POSE0 + 0.4, () => plateia.liz.acenar(1.6)],
    [C_MESURA + 0.3, () => { plateia.flynn.comemorar(1.4); plateia.liz.acenar(1.4); }],
    [C_TCHAN + 0.3, () => { plateia.gatito.sixSeven(); plateia.valentina.posar(2); }],
    [C_OVACAO, () => {
      plateia.flynn.comemorar(2.4);
      (plateia.rocco as Bicho & { comemorar?(s: number): void }).comemorar?.(2.4);
      plateia.irmas.forEach((c) => c.dancarAFesta());
      plateia.liz.acenar(2.4);
      plateia.pietro.abrirLeque(true);
    }],
    [C_EMPURRA + 0.5, () => plateia.pietro.abrirLeque(false)],
    [C_POSE_FINAL, () => {
      plateia.flynn.comemorar(3);
      (plateia.rocco as Bicho & { comemorar?(s: number): void }).comemorar?.(3);
      plateia.irmas.forEach((c) => c.dancarAFesta());
      plateia.gatito.sixSeven();
      plateia.valentina.posar(3);
      plateia.liz.acenar(3);
      plateia.pietro.abrirLeque(true);
      for (const b of plateia.todos) (b as Bicho & { receberCarinho?(): void }).receberCarinho?.();
    }],
  ];

  /** solta partícula: a neve dos patins, os cacos do buraco, os pingos */
  const borrifo = (x: number, z: number, quantos: number, forca: number, giro?: number): void => {
    for (let i = 0; i < quantos; i++) {
      const a = giro === undefined ? Math.random() * Math.PI * 2 : giro + (Math.random() - 0.5) * 1.3;
      const r = (0.5 + Math.random() * 1.1) * forca;
      neve.soltar(v(x, 0.05, z), v(Math.sin(a) * r, 0.5 + Math.random() * 0.9 * forca, Math.cos(a) * r), 0.5 + Math.random() * 0.4, 0.035 + Math.random() * 0.04, -3.2, 0.95);
    }
  };
  const SPRAYS: Array<[number, () => void]> = [
    [C_RACHA, () => {
      for (let i = 0; i < 34; i++) {
        const a = Math.random() * Math.PI * 2, r = 0.6 + Math.random() * 1.2;
        lascas.soltar(v(H.x, 0.06, H.z), v(Math.cos(a) * r, 1.2 + Math.random() * 1.6, Math.sin(a) * r), 0.7 + Math.random() * 0.4, 0.04 + Math.random() * 0.04, -5.5, 1);
      }
    }],
    ...C_TOC.map((t) => [t, () => {
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        lascas.soltar(v(H.x + Math.cos(a) * 0.2, 0.05, H.z + Math.sin(a) * 0.2), v(Math.cos(a) * 0.4, 0.6 + Math.random() * 0.5, Math.sin(a) * 0.4), 0.45, 0.025, -5, 1);
      }
    }] as [number, () => void]),
    [C_SACODE + 0.1, () => {
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2, r = 1 + Math.random() * 1.2;
        pingos.soltar(v(SAIDA.x, 0.4, SAIDA.z), v(Math.cos(a) * r, 0.6 + Math.random() * 1.0, Math.sin(a) * r), 0.5 + Math.random() * 0.3, 0.025 + Math.random() * 0.02, -4, 0.9);
      }
    }],
    [18.6, () => { const j = estadoDoJeanLuc(18.6); borrifo(j.x, j.z, 26, 1.2, j.giro + Math.PI / 2); }],
    [C_PARA, () => borrifo(SP.x, SP.z, 30, 1.1)],
    ...[0, 1, 2, 3].map((n) => [C_PULOS + n * PULO + 0.3, () => borrifo(SP.x, SP.z, 6, 0.5)] as [number, () => void]),
    [C_BATE, () => { const p = doPato(ATRASADO); borrifo(p.x, p.z, 12, 0.7); }],
    [C_AGACHA + 0.2, () => { const j = estadoDoJeanLuc(C_AGACHA + 0.2); borrifo(j.x, j.z, 30, 1.2, j.giro + Math.PI); }],
    [C_SALTO, () => borrifo(DECOLA.x, DECOLA.z, 18, 0.9)],
    [C_POUSO, () => borrifo(POUSA.x, POUSA.z, 40, 1.3)],
    [C_AOS_PES - 0.1, () => borrifo(AOS_PES.x, AOS_PES.z, 36, 1.2, PARA_O_CAMAROTE)],
  ];

  // os riscos dos patins: de onde cada lâmina estava no quadro de antes
  const laminas: Array<V2 | null> = [null, null];
  const riscar = (C: number, est: EstadoDoPato): void => {
    const noGelo = est.visivel && est.y < 0.02 && est.pose.barriga < 0.5 && C >= C_SACODE;
    for (const [i, lado] of [-1, 1].entries()) {
      if (!noGelo) { laminas[i] = null; continue; }
      const p = { x: est.x + Math.cos(est.giro) * 0.05 * lado, z: est.z - Math.sin(est.giro) * 0.05 * lado };
      const ant = laminas[i];
      if (ant && Math.hypot(p.x - ant.x, p.z - ant.z) > 0.03) {
        lago.riscar(ant.x, ant.z, p.x, p.z, 0.55);
        laminas[i] = p;
      } else if (!ant) laminas[i] = p;
    }
  };

  // ------------------------------------------------- a pose de tudo num instante
  const antes: PoseDoPatinho[] = todosOsPatos.map((p) => ({ x: p.group.position.x, z: p.group.position.z, y: 0, giro: p.group.rotation.y, tomba: 0, rola: 0 }));
  const caixaDoPato = new T.Box3();
  /** sobe o pato até a malha mais baixa dele encostar no gelo (a altura que o show pôs é o mínimo) */
  const assentarNoGelo = (pato: PatoDoLago): void => {
    if (!pato.group.visible) return;
    pato.group.updateMatrixWorld(true);
    caixaDoPato.setFromObject(pato.group, true);
    if (caixaDoPato.min.y < 0.004) pato.group.position.y += 0.004 - caixaDoPato.min.y;
  };
  const posarPatos = (C: number): void => {
    for (const [k, pato] of todosOsPatos.entries()) {
      const r = poseDoPato(k, C, antes[k]);
      antes[k] = r;
      pato.group.position.set(r.x, r.y, r.z);
      pato.group.rotation.set(r.tomba, r.giro, r.rola);
    }
  };
  const posarBuraco = (C: number): void => {
    buraco.visible = C >= C_RACHA - 0.02;
    if (!buraco.visible) return;
    buraco.position.set(H.x, 0, H.z);
    const u = C - C_RACHA;
    agua.scale.setScalar(Math.min(1, 0.4 + u * 6));
    borda.scale.setScalar(Math.min(1, 0.5 + u * 5));
    for (const [i, caco] of cacos.entries()) {
      // os cacos pulam para fora e assentam em volta da boca
      const a = (i / N_CACOS) * Math.PI * 2 + sorte(i, 4);
      const r = 0.45 + sorte(i, 5) * 0.35;
      const voo = Math.min(1, u / 0.45);
      caco.position.set(Math.cos(a) * r * voo, 0.03 + Math.max(0, 0.5 * Math.sin(Math.PI * voo)) * (0.4 + sorte(i, 6)), Math.sin(a) * r * voo);
      caco.rotation.set(sorte(i, 7) * 3 + (1 - voo) * 4, a, sorte(i, 8) * 0.6);
    }
  };
  const posar = (C: number): void => {
    posarLuz(C);
    posarHolofotes(C, tReal);
    // o Jean-Luc
    const est = estadoDoJeanLuc(C);
    jl.group.visible = est.visivel;
    jl.group.position.set(est.x, est.y, est.z);
    jl.group.rotation.y = est.giro;
    est.pose.t = C < C_FIM ? C + tReal * 0.0 : tReal;
    jl.noGelo = est.pose;
    posarChapeu(C);
    posarPatos(C);
    posarBuraco(C);
    // o flash do Pietro
    const pietroP = plateia.pietro.group.position;
    let fl0 = 0;
    for (const t of FLASHES) fl0 = Math.max(fl0, C >= t ? Math.exp(-(C - t) * 9) : 0);
    flash.visible = tocando && fl0 > 0.02;
    flash.position.set(pietroP.x, 1.25, pietroP.z);
    flash.scale.setScalar(0.4 + 2.4 * fl0);
    // a câmera
    const pl = planoEm(C);
    plano = pl.nome;
    g0.setCameraOmbro(pl.de, pl.para, pl.fov);
  };

  const tique = (dtReal: number): void => {
    if (!tocando) {
      for (const n of nuvens) n.malha.visible = false;
      return;
    }
    tReal += dtReal;
    const dt = dtReal * ritmoDoShow.vezes;
    const antesC = C;
    if (rodando) {
      let novo = Math.min(ate, C + dt * escala(C));
      if (parada !== null && novo >= parada && C <= parada) novo = parada;
      C = novo;
    }
    const andou = C > antesC;
    if (C - antesC < 0.5) {
      for (const [t, som] of SONS) if (antesC < t && C >= t) g0.som(som);
      for (const [t, fn] of SPRAYS) if (antesC < t && C >= t) fn();
      for (const [t, fn] of REACOES) if (antesC < t && C >= t) fn();
      for (const [k, t] of ASAS_DOS_PATOS) if (antesC < t && C >= t) todosOsPatos[k]?.fazer('asas');
    }
    for (const [t, clima] of MUSICAS) if (antesC < t && C >= t) g0.trocarMusica(clima);
    // os patos vivem (respiram, mexem a cabeça) e a cena escreve onde estão
    for (const pato of todosOsPatos) pato.update(dtReal);
    // nenhum pato dentro do gelo: tombado no dominó ou na mesura, ele sobe até o ponto mais baixo encostar no gelo
    for (const pato of todosOsPatos) assentarNoGelo(pato);
    const dtc = andou ? dt * escala(C) : 0;
    neve.tique(dtc);
    lascas.tique(dtc);
    pingos.tique(dtc);
    for (const n of nuvens) n.malha.visible = n.vivas > 0;
    posar(C);
    // a neve fina que os patins levantam nas passadas fortes, e os riscos no gelo
    const est = estadoDoJeanLuc(C);
    if (andou) {
      riscar(C, est);
      const forte = est.pose.forcaDaRemada + est.pose.barriga * 0.8;
      if (forte > 0.4 && Math.random() < dtc * 14 * forte) borrifo(est.x, est.z, 2, 0.45, est.giro + Math.PI);
    }
    if (C >= ate && pronto) { const p = pronto; pronto = null; p(); }
  };
  w.onUpdate(tique);
  const rodarAte = (fim: number): Promise<void> => new Promise<void>((r) => {
    ate = fim;
    if (reduz) C = fim;
    rodando = true;
    pronto = r;
  });

  // ------------------------------------------------- o gancho do teste
  w.root.userData.showNoGelo = {
    ritmo: ritmoDoShow,
    plano: () => plano,
    relogio: () => C,
    tocando: () => tocando,
    parar: (em: number | null) => { parada = em; },
    marcos: MARCOS_DO_SHOW,
    holofotes: () => holofotes.map((h, i) => ({ x: pes[i].x, z: pes[i].z, aceso: h.forca })),
    jeanLuc: () => ({ x: jl.group.position.x, y: jl.group.position.y, z: jl.group.position.z, visivel: jl.group.visible }),
    patos: () => todosOsPatos.map((p) => ({ x: p.group.position.x, z: p.group.position.z })),
    camarote: { x: noCamarote.x, z: noCamarote.z },
    /** o que fica no parque o dia inteiro (o teste esconde para medir o peso de antes) */
    paradas: [...holofotes.map((h) => h.group), cabo, namoradeira, placa],
  };

  // ------------------------------------------------- tocar o show
  const conversa = async (g: GameAPI, falas: Array<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) await g.say([texto], quem);
  };
  const tocarOShow = async (g: GameAPI): Promise<void> => {
    plateia.ocupado.ativa = true;
    g.lockPlayer(true);
    g.bloquearTroca(true);
    const soltas = w.root.userData.bolinhasDeNeve as { ocupado?: () => boolean } | undefined;
    for (let i = 0; i < 60 && soltas?.ocupado?.(); i++) await g.wait(0.1);
    await g.escurecerTela(true);

    // ---------------- guardar como tudo estava
    deNoite = ehNoite();
    const guardados: Guardado[] = plateia.todos.map((b) => ({ b, pos: b.group.position.clone(), giro: b.group.rotation.y, visivel: b.group.visible }));
    const jlAntes = { pos: jl.group.position.clone(), giro: jl.group.rotation.y, visivel: jl.group.visible, raquete: jl.raqueteNaMao.visible };
    const patosAntes = todosOsPatos.map((p) => ({ pos: p.group.position.clone(), giro: p.group.rotation.y }));
    chapeu = null;
    for (const nome of ['gorro-de-noel', 'boina-do-jean-luc']) {
      const o = jl.cabecaDoPato.getObjectByName(nome) ?? jl.group.getObjectByName(nome);
      let visivel = !!o;
      o?.traverseAncestors((a) => { if (!a.visible && a !== jl.group) visivel = false; });
      if (o && o.visible && visivel) { chapeu = o; break; }
    }
    if (chapeu) {
      paiDoChapeu = chapeu.parent;
      chapeuP.copy(chapeu.position);
      chapeuQ.copy(chapeu.quaternion);
      chapeuS.copy(chapeu.scale);
      escalaDoChapeu = chapeu.getWorldScale(new T.Vector3()).x;
    }
    ondeOChapeu = 'cabeca';

    try {
      // ---------------- a plateia na beira, olhando o meio do lago
      plateia.corrida(false);
      const lugares = lugaresDaPlateia();
      for (const b of plateia.todos) {
        const p = lugares.get(b);
        b.entrarEmServico();
        if (!p) continue;
        b.group.visible = true;
        b.group.position.set(p.x, 0, p.z);
        const alvo = Pa(0, naoPalco(p.x, p.z).b * 0.3);
        b.group.rotation.y = Math.atan2(alvo.x - p.x, alvo.z - p.z);
        b.encarar(alvo.x, alvo.z);
      }
      // ---------------- o Jean-Luc emprestado: de patins, debaixo do gelo
      jl.entrarEmServico();
      jl.calcarPatins(true);
      jl.raqueteNaMao.visible = false;
      jl.group.rotation.order = 'XYZ';
      // ---------------- os patos: o show manda neles
      lago.patos.pausa.ativa = true;
      for (const p of todosOsPatos) { p.entrarEmServico(); p.group.rotation.order = 'YXZ'; }
      for (const [k] of todosOsPatos.entries()) {
        const e = ondeEspera(k);
        antes[k] = { x: e.x, z: e.z, y: 0, giro: paraOMeio(e), tomba: 0, rola: 0 };
      }
      // ---------------- os dois no camarote
      placa.visible = false;
      g.ridePlayer(assento, v(-NAMORADEIRA.lado, ALTURA_SENTADO, -0.03), 1, Math.PI);
      g.rideCompanion(assento, v(NAMORADEIRA.lado, ALTURA_SENTADO, -0.03), 1, Math.PI);
      g.setSitting(true);
      // ---------------- o relógio do começo
      C = 0; ate = 0; parada = null; tReal = 0;
      laminas[0] = laminas[1] = null;
      tocando = true;
      posar(0);
      await g.wait(0.3);
      await g.escurecerTela(false);

      // ---------------- 0 e 1: as luzes, a busca e o buraco
      await rodarAte(C_APRESENTA);
      await conversa(g, [
        ['Jean-Luc', 'Mesdames et messieurs… bonsoir!'],
        ['Jean-Luc', 'O lago congelou com a minha casa embaixo. Três dias ensaiando debaixo do gelo… e hoje: le grand spectacle!'],
        [A, 'Ele tava MORANDO embaixo do gelo?!'],
        [R, 'E já de patins.'],
      ]);
      // ---------------- 2: le cygne
      await rodarAte(C_ATO1);
      await conversa(g, [
        [R, 'Ele agradeceu pro lado errado…'],
        ['Jean-Luc', "C'était… pour les canards! Ensaio para os patos. Agora sim: le corps de ballet!"],
      ]);
      // ---------------- 3: le corps de ballet
      await rodarAte(C_ATO2);
      await conversa(g, [
        ['Jean-Luc', 'Le corps de ballet! Ensaiamos a manhã inteira.'],
        [A, 'O último ensaiou menos.'],
        ['Jean-Luc', 'E agora, o número que ninguém nunca fez num lago do Brasil: le quadruple!'],
      ]);
      // ---------------- 4 e 5: le quadruple e o gorro
      await rodarAte(C_PREVU);
      await conversa(g, [
        ['Jean-Luc', "…C'était prévu."],
        [R, 'Claro. Tudo ensaiado.'],
      ]);
      // ---------------- 6: o final
      await rodarAte(C_FIM);
      await conversa(g, [
        ['Gatito', 'Nota dez… para a queda. A queda foi a melhor parte.'],
        ['Valentina', 'E o patinho de gorro? Ícone. Já quero na capa da revista.'],
        ['Tia Liz', '¡Bravo! ¡Bravísimo, Jean-Luc!'],
        ['Jean-Luc', 'Merci, merci! Amanhã tem de novo… se o gelo deixar.'],
        [A, 'Melhor show do Natal.'],
        [R, 'E a gente de camarote.'],
      ]);
      const primeiraVez = !g.flag(MEMORIA_DO_SHOW);
      if (primeiraVez) {
        g.setFlag(MEMORIA_DO_SHOW);
        g.unlock({
          id: MEMORIA_DO_SHOW, title: 'O show no gelo', place: 'Parque Villa Lobos', icon: '⛸️',
          note: 'No dia de Natal o lago congelou, e o Jean-Luc saiu por um buraco no gelo para o maior show do parque: holofotes, o cisne, o corpo de baile de patos, o salto de quatro voltas e meia… e o gorro que acabou no patinho errado. "C\'était prévu."',
        });
      }
      // o prêmio: um kit por show assistido
      const premio = proximoPremioDoShow(g);
      if (premio) {
        await conversa(g, [...premio.falas]);
        for (const peca of premio.pecas) g.ganharPeca(peca);
        g.setFlag(premio.flag);
        g.toast(premio.toast, premio.icone);
      }
      if (primeiraVez) {
        // a dança dos dois no gelo abre aqui (eventos/natal/dancaNoGelo.ts)
        await conversa(g, [
          ['Jean-Luc', 'Et maintenant… o gelo é de vocês. Os holofotes ficam prontos: um pas de deux no meio do lago, hein?'],
          [R, 'Ouviu? A gente ganhou o lago.'],
        ]);
        g.toast('Dançar no gelo: no meio do lago', '⛸️');
      }
      await g.escurecerTela(true);
    } finally {
      // ---------------- tudo de volta como estava
      tocando = false;
      rodando = false;
      pronto = null;
      g.trocarMusica(null);
      g.setCameraOmbro(null);
      devolverLuz(g);
      apagarHolofotes();
      buraco.visible = false;
      flash.visible = false;
      // o chapéu de volta na cabeça
      if (chapeu && paiDoChapeu) {
        paiDoChapeu.add(chapeu);
        chapeu.position.copy(chapeuP);
        chapeu.quaternion.copy(chapeuQ);
        chapeu.scale.copy(chapeuS);
      }
      ondeOChapeu = 'cabeca';
      // o Jean-Luc de volta para onde estava (e do jeito que estava: visível ou debaixo d'água)
      jl.sairDoGelo();
      jl.calcarPatins(false);
      jl.raqueteNaMao.visible = jlAntes.raquete;
      jl.group.position.copy(jlAntes.pos);
      jl.group.rotation.set(0, jlAntes.giro, 0);
      jl.group.visible = jlAntes.visivel;
      if (jlAntes.visivel) jl.voltarAPassear();
      // os patos de volta à vida do lago
      for (const [k, p] of todosOsPatos.entries()) {
        p.group.rotation.order = 'XYZ';
        p.group.rotation.set(0, patosAntes[k].giro, 0);
        p.group.position.copy(patosAntes[k].pos);
        if (k === 0 || k >= 5) p.voltarAPassear();
      }
      lago.patos.pausa.ativa = false;
      // a plateia de volta
      for (const { b, pos, giro: gi, visivel } of guardados) {
        b.group.position.copy(pos);
        b.group.rotation.y = gi;
        b.group.visible = visivel;
        b.pararDeEncarar();
        if (plateia.deServico.has(b)) b.entrarEmServico();
        else b.voltarAPassear();
      }
      plateia.pietro.abrirLeque(false);
      plateia.corrida(true);
      // os dois de pé no trapiche, na frente do camarote
      placa.visible = true;
      g.setSitting(false);
      const eu = lago.doTrapiche(-0.38, LZ_DO_CAMAROTE - 0.95), ele = lago.doTrapiche(0.38, LZ_DO_CAMAROTE - 0.95);
      g.releasePlayer(eu.x, eu.z, giro);
      g.releaseCompanion(ele.x, ele.z, giro);
      g.freeCompanion();
      g.bloquearTroca(false);
      plateia.ocupado.ativa = false;
      await g.wait(0.2);
      await g.escurecerTela(false);
      g.lockPlayer(false);
    }
  };

  // ------------------------------------------------- o convite: o camarote reservado
  const prompt = w.interact({
    id: 'natal:dia:show-no-gelo',
    x: lago.doTrapiche(0, LZ_DO_CAMAROTE - 1.0).x, z: lago.doTrapiche(0, LZ_DO_CAMAROTE - 1.0).z,
    radius: 1.35, label: 'Sentar no camarote', icon: '⛸️', priority: 2,
    highlight: namoradeira,
    onInteract: async (g) => {
      if (plateia.ocupado.ativa || tocando) return;
      if (!g.flag(MEMORIA_DO_SHOW)) {
        await conversa(g, [
          [A, 'Olha: "Réservé — camarote"… e embaixo tá escrito o nosso nome!'],
          [R, 'Holofote em volta do lago todo, um sofá de veludo… alguém preparou um show.'],
        ]);
      }
      const i = await g.ask(g.flag(MEMORIA_DO_SHOW) ? 'Ver o show no gelo de novo?' : 'Sentar e ver o show?', ['Sentar no camarote', 'Daqui a pouco']);
      if (i !== 0) return;
      await tocarOShow(g);
    },
  });
  w.onUpdate(() => {
    // na virada do dia para a noite (a foto da turma) o show espera o céu assentar
    const n = (w.root.userData.fotoNaArvore as { noite?: number } | undefined)?.noite ?? 0;
    prompt.enabled = !plateia.ocupado.ativa && !tocando && (n < 0.01 || n > 0.99);
  });
  void pecas;

  return {
    O, f, s, Pa, naoPalco, fl,
    frenteDoCamarote: (lado: number) => lago.doTrapiche(lado, LZ_DO_CAMAROTE - 0.95),
    giroDoTrapiche: giro,
    pes, apontar, apagarHolofotes, coresDoFinal: CORES_DO_FINAL,
    prepararLuz: () => { deNoite = ehNoite(); },
    luzDoPalco, devolverLuz, lugaresDaPlateia,
    tocando: () => tocando,
  };
}
