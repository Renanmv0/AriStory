import * as THREE from 'three';
import type { Collider, GameAPI } from '../../core/types';
import type { Pibble } from '../../entities/bichos/aeroporto/Pibble';
import { toon } from '../../core/materials';
import { fundir } from '../../world/fundir';
import { BrilhosDeLimpo, GotasSoltas } from '../../world/lavagemDoOnibus';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { BanhoDoPibble, BARRIGA, DEITADO, mesaDoCeo, MESA_DO_CEO, tapeteDoCeo } from '../../world/aeroporto/mesaDoCeo';
import { ritmoDoAeroporto, suave, type CameraDePerto, type Relogio, type Tomada } from './ajudantes';
import { carregarGravados } from '../../audio/gravados';
import { A, conversa, emRoda, PIBBLE, R } from './prosa';
import { dePosto } from './turmaDoSaguao';

/**
 * ================================ A PRESIDÊNCIA DA WMB AIRLINES
 *
 * O Pibble, o filhote CEO (pedido do Renan, 2026-12-22, do meme do "Wash my belly"), espera NO CHÃO, na frente da mesa de
 * diretoria: diz a frase e, sem esperar resposta, toma distância e se joga de cambalhota na BANHEIRA que fica em cima dela
 * (ideia do Renan). Lá dentro, despacha de barriga para cima; quando a dupla vai embora, pula fora e se sacode. A reunião tem uma pauta só, e um dos dois lava: a esponja, a espuma, a perninha
 * que dispara, o chuveirinho, e ele dorme no meio da ata. O nome da companhia e as duas frases dele ("Wash my belly" e
 * "Clean my belly") são do Renan e do meme; as outras
 * falas são provisórias (minhas).
 */
export const CEO = { x: 14.4, z: 0.3 } as const;
const CONHECEU = 'viagem:conheceu-o-pibble', LAVOU = 'viagem:lavou-a-barriga';
/** onde fica quem lava (atrás da mesa, com o rosto para a câmera) e quem faz companhia, do lado da cabeça dele */
const LAVA = { x: -0.2, y: 0.035, z: -0.62 } as const, COMPANHIA = { x: -0.98, z: -0.66 } as const;
/** o posto dele no chão, de onde ele pula, e até onde recua para tomar distância (no quadro da mesa) */
const CHAO = { x: -0.5, z: 0.98, giro: 0.5 } as const, RECUO = { x: -0.95, z: 1.62 } as const;

/** o presidente visita a pista da corrida de carrinho: anda até ela e se deita de barriga para cima no meio do caminho */
export interface PibbleNaPista { pibble: Pibble; /** enxuto, no chão, no posto dele, e só da corrida */ preparar(): void; deitar(x: number, z: number, giro: number): Promise<void>; voltar(): void }

