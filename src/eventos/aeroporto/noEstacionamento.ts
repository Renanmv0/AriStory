import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { flat } from '../../core/materials';
import type { GameAPI, SceneAmbient } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PLANTA_PREMIUM as T, type CaixaDoSorriso } from '../../world/aeroporto/estacionamentoPremium';
import type { BanheiraDoCeo } from '../../world/aeroporto/carrosElegantes';
import { A, R, conversa, type CameraDePerto, type Relogio } from './ajudantes';
import { geoDaSombraDoAviao } from './avioesNaEstrada';

/**
 * ============================================ AS DESCOBERTAS DO ESTACIONAMENTO
 *
 * O lugar é chique (pedido do Renan), e em cada peça séria mora uma bobagem: a escultura que
 * faz um coração, o caixa que cobra um sorriso, o manobrista que foi manobrar um avião, a
 * vaga do CEO com a banheira de rodas e o espelho d'água em que os dois se veem de cabeça
 * para baixo. As falas são minhas, à espera do aval do Renan.
 */

const V = THREE.Vector3;

export interface PecasDoEstacionamento {
  caixa: CaixaDoSorriso;
  onde: { caixa: { x: number; z: number }; pulpito: { x: number; z: number }; escultura: { x: number; z: number } };
  banheira: BanheiraDoCeo;
  destaques: { caixa: THREE.Object3D; pulpito: THREE.Object3D; escultura: THREE.Object3D; banheira: THREE.Object3D };
  /** a dupla mudou de lugar num corte de câmera: as malas vão junto, sem escorregar atrás */
  acertarMalas: () => void;
}

/** os dois mudam de lugar (soltar destrava, e a cena trava de novo) e o par fica virado para onde a cena quer */
function porOsDois(g: GameAPI, j: readonly [number, number, number], p: readonly [number, number, number]): void {
  g.releasePlayer(...j); g.releaseCompanion(...p);
  g.lockPlayer(true);
  g.holdCompanion(p[0] + Math.sin(p[2]) * 3, p[1] + Math.cos(p[2]) * 3);
}

/** UM AVIÃO PASSA POR CIMA: da câmera de sempre só se vê a sombra dele correndo pelo chão, o sol apagando um instante e o barulho */
export function aviaoPorCima(w: WorldBuilder, t: Relogio, ceu: SceneAmbient): () => Promise<void> {
  const g = w.game, mat = flat(P.sombraDeContato, 0.3, true).clone(), sombra = new THREE.Mesh(geoDaSombraDoAviao(), mat);
  sombra.renderOrder = 30; sombra.visible = false; sombra.name = 'sombra-do-aviao'; sombra.userData.semSombra = true;
  sombra.rotation.y = Math.atan2(-28, -120);
  w.root.add(sombra);
  let passando = false;
  return async () => {
    if (passando) return;
    passando = true;
    g.som('aviaoPassando');
    await t.esperar(1.35);
    sombra.visible = true;
    await t.durante(2.7, (k) => {
      const x = 16 - 28 * k, z = 58 - 120 * k, p = g.playerPosition(), perto = 1 - THREE.MathUtils.smoothstep(Math.hypot(p.x - x, p.z - z), 6, 24);
      sombra.position.set(x, 0.03, z);
      mat.opacity = 0.3 * Math.min(1, Math.sin(k * Math.PI) * 2.4);
      g.luzDoCeu({ ...ceu, sunIntensity: (ceu.sunIntensity ?? 1.8) * (1 - 0.55 * perto) });
    });
    sombra.visible = false;
    // (o ajuste leva a direção do sol da cena: devolvendo com `null` o coração de sol mudaria de lugar)
    g.luzDoCeu({ sunDir: ceu.sunDir });
    passando = false;
  };
}

