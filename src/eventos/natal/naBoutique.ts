import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { Noel, type PoseDeCenaDoNoel } from '../../entities/bichos/Noel';
import { Valentina } from '../../entities/bichos/Valentina';
import { ARI, RENAN } from '../../characters/cast';
import { diaDeNatalNoParque, jaNevou } from '../Natal';
import { DE_SEMPRE, lookAtual, nuvemDeBrilho, trocarLook, vestirPorUmTempo } from '../figurinos';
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
export const HISTORIA_DO_NOEL = 'natal:2026:historia-do-noel';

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
      note: 'No dia de Natal a Estella contou como o Noel foi pedir a roupa: entrou falando a mil, provou rena, elfo, presente e até árvore de Natal, a Valentina apareceu para dirigir a sessão de fotos, e no fim ele quis ser o Natal inteiro — o Papai Noel.',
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

/** o lugar da sessão de fotos (o "palco" na frente da porta) e de quem fotografa */
const PALCO = { x: 2.3, z: 2.55 };
/**
 * QUEM FOTOGRAFA FICA FORA DO EIXO da câmera da foto (a 1,3 m da linha): a lente da cena é a "câmera de estúdio",
 * recuada, por cima da mureta da frente — com ela na mão de quem fotografa, o corpo de quem fotografa tapava a foto.
 */
const FOTOGRAFO = { x: 4.55, z: 2.85 };
/** a câmera da foto: recuada na diagonal da isométrica, a lente fechada (25°) no Noel inteiro */
const CAMERA_DA_FOTO = new THREE.Vector3(4.6, 1.45, 4.7);
const ALVO_DA_FOTO = new THREE.Vector3(PALCO.x, 0.5, PALCO.z);

