import * as THREE from 'three';
import { luzNoChao, toon } from '../../core/materials';
import type { GameAPI } from '../../core/types';
import { PALETTE as P } from '../../palette';
import { PE_DE_XICARA, PeDeXicara, Zes, aguaDeCeu, CarpasSoltas, fogoFrio, ganchoVazio } from '../../world/avesso/cantos';
import { doAvesso } from '../../world/avesso/cores';
import { LUA } from '../../world/avesso/ceu';
import { Ofuro, OFURO, RODA, rodaDaFogueira } from '../../world/chales/cantinhos';
import { CHALES, EIXO_DA_PONTE, LUGARES } from '../../world/chales/planta';
import { MURAL, MuralDeChaveiros } from '../../world/chales/muralDeChaveiros';
import { NOME_DO_RESORT } from '../../world/chales/nome';
import { FonteDaCarpa, Koinobori } from '../../world/chales/peixesDoAquino';
import { chaveiro } from '../../world/chaveiros';
import { CHAVEIROS, DUAS_CARPAS } from '../../world/chaveirosData';
import { repintar } from '../../world/halloween/repintar';
import { animarFogueira, fogueiraDeChao, redeComSuporte } from '../../world/moveisDeUsar';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, conversa, suave, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { aLuaEncheu } from './asCarpas/passos';

/**
 * O QUE HÁ DE ERRADO EM CADA CANTO da Villa Koisa (`docs/O-AVESSO.md`, §6). O jeito é o de sempre: três coisas engraçadas para uma
 * estranha de verdade, e a estranha ninguém explica. Em três lugares o aviso da tela diz o contrário do que o E faz ("Não sentar",
 * "Não olhar", "Não acordar"); nunca na saída, nem em nada que gaste ficha.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const no = (o: { x: number; z: number; giro: number }) => (x: number, y: number, z: number): THREE.Vector3 => v(o.x + Math.cos(o.giro) * x + Math.sin(o.giro) * z, y, o.z - Math.sin(o.giro) * x + Math.cos(o.giro) * z);
const olhando = (de: THREE.Vector3, para: { x: number; z: number }): number => Math.atan2(para.x - de.x, para.z - de.z);

/** monta o que é repintado junto com o resto (antes do `repintar` da cena) */
export function pecasDosCantos(w: WorldBuilder) {
  const L = LUGARES, mastro = new Koinobori(), fonte = new FonteDaCarpa(); mastro.group.getObjectByName('carpas-no-vento')!.visible = false;
  w.add(w.place(mastro.group, L.carpas.x, 0, L.carpas.z, L.carpas.giro)); w.add(w.place(fonte.group, L.fonte.x, 0, L.fonte.z, L.fonte.giro)); w.blockCircle(L.carpas.x, L.carpas.z, 0.26); w.blockCircle(L.fonte.x, L.fonte.z, FonteDaCarpa.RAIO + 0.08);
  const ofuro = new Ofuro(); w.add(w.place(ofuro.group, L.ofuro.x, 0, L.ofuro.z, 0.7)); w.add(w.place(rodaDaFogueira(), L.fogueira.x, 0, L.fogueira.z)); const rede = w.add(w.place(redeComSuporte(), L.rede.x, 0, L.rede.z, L.rede.giro));
  return { mastro, fonte, ofuro, rede };
}

