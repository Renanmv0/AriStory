import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { Pibble } from '../../entities/bichos/aeroporto/Pibble';
import { toon } from '../../core/materials';
import { fundir } from '../../world/fundir';
import { BrilhosDeLimpo } from '../../world/lavagemDoOnibus';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { BanhoDoPibble, BARRIGA, DEITADO, mesaDoCeo, MESA_DO_CEO, tapeteDoCeo } from '../../world/aeroporto/mesaDoCeo';
import { ritmoDoAeroporto, type CameraDePerto, type Relogio, type Tomada } from './ajudantes';
import { A, conversa, emRoda, PIBBLE, R } from './prosa';
import { dePosto } from './turmaDoSaguao';

/**
 * ================================ A PRESIDÊNCIA DA WMB AIRLINES
 *
 * O Pibble, o filhote CEO (pedido do Renan, 2026-12-22, do meme do "Wash my belly"), despacha de barriga para cima numa
 * banheira em cima da mesa de diretoria. A reunião tem uma pauta só, e um dos dois lava: a esponja, a espuma, a perninha
 * que dispara, o chuveirinho, e ele dorme no meio da ata. O nome da companhia e as duas frases dele ("Wash my belly" e
 * "Clean my belly") são do Renan e do meme; as outras
 * falas são provisórias (minhas).
 */
export const CEO = { x: 14.4, z: 0.3 } as const;
const CONHECEU = 'viagem:conheceu-o-pibble', LAVOU = 'viagem:lavou-a-barriga';
/** onde fica quem lava (atrás da mesa, com o rosto para a câmera) e quem faz companhia, do lado da cabeça dele */
const LAVA = { x: -0.2, y: 0.035, z: -0.62 } as const, COMPANHIA = { x: -0.98, z: -0.66 } as const;

