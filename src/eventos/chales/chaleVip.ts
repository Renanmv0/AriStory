import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { VIP, doVip } from '../../world/chales/planta';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { CENA_DO_VIP, temAcessoAoVip, temPremioParaMostrar } from './acesso';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/**
 * O CHALÉ VIP POR FORA (`world/chales/chaleVip.ts`): a porta, o sofá do fogo e a banheira do deque.
 *
 * A HISTÓRIA que o Renan decidiu (2026-12-24, em `docs/CHALES.md`): a chave é o prêmio secreto da roda, e quem entrega o
 * acesso é o DONO DO CONDOMÍNIO, dentro do prédio central: o Seu Aquino (`acesso.ts`, `dentroDaCasaGrande.ts`).
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */

const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), noDeque = (x: number, y: number, z: number): THREE.Vector3 => { const [a, b] = doVip(x, z); return v3(a, y, b); };

export function chaleVipPorFora(w: WorldBuilder, { cam, t }: { cam: CameraDePerto; t: Relogio }): void {
  const D = VIP.deque, giro = VIP.giro, S = VIP.sofa, B = VIP.banheira, ponto = (x: number, z: number): { x: number; z: number } => { const [a, b] = doVip(x, z); return { x: a, z: b }; };
  /** os dois soltos no deque, lado a lado, olhando para fora */
  const soltar = (g: GameAPI, x: number, z: number, f: number = giro): void => { const a = ponto(x - 0.45, z), b = ponto(x + 0.45, z); g.releasePlayer(a.x, a.z, f); g.releaseCompanion(b.x, b.z, f); g.lockPlayer(true); };

  // ------------------------------------------------------------ a porta
  let bateu = 0; const P = ponto(0, VIP.frente + 0.95);
  w.interact({
    id: 'chales:vip-porta', x: P.x, z: P.z, radius: 1.3, label: 'Olhar a porta do Chalé VIP', icon: '🗝️',
    onInteract: async (g) => {
      if (temAcessoAoVip(g)) {
        g.lockPlayer(true); soltar(g, 0, VIP.frente + 0.95, giro + Math.PI); await cam.ir({ de: noDeque(1.9, 2.3, 5.7), para: noDeque(0, 1.45, 2.4), fov: 46, fovEmPe: 60 }, 1.2);
        if (!g.flag('chales:vip-entrou')) await conversa(g, [[R, 'Coração na chave.'], [A, 'Coração na fechadura.'], [R, 'Gira você.'], [A, 'Gira comigo.']]);
        g.som('porta'); await t.esperar(0.5); g.lockPlayer(false); g.goTo(CENA_DO_VIP, 'porta'); return;
      }
      if (temPremioParaMostrar(g)) { await conversa(g, [[A, 'A chave entra!'], [R, 'Entra, mas não gira.'], [A, 'Será que tem que pedir pro dono?'], [R, 'A casa grande. Vamos.']]); return; }
      if (bateu++ > 0) { await conversa(g, bateu % 2 ? [[R, 'Continua trancado.'], [A, 'E continua lindo. Que raiva.']] : [[A, 'Se eu encostar o nariz no vidro dá pra ver a cama.'], [R, 'Dá pra ver a marca do seu nariz também.']]); return; }
      g.lockPlayer(true); soltar(g, 0, VIP.frente + 1.0, giro + Math.PI); g.holdCompanion(...doVip(0, VIP.frente));
      await cam.ir({ de: noDeque(3.0, 3.0, 9.4), para: noDeque(0.2, 3.1, 2.4), fov: 50, fovEmPe: 68 }, 1.8); await t.esperar(0.8);
      await conversa(g, [[A, 'Renan. Olha o TAMANHO desse.'], [R, 'Tem jardim no telhado. No TELHADO.'], [A, 'A fechadura é um coração.'], [R, 'E tem uma chave gigante pendurada ali em cima.'], [A, 'Então em algum lugar tem uma pequena.']]);
      await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ o sofá na frente do fogo
  const sofa = new THREE.Object3D(), aS = noDeque(S.x, D + 0.45 - 0.53 + 0.06, S.z + 0.12); sofa.position.copy(aS); sofa.rotation.y = giro; w.root.add(sofa);
  const PS = ponto(S.x + 1.55, S.z + 0.65), PAPOS: ReadonlyArray<readonly Fala[]> = [
    [[R, 'Isso é uma fogueira com botão de ligar.'], [A, 'É uma MESA que pega fogo de propósito.'], [R, 'Quem inventou isso tava com frio e com preguiça.'], [A, 'Meu tipo de pessoa.']],
    [[A, 'Se a gente morasse aqui, qual ia ser o seu canto?'], [R, 'Esse.'], [A, 'Esse é o meu.'], [R, 'Então cabe dois.']],
    [[R, 'Escuta a cachoeira.'], [A, 'Dá vontade de fazer xixi.'], [R, 'Eu tava num momento romântico.'], [A, 'Eu também. Com vontade de fazer xixi.']],
  ]; let sentou = 0;
  w.interact({
    id: 'chales:vip-sofa', x: PS.x, z: PS.z, radius: 1.25, label: 'Sentar perto do fogo', icon: '🔥',
    onInteract: async (g) => {
      g.lockPlayer(true); g.ridePlayer(sofa, v3(-0.5, 0, 0), 1, 0.1); g.rideCompanion(sofa, v3(0.5, 0, 0), 1, -0.1); g.setSitting(true); g.som('chamaAcende');
      await cam.ir({ de: noDeque(S.x + 1.7, D + 2.0, S.z + 4.1), para: noDeque(S.x + 0.1, D + 0.95, S.z + 0.2), fov: 44, fovEmPe: 58 }, 1.4); await conversa(g, PAPOS[sentou++ % PAPOS.length]); g.aconchegar(true); await t.esperar(2);
      while (await g.ask('Ficar mais um pouco?', ['Ficar', 'Levantar']) === 0) await t.esperar(4);
      g.aconchegar(false); g.setSitting(false); soltar(g, S.x + 2.4, S.z + 0.75); await cam.voltar(); g.lockPlayer(false);
      if (!g.flag('chales:vip-fogo')) { g.setFlag('chales:vip-fogo'); g.unlock({ id: 'chales-vip-fogo', title: 'Fogueira com botão', place: NOME_DO_RESORT, note: 'O sofá não era nosso, o fogo não era nosso, e ninguém veio reclamar.', icon: '🔥' }); }
    },
  });

  // ------------------------------------------------------------ a banheira de água quente
  const agua = new THREE.Object3D(); agua.position.copy(noDeque(B.x, D + 0.08 + 0.06 - 0.47, B.z)); agua.rotation.y = giro; w.root.add(agua);
  const PB = ponto(B.x - B.meia - 1.0, B.z + 0.1); let banhos = 0, olhou = 0;
  w.interact({
    id: 'chales:vip-banheira', x: PB.x, z: PB.z, radius: 1.2, label: 'Banheira de água quente', icon: '🫧',
    onInteract: async (g) => {
      if (!temAcessoAoVip(g)) {
        g.lockPlayer(true); soltar(g, 1.9, 4.6, giro + 1.9); g.holdCompanion(...doVip(B.x, B.z)); await cam.ir({ de: noDeque(B.x + 0.4, D + 2.3, B.z + 4.6), para: noDeque(B.x - 1.35, D + 0.85, B.z + 0.5), fov: 50, fovEmPe: 62 }, 1.2);
        await conversa(g, olhou++ % 2 === 0 ? [[A, 'Tá ligada. Com luz e tudo.'], [R, 'E sem ninguém.'], [A, 'Só um pé.'], [R, 'É de quem tem a chave, bebito.'], [A, 'Então a gente ACHA essa chave.']] : [[R, 'Você já tá tirando o tênis?'], [A, 'Tava entrando uma pedrinha.']]);
        await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); return; }
      if (await g.ask('A água está borbulhando. Entrar?', ['Entrar', 'Agora não']) !== 0) return;
      g.lockPlayer(true); await g.escurecerTela(true); g.setOutfit('banho'); g.ridePlayer(agua, v3(-0.4, 0, -0.34), 1, 0.1); g.rideCompanion(agua, v3(0.4, 0, -0.34), 1, -0.1); g.setSitting(true); g.som('agua');
      cam.cortar({ de: noDeque(B.x - 0.9, D + 2.0, B.z + 3.7), para: noDeque(B.x, D + 0.95, B.z), fov: 42, fovEmPe: 56 }); await t.esperar(0.5); await g.escurecerTela(false);
      await conversa(g, ([[[A, 'Tem bolha. TEM BOLHA.'], [R, 'Tem taça também. De quê é isso?'], [A, 'De rosa.'], [R, 'Rosa é cor.'], [A, 'É sabor também.']], [[R, 'Você ficou com o lado do jato.'], [A, 'Eu cheguei primeiro.'], [R, 'A gente entrou JUNTO.']]] as ReadonlyArray<readonly Fala[]>)[banhos++ % 2]);
      g.aconchegar(true); await t.esperar(3); while (await g.ask('Ficar mais um pouco?', ['Ficar', 'Sair da água']) === 0) await t.esperar(4);
      await g.escurecerTela(true); g.aconchegar(false); g.setSitting(false); g.setOutfit('normal'); soltar(g, 1.9, 4.6); await cam.voltar(0.05); await g.escurecerTela(false); g.lockPlayer(false);
      if (!g.flag('chales:vip-banheira')) { g.setFlag('chales:vip-banheira'); g.unlock({ id: 'chales-vip-banheira', title: 'O sabor é rosa', place: NOME_DO_RESORT, note: 'Bolha, jato, luzinha e duas taças de um negócio cor-de-rosa. A gente nunca descobriu do que era.', icon: '🫧' }); }
    },
  });
}