export function osCantosDoAvesso(w: WorldBuilder, o: ReturnType<typeof pecasDosCantos> & { cam: CameraDePerto; t: Relogio }): { update(dt: number): void; mural: MuralDeChaveiros; pe: PeDeXicara; breuDoUltimo: THREE.Group } {
  const { cam, t, fonte, ofuro, rede } = o, g0 = w.game, L = LUGARES;
  /** uma conversa num canto: os dois no lugar, a câmera vai, e tudo volta */
  const canto = (d: { id: string; x: number; z: number; raio: number; label: string; icon: string; a: THREE.Vector3; b: THREE.Vector3; olha: { x: number; z: number }; tomada: Tomada | (() => Tomada); cena: (g: GameAPI, vez: number) => Promise<void> }): void => {
    let vez = 0; w.interact({ id: `avesso:${d.id}`, x: d.x, z: d.z, radius: d.raio, label: d.label, icon: d.icon, onInteract: async (g) => {
      g.lockPlayer(true); g.releasePlayer(d.a.x, d.a.z, olhando(d.a, d.olha)); g.releaseCompanion(d.b.x, d.b.z, olhando(d.b, d.olha)); g.lockPlayer(true); g.holdCompanion(d.olha.x, d.olha.z);
      await cam.ir(typeof d.tomada === 'function' ? d.tomada() : d.tomada, 1.3); await d.cena(g, vez++); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
    } });
  };
  const roda = <X>(lista: readonly X[], i: number): X => lista[i % lista.length];

  // ---------------------------------------------------------------- a placa do pórtico, ao contrário
  { const Po = L.portico, q = no({ x: Po.x, z: Po.z, giro: Po.giro }); canto({ id: 'placa', x: Po.x + 1.5, z: Po.z + 0.9, raio: 1.5, label: 'Ler a placa', icon: '🪧', a: q(-0.55, 0, 2.5), b: q(0.55, 0, 2.5), olha: Po, tomada: { de: q(1.3, 1.75, 6.4), para: q(0, 2.35, 0), fov: 46, fovEmPe: 58 },
    cena: (g, n) => conversa(g, aLuaEncheu(g) ? (n % 2 ? [[A, 'O sub é “coisas do rio”.'], [R, 'Faz sentido. Pela primeira vez.']] : [[R, 'Villa Koisa.'], [A, 'Tava faltando o sa.'], [R, 'Sempre falta o sa.']]) : n ? [[R, 'Continua ao contrário.'], [A, 'Ou a gente continua.']] : [[A, `"${[...NOME_DO_RESORT].reverse().join('')}".`], [R, 'Que língua é essa?'], [A, 'É a nossa. Só que voltando.']]) }); }

  // ---------------------------------------------------------------- o quadro: tudo de cabeça para baixo, e o gancho 128
  const mural = new MuralDeChaveiros(true), M = L.mural, doQuadro = no(M), vao = ganchoVazio(); mural.repintada((q) => repintar(q, doAvesso)); mural.mostrar(() => 1); mural.contar(`${CHAVEIROS.length}/${CHAVEIROS.length + 1}`); w.add(w.place(mural.group, M.x, 0, M.z, M.giro)); vao.position.set(-1.06, MURAL.topo + 0.335, 0.175); mural.group.add(vao); const noGancho = new THREE.Group(); noGancho.position.set(-1.06, MURAL.topo + 0.335 - 0.05, 0.175 + 0.13); noGancho.scale.setScalar(0.3); mural.group.add(noGancho); let pendurado: THREE.Group | null = null;
  canto({ id: 'quadro', x: doQuadro(0, 0, 1.9).x, z: doQuadro(0, 0, 1.9).z, raio: 1.9, label: 'Ver os chaveiros', icon: '🔑', a: doQuadro(-0.5, 0, 2.62), b: doQuadro(0.5, 0, 2.62), olha: M, tomada: { de: doQuadro(0.5, 2.75, 4.5), para: doQuadro(0, 1.95, 0), fov: 50, fovEmPe: 62 },
    cena: async (g, n) => {
      mural.cutucar(null, 0.8); g.som('moeda'); await t.esperar(0.5); if (pendurado) { await cam.ir({ de: doQuadro(-0.55, MURAL.topo + 0.42, 1.5), para: doQuadro(-1.02, MURAL.topo - 0.02, 0), fov: 40 }, 1.5); await t.esperar(0.9); await conversa(g, n ? [[R, 'Continuam rodando.'], [A, 'Agora não param mais.']] : [[A, 'Olha o gancho.'], [R, `${CHAVEIROS.length + 1}.`], [A, 'Agora são todos.']]); return; } if (!n) await conversa(g, [[R, 'Tão todos de cabeça pra baixo.'], [A, 'Ou a gente tá.'], [A, 'Conta quantos têm.'], [R, `${CHAVEIROS.length}. Eu sei de cor.`]]);
      await cam.ir({ de: doQuadro(-0.55, MURAL.topo + 0.42, 1.5), para: doQuadro(-1.02, MURAL.topo + 0.3, 0), fov: 40 }, 1.5); await t.esperar(0.5); await conversa(g, n ? [[A, 'Continua vazio.'], [R, 'Continua.']] : [[A, 'E esse gancho?'], [R, 'Esse tá vazio.'], [A, 'Então não são todos.'], [R, '…']]);
    } });

  // ---------------------------------------------------------------- a fogueira: azul, e fria
  const F = L.fogueira, fogo = fogueiraDeChao(); repintar(fogo, fogoFrio); w.add(w.place(fogo, F.x, 0, F.z, 0.78)); const claro = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4).rotateX(-Math.PI / 2), luzNoChao(P.avessoAcesoAzul, 0.55)); claro.position.set(F.x, 0.035, F.z); claro.renderOrder = 3; claro.userData.semSombra = true; w.root.add(claro);
  { const [tx, tz] = RODA[0], assento = new THREE.Object3D(); assento.position.set(F.x + tx, 0, F.z + tz); assento.rotation.y = Math.PI; w.root.add(assento); const y = 0.43 - 0.53 + 0.06; let vez = 0;
    const espeto = new THREE.Group(), pau = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.95, 6).translate(0, 0.42, 0), toon(P.gravetoMarrom)), doce = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.05, 4, 12), toon(P.boiaBranca)), gelo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.098, 0), toon(P.avessoXicaraAzul, { opacity: 0.6, glow: 0.25 })); doce.position.y = gelo.position.y = 0.92; gelo.userData.semSombra = true; espeto.add(pau, doce, gelo); espeto.rotation.x = 1.15;
    w.interact({ id: 'avesso:fogueira', x: F.x, z: F.z - 0.3, radius: 2.1, label: 'Não sentar', icon: '🔥', onInteract: async (g) => {
      const n = vez++; g.lockPlayer(true); void cam.ir({ de: v(F.x + 2.3, 1.75, F.z + 3.5), para: v(F.x + 0.1, 0.72, F.z - 1.1), fov: 46, fovEmPe: 56 }, 1.3); g.ridePlayer(assento, v(-0.42, y, 0.02), 1, Math.PI); g.rideCompanion(assento, v(0.42, y, 0.02), 1, Math.PI); g.setSitting(true); g.som('sentar'); await t.esperar(1.3);
      await conversa(g, n ? [[R, 'De novo sentados.'], [A, 'Ninguém manda na gente.']] : [[R, 'Tava escrito pra não sentar.'], [A, 'Eu vi.'], [R, 'Tá frio.'], [A, 'É o fogo.']]);
      espeto.position.set(0, -0.02, 0.02); gelo.scale.setScalar(0.001); g.segurarNaCena(g.playerId(), espeto, 'none'); g.som('pegar'); await t.esperar(0.9); g.som('constelacao'); await t.durante(1.1, (k) => { const q = suave(k); gelo.scale.setScalar(0.001 + q + Math.sin(k * 9) * 0.05 * (1 - k)); }); await t.esperar(0.3);
      await conversa(g, n ? [[A, 'Congelou.'], [R, 'Hoje eu quero de morango.']] : [[R, 'O marshmallow congelou.'], [A, 'Virou picolé.'], [R, 'A gente fez um picolé na fogueira.'], [A, 'Esse lugar é ótimo.']]);
      g.segurarNaCena(g.playerId(), null, 'none'); g.setSitting(false); g.releasePlayer(F.x - 1.35, F.z - 1.1, 0.9); g.releaseCompanion(F.x + 1.25, F.z - 1.3, -0.6); g.lockPlayer(true); await cam.voltar(); g.lockPlayer(false);
    } }); }

  // ---------------------------------------------------------------- o ofurô cheio de céu
  const OF = L.ofuro, ceu = aguaDeCeu(); ofuro.agua.material = ceu; { const geo = ofuro.agua.geometry, p = geo.getAttribute('position'), uv = new Float32Array(p.count * 2); geo.computeBoundingBox(); const b = geo.boundingBox!, plano = b.max.y - b.min.y < 0.01; for (let i = 0; i < p.count; i++) { uv[i * 2] = 0.5 + p.getX(i) / (OFURO.raio * 2); uv[i * 2 + 1] = 0.5 + (plano ? p.getZ(i) : p.getY(i)) / (OFURO.raio * 2); } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
  { const q = no({ x: OF.x, z: OF.z, giro: 0.72 }); canto({ id: 'ofuro', x: q(0, 0, 1.95).x, z: q(0, 0, 1.95).z, raio: 1.4, label: 'Não olhar', icon: '♨️', a: q(-0.62, 0, 1.72), b: q(0.62, 0, 1.72), olha: OF, tomada: { de: q(0.5, 3.5, 2.5), para: q(0, 0.72, 0.1), fov: 44, fovEmPe: 56 },
    cena: async (g, n) => { await t.esperar(0.5); g.som('gota'); await conversa(g, n ? [[R, 'Uma delas mexeu.'], [A, 'Estrela mexe.'], [R, 'Mexe?']] : [[R, 'Não era pra olhar.'], [A, 'Agora já foi.'], [R, 'Que fundo.'], [A, 'Não é fundo. É longe.']]); } }); }

  // ---------------------------------------------------------------- a rede: alguém ronca, e não tem ninguém
  const RE = L.rede, pano = rede.getObjectByName('rede')!, zes = new Zes(); zes.malha.position.set(RE.x, 1.3, RE.z); w.root.add(zes.malha); let acordou = 0, sopro = 2, fase = 0;
  { const q = no(RE); canto({ id: 'rede', x: q(0, 0, 1.0).x, z: q(0, 0, 1.0).z, raio: 1.5, label: 'Não acordar', icon: '💤', a: q(-0.75, 0, 1.45), b: q(0.6, 0, 1.5), olha: RE, tomada: { de: q(1.5, 1.9, 4.2), para: q(0, 0.95, 0.2), fov: 46, fovEmPe: 58 },
    cena: async (g, n) => {
      if (n) { await conversa(g, roda<readonly Fala[]>([[[A, 'Shh.'], [R, 'Eu não falei nada.'], [A, 'Você ia falar.']], [[R, 'Ele podia pelo menos estar aqui.'], [A, 'Cada um dorme como pode.']]], n - 1)); return; }
      await conversa(g, [[R, 'Tem alguém dormindo.'], [A, 'Não tem ninguém.'], [R, 'E quem tá roncando?']]); acordou = 2.6; g.som('tropecinho'); await t.esperar(1.5); await conversa(g, [[A, '…Parou.'], [R, 'Acordou.']]); acordou = 0; sopro = 0; await t.esperar(1.6); await conversa(g, [[A, 'Voltou.'], [R, 'Tem sono pesado, esse ninguém.']]);
    } }); }

  // ---------------------------------------------------------------- a fonte que bebe
  { const q = no(L.fonte); canto({ id: 'fonte', x: q(0, 0, 1.5).x, z: q(0, 0, 1.5).z, raio: 1.7, label: 'Olhar a fonte', icon: '⛲', a: q(-0.6, 0, 1.75), b: q(0.6, 0, 1.75), olha: L.fonte, tomada: { de: q(-2.9, 2.3, 3.4), para: q(0, 1.0, 0.2), fov: 46, fovEmPe: 54 },
    cena: async (g, n) => { await t.esperar(0.6); await conversa(g, n ? [[R, 'Ainda tá bebendo.'], [A, 'Deixa ele. Ela. Deixa.']] : [[A, 'Ela tá bebendo.'], [R, 'A fonte?'], [A, 'A fonte.'], [R, 'Deve ter tido um dia daqueles.']]); } }); }

  // ---------------------------------------------------------------- o pé de xícara
  const pe = new PeDeXicara(), X = PE_DE_XICARA; w.add(w.place(pe.group, X.x, 0, X.z)); const naMao = new THREE.Group(); { const c = pe.group.children.find((m) => m instanceof THREE.InstancedMesh) as THREE.InstancedMesh, m = new THREE.Mesh(c.geometry, toon(0xffffff, { doubleSide: true })); m.scale.setScalar(1.2); naMao.add(m); }
  canto({ id: 'pe-de-xicara', x: X.x + 0.3, z: X.z + 1.2, raio: 1.7, label: 'Colher uma xícara', icon: '🫖', a: v(X.x - 0.5, 0, X.z + 1.75), b: v(X.x + 1.25, 0, X.z + 1.55), olha: X, tomada: { de: v(X.x + 1.6, 2.1, X.z + 4.9), para: v(X.x + 0.1, 1.35, X.z + 0.3), fov: 46, fovEmPe: 56 },
    cena: async (g, n) => {
      pe.colher(); g.som('pegar'); g.segurarNaCena(g.playerId(), naMao, 'none'); await t.esperar(0.6);
      if (n) { await conversa(g, roda<readonly Fala[]>([[[A, 'Vazia.'], [R, 'Tá verde ainda.']], [[A, 'Essa também.'], [R, 'A gente devolve?'], [A, 'Como é que devolve?']]], n - 1)); g.segurarNaCena(g.playerId(), null, 'none'); return; }
      await conversa(g, [[A, 'Dá xícara.'], [R, 'No pé?'], [A, 'No pé. Mas vem vazia.']]); g.segurarNaCena(g.playerId(), null, 'none'); const [cx, cy, cz] = X.cheia; await cam.ir({ de: v(X.x + cx + 0.55, cy + 0.62, X.z + cz + 1.35), para: v(X.x + cx, cy + 0.12, X.z + cz), fov: 36 }, 1.3); await t.esperar(0.5);
      await conversa(g, [[R, 'Menos aquela.'], [A, 'Tá quente.'], [R, 'Deixa. Deve ser de alguém.']]);
    } });

  // ---------------------------------------------------------------- a lua que nada, vista da ponte
  const E = EIXO_DA_PONTE, naPonte = (a: number, b: number): THREE.Vector3 => v(E.x + E.ux * a - E.uz * b, 0, E.z + E.uz * a + E.ux * b); { const a = naPonte(-0.42, 0), b = naPonte(0.42, 0), longe = v(LUA.x, 0, LUA.z), olho = v(E.x + (E.x - LUA.x) * 0.06 + 0.4, 2.0, E.z + 4.6);
    canto({ id: 'lua', x: E.x, z: E.z, raio: 1.5, label: 'Olhar pra cima', icon: '🌙', a, b, olha: longe, tomada: { de: olho, para: v(E.x - 0.6, 5.1, E.z - 4), fov: 62, fovEmPe: 72, fixa: true },
      cena: async (g, n) => { await t.esperar(1.0); if (aLuaEncheu(g)) { await conversa(g, n % 2 ? [[R, 'Qual das duas tá na frente?'], [A, 'É uma roda, bebito.']] : [[R, 'Agora são duas.'], [A, 'Ninguém mais tá guardando lugar.']]); await t.esperar(1.2); return; } await conversa(g, n ? [[R, 'Ela continua nadando.'], [A, 'Ela não tem outra coisa pra fazer.']] : [[A, 'Cadê a lua?'], [R, 'Ali. Nadando.'], [A, 'É metade.']]); await t.esperar(1.6); if (!n) await conversa(g, [[A, 'Tem lugar pra mais uma.']]); await t.esperar(0.8); } }); }

  // ---------------------------------------------------------------- o último chalé: escuro e trancado
  let breuDoUltimo = new THREE.Group(); const U = CHALES[CHALES.length - 1], doChale = no(U), breu = toon(P.avessoEscuro); { const q = new THREE.Group(); q.position.set(U.x, 0, U.z); q.rotation.y = U.giro; for (const [x, y, l, a] of [[0.92, 1.65, 1.0, 1.1], [0, 3.555, 0.92, 0.95]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), breu); m.position.set(x, y, 1.568); m.userData.semSombra = true; q.add(m); } q.name = 'breu-do-ultimo'; w.root.add(q); breuDoUltimo = q; }
  canto({ id: 'ultimo', x: doChale(-0.83, 0, 4.35).x, z: doChale(-0.83, 0, 4.35).z, raio: 1.35, label: 'Bater na porta', icon: '🚪', a: doChale(-1.85, 0, 4.25), b: doChale(-1.0, 0, 4.4), olha: doChale(-0.6, 0, 0), tomada: { de: doChale(2.3, 2.35, 7.5), deEmPe: doChale(0.3, 2.5, 8.2), para: doChale(-0.5, 1.7, 1.9), fov: 47, fovEmPe: 54 },
    cena: async (g, n) => { if (n) { await conversa(g, [[R, 'Ainda apagado.'], [A, 'Então ainda tá aí.']]); return; } await conversa(g, [[R, 'Tá tudo apagado. Não tem ninguém.'], [A, 'Aqui é ao contrário.'], [R, '…']]); await t.esperar(0.9); g.som('tocToc', 1); await t.esperar(1.5); await conversa(g, [[A, 'A gente nem bateu.'], [R, 'Outro dia a gente volta.']]); } });

  const soltas = new CarpasSoltas(); w.root.add(soltas.group); let s = 0;
  return { mural, pe, breuDoUltimo, update(dt) {
    if (!pendurado && aLuaEncheu(g0) && g0.quantosChaveiros(DUAS_CARPAS)) { pendurado = chaveiro(DUAS_CARPAS); noGancho.add(pendurado); } if (pendurado) (pendurado.userData.bobo as ((x: number) => void) | undefined)?.(s);
    s += dt; const p = g0.playerPosition(), perto = Math.hypot(p.x - RE.x, p.z - RE.z); mural.update(dt, Math.hypot(p.x - M.x, p.z - M.z) < 14); soltas.update(dt); fonte.update(-dt); ofuro.update(dt); o.mastro.update(-dt); pe.update(dt); animarFogueira(fogo, s * 0.45); ofuro.agua.rotation.y += dt * 0.03;
    // o ronco: o pano enche e murcha no mesmo compasso
    acordou = Math.max(0, acordou - dt); fase += dt * (acordou > 0 ? 0 : 1.55); const ar = Math.sin(fase); pano.rotation.x = Math.sin(s * 0.9) * 0.09 * (acordou > 0 ? 0.3 : 1); pano.scale.y = 1.1 + ar * 0.06; zes.forca += ((acordou > 0 ? 0 : 1) - zes.forca) * (1 - Math.exp(-dt * 6)); zes.update(dt); if ((sopro -= dt) <= 0) { sopro = (Math.PI * 2) / 1.55; if (acordou <= 0 && perto < 7.5) g0.som('roncoNoCarro'); }
  } };
}