export function montarDescobertas(w: WorldBuilder, t: Relogio, cam: CameraDePerto, ceu: SceneAmbient, d: PecasDoEstacionamento): { passarPorCima: () => Promise<void> } {
  const g0 = w.game, passarPorCima = aviaoPorCima(w, t, ceu);

  // ------------------------------------------------ a escultura: o aviãozinho que desenhou um coração
  w.interact({
    id: 'aeroporto:escultura', x: T.passeio.x0 + 0.75, z: -2.7, radius: 1.35, label: 'Olhar a escultura', icon: '🛩️', highlight: d.destaques.escultura,
    onInteract: async (g) => {
      g.lockPlayer(true);
      const e = d.onde.escultura;
      await cam.ir({ de: new V(4.5, 2.3, 0.15), para: new V(e.x + 1.4, 2.35, e.z), fov: 44, deEmPe: new V(1.6, 2.5, 1.2), fovEmPe: 62 }, 1.5);
      if (!g.flag('viagem:viu-a-escultura')) {
        await conversa(g, [[A, 'É um aviãozinho de papel. De aço!'], [R, 'Repara no caminho que ele fez.']]);
        await cam.ir({ de: new V(e.x + 4.4, 2.5, e.z + 4.4), para: new V(e.x - 0.1, 2.5, e.z), fov: 44, fovEmPe: 58 }, 2.0);
        await conversa(g, [[A, '…Ele deu uma voltinha só pra fazer um coração?'], [R, 'Eu também daria.']]);
        g.setFlag('viagem:viu-a-escultura');
        g.soltarCoracoes(1);
      } else await conversa(g, [[R, 'Ainda tá lá, o coração.'], [A, 'É de aço, bebito. Não sai.']]);
      await cam.voltar(1.2);
      g.lockPlayer(false);
    },
  });

  // ------------------------------------------------ o espelho d'água: os dois de cabeça para baixo
  w.interact({
    id: 'aeroporto:espelho', x: T.passeio.x1 - 0.55, z: -2.7, radius: 1.3, label: 'Se ver no espelho d\'água', icon: '💧',
    onInteract: async (g) => {
      g.lockPlayer(true);
      // na beirada, e a câmera baixa e apontada para a água: os dois no alto do quadro e o reflexo inteiro acima da fala
      const x = T.passeio.x1 + 0.42;
      porOsDois(g, [x, -3.25, Math.PI / 2], [x, -2.2, Math.PI / 2]);
      await cam.ir({ de: new V(x + 5.6, 1.25, -2.25), para: new V(x, -0.17, -2.72), fov: 50, fovEmPe: 52 }, 1.5);
      await conversa(g, [[A, 'Olha a gente ali embaixo!'], [R, 'De cabeça pra baixo e ainda bonitos.'], [A, 'Dá tchau pra gente.']]);
      g.comemorar('jogador'); g.comemorar('parceiro');
      await t.esperar(1.1);
      await cam.voltar(1.1);
      g.freeCompanion();
      g.lockPlayer(false);
    },
  });

  // ------------------------------------------------ o caixa: um sorriso, com foto e troco
  const { caixa } = d, cx = d.onde.caixa;
  w.interact({
    id: 'aeroporto:caixa', x: cx.x, z: cx.z + 1.7, radius: 1.35, label: 'Pagar o estacionamento', icon: '🎫', highlight: d.destaques.caixa,
    onInteract: async (g) => {
      g.lockPlayer(true);
      caixa.pagar(false);
      // um de cada lado, para a tela aparecer inteira entre os dois; na foto (o corte) eles se juntam
      const juntos = (meia: number): void => porOsDois(g, [cx.x - meia, cx.z + 2.05, Math.PI + meia * 0.18], [cx.x + meia, cx.z + 2.05, Math.PI - meia * 0.18]);
      juntos(0.82);
      const daTela = { de: new V(cx.x + 0.1, 1.95, cx.z + 5.0), para: new V(cx.x, 1.02, cx.z), fov: 40, fovEmPe: 56 };
      await cam.ir(daTela, 1.3);
      const jaPagou = g.flag('viagem:pagou-com-sorriso');
      await conversa(g, jaPagou ? [[A, 'Um sorriso de novo?'], [R, 'A gente tem saldo.']] : [[R, 'Valor da estadia: um sorriso.'], [A, 'Só um? Eu pago pelos dois!']]);
      // a máquina vê os dois: a tomada é a da camerazinha dela
      juntos(0.46); d.acertarMalas();
      cam.cortar({ de: new V(cx.x, 1.72, cx.z + 0.14), para: new V(cx.x, 1.2, cx.z + 2.2), fov: 62, fovEmPe: 74, fixa: true });
      g.visorDeFoto(true); g.som('tecla');
      await t.esperar(0.9);
      g.comemorar('jogador'); g.comemorar('parceiro');
      await t.esperar(0.45);
      await g.baterFoto();
      await t.esperar(0.7);
      g.visorDeFoto(false);
      juntos(0.82); d.acertarMalas();
      cam.cortar(daTela);
      caixa.pagar(true); g.som('acertou');
      await t.esperar(0.6);
      if (jaPagou) await conversa(g, [[R, 'Aprovado outra vez.']]);
      else await conversa(g, [[R, '"Sorriso aprovado. Troco: dois beijos."'], [A, 'Então passa o troco.']]);
      g.soltarCoracoes(2); g.som('beijo');
      await t.esperar(0.9);
      if (!jaPagou) { g.setFlag('viagem:pagou-com-sorriso'); g.unlock({ id: 'estacionamento-de-um-sorriso', title: 'O estacionamento mais barato do mundo', place: 'Aeroporto', icon: '🎫', note: 'A máquina cobrou um sorriso pela estadia. A gente pagou com dois e ainda recebeu troco: dois beijos.' }); }
      await cam.voltar(1.1);
      g.freeCompanion();
      g.lockPlayer(false);
    },
  });
  // (longe dela, a tela volta a cobrar)
  w.onUpdate(() => { const p = g0.playerPosition(); if (Math.hypot(p.x - cx.x, p.z - cx.z) > 7) caixa.pagar(false); });

  // ------------------------------------------------ o manobrista: ele não está
  const pp = d.onde.pulpito;
  w.interact({
    id: 'aeroporto:manobrista', x: pp.x + 0.2, z: pp.z + 1.35, radius: 1.45, label: 'Tocar a campainha', icon: '🛎️', highlight: d.destaques.pulpito,
    onInteract: async (g) => {
      g.lockPlayer(true);
      g.som('sino');
      if (g.flag('viagem:tocou-o-sino')) { await conversa(g, [[A, 'Ele ainda não voltou.'], [R, 'Deve estar procurando vaga pro avião.']]); g.lockPlayer(false); return; }
      // do lado do balcão: primeiro o aviso de perto, depois a cara dos dois
      porOsDois(g, [pp.x - 1.2, pp.z + 0.95, 2.35], [pp.x - 2.05, pp.z + 1.35, 2.1]);
      await cam.ir({ de: new V(pp.x + 0.3, 1.72, pp.z + 2.0), para: new V(pp.x + 0.05, 1.22, pp.z), fov: 34, fovEmPe: 44 }, 1.4);
      await conversa(g, [[R, '"Volto já: fui manobrar um avião."']]);
      cam.cortar({ de: new V(pp.x + 1.55, 1.85, pp.z + 3.3), deEmPe: new V(pp.x - 0.75, 1.95, pp.z + 5.2), para: new V(pp.x - (window.innerWidth / window.innerHeight < 0.8 ? 1.1 : 0.85), 1.05, pp.z + 0.6), fov: 42, fovEmPe: 58 });
      await conversa(g, [[A, 'Manobrar um AVIÃO?']]);
      await cam.voltar(1.0);
      await passarPorCima();
      await conversa(g, [[A, '…Era ele?'], [R, 'Se era, dirige bem.']]);
      g.setFlag('viagem:tocou-o-sino');
      g.freeCompanion();
      g.lockPlayer(false);
    },
  });

  // ------------------------------------------------ a vaga do CEO: a banheira de rodas e a buzina de patinho
  w.interact({
    id: 'aeroporto:carro-do-ceo', x: T.ceo.x - 0.6, z: T.ceo.z + 3.3, radius: 1.5, label: 'Apertar o patinho', icon: '🦆', highlight: d.destaques.banheira,
    onInteract: async (g) => {
      g.lockPlayer(true);
      const { x, z } = T.ceo, apertar = async (): Promise<void> => { d.banheira.apertar(); g.som('patinhoDeBorracha'); await t.esperar(0.55); };
      await cam.ir({ de: new V(x + 2.7, 2.2, z + 5.5), para: new V(x + 0.05, 0.55, z + 0.7), fov: 42, fovEmPe: 56 }, 1.3);
      if (g.flag('viagem:carro-do-ceo')) { await apertar(); await apertar(); await conversa(g, [[A, 'Não canso disso.']]); } else {
        await conversa(g, [[A, 'O carro do Pibble é uma BANHEIRA?'], [R, 'Vaga do CEO, placa BELLY-1. Faz todo sentido.']]);
        await cam.ir({ de: new V(x + 1.25, 1.75, z + 3.5), para: new V(x, 1.15, z + 1.5), fov: 38, fovEmPe: 48 }, 1.0);
        await apertar();
        await conversa(g, [[A, 'A buzina é o patinho!'], [R, 'De novo.']]);
        await apertar(); await apertar();
        g.setFlag('viagem:carro-do-ceo');
      }
      await cam.voltar(1.1);
      g.lockPlayer(false);
    },
  });
  return { passarPorCima };
}

