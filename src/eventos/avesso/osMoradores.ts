import * as THREE from 'three';
import { toon } from '../../core/materials';
import { Castor, FICHA_DA_TORA, FICHA_DO_SENHOR_GRAVETO, FICHA_DO_TOCO, type FichaDeCastor } from '../../entities/bichos/chales/Castor';
import { PATINHO, PATO_BRANCO, PatoDoLago } from '../../entities/bichos/PatoDoLago';
import { PALETTE as P } from '../../palette';
import { doAvesso } from '../../world/avesso/cores';
import { alturaDoDique, pilhaDeGravetos } from '../../world/chales/barragem';
import { LUGARES, S, arcoDaBarragem, naAgua } from '../../world/chales/planta';
import { RECEPCAO, naRecepcao } from '../../world/chales/recepcao';
import { repintar } from '../../world/halloween/repintar';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';

/**
 * QUEM MORA NA VILLA KOISA, do lado de fora (`docs/O-AVESSO.md`, §7). Todo mundo de cá tem o seu de lá, e ninguém é mau: cada um é só
 * o contrário.
 *
 *  - o SENHOR GRAVETO na recepção: o Gravetinho adulto, do mesmo tamanho, que pergunta o motivo da SAÍDA;
 *  - o SEU TOCO e a DONA TORA desfazendo a barragem: as lascas saem do chão e voltam para a árvore, e cada galho é devolvido;
 *  - os PATOS, andando de costas, os patinhos na frente e a mãe por último, pedindo desculpa para quem passa.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const aqui = (x: number, z: number) => ({ minX: x - 0.05, maxX: x + 0.05, minZ: z - 0.05, maxZ: z + 0.05 });
const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
export function castorDoAvesso(f: FichaDeCastor, x = 0, z = 0): Castor { const c = new Castor(aqui(x, z), f); repintar(c.group, doAvesso); c.group.position.set(x, 0, z); c.entrarEmServico(); return c; }

// ================================================================== o Senhor Graveto
export function oSenhorGraveto(w: WorldBuilder): { castor: Castor; posto(): void; update(dt: number): void } {
  const q = naRecepcao(0, RECEPCAO.caixote, RECEPCAO.atras), c = castorDoAvesso(FICHA_DO_SENHOR_GRAVETO, q.x, q.z); c.group.position.y = RECEPCAO.caixote; w.add(c.group);
  const posto = (): void => { c.group.position.copy(q); c.group.rotation.y = RECEPCAO.giro; c.tarefa = 'lista'; c.falando = false; c.encarar(q.x + Math.sin(RECEPCAO.giro) * 4, q.z + Math.cos(RECEPCAO.giro) * 4); }; posto(); let troca = 4;
  return { castor: c, posto, update(dt) { c.update(dt); if (!w.game.emCameraDeCena() && (troca -= dt) <= 0) { troca = 5 + (c.tarefa === 'lista' ? 0 : 4); c.tarefa = c.tarefa === 'lista' ? 'pasta' : 'lista'; } } };
}

// ================================================================== a barragem, de volta para a árvore
function aDevolucao(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio }): { update(dt: number): void } {
  const g0 = w.game, Ro = LUGARES.roendo, lado = new THREE.Vector2(-0.44, 0.44), toco = castorDoAvesso(FICHA_DO_TOCO, Ro.x + lado.x, Ro.z + lado.y); toco.group.rotation.y = Math.atan2(-lado.x, -lado.y); toco.tarefa = 'roer'; w.add(toco.group); w.blockCircle(toco.x, toco.z, 0.3);
  const L0 = 6.4, d = naAgua(S.barragem + arcoDaBarragem(L0) - 0.2, L0), noDique = v(d.x, alturaDoDique(L0), d.z), naPilha = v(Ro.x - 1.15, 0, Ro.z - 1.15), tora = castorDoAvesso(FICHA_DA_TORA, d.x, d.z); tora.group.position.copy(noDique); w.add(tora.group);
  const pilha = pilhaDeGravetos(9, 3); repintar(pilha, doAvesso); w.add(w.place(pilha, Ro.x - 1.75, 0, Ro.z - 0.35, 0.9)); w.blockCircle(Ro.x - 1.75, Ro.z - 0.35, 0.5);
  // as lascas: o mesmo voo de cá, de trás para a frente (do chão para o tronco)
  const N = 24, lascas = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1).scale(1.3, 0.45, 0.8), toon(P.avessoXicaraLilas), N), voo = Array.from({ length: N }, () => ({ b: v(0, -9, 0), vel: v(0, 0, 0), t: 9 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), s = v(0, 0, 0), p = v(0, 0, 0), boca = v(0, 0, 0); let vez = 0;
  lascas.frustumCulled = false; lascas.userData.semSombra = true; w.root.add(lascas); const longe = (c: Castor): number => { const q = g0.playerPosition(); return Math.hypot(q.x - c.x, q.z - c.z); };
  toco.aoRoer = () => { toco.dentes.getWorldPosition(boca); for (let i = 0; i < 2; i++) { const l = voo[vez = (vez + 1) % N], a = Math.random() * 6.28; l.b.copy(boca); l.vel.set(Math.cos(a) * 0.7, 1.2 + Math.random() * 0.9, Math.sin(a) * 0.7); l.t = 0; } if (longe(toco) < 9 && vez % 4 === 0) g0.som('roer'); };
  // o galho devolvido: sobe girando até a copa e gruda, com uma folha
  const galho = new THREE.Group(), pau = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.62, 7).rotateZ(Math.PI / 2), toon(P.avessoMadeira)), folha = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 7).scale(0.13, 0.03, 0.08).translate(0.3, 0.05, 0), toon(P.avessoFolhaNova, { glow: 0.2 })); galho.add(pau, folha); galho.visible = false; w.root.add(galho);
  type Fase = 'catando' | 'indo' | 'devolvendo' | 'voltando'; let fase: Fase = 'catando', f = 0, parado = false; const A0 = noDique, B0 = naPilha, dist = Math.hypot(B0.x - A0.x, B0.z - A0.z), copa = v(Ro.x, 2.9, Ro.z);
  /** quem anda é o bicho (com as pernas); a altura sai de quanto falta: do alto do dique ao chão */
  const ate = (q: THREE.Vector3, vel: number): boolean => { if (Math.hypot(q.x - tora.x, q.z - tora.z) < 0.06) return true; tora.seguir(q.x, q.z, vel); const k = Math.hypot(tora.x - A0.x, tora.z - A0.z) / dist; tora.group.position.y = A0.y * (1 - THREE.MathUtils.smoothstep(k, 0.15, 0.7)); return false; };
  let vx = 0;
  w.interact({ id: 'avesso:castores', x: Ro.x - 1.5, z: Ro.z + 1.7, radius: 1.9, label: 'Falar com os castores', icon: '🦫', onInteract: async (g) => {
    const n = vx++, a = v(Ro.x - 2.35, 0, Ro.z + 1.3), b = v(Ro.x - 1.7, 0, Ro.z + 2.75), T = FICHA_DO_TOCO.nome, D = FICHA_DA_TORA.nome; g.lockPlayer(true); g.releasePlayer(a.x, a.z, Math.atan2(toco.x - a.x, toco.z - a.z)); g.releaseCompanion(b.x, b.z, Math.atan2(toco.x - b.x, toco.z - b.z)); g.lockPlayer(true); g.holdCompanion(toco.x, toco.z); parado = true; const giro = toco.group.rotation.y; toco.tarefa = 'esperar'; toco.encarar(a.x + 0.8, a.z); if (fase !== 'indo' && fase !== 'voltando') tora.encarar(a.x, a.z);
    await o.cam.ir({ de: v(Ro.x + 1.7, 1.65, Ro.z + 4.6), deEmPe: v(Ro.x + 1.3, 1.9, Ro.z + 6.7), para: v(Ro.x - 1.0, 0.85, Ro.z + 0.5), fov: 48, fovEmPe: 66 }, 1.3); const diz = async (falas: readonly Fala[]): Promise<void> => { for (const [q, x] of falas) { toco.falando = q === T; tora.falando = q === D; await g.say([x], q); } toco.falando = tora.falando = false; };
    await diz(([[[R, 'Vocês tão… desfazendo a barragem?'], [D, 'Com jeito. Cada galho volta pro lugar dele.'], [A, 'Pra árvore?'], [T, 'A lasca também. É mais demorado, mas fica bem feito.'], [R, 'E quando terminar?'], [T, 'Aí nunca teve barragem. Está quase no começo.']], [[A, 'Falta muito?'], [T, 'Falta pouco pra faltar tudo.'], [R, 'Isso é bom?'], [D, 'É o começo, menino. Todo mundo gosta de começo.']], [[R, 'Quer ajuda?'], [D, 'Quer desajudar? Então senta ali.'], [A, 'A gente é bom nisso.']]] as ReadonlyArray<readonly Fala[]>)[n % 3]);
    await o.cam.voltar(); parado = false; toco.encarar(toco.x + Math.sin(giro), toco.z + Math.cos(giro)); toco.tarefa = 'roer'; g.freeCompanion(); g.lockPlayer(false);
  } });
  return { update(dt) {
    toco.update(dt); if (!parado || fase === 'indo' || fase === 'voltando') f += dt;
    if (fase === 'catando') { tora.tarefa = parado ? 'esperar' : 'catar'; if (f > 2.6 && !parado) { fase = 'indo'; f = 0; } }
    else if (fase === 'indo') { tora.tarefa = 'carregar'; if (ate(B0, 0.72)) { tora.encarar(Ro.x, Ro.z); fase = 'devolvendo'; f = 0; galho.visible = true; if (longe(tora) < 9) g0.som('roer'); } }
    else if (fase === 'devolvendo') { tora.tarefa = parado ? 'esperar' : 'acenar'; const k = Math.min(1, f / 1.9), q = k * k * (3 - 2 * k); galho.position.set(tora.x + (copa.x - tora.x) * q, 0.62 + (copa.y - 0.62) * q, tora.z + (copa.z - tora.z) * q); galho.rotation.set(0, q * 7, q * 0.9); galho.scale.setScalar(1 - Math.max(0, k - 0.85) * 5); folha.scale.setScalar(Math.max(0.001, q)); if (k >= 1 && galho.visible) { galho.visible = false; if (longe(tora) < 9) g0.som('cogumeloPlantou'); } if (f > 2.8 && !parado) { fase = 'voltando'; f = 0; } }
    else { tora.tarefa = 'esperar'; if (ate(A0, 0.95)) { tora.encarar(A0.x - 1, A0.z + 0.4); fase = 'catando'; f = 0; } }
    tora.update(dt);
    voo.forEach((l, i) => { l.t += dt; const vivo = l.t < 0.8, u = Math.max(0, 0.8 - l.t); p.copy(l.b).addScaledVector(l.vel, u); p.y -= 3 * u * u; if (p.y < 0.02) p.y = 0.02; M.compose(p, Q.setFromEuler(E.set(u * 9 + i, u * 7, i)), s.setScalar(vivo ? 0.03 * Math.min(1, l.t * 8 + 0.3) : 0)); lascas.setMatrixAt(i, M); }); lascas.instanceMatrix.needsUpdate = true;
  } };
}

