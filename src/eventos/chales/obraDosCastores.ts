import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { brilhoEmLote } from '../../core/materials';
import type { AguaDoRio } from '../../core/aguaDoRio';
import type { Castor } from '../../entities/bichos/chales/Castor';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { alturaDoDique, coracaoDeGravetos, gravetoSolto, macoDeGravetos } from '../../world/chales/barragem';
import { LUGARES, NIVEL, S, naAgua, noRio } from '../../world/chales/planta';
import { fundir } from '../../world/fundir';
import { Particulas } from '../../world/particulas';
import { hoje } from '../../minigames/rodaDagua';
import { DIA_DO_QUADRO, JA_PERGUNTOU, QUADRO_COMPLETO, avessoNestaPagina } from '../Avesso';
import { A, R, conversa, suave, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';
import { prosaDePerto } from '../aeroporto/prosa';
import { DIQUE_DA_TORA, type TurmaDosCastores } from './castores';
import type { PedidoNosChales } from './pedidoDoDia/noResort';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/**
 * A OBRA DOS CASTORES: conversar com a família e ajudar na barragem. O Seu Toco grita "madeira!" e a árvore não cai; a
 * Dona Tora pede cinco gravetos, que ficam espalhados pela mata; com os cinco, a família termina a obra, põe um coração
 * de gravetos em cima dela e bate o rabo — e os dois viram padrinhos da barragem.
 *
 * As falas e os nomes são PROVISÓRIOS (minhas, até o Renan mandar as dele).
 */
export const TOCO = 'Seu Toco', TORA = 'Dona Tora', GRAVETINHO = 'Gravetinho';
export const OBRA = { pedida: 'chales:obra-pedida', graveto: (i: number) => `chales:graveto-${i}`, pronta: 'chales:obra-pronta' } as const;
/** onde estão os cinco gravetos: perto de coisas que valem a visita */
export const GRAVETOS: ReadonlyArray<readonly [number, number]> = [[-18.0, 24.6], [15.8, 3.2], [-20.6, -16.8], [27.6, 4.8], [12.4, -23.6]];

/** a dupla de pé na beira, do lado da Dona Tora: [x, z] de cada um */
const naBeira = (ds: number, fora: number): readonly [number, number] => { const s = S.barragem + ds, p = noRio(s), q = naAgua(s, p.meia + fora); return [q.x, q.z]; };

export function obraDosCastores(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio; turma: TurmaDosCastores; agua: AguaDoRio; arvore: THREE.Object3D; pedido: PedidoNosChales }): { update(dt: number): void } {
  const { cam, t, turma, agua, pedido } = o, g0 = w.game, { toco, tora, gravetinho } = turma, dePe = o.arvore.getObjectByName('de-pe');
  const catados = (g: GameAPI): number => GRAVETOS.filter((_q, i) => g.flag(OBRA.graveto(i))).length;
  const folhas = new Particulas(40, 0.1, 1, 4); folhas.malha.userData.semSombra = true; w.root.add(folhas.malha);

  // ------------------------------------------------------------ o Seu Toco e a árvore que cai amanhã
  const T = { x: toco.x, z: toco.z }, giroDoToco = toco.group.rotation.y;
  const comOToco = { bicho: toco, x: T.x, z: T.z, rosto: 0.95, giro: giroDoToco, frente: -0.75, lado: 1 as const, recuo: 3.7, longe: 1.2 };
  const madeira = async (g: GameAPI): Promise<void> => {
    await conversa(g, [[TOCO, 'Afasta, que essa vem.']]);
    toco.conversando = false; toco.tarefa = 'acenar';
    const R0 = LUGARES.roendo; void cam.ir({ de: new THREE.Vector3(R0.x + 3.3, 1.05, R0.z + 3.9), para: new THREE.Vector3(R0.x - 0.5, 1.5, R0.z + 0.3), fov: 52 }, 1.1);
    const grito = g.say(['MADEIRAAAAA!'], TOCO); g.som('roer');
    await t.durante(2.4, (k) => { if (dePe) { const q = Math.sin(k * 16) * (1 - k) * 0.07; dePe.rotation.set(q * 0.5, 0, q); } if (Math.random() < 0.3 * (1 - k)) folhas.emitir({ x: R0.x + (Math.random() - 0.5) * 1.4, y: 2.7 + Math.random() * 0.6, z: R0.z + (Math.random() - 0.5) * 1.4, vx: (Math.random() - 0.5) * 0.5, vy: -0.3, vz: (Math.random() - 0.5) * 0.5, vida: 3, tamanho: 0.045, cor: Math.random() < 0.5 ? P.betulaFolha : P.leafMid, gravidade: 0.7, arrasto: 0.6, balanco: 0.5 }); });
    if (dePe) dePe.rotation.set(0, 0, 0);
    await grito; await t.esperar(1.6);
    toco.tarefa = 'pensar'; await conversa(g, [[TOCO, '…'], [TOCO, 'É amanhã.'], [A, 'A gente volta amanhã, então.'], [TOCO, 'Eu venho falando isso desde março.']]);
    toco.tarefa = 'roer';
  };
  const outrasDoToco: ReadonlyArray<readonly Fala[]> = [
    [[TOCO, 'Trinta anos nesse ramo.'], [A, 'Ramo.'], [TOCO, 'Ramo, galho, tronco. O que vier.'], [R, 'Ele nem percebeu.']],
    [[R, 'Não dói o dente?'], [TOCO, 'Dói se eu parar. Dente de castor não para de crescer.'], [A, 'Então o senhor TEM que roer?'], [TOCO, 'É o único serviço em que folga dá trabalho.']],
    [[A, 'E a árvore, Seu Toco?'], [TOCO, 'Hoje ela balançou.'], [R, 'Foi o vento.'], [TOCO, 'O vento e EU.']],
  ];
  let vezDoToco = 0;
  w.interact({
    id: 'chales:toco', x: T.x - 0.9, z: T.z + 0.75, radius: 1.7, label: 'Falar com o castor de capacete', icon: '🪵', highlight: toco.group,
    onInteract: async (g) => prosaDePerto(g, cam, comOToco, async () => {
      if (await pedido.conversar(g, 'toco', toco)) return;
      if (!g.flag('chales:conheceu-o-toco')) {
        await conversa(g, [[TOCO, 'Bom dia, bom dia. Capacete todo mundo? Não? Então fica desse lado aqui.'], [A, 'O senhor vai derrubar essa árvore com o DENTE?'], [TOCO, 'Com o que mais, menino?'], [R, 'Faz sentido.']]);
        await madeira(g); g.setFlag('chales:conheceu-o-toco'); return;
      }
      await conversa(g, outrasDoToco[vezDoToco++ % outrasDoToco.length]);
    }),
  });

  // ------------------------------------------------------------ a Dona Tora e os cinco gravetos
  const D = DIQUE_DA_TORA, giroDaTora = tora.group.rotation.y, [a, b] = [naBeira(D.d - 1.5, 0.45), naBeira(D.d - 2.5, 0.6)] as const;
  const olho = naAgua(S.barragem + D.d - 3.7, D.l - 1.9), meio = naAgua(S.barragem + D.d - 0.95, D.l + 0.75);
  const comATora = { bicho: tora, x: tora.x, z: tora.z, rosto: 0.9, giro: giroDaTora, frente: 0, lado: 1 as const, dupla: [a, b] as const, olham: [tora.x - 0.5, tora.z - 0.7] as const, tomada: { de: [olho.x, 1.15, olho.z] as const, para: [meio.x, 0.62, meio.z] as const, fov: 50 } };
  const falas = async (g: GameAPI): Promise<void> => {
    if (!g.flag(OBRA.pedida)) {
      await conversa(g, [[TORA, 'Oi, meus amores! Não repara a bagunça, a casa tá em obra.'], [A, 'A casa?'], [TORA, 'O rio, meu bem. Isso aqui era uma correnteza brava. A gente fez a barragem e virou lago.'], [R, 'Vocês fizeram esse lago INTEIRO?'], [TORA, 'Com o dente e com o rabo.']]);
      tora.bater(); await t.esperar(0.7);
      await conversa(g, [[TORA, 'Só falta fechar um vãozinho. Mas o Toco tá há três dias na mesma árvore.'], [TOCO, 'EU OUVI!'], [TORA, 'Era pra ouvir. Vocês não me catam cinco gravetos por aí, não?']]);
    } else await conversa(g, [[TORA, 'E os meus gravetos?']]);
    const q = await g.ask('Catar cinco gravetos para a Dona Tora?', ['Deixa com a gente!', 'Depois, Dona Tora']);
    if (q !== 0) { await conversa(g, [[TORA, 'Sem pressa. Rio não acaba.']]); return; }
    g.setFlag(OBRA.pedida); g.som('confirma');
    await conversa(g, [[TORA, 'Olha perto dos troncos caídos, da fogueira, atrás dos chalés… e lá em cima, no cais da cachoeira.'], [A, 'Renan, a gente veio de férias e arrumou um emprego.'], [R, 'E sem dente pra isso.']]);
  };
  const outrasDaTora: ReadonlyArray<readonly Fala[]> = [
    [[TORA, 'Olha os meus padrinhos!'], [A, 'E a barragem, tá de pé?'], [TORA, 'Barragem com padrinho não cai.']],
    [[TORA, 'O segredo é o barro. Barro, graveto, barro, graveto.'], [R, 'Que nem lasanha.'], [TORA, 'Que nem o quê?'], [A, 'Deixa. Ele tá com fome.']],
    [[A, 'A senhora descansa quando?'], [TORA, 'Quando o rio parar.'], [R, 'E ele para?'], [TORA, 'Nunca parou. Mas eu olho todo dia.']],
  ];
  let vezDaTora = 0;

  // ---- os gravetos na mata, e o maço que cresce na mão de quem joga
  const soltos = GRAVETOS.map(([x, z], i) => { const q = w.add(w.place(fundir(gravetoSolto(i + 1)), x, 0, z, i * 1.3)); q.visible = false; return q; });
  // um brilhinho pulsando em cima de cada um: graveto no meio da mata ninguém acharia
  const brilhos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vagaLume, 0.7), GRAVETOS.length), M = new THREE.Matrix4(), cor = new THREE.Color(); brilhos.frustumCulled = false; brilhos.userData.semSombra = true; w.root.add(brilhos); let relogio = 0;
  const naMao = (g: GameAPI): void => { const n = catados(g), mostra = n > 0 && !g.flag(OBRA.pronta); for (const id of [g.playerId(), g.companionId()]) g.segurarNaCena(id, null); if (mostra) g.segurarNaCena(g.playerId(), macoDeGravetos(n), 'upright'); };
  const pegar = soltos.map((q, i) => w.interact({
    id: `chales:graveto-${i}`, x: GRAVETOS[i][0], z: GRAVETOS[i][1], radius: 1.4, label: 'Pegar o graveto', icon: '🪵', highlight: q, priority: 3,
    onInteract: async (g) => {
      g.setFlag(OBRA.graveto(i)); q.visible = false; g.som('pegar'); naMao(g); const n = catados(g);
      g.toast(n < GRAVETOS.length ? `Graveto ${n} de ${GRAVETOS.length}` : 'Os cinco! Leva pra Dona Tora', '🪵');
      const f: Fala | undefined = ([[R, 'Esse é dos bons.'], [A, 'Esse tem até folhinha.'], [R, 'Eu tô ficando bom nisso.'], [A, 'Será que castor aceita estagiário?'], [R, 'Cinco! A gente é praticamente castor.']] as const)[n - 1];
      if (f) await conversa(g, [f]);
    },
  }));

  // ---- o coração em cima da barragem, e a obra ficando pronta
  const C = { l: 2.65, d: -0.25 }, noDique = (l: number, d: number): THREE.Vector3 => { const q = naAgua(S.barragem - 1.1 * (1 - Math.min(1, l / 8.5) ** 2) + d, l); return new THREE.Vector3(q.x, alturaDoDique(l), q.z); };
  const coracao = w.add(coracaoDeGravetos()), pc = noDique(C.l, C.d + 0.3); coracao.position.set(pc.x, pc.y + 0.22, pc.z); coracao.rotation.y = 0.55; coracao.scale.setScalar(1.3); coracao.visible = false;
  const lugares = [0, 1].map(() => { const q = new THREE.Object3D(); w.root.add(q); return q; });
  const terminar = async (g: GameAPI): Promise<void> => {
    await conversa(g, [[A, 'Cinco gravetos, Dona Tora!'], [TORA, 'Olha só! Nem o Toco traz tão depressa.'], [TOCO, 'EU OUVI!'], [GRAVETINHO, 'Posso pôr o último? Posso? Posso?']]);
    await g.escurecerTela(true); g.som('martelo');
    g.setFlag(OBRA.pronta); naMao(g); coracao.visible = true; turma.soltar(false);
    // a família em cima do dique, de frente para o lago
    const p = noRio(S.barragem), frente = Math.atan2(-p.tx, -p.tz), antes = [toco, tora, gravetinho].map((c) => ({ c, p: c.group.position.clone(), giro: c.group.rotation.y, tarefa: c.tarefa }));
    const postos: ReadonlyArray<readonly [Castor, number, number]> = [[toco, C.l - 1.0, -0.15], [gravetinho, C.l, -0.5], [tora, C.l + 1.0, -0.15]];
    for (const [c, l, d] of postos) { c.pararDeEncarar(); c.conversando = false; c.tarefa = 'esperar'; c.group.position.copy(noDique(l, d)); c.group.rotation.y = frente + 0.12; }
    gravetinho.galhoNaBoca.visible = false;
    // (e os dois também, no pedaço da Dona Tora: os cinco em cima da obra)
    for (const [i, l] of [5.55, 6.35].entries()) { const q = noDique(l, -0.1); lugares[i].position.copy(q); lugares[i].rotation.y = frente + 0.12; } g.ridePlayer(lugares[0], new THREE.Vector3(), 1, 0); g.rideCompanion(lugares[1], new THREE.Vector3(), 1, 0);
    const de = naAgua(S.barragem - 7.2, 2.0), emPe = naAgua(S.barragem - 6.8, 1.2), para = noDique(4.05, 0); cam.cortar({ de: new THREE.Vector3(de.x, 1.35, de.z), deEmPe: new THREE.Vector3(emPe.x, 1.35, emPe.z), para: new THREE.Vector3(para.x, 0.9, para.z), fov: 46, fovEmPe: 66 });
    await t.esperar(1.2); await g.escurecerTela(false);
    await conversa(g, [[TORA, 'Pronto. Agora sim.'], [GRAVETINHO, 'Eu que pus o último!'], [TOCO, 'Ficou no prumo. Rabo, família!']]);
    // as rabadas: uma de cada, e as três juntas
    for (const [i, quem] of ([[toco], [gravetinho], [tora], [toco, gravetinho, tora], [toco, gravetinho, tora]] as const).entries()) { for (const c of quem) { c.bater(); agua.marola(c.x + Math.sin(frente) * 1.1, c.z + Math.cos(frente) * 1.1, 0.7); } if (i >= 3) { g.comemorar('jogador'); g.comemorar('parceiro'); } g.som('raboNoBarro', i); await t.esperar(i < 2 ? 0.5 : 0.62); }
    for (const c of [toco, tora, gravetinho]) c.tarefa = 'feliz';
    await conversa(g, [[TORA, 'Toda barragem tem padrinho. A nossa agora tem dois.'], [A, 'Renan. A gente é padrinho de uma BARRAGEM.'], [R, 'É o cargo mais alto que eu já tive.'], [TOCO, 'Só não paga nada.']]);
    await g.escurecerTela(true);
    for (const q of antes) { q.c.group.position.copy(q.p); q.c.group.rotation.y = q.giro; q.c.tarefa = q.tarefa; } turma.soltar(true); g.releasePlayer(a[0], a[1], 0); g.releaseCompanion(b[0], b[1], 0); g.lockPlayer(true);
    await t.esperar(0.3); await g.escurecerTela(false);
    g.unlock({ id: 'chales-barragem', title: 'Padrinhos da barragem', place: NOME_DO_RESORT, note: 'Cinco gravetos, três rabadas e um coração em cima do dique. A obra mais importante das férias.', icon: '🦫' });
  };
  w.interact({
    id: 'chales:tora', x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, radius: 1.7, label: 'Falar com a castora do lenço', icon: '🦫', highlight: tora.group,
    onInteract: async (g) => prosaDePerto(g, cam, comATora, async () => {
      tora.encarar(a[0] * 0.3 + olho.x * 0.7, a[1] * 0.3 + olho.z * 0.7); // três-quartos: o rosto para eles e para a câmera
      if (await pedido.conversar(g, 'tora', tora)) return;
      if (g.flag(OBRA.pronta)) await conversa(g, outrasDaTora[vezDaTora++ % outrasDaTora.length]);
      else if (!g.flag(OBRA.pedida)) await falas(g);
      else if (catados(g) < GRAVETOS.length) await conversa(g, [[TORA, catados(g) === 0 ? 'Achou algum? Olha perto dos troncos caídos.' : `Já são ${catados(g)}! Falta ${GRAVETOS.length - catados(g) === 1 ? 'um só' : `${['', '', 'dois', 'três', 'quatro'][GRAVETOS.length - catados(g)]}`}.`]]);
      else await terminar(g);
    }),
  });

  // ------------------------------------------------------------ o Gravetinho vem quando chamam
  const PR = LUGARES.prainha, s0 = S.remanso - 3.2, beira = noRio(s0), perto = naAgua(s0, -(beira.meia - 1.15)), gente = [naAgua(s0 - 0.35, -(beira.meia + 0.35)), naAgua(s0 + 0.75, -(beira.meia + 0.35))] as const; void PR;
  let vezDoFilhote = 0;
  const chamar = async (g: GameAPI): Promise<void> => {
    if (pedido.escondido()) { g.som('assobio'); await conversa(g, [[A, 'GRAVETINHO!'], [GRAVETINHO, 'O GRAVETINHO NÃO TÁ!'], [R, 'Ele respondeu.'], [A, 'De onde veio?']]); return; }
    g.lockPlayer(true); const G = gravetinho.group;
    const paraEle = (q: { x: number; z: number }): number => Math.atan2(perto.x - q.x, perto.z - q.z); g.releasePlayer(gente[0].x, gente[0].z, paraEle(gente[0])); g.releaseCompanion(gente[1].x, gente[1].z, paraEle(gente[1])); g.lockPlayer(true); g.holdCompanion(perto.x, perto.z); g.mirarJogador({ x: perto.x, z: perto.z });
    g.som('assobio'); turma.soltar(false); gravetinho.tarefa = 'nadar'; gravetinho.galhoNaBoca.visible = false;
    const de = G.position.clone(), dist = Math.hypot(de.x - perto.x, de.z - perto.z), giro0 = G.rotation.y, vai = Math.atan2(perto.x - de.x, perto.z - de.z), dg = Math.atan2(Math.sin(vai - giro0), Math.cos(vai - giro0));
    const olha = naAgua(s0 + 2.3, -(beira.meia - 4.1)), alvo = naAgua(s0 + 0.15, -(beira.meia - 0.35)); void cam.ir({ de: new THREE.Vector3(olha.x, 0.85, olha.z), para: new THREE.Vector3(alvo.x, 0.34, alvo.z), fov: 46 }, 1.6);
    await t.durante(Math.min(6, 1.2 + dist / 2.6), (k) => { const q = suave(k); G.position.set(de.x + (perto.x - de.x) * q, NIVEL.alto, de.z + (perto.z - de.z) * q); G.rotation.y = giro0 + dg * Math.min(1, k * 5); agua.rastro(0, G.position.x, G.position.z, G.rotation.y, 0.8 * Math.sin(k * Math.PI), 0.9); });
    const olhar = Math.atan2((gente[0].x + olha.x) / 2 - perto.x, (gente[0].z + olha.z) / 2 - perto.z), g1 = G.rotation.y, d2 = Math.atan2(Math.sin(olhar - g1), Math.cos(olhar - g1)); await t.durante(0.5, (k) => { G.rotation.y = g1 + d2 * suave(k); G.position.y = NIVEL.alto + 0.13 * suave(k); });
    agua.rastro(0, 0, 0, 0, 0, 0);
    if (avessoNestaPagina() && g.flag(QUADRO_COMPLETO) && !g.flag(JA_PERGUNTOU) && Number(hoje().replace(/-/g, '')) > g.stat(DIA_DO_QUADRO)) {
      g.setFlag(JA_PERGUNTOU); await conversa(g, [[GRAVETINHO, 'Vocês também escutam os cogumelos?'], [R, 'Escutar o quê?'], [GRAVETINHO, 'O meu chaveiro de cogumelo não escuta nada. O de vocês escuta?'], [A, 'Chaveiro não escuta, Gravetinho.'], [GRAVETINHO, 'O meu não. Por isso que eu perguntei.']]);
    } else if (await pedido.conversar(g, 'gravetinho', gravetinho)) { /* (a conversa do dia já foi) */ } else if (!g.flag('chales:conheceu-o-gravetinho')) {
      await conversa(g, [[GRAVETINHO, 'Agora eu tô de folga da recepção. Eu sei ficar DEZ MINUTOS embaixo d’água!'], [A, 'Mentira. Mostra!']]);
      agua.marola(G.position.x, G.position.z, 0.8); g.som('ploft'); const x = G.position.x, z = G.position.z;
      await t.durante(0.45, (k) => { G.position.y = NIVEL.alto + 0.13 - 0.88 * suave(k); }); for (let i = 0; i < 4; i++) { await t.esperar(0.7); agua.marola(x + (Math.random() - 0.5) * 0.3, z + (Math.random() - 0.5) * 0.3, 0.22); g.som('gluglu'); }
      g.som('tibum', 1); agua.marola(x, z, 0.9); await t.durante(0.35, (k) => { G.position.y = NIVEL.alto - 0.75 + 0.88 * suave(k); });
      await conversa(g, [[GRAVETINHO, 'Deu?'], [R, 'Deu quatro segundos.'], [GRAVETINHO, 'É a boinha, ela puxa. E foi um quatro MUITO comprido.']]); g.setFlag('chales:conheceu-o-gravetinho');
    } else await conversa(g, ([[[GRAVETINHO, 'O meu pai disse que o meu dente vai crescer até o chão.'], [A, 'Vai nada!'], [GRAVETINHO, 'Vai! Se eu não escovar com pau.']], [[GRAVETINHO, 'Vocês vão descer o rio de novo?'], [R, 'Se o Ari deixar.'], [GRAVETINHO, 'Eu empurro. Cobro um graveto.']], [[GRAVETINHO, 'Adivinha quantos gravetos cabem na minha boca.'], [A, 'Um?'], [GRAVETINHO, 'COMO VOCÊ SABIA?']]] as const)[vezDoFilhote++ % 3]);
    gravetinho.receberCarinho(); g.som('coracao'); await t.esperar(1.0);
    g.mirarJogador(null); turma.soltar(true); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  };
  w.interact({ id: 'chales:gravetinho', x: (gente[0].x + gente[1].x) / 2, z: (gente[0].z + gente[1].z) / 2, radius: 1.8, label: 'Chamar o Gravetinho', icon: '⛵', onInteract: chamar });

  let primeiro = true;
  return {
    update(dt) {
      if (primeiro) { primeiro = false; naMao(g0); }
      folhas.update(dt); const pedida = g0.flag(OBRA.pedida), pronta = g0.flag(OBRA.pronta); if (pronta) coracao.visible = true;
      relogio += dt; brilhos.visible = pedida && !pronta;
      soltos.forEach((q, i) => { const tem = pedida && !pronta && !g0.flag(OBRA.graveto(i)); q.visible = tem; pegar[i].enabled = tem; if (brilhos.visible) { brilhos.setMatrixAt(i, M.makeScale(0.8, 0.8, 0.8).setPosition(q.position.x, 0.22, q.position.z)); brilhos.setColorAt(i, cor.setScalar(tem ? 0.45 + 0.4 * Math.sin(relogio * 2.6 + i * 1.7) : 0)); } });
      if (brilhos.visible) { brilhos.instanceMatrix.needsUpdate = true; brilhos.instanceColor!.needsUpdate = true; }
    },
  };
}