export function montarOCeo(w: WorldBuilder, t: Relogio, cam: CameraDePerto, sombra: (x: number, z: number, lx: number, lz: number, giro?: number) => void): void {
  const X = CEO.x, Z = CEO.z, L = MESA_DO_CEO.largura, F = MESA_DO_CEO.fundura;
  // ---- o tapete oval, a mesa, o que bloqueia
  const tapete = w.disc(X + 0.1, Z - 0.12, 1, 0xffffff); tapete.material = toon(0xffffff, { decal: true, mapa: tapeteDoCeo() }); tapete.geometry = new THREE.CircleGeometry(1, 72).scale(2.55, 1.8, 1);
  const mesa = w.add(fundir(w.place(mesaDoCeo(), X, 0, Z)));
  w.blockBox(X, Z, L / 2, F / 2); w.blockBox(X + 1.0, Z - 1.05, 0.42, 0.42); w.blockBox(X + 1.86, Z - 0.52, 0.36, 0.28);
  sombra(X, Z, L * 1.12, F * 1.35); sombra(X + 1.0, Z - 1.05, 1.0, 1.0); sombra(X + 1.86, Z - 0.5, 0.9, 0.7);
  const pibble = dePosto<Pibble>(w, 'pibble', X + DEITADO.x, Z + DEITADO.z, Math.PI / 2, DEITADO.y); pibble.tarefa = 'banho';
  const banho = new BanhoDoPibble(), brilhos = new BrilhosDeLimpo(18), raiz = new THREE.Group(); raiz.position.set(X, 0, Z); raiz.add(banho.group); brilhos.malha.scale.setScalar(0.3); brilhos.malha.position.set(BARRIGA.x, BARRIGA.y + 0.05, BARRIGA.z); raiz.add(brilhos.malha); w.root.add(raiz);
  // quem lava e quem acompanha ficam colados na mesa (montados: a colisão dela os empurraria para trás)
  const ancora = new THREE.Object3D(); ancora.position.set(X, 0, Z); w.root.add(ancora); w.root.userData.pibble = pibble; w.root.userData.banhoDoPibble = banho;
  // ---- de longe: ele despacha, cochila no meio do expediente e, de vez em quando, EXIGE (com a vozinha, se tem alguém perto)
  let ronda = 6, exigiu = false, emReuniao = false, dormiu = false, som = 0, visita = 0, banhando: 'nada' | 'esfrega' | 'enxagua' = 'nada';
  w.onUpdate((quadro) => {
    const dt = quadro * ritmoDoAeroporto.vezes; banho.update(dt); brilhos.update(dt);
    pibble.coceguinha += ((banhando === 'esfrega' ? 1 : 0) - pibble.coceguinha) * Math.min(1, dt * 3);
    if (banhando === 'esfrega') { banho.espuma = Math.min(1, banho.espuma + dt * 0.16); som -= dt; if (som <= 0) { som = 0.55; w.game.som('esfrega'); } }
    if (emReuniao) return;
    ronda += quadro; const c = ronda % 24; pibble.tarefa = c < 11 ? 'banho' : c < 14 ? 'exigir' : 'dormir';
    if (pibble.tarefa === 'exigir') { const p = w.game.playerPosition(); if (!exigiu && Math.hypot(p.x - X, p.z - Z) < 6 && !w.game.emDialogo()) w.game.som('pibble'); exigiu = true; } else exigiu = false;
  });
  // ---- as tomadas (no quadro da mesa)
  const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(X + x, y, Z + z);
  const tomadas = {
    reuniao: { de: v(1.75, 2.15, 2.75), para: v(-0.42, 0.78, -0.12), fov: 40, fovEmPe: 58, deEmPe: v(1.35, 2.2, 2.5) },
    chefe: { de: v(1.15, 2.1, 1.45), para: v(-0.16, 0.97, -0.15), fov: 42, fovEmPe: 52 },
    soEle: { de: v(0.12, 1.86, 1.36), para: v(-0.08, 0.93, -0.08), fov: 40, fovEmPe: 50 },
    lavando: { de: v(1.3, 2.5, 1.75), para: v(-0.28, 0.86, -0.3), fov: 42, fovEmPe: 54 },
    barriga: { de: v(1.05, 2.3, 1.2), para: v(-0.12, 0.88, -0.2), fov: 44, fovEmPe: 50 },
  } satisfies Record<string, Tomada>;
  const por = (g: GameAPI, a: readonly [number, number, number], b: readonly [number, number, number]): void => { g.lockPlayer(true); g.releasePlayer(X + a[0], Z + a[1], a[2]); g.releaseCompanion(X + b[0], Z + b[1], b[2]); g.lockPlayer(true); g.holdCompanion(X + b[0] + Math.sin(b[2]) * 3, Z + b[1] + Math.cos(b[2]) * 3); };
  const diz = async (g: GameAPI, texto: string): Promise<void> => { const antes = pibble.tarefa; pibble.tarefa = 'exigir'; g.som('pibble'); await conversa(g, [[PIBBLE, texto]]); pibble.tarefa = antes; };

  /** o banho: um esfrega, o outro faz companhia do lado da cabeça */
  const lavar = async (g: GameAPI): Promise<void> => {
    const quem = await g.ask('Quem lava a barriga do chefe?', [`O ${A}`, `O ${R}`]) === 0 ? A : R, S = quem, H = quem === A ? R : A, papel = g.playerName() === S ? 'jogador' : 'parceiro', id = S === A ? 'ari' : 'renan', primeira = !g.flag(LAVOU);
    const lava = [new THREE.Vector3(LAVA.x, LAVA.y, LAVA.z), 0.05] as const, perto = [new THREE.Vector3(COMPANHIA.x, 0, COMPANHIA.z), 0.5] as const, [j, q] = papel === 'jogador' ? [lava, perto] : [perto, lava]; g.ridePlayer(ancora, j[0], 1, j[1]); g.rideCompanion(ancora, q[0], 1, q[1]);
    g.segurarNaCena(id, banho.esponja, 'none'); g.lavarNaCena(papel, 'esponja', 1); pibble.tarefa = 'banho'; await cam.ir(tomadas.lavando, 1.1);
    banhando = 'esfrega';
    try {
      await t.esperar(2.0); await conversa(g, primeira ? [[H, 'Olha a perninha!'], [S, 'Ela liga sozinha! Eu não tô fazendo nada!']] : [[S, 'Mais pra cima, chefe? Mais pra baixo?'], [H, 'A perninha já respondeu.']]);
      await cam.ir(tomadas.barriga, 0.9); g.som('pibbleFeliz'); await conversa(g, [[PIBBLE, 'Wash my belly, yay.']]); await t.esperar(1.0); g.som('pibbleFeliz'); await conversa(g, [[PIBBLE, 'Clean my belly, yay.']]); await t.esperar(0.6);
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
    const g = w.game; pibble.tarefa = 'banho'; await cam.ir(tomadas.soEle, 1.0); await diz(g, 'I am Pibble.'); await diz(g, 'Wash my belly.');
    await cam.ir(tomadas.reuniao, 0.9); await conversa(g, [[A, 'Renan. Tem um filhote numa banheira. Em cima da mesa.'], [R, 'Na placa diz "C.E.O.".'], [A, 'Ele é o DONO da companhia?']]);
    await diz(g, 'Pibble dono do avião. Pibble dono da barriga.'); await conversa(g, [[R, 'Então WMB quer dizer…']]); await cam.ir(tomadas.soEle, 0.8); await diz(g, 'Wash. My. Belly.'); await cam.ir(tomadas.reuniao, 0.8); await conversa(g, [[A, 'Faz todo o sentido do mundo.'], [R, 'E qual é o plano B da empresa?']]); await diz(g, 'Clean my belly.'); await conversa(g, [[A, 'Ele pensou em tudo.']]);
  }, [
    async () => { const g = w.game; await conversa(g, [[R, 'Chefe, como estão os lucros da empresa?']]); await diz(g, 'Barriga cheia. Barriga suja.'); await conversa(g, [[A, 'Um trimestre equilibrado.']]); },
    async () => { const g = w.game; await conversa(g, [[A, 'E essa cadeira enorme aí atrás?']]); await diz(g, 'Cadeira não lava barriga.'); await conversa(g, [[R, 'Anotado.']]); },
    async () => { const g = w.game; await conversa(g, [[R, 'E o patinho de gravata?']]); await diz(g, 'Diretor financeiro. Muito sério.'); await conversa(g, [[A, 'Ele não piscou até agora.']]); },
  ]);
  w.interact({
    id: 'aeroporto:pibble', x: X - 0.1, z: Z + 1.3, radius: 1.55, label: 'Reunião com o CEO', icon: '🛁', priority: 2, highlight: mesa,
    onInteract: async (g) => {
      emReuniao = true; pibble.conversando = true; pibble.tarefa = 'banho'; por(g, [-1.5, 0.42, 1.25], [-1.66, -0.42, 1.2]);
      try {
        await cam.ir(tomadas.reuniao, 1.2); let i = 0; dormiu = false; if (!g.flag(CONHECEU)) await prosa(g); else { await diz(g, visita++ % 2 ? 'I am Pibble. Wash my belly.' : 'I am Pibble. Clean my belly.'); }
        i = await g.ask('A pauta da reunião é a barriga do chefe.', ['Lavar a barriga', 'Perguntar da empresa', 'Agora não, chefe']);
        if (i === 0) { await lavar(g); dormiu = true; } else if (i === 1) await prosa(g); else { await diz(g, 'Pibble espera. Clean my belly.'); }
      } finally { por(g, [-0.45, 1.35, Math.PI], [0.45, 1.4, Math.PI]); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); pibble.conversando = false; emReuniao = false; ronda = dormiu ? 14 : 0; }
    },
  });
}
