import * as THREE from 'three';
import { ARI } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import { fundir } from '../../world/fundir';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { carrinhoDeBagagem } from '../../world/aeroporto/checkin';
import type { MalasNaMao } from './malasNaMao';
import { A, conversa, R } from './prosa';
import { relogio } from './ajudantes';

/**
 * O CARRINHO DE BAGAGEM, DE VERDADE (pedido do Renan, 2026-12-22, no lugar da volta filmada, que atravessava os móveis): um
 * senta, o outro empurra, e quem joga leva o carrinho por onde quiser, com as teclas ou o manche. Acaba onde começou: na fila
 * dos carrinhos, no "Devolver o carrinho". Quem se controla é sempre quem empurra (se for o caso o motor troca, e destroca no
 * fim). O corpo do carrinho, a curva e a batida são do motor (`Player.carrinho`); aqui moram o carrinho que se vê, quem vai
 * nele, as rodinhas e as falas. A CORRIDA (`corridaDeCarrinho.ts`) usa este mesmo carrinho, emprestado pelo `CarrinhoDaDupla`.
 */
/** de quem empurra até o meio do carrinho */
export const ATRAS = 0.95;
/** onde ele sai da fila: o meio do carrinho e para onde aponta */
const SAIDA = { x: 18.3, z: 2.7, giro: -Math.PI / 2 } as const;

/** o carrinho da dupla, para quem quiser montar outra brincadeira com ele */
export interface CarrinhoDaDupla {
  readonly carrinho: THREE.Object3D;
  /** os dois no carrinho, em `(x, z, giro)` (o meio dele), sem cena: por baixo de uma tela escura ou de um corte */
  subirEm(g: GameAPI, ariSenta: boolean, x: number, z: number, giro: number): void;
  /** de volta à fila, os dois de pé do lado, e quem joga controla quem controlava */
  guardar(g: GameAPI): void;
  /** o carrinho que se vê acompanha quem empurra (é o `aoAndar` do motor); `coca` (0 a 1): quem está sentado coçando a barriga de alguém à frente */
  andar(v: number, dt: number, coca?: number): void;
  /** quem empurra num lugar novo, com o carrinho (o meio dele) em `(x, z)` */
  por(g: GameAPI, x: number, z: number, giro: number): void;
  grita(quem: string, texto: string): void;
  /** o corpo do carrinho para o `g.empurrarCarrinho` */
  readonly corpo: { frente: readonly number[]; raio: number };
  quemSenta(): string;
  quemEmpurra(): string;
  /** a outra opção do menu da fila (a corrida) */
  oferecer(opcao: { rotulo: string; pode: () => boolean; fazer: (g: GameAPI) => Promise<void> }): void;
}