// ================================================================== os patos de costas
/** a volta deles, pela trilha da entrada (todos andam de costas: o rabo vai na frente) */
const VOLTA: ReadonlyArray<readonly [number, number]> = [[-17.6, 9.6], [-14.9, 10.6], [-13.9, 12.6], [-15.0, 14.9], [-17.9, 15.9], [-20.4, 14.9], [-21.0, 12.6], [-19.9, 10.6]];
function osPatos(w: WorldBuilder, { cam }: { cam: CameraDePerto }): { update(dt: number): void; fila: ReadonlyArray<THREE.Object3D> } {
  const g0 = w.game, curva = new THREE.CatmullRomCurve3(VOLTA.map(([x, z]) => v(x, 0, z)), true, 'centripetal'), L = curva.getLength(), laranja = toon(P.avessoAcesoRosa), quem = [0, 1, 2, 3].map((i) => {
    const mae = i === 3, p = new PatoDoLago(aqui(0, 0), { ...(mae ? PATO_BRANCO : PATINHO), semente: 60 + i }); p.entrarEmServico(); p.gestosDeAgua = false; p.aoSoar = null; const e = (mae ? 1.75 : 2.05) * p.escala; p.group.scale.setScalar(e); const alto = -new THREE.Box3().setFromObject(p.group).min.y / e + (mae ? 0.07 : 0.06); repintar(p.group, doAvesso);
    const k = mae ? 1 : 0.62, pes = [-1, 1].map((l) => { const q = new THREE.Group(); q.name = `pe-${l}`; q.position.set(l * 0.075 * k, 0, -0.02 * k); const perna = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * k, 0.014 * k, alto, 6).translate(0, -alto / 2, 0), laranja), pe = new THREE.Mesh(new THREE.SphereGeometry(0.05 * k, 8, 5).scale(0.9, 0.22, 1.35).translate(0, -alto + 0.008, 0.03 * k), laranja); q.add(perna, pe); p.group.add(q); return q; });
    w.add(p.group); return { p, pes, alto: alto * e, atras: mae ? 3.1 : i * 0.88, fase: i * 1.7, pula: 0 };
  }); let u = 0, para = 0, vez = 0, som = 3, rel = 0; const a = v(0, 0, 0), b = v(0, 0, 0);
  const it = w.interact({ id: 'avesso:patos', x: 0, z: 0, radius: 1.7, priority: -1, label: 'Deixar passar', icon: '🦆', onInteract: async (g) => {
    const n = vez++; para = 99; g.lockPlayer(true); g.som('piado'); const m = quem[3].p.group.position.clone(), f = quem[1].p.group.position, p0 = g.playerPosition(), q0 = g.companionPosition(), dx = p0.x - m.x, dz = p0.z - m.z, d = Math.hypot(dx, dz) || 1, L = dz * (q0.x - m.x) - dx * (q0.z - m.z) > 0 ? -1 : 1; g.holdCompanion(m.x, m.z); await cam.ir({ de: v(m.x + (dx / d) * 1.5 + (dz / d) * 3.5 * L, 1.8, m.z + (dz / d) * 1.5 - (dx / d) * 3.5 * L), para: v((m.x * 2 + f.x + p0.x * 0.8) / 3.8, 0.55, (m.z * 2 + f.z + p0.z * 0.8) / 3.8), fov: 50, fovEmPe: 64 }, 1.1); await conversa(g, ([[['Os patinhos', 'Desculpa. Desculpa. Desculpa.'], [R, 'Magina. A gente que tava no caminho.'], ['A pata', 'Perdão por existir pra esse lado.'], [A, 'Ela é muito educada.'], [R, 'Eles tão andando de costas.'], [A, 'Ou a gente.']], [['A pata', 'Desculpa de novo.'], [R, 'Não foi nada!'], ['A pata', 'Foi, sim. Ontem. Amanhã eu explico.']], [['Os patinhos', 'Com licença de ter passado.'], [A, 'Toda.']]] as ReadonlyArray<readonly Fala[]>)[n % 3]); for (const q of quem) q.pula = 1; para = 0.9; await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  } });
  return { fila: quem.map((q) => q.p.group), update(dt) {
    rel += dt; const p = g0.playerPosition(), q0 = g0.companionPosition(); let perto = false; for (const q of quem) for (const z of [p, q0]) if (Math.hypot(z.x - q.p.group.position.x, z.z - q.p.group.position.z) < 0.95) perto = true; if (perto && para < 0.4) para = 0.4; if (para > 0) para -= dt; else u = (u + (dt * 0.62) / L) % 1; const andando = para <= 0;
    quem.forEach((q, i) => { const k = (((u - q.atras / L) % 1) + 1) % 1; curva.getPointAt(k, a); curva.getTangentAt(k, b); q.pula = Math.max(0, q.pula - dt * 2.2); const passo = Math.sin(rel * 9 + q.fase), o = q.p.group; if (andando) o.rotation.y = Math.atan2(-b.x, -b.z); q.p.update(dt); o.position.set(a.x, q.alto + Math.sin(q.pula * Math.PI) * 0.16 + (andando ? Math.abs(passo) * 0.018 : 0), a.z); o.rotation.z = andando ? passo * 0.09 : 0; o.rotation.x = para > 0.4 && i < 4 ? 0.22 : 0; q.pes.forEach((e, j) => { e.rotation.x = andando ? (j ? -1 : 1) * passo * 0.55 : 0; }); });
    const m = quem[3].p.group.position; it.moveTo(m.x, m.z); if ((som -= dt) <= 0) { som = 3.4; if (andando && Math.hypot(p.x - m.x, p.z - m.z) < 6) g0.som('piado'); }
  } };
}

export interface Moradores { graveto: ReturnType<typeof oSenhorGraveto>; patos: ReturnType<typeof osPatos>; update(dt: number): void }
export function osMoradores(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio }): Moradores {
  const graveto = oSenhorGraveto(w), dique = aDevolucao(w, o), patos = osPatos(w, o);
  return { graveto, patos, update(dt) { graveto.update(dt); dique.update(dt); patos.update(dt); } };
}
