import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { Noel, type PoseDeCenaDoNoel } from '../../entities/bichos/Noel';
import { Valentina } from '../../entities/bichos/Valentina';
import { ARI, RENAN } from '../../characters/cast';
import { diaDeNatalNoParque, jaNevou } from '../Natal';
import { DE_SEMPRE, HISTORIA_DO_NOEL, lookAtual, nuvemDeBrilho, trocarLook, vestirPorUmTempo } from '../figurinos';
import { vestirProvaDoNoel, type ProvaDoNoel } from '../../world/natal/provaDoNoel';
import { vestirNoelDePapaiNoel } from '../../world/natal/papaiNoel';
import type { PecasDaBoutique } from '../halloween/naBoutique';
import { enfeitarABoutique } from '../../world/natal/boutiqueDeNatal';

/*
 * A BOUTIQUE NO NATAL (`docs/NATAL.md` §5.13, pedido do Renan, 2026-12-15): a loja da Estella enfeitada por dentro
 * (desde a primeira neve, como o parque) e, no DIA 25, a HISTÓRIA DO NOEL — os dois dão feliz Natal para a Estella na
 * porta da loja, ela conta como o Noel veio pedir a roupa de Papai Noel, e a cena vira um FLASHBACK dentro da loja
 * (o filtro de lembrança que desbota sozinho, `lembranca` em `core/posProcessamento.ts`): o Noel falando a mil
 * (`say(…, { rapido: true })`), provando a rena, o elfo, o presente e a árvore (`world/natal/provaDoNoel.ts`) numa
 * SESSÃO DE FOTOS (o visor e a pilha de polaroides, `g.visorDeFoto`/`g.baterFoto`), a Valentina chegando para dirigir
 * as poses, e a ideia da roupa de Papai Noel. No fim, de volta à calçada.
 *
 * O PEDIDO ATRAVESSA AS CENAS POR ESTE MÓDULO, e não pelo save: o parque marca `historiaPedida`, a loja consome no
 * `build`, e a volta para o parque marca `voltaDaHistoria`. Recarregar no meio cai numa loja de sempre, com a
 * história ainda por contar (a flag só é gravada no fim).
 *
 * As falas são PROVISÓRIAS (minhas, não do Renan).
 */

/** a história do Noel já foi contada (a memória e a conversa nova da porta) */
// a flag mora no caderno de figurinos (ela destranca as provas do Noel lá)
export { HISTORIA_DO_NOEL };

let historiaPedida = false;
let voltaDaHistoria = false;

/** a Estella tem a história para contar agora (o dia 25, ainda não contada) */
export function historiaDoNoelNaPorta(g: Pick<GameAPI, 'flag'>): boolean {
  return diaDeNatalNoParque(g) && !g.flag(HISTORIA_DO_NOEL);
}

/** o parque volta da loja no fim da história (consome o aviso) */
export function voltandoDaHistoria(): boolean {
  const v = voltaDaHistoria;
  voltaDaHistoria = false;
  return v;
}

const A = ARI.name;
const R = RENAN.name;
const E = 'Estella';
const N = 'Noel';
const V = 'Valentina';

type Fala = readonly [string, string] | readonly [string, string, 'rapido'];
async function falar(g: GameAPI, falas: readonly Fala[]): Promise<void> {
  for (const [quem, texto, jeito] of falas) await g.say([texto], quem, jeito ? { rapido: true } : undefined);
}

/**
 * NA PORTA DA LOJA, no dia 25: o feliz Natal e a pergunta da história. `true` se a conversa foi esta (a Estella
 * do parque chama antes das falas de sempre). Com o "Conta!", a cena troca para a loja (o flashback).
 */
export async function feliznatalNaPorta(g: GameAPI, estella: Bicho): Promise<boolean> {
  if (!historiaDoNoelNaPorta(g)) return false;
  await falar(g, [
    [A, 'Feliz Natal, Estella!'],
    [R, 'Feliz Natal!'],
    [E, 'Feliz Natal, meus queridos! Vocês viram o Noel por aí, de Papai Noel?'],
    [A, 'Vimos! Ficou perfeito nele.'],
    [E, 'Aquela roupa saiu daqui, sabiam? Desta loja. Destas mãos.'],
    [E, 'Ai, ai… querem saber como foi que ele veio pedir?'],
  ]);
  const i = await g.ask('Ouvir a história do Noel?', ['Conta!', 'Depois'], E);
  if (i !== 0) {
    await g.say(['Tá bom, cariños. Ela fica guardadinha aqui.'], E);
    return true;
  }
  await falar(g, [
    [E, 'Foi umas semanas antes do Natal. Eu estava arrumando a loja, quietinha, quando…'],
  ]);
  estella.receberCarinho();
  historiaPedida = true;
  g.lockPlayer(true);
  await g.escurecerTela(true);
  g.goTo('lojinha', 'da-calcada');
  return true;
}

/**
 * DE VOLTA NA CALÇADA: o fim da história, a memória e a flag. A cena do parque chama no primeiro quadro, com a
 * Estella no posto e a dupla na saída da loja.
 */
export async function fimDaHistoriaNaPorta(g: GameAPI, estella: Bicho): Promise<void> {
  g.lockPlayer(true);
  try {
    const eu = g.playerPosition();
    estella.encarar(eu.x, eu.z);
    await g.wait(0.6);
    await falar(g, [
      [E, 'E foi assim. Desde aquele dia ele não tirou mais a roupa.'],
      [A, 'Nem pra dormir?'],
      [E, 'Eu não perguntei, meus queridos. Tem coisa que é melhor não saber.'],
      [R, 'E as fotos? A Valentina ficou com elas?'],
      [E, 'Ficou. Diz que vai fazer um calendário. Doze meses de Noel.'],
      [A, 'Eu compro.'],
      [R, 'Eu compro dois.'],
    ]);
    estella.receberCarinho();
    g.som('balido');
    g.setFlag(HISTORIA_DO_NOEL);
    g.unlock({
      id: 'natal-historia-do-noel',
      title: 'O Papai Noel da boutique',
      place: 'Boutique da Estella',
      note: 'No dia de Natal a Estella contou como o Noel foi pedir a roupa: entrou falando a mil, subiu a escada rolante correndo, provou rena, elfo, presente e até árvore de Natal na frente do espelho do mezanino, a Valentina apareceu para dirigir a sessão de fotos, e no fim ele quis ser o Natal inteiro — o Papai Noel.',
      icon: '🎅',
    });
  } finally {
    estella.pararDeEncarar?.();
    g.lockPlayer(false);
  }
}

