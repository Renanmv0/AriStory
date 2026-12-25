import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import type { Capy } from '../../../entities/bichos/Capy';
import type { Interactable } from '../../../world/Interactable';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { MALA_DO_CAPY, folhetoMolhado, laranjaComFolha, patoSubstituto } from '../../../world/aeroporto/coisasDoCapy';
import { sombrasDeContato } from '../../../world/furniture';
import { fundir } from '../../../world/fundir';
import { A, CameraDePerto, R, conversa, relogio, suave, type Fala, type Tomada } from '../ajudantes';
import { viagemNestaPagina } from '../../ViagemDosBebitos';
import { C, COCURUTO, MalaPuxada, PATO, V, pular } from './coisas';
import { CAPY_CONVIDOU, VIU_A_CADEIRA, oPatoTrabalha, ondeEstaOCapy } from './fase';

/**
 * O CONVITE, no clube: o Capy desceu da cadeira, de camisa de laranjinha, brigando com uma mala que não fecha. Fora da
 * conversa ele fica nisso (pula na tampa, ela segura um instante e joga ele de volta). Na conversa a mala fecha com os três
 * pulando juntos, ele convida os dois e vai embora puxando a mala; na cadeira fica o PATO DE BORRACHA, com o apito.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
/** onde ele arruma a mala: no vão entre a cadeira, a arquibancada e a borda da piscina */
const SITIO = { x: 7.35, z: -9.75, mala: { x: 8.2, z: -9.75 }, dupla: [[9.35, -9.5], [10.15, -9.3]], olham: [8.1, -8.0] } as const;
const TOPO = MALA_DO_CAPY.alto - 0.03;
const CICLO = 6.4;

export interface FeriasNoClube { /** ele está no posto de sempre? (a conversa do salva-vidas só vale com ele lá) */ noPosto: boolean; /** as falas a mais de quem voltou das férias */ falasDaVolta: readonly string[] }