export function montarOCarrinho(w: WorldBuilder, malas: MalasNaMao, vaga: { x: number; z: number }, globo: { x: number; z: number }): CarrinhoDaDupla {
  const t = relogio(w), carrinho = w.add(fundir(w.place(carrinhoDeBagagem(), vaga.x, 0, vaga.z, Math.PI)));
  w.blockBox(vaga.x, vaga.z, 0.4, 0.55); const corpo = w.colliders[w.colliders.length - 1];
  // sentado, o quadril fica a 34 cm do chão (o tampo está a 23) e as pernas vão esticadas para a frente
  const banco = new THREE.Object3D(); banco.position.set(0, -0.14, -0.08); carrinho.add(banco);
  const zero = new THREE.Vector3();
  let outra: Parameters<CarrinhoDaDupla['oferecer']>[0] | null = null;
  let passeando = false, trocou = false, ariSenta = false, tinhaMalas = false, andou = 0, rodou = 0, farra = 0, dor = 0, prox = 0, noGlobo = false, vaivem = 0;
  carrinho.userData.passeio = (): object => ({ passeando, andou, farra });

  const porAqui = (x: number, z: number, giro: number): void => { carrinho.position.set(x, 0, z); carrinho.rotation.y = giro; };
  /** o carrinho anda sozinho de um lugar para o outro (sair da fila, voltar para ela) */
  const levar = async (x: number, z: number, giro: number, s: number): Promise<void> => {
    const de = carrinho.position.clone(), g0 = carrinho.rotation.y, dg = Math.atan2(Math.sin(giro - g0), Math.cos(giro - g0)); w.game.som('rodinhas');
    await t.durante(s, (k) => { const e = k * k * (3 - 2 * k); porAqui(de.x + (x - de.x) * e, de.z + (z - de.z) * e, g0 + dg * e); });
  };
  const grita = (quem: string, texto: string): void => { w.game.toast(texto, quem === ARI.name ? '🧑🏼‍🦱' : '🧑🏻‍🦱'); };

  /** a cada passo de quem empurra: o carrinho vai junto, as rodinhas fazem barulho e quem está sentado se diverte (ou reclama) */
  const rodar = (v: number, dt: number, coca = 0): void => {
    const g = w.game, p = g.playerPosition(), a = g.playerFacing();
    porAqui(p.x + Math.sin(a) * ATRAS, p.z + Math.cos(a) * ATRAS, a);
    const passo = Math.abs(v) * dt; andou += passo; rodou += passo; if (rodou > 1.5) { rodou = 0; g.som('rodinhas'); }
    // embalado, quem vai sentado levanta os braços; na batida, segura firme
    dor = Math.max(0, dor - dt); farra += ((v > 4 && dor === 0 ? 1 : 0) - farra) * (1 - Math.exp(-3.5 * dt));
    // (`coca`, 0 a 1: os braços para a frente, coçando depressa a barriga de alguém)
    g.poseNoCarro('parceiro', 'carrinho', farra * (1 - coca) + (0.38 + Math.sin(vaivem += dt * 15) * 0.15) * coca);
  };
  const andar = (v: number, dt: number): void => {
    rodar(v, dt); const g = w.game, sentado = ariSenta ? A : R, empurra = ariSenta ? R : A;
    if (prox === 0 && andou > 1.5) { prox = 1; grita(empurra, 'Segura!'); g.som('assobio'); } else if (prox === 1 && andou > 14) { prox = 2; grita(sentado, 'Mais rápido!'); g.som('assobio'); }
    if (!noGlobo && prox > 0 && v > 3 && Math.hypot(carrinho.position.x - globo.x, carrinho.position.z - globo.z) < 3.4) { noGlobo = true; grita(empurra, 'Curva do globoooo!'); g.som('grito'); }
  };
  const bater = (): void => { w.game.som('batidaDoCarrinho'); if (dor === 0) grita(ariSenta ? A : R, 'Ai! Olha a mala!'); dor = 2.5; };

  /** quem senta e quem empurra, as malas largadas e o corpo do carrinho fora do caminho */
  const escalar = (g: GameAPI, senta: boolean): void => {
    ariSenta = senta; trocou = (g.playerName() === ARI.name) === ariSenta; if (trocou) g.swapCharacters();
    g.lockPlayer(true); g.bloquearTroca(true);
    tinhaMalas = malas.comEles; if (tinhaMalas) for (const d of ['ari', 'renan'] as const) malas.soltar(d).visible = false;
    const i = w.colliders.indexOf(corpo); if (i >= 0) w.colliders.splice(i, 1);
  };
  /** e tudo devolvido, com os dois de pé do lado da fila */
  const desembarcar = (g: GameAPI): void => {
    g.poseNoCarro('parceiro', null); g.releasePlayer(vaga.x - 2.6, vaga.z - 1, Math.PI / 2); g.lockPlayer(true); g.releaseCompanion(vaga.x - 2.6, vaga.z + 0.2, Math.PI / 2); g.freeCompanion();
    if (!w.colliders.includes(corpo)) w.colliders.push(corpo); w.root.userData.deCarrinho = false; ponto.label = 'Passear de carrinho'; g.bloquearTroca(false); if (trocou) g.swapCharacters(); if (tinhaMalas) malas.pegar();
  };

  const sair = async (g: GameAPI): Promise<void> => {
    if (outra?.pode()) { const q = await g.ask('E aí, qual vai ser?', ['Passear por aí', outra.rotulo, 'Melhor não']); if (q === 2) return; if (q === 1) { await outra.fazer(g); return; } }
    const quem = await g.ask('Quem vai sentado?', ['O Ari', 'O Renan', 'Melhor não']); if (quem === 2) return;
    escalar(g, quem === 0);
    const dx = Math.sin(SAIDA.giro), dz = Math.cos(SAIDA.giro);
    g.releasePlayer(SAIDA.x - dx * ATRAS, SAIDA.z - dz * ATRAS, SAIDA.giro); g.lockPlayer(true); g.releaseCompanion(SAIDA.x, SAIDA.z + 1.15, Math.PI); g.holdCompanion(SAIDA.x, SAIDA.z);
    await levar(SAIDA.x, SAIDA.z, SAIDA.giro, 0.9); g.lavarNaCena('jogador', 'empurrar');
    // o pulinho para dentro: do chão ao lado até o tampo
    const lado = new THREE.Vector3(1.15, 0.17, 0.08); g.poseNoCarro('parceiro', 'carrinho', 0); g.som('sentar');
    await t.durante(0.45, (k) => { zero.copy(lado).multiplyScalar(1 - k); zero.y += Math.sin(k * Math.PI) * 0.35; g.rideCompanion(banco, zero, 1, 0); }); g.rideCompanion(banco, zero.set(0, 0, 0), 1, 0);
    andou = rodou = farra = dor = prox = 0; noGlobo = false; passeando = true; w.root.userData.deCarrinho = true;
    g.empurrarCarrinho({ frente: [ATRAS - 0.17, ATRAS + 0.24], raio: 0.33, passo: 1.15, valem: [ponto.id], aoAndar: andar, aoBater: bater });
    ponto.label = 'Devolver o carrinho'; g.lockPlayer(false); g.toast('Para descer, é só devolver o carrinho na fila', '🛒');
  };

  const devolver = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true); g.empurrarCarrinho(null); g.lavarNaCena('jogador', null); g.poseNoCarro('parceiro', 'carrinho', 0); passeando = false; const passeou = andou > 12;
    if (passeou) grita(ariSenta ? A : R, 'Senhores passageiros, preparem-se para o pouso.');
    await levar(vaga.x - 0.1, vaga.z - 1.3, Math.PI, 0.7); await levar(vaga.x, vaga.z, Math.PI, 0.55); g.som('acertou');
    desembarcar(g);
    if (passeou) {
      await conversa(g, ariSenta ? [[A, 'De novo!'], [R, 'Minhas pernas pediram demissão.']] : [[R, 'Nota dez pro piloto.'], [A, 'O piloto quer gorjeta.']]);
      g.unlock({ id: 'viagem-carrinho', title: 'Primeira classe', place: 'Aeroporto', note: 'Um passeio pelo saguão sentado no carrinho de mala.', icon: '🛒' });
    }
    g.lockPlayer(false);
  };

  const ponto = w.interact({ id: 'aeroporto:carrinho', x: vaga.x - 0.9, z: vaga.z - 0.4, radius: 1.8, label: 'Passear de carrinho', icon: '🛒', highlight: carrinho, onInteract: (g) => (passeando ? devolver(g) : sair(g)) });
  const por = (g: GameAPI, x: number, z: number, giro: number): void => { g.releasePlayer(x - Math.sin(giro) * ATRAS, z - Math.cos(giro) * ATRAS, giro); g.lockPlayer(true); porAqui(x, z, giro); };
  return {
    carrinho, andar: rodar, grita, por, corpo: { frente: [ATRAS - 0.17, ATRAS + 0.24], raio: 0.33 },
    subirEm: (g, senta, x, z, giro) => { escalar(g, senta); andou = rodou = farra = dor = 0; w.root.userData.deCarrinho = true; por(g, x, z, giro); g.lavarNaCena('jogador', 'empurrar'); g.poseNoCarro('parceiro', 'carrinho', 0); g.rideCompanion(banco, zero.set(0, 0, 0), 1, 0); },
    guardar: (g) => { g.lavarNaCena('jogador', null); porAqui(vaga.x, vaga.z, Math.PI); desembarcar(g); },
    quemSenta: () => (ariSenta ? A : R), quemEmpurra: () => (ariSenta ? R : A), oferecer: (o) => { outra = o; },
  };
}