// ======================================================================================== na loja

/**
 * A camada de Natal da loja: o flashback (quando o parque pediu) ou, desde a primeira neve, a loja enfeitada.
 * O flashback acontece ANTES do Natal: a loja de sempre, sem enfeite.
 */
export function montarNatalNaBoutique(w: WorldBuilder, pecas: PecasDaBoutique): void {
  const g = w.game;
  if (historiaPedida) {
    historiaPedida = false;
    montarOFlashback(w, pecas);
    return;
  }
  if (!jaNevou(g)) return;
  enfeitarABoutique(w, pecas);
  // a Estella de Natal também lá dentro (o look da turma), se o caderno não disse outro
  if (lookAtual(pecas.estella) === DE_SEMPRE) trocarLook(pecas.estella, 'natal');
}

// ======================================================================================== o flashback

/** um enquadramento da câmera de cena: de onde, para onde, a lente e a inclinação (o plano holandês) */
interface Plano {
  de: THREE.Vector3;
  para: THREE.Vector3;
  fov: number;
  rolar: number;
}
const plano = (dx: number, dy: number, dz: number, px: number, py: number, pz: number, fov = 38, rolar = 0): Plano => ({
  de: new THREE.Vector3(dx, dy, dz), para: new THREE.Vector3(px, py, pz), fov, rolar,
});
const copiaDe = (p: Plano): Plano => ({ de: p.de.clone(), para: p.para.clone(), fov: p.fov, rolar: p.rolar });

/**
 * O FLASHBACK, a história contada pela Estella. Começa no térreo (ela arrumando a loja, o Noel entrando a mil) e a
 * SESSÃO DE FOTOS É LÁ EM CIMA, NA FRENTE DO ESPELHO GRANDE DO MEZANINO (pedido do Renan): o Noel posa no tapetinho
 * redondo, de costas para o vidro — então toda foto de frente leva, no fundo, o reflexo das costas dele (o leque).
 *
 * A DIREÇÃO DE CÂMERA é o que faz a cena ser engraçada (o segundo pedido do Renan), e mora num diretor pequeno aqui
 * dentro, no relógio do jogo: `cortar` (o corte seco), `mover` (o travelling e a panorâmica, com curva), `zoomRelampago`
 * (o crash zoom no rosto, com o "vuuush"), `tremer` (o susto e o grito), `rolar` (o plano holandês, a câmera torta no
 * pânico) e a isométrica seguindo o Noel na corrida pela escada. E os gags de câmera: o plano de reação da Estella (o silêncio de
 * cara parada depois de cada rajada do Noel), o Noel subindo a escada rolante correndo enquanto a Estella sobe
 * PARADA, devagarinho, num plano que não acaba; a entrada da Valentina SUBINDO PELA ESCADA já posando, vista de
 * baixo; a câmera por cima do ombro dele para dentro do espelho; cada clique da rajada de um ângulo diferente; o
 * "de cima, como o anjinho vê a árvore"; a revelação da roupa de Papai Noel das botas até o gorro; e, na saída, ele
 * descendo a escada rolante QUE SOBE, correndo sem sair do lugar.
 *
 * OS DOIS ANDARES: a loja mostra um de cada vez (`terreo` e `superior`), e a escada rolante é do mundo (vale nos
 * dois). Aqui quem manda é a cena: o elenco mora no `w.root`, a altura de cada um sai de onde ele está (no chão, na
 * rampa da escada, no mezanino), e o plano diz qual andar aparece — os dois juntos nos planos que olham pelo vão.
 */

/**
 * O `attach` guarda o giro do mundo, mas o devolve pela matriz: o giro de meia volta da Estella (`rotation.y = π`) volta
 * como Euler (π, 0, π). O bicho e a cena só mexem no `rotation.y`, e com o x e o z em π todo "olhar para" saía
 * ESPELHADO (ela de costas para o Noel). Aqui o giro volta a ser só em Y, com a mesma direção.
 */
function aprumar(o: THREE.Object3D): void {
  const frente = new THREE.Vector3(0, 0, 1).applyQuaternion(o.quaternion);
  o.rotation.set(0, Math.atan2(frente.x, frente.z), 0);
}

