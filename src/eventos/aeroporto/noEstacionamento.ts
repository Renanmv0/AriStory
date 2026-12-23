import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { flat } from '../../core/materials';
import type { SceneAmbient } from '../../core/types';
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
    g.luzDoCeu(null);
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
      await cam.ir({ de: new V(3.1, 2.5, 1.5), para: new V(e.x + 1.2, 2.35, e.z), fov: 46, deEmPe: new V(1.0, 2.6, 1.9), fovEmPe: 62 }, 1.5);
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
      g.releasePlayer(T.passeio.x1 - 0.15, -3.25, Math.PI / 2);
      g.releaseCompanion(T.passeio.x1 - 0.15, -2.2, Math.PI / 2);
      g.lockPlayer(true);
      g.holdCompanion(T.passeio.x1 + 6, -2.2);
      await cam.ir({ de: new V(11.4, 1.55, -1.2), para: new V(4.9, 0.55, -2.7), fov: 40, fovEmPe: 52 }, 1.5);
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
      g.releasePlayer(cx.x - 0.52, cx.z + 2.05, Math.PI);
      g.releaseCompanion(cx.x + 0.52, cx.z + 2.05, Math.PI);
      g.lockPlayer(true);
      g.holdCompanion(cx.x + 0.3, cx.z);
      const daTela = { de: new V(cx.x - 1.9, 2.15, cx.z + 4.5), para: new V(cx.x + 0.05, 1.2, cx.z), fov: 42, fovEmPe: 54 };
      await cam.ir(daTela, 1.3);
      const jaPagou = g.flag('viagem:pagou-com-sorriso');
      await conversa(g, jaPagou ? [[A, 'Um sorriso de novo?'], [R, 'A gente tem saldo.']] : [[R, 'Valor da estadia: um sorriso.'], [A, 'Só um? Eu pago pelos dois!']]);
      // a máquina vê os dois: a tomada é a da camerazinha dela
      cam.cortar({ de: new V(cx.x, 1.72, cx.z + 0.14), para: new V(cx.x, 1.2, cx.z + 2.2), fov: 62, fovEmPe: 74, fixa: true });
      g.visorDeFoto(true); g.som('tecla');
      await t.esperar(0.9);
      g.comemorar('jogador'); g.comemorar('parceiro');
      await t.esperar(0.45);
      await g.baterFoto();
      await t.esperar(0.7);
      g.visorDeFoto(false);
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
      await cam.ir({ de: new V(pp.x + 2.2, 2.3, pp.z + 3.9), para: new V(pp.x + 0.05, 1.25, pp.z), fov: 44, fovEmPe: 56 }, 1.3);
      await conversa(g, [[R, '"Volto já: fui manobrar um avião."'], [A, 'Manobrar um AVIÃO?']]);
      await cam.voltar(1.0);
      await passarPorCima();
      await conversa(g, [[A, '…Era ele?'], [R, 'Se era, dirige bem.']]);
      g.setFlag('viagem:tocou-o-sino');
      g.lockPlayer(false);
    },
  });

  // ------------------------------------------------ a vaga do CEO: a banheira de rodas e a buzina de patinho
  w.interact({
    id: 'aeroporto:carro-do-ceo', x: T.ceo.x - 0.6, z: T.ceo.z + 3.3, radius: 1.5, label: 'Apertar o patinho', icon: '🦆', highlight: d.destaques.banheira,
    onInteract: async (g) => {
      g.lockPlayer(true);
      const { x, z } = T.ceo, apertar = async (): Promise<void> => { d.banheira.apertar(); g.som('patinhoDeBorracha'); await t.esperar(0.55); };
      await cam.ir({ de: new V(x + 3.0, 2.15, z + 4.9), para: new V(x, 0.95, z + 0.5), fov: 42, fovEmPe: 56 }, 1.3);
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
  /** os dois mudam de lugar no corte da câmera (soltar destrava, e a cena trava de novo) */
  const por = (jx: number, jz: number, jg: number, px: number, pz: number, pg: number): void => { g.releasePlayer(jx, jz, jg); g.releaseCompanion(px, pz, pg); g.lockPlayer(true); g.holdCompanion(px + Math.sin(pg) * 3, pz + Math.cos(pg) * 3); };
  g.lockPlayer(true);
  g.holdCompanion(x, z);
  await cam.ir({ de: new V(4.8, 3.2, 10.4), para: new V(-0.9, 1.0, 4.7), fov: 42, fovEmPe: 58 }, 1.3);
  await conversa(g, [[A, 'Bebito… olha o chão.']]);
  por(x + 1.45, z - 0.5, -Math.PI / 2 + 0.3, x + 1.5, z + 0.55, -Math.PI / 2 - 0.1);
  cam.cortar({ de: new V(x - 0.5, 3.9, z + 3.6), para: new V(x + 0.35, 0.15, z), fov: 42, fovEmPe: 60 });
  await conversa(g, [[R, 'É um coração de sol!']]);
  await cam.ir({ de: new V(x + 2.0, 0.7, z + 3.2), para: new V(T.coracao.x + 0.35, 3.72, z + 1.55), fov: 47, fovEmPe: 66 }, 1.9);
  await conversa(g, [[A, 'Fizeram um furo no telhado só pra isso?'], [R, 'Agora eu entendi por que cobram estacionamento.']]);
  por(x - 0.33, z + 0.12, 0.35, x + 0.36, z + 0.06, 0.05);
  cam.cortar({ de: new V(x + 0.7, 4.3, z + 3.7), para: new V(x + 0.05, 0.42, z + 0.05), fov: 34, fovEmPe: 48 });
  g.soltarCoracoes(6, 'parceiro');
  await conversa(g, [[A, 'Cabe nós dois.']]);
  g.unlock({ id: 'vaga-do-coracao-no-aeroporto', title: 'O coração de sol', place: 'Aeroporto', icon: '💛', note: 'A nossa vaga no aeroporto tem um coração recortado no telhado. O sol passa por ele e desenha outro no chão, bem onde a gente desce do carro.' });
  await cam.voltar(1.3);
  g.freeCompanion();
  g.lockPlayer(false);
  return true;
}