function montarOFlashback(w: WorldBuilder, pecas: PecasDaBoutique): void {
  const g = w.game;
  const { terreo, estella, planta } = pecas;
  const porta = planta.porta;

  // ------------------------------------------------- o elenco do passado
  const parado = (x: number, z: number) => ({ minX: x, maxX: x, minZ: z, maxZ: z });
  const noel = new Noel(parado(porta.x, porta.z + 1.6));
  noel.group.position.set(porta.x, 0, porta.z + 1.6);
  noel.group.userData.fantasiado = true;
  noel.entrarEmServico();
  noel.aoSoar = () => g.som('gluglu');
  terreo.add(noel.group);
  const valentina = new Valentina(parado(porta.x, porta.z + 2.2));
  valentina.group.position.set(porta.x, 0, porta.z + 2.2);
  valentina.group.userData.fantasiado = true;
  valentina.group.visible = false;
  valentina.entrarEmServico();
  terreo.add(valentina.group);

  /** o relógio da cena (o do jogo, que o teste acelera por `vezes`) */
  const estado = {
    vezes: 1,
    fase: 'inicio',
    noel, valentina, estella,
    prova: null as ProvaDoNoel | 'papai-noel' | null,
    fotos: 0,
  };
  w.root.userData.flashbackDoNoel = estado;
  const esperas: Array<{ falta: number; pronto: () => void }> = [];
  const esperar = (s: number): Promise<void> => new Promise((pronto) => esperas.push({ falta: s, pronto }));
  let poseT = 0;
  let giro: { t: number; de: number } | null = null;
  w.onUpdate((dt) => {
    const d = dt * estado.vezes;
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
    // o rodopio da troca de roupa
    if (giro) {
      giro.t += d;
      const k = Math.min(1, giro.t / 0.55);
      noel.group.rotation.y = giro.de + THREE.MathUtils.smootherstep(k, 0, 1) * Math.PI * 4;
      if (k >= 1) giro = null;
    }
  });

  const pose = (nome: PoseDeCenaDoNoel | null): void => {
    poseT = 0;
    noel.cena = nome ? { nome, t: 0 } : null;
  };
  const virarNoelPara = (x: number, z: number): void => {
    noel.group.rotation.y = Math.atan2(x - noel.x, z - noel.z);
  };
  const deFrente = (): void => virarNoelPara(CAMERA_DA_FOTO.x, CAMERA_DA_FOTO.z);

  // ------------------------------------------------- as câmeras
  const foco = new THREE.Object3D();
  terreo.add(foco);
  const olhar = (x: number, y: number, z: number, zoom: number): void => {
    g.setCameraOmbro(null);
    foco.position.set(x, y, z);
    g.focusCamera(foco);
    g.setZoom(zoom);
  };
  const daCamera = (): void => g.setCameraOmbro(CAMERA_DA_FOTO.clone(), ALVO_DA_FOTO.clone(), 25);

  // ------------------------------------------------- trocar de roupa: o rodopio e o brilho
  let desfazer: (() => void) | null = null;
  const vestir = async (prova: ProvaDoNoel | 'papai-noel'): Promise<void> => {
    giro = { t: 0, de: noel.group.rotation.y };
    g.som('trocar');
    await esperar(0.3);
    desfazer?.();
    desfazer = vestirPorUmTempo(noel, prova === 'papai-noel' ? (b) => vestirNoelDePapaiNoel(b) : (b) => vestirProvaDoNoel(b, prova));
    estado.prova = prova;
    nuvemDeBrilho(noel.group);
    g.som('sino');
    await esperar(0.35);
    deFrente();
  };

  /** um clique da sessão (a pose já posta): espera ela assentar, o obturador, o clarão e a polaroide */
  const clicar = async (vezes = 1, intervalo = 0.45): Promise<void> => {
    for (let i = 0; i < vezes; i++) {
      await esperar(i === 0 ? 0.5 : intervalo);
      await g.baterFoto();
      estado.fotos++;
    }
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
      // semanas antes do Natal: a Estella de sempre (o caderno pode ter vestido o look de Natal)
      trocarLook(estella, DE_SEMPRE);
      // a Estella arrumando a vitrine, perto do caixa
      estella.group.position.set(2.9, 0, 0.75);
      void estella.irPara(2.9, 0.75);
      estella.encarar(5.4, 2.0);
      olhar(3.1, 0.9, 2.4, 7.4);
      // O FLASHBACK: o filtro de lembrança, inteiro por um tempo e desbotando sozinho
      g.telaComEfeitos({ lembranca: { segura: 3.2, some: 3.5 } });
      estado.fase = 'lembranca';
      g.toast('Umas semanas antes do Natal…', '🎞️');
      await esperar(1.6);

      // 1. ELE ENTRA a mil
      estado.fase = 'entrada';
      g.som('porta');
      pose('falando');
      await noel.irPara(porta.x, porta.z - 0.4, 3.2);
      await noel.irPara(3.15, 1.75, 3.2);
      virarNoelPara(estella.x, estella.z);
      estella.encarar(noel.x, noel.z);
      g.som('gluglu');
      await falar(g, [
        [N, 'Estella! Estella! Estella! Bom dia! Tudo bem? Tudo bem! Que bom! Eu preciso de uma roupa!', 'rapido'],
        [E, 'Bom dia, Noel. Respira.'],
        [N, 'Respirei! Duas vezes! Estella, faltam VINTE E TRÊS dias pro Natal! Vinte e três! E eu não tenho roupa de Natal! Nenhuma!', 'rapido'],
        [N, 'Eu quero SER o Natal! Quero que todo mundo olhe e pense: olha lá o Natal passando! Entendeu? Entendeu?', 'rapido'],
        [E, 'Entendi, cariño. E que roupa você quer?'],
        [N, 'Não sei! Todas! Quero provar todas! Pode? Pode! Pode sim!', 'rapido'],
      ]);
      pose('ansioso');
      await falar(g, [
        [E, 'Ai, ai… vai pro meio da loja. E fica parado UM minuto.'],
        [N, 'Parado! Parado. Já tô parado. Tô parado faz um tempão.', 'rapido'],
      ]);
      await noel.irPara(PALCO.x, PALCO.z, 2.6);
      deFrente();
      void estella.irPara(FOTOGRAFO.x, FOTOGRAFO.z, 1.2);

      // 2. A RENA
      estado.fase = 'rena';
      olhar(2.7, 0.8, 3.0, 6.2);
      await vestir('rena');
      pose('ansioso');
      await esperar(0.4);
      estella.encarar(PALCO.x, PALCO.z);
      await falar(g, [
        [N, 'Uma rena! Eu sou uma rena! Olha o nariz! Pisca! Ele pisca!', 'rapido'],
        [E, 'Espera, deixa eu tirar uma foto pra você ver de longe.'],
      ]);
      daCamera();
      g.visorDeFoto(true);
      pose('pose-galope');
      await clicar(2);
      await falar(g, [
        [E, 'Noel… a rena puxa o trenó. Ela não é a estrela do Natal.'],
        [N, 'Não é a estrela?! Então não serve! Próxima! Próxima!', 'rapido'],
      ]);

      // 3. O ELFO
      estado.fase = 'elfo';
      g.visorDeFoto(false);
      olhar(2.7, 0.8, 3.0, 6.2);
      await vestir('elfo');
      daCamera();
      g.visorDeFoto(true);
      pose('pose-pulo');
      await clicar(3, 0.3);
      pose('ansioso');
      await falar(g, [
        [N, 'Um elfo! Eu ajudo o Papai Noel! Eu embrulho, eu carrego, eu… espera. Eu AJUDO?', 'rapido'],
        [N, 'Eu não quero ajudar o Natal, eu quero SER o Natal!', 'rapido'],
        [E, 'Próxima, então.'],
      ]);

      // 4. A VALENTINA ouviu o obturador
      estado.fase = 'valentina';
      g.visorDeFoto(false);
      olhar(3.2, 0.9, 3.4, 6.8);
      valentina.group.visible = true;
      g.som('porta');
      await valentina.irPara(porta.x, porta.z - 0.3, 1.4);
      valentina.encarar(PALCO.x, PALCO.z);
      valentina.encantar(1.6);
      await falar(g, [
        [V, 'Alguém disse… SESSÃO DE FOTOS?'],
        [E, 'Valentina! Ninguém disse nada.'],
        [V, 'Eu ouvi um obturador do outro lado do parque, querida. Tenho ouvido pra isso.'],
        [V, 'Me dá essa câmera. Isso aqui precisa de DIREÇÃO.'],
      ]);
      // a Estella dá a câmera e sai do lugar; a Valentina assume
      await estella.irPara(1.75, 3.95, 1.4);
      estella.encarar(PALCO.x, PALCO.z);
      await valentina.irPara(FOTOGRAFO.x, FOTOGRAFO.z, 1.2);
      valentina.encarar(PALCO.x, PALCO.z);

      // 5. O PRESENTE, com direção de arte
      estado.fase = 'presente';
      await vestir('presente');
      pose('ansioso');
      await falar(g, [
        [N, 'Um presente! Todo mundo AMA presente! Eu sou o melhor presente!', 'rapido'],
        [V, 'Hmm. Fofo. Mas cadê o modelo? Queixo pra cima, querido. Olha por cima do ombro, como quem esqueceu alguma coisa.'],
      ]);
      valentina.posar(2.4);
      daCamera();
      g.visorDeFoto(true);
      pose('pose-ombro');
      await clicar(2);
      pose('falando');
      await falar(g, [
        [N, 'Esqueci o quê? Esqueci alguma coisa? Esqueci o liquidificador ligado?!', 'rapido'],
        [V, 'É POSE, Noel. A gente FINGE que esqueceu.'],
      ]);
      pose('pose-capa');
      await falar(g, [[V, 'Isso! A asa na cintura! Agora o olhar de capa de revista!']]);
      await clicar(2, 0.35);
      await falar(g, [[V, 'Mas embrulhado demais. Ninguém vê o leque. Próxima!']]);

      // 6. A ÁRVORE
      estado.fase = 'arvore';
      g.visorDeFoto(false);
      olhar(2.7, 0.8, 3.0, 6.2);
      await vestir('arvore');
      pose('pose-duro');
      await falar(g, [
        [N, 'Uma árvore! Eu sou o centro da sala! Eu sou… eu não consigo mexer as asas. Estella, eu não consigo mexer as asas!', 'rapido'],
        [V, 'Perfeito! Fica assim! Árvore não mexe!'],
      ]);
      daCamera();
      g.visorDeFoto(true);
      await clicar(2);
      pose('pose-pensador');
      await falar(g, [[V, 'Agora pensativo. Uma árvore que pensa na vida.']]);
      await clicar(1);
      pose('pose-duro');
      await falar(g, [
        [N, 'Valentina… a estrela tá esquentando a minha cabeça.', 'rapido'],
        [V, 'Querido, você ficou lindo. Mas aí você é o ENFEITE. Não o Natal.'],
      ]);

      // 7. A IDEIA
      estado.fase = 'ideia';
      g.visorDeFoto(false);
      olhar(2.6, 0.9, 3.2, 6.8);
      // tira a árvore: o rodopio e o Noel de sempre (o avental do bar de sucos)
      giro = { t: 0, de: noel.group.rotation.y };
      g.som('trocar');
      await esperar(0.3);
      desfazer?.();
      desfazer = null;
      estado.prova = null;
      nuvemDeBrilho(noel.group);
      pose(null);
      await esperar(0.35);
      deFrente();
      await falar(g, [
        [N, 'Mas eu quero ser o Natal… o Natal inteiro… quem é o Natal inteiro?', 'rapido'],
        [E, 'Quem chega de trenó, de roupa vermelha, e todo mundo espera o ano inteiro…'],
        [V, '…de barba branca, de gorro, com o saco cheio de presente…'],
      ]);
      pose('pose-pulo');
      g.som('gluglu');
      await falar(g, [
        [N, 'O PAPAI NOEL! Eu quero ser o Papai Noel! Eu já tenho até o nome! NOEL! Tá escrito!', 'rapido'],
        [E, 'Me dá três dias.'],
        [N, 'Três dias?! É muito! Faltam vinte e três pro Natal!', 'rapido'],
        [E, 'Vinte e três menos três dá vinte, Noel. Sobra.'],
      ]);

      // 8. TRÊS DIAS DEPOIS: a roupa de Papai Noel
      estado.fase = 'tres-dias';
      await g.escurecerTela(true);
      pose(null);
      noel.group.position.set(PALCO.x, 0, PALCO.z);
      void noel.irPara(PALCO.x, PALCO.z);
      desfazer = vestirPorUmTempo(noel, (b) => vestirNoelDePapaiNoel(b));
      estado.prova = 'papai-noel';
      deFrente();
      pose('ansioso');
      g.toast('Três dias depois…', '🧵');
      olhar(2.7, 0.8, 3.0, 6.2);
      await g.escurecerTela(false);
      nuvemDeBrilho(noel.group);
      g.som('arcoIris');
      await esperar(0.6);
      await falar(g, [
        [N, 'Ho, ho, ho! Ho, ho, ho! Tá bom assim? Ho, ho, ho!', 'rapido'],
        [V, 'Silêncio no estúdio. Leque aberto, querido. TODO aberto.'],
      ]);
      estado.fase = 'sessao-final';
      daCamera();
      g.visorDeFoto(true);
      pose('pose-leque');
      await clicar(2);
      valentina.posar(2);
      await falar(g, [[V, 'Agora o tchã-ram! Asas pro céu!']]);
      pose('pose-estrela');
      await clicar(2, 0.35);
      await falar(g, [[V, 'E o pulinho de alegria!']]);
      pose('pose-pulo');
      await clicar(4, 0.28);
      g.visorDeFoto(false);
      olhar(3.0, 0.9, 3.3, 6.8);
      pose('falando');
      valentina.encantar(2);
      await falar(g, [
        [V, 'Querido… isso é capa de revista. Isso é CALENDÁRIO.'],
        [E, 'Ficou perfeito, Noel. Feliz Natal adiantado.'],
        [N, 'Vinte dias! Faltam vinte dias! Ho, ho, ho! Vou mostrar pra todo mundo!', 'rapido'],
      ]);
      estado.fase = 'saida';
      g.som('gluglu');
      await noel.irPara(porta.x, porta.z - 0.2, 3.4);
      await noel.irPara(porta.x, porta.z + 1.8, 3.4);

      // 9. DE VOLTA À CALÇADA
      estado.fase = 'fim';
      await g.escurecerTela(true);
      g.telaComEfeitos(null);
      g.setCameraOmbro(null);
      g.focusCamera(null);
      g.setPlayerVisible(true);
      g.setCompanionVisible(true);
      voltaDaHistoria = true;
      g.goTo('villa-lobos', 'da-lojinha');
    } catch (erro) {
      // algo deu errado no meio: devolve a loja de sempre
      g.visorDeFoto(false);
      g.setCameraOmbro(null);
      g.focusCamera(null);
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