function montarOFlashback(w: WorldBuilder, pecas: PecasDaBoutique): void {
  const g = w.game;
  const { terreo, superior, estella, planta } = pecas;
  const { porta, ALTURA: ALTO } = planta;
  const ESC = planta.escada;
  const BASE = ESC.x + ESC.corrida / 2;
  const TOPO = ESC.x - ESC.corrida / 2;
  const ESP = planta.espelho;
  /** o palco: o tapetinho redondo na frente do espelho */
  const PALCO = { x: ESP.x, z: ESP.z + 1.45 };
  /** quem fotografa: para a direita e para a frente do palco, fora de todo plano da foto */
  const FOTOGRAFO = { x: ESP.x + 1.45, z: ESP.z + 4.0 };
  /** onde a Estella fica depois de dar a câmera para a Valentina */
  const ESTELLA_ASSISTINDO = { x: ESP.x - 1.5, z: ESP.z + 3.0 };
  /** do pé da escada até a rampa (térreo), e do patamar de cima até o palco (mezanino), contornando o vão e as premium */
  const ATE_A_ESCADA = [{ x: 2.5, z: -0.6 }, { x: 2.5, z: -2.9 }, { x: BASE + 0.45, z: ESC.z }];
  // (a quina do vão fica em x −0,8, z −3,1, e o pedestal da primeira premium em 0,4, −2,35 com 0,95 de raio: o Noel
  // passa entre os dois, rente ao vão, e só depois desce para o lado do espelho)
  const DO_PATAMAR = [
    { x: TOPO - 0.75, z: ESC.z + 0.1 }, { x: TOPO - 0.7, z: -2.75 }, { x: -0.9, z: -2.8 },
    { x: -0.4, z: -3.25 }, { x: 0.6, z: -3.75 }, { x: 2.4, z: -3.5 },
  ];
  /** a Estella chega pelo outro lado: do meio das duas premium (o vão entre os pedestais) até quem fotografa */
  const ENTRE_AS_PREMIUM = [{ x: -0.6, z: -0.95 }, { x: 1.6, z: -0.95 }];

  // ------------------------------------------------- o elenco do passado
  const parado = (x: number, z: number) => ({ minX: x, maxX: x, minZ: z, maxZ: z });
  const noel = new Noel(parado(porta.x, porta.z + 1.6));
  noel.group.position.set(porta.x, 0, porta.z + 1.6);
  noel.group.userData.fantasiado = true;
  noel.entrarEmServico();
  noel.aoSoar = () => g.som('gluglu');
  w.root.add(noel.group);
  const valentina = new Valentina(parado(TOPO + 3, ESC.z));
  valentina.group.userData.fantasiado = true;
  valentina.entrarEmServico();
  w.root.add(valentina.group);
  // a Estella sai do grupo do térreo (que some quando o mezanino aparece) e anda pelos dois andares com a cena
  w.root.attach(estella.group);
  aprumar(estella.group);

  const elenco = [
    { b: noel as Bicho, emCima: false, aqui: true },
    { b: valentina as Bicho, emCima: true, aqui: false },
    { b: estella as Bicho, emCima: false, aqui: true },
  ];
  const ficha = (b: Bicho) => elenco.find((e) => e.b === b)!;
  const naRampa = (x: number, z: number): boolean => Math.abs(z - ESC.z) < 0.5 && x <= BASE + 0.05 && x >= TOPO - 0.05;
  const alturaNaRampa = (x: number): number => THREE.MathUtils.clamp((BASE - x) / ESC.corrida, 0, 1) * ALTO + 0.1;
  /** o andar na tela: 0, 1, ou os dois (os planos que olham pelo vão da escada) */
  let naTela: 0 | 1 | 2 = 0;
  const mostrar = (andar: 0 | 1 | 2): void => {
    naTela = andar;
    terreo.visible = andar !== 1;
    superior.visible = andar !== 0;
  };

  /** o relógio da cena (o do jogo, que o teste acelera por `vezes`) */
  const estado = {
    vezes: 1,
    fase: 'inicio',
    noel, valentina, estella,
    prova: null as ProvaDoNoel | 'papai-noel' | null,
    fotos: 0,
    /** o andar na tela, e o nome do plano da câmera agora (o teste fotografa por eles) */
    andar: 0 as 0 | 1 | 2,
    plano: '' as string,
  };
  w.root.userData.flashbackDoNoel = estado;
  const esperas: Array<{ falta: number; pronto: () => void }> = [];
  const esperar = (s: number): Promise<void> => new Promise((pronto) => esperas.push({ falta: s, pronto }));

  // ------------------------------------------------- o diretor de câmera
  let atual: Plano | null = null;
  let movendo: { de: Plano; para: Plano; t: number; dur: number; curva: (k: number) => number; pronto: () => void } | null = null;
  const tremor = { forca: 0, falta: 0 };
  const suave = (k: number): number => THREE.MathUtils.smootherstep(k, 0, 1);
  const rapida = (k: number): number => 1 - (1 - k) ** 3;
  const aplicar = (p: Plano, t: number): void => {
    const de = p.de.clone();
    const para = p.para.clone();
    if (tremor.falta > 0) {
      const f = tremor.forca * Math.min(1, tremor.falta / 0.25);
      de.x += Math.sin(t * 91) * f;
      de.y += Math.sin(t * 77 + 1) * f;
      para.x += Math.sin(t * 83 + 2) * f * 0.6;
    }
    g.setCameraOmbro(de, para, p.fov, p.rolar);
  };
  const pararDeSeguir = (): void => {
    if (!correndoNaIso) return;
    correndoNaIso = null;
    g.focusCamera(null);
  };
  /** o corte seco */
  const cortar = (p: Plano, nome: string): void => {
    pararDeSeguir();
    movendo?.pronto();
    movendo = null;
    atual = copiaDe(p);
    estado.plano = nome;
  };
  /** o travelling: do plano de agora até `p`, em `dur` segundos */
  const mover = (p: Plano, dur: number, nome: string, curva = suave): Promise<void> => {
    const de = atual ? copiaDe(atual) : copiaDe(p);
    pararDeSeguir();
    movendo?.pronto();
    estado.plano = nome;
    return new Promise((pronto) => { movendo = { de, para: copiaDe(p), t: 0, dur, curva, pronto }; });
  };
  /** o crash zoom: um "vuuush" e a câmera voando no rosto */
  const zoomRelampago = async (p: Plano, nome: string): Promise<void> => {
    g.som('lancar');
    await mover(p, 0.2, nome, rapida);
  };
  const tremer = (forca: number, dur: number): void => { tremor.forca = forca; tremor.falta = dur; };
  /**
   * A CORRIDA PELA ESCADA vai na câmera do jogo (a isométrica, seguindo o Noel), e não numa de cena: uma câmera de
   * cena correndo do lado dele atravessaria a laje do mezanino no meio da subida. O andar na tela troca sozinho na
   * metade da rampa, como na viagem da dupla.
   */
  let correndoNaIso: Bicho | null = null;
  const seguirNaIso = (b: Bicho, nome: string): void => {
    movendo?.pronto();
    movendo = null;
    atual = null;
    g.setCameraOmbro(null);
    g.focusCamera(b.group);
    g.setZoom(8.5);
    correndoNaIso = b;
    estado.plano = nome;
  };
  let relogio = 0;
  w.onUpdate((dt) => {
    const d = dt * estado.vezes;
    relogio += d;
    for (let i = esperas.length - 1; i >= 0; i--) {
      esperas[i].falta -= d;
      if (esperas[i].falta <= 0) {
        const { pronto } = esperas[i];
        esperas.splice(i, 1);
        pronto();
      }
    }
    noel.update(d);
    valentina.update(d);
    poseT += d;
    if (noel.cena) noel.cena.t = poseT;
    if (giro) {
      giro.t += d;
      const k = Math.min(1, giro.t / 0.55);
      noel.group.rotation.y = giro.de + THREE.MathUtils.smootherstep(k, 0, 1) * Math.PI * 4;
      if (k >= 1) giro = null;
    }
    // a altura de cada um: na rampa da escada, no mezanino ou no chão; e só aparece quem está no andar da tela
    for (const e of elenco) {
      const { x, z } = e.b.group.position;
      const rampa = naRampa(x, z);
      if (!e.emCima || rampa) e.b.group.position.y = rampa ? alturaNaRampa(x) : 0;
      if (e.emCima && !rampa) e.b.group.position.y = ALTO;
      e.b.group.visible = e.aqui && (naTela === 2 || rampa || (naTela === 1) === e.emCima);
    }
    // a câmera
    if (correndoNaIso && naRampa(correndoNaIso.x, correndoNaIso.z)) mostrar(correndoNaIso.x < BASE - ESC.corrida * 0.55 ? 1 : 0);
    tremor.falta = Math.max(0, tremor.falta - d);
    if (movendo) {
      movendo.t += d;
      const k = movendo.curva(Math.min(1, movendo.t / movendo.dur));
      atual = {
        de: movendo.de.de.clone().lerp(movendo.para.de, k),
        para: movendo.de.para.clone().lerp(movendo.para.para, k),
        fov: THREE.MathUtils.lerp(movendo.de.fov, movendo.para.fov, k),
        rolar: THREE.MathUtils.lerp(movendo.de.rolar, movendo.para.rolar, k),
      };
      if (movendo.t >= movendo.dur) {
        const { pronto } = movendo;
        movendo = null;
        pronto();
      }
    }
    if (atual) aplicar(atual, relogio);
    estado.andar = naTela;
  });

  // ------------------------------------------------- o Noel: pose, rodopio e trocar de roupa
  let poseT = 0;
  let giro: { t: number; de: number } | null = null;
  const pose = (nome: PoseDeCenaDoNoel | null): void => {
    poseT = 0;
    noel.cena = nome ? { nome, t: 0 } : null;
  };
  const virarPara = (b: Bicho, x: number, z: number): void => {
    b.group.rotation.y = Math.atan2(x - b.x, z - b.z);
  };
  /** vira NA HORA e continua olhando (o `encarar` sozinho gira devagar, e o corte chega antes) */
  const olharPara = (b: Bicho, alvo: Bicho | { x: number; z: number }): void => {
    virarPara(b, alvo.x, alvo.z);
    b.encarar(alvo.x, alvo.z);
  };

  /** o rosto (no mundo) de um bicho, pelo nome da cabeça */
  const rosto = (b: Bicho, nome: string): THREE.Vector3 => {
    const c = b.group.getObjectByName(nome);
    const v = new THREE.Vector3();
    if (c) c.getWorldPosition(v);
    else v.copy(b.group.position).setY(b.group.position.y + 0.8);
    return v;
  };
  const CABECA = new Map<Bicho, string>([[noel, 'cabeca-do-noel'], [estella, 'cabeca-da-estella'], [valentina, 'cabeca-da-valentina']]);
  /**
   * O close no rosto: `lado` gira a câmera em volta dele, a partir de onde ele olha — ou de para onde ele olha
   * (`para`, o rosto de quem ele está ouvindo), que é o certo quando ele acabou de virar.
   */
  const closeUp = (b: Bicho, dist = 1.05, lado = 0.45, fov = 30, rolar = 0, sobe = 0.05, para?: { x: number; z: number }): Plano => {
    const r = rosto(b, CABECA.get(b)!);
    const a = (para ? Math.atan2(para.x - r.x, para.z - r.z) : b.group.rotation.y) + lado;
    return plano(r.x + Math.sin(a) * dist, r.y + sobe, r.z + Math.cos(a) * dist, r.x, r.y - 0.02, r.z, fov, rolar);
  };
  /** os dois no quadro, de perfil: a câmera do lado da linha entre eles que fica para a câmera do jogo (+X/+Z) */
  const doisNoQuadro = (a: Bicho, b: Bicho, dist = 2.3, fov = 36): Plano => {
    const ra = rosto(a, CABECA.get(a)!);
    const rb = rosto(b, CABECA.get(b)!);
    const meio = ra.clone().add(rb).multiplyScalar(0.5);
    const lado = new THREE.Vector3(-(rb.z - ra.z), 0, rb.x - ra.x).normalize();
    if (lado.x + lado.z < 0) lado.negate();
    return plano(meio.x + lado.x * dist, meio.y + 0.35, meio.z + lado.z * dist, meio.x, meio.y - 0.15, meio.z, fov);
  };

  // ------------------------------------------------- os planos fixos da sessão (o mezanino)
  const A = ALTO;
  const P = PALCO;
  const FOTO = {
    frente: plano(P.x - 0.5, A + 1.0, P.z + 3.0, P.x, A + 0.5, P.z - 0.25, 30),
    baixo: plano(P.x - 0.3, A + 0.16, P.z + 1.85, P.x, A + 0.72, P.z, 44, 0.12),
    alto: plano(P.x - 0.25, A + 2.4, P.z + 1.55, P.x, A + 0.35, P.z, 34),
    lado: plano(P.x + 1.85, A + 0.85, P.z + 1.6, P.x, A + 0.5, P.z, 32, -0.1),
    holandes: plano(P.x + 0.7, A + 0.7, P.z + 2.2, P.x, A + 0.55, P.z, 34, 0.32),
    // por cima do ombro dele, para dentro do espelho: o Noel tem que estar de frente para o vidro
    espelho: plano(P.x + 0.42, A + 0.92, P.z + 1.3, ESP.x - 0.12, A + 0.55, ESP.z, 34),
    // de cima, como o anjinho no alto da árvore vê
    anjinho: plano(P.x + 0.02, A + 3.1, P.z + 0.06, P.x, A, P.z, 40),
    // o mezanino inteiro: o espelho, o tapetinho e quem fotografa
    geral: plano(P.x + 3.6, A + 2.6, P.z + 5.4, P.x + 0.5, A + 0.6, P.z + 0.9, 44),
  };
  const deFrente = (): void => virarPara(noel, FOTO.frente.de.x, FOTO.frente.de.z);
  const deFrenteParaOEspelho = (): void => virarPara(noel, ESP.x, ESP.z);

  // ------------------------------------------------- trocar de roupa: o rodopio e o brilho
  let desfazer: (() => void) | null = null;
  const vestir = async (prova: ProvaDoNoel | 'papai-noel' | null): Promise<void> => {
    giro = { t: 0, de: noel.group.rotation.y };
    g.som('trocar');
    await esperar(0.3);
    desfazer?.();
    desfazer = null;
    if (prova) desfazer = vestirPorUmTempo(noel, prova === 'papai-noel' ? (b) => vestirNoelDePapaiNoel(b) : (b) => vestirProvaDoNoel(b, prova));
    estado.prova = prova;
    nuvemDeBrilho(noel.group);
    g.som(prova ? 'sino' : 'estouro');
    await esperar(0.35);
    deFrente();
  };

  /**
   * Os cliques da sessão (a pose já posta). Com `angulos`, CADA CLIQUE É DE UM LUGAR: o corte seco cai junto com o
   * obturador, como numa rajada de fotógrafo que pula em volta do modelo.
   */
  const clicar = async (vezes = 1, intervalo = 0.45, angulos?: ReadonlyArray<[Plano, string]>): Promise<void> => {
    g.visorDeFoto(true);
    // o Renan pediu tempo para VER a roupa: cada ângulo fica na tela antes do clique (a rajada continua mais
    // ligeira que a foto solta, mas nunca menos que ~0,85 s por pose), e a última pose segura depois do flash
    const entre = Math.max(0.85, intervalo * 2.4);
    for (let i = 0; i < vezes; i++) {
      if (angulos) cortar(angulos[i % angulos.length][0], angulos[i % angulos.length][1]);
      await esperar(i === 0 ? 1.2 : entre);
      await g.baterFoto();
      estado.fotos++;
    }
    await esperar(1.3);
  };
  const semVisor = (): void => g.visorDeFoto(false);

  /** o plano de reação: o rosto parado de quem ouviu, e o silêncio antes de falar */
  const reacao = async (b: Bicho, segundos = 0.9, quem: Bicho = noel): Promise<void> => {
    olharPara(b, quem);
    // a Estella é toda lã: de perto demais a câmera nasce dentro dela
    cortar(closeUp(b, b === estella ? 1.65 : 1.1, 0.3, 30, 0, 0.08, { x: quem.x, z: quem.z }), 'reacao');
    await esperar(segundos);
  };

  /** anda por uma fila de pontos */
  const caminho = async (b: Bicho, pontos: ReadonlyArray<{ x: number; z: number }>, vel: number): Promise<void> => {
    for (const p of pontos) await b.irPara(p.x, p.z, vel);
  };

  // ------------------------------------------------- a cena
  const ligadas = pecas.interacoes.map((it) => it.enabled);
  const rodar = async (): Promise<void> => {
    try {
      g.lockPlayer(true);
      g.bloquearTroca(true);
      g.setPlayerVisible(false);
      g.setCompanionVisible(false);
      pecas.interacoes.forEach((it) => { it.enabled = false; });
      pecas.pausarEstella(true);
      mostrar(0);
      // semanas antes do Natal: a Estella de sempre (o caderno pode ter vestido o look de Natal)
      trocarLook(estella, DE_SEMPRE);
      // a Estella arrumando a vitrine, perto do caixa
      estella.group.position.set(2.9, 0, 0.75);
      // um `irPara` no lugar dela cancela o passo da ronda que ela estava dando (senão ela segue andando e virando)
      void estella.irPara(2.9, 0.75);
      olharPara(estella, { x: 5.4, z: 2.0 });

      // 0. A LEMBRANÇA: o filtro, e a câmera chegando devagar na Estella quietinha
      g.telaComEfeitos({ lembranca: { segura: 3.2, some: 3.5 } });
      estado.fase = 'lembranca';
      g.toast('Umas semanas antes do Natal…', '🎞️');
      cortar(plano(6.2, 2.4, 3.4, 2.9, 0.7, 0.75, 44), 'abertura');
      await mover(plano(4.5, 1.35, 2.1, 2.9, 0.75, 0.75, 34), 2.6, 'abertura');

      // 1. ELE ENTRA a mil: a porta bate, a câmera vira para ela e ele vem correndo direto na lente
      estado.fase = 'entrada';
      g.som('porta');
      tremer(0.05, 0.35);
      await zoomRelampago(plano(2.35, 1.05, 1.05, porta.x, 0.55, porta.z, 46), 'porta');
      pose('correndo');
      await noel.irPara(porta.x, porta.z - 0.4, 3.6);
      await noel.irPara(3.45, 1.8, 3.6);
      pose('falando');
      olharPara(noel, estella);
      olharPara(estella, noel);
      g.som('gluglu');
      cortar(doisNoQuadro(noel, estella), 'dois');
      await falar(g, [[N, 'Estella! Estella! Estella! Bom dia! Tudo bem? Tudo bem! Que bom! Eu preciso de uma roupa!', 'rapido']]);
      await reacao(estella);
      await falar(g, [[E, 'Bom dia, Noel. Respira.']]);
      cortar(doisNoQuadro(noel, estella), 'dois');
      await falar(g, [[N, 'Respirei! Duas vezes! Estella, faltam…', 'rapido']]);
      tremer(0.04, 0.5);
      await zoomRelampago(closeUp(noel, 0.62, 0.2, 30, 0.18), 'close-noel');
      await falar(g, [
        [N, 'VINTE E TRÊS dias pro Natal! Vinte e três! E eu não tenho roupa de Natal! Nenhuma!', 'rapido'],
        [N, 'Eu quero SER o Natal! Quero que todo mundo olhe e pense: olha lá o Natal passando! Entendeu? Entendeu?', 'rapido'],
      ]);
      await reacao(estella, 1.1);
      await falar(g, [[E, 'Entendi, cariño. E que roupa você quer?']]);
      cortar(closeUp(noel, 0.9, -0.3, 32), 'close-noel');
      await falar(g, [[N, 'Não sei! Todas! Quero provar todas! Pode? Pode! Pode sim!', 'rapido']]);
      pose('ansioso');
      cortar(doisNoQuadro(noel, estella, 2.6), 'dois');
      await falar(g, [
        [E, 'Ai, ai… sobe lá pro espelho do mezanino, que a luz de lá é a melhor da loja. E fica parado UM minuto lá em cima.'],
        [N, 'O espelho! Lá em cima! Já fui!', 'rapido'],
      ]);

      // 2. A ESCADA: ele sobe a rolante CORRENDO, a câmera atrás dele; ela sobe PARADA, devagarinho, e o plano não acaba
      estado.fase = 'escada';
      pose('correndo');
      g.som('gluglu');
      seguirNaIso(noel, 'corrida');
      await caminho(noel, ATE_A_ESCADA, 4.2);
      await noel.irPara(TOPO, ESC.z, 4.2);
      ficha(noel).emCima = true;
      mostrar(1);
      await caminho(noel, DO_PATAMAR, 4.2);
      await noel.irPara(PALCO.x, PALCO.z, 4.2);
      pose('ansioso');
      // o plano da Estella na escada: ela entra no primeiro degrau e fica PARADA, a escada subindo no seu tempo
      mostrar(2);
      estella.group.position.set(BASE - 0.1, 0, ESC.z);
      estella.group.rotation.y = -Math.PI / 2;
      estella.pararDeEncarar();
      // do patamar de cima, logo acima do corrimão, olhando escada abaixo: a linha passa pelo vão (a laje não tapa) e
      // ela vem subindo DE FRENTE para a lente, crescendo, parada e de cara parada
      cortar(plano(TOPO - 0.6, A + 1.3, ESC.z + 0.25, -0.4, 2.3, ESC.z, 34), 'estella-na-escada');
      g.som('porta');
      const subindo = { t: 0 };
      await new Promise<void>((pronto) => {
        const passo = (): void => {
          if (subindo.t >= 2.8) { pronto(); return; }
          void esperar(1 / 30).then(() => {
            subindo.t += (1 / 30);
            estella.group.position.x = BASE - 0.1 - (subindo.t / 4.2) * (ESC.corrida - 0.1);
            passo();
          });
        };
        passo();
      });
      // corta para cima: ele, de pé no tapetinho, esperando faz um "tempão"
      mostrar(1);
      ficha(estella).emCima = true;
      estella.group.position.set(ENTRE_AS_PREMIUM[0].x, A, ENTRE_AS_PREMIUM[0].z);
      deFrente();
      cortar(FOTO.geral, 'geral');
      await falar(g, [[N, 'Cheguei! Cheguei faz um tempão! Faz uns… três segundos!', 'rapido']]);
      await caminho(estella, ENTRE_AS_PREMIUM.slice(1), 1.6);
      await estella.irPara(FOTOGRAFO.x, FOTOGRAFO.z, 1.6);
      olharPara(estella, PALCO);
      cortar(doisNoQuadro(noel, estella, 3.2, 40), 'dois');
      await falar(g, [
        [E, 'Noel, a escada anda sozinha, sabia? É só ficar parado em cima.'],
        [N, 'Parado?! Ela é muito devagar! Ela devia ter pressa! É quase Natal!', 'rapido'],
      ]);
      // ele se vê no espelho pela primeira vez: por cima do ombro, para dentro do vidro
      deFrenteParaOEspelho();
      pose('falando');
      await mover(FOTO.espelho, 1.1, 'espelho');
      await falar(g, [
        [N, 'Oi! Oi, Noel! Tudo bem? Ele tá me imitando! Estella, ele tá me imitando!', 'rapido'],
        [E, 'É o espelho, Noel.'],
      ]);

      // 3. A RENA
      estado.fase = 'rena';
      cortar(FOTO.frente, 'frente');
      await vestir('rena');
      pose('ansioso');
      await zoomRelampago(closeUp(noel, 0.55, 0, 28), 'close-noel');
      await falar(g, [[N, 'Uma rena! Eu sou uma rena! Olha o nariz! Pisca! E no espelho pisca DE NOVO! Dois narizes!', 'rapido']]);
      cortar(FOTO.geral, 'geral');
      await falar(g, [[E, 'Fica quietinho aí, que eu vou tirar umas fotos pra você ver como ficou.']]);
      pose('pose-galope');
      await clicar(2, 0.45, [[FOTO.frente, 'foto-frente']]);
      semVisor();
      await reacao(estella, 0.7);
      await falar(g, [[E, 'Noel… a rena puxa o trenó. Ela não é a estrela do Natal.']]);
      pose('falando');
      tremer(0.05, 0.6);
      await zoomRelampago(closeUp(noel, 0.6, 0.1, 30, 0.28), 'close-noel');
      await falar(g, [[N, 'Não é a estrela?! Então não serve! Próxima! Próxima!', 'rapido']]);

      // 4. O ELFO: a primeira rajada, cada clique de um lado
      estado.fase = 'elfo';
      cortar(FOTO.frente, 'frente');
      await vestir('elfo');
      pose('pose-pulo');
      await clicar(3, 0.32, [[FOTO.frente, 'foto-frente'], [FOTO.alto, 'foto-alto'], [FOTO.lado, 'foto-lado']]);
      semVisor();
      pose('ansioso');
      cortar(closeUp(noel, 0.9, 0.35, 32), 'close-noel');
      await falar(g, [
        [N, 'Um elfo! Eu ajudo o Papai Noel! Eu embrulho, eu carrego, eu… espera. Eu AJUDO?', 'rapido'],
        [N, 'Eu não quero ajudar o Natal, eu quero SER o Natal!', 'rapido'],
      ]);
      await reacao(estella, 0.8);
      await falar(g, [[E, 'Próxima, então.']]);

      // 5. A VALENTINA ouviu o obturador: ela sobe pela escada rolante JÁ POSANDO, vista de baixo do patamar
      estado.fase = 'valentina';
      mostrar(2);
      const vp = ficha(valentina);
      vp.aqui = true;
      valentina.group.position.set(TOPO + 2.4, alturaNaRampa(TOPO + 2.4), ESC.z);
      valentina.group.rotation.y = -Math.PI / 2;
      cortar(plano(TOPO - 1.0, A + 2.0, ESC.z + 1.35, TOPO + 1.6, A + 0.55, ESC.z, 50), 'valentina-na-escada');
      valentina.posar(3);
      const chegando = valentina.irPara(TOPO, ESC.z, 1.1);
      await esperar(0.6);
      await falar(g, [[V, 'Alguém disse… SESSÃO DE FOTOS?']]);
      await chegando;
      await caminho(valentina, DO_PATAMAR.slice(0, 2), 1.5);
      mostrar(1);
      await reacao(estella, 0.6, valentina);
      await falar(g, [[E, 'Valentina! Ninguém disse nada.']]);
      // ela atravessa o mezanino enquanto fala (a Estella não sai do quadro do fotógrafo antes de ela chegar)
      cortar(FOTO.geral, 'geral');
      valentina.group.position.set(1.4, A, -1.2);
      const atravessando = valentina.irPara(FOTOGRAFO.x - 0.6, FOTOGRAFO.z - 0.1, 1.5);
      await falar(g, [[V, 'Eu ouvi um obturador do outro lado do parque, querida. Tenho ouvido pra isso.']]);
      await atravessando;
      olharPara(valentina, PALCO);
      valentina.encantar(1.6);
      cortar(closeUp(valentina, 1.0, 0.3, 30), 'close-valentina');
      await falar(g, [[V, 'Me dá essa câmera. Isso aqui precisa de DIREÇÃO.']]);
      // a Estella dá a câmera e vai assistir do outro lado; a Valentina assume o lugar
      await estella.irPara(ESTELLA_ASSISTINDO.x, ESTELLA_ASSISTINDO.z, 1.6);
      olharPara(estella, PALCO);
      await valentina.irPara(FOTOGRAFO.x, FOTOGRAFO.z, 1.2);
      olharPara(valentina, PALCO);

      // 6. O PRESENTE, com direção de arte
      estado.fase = 'presente';
      cortar(FOTO.frente, 'frente');
      await vestir('presente');
      pose('ansioso');
      await falar(g, [[N, 'Um presente! Todo mundo AMA presente! Eu sou o melhor presente!', 'rapido']]);
      cortar(closeUp(valentina, 1.1, 0.4, 32), 'close-valentina');
      await falar(g, [[V, 'Hmm. Fofo. Mas cadê o modelo? Queixo pra cima, querido. Olha por cima do ombro, como quem esqueceu alguma coisa.']]);
      valentina.posar(2.4);
      pose('pose-ombro');
      await clicar(2, 0.45, [[FOTO.frente, 'foto-frente'], [FOTO.lado, 'foto-lado']]);
      semVisor();
      pose('falando');
      // o pânico: a câmera torta, tremendo, voando no rosto
      tremer(0.06, 0.9);
      await zoomRelampago(closeUp(noel, 0.6, -0.25, 30, -0.35), 'holandes');
      await falar(g, [[N, 'Esqueci o quê? Esqueci alguma coisa? Esqueci o liquidificador ligado?!', 'rapido']]);
      cortar(closeUp(valentina, 1.0, 0.3, 30), 'close-valentina');
      await falar(g, [[V, 'É POSE, Noel. A gente FINGE que esqueceu. Agora de baixo: ângulo de capa de revista!']]);
      pose('pose-capa');
      await clicar(2, 0.4, [[FOTO.baixo, 'foto-baixo'], [FOTO.holandes, 'foto-holandes']]);
      semVisor();
      cortar(FOTO.geral, 'geral');
      await falar(g, [[V, 'Mas embrulhado demais. Ninguém vê o leque. Próxima!']]);

      // 7. A ÁRVORE: a revelação de baixo para cima, até a estrela
      estado.fase = 'arvore';
      cortar(FOTO.frente, 'frente');
      await vestir('arvore');
      pose('pose-duro');
      cortar(plano(P.x - 0.15, A + 0.12, P.z + 1.3, P.x, A + 0.1, P.z, 34), 'revelacao');
      await mover(plano(P.x - 0.15, A + 1.05, P.z + 1.3, P.x, A + 0.9, P.z, 34), 1.6, 'revelacao');
      await falar(g, [
        [N, 'Uma árvore! Eu sou o centro da sala! Eu sou… eu não consigo mexer as asas. Estella, eu não consigo mexer as asas!', 'rapido'],
      ]);
      cortar(closeUp(valentina, 1.0, 0.3, 30), 'close-valentina');
      await falar(g, [[V, 'Perfeito! Fica assim! Árvore não mexe!']]);
      await clicar(2, 0.45, [[FOTO.frente, 'foto-frente']]);
      semVisor();
      await falar(g, [[V, 'Agora de cima! Uma árvore vista pelo anjinho.']]);
      await clicar(1, 0.45, [[FOTO.anjinho, 'foto-anjinho']]);
      pose('pose-pensador');
      cortar(closeUp(valentina, 1.0, 0.3, 30), 'close-valentina');
      await falar(g, [[V, 'E pensativo. Uma árvore que pensa na vida.']]);
      await clicar(1, 0.45, [[FOTO.lado, 'foto-lado']]);
      semVisor();
      pose('pose-duro');
      cortar(closeUp(noel, 0.8, 0.2, 30), 'close-noel');
      await falar(g, [[N, 'Valentina… a estrela tá esquentando a minha cabeça.', 'rapido']]);
      cortar(FOTO.geral, 'geral');
      await falar(g, [[V, 'Querido, você ficou lindo. Mas aí você é o ENFEITE. Não o Natal.']]);

      // 8. A IDEIA: de roupa nenhuma, ele se olha no espelho, murcho
      estado.fase = 'ideia';
      await vestir(null);
      pose(null);
      deFrenteParaOEspelho();
      await mover(FOTO.espelho, 1.4, 'espelho');
      await falar(g, [[N, 'Mas eu quero ser o Natal… o Natal inteiro… quem é o Natal inteiro?', 'rapido']]);
      cortar(doisNoQuadro(estella, valentina, 3.0, 40), 'dois');
      await falar(g, [
        [E, 'Quem chega de trenó, de roupa vermelha, e todo mundo espera o ano inteiro…'],
        [V, '…de barba branca, de gorro, com o saco cheio de presente…'],
      ]);
      // A IDEIA: a câmera voando nele, tremendo
      deFrente();
      pose('pose-pulo');
      g.som('gluglu');
      tremer(0.07, 1.0);
      await zoomRelampago(closeUp(noel, 0.62, 0, 30, 0.2), 'close-noel');
      await falar(g, [[N, 'O PAPAI NOEL! Eu quero ser o Papai Noel! Eu já tenho até o nome! NOEL! Tá escrito!', 'rapido']]);
      cortar(FOTO.geral, 'geral');
      await falar(g, [[E, 'Me dá três dias.']]);
      await zoomRelampago(closeUp(noel, 0.7, -0.2, 30, -0.22), 'holandes');
      await falar(g, [[N, 'Três dias?! É muito! Faltam vinte e três pro Natal!', 'rapido']]);
      await reacao(estella, 0.9);
      await falar(g, [[E, 'Vinte e três menos três dá vinte, Noel. Sobra.']]);

      // 9. TRÊS DIAS DEPOIS: a roupa de Papai Noel, revelada das botas até o gorro
      estado.fase = 'tres-dias';
      await g.escurecerTela(true);
      pose(null);
      noel.group.position.set(PALCO.x, A, PALCO.z);
      void noel.irPara(PALCO.x, PALCO.z);
      desfazer = vestirPorUmTempo(noel, (b) => vestirNoelDePapaiNoel(b));
      estado.prova = 'papai-noel';
      deFrente();
      pose('ansioso');
      g.toast('Três dias depois…', '🧵');
      cortar(plano(P.x - 0.1, A + 0.12, P.z + 1.25, P.x, A + 0.08, P.z, 34), 'revelacao');
      await g.escurecerTela(false);
      nuvemDeBrilho(noel.group);
      g.som('arcoIris');
      await mover(plano(P.x - 0.1, A + 0.85, P.z + 1.0, P.x, A + 0.72, P.z, 32), 2.0, 'revelacao');
      await falar(g, [[N, 'Ho, ho, ho! Ho, ho, ho! Tá bom assim? Ho, ho, ho!', 'rapido']]);
      cortar(closeUp(valentina, 1.0, 0.3, 30), 'close-valentina');
      await falar(g, [[V, 'Silêncio no estúdio. Leque aberto, querido. TODO aberto.']]);
      estado.fase = 'sessao-final';
      pose('pose-leque');
      await clicar(2, 0.45, [[FOTO.frente, 'foto-frente'], [FOTO.lado, 'foto-lado']]);
      semVisor();
      valentina.posar(2);
      cortar(closeUp(valentina, 1.0, 0.3, 30), 'close-valentina');
      await falar(g, [[V, 'Agora o tchã-ram! Asas pro céu! Eu vou deitar no chão pra esta!']]);
      pose('pose-estrela');
      await clicar(2, 0.35, [[FOTO.baixo, 'foto-baixo'], [FOTO.holandes, 'foto-holandes']]);
      semVisor();
      cortar(closeUp(valentina, 1.0, 0.3, 30), 'close-valentina');
      await falar(g, [[V, 'E o pulinho de alegria! Não para de pular!']]);
      pose('pose-pulo');
      await clicar(5, 0.26, [[FOTO.frente, 'foto-frente'], [FOTO.alto, 'foto-alto'], [FOTO.baixo, 'foto-baixo'], [FOTO.lado, 'foto-lado'], [FOTO.holandes, 'foto-holandes']]);
      semVisor();
      pose('pose-leque');
      deFrenteParaOEspelho();
      await falar(g, [[V, 'E a última no espelho. Ninguém resiste a uma foto no espelho.']]);
      await clicar(1, 0.45, [[FOTO.espelho, 'foto-espelho']]);
      semVisor();
      deFrente();
      pose('falando');
      valentina.encantar(2);
      cortar(doisNoQuadro(estella, valentina, 3.0, 40), 'dois');
      await falar(g, [
        [V, 'Querido… isso é capa de revista. Isso é CALENDÁRIO.'],
        [E, 'Ficou perfeito, Noel. Feliz Natal adiantado.'],
      ]);
      cortar(closeUp(noel, 0.9, 0.3, 32), 'close-noel');
      await falar(g, [[N, 'Vinte dias! Faltam vinte dias! Ho, ho, ho! Vou mostrar pra todo mundo!', 'rapido']]);

      // 10. A SAÍDA: ele desce pela escada rolante QUE SOBE, correndo sem sair do lugar
      estado.fase = 'saida';
      pose('correndo');
      g.som('gluglu');
      await caminho(noel, [...DO_PATAMAR].reverse().slice(0, 4), 4.4);
      await noel.irPara(TOPO - 0.1, ESC.z, 4.4);
      mostrar(2);
      // do mezanino, por cima do guarda-corpo de vidro: de lado e do alto, a escada subindo e ele correndo parado
      cortar(plano(-1.5, A + 1.25, -2.3, TOPO + 0.5, A + 0.1, ESC.z, 50), 'escada-ao-contrario');
      ficha(noel).emCima = false;
      // a escada sobe tão rápido quanto ele desce: as patas num borrão e ele quase parado
      await noel.irPara(TOPO + 1.0, ESC.z, 0.45);
      await falar(g, [
        [E, 'Noel! Essa é a que SOBE!'],
        [N, 'Eu sei! Eu tô com pressa! Ela que desça mais rápido!', 'rapido'],
      ]);
      seguirNaIso(noel, 'corrida');
      await noel.irPara(BASE + 0.45, ESC.z, 3.2);
      mostrar(0);
      await caminho(noel, [...ATE_A_ESCADA].reverse(), 4.4);
      await noel.irPara(porta.x, porta.z - 0.2, 4.4);
      g.som('porta');
      await noel.irPara(porta.x, porta.z + 1.8, 4.4);

      // 11. DE VOLTA À CALÇADA
      estado.fase = 'fim';
      await g.escurecerTela(true);
      g.visorDeFoto(false);
      g.telaComEfeitos(null);
      atual = null;
      g.setCameraOmbro(null);
      g.focusCamera(null);
      g.setPlayerVisible(true);
      g.setCompanionVisible(true);
      voltaDaHistoria = true;
      g.goTo('villa-lobos', 'da-lojinha');
    } catch (erro) {
      // algo deu errado no meio: devolve a loja de sempre
      atual = null;
      g.visorDeFoto(false);
      g.setCameraOmbro(null);
      g.focusCamera(null);
      mostrar(0);
      terreo.attach(estella.group);
      aprumar(estella.group);
      estella.group.position.y = 0;
      g.setPlayerVisible(true);
      g.setCompanionVisible(true);
      g.lockPlayer(false);
      g.bloquearTroca(false);
      pecas.interacoes.forEach((it, i) => { it.enabled = ligadas[i]; });
      pecas.pausarEstella(false);
      throw erro;
    }
  };
  // começa no primeiro quadro (o `build` ainda não acabou: o filtro morreria na troca)
  let comecou = false;
  w.onUpdate(() => {
    if (comecou) return;
    comecou = true;
    void rodar();
  });
}