export function asFeriasNoClube(w: WorldBuilder, o: { capy: Capy; cadeira: { x: number; z: number }; altura: number; falar: Interactable }): FeriasNoClube {
  const g0 = w.game, { capy, cadeira, falar } = o, onde = ondeEstaOCapy(g0), sem: FeriasNoClube = { noPosto: true, falasDaVolta: [] };
  if (!viagemNestaPagina() || (onde === 'cadeira' && !oPatoTrabalha(g0))) return sem;
  const t = relogio(w), cam = new CameraDePerto(g0, t);

  // ================================================================== o substituto
  const pato = patoSubstituto(), corpoDoPato = fundir(pato.group); w.add(corpoDoPato); corpoDoPato.visible = false;
  const noAlto = onde !== 'cadeira', P = noAlto ? { x: cadeira.x, y: o.altura, z: cadeira.z - 0.02 } : { x: cadeira.x + 1.15, y: 0, z: cadeira.z + 0.55 };
  corpoDoPato.position.set(P.x, P.y, P.z); corpoDoPato.rotation.y = noAlto ? 0 : 0.5;
  const fuic = async (g: GameAPI): Promise<void> => { g.som('patoDeBorracha'); await t.durante(0.34, (k) => pato.apertar(Math.sin(k * Math.PI))); pato.apertar(0); };
  const DO_PATO: ReadonlyArray<(g: GameAPI) => Promise<void>> = [
    async (g) => { await conversa(g, [[R, 'Tudo tranquilo na piscina?'], [PATO, '…']]); await fuic(g); await conversa(g, [[A, 'Ele disse que sim.']]); },
    async (g) => { await conversa(g, [[A, 'Posso correr na borda? Só um pouquinho.'], [PATO, '…'], [A, 'Tá bom, tá bom! Não corro.'], [R, 'Ele impõe respeito.']]); },
    async (g) => { await conversa(g, [[R, 'Ele ainda não piscou.'], [A, 'Nem eu.'], [R, 'Você piscou agora.'], [A, 'Foi reflexo do sol.']]); await fuic(g); },
  ];
  let vez = 0; const comOPato = w.interact({
    id: 'clube:pato', x: cadeira.x + 1.4, z: cadeira.z + 0.9, radius: 2.0, label: 'Falar com o substituto', icon: '🦆', highlight: corpoDoPato,
    onInteract: async (g) => {
      g.lockPlayer(true); try { await cam.ir({ de: V(P.x + 0.95, P.y + 0.86, P.z + 2.3), para: V(P.x + 0.06, P.y + 0.42, P.z), fov: 40, fovEmPe: 50 }, 1.1); await DO_PATO[vez++ % DO_PATO.length](g); } finally { await cam.voltar(); g.lockPlayer(false); }
    },
  });
  comOPato.enabled = false;
  const contratar = (): void => { corpoDoPato.visible = true; comOPato.enabled = noAlto; };

  if (onde === 'cadeira') { // voltou: o pato ficou de ajudante, no pé da cadeira
    contratar(); w.blockCircle(P.x, P.z, 0.34); return { noPosto: true, falasDaVolta: ['O pato foi efetivado. Faz o turno da noite.', 'Voltei descansado. Contei só até três hoje.', 'Lá o rio passa sozinho. Aqui alguém tem que olhar.'] };
  }
  falar.enabled = false; capy.aoSoar = null;
  if (onde !== 'arrumando') { capy.group.visible = false; contratar(); return { noPosto: false, falasDaVolta: [] }; }

  // ================================================================== arrumando a mala
  const p = capy.group.position, puxada = new MalaPuxada(w, capy), { mala } = puxada, M = SITIO.mala, chao = V(SITIO.x, 0, SITIO.z), emCima = V(M.x, TOPO, M.z), voadora = laranjaComFolha();
  const sombra = sombrasDeContato([{ x: M.x, y: 0.02, z: M.z, largura: 0.95, fundura: 0.7, giro: 0 }]); w.add(sombra);
  capy.vestir('ferias'); capy.entrarEmServico(); capy.laranja!.visible = false; voadora.visible = false; w.add(voadora); p.copy(chao); capy.group.rotation.y = Math.PI / 2; puxada.por(M.x, M.z); mala.abrir(0.75);
  w.blockBox(M.x - 0.35, M.z, 0.95, 0.36); const corpos = w.colliders[w.colliders.length - 1];
  let emCena = false, ciclo = 0, tampa = 0.75, treme = 0;
  /** sozinho: olha a mala, pula em cima, ela segura um instante e joga ele de volta */
  const teimar = (dt: number): void => {
    const antes = ciclo; ciclo = (ciclo + dt) % CICLO; const c = ciclo, foi = (x: number): boolean => antes < x && c >= x, perto = Math.hypot(g0.playerPosition().x - p.x, g0.playerPosition().z - p.z) < 9;
    const voo = (k: number, ida: boolean): void => { p.lerpVectors(ida ? chao : emCima, ida ? emCima : chao, k); p.y += (ida ? 0.42 : 0.55) * 4 * k * (1 - k); };
    if (c < 2.6) { p.copy(chao); tampa += (0.75 - tampa) * Math.min(1, dt * 9); } else if (c < 3.05) voo((c - 2.6) / 0.45, true); else if (c < 4.7) { p.copy(emCima); const u = c - 3.05; tampa = 0.17 + Math.abs(Math.sin(u * 7.5)) * 0.12 * Math.exp(-u * 0.6) + THREE.MathUtils.smoothstep(u, 1.2, 1.65) * 0.1; p.y += tampa * 0.2; } else if (c < 5.2) { voo((c - 4.7) / 0.5, false); tampa = 0.75 + Math.sin((c - 4.7) * 12.5) * 0.25; } else { p.copy(chao); tampa += (0.75 - tampa) * Math.min(1, dt * 9); }
    capy.group.rotation.y = Math.PI / 2 + (c > 5.2 ? Math.sin((c - 5.2) * 2.6) * -0.55 : 0); mala.abrir(tampa);
    if (perto && foi(3.05)) g0.som('quicar'); if (perto && foi(4.7)) g0.som('ploft');
  };
  w.onUpdate((dt) => { if (!emCena) teimar(dt); puxada.update(); if (treme > 0) { treme = Math.max(0, treme - dt); mala.group.rotation.z = Math.sin(treme * 60) * 0.03 * treme; } });

  // quem acompanha repara primeiro, de longe
  let avisou = g0.flag(VIU_A_CADEIRA), antes = { x: 0, z: 0 };
  w.onUpdate(() => { if (avisou || emCena) return; const q = g0.playerPosition(), anda = Math.hypot(q.x - antes.x, q.z - antes.z) > 0.005; antes = { x: q.x, z: q.z }; if (!anda || g0.emDialogo() || Math.hypot(q.x - cadeira.x, q.z - cadeira.z) > 13) return; avisou = true; g0.setFlag(VIU_A_CADEIRA); g0.toast('O Capy desceu da cadeira! Ele nunca desce da cadeira.', '🧳'); });

  // ================================================================== a cena
  const T = {
    todos: { de: V(8.1, 1.2, -5.85), para: V(8.7, 0.72, -9.75), fov: 42, fovEmPe: 75 }, emCima: { de: V(7.5, 1.12, -7.5), para: V(7.75, 0.66, -9.75), fov: 40, fovEmPe: 64 }, ele: { de: V(7.7, 0.92, -7.55), para: V(7.72, 0.42, -9.75), fov: 42, fovEmPe: 63 }, dois: { de: V(8.6, 1.42, -7.15), para: V(9.78, 1.12, -9.5), fov: 42, fovEmPe: 52 },
    ceu: { de: V(7.9, 0.75, -6.7), para: V(7.75, 2.5, -9.75), fov: 58, fovEmPe: 70 }, pato: { de: V(cadeira.x + 1.5, o.altura + 0.5, cadeira.z + 3.4), para: V(cadeira.x + 0.1, o.altura + 0.38, cadeira.z), fov: 36, fovEmPe: 46 }, saida: { de: V(5.6, 1.7, -4.4), para: V(5.2, 0.7, -10.6), fov: 52, fovEmPe: 66 },
  } satisfies Record<string, Tomada>;
  const por = (g: GameAPI): void => { const [a, b] = SITIO.dupla, [ox, oz] = SITIO.olham, giro = (q: readonly number[]): number => Math.atan2(ox - q[0], oz - q[1]); g.freeCompanion(); g.releasePlayer(a[0], a[1], giro(a)); g.releaseCompanion(b[0], b[1], giro(b)); g.lockPlayer(true); g.holdCompanion(ox, oz); };
  const corta = async (g: GameAPI, q: Tomada, falas: readonly Fala[]): Promise<void> => { cam.cortar(q); await conversa(g, falas); };
  /** a tampa salta e uma laranja sobe, sobe, e desce certinho na cabeça dele */
  const aLaranja = async (g: GameAPI): Promise<void> => {
    await pular(t, capy, emCima); g.som('quicar'); await t.durante(0.8, (k) => { tampa = 0.75 - 0.6 * suave(Math.min(1, k * 2.2)); mala.abrir(tampa); p.y = TOPO + tampa * 0.2; }); await conversa(g, [[C, 'Quase.']]);
    g.som('ploft'); const cabeca = V(chao.x, COCURUTO.y, chao.z + COCURUTO.frente), de = V(M.x, 0.4, M.z); voadora.visible = true; voadora.position.copy(de);
    void t.durante(0.3, (k) => { tampa = 0.15 + k * 0.85; mala.abrir(tampa); }); void cam.ir(T.ceu, 0.55); void pular(t, capy, chao, 0.5, 0.5).then(() => { capy.encarar(chao.x, chao.z + 5); });
    await t.durante(1.75, (k) => { voadora.position.lerpVectors(de, cabeca, k); voadora.position.y += 2.5 * 4 * k * (1 - k); voadora.rotation.set(k * 9, k * 5, 0); if (k > 0.55 && k < 0.6) void cam.ir(T.ele, 0.62); capy.group.rotation.y += (0 - capy.group.rotation.y) * 0.2; });
    voadora.visible = false; capy.group.rotation.y = 0; capy.laranja!.visible = true; g.som('ploc'); await t.durante(0.3, (k) => { capy.group.scale.y = 1 - Math.sin(k * Math.PI) * 0.07; }); capy.group.scale.y = 1; await t.esperar(0.7);
  };
  const convite = w.interact({
    id: 'clube:capy-de-ferias', x: 7.9, z: -8.75, radius: 2.1, label: 'Falar com o Capy', icon: '🧳', highlight: capy.group, priority: 1,
    onInteract: async (g) => {
      emCena = true; convite.enabled = false; avisou = true; g.setFlag(VIU_A_CADEIRA); por(g); p.copy(chao); tampa = 0.75; mala.abrir(tampa); capy.group.rotation.y = 0.35; capy.encarar(9.6, -8.4);
      await cam.ir(T.todos, 1.3); const novo = !g.flag('capy-conhecido');
      await conversa(g, novo ? [[A, 'Moço, precisa de ajuda com essa mala?'], [C, 'Capy, salva-vidas. Hoje, só Capy.']] : [[A, 'Capy? Você DESCEU da cadeira!'], [C, 'Desci.'], [R, 'Aconteceu alguma coisa na piscina?'], [C, 'Nada. Faz nove anos que não acontece nada.']]);
      if (novo) { g.setFlag('capy-conhecido'); g.unlock({ id: 'salva-vidas-do-clube', title: 'O Capy da piscina', place: 'Clube', note: 'O salva-vidas: uma capivara de regata vermelha e apito, na cadeira alta, varrendo a piscina de um lado ao outro o dia inteiro.', icon: '🛟' }); }
      await corta(g, T.ele, [[C, 'Hoje eu tirei férias.']]); await corta(g, T.dois, [[A, 'FÉRIAS! Pra onde?']]); await corta(g, T.ele, [[C, 'Um lugar com rio, cachoeira e ofurô.']]); await corta(g, T.dois, [[R, 'Capy… isso é tudo água.']]); await corta(g, T.ele, [[C, 'É.'], [C, 'Mas não é MINHA água.']]);
      cam.cortar(T.todos); await conversa(g, [[C, 'Só falta fechar a mala.']]); capy.pararDeEncarar(); capy.group.rotation.y = Math.PI / 2; await aLaranja(g);
      await conversa(g, [[C, '…'], [C, 'Essa vai na cabine.']]); await corta(g, T.dois, [[R, 'O que tem aí dentro?']]); await corta(g, T.ele, [[C, 'Laranja.']]); await corta(g, T.dois, [[A, 'Só laranja?']]); await corta(g, T.ele, [[C, 'E uma toalha.']]);
      // ---- os três juntos
      cam.cortar(T.todos); await conversa(g, [[A, 'Vai todo mundo junto. No três.'], [R, 'No três ou depois do três?'], [A, 'NO três. Um… dois…']]); capy.pararDeEncarar(); capy.group.rotation.y = Math.PI / 2;
      g.comemorar('jogador'); g.comemorar('parceiro'); await pular(t, capy, emCima, 0.5, 0.62); g.som('ploft'); treme = 0.5; void cam.tremer(0.35, 0.8); await t.durante(0.16, (k) => { tampa = 0.75 * (1 - k); mala.abrir(tampa); p.y = TOPO; }); mala.abrir(0); g.som('portaDoBebito', 1); await t.durante(0.4, (k) => { capy.group.rotation.y = Math.PI / 2 * (1 - suave(k)); }); await t.esperar(0.4);
      await conversa(g, [[C, 'Fechou.'], [A, 'A gente é muito bom de mala.']]);
      // ---- o convite
      cam.cortar(T.emCima); await conversa(g, [[C, 'Eu nunca viajei.'], [C, 'Sozinho, eu ia passar as férias contando gente na água.'], [C, 'Vocês eu já sei que nadam.']]);
      await corta(g, T.dois, [[A, 'Renan. Ele tá convidando a gente.'], [R, 'Você tá convidando a gente, Capy?']]); cam.cortar(T.emCima); await conversa(g, [[C, 'O voo é da WMB. A fileira doze está vazia.'], [C, 'Olha onde é.']]);
      g.som('folhear'); await g.lerCarta(folhetoMolhado()); await corta(g, T.dois, [[A, 'Cadê o nome do lugar?']]); cam.cortar(T.todos); await conversa(g, [[C, 'Molhou.'], [R, 'E como chega?'], [C, 'Molhou também.'], [A, 'E como você escolheu?'], [C, 'A foto não molhou.']]);
      const vai = await g.ask('Viajar com o Capy?', ['Vamos!', 'A gente vai pensar']) === 0;
      if (vai) { g.comemorar(g.playerName() === A ? 'jogador' : 'parceiro'); await conversa(g, [[A, 'A GENTE VAI VIAJAR!'], [C, 'Bom. Sem correr.']]); } else await conversa(g, [[R, 'A gente vai pensar, tá?'], [C, 'Pensem no caminho.']]);
      await conversa(g, [[C, 'O aeroporto é de carro, saindo da casa de vocês. É lá que ficam as malas.'], [R, 'E a piscina? Quem fica no seu lugar?'], [C, 'Ele.']]);
      // ---- ele
      contratar(); cam.cortar(T.pato); await t.esperar(1.5); await fuic(g); await t.esperar(0.4); await corta(g, T.dois, [[A, 'Ele é um pato de borracha.']]); await corta(g, T.emCima, [[C, 'Não afunda. Não dorme. Não mexe no celular.']]); await corta(g, T.dois, [[R, 'É o melhor currículo que eu já vi.']]); await corta(g, T.pato, [[C, 'Qualquer coisa, apita.'], [PATO, '…'], [C, 'Ele é mais de olhar.']]);
      // ---- e lá vai ele
      const i = w.colliders.indexOf(corpos); if (i >= 0) w.colliders.splice(i, 1); sombra.visible = false; p.set(6.7, 0, -10.3); capy.group.rotation.y = -Math.PI / 2 - 0.35; puxada.por(7.5, -10.05); puxada.atar(); puxada.update(); cam.cortar(T.saida);
      await conversa(g, [[C, 'Vejo vocês no aeroporto. Bebam água.']]); capy.pararDeEncarar(); void capy.irPara(5.4, -11.15, 1.15).then(() => capy.irPara(-5, -11.15, 1.15)); await t.esperar(2.6); void cam.ir({ de: V(3.4, 1.75, -4.4), para: V(2.0, 0.7, -10.9), fov: 52, fovEmPe: 66 }, 2.4); await t.esperar(2.4);
      await corta(g, T.dois, [[A, 'Renan. Uma capivara chamou a gente pra viajar.'], [R, 'E você já tá escolhendo a mala.'], [A, 'A amarela. Óbvio.']]);
      g.setFlag(CAPY_CONVIDOU); await g.escurecerTela(true); capy.entrarEmServico(); capy.group.visible = false; puxada.esconder(); /* (os dois saem de trás do pergolado, à vista da câmera de sempre) */ g.releasePlayer(6.9, -8.85, -0.6); g.releaseCompanion(7.8, -9.0, -0.6); g.lockPlayer(true); await cam.voltar(0.05); g.freeCompanion(); await g.escurecerTela(false); g.lockPlayer(false);
      g.unlock({ id: 'viagem-convite-do-capy', title: 'Não é minha água', place: 'Clube', note: 'O Capy tirou as primeiras férias em nove anos, chamou a gente pra ir junto e deixou um pato de borracha tomando conta da piscina.', icon: '🍊' });
    },
  });
  return { noPosto: false, falasDaVolta: [] };
}
