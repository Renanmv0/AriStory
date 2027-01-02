import * as THREE from 'three';
import { pose } from '../../../characters/poseLivre';
import type { GameAPI } from '../../../core/types';
import { ChaveDoChale, QUARTINHO as Q, type MoveisDoQuartinho, type RelogioDaParede } from '../../../world/avesso/ultimoChalePorDentro';
import { XicaraQuente } from '../../../world/avesso/ultimaPorta';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { A, R, conversa, suave, type CameraDePerto, type Relogio, type Tomada } from '../../aeroporto/ajudantes';
import { corpoDe, por, soltar, v } from './comum';
import { ENTRARAM, VIRAM_A_CHAVE } from './passos';
import { depuracaoDasCarpas, marco } from './naVillaKoisa';
import { NOME_DE_LA } from './oReencontro';

/**
 * O QUE HÁ NO ÚLTIMO CHALÉ (`docs/O-AVESSO.md`, §9). Não tem ninguém. Cada coisa diz um pouco, e nenhuma diz tudo: o caminho gasto no tapete,
 * a janela que dá para o lado de cá, a hora de outro lugar, a mala, a cama, o vaso, a xícara ainda quente. A chave fica por último, e diante
 * dela ninguém fala nada.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele). O jogo nunca explica o que é o hóspede.
 */