/** a primeira vez que os dois descem do carro no coração de sol */
export async function descobriramOCoracaoDeSol(w: WorldBuilder, cam: CameraDePerto): Promise<boolean> {
  const g = w.game;
  if (g.flag('viagem:coracao-de-sol')) return false;
  g.setFlag('viagem:coracao-de-sol');
  const { x, z } = T.sombraDoCoracao;
  g.lockPlayer(true);
  g.holdCompanion(x, z);
  await cam.ir({ de: new V(4.8, 3.2, 10.4), para: new V(-0.9, 1.0, 4.7), fov: 42, fovEmPe: 58 }, 1.3);
  await conversa(g, [[A, 'Bebito… olha o chão.']]);
  porOsDois(g, [x + 1.45, z - 0.5, -Math.PI / 2 + 0.3], [x + 1.5, z + 0.55, -Math.PI / 2 - 0.1]);
  cam.cortar({ de: new V(x - 0.5, 3.9, z + 3.6), para: new V(x + 0.35, 0.15, z), fov: 42, fovEmPe: 60 });
  await conversa(g, [[R, 'É um coração de sol!']]);
  await cam.ir({ de: new V(x + 2.0, 0.7, z + 3.2), para: new V(T.coracao.x + 0.35, 3.72, z + 1.55), fov: 47, fovEmPe: 66 }, 1.9);
  await conversa(g, [[A, 'Fizeram um furo no telhado só pra isso?'], [R, 'Agora eu entendi por que cobram estacionamento.']]);
  porOsDois(g, [x - 0.33, z + 0.12, 0.35], [x + 0.36, z + 0.06, 0.05]);
  cam.cortar({ de: new V(x + 0.7, 4.3, z + 3.7), para: new V(x + 0.05, 0.42, z + 0.05), fov: 34, fovEmPe: 48 });
  g.soltarCoracoes(6, 'parceiro');
  await conversa(g, [[A, 'Cabe nós dois.']]);
  g.unlock({ id: 'vaga-do-coracao-no-aeroporto', title: 'O coração de sol', place: 'Aeroporto', icon: '💛', note: 'A nossa vaga no aeroporto tem um coração recortado no telhado. O sol passa por ele e desenha outro no chão, bem onde a gente desce do carro.' });
  await cam.voltar(1.3);
  g.freeCompanion();
  g.lockPlayer(false);
  return true;
}
