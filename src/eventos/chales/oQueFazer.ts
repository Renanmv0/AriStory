import * as THREE from 'three';
import { brilhoEmLote } from '../../core/materials';
import type { AguaDoRio } from '../../core/aguaDoRio';
import type { GameAPI } from '../../core/types';
import { PALETTE as P } from '../../palette';
import { CENA_DA_CASA_GRANDE, CENA_DO_NOSSO_CHALE, podeEntrarNoNosso } from './acesso';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { OFURO } from '../../world/chales/cantinhos';
import { ANEL, TRONCOS_CAIDOS } from '../../world/chales/floresta';
import { CASA, CHALES, EIXO_DA_PONTE, LUGARES, NIVEL, PEDRAS_DE_PULAR, S, TOPO_DAS_PEDRAS, arcoDaPonte, doRio, naAgua, noRio } from '../../world/chales/planta';
import { deitarNaRede, usarFogueira } from '../../world/moveisDeUsar';
import { A, R, conversa, sentarAqui, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';
import type { TurmaDosCastores } from './castores';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/**
 * O QUE SE FAZ NOS CHALÉS, fora a boia e a obra dos castores: a foto na pedra do meio do rio (com um castor de penetra),
 * olhar a casa grande da ponte, o ofurô, a rede, a fogueira, os troncos de sentar, a roda de cogumelos, espiar o chalé
 * dos dois e bater na porta da casa grande — e os sons do lugar, que crescem perto da água.
 *
 * Todas as falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export function oQueFazerNosChales(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio; turma: TurmaDosCastores; agua: AguaDoRio; fogo: THREE.Object3D; rede: THREE.Object3D; ofuro: THREE.Object3D; /** quem mais está na água, do lado (o Capy de férias) */ noOfuro?: (g: GameAPI) => Promise<void> }): { update(dt: number): void } {
  const { cam, t, turma, agua } = o;
  const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

  // ------------------------------------------------------------ a foto na pedra do meio, com a casa grande atrás
  const [p1, p2, p3] = [4, 5, 3].map((i) => { const [s, l] = PEDRAS_DE_PULAR[i], q = naAgua(s, l); return { x: q.x, z: q.z }; }), rioAbaixo = noRio(S.pedras), paraBaixo = Math.atan2(rioAbaixo.tx, rioAbaixo.tz);
  w.interact({
    id: 'chales:foto', x: p1.x, z: p1.z, radius: 1.25, label: 'Tirar uma foto no meio do rio', icon: '📸',
    onInteract: async (g) => {
      const ja = g.flag('chales:foto-no-rio');
      g.lockPlayer(true); g.releasePlayer(p1.x, p1.z, paraBaixo); g.releaseCompanion(p2.x, p2.z, paraBaixo); g.lockPlayer(true);
      const de = naAgua(S.pedras + 4.5, -0.9), alvo = naAgua(S.pedras - 0.6, 0.45), foco = v(alvo.x, 1.35, alvo.z);
      g.holdCompanion(de.x, de.z); g.mirarJogador({ x: de.x, z: de.z });
      await cam.ir({ de: v(de.x, 0.72, de.z), para: foco, fov: 58, fovEmPe: 72 }, 1.6);
      if (!ja) await conversa(g, [[A, 'Pega a casa inteira!'], [R, 'Eu pego a casa, a cachoeira e você.'], [A, 'Nessa ordem?']]);
      g.visorDeFoto(true); await t.esperar(0.7); g.comemorar('parceiro'); await t.esperar(0.25); await g.baterFoto(); await t.esperar(0.7);
      if (!ja) await conversa(g, [[R, 'Mais uma. Ninguém pisca.']]);
      // o penetra: o Gravetinho sobe na pedra do lado, bem na hora
      const G = turma.gravetinho, casa = G.group.position.clone(), giro = G.group.rotation.y; turma.soltar(false); G.galhoNaBoca.visible = false; G.tarefa = 'acenar'; G.group.rotation.y = paraBaixo - 0.1; g.som('ploc'); agua.marola(p3.x, p3.z, 0.8);
      await t.durante(0.4, (k) => { G.group.position.set(p3.x, NIVEL.alto + (TOPO_DAS_PEDRAS + 0.03 - NIVEL.alto) * k + Math.sin(k * Math.PI) * 0.25, p3.z); });
      await t.esperar(0.35); g.comemorar('jogador'); await t.esperar(0.2); await g.baterFoto(); await t.esperar(0.9); g.visorDeFoto(false);
      await conversa(g, ja ? [[A, 'Ele de novo!'], [R, 'Já pode cobrar cachê.']] : [[A, 'Renan. Tem um castor na nossa foto.'], [R, 'Tem um castor na nossa MELHOR foto.'], ['Gravetinho', 'Eu saí bem?']]);
      agua.marola(p3.x, p3.z, 1); g.som('tibum'); await t.durante(0.35, (k) => { G.group.position.y = TOPO_DAS_PEDRAS + Math.sin(k * 2.6) * 0.2 - k * k * 1.1; });
      G.tarefa = 'nadar'; G.group.position.copy(casa); G.group.rotation.y = giro; turma.soltar(true);
      g.mirarJogador(null); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
      if (!ja) { g.setFlag('chales:foto-no-rio'); g.unlock({ id: 'chales-foto', title: 'Nós três no rio', place: NOME_DO_RESORT, note: 'Era para sermos dois. O castor apareceu na hora do clique, de barquinho na cabeça e tudo.', icon: '📸' }); }
    },
  });

  // ------------------------------------------------------------ olhar a casa grande, do meio da ponte
  const E = EIXO_DA_PONTE, paraCima = Math.atan2(-noRio(S.ponte).tx, -noRio(S.ponte).tz), naPonte = (a: number, b: number): [number, number] => [E.x + E.ux * a - E.uz * b, E.z + E.uz * a + E.ux * b];
  let daPonte = 0;
  w.interact({
    id: 'chales:ponte', x: E.x, z: E.z, radius: 1.5, label: 'Olhar a casa grande', icon: '🏡',
    onInteract: async (g) => {
      g.lockPlayer(true); const [ax, az] = naPonte(-0.42, -0.35), [bx, bz] = naPonte(0.42, -0.35); g.releasePlayer(ax, az, paraCima); g.releaseCompanion(bx, bz, paraCima); g.lockPlayer(true); g.holdCompanion(CASA.x, CASA.z); g.mirarJogador({ x: CASA.x, z: CASA.z });
      const y = arcoDaPonte(0), [cx, cz] = naPonte(0.15, 2.3); await cam.ir({ de: v(cx, y + 2.15, cz), para: v(CASA.x, 4.1, CASA.z), fov: 50, fixa: true, fovEmPe: 66 }, 1.8); await t.esperar(0.7);
      const outras: ReadonlyArray<readonly Fala[]> = [
        [[A, 'Quem constrói uma casa em cima de um rio?'], [R, 'Alguém que não queria escolher um lado.'], [A, 'Dá pra pescar da sala.'], [R, 'Dá pra cair da sala.']],
        [[R, 'Se a gente jogar um barquinho de papel aqui, ele passa embaixo da casa?'], [A, 'Ele vai pro outro lado, Renan. O rio vem de LÁ.'], [R, 'Eu tava testando você.']],
        [[A, 'Fecha o olho e escuta.'], [R, '…parece chuva que não molha.'], [A, 'Eu ia dizer isso. Você sempre rouba.']],
      ];
      await conversa(g, outras[daPonte++ % outras.length]);
      g.mirarJogador(null); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ o ofurô
  const OF = LUGARES.ofuro, giroDoOfuro = o.ofuro.rotation.y, fx = Math.sin(giroDoOfuro), fz = Math.cos(giroDoOfuro), dentroDele = new THREE.Object3D(); dentroDele.position.set(OF.x, OFURO.banco + 0.06 - 0.47, OF.z); dentroDele.rotation.y = giroDoOfuro; w.root.add(dentroDele);
  let banhos = 0;
  w.interact({
    id: 'chales:ofuro', x: OF.x + fx * 1.95, z: OF.z + fz * 1.95, radius: 1.35, label: 'Entrar no ofurô', icon: '♨️', highlight: o.ofuro,
    onInteract: async (g) => {
      if (await g.ask('A água está quentinha. Entrar?', ['Entrar', 'Agora não']) !== 0) return;
      const ja = g.flag('chales:ofuro'); g.lockPlayer(true); await g.escurecerTela(true);
      g.setOutfit('banho'); g.ridePlayer(dentroDele, v(-0.4, 0, -0.42), 1, 0.12); g.rideCompanion(dentroDele, v(0.4, 0, -0.42), 1, -0.12); g.setSitting(true); g.som('agua');
      cam.cortar({ de: v(OF.x + fx * 3.3 + fz * 1.0, 2.0, OF.z + fz * 3.3 - fx * 1.0), para: v(OF.x, 1.02, OF.z), fov: 42 }); await t.esperar(0.5); await g.escurecerTela(false);
      await conversa(g, ([[[A, 'Eu não saio mais daqui.'], [R, 'A gente vai virar sopa.'], [A, 'Sopa de bebito.']], [[R, 'O patinho tá me encarando.'], [A, 'Ele chegou primeiro.']], [[A, 'Se eu dormir, você me segura?'], [R, 'Eu já tô segurando.']]] as ReadonlyArray<readonly Fala[]>)[banhos++ % 3]);
      await o.noOfuro?.(g);
      g.aconchegar(true); await t.esperar(1.6); if (!ja) await conversa(g, [[R, 'Escuta.']]); await t.esperar(2.4);
      if (!ja) await conversa(g, [[A, 'Não tô ouvindo nada.'], [R, 'É isso.']]);
      while (await g.ask('Ficar mais um pouco?', ['Ficar', 'Sair da água']) === 0) await t.esperar(4);
      await g.escurecerTela(true); g.aconchegar(false); g.setSitting(false); g.setOutfit('normal');
      g.releasePlayer(OF.x + fx * 2.3 - fz * 0.5, OF.z + fz * 2.3 + fx * 0.5, giroDoOfuro); g.releaseCompanion(OF.x + fx * 2.3 + fz * 0.5, OF.z + fz * 2.3 - fx * 0.5, giroDoOfuro); g.lockPlayer(true);
      await cam.voltar(0.05); await g.escurecerTela(false); g.lockPlayer(false);
      if (!ja) { g.setFlag('chales:ofuro'); g.unlock({ id: 'chales-ofuro', title: 'Sopa de bebito', place: NOME_DO_RESORT, note: 'Água quente, pétala boiando e um silêncio bom de escutar.', icon: '♨️' }); }
    },
  });

  // ------------------------------------------------------------ a rede, a fogueira e os troncos de sentar
  const RE = LUGARES.rede; w.interact({ id: 'chales:rede', x: RE.x + Math.sin(RE.giro) * 1.0, z: RE.z + Math.cos(RE.giro) * 1.0, radius: 1.5, label: 'Deitar na rede', icon: '🌿', highlight: o.rede, onInteract: (g) => deitarNaRede({ w, g, peca: o.rede, x: RE.x, z: RE.z, giro: RE.giro }) });
  const FO = LUGARES.fogueira; w.interact({ id: 'chales:fogueira', x: FO.x, z: FO.z, radius: 2.0, label: 'Chegar perto do fogo', icon: '🔥', highlight: o.fogo, onInteract: (g) => usarFogueira({ w, g, peca: o.fogo, x: FO.x, z: FO.z, giro: 0.78 }) });
  const TRONCOS: ReadonlyArray<readonly [number, string, readonly Fala[]]> = [
    [1, 'chales:tronco-dos-chales', [[A, 'Qual chalé você escolheria?'], [R, 'O que tivesse você dentro.'], [A, 'Brega. Mas eu anotei.'], [R, 'Anota que tem que ter café também.']]],
    [3, 'chales:tronco-da-fogueira', [[R, 'Aqui não pega sinal nenhum.'], [A, 'Que pena.'], [R, 'Que pena.'], [A, 'Você tá sorrindo.']]],
    [7, 'chales:tronco-do-remanso', [[A, 'Você já viu tanto verde?'], [R, 'Só no seu olho quando bate sol.'], [A, 'Meu olho é castanho, Renan.'], [R, 'Então nunca.']]],
  ];
  for (const [i, id, falas] of TRONCOS) { const [x, z, giro, , r] = TRONCOS_CAIDOS[i]; sentarAqui(w, { id, x, z, rot: giro, assento: r * 2 - 0.02, meia: 0.5, falas, label: 'Sentar no tronco', icon: '🪵', frente: 1.1, raio: 1.5 }); }

  // ------------------------------------------------------------ a roda de cogumelos, que acende um por um
  const N = 15, brilhos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vagaLume, 0.9), N), M = new THREE.Matrix4(), cor = new THREE.Color(); brilhos.frustumCulled = false; brilhos.userData.semSombra = true; brilhos.visible = false; w.root.add(brilhos);
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; brilhos.setMatrixAt(i, M.makeScale(0.6, 0.6, 0.6).setPosition(ANEL.x + Math.cos(a) * ANEL.r, 0.2, ANEL.z + Math.sin(a) * ANEL.r)); brilhos.setColorAt(i, cor.setScalar(0)); }
  const acender = (k: number, some = 0): void => { for (let i = 0; i < N; i++) brilhos.setColorAt(i, cor.setScalar(THREE.MathUtils.clamp(k * (N + 2) - i, 0, 1) * (1 - some))); brilhos.instanceColor!.needsUpdate = true; };
  w.interact({
    id: 'chales:cogumelos', x: ANEL.x, z: ANEL.z, radius: 1.1, label: 'Entrar na roda de cogumelos', icon: '🍄',
    onInteract: async (g) => {
      const ja = g.flag('chales:cogumelos'); g.lockPlayer(true); g.releasePlayer(ANEL.x - 0.4, ANEL.z + 0.25, Math.PI / 4); g.releaseCompanion(ANEL.x + 0.45, ANEL.z - 0.25, Math.PI / 4); g.lockPlayer(true); g.holdCompanion(ANEL.x + 4, ANEL.z + 4);
      await cam.ir({ de: v(ANEL.x + 2.5, 2.3, ANEL.z + 3.1), para: v(ANEL.x, 0.72, ANEL.z), fov: 48 }, 1.3);
      if (!ja) await conversa(g, [[A, 'Dizem que quem entra numa roda de cogumelo…'], [R, 'O quê?'], [A, 'Não sei. Ninguém nunca voltou pra terminar a frase.']]); else await conversa(g, [[R, 'De novo aqui?'], [A, 'Shh. Vai acender.']]);
      brilhos.visible = true; let tocou = -1; await t.durante(2.8, (k) => { acender(k); const n = Math.floor(k * 5); if (n !== tocou) { tocou = n; g.som('vagaLume', n); } }); await t.esperar(1.3); g.som('constelacao'); await t.durante(0.8, (k) => acender(1, k)); brilhos.visible = false;
      await conversa(g, ja ? [[A, 'Viu? Viu?!'], [R, 'Vi. Continuo sem entender.']] : [[A, 'Você VIU isso?'], [R, 'Vi o quê?'], [A, '…nada.']]);
      if (!ja) g.setFlag('chales:cogumelos'); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ as portas: a do chalé do coração pede a chave do Seu Aquino
  const nosso = CHALES[0], dx = Math.sin(nosso.giro), dz = Math.cos(nosso.giro); let espiou = 0;
  w.interact({
    id: 'chales:nosso-chale', x: nosso.x + dx * 4.0, z: nosso.z + dz * 4.0, radius: 1.5, label: 'O chalé do coração', icon: '❤️',
    onInteract: async (g) => {
      if (podeEntrarNoNosso(g)) { if (!g.flag('chales:nosso-entrou')) await conversa(g, [[A, 'Posso girar a chave?'], [R, 'Junto.'], [A, 'Um, dois…'], [R, 'Você girou no dois.'], [A, 'Tava ansioso.']]); g.som('porta'); g.goTo(CENA_DO_NOSSO_CHALE, 'porta'); return; }
      await conversa(g, espiou++ % 2 === 0 ? [[A, 'Tem um coração na porta.'], [R, 'Então é o nosso.'], [A, 'Tá trancado.'], [R, 'A chave deve estar com o dono do condomínio. Na casa grande, em cima do rio.']] : [[A, 'Dá pra ver uma luzinha lá dentro.'], [R, 'Primeiro a chave, bebito. O dono fica na casa grande.']]);
    },
  });
  w.door({ x: CASA.x + (CASA.dentro + CASA.fora) / 2, z: CASA.z + CASA.fundo + 0.9, radius: 1.4, to: CENA_DA_CASA_GRANDE, entry: 'porta', label: 'Entrar na casa grande', icon: '🚪' });

  // ------------------------------------------------------------ os sons do lugar, e o quadro que abre perto da casa grande
  let som = 0, perto = false;
  return {
    update(dt) {
      const g: GameAPI = w.game, p = g.playerPosition();
      if ((som -= dt) <= 0) { som = 1.15; const r = doRio(p.x, p.z).fora, q = Math.min(Math.hypot(p.x - 3.2, p.z + 33), 9 + Math.hypot(p.x - 1.5, p.z - 38) * 1.5); const n = Math.round(6 - Math.max(0, r) * 0.42), c = Math.round(7 - q * 0.24); if (n >= 1) g.som('rioCorrendo', n); if (c >= 1) g.som('cachoeira', Math.min(6, c)); }
      const agora = Math.abs(p.x - CASA.x) < 14 && p.z < CASA.z + 13.5 && p.z > CASA.z - 8; if (agora !== perto && !g.emCameraDeCena()) { perto = agora; g.setZoom(perto ? 17.5 : 14); }
    },
  };
}