export function noUltimoChale(w: WorldBuilder, { cam, t, moveis, relogios }: { cam: CameraDePerto; t: Relogio; moveis: MoveisDoQuartinho; relogios: readonly RelogioDaParede[] }): { update(dt: number): void } {
  const g0 = w.game, X = Q.meia, Z = Q.fundo, chave = new ChaveDoChale(), xic = new XicaraQuente(1.05); depuracaoDasCarpas.marcos = [];
  const noGancho = v(-X + 0.1, Q.chave.y + 0.066, Q.chave.z); chave.group.position.copy(noGancho); chave.group.rotation.y = Math.PI / 2; chave.placa.rotation.y = Math.PI; w.root.add(chave.group); xic.group.position.set(Q.mesinha.x - 0.13, Q.mesinha.topo, Q.mesinha.z + 0.1); w.root.add(xic.group);
  const J = Q.janela, viram = new Set<string>(); let relogio = 0, quieta = false, balanca = 0;

  interface Canto { id: string; x: number; z: number; raio: number; label: string; icon: string; a: readonly [number, number]; r: readonly [number, number]; olha: { x: number; z: number }; tomada: Tomada; /** conta como uma das coisas que o Ari queria ver antes da chave */ conta?: boolean; cena(g: GameAPI, vez: number): Promise<void> }
  const canto = (c: Canto): void => { let vez = 0; w.interact({ id: `quartinho:${c.id}`, x: c.x, z: c.z, radius: c.raio, label: c.label, icon: c.icon, onInteract: async (g) => { marco(c.id); por(g, v(c.a[0], 0, c.a[1]), v(c.r[0], 0, c.r[1]), c.olha); await cam.ir(c.tomada, 1.3); await c.cena(g, vez++); if (c.conta !== false) { viram.add(c.id); g.setFlag(`quartinho:${c.id}`); } await cam.voltar(); soltar(g); } }); };
  const ja = (g: GameAPI): number => ['janela', 'relogios', 'mala', 'vaso', 'cama', 'xicara'].filter((q) => g.flag(`quartinho:${q}`)).length;

  // ------------------------------------------------ entrar
  const entrar = async (g: GameAPI): Promise<void> => {
    marco('entrar'); por(g, v(Q.porta.x - 0.42, 0, Z - 0.75), v(Q.porta.x + 0.42, 0, Z - 0.6), v(Q.porta.x, 0, -Z)); cam.cortar({ de: v(Q.porta.x + 0.5, 1.75, -Z + 0.5), para: v(Q.porta.x, 0.95, Z - 0.5), fov: 48, fovEmPe: 58, fixa: true }); await t.esperar(0.9); await conversa(g, [[R, 'Licença.'], [A, 'Não tem ninguém.'], [R, 'Licença mesmo assim.']]);
    cam.cortar({ de: v(Q.porta.x + 1.9, 2.5, Z + 1.7), para: v(Q.porta.x - 0.35, 0.55, -0.7), fov: 50, fovEmPe: 66, fixa: true }); await t.esperar(1.6); marco('tapete'); void cam.ir({ de: v(Q.porta.x + 1.0, 1.95, Z + 0.7), para: v(Q.porta.x, 0.0, -0.5), fov: 44, fovEmPe: 60, fixa: true }, 2.6); await t.esperar(1.5); await conversa(g, [[R, 'Tá gasto só num caminho.'], [A, 'Da janela até a porta.'], [R, 'E da porta até a janela.']]); await t.esperar(0.9); await conversa(g, [[A, 'Ele quase foi muitas vezes.']]); await t.esperar(1.1);
    g.setFlag(ENTRARAM); await cam.voltar(1.2); soltar(g);
  };

  // ------------------------------------------------ a janela: dali se via o lado de cá
  canto({ id: 'janela', x: J.x, z: -Z + 0.85, raio: 0.85, label: 'Olhar pela janela', icon: '🪟', a: [J.x - 0.42, -Z + 1.2], r: [J.x + 0.42, -Z + 1.0], olha: { x: J.x, z: -Z - 3 }, tomada: { de: v(J.x + 0.35, 1.95, 0.35), para: v(J.x, 1.55, -Z), fov: 46, fovEmPe: 62, fixa: true },
    cena: async (g, n) => { await t.esperar(0.5); if (n) { await conversa(g, [[R, 'Ainda dá pra ver.'], [A, 'Ainda somos nós.']]); return; } await conversa(g, [[A, 'Daqui dá pra ver o nosso lado.']]); await cam.ir({ de: v(J.x + 0.02, 1.66, -Z + 1.35), para: v(J.x - 0.02, 1.6, -Z), fov: 52, fovEmPe: 78, fixa: true }, 1.8); marco('a vista'); await conversa(g, [[R, 'Olha, a fogueira.']]); await t.esperar(0.7); await cam.ir({ de: v(J.x - 0.02, 1.48, -Z + 0.75), para: v(J.x - 0.06, 1.24, -Z - 0.2), fov: 38, fovEmPe: 54, fixa: true }, 2.2); marco('somos nós'); await t.esperar(0.8); await conversa(g, [[A, 'Somos nós.']]); await t.esperar(1.2); await conversa(g, [[R, '…Ele via a gente.'], [A, 'Todo dia.']]); por(g, v(J.x - 0.42, 0, -Z + 1.3), v(J.x + 0.4, 0, -Z + 1.0), { x: J.x - 0.9, z: -Z - 0.6 }); cam.cortar({ de: v(J.x - 1.62, 1.5, -Z + 0.3), para: v(J.x + 0.1, 1.12, -Z + 1.2), fov: 50, fovEmPe: 66, fixa: true }); await conversa(g, [[R, 'Podia ter chamado.'], [A, 'Ele deve ter achado que ia atrapalhar.']]); await t.esperar(1.0); await conversa(g, [[R, 'Não ia.']]); await t.esperar(0.9); } });
  // ------------------------------------------------ os dois relógios
  { const z = (Q.relogios.z[0] + Q.relogios.z[1]) / 2; canto({ id: 'relogios', x: -X + 1.35, z: z + 0.1, raio: 0.8, label: 'Ver as horas', icon: '🕰️', a: [-X + 1.45, z + 0.5], r: [-X + 1.5, z - 0.3], olha: { x: -X, z }, tomada: { de: v(-X + 1.35, 2.0, z + 0.25), para: v(-X, Q.relogios.y - 0.02, z), fov: 42, fovEmPe: 58, fixa: true },
    cena: async (g, n) => { await t.esperar(1.4); await conversa(g, n ? [[R, 'Lá já é mais tarde.'], [A, 'Lá é sempre mais tarde.']] : [[R, 'Esse tá errado.'], [A, 'Não tá. É a hora de outro lugar.'], [R, 'De onde?']]); if (!n) { await t.esperar(1.5); await conversa(g, [[A, 'De onde ele pensa.']]); await t.esperar(1.0); } } }); }
  // ------------------------------------------------ a mala
  canto({ id: 'mala', x: -X + 1.25, z: 0.72, raio: 0.6, label: 'Olhar a mala', icon: '🧳', a: [-X + 1.62, 0.12], r: [-X + 2.2, 0.3], olha: Q.mala, tomada: { de: v(-X + 1.5, 1.3, 2.15), para: v(Q.mala.x + 0.3, 0.45, Q.mala.z), fov: 44, fovEmPe: 56, fixa: true },
    cena: async (g, n) => { if (n) { await conversa(g, [[R, 'Será que ele volta pra buscar?'], [A, 'Mala espera.']]); return; } await conversa(g, [[R, 'A mala ficou.'], [A, 'Tá arrumada. Ele nunca desfez.']]); await t.esperar(0.8); await conversa(g, [[R, 'Então ele nunca chegou.']]); await t.esperar(1.8); await conversa(g, [[R, 'E foi sem nada?'], [A, 'Foi leve.']]); await t.esperar(0.7); } });
  // ------------------------------------------------ o vaso
  canto({ id: 'vaso', x: Q.vaso.x + 0.35, z: -Z + 1.05, raio: 0.5, label: 'Ver o vaso', icon: '🪴', a: [Q.vaso.x - 0.35, -Z + 0.95], r: [Q.vaso.x + 0.3, -Z + 1.35], olha: { x: Q.vaso.x, z: -Z }, tomada: { de: v(Q.vaso.x + 0.4, 1.72, -Z + 1.05), para: v(Q.vaso.x + 0.05, J.y0 + 0.09, -Z + 0.2), fov: 34, fovEmPe: 48, fixa: true },
    cena: async (g, n) => { await t.esperar(0.6); await conversa(g, n ? [[A, 'Tá com a terra molhada ainda.']] : [[R, 'Cabia um cogumelo aqui.'], [A, 'O que faltava.'], [R, 'Tem uma colherzinha de regar.'], [A, 'Ele cuidou.']]); if (!n) { await t.esperar(0.7); await conversa(g, [[R, 'E levou com ele.']]); } } });
  // ------------------------------------------------ a cama, e a cadeira
  canto({ id: 'cama', x: Q.cama.x + 1.05, z: Q.cama.z + 0.55, raio: 0.75, label: 'Olhar a cama', icon: '🛏️', a: [Q.cama.x + 1.3, Q.cama.z + 0.3], r: [Q.cama.x + 1.45, Q.cama.z - 0.45], olha: Q.cama, tomada: { de: v(Q.cama.x + 0.75, 2.25, Q.cama.z + 2.5), para: v(Q.cama.x + 0.3, 0.5, Q.cama.z - 0.1), fov: 42, fovEmPe: 58, fixa: true },
    cena: async (g, n) => { if (n) { await conversa(g, [[R, 'Eu deitava nela.'], [A, 'Você deita em qualquer uma.']]); return; } await conversa(g, [[R, 'A cama tá feita.'], [A, 'Feita demais. Ninguém deita aqui.'], [R, 'Onde ele dormia?']]); const C = Q.cadeira; await cam.ir({ de: v(C.x - 1.75, 1.5, C.z + 1.65), para: v(C.x - 0.05, 0.62, C.z - 0.1), fov: 40, fovEmPe: 56, fixa: true }, 2.1); marco('a cadeira'); await t.esperar(0.7); await conversa(g, [[A, 'Ali.']]); await t.esperar(1.5); await conversa(g, [[R, 'De frente pra janela.']]); await t.esperar(0.8); } });
  // ------------------------------------------------ a xícara
  canto({ id: 'xicara', x: Q.mesinha.x - 0.15, z: Q.mesinha.z + 0.95, raio: 0.62, label: 'Ver a xícara', icon: '🫖', a: [Q.mesinha.x - 0.45, Q.mesinha.z + 1.15], r: [Q.mesinha.x - 0.05, Q.mesinha.z + 1.75], olha: Q.mesinha, tomada: { de: v(Q.mesinha.x - 0.45, 1.25, Q.mesinha.z + 1.15), para: v(Q.mesinha.x - 0.05, Q.mesinha.topo + 0.12, Q.mesinha.z), fov: 36, fovEmPe: 50, fixa: true },
    cena: async (g, n) => { await t.esperar(0.5); await conversa(g, n ? [[R, 'Continua quente.'], [A, 'Ele andou depressa, pela primeira vez.']] : [[A, 'A nossa xícara.'], [R, 'Ainda quente.']]); if (!n) { await t.esperar(1.0); await conversa(g, [[A, 'Ele acabou de sair.']]); await t.esperar(0.7); } } });

  // ------------------------------------------------ a chave
  const pegar = (g: GameAPI): THREE.Object3D => { const q = new THREE.Group(); chave.group.position.set(0, 0.02, 0.05); chave.group.rotation.set(0, 0, 0); chave.placa.rotation.y = 0; q.add(chave.group); g.segurarNaCena('ari', q, 'none'); return q; };
  const devolver = (g: GameAPI): void => { g.segurarNaCena('ari', null, 'none'); chave.group.position.copy(noGancho); chave.group.rotation.set(0, Math.PI / 2, 0); chave.placa.rotation.y = Math.PI; w.root.add(chave.group); balanca = 1; };
  const P0 = v(-X + 0.95, 0, Q.chave.z - 0.32), P1 = v(-X + 1.35, 0, Q.chave.z - 1.0), G = { x: -X, z: Q.chave.z };
  const itChave = w.interact({ id: 'quartinho:chave', x: -X + 0.95, z: Q.chave.z, radius: 0.6, label: 'Olhar a chave', icon: '🗝️', onInteract: async (g) => {
    if (!g.flag(VIRAM_A_CHAVE) && ja(g) < 3) { marco('espera'); por(g, P0, P1, G); await conversa(g, [[R, 'Tem uma chave.'], [A, 'Espera. Deixa eu olhar o resto primeiro.']]); soltar(g); return; }
    const primeira = !g.flag(VIRAM_A_CHAVE); marco('a chave'); g.trocarMusica('silencio'); quieta = true; por(g, P0, P1, G); await cam.ir({ de: v(-X + 1.25, 1.62, Q.chave.z - 0.25), para: v(-X, Q.chave.y - 0.04, Q.chave.z), fov: 40, fovEmPe: 54, fixa: true }, 1.5); await t.esperar(0.5);
    // bem devagar: a etiqueta está virada para a parede, e é o Ari que vira
    await cam.ir({ de: v(-X + 0.5, Q.chave.y - 0.05, Q.chave.z - 0.07), para: v(-X + 0.1, Q.chave.y - 0.115, Q.chave.z - 0.055), fov: 34, fovEmPe: 48, fixa: true }, primeira ? 4.2 : 1.8); await t.esperar(primeira ? 1.1 : 0.3); g.som('chaveNoGancho', 0); await t.durante(1.5, (k) => { chave.placa.rotation.y = Math.PI * (1 - suave(k)); }); marco('o nome'); await t.esperar(primeira ? 4.2 : 1.4);
    if (!primeira) { await conversa(g, [[R, 'A luz tá acesa?'], [A, 'Tá.']]); quieta = false; await t.durante(0.9, (k) => { chave.placa.rotation.y = Math.PI * suave(k); }); g.trocarMusica(null); await cam.voltar(1.1); soltar(g); return; }
    // os dois, com a chave na mão dele
    pegar(g); g.som('chaveNoGancho', 1); por(g, v(-X + 1.0, 0, Q.chave.z - 0.4), v(-X + 1.72, 0, Q.chave.z - 0.55), v(-X + 2.6, 0, Q.chave.z + 1.6)); cam.cortar({ de: v(-X + 2.5, 1.5, Q.chave.z + 1.75), para: v(-X + 1.3, 1.08, Q.chave.z - 0.5), fov: 40, fovEmPe: 54, fixa: true }); marco('os dois'); await t.esperar(3.0);
    por(g, P0, P1, G); devolver(g); g.som('chaveNoGancho', 0); cam.cortar({ de: v(-X + 2.5, 1.75, Q.chave.z + 0.9), para: v(-X + 0.6, 1.15, Q.chave.z - 0.45), fov: 42, fovEmPe: 58, fixa: true }); marco('no lugar'); await t.esperar(1.6); await conversa(g, [[R, 'Não vai levar?'], [A, 'É dele.'], [R, 'E se ele voltar?']]); await t.esperar(1.0); await conversa(g, [[A, 'Então deixa a luz acesa.']]); await t.esperar(1.2);
    g.setFlag(VIRAM_A_CHAVE); g.unlock({ id: 'avesso-ultimo-chale', title: 'Deixa a luz acesa', place: NOME_DE_LA, note: 'Não tinha ninguém. Tinha um caminho gasto no tapete, uma mala arrumada e uma xícara ainda quente. A chave a gente deixou no gancho.', icon: '🗝️' }); quieta = false; g.trocarMusica(null); await cam.voltar(1.3); soltar(g);
  } });
  // ------------------------------------------------ o espelho: o deles é bom
  { const E = Q.espelho; canto({ id: 'espelho', x: -X + 1.3, z: E.z - 0.02, raio: 0.5, label: 'Olhar o espelho', icon: '🪞', a: [-X + 1.1, E.z - 0.24], r: [-X + 1.3, E.z + 0.5], olha: { x: -X, z: E.z }, conta: false, tomada: { de: v(-X + 0.42, 1.5, E.z - 1.15), para: v(-X + 0.62, 1.02, E.z + 0.25), fov: 54, fovEmPe: 72, fixa: true },
    cena: async (g, n) => {
      if (!g.flag(VIRAM_A_CHAVE)) { await conversa(g, n ? [[A, 'Você tá com farelo.'], [R, 'De quê? A gente nem comeu.']] : [[R, 'O espelho tá bom.'], [A, 'Só a gente mesmo.']]); return; }
      // com a chave na mão, na frente do espelho: o que estava escrito, ao contrário
      const q = corpoDe(g, 'ari'), p = pose({}), alta = v(-X + 0.64, 1.06, E.z - 0.27); chave.placa.rotation.y = 0; chave.group.rotation.set(0, -Math.PI / 2, 0); chave.group.position.copy(alta).setY(0.6); g.som('chaveNoGancho', 1); cam.cortar({ de: v(-X + 1.02, 1.62, E.z + 0.12), para: v(-X, 1.12, E.z - 0.14), fov: 58, fovEmPe: 74, fixa: true });
      await t.durante(1.3, (k) => { const s = suave(k); p.bracoD.frente = 1.5 * s; p.bracoD.abre = -0.34 * s; g.poseLivreNaCena(q, p); chave.group.position.y = 0.6 + (alta.y - 0.6) * s; }); await t.esperar(0.5); await cam.ir({ de: v(-X + 0.7, 1.3, E.z - 0.22), para: v(-X, 1.03, E.z - 0.262), fov: 34, fovEmPe: 50, fixa: true }, 2.2); marco('ao contrário'); await t.esperar(2.4); await conversa(g, [[R, 'Que foi?'], [A, 'Nada. Vi uma coisa ao contrário.']]); await t.esperar(0.5); await t.durante(0.8, (k) => { p.bracoD.frente = 1.5 * (1 - suave(k)); p.bracoD.abre = -0.34 * (1 - suave(k)); g.poseLivreNaCena(q, p); chave.group.position.y = alta.y - (alta.y - 0.6) * suave(k); }); g.poseLivreNaCena(q, null); devolver(g); g.som('chaveNoGancho', 0);
    } }); }

  let primeiro = true, ultimaBatida = 0;
  return { update(dt) {
    relogio += dt; relogios.forEach((r, i) => r.hora(relogio + i * 0.5)); const b = Math.floor(relogio * 2); if (b !== ultimaBatida) { ultimaBatida = b; if (!g0.emDialogo() || quieta) g0.som('relogioDeMesa', b); } xic.update(dt); moveis.brilho.scale.setScalar(1.5 + Math.sin(relogio * 1.7) * 0.03);
    if (balanca > 0.01) { balanca *= Math.exp(-dt * 1.3); chave.group.rotation.z = Math.sin(relogio * 6.5) * 0.16 * balanca; }
    itChave.label = g0.flag(VIRAM_A_CHAVE) ? 'Ver se a luz ficou acesa' : 'Olhar a chave'; if (primeiro) { primeiro = false; if (!g0.flag(ENTRARAM)) void entrar(g0); }
  } };
}