export function montarOCeo(w: WorldBuilder, t: Relogio, cam: CameraDePerto, sombra: (x: number, z: number, lx: number, lz: number, giro?: number) => void): PibbleNaPista {
  const X = CEO.x, Z = CEO.z, L = MESA_DO_CEO.largura, F = MESA_DO_CEO.fundura;
  // ---- o tapete oval, a mesa, o que bloqueia
  const tapete = w.disc(X + 0.1, Z - 0.12, 1, 0xffffff); tapete.material = toon(0xffffff, { decal: true, mapa: tapeteDoCeo() }); tapete.geometry = new THREE.CircleGeometry(1, 72).scale(2.55, 1.8, 1);
  const mesa = w.add(fundir(w.place(mesaDoCeo(), X, 0, Z)));
  w.blockBox(X, Z, L / 2, F / 2); w.blockBox(X + 1.0, Z - 1.05, 0.42, 0.42); w.blockBox(X + 1.86, Z - 0.52, 0.36, 0.28);
  sombra(X, Z, L * 1.12, F * 1.35); sombra(X + 1.0, Z - 1.05, 1.0, 1.0); sombra(X + 1.86, Z - 0.5, 0.9, 0.7);
  const pibble = dePosto<Pibble>(w, 'pibble', X + CHAO.x, Z + CHAO.z, CHAO.giro);
  // o colisor dele anda com ele: em cima da mesa, o chão fica livre
  const corpo: Collider = { kind: 'circle', x: X + CHAO.x, z: Z + CHAO.z, r: 0.2 }; w.colliders.push(corpo);
  const noChao = (sim: boolean): void => { const k = w.colliders.indexOf(corpo); if (sim && k < 0) w.colliders.push(corpo); else if (!sim && k >= 0) w.colliders.splice(k, 1); };
  const banho = new BanhoDoPibble(), brilhos = new BrilhosDeLimpo(18), raiz = new THREE.Group(); raiz.position.set(X, 0, Z); raiz.add(banho.group); brilhos.malha.scale.setScalar(0.3); brilhos.malha.position.set(BARRIGA.x, BARRIGA.y + 0.05, BARRIGA.z); raiz.add(brilhos.malha); w.root.add(raiz); const gotas = new GotasSoltas(110); w.root.add(gotas.malha);
  // quem lava e quem acompanha ficam colados na mesa (montados: a colisão dela os empurraria para trás)
  const ancora = new THREE.Object3D(); ancora.position.set(X, 0, Z); w.root.add(ancora); w.root.userData.pibble = pibble; w.root.userData.banhoDoPibble = banho;
  // ---- de longe: no chão ele olha quem passa e, de vez em quando, PEDE (com a vozinha, se tem alguém perto)
  let ronda = 0, naBanheira = false, saindo = false, exigiu = false, emReuniao = false, dormiu = false, som = 0, visita = 0, banhando: 'nada' | 'esfrega' | 'enxagua' = 'nada';
  w.onUpdate((quadro) => {
    const dt = quadro * ritmoDoAeroporto.vezes; banho.update(dt); brilhos.update(dt); gotas.update(dt);
    pibble.coceguinha += ((banhando === 'esfrega' ? 1 : 0) - pibble.coceguinha) * Math.min(1, dt * 3);
    if (banhando === 'esfrega') { banho.espuma = Math.min(1, banho.espuma + dt * 0.16); som -= dt; if (som <= 0) { som = 0.55; w.game.som('esfrega'); } }
    if (emReuniao || saindo) return;
    ronda += dt; const p = w.game.playerPosition(), q = w.game.companionPosition(), longe = Math.hypot(p.x - X, p.z - Z);
    if (naBanheira) { pibble.tarefa = dormiu ? 'dormir' : 'banho'; const livre = (a: { x: number; z: number }): boolean => Math.hypot(a.x - X - CHAO.x, a.z - Z - CHAO.z) > 1.5; if (ronda > 9 && longe > 3 && livre(p) && livre(q) && !w.game.emCameraDeCena()) void sair(); return; }
    const c = ronda % 9; pibble.tarefa = c > 6 ? 'pedir' : 'esperar'; if (longe < 5) pibble.encarar(p.x, p.z); else pibble.encarar(X + CHAO.x + Math.sin(CHAO.giro) * 5, Z + CHAO.z + Math.cos(CHAO.giro) * 5);
    if (pibble.tarefa === 'pedir') { if (!exigiu && longe < 6 && !w.game.emDialogo()) w.game.som('pibble'); exigiu = true; } else exigiu = false;
  });
  /** o Ramón testando o som: ele pede agora (a boca mexe) e diz onde está, para a câmera achar */
  w.root.userData.pibbleNoTeste = (): THREE.Vector3 => { ronda = 6.05; exigiu = true; pibble.encarar(X + CHAO.x + 0.6, Z + CHAO.z + 5); return pibble.group.getWorldPosition(new THREE.Vector3()); };
  // ---- as tomadas (no quadro da mesa)
  const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(X + x, y, Z + z);
  const tomadas = {
    chao: { de: v(1.5, 1.55, 3.2), para: v(-0.7, 0.12, 0.45), fov: 44, fovEmPe: 58, deEmPe: v(1.15, 1.6, 2.9) },
    pidao: { de: v(0.42, 0.82, 2.65), para: v(-0.44, 0.07, 0.9), fov: 40, fovEmPe: 50 },
    pulo: { de: v(1.95, 1.7, 2.95), para: v(-0.35, 0.72, 0.4), fov: 42, fovEmPe: 60 },
    voo: { de: v(1.45, 1.75, 2.2), para: v(-0.08, 1.12, 0.12), fov: 44, fovEmPe: 58 },
    reuniao: { de: v(1.75, 2.15, 2.75), para: v(-0.42, 0.78, -0.12), fov: 40, fovEmPe: 58, deEmPe: v(1.35, 2.2, 2.5) },
    chefe: { de: v(1.15, 2.1, 1.45), para: v(-0.16, 0.97, -0.15), fov: 42, fovEmPe: 52 },
    soEle: { de: v(0.12, 1.86, 1.36), para: v(-0.08, 0.93, -0.08), fov: 40, fovEmPe: 50 },
    lavando: { de: v(1.3, 2.5, 1.75), para: v(-0.28, 0.86, -0.3), fov: 42, fovEmPe: 54 },
    barriga: { de: v(1.05, 2.3, 1.2), para: v(-0.12, 0.88, -0.2), fov: 44, fovEmPe: 50 },
  } satisfies Record<string, Tomada>;
  const por = (g: GameAPI, a: readonly [number, number, number], b: readonly [number, number, number]): void => { g.lockPlayer(true); g.releasePlayer(X + a[0], Z + a[1], a[2]); g.releaseCompanion(X + b[0], Z + b[1], b[2]); g.lockPlayer(true); g.holdCompanion(X + b[0] + Math.sin(b[2]) * 3, Z + b[1] + Math.cos(b[2]) * 3); };
  // as duas frases do meme saem na voz de verdade; o resto, na vozinha desenhada
  void carregarGravados(['washMyBelly', 'cleanMyBelly', 'cleanMyBellyLongo', 'gritoDoPibble']);
  const diz = async (g: GameAPI, texto: string): Promise<void> => { const antes = pibble.tarefa; pibble.tarefa = naBanheira ? 'exigir' : 'pedir'; g.som(/wash/i.test(texto) ? 'washMyBelly' : /clean/i.test(texto) ? (naBanheira ? 'cleanMyBellyLongo' : 'cleanMyBelly') : 'pibble'); await conversa(g, [[PIBBLE, texto]]); pibble.tarefa = antes; };

  /** a água que voa: `n` pingos em roda, de `y`, com a força `f` */
  const espirrar = (x: number, y: number, z: number, n: number, f: number): void => { for (let i = 0; i < n; i++) { const a = i * 2.4, k = 0.35 + ((i * 7) % 10) / 14; gotas.soltar(new THREE.Vector3(x + Math.cos(a) * 0.2, y, z + Math.sin(a) * 0.12), new THREE.Vector3(Math.cos(a) * k * f, (1.5 + ((i * 3) % 7) * 0.3) * f, Math.sin(a) * k * f), 0.018 + (i % 4) * 0.009, 0.95); } };
  const deitar = (): void => { const o = pibble.group; o.position.set(X + DEITADO.x, DEITADO.y, Z + DEITADO.z); o.rotation.set(0, Math.PI / 2, 0); o.scale.set(1, 1, 1); pibble.encarar(o.position.x + 5, o.position.z); };
  /** o MERGULHO: recua, corre, se encolhe, voa de cambalhota (a câmera lenta no alto) e cai de costas na água */
  const mergulhar = async (g: GameAPI): Promise<void> => {
    const o = pibble.group, de = new THREE.Vector3(X + CHAO.x, 0, Z + CHAO.z), ate = new THREE.Vector3(X + DEITADO.x, DEITADO.y, Z + DEITADO.z); pibble.tarefa = 'esperar'; void cam.ir(tomadas.pulo, 0.7);
    await pibble.irPara(X + RECUO.x, Z + RECUO.z, 1.5); pibble.encarar(X, Z); await t.esperar(0.45); await pibble.irPara(de.x, de.z, 2.9); noChao(false);
    o.position.copy(de); const g0 = Math.atan2(ate.x - de.x, ate.z - de.z); o.rotation.y = g0; pibble.encarar(ate.x, ate.z); await t.durante(0.2, (k) => { const e = Math.sin(k * Math.PI * 0.5); o.scale.set(1 + 0.12 * e, 1 - 0.24 * e, 1 + 0.12 * e); });
    g.som('gritoDoPibble'); g.som('quicar'); pibble.tarefa = 'voar'; void cam.ir(tomadas.voo, 0.55); const C = 0.3; let caindo = false;
    await t.durante(1.35, (k) => {
      const u = k + 0.62 * Math.sin(k * Math.PI * 2) / (Math.PI * 2), gira = -Math.PI * 2 * THREE.MathUtils.smoothstep(u, 0.08, 0.82), giro = g0 + (Math.PI / 2 - g0) * u, e = 0.12 * Math.sin(Math.min(1, u * 2) * Math.PI);
      // gira em volta da barriga, e não do pé
      const s = C * Math.sin(gira); o.position.lerpVectors(de, ate, u); o.position.x -= s * Math.sin(giro); o.position.z -= s * Math.cos(giro); o.position.y += 4 * 0.78 * u * (1 - u) + C * (1 - Math.cos(gira));
      o.rotation.set(gira, giro, 0); o.scale.set(1 - e * 0.5, 1 + e, 1 - e * 0.5); if (u > 0.72 && !caindo) { caindo = true; pibble.tarefa = 'banho'; }
    });
    deitar(); naBanheira = true; g.som('tibum'); banho.tchibum(); espirrar(X + DEITADO.x - 0.1, DEITADO.y + 0.16, Z + DEITADO.z, 100, 1.2); await cam.tremer(0.5, 1.4); await t.esperar(0.45);
  };
  /** e a SAÍDA, quando ficam sozinhos: um pulo só, e a sacudida de cachorro molhado */
  const sair = async (): Promise<void> => {
    saindo = true; reuniao.enabled = false; const o = pibble.group, de = o.position.clone(), ate = new THREE.Vector3(X + CHAO.x, 0, Z + CHAO.z); pibble.tarefa = 'voar'; pibble.encarar(ate.x, ate.z + 3); espirrar(de.x, DEITADO.y + 0.16, de.z, 14, 0.7);
    await t.durante(0.8, (k) => { o.position.lerpVectors(de, ate, k); o.position.y += 4 * 0.5 * k * (1 - k); }); o.position.copy(ate); if (Math.hypot(w.game.playerPosition().x - X, w.game.playerPosition().z - Z) < 7) w.game.som('sacudida');
    pibble.tarefa = 'sacudir'; let falta = 0; await t.durante(1.0, (_k, dt) => { falta -= dt; if (falta < 0) { falta = 0.12; espirrar(ate.x, 0.42, ate.z, 7, 0.75); } });
    pibble.tarefa = 'esperar'; naBanheira = dormiu = false; ronda = 0; noChao(true); saindo = false; reuniao.enabled = true;
  };

  /** o banho: um esfrega, o outro faz companhia do lado da cabeça */
  const lavar = async (g: GameAPI): Promise<void> => {
    const quem = await g.ask('Quem lava a barriga do chefe?', [`O ${A}`, `O ${R}`]) === 0 ? A : R, S = quem, H = quem === A ? R : A, papel = g.playerName() === S ? 'jogador' : 'parceiro', id = S === A ? 'ari' : 'renan', primeira = !g.flag(LAVOU);
    const lava = [new THREE.Vector3(LAVA.x, LAVA.y, LAVA.z), 0.05] as const, perto = [new THREE.Vector3(COMPANHIA.x, 0, COMPANHIA.z), 0.5] as const, [j, q] = papel === 'jogador' ? [lava, perto] : [perto, lava]; g.ridePlayer(ancora, j[0], 1, j[1]); g.rideCompanion(ancora, q[0], 1, q[1]);
    g.segurarNaCena(id, banho.esponja, 'none'); g.lavarNaCena(papel, 'esponja', 1); pibble.tarefa = 'banho'; await cam.ir(tomadas.lavando, 1.1);
    banhando = 'esfrega';
    try {
      await t.esperar(2.0); await conversa(g, primeira ? [[H, 'Olha a perninha!'], [S, 'Ela liga sozinha! Eu não tô fazendo nada!']] : [[S, 'Mais pra cima, chefe? Mais pra baixo?'], [H, 'A perninha já respondeu.']]);
      await cam.ir(tomadas.barriga, 0.9); g.som('washMyBelly'); await conversa(g, [[PIBBLE, 'Wash my belly, yay.']]); await t.esperar(1.0); g.som('cleanMyBellyLongo'); await conversa(g, [[PIBBLE, 'Clean my belly, yay.']]); await t.esperar(0.6);
      // o chuveirinho leva a espuma
      banhando = 'enxagua'; g.lavarNaCena(papel, null); g.segurarNaCena(id, null); await cam.ir(tomadas.lavando, 0.8); banho.chuveiro = 1; g.som('despejar'); await t.durante(2.6, (k) => { banho.espuma = Math.min(banho.espuma, 1 - k * 1.05); }); banho.chuveiro = 0; banho.espuma = 0; await t.esperar(0.5);
      brilhos.acender([...Array(18)].map((_, i) => new THREE.Vector3(Math.cos(i * 2.4), 0.25 * (i % 4), Math.sin(i * 2.4) * 0.8).multiplyScalar(0.25 + 0.115 * (i % 7)))); g.som('arcoIris');
      await conversa(g, [[H, primeira ? 'Tá brilhando.' : 'Dá pra ver o meu reflexo.']]); await diz(g, 'Barriga limpa. Pibble aprova viagem.'); g.som('carimbo'); g.toast('APROVADO pela presidência da WMB Airlines', '🐾'); await t.esperar(0.6);
      pibble.tarefa = 'dormir'; await cam.ir(tomadas.chefe, 1.0); g.som('roncoNoCarro'); await t.esperar(1.4);
      await conversa(g, primeira ? [[S, 'Ele dormiu.'], [H, 'No meio da reunião.'], [S, '(baixinho) Melhor chefe que eu já vi.']] : [[H, '(baixinho) Reunião encerrada.']]); brilhos.apagar(); g.setFlag(LAVOU);
      if (primeira) g.unlock({ id: 'viagem-pibble', title: 'Wash my belly', place: 'Aeroporto', note: 'Reunião com o CEO da WMB Airlines. A pauta era a barriga dele.', icon: '🛁' });
    } finally { banhando = 'nada'; banho.espuma = banho.chuveiro = 0; brilhos.apagar(); g.lavarNaCena(papel, null); g.segurarNaCena(id, null); }
  };
  const prosa = emRoda(CONHECEU, async () => {
    const g = w.game; await cam.ir(tomadas.pidao, 1.0); await diz(g, 'I am Pibble.');
    await cam.ir(tomadas.chao, 0.9); await conversa(g, [[A, 'Renan. Tem um filhote de gravata.'], [R, 'Na placa diz "C.E.O.".'], [A, 'Ele é o DONO da companhia?']]);
    await diz(g, 'Pibble dono do avião. Pibble dono da barriga.'); await conversa(g, [[R, 'Então WMB quer dizer…']]); await cam.ir(tomadas.pidao, 0.8); await diz(g, 'Wash. My. Belly.'); await mergulhar(g);
    await cam.ir(tomadas.reuniao, 0.8); await conversa(g, [[A, 'Ele nem esperou a resposta.'], [R, 'Espirrou até na minha mala.'], [A, 'WMB. Faz todo o sentido do mundo.'], [R, 'E qual é o plano B da empresa?']]); await cam.ir(tomadas.soEle, 0.8); await diz(g, 'Clean my belly.'); await cam.ir(tomadas.reuniao, 0.8); await conversa(g, [[A, 'Ele pensou em tudo.']]);
  }, [
    async () => { const g = w.game; await conversa(g, [[R, 'Chefe, como estão os lucros da empresa?']]); await diz(g, 'Barriga cheia. Barriga suja.'); await conversa(g, [[A, 'Um trimestre equilibrado.']]); },
    async () => { const g = w.game; await conversa(g, [[A, 'E essa cadeira enorme aí atrás?']]); await diz(g, 'Cadeira não lava barriga.'); await conversa(g, [[R, 'Anotado.']]); },
    async () => { const g = w.game; await conversa(g, [[R, 'E o patinho de gravata?']]); await diz(g, 'Diretor financeiro. Muito sério.'); await conversa(g, [[A, 'Ele não piscou até agora.']]); },
  ]);
  const reuniao = w.interact({
    id: 'aeroporto:pibble', x: X - 0.1, z: Z + 1.3, radius: 1.55, label: 'Reunião com o CEO', icon: '🛁', priority: 2, highlight: mesa,
    onInteract: async (g) => {
      emReuniao = true; pibble.conversando = true; const jaDentro = naBanheira; pibble.tarefa = jaDentro ? 'banho' : 'esperar'; if (!jaDentro) pibble.encarar(X + CHAO.x + 1.2, Z + CHAO.z + 3); por(g, [-1.5, 0.42, 1.25], [-1.66, -0.42, 1.2]);
      try {
        let i = 0; dormiu = false;
        if (!g.flag(CONHECEU)) await prosa(g); else if (jaDentro) { await cam.ir(tomadas.reuniao, 1.2); await diz(g, 'Clean my belly.'); } else { await cam.ir(tomadas.pidao, 1.1); await diz(g, visita++ % 2 ? 'I am Pibble. Clean my belly.' : 'I am Pibble. Wash my belly.'); await mergulhar(g); await cam.ir(tomadas.reuniao, 0.8); }
        i = await g.ask('A pauta da reunião é a barriga do chefe.', ['Lavar a barriga', 'Perguntar da empresa', 'Agora não, chefe']);
        if (i === 0) { await lavar(g); dormiu = true; } else if (i === 1) await prosa(g); else { await diz(g, 'Pibble espera. Clean my belly.'); }
      } finally { por(g, [-0.45, 1.35, Math.PI], [0.45, 1.4, Math.PI]); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); pibble.conversando = false; emReuniao = false; ronda = 0; }
    },
  });
  const noPosto = (): void => { const o = pibble.group; o.position.set(X + CHAO.x, 0, Z + CHAO.z); o.rotation.set(0, CHAO.giro, 0); o.scale.set(1, 1, 1); pibble.entrarEmServico(); pibble.encarar(o.position.x + Math.sin(CHAO.giro) * 5, o.position.z + Math.cos(CHAO.giro) * 5); pibble.tarefa = 'esperar'; pibble.coceguinha = 0; naBanheira = dormiu = saindo = false; ronda = 0; };
  return {
    pibble,
    preparar: () => { emReuniao = true; reuniao.enabled = false; noPosto(); noChao(true); },
    deitar: async (x, z, giro) => { noChao(false); pibble.tarefa = 'esperar'; await pibble.irPara(x, z, 1.9); pibble.encarar(x + Math.sin(giro) * 5, z + Math.cos(giro) * 5); pibble.tarefa = 'banho';
      // (a pose é a da banheira, que segura as costas: no chão, sem tombar o corpo até as costas e a cabeça pousarem juntas, ele boiava em cima do rabo)
      const o = pibble.group; void t.durante(0.6, (k) => { if (pibble.tarefa !== 'banho') return; const q = suave(k); o.rotation.x = -0.38 * q; o.position.y = 0.034 * q; });
    },
    voltar: () => { noPosto(); noChao(true); emReuniao = false; reuniao.enabled = true; },
  };
}
