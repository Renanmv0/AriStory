import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { GameAPI } from '../../../core/types';
import type { Cogumelinhos } from '../../../entities/bichos/avesso/Cogumelinhos';
import { PALETTE as P } from '../../../palette';
import { PE_DE_XICARA } from '../../../world/avesso/cantos';
import type { PeDeXicara } from '../../../world/avesso/cantos';
import type { CeuDoAvesso } from '../../../world/avesso/ceu';
import { LUA } from '../../../world/avesso/ceu';
import { Perola } from '../../../world/avesso/perola';
import { UltimaPorta, XicaraQuente } from '../../../world/avesso/ultimaPorta';
import { CHALES, EIXO_DA_PONTE } from '../../../world/chales/planta';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { A, R, conversa, suave, type CameraDePerto, type Relogio, type Tomada } from '../../aeroporto/ajudantes';
import { corpoDe, noLugarDe, noQuadro, ondeEsta, por, rumo, soltar, sossego, v } from './comum';
import { cartaDoAquininho } from './papeis';
import { COLHERAM, DEIXARAM, FICARAM, LERAM, OUVIRAM, PEGOU, PEROLAS, VIRAM_A_LUA, aLuaEncheu, passoDoFinal, perolas, temPerola } from './passos';

/**
 * QUEM GUARDA O LUGAR (`docs/O-AVESSO.md`, §9), a parte que se vive na Villa Koisa: o papel molhado que cai do céu, a carpa que não entra no
 * lado da outra, as três pérolas que esquentam no bolso de quem brincou até o fim, e a porta do último chalé. Na porta não se assiste: leva-se
 * um chá, vira-se de costas, e um outro dia senta-se um pouco. Ninguém aparece, e ninguém explica.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export const depuracaoDasCarpas = { marcos: [] as string[], /** o teste cala o que começa sozinho */ quieto: false, porta: null as UltimaPorta | null };
export const marco = (m: string): void => { depuracaoDasCarpas.marcos.push(m); };
const C = CHALES[CHALES.length - 1], doChale = noQuadro(C), PORTA = doChale(-0.82, 0, 1.55);
/** a tomada do céu: por cima dos telhados, a roda inteira no meio */
export const DO_CEU = (fov = 25): Tomada => ({ de: v(-3, 11, 5), para: v(LUA.x, LUA.y, LUA.z), fov, fovEmPe: fov * 1.75, fixa: true });

export function quemGuardaOLugar(w: WorldBuilder, { cam, t, ceu, turma, pe }: { cam: CameraDePerto; t: Relogio; ceu: CeuDoAvesso; turma: Cogumelinhos; pe: PeDeXicara }): { update(dt: number): void; porta: UltimaPorta; perola: Perola } {
  const g0 = w.game, porta = new UltimaPorta(), perola = new Perola(), naMao = new XicaraQuente(1.0), pronto = sossego(g0), calma = sossego(g0, 1.1); w.root.add(porta.group, perola.group); depuracaoDasCarpas.porta = porta; depuracaoDasCarpas.marcos = [];
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56, 6, 8), toon(P.avessoPapel, { doubleSide: true })); papel.castShadow = true; papel.visible = false; papel.name = 'papel-molhado'; w.root.add(papel); const plano = papel.geometry.getAttribute('position').clone();
  const amassar = (k: number, q: number): void => { const a = papel.geometry.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const x = plano.getX(i), y = plano.getY(i); a.setZ(i, (Math.sin(y * 9 + q * 5) * 0.06 + Math.cos(x * 8 - q * 4) * 0.04) * k); } a.needsUpdate = true; papel.geometry.computeVertexNormals(); };
  const arrumar = (g: GameAPI): void => {
    const n = perolas(g); for (let i = 0; i < 3; i++) ceu.carpa.tercos[i] = i < n ? 1 : 0; const cheia = aLuaEncheu(g); ceu.carpa.cheia = cheia ? 1 : 0; ceu.carpa.passo = n >= 3 && !cheia ? 0.12 : g.flag(LERAM) && !cheia ? 0.6 : 1; ceu.carpa.vulto = n >= 3 && !cheia ? 0.8 : 0;
    porta.degrau(cheia || g.flag(FICARAM) ? 'nada' : g.flag(PEGOU) ? (n >= 2 ? 'lavada' : 'marca') : g.flag(DEIXARAM) ? 'cheia' : 'nada'); pe.semACheia = g.flag(COLHERAM); porta.acender(cheia ? 1 : 0); porta.abrir(cheia ? 0.62 : 0);
  };

  // ================================================================== 1. o papel molhado
  const chegouPapel = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true); marco('papel'); const a = g.playerPosition().clone(), b = g.companionPosition().clone(), f = g.playerFacing(), chao = v(a.x + Math.sin(f) * 1.25, 0, a.z + Math.cos(f) * 1.25), meio = a.clone().add(b).multiplyScalar(0.5); g.holdCompanion(chao.x, chao.z); papel.visible = true; papel.scale.setScalar(1);
    const lado = v(Math.cos(f), 0, -Math.sin(f)), tomada = (y: number): Tomada => ({ de: chao.clone().addScaledVector(v(Math.sin(f), 0, Math.cos(f)), 3.1).addScaledVector(lado, 1.1).setY(1.5), para: meio.clone().lerp(chao, 0.35).setY(y), fov: 48, fovEmPe: 62 }); void cam.ir(tomada(1.25), 1.5);
    await t.durante(3.3, (k) => { const y = 5.4 * (1 - k) + 0.03, s = 1 - k * 0.75; papel.position.set(chao.x + Math.sin(k * 15) * 0.55 * s, y, chao.z + Math.cos(k * 11) * 0.4 * s); papel.rotation.set(-Math.PI / 2 + Math.cos(k * 15) * 0.7 * s, Math.sin(k * 9) * 0.4 * s, f + k * 5); amassar(1, k * 3); });
    g.som('cartaMolhada'); papel.rotation.set(-Math.PI / 2, 0, f + 0.3); papel.position.copy(chao).setY(0.05); await t.durante(0.3, (k) => { amassar(0.42 * (1 - k * 0.5), 1); papel.scale.set(1 + Math.sin(k * Math.PI) * 0.16, 1 + Math.sin(k * Math.PI) * 0.12, 1); }); await cam.ir(tomada(0.75), 0.8);
    await conversa(g, [[R, 'Chegou uma carta.'], [A, 'Tá encharcada.']]); const carta = await cartaDoAquininho(); g.som('pegar'); papel.visible = false; await g.lerCarta(carta); await cam.ir(tomada(1.25), 0.7); await conversa(g, [[R, 'Quem é “ela”?'], [A, 'Vamos na ponte.']]); g.setFlag(LERAM); arrumar(g); marco('leram'); await cam.voltar(); soltar(g);
  };

  // ================================================================== 2. na ponte: ela guarda o lugar
  const E = EIXO_DA_PONTE, naPonte = (a: number, b: number): THREE.Vector3 => v(E.x + E.ux * a - E.uz * b, 0, E.z + E.uz * a + E.ux * b), longe = v(LUA.x, 0, LUA.z);
  const daPonte = (): Tomada => ({ de: v(E.x + (E.x - LUA.x) * 0.06 + 0.4, 2.0, E.z + 4.6), para: v(E.x - 0.6, 5.1, E.z - 4), fov: 62, fovEmPe: 72, fixa: true });
  const itLua = w.interact({ id: 'carpas:lua', x: E.x, z: E.z, radius: 1.7, label: 'Olhar pra cima', icon: '🌙', priority: 2, onInteract: async (g) => {
    marco('lua'); const a = naPonte(-0.42, 0), b = naPonte(0.42, 0); por(g, a, b, longe); await cam.ir(daPonte(), 1.4); await t.esperar(0.8); await conversa(g, [[R, 'Ela tá mais devagar.'], [A, 'Olha o outro lado da roda.']]); await cam.ir(DO_CEU(24), 1.8); marco('lado vazio'); await t.esperar(1.0);
    await conversa(g, [[R, 'Tá vazio.'], [A, 'Vai rodando junto. E ela não entra.'], [R, 'Tá guardando lugar.'], [A, 'Igual no cinema. Com o casaco.']]); await t.esperar(1.3); cam.cortar({ de: naPonte(0.05, -2.3).setY(1.35), para: naPonte(0, 0.3).setY(1.2), fov: 44, fovEmPe: 54 }); await conversa(g, [[R, 'E se a outra não voltar?'], [A, 'Quem guarda lugar não pensa nisso.']]); await t.esperar(1.6); await conversa(g, [[A, 'Pensa. Mas guarda.']]); await t.esperar(0.5);
    g.setFlag(VIRAM_A_LUA); g.unlock({ id: 'avesso-guarda-lugar', title: 'Guardando lugar', place: '???', note: 'Tem uma carpa no céu que nada só de um lado da roda. O outro lado ela guarda. Igual no cinema, com o casaco.', icon: '🌙' }); await cam.voltar(); soltar(g);
  } }), luaNova = noLugarDe(w, 'avesso:lua', itLua);

  // ================================================================== 3. as pérolas
  const bolso = (g: GameAPI, q: 'ari' | 'renan'): THREE.Vector3 => { const c = g.cabecaDe(corpoDe(g, q)), p = ondeEsta(g, q), f = corpoDe(g, q) === 'jogador' ? g.playerFacing() : g.companionFacing(); return v(p.x + Math.sin(f) * 0.24 + Math.cos(f) * 0.17, p.y + (c.y - p.y) * 0.45, p.z + Math.cos(f) * 0.24 - Math.sin(f) * 0.17); };
  /** os dois virados para a câmera de cena, e o lugar entre eles */
  const deFrente = (g: GameAPI): { meio: THREE.Vector3; tomada: Tomada } => { const a = g.playerPosition().clone(), b0 = g.companionPosition().clone(); if (a.distanceTo(b0) > 1.5 || a.distanceTo(b0) < 0.6) { const f = g.playerFacing(); b0.copy(a).add(v(Math.cos(f) * 0.95, 0, -Math.sin(f) * 0.95)); } const ang = g.anguloDaCamera(), dir = v(Math.sin(ang), 0, Math.cos(ang)), meio = a.clone().add(b0).multiplyScalar(0.5), ari = g.playerId() === 'ari' ? a : b0, ren = g.playerId() === 'ari' ? b0 : a, alvoA = meio.clone().addScaledVector(dir, 1.5).lerp(ren, 0.35), alvoR = meio.clone().addScaledVector(dir, 1.5).lerp(ari, 0.35); por(g, ari, ren, alvoA, alvoR); return { meio, tomada: { de: meio.clone().addScaledVector(dir, 3.0).setY(1.55), para: meio.clone().setY(1.05), fov: 46, fovEmPe: 54 } }; };
  const sobe = async (g: GameAPI, i: number, meio: THREE.Vector3, farelo: THREE.Mesh | null): Promise<void> => {
    g.som('perolaSobe'); const de = perola.p.clone(); await t.durante(1.5, (k) => { const q = k * k; perola.p.set(de.x + Math.sin(k * 7) * 0.16, de.y + q * 3.6, de.z + Math.cos(k * 7) * 0.16 - 0.16); perola.luz = 1 + k; farelo?.position.set(perola.p.x + 0.09, perola.p.y - 0.07, perola.p.z + 0.03); }); void meio;
    const ceuT = DO_CEU(26), dir = ceuT.para.clone().sub(ceuT.de).normalize(), ini = ceuT.de.clone().addScaledVector(dir, 7).add(v(0.3, -2.7, 0)), fim = v(0, 0, 0), m = v(0, 0, 0); cam.cortar(ceuT); marco(`sobe ${i + 1}`); await t.durante(2.7, (k) => { const q = suave(k); ceu.carpa.ondeDaPerola(i, fim); m.copy(ini).lerp(fim, 0.45).add(v(-7 + i * 7, -3, 0)); perola.p.set(0, 0, 0).addScaledVector(ini, (1 - q) ** 2).addScaledVector(m, 2 * q * (1 - q)).addScaledVector(fim, q * q); perola.tam = 1 + q * q * 13; perola.luz = 1.4; if (farelo) { farelo.scale.setScalar(perola.tam); farelo.position.copy(perola.p).add(v(0.09, -0.06, 0).multiplyScalar(perola.tam)); } });
    g.som('perolaChega', i); g.bump(PEROLAS, 1); perola.sumir(); await t.durante(1.1, (k) => { ceu.carpa.tercos[i] = Math.min(1, k * 1.2); });
  };
  const vemPerola = async (g: GameAPI): Promise<void> => {
    const i = perolas(g); g.lockPlayer(true); marco(`perola ${i + 1}`); const { meio, tomada } = deFrente(g); g.som('perolaNoBolso'); await cam.ir(tomada, 1.2); perola.tam = 0.9; perola.luz = 0;
    if (i < 2) {
      const dono = i === 0 ? 'renan' : 'ari', p0 = bolso(g, dono), alto = meio.clone().lerp(p0, 0.25).setY(1.32); perola.p.copy(p0); perola.group.visible = true; void t.durante(0.9, (k) => { perola.luz = k; });
      const farelo = i === 1 ? new THREE.Mesh(new THREE.IcosahedronGeometry(0.034, 1), toon(P.agulhasSecas)) : null; if (farelo) { farelo.position.copy(p0).add(v(0.09, -0.07, 0.03)); w.root.add(farelo); }
      await conversa(g, i === 0 ? [[R, 'Tem uma coisa quente no meu bolso.'], [A, 'Você guardou bolinho de novo?'], [R, 'Não é bolinho.']] : [[A, 'Agora é o meu bolso.'], [R, 'É bolinho?']]);
      await t.durante(1.3, (k) => { perola.p.lerpVectors(p0, alto, suave(k)); farelo?.position.copy(perola.p).add(v(0.09, -0.07, 0.03)); }); marco('saiu do bolso'); await conversa(g, i === 0 ? [[A, 'Tá subindo.'], [R, 'Era minha.'], [A, 'Era dela.']] : [[A, '…É bolinho E uma pérola.'], [R, 'Com farelo e tudo.']]);
      await sobe(g, i, meio, farelo);
      if (farelo) { const de = farelo.position.clone(), n = v(0, 0, 0); ceu.carpa.passo = 2.2; await t.durante(0.8, (k) => { ceu.carpa.nariz(n); farelo.position.lerpVectors(de, n, suave(k)); farelo.scale.setScalar(14 * (1 - k * 0.5)); }); farelo.removeFromParent(); g.som('nhacDaLua'); marco('nhac'); await t.durante(0.9, (k) => { ceu.carpa.passo = 2.2 - k * 1.6; }); } else { void t.durante(1.6, (k) => { ceu.carpa.passo = 0.6 + Math.sin(k * Math.PI) * 1.4; }); await t.esperar(1.5); }
      cam.cortar(tomada); await conversa(g, i === 0 ? [[A, 'Ela viu.'], [R, 'Será que tem mais?'], [A, 'O papel disse que sim.']] : [[A, 'Ela comeu o farelo.'], [R, 'Ela COMEU!'], [A, 'Avisa o Aquininho.']]);
    } else {
      await conversa(g, [[A, 'E aí?'], [R, 'Nada no meu bolso.'], [A, 'Nem no meu.']]); const u = turma.todos.find((q) => q.modo === 'vida') ?? turma.todos[0], dir = tomada.de.clone().sub(meio).setY(0).normalize(), lado = v(dir.z, 0, -dir.x), de = meio.clone().addScaledVector(lado, 4.2).addScaledVector(dir, 0.9), ate = meio.clone().addScaledVector(dir, 1.05).addScaledVector(lado, 0.25);
      turma.assumir(u, de.x, de.z); u.pe = 1; perola.group.visible = true; perola.luz = 0.8; let naCabeca = true; const segue = t.durante(40, () => { if (naCabeca) perola.p.set(u.x, u.y + 0.33 * u.tam, u.z); }); void segue; await new Promise<void>((ok) => { turma.correr(u, ate.x, ate.z, 1.7, ok); void t.esperar(4).then(ok); }); u.quer = { pe: 1, olho: 1, encara: rumo(u, meio) }; marco('ele achou'); await cam.ir({ ...tomada, para: meio.clone().addScaledVector(dir, 0.4).setY(0.75) }, 0.8);
      await conversa(g, [[R, 'Ele achou.'], [A, 'Ele tá com cara de quem ia ficar.']]); turma.gesto(u, 'cochicha'); await t.esperar(0.9); await conversa(g, [[R, '“Era dela”, ele falou.'], [A, 'Você entende cogumelo?'], [R, 'Só esse.']]); naCabeca = false; const p0 = perola.p.clone(), alto = p0.clone().setY(1.4); await t.durante(1.0, (k) => perola.p.lerpVectors(p0, alto, suave(k))); await sobe(g, i, meio, null);
      marco('parou'); const passo = ceu.carpa.passo; await t.durante(1.4, (k) => { ceu.carpa.passo = passo * (1 - k); ceu.carpa.vulto = k * 0.8; }); await t.esperar(0.8); await conversa(g, [[R, 'Ela parou.'], [A, 'Tá tudo aceso. Falta quem.'], [R, 'Essa forma no vazio… eu já vi essa carpa.'], [A, 'Onde?'], [R, 'Ela cuspiu em mim.']]); cam.cortar(tomada); await conversa(g, [[A, '…A DONA CARPA.'], [R, 'A da fonte!'], [A, 'Ela é de PEDRA, bebito.'], [R, 'E ele é um cogumelo com perna.'], [A, '…É. Vamos.']]); turma.seguirADupla(u);
      g.unlock({ id: 'avesso-perolas', title: 'Três pérolas', place: '???', note: 'Uma no bolso do Renan, uma no do Ari (com farelo), e uma que um cogumelo achou e devolveu. Do lado vazio da lua, apareceu a forma de alguém que a gente conhece.', icon: '🫧' });
    }
    arrumar(g); marco('perola entregue'); await cam.voltar(); soltar(g);
  };

  // ================================================================== 4. a porta do último chalé
  const frente = (): Tomada => ({ de: doChale(1.7, 1.95, 7.3), deEmPe: doChale(0.1, 2.2, 7.9), para: doChale(-0.75, 1.35, 2.4), fov: 42, fovEmPe: 54 }), F = (x: number, z: number): THREE.Vector3 => doChale(x, 0, z), olhaPorta = F(-0.82, 0);
  const itPorta = w.interact({ id: 'carpas:porta', x: F(-0.83, 4.35).x, z: F(-0.83, 4.35).z, radius: 1.6, label: 'Ouvir', icon: '🚪', priority: 2, onInteract: async (g) => { const p = passoDoFinal(g); if (p === 'porta') await ouvir(g); else if (p === 'xicara') await lembrar(g); else if (p === 'degrau') await deixar(g); else if (p === 'varanda') await ficar(g); } }), portaNova = noLugarDe(w, 'avesso:ultimo', itPorta);
  const clec = async (g: GameAPI, n: number): Promise<void> => { g.som('trancou', n); await t.esperar(0.6); };
  const ouvir = async (g: GameAPI): Promise<void> => {
    marco('clec'); por(g, F(-1.3, 4.55), F(-0.4, 4.7), olhaPorta); await cam.ir(frente(), 1.3); porta.aflicao = 0; void t.durante(1.2, (k) => { porta.aflicao = k * 0.8; }); await clec(g, 0); await conversa(g, [[R, 'Trancou.']]); await clec(g, 1); await conversa(g, [[R, 'Destrancou.']]); await clec(g, 0); await conversa(g, [[R, 'Trancou de novo.'], [A, 'Ele tá conferindo.'], [R, 'Conferindo o quê?'], [A, 'Se trancou.'], [R, 'Mas ele acabou de trancar.'], [A, 'Não adianta saber. Tem que ir lá ver.']]); await clec(g, 1); await clec(g, 0); await conversa(g, [[R, '…Eu faço isso com o fogão.'], [A, 'Todo mundo faz com alguma coisa.']]);
    await conversa(g, [[R, 'Boa noite! A gente só tá passando!']]); await t.esperar(1.5); await clec(g, 0); await conversa(g, [[A, 'Ele não vai abrir.'], [R, 'Com medo da gente?']]); await cam.ir({ de: doChale(0.15, 1.0, 5.1), para: doChale(-0.8, 0.55, 1.9), fov: 36, fovEmPe: 46, fixa: true }, 1.4); marco('a mancha'); await t.esperar(1.1); await conversa(g, [[A, 'Da gente, não.']]); await t.esperar(0.7); cam.cortar(frente()); await conversa(g, [[A, 'Ele precisa é de um chá.'], [R, 'Chá resolve?'], [A, 'Não. Mas é quente.'], [R, '…Aquela xícara. Do pé.'], [A, 'A que a gente tinha deixado pra alguém.']]);
    g.setFlag(OUVIRAM); void t.durante(1, (k) => { porta.aflicao = 0.8 * (1 - k); }); await cam.voltar(); soltar(g);
  };
  const lembrar = async (g: GameAPI): Promise<void> => { por(g, F(-1.3, 4.55), F(-0.4, 4.7), olhaPorta); await cam.ir(frente(), 1.1); await clec(g, 0); await conversa(g, [[R, 'Ainda tá conferindo.'], [A, 'Vamos buscar o chá.']]); await cam.voltar(); soltar(g); };
  const X = PE_DE_XICARA, itPe = w.interact({ id: 'carpas:xicara', x: X.x + 0.3, z: X.z + 1.2, radius: 1.8, label: 'Colher a xícara quente', icon: '🫖', priority: 2, onInteract: async (g) => {
    marco('colher'); const [cx, , cz] = X.cheia; por(g, v(X.x + 1.3, 0, X.z + 1.7), v(X.x - 0.45, 0, X.z + 1.85), { x: X.x + cx, z: X.z + cz }); await cam.ir({ de: v(X.x + 2.1, 1.85, X.z + 4.5), para: v(X.x + 0.5, 1.3, X.z + 1.1), fov: 42, fovEmPe: 56 }, 1.3); await conversa(g, [[A, 'Essa a gente tinha deixado pra alguém.'], [R, 'Era ele?']]); await t.esperar(0.5); await conversa(g, [[A, 'Agora é.']]); g.som('pegar'); pe.semACheia = true; g.setFlag(COLHERAM); segurar(g); await t.esperar(0.7); await conversa(g, [[R, 'Não derrama.'], [A, 'Não fala que derrama.']]); await cam.voltar(); soltar(g);
  } }), peNovo = noLugarDe(w, 'avesso:pe-de-xicara', itPe);
  let naMaoDele = false; const segurar = (g: GameAPI): void => { naMao.group.position.set(0, -0.05, 0.05); g.segurarNaCena('ari', naMao.group, 'none'); naMaoDele = true; }, largar = (g: GameAPI): void => { if (naMaoDele) g.segurarNaCena('ari', null, 'none'); naMaoDele = false; };
  const deixar = async (g: GameAPI): Promise<void> => {
    marco('deixar'); por(g, F(-0.95, 4.45), F(-0.05, 4.75), olhaPorta); await cam.ir({ de: doChale(1.5, 1.5, 6.3), para: doChale(-0.5, 0.75, 3.4), fov: 42, fovEmPe: 54 }, 1.3); await t.esperar(0.3); largar(g); porta.degrau('cheia'); g.som('colherNaCaneca'); g.setFlag(DEIXARAM); await t.esperar(0.7); await conversa(g, [[R, 'Bate e corre?'], [A, 'A gente vira de costas e vai devagar.'], [R, 'Igual com os cogumelinhos.'], [A, 'Igual com todo mundo.']]); await cam.voltar(); soltar(g); calmaria = 0;
  };
  // (agora é com quem joga: dar as costas e ir andando; quem fica olhando, espera)
  let calmaria = 0, reclamou = 0; const deCostas = (dt: number, g: GameAPI): void => {
    const p = g.playerPosition(), dx = PORTA.x - p.x, dz = PORTA.z - p.z, d = Math.hypot(dx, dz), f = g.playerFacing(), de = (dx * Math.sin(f) + dz * Math.cos(f)) / (d || 1); if (d > 30 || !g.andandoLivre('jogador') || g.emCameraDeCena() || g.emDialogo()) return;
    if (d > 4.0 && de < -0.25) calmaria += dt; else if (de > 0.25 && d < 9) { calmaria = 0; if ((reclamou += dt) > 9) { reclamou = -12; g.toast(`${A}: “Não fica olhando, bebito. Vem.”`, '🫖'); } } if (calmaria > 1.1 || d > 10) comecar(elePegou);
  };
  const elePegou = async (g: GameAPI): Promise<void> => {
    marco('range'); g.lockPlayer(true); por(g, F(-1.35, 6.35), F(-0.32, 6.55), F(-0.95, 12), F(-0.7, 12)); const rostos: Tomada = { de: doChale(-0.78, 1.5, 9.5), para: doChale(-0.8, 1.52, 5), fov: 23, fovEmPe: 36, fixa: true }; cam.cortar(rostos); await t.esperar(0.5); g.som('portaRangendo', 0); await t.durante(1.5, (k) => porta.abrir(0.16 * suave(k)));
    await conversa(g, [[R, 'Ouviu?'], [A, 'Não olha.'], [R, 'Não tô olhando.']]); g.som('colherNaCaneca'); await t.esperar(0.9); porta.degrau('marca'); g.som('portaRangendo', 1); await t.durante(0.9, (k) => porta.abrir(0.16 * (1 - suave(k)))); await clec(g, 0); g.setFlag(PEGOU); await conversa(g, [[R, 'Posso olhar agora?']]); await t.esperar(1.0); await conversa(g, [[A, '…Agora pode.']]);
    por(g, F(-1.25, 5.4), F(-0.3, 5.6), F(-0.44, 3.4)); cam.cortar({ de: doChale(0.5, 1.05, 4.95), para: doChale(-0.5, 0.26, 3.55), fov: 34, fovEmPe: 46, fixa: true }); marco('a marca'); await t.esperar(0.8); await conversa(g, [[R, 'Ele pegou.'], [A, 'Pegou.']]); cam.cortar(frente()); await t.esperar(0.5); g.som('gole'); await t.esperar(2.1); await conversa(g, [[R, 'Ele faz barulho pra tomar chá.'], [A, 'Eu também faço.'], [R, 'Eu SEI.']]);
    g.unlock({ id: 'avesso-xicara', title: 'Um chá no degrau', place: '???', note: 'A gente deixou, virou de costas e foi andando devagar. Quando olhou, só tinha a marca da xícara.', icon: '🫖' }); arrumar(g); await cam.voltar(); soltar(g);
  };

  // ------------------------------------------------ sentar um pouco (a xícara voltou lavada)
  const assento = new THREE.Object3D(); assento.position.copy(doChale(-0.83, 0.32, 3.5)); assento.rotation.y = C.giro; w.root.add(assento);
  const andar = async (g: GameAPI, s: number): Promise<void> => { let n = 0, prox = 0; await t.durante(s, (k, dt) => { prox -= dt; porta.anda = Math.sin(k * s * 1.05); if (prox < 0) { prox = 0.52; g.som('passoLaDentro', n++); } }); };
  const ficar = async (g: GameAPI): Promise<void> => {
    marco('lavou'); por(g, F(-1.3, 4.55), F(-0.3, 4.7), F(-0.44, 3.4)); const perto: Tomada = { de: doChale(0.45, 1.15, 5.0), para: doChale(-0.46, 0.3, 3.58), fov: 32, fovEmPe: 44, fixa: true }; await cam.ir(perto, 1.4); await t.esperar(0.4); await conversa(g, [[R, 'Ele lavou.'], [A, 'E botou de cabeça pra baixo pra secar.'], [R, 'Tem um biscoito do lado.'], [A, 'Partido no meio.']]); g.som('pegar'); const { ari, renan } = porta.biscoito; await cam.ir(frente(), 0.9); ari.visible = renan.visible = false; const metade = (q: THREE.Group): THREE.Group => { const c = q.clone(); c.visible = true; c.position.set(0, -0.02, 0.06); c.rotation.set(0.5, 0, 0); return c; }; g.segurarNaCena('ari', metade(ari), 'none'); g.segurarNaCena('renan', metade(renan), 'none');
    await conversa(g, [[R, 'Um pedaço pra cada.'], [R, 'O seu é maior.'], [A, 'Ele me entendeu.']]); g.som('nhac'); await t.esperar(0.5); g.segurarNaCena('ari', null, 'none'); g.segurarNaCena('renan', null, 'none'); await conversa(g, [[A, 'Vamos sentar um pouco?'], [R, 'Ele não chamou.'], [A, 'Não vai chamar.']]);
    // de costas para a porta, no degrau
    porta.degrau('seca'); porta.xicara.group.position.set(-0.83, 0.32 + 0.164, 3.28); const y = 0.06 - 0.53, eA = g.playerId() === 'ari'; g.freeCompanion(); g.ridePlayer(assento, v(eA ? -0.4 : 0.4, y, 0), 1, 0); g.rideCompanion(assento, v(eA ? 0.4 : -0.4, y, 0), 1, 0); g.setSitting(true); g.som('sentar'); const sentados: Tomada = { de: doChale(0.15, 1.15, 7.4), para: doChale(-0.82, 0.98, 3.0), fov: 37, fovEmPe: 48, fixa: true }, rente: Tomada = { de: doChale(0.95, 0.75, 5.6), para: doChale(-0.85, 0.8, 2.4), fov: 38, fovEmPe: 52, fixa: true }; cam.cortar(sentados); marco('sentados'); porta.aflicao = 1; await andar(g, 3.4);
    await conversa(g, [[R, 'Ele anda pra lá e pra cá.'], [A, 'É de noite que dá isso.'], [R, 'Dá o quê?'], [A, 'Vontade de ir e vontade de ficar. Ao mesmo tempo.'], [R, 'E aí faz o quê?'], [A, 'Anda.']]); void cam.ir(rente, 2.4); await andar(g, 2.6);
    let n = 0; for (;;) {
      const i = await g.ask('Ficar mais um pouco?', ['Ficar', 'Levantar']); if (i !== 0) break; n++; marco(`ficou ${n}`);
      if (n === 1) { await andar(g, 2.2); await conversa(g, [[R, 'Quer que eu conte uma coisa?'], [A, 'Conta.'], [R, 'O hipopótamo sua vermelho.']]); await t.durante(0.8, (k) => { porta.aflicao = 1 - 0.35 * k; }); await t.esperar(1.0); await conversa(g, [[A, 'Credo.'], [R, 'Ele parou pra ouvir.'], [A, 'Claro que parou. Vermelho COMO?']]); await andar(g, 1.6); }
      else if (n === 2) { await conversa(g, [[R, 'Eu não sei mais o que falar.'], [A, 'Não precisa falar.']]); void cam.ir({ de: doChale(-0.1, 0.95, 5.9), para: doChale(-0.82, 0.72, 2.2), fov: 34, fovEmPe: 46, fixa: true }, 3.0); await andar(g, 2.6); await t.durante(1.4, (k) => { porta.aflicao = 0.65 - 0.5 * suave(k); porta.anda *= 0.94; }); g.som('tabuaEstala'); marco('sentou'); await t.esperar(1.5); await conversa(g, [[R, 'Ele sentou.'], [A, 'Do outro lado da porta.'], [R, 'A gente tá costas com costas.'], [A, 'Não olha.']]); }
      else if (n === 3) { void cam.ir(sentados, 2.6); g.aconchegar(true); await t.esperar(3.4); g.som('toqueDeDentro', 0); await t.esperar(1.6); g.som('toqueDeDentro', 1); marco('toc toc'); await t.esperar(1.3); void t.durante(2, (k) => { porta.aflicao = 0.15 * (1 - k); }); await t.esperar(2.4); await conversa(g, [[R, 'O que você falou pra ele?'], [A, 'Toc toc.'], [R, 'E o que quer dizer?'], [A, 'Toc toc, ué.']]); break; }
    }
    g.aconchegar(false); g.setSitting(false); por(g, F(-1.3, 4.6), F(-0.3, 4.75), olhaPorta); cam.cortar(frente());
    if (n < 2) { porta.degrau('lavada'); porta.biscoito.group.visible = false; await conversa(g, [[R, 'A gente volta.'], [A, 'Volta mesmo.']]); void t.durante(1, (k) => { porta.aflicao *= 1 - k; }); await cam.voltar(); soltar(g); return; }
    await conversa(g, [[R, 'Boa noite, moço.'], [A, 'Amanhã a gente volta.']]); await t.esperar(0.9); g.som('trancou', 0); marco('uma vez'); await t.esperar(1.9); await conversa(g, [[R, 'Trancou.']]); await t.esperar(0.6); await conversa(g, [[A, 'Uma vez só.']]); porta.aflicao = 0; g.setFlag(FICARAM); g.unlock({ id: 'avesso-varanda', title: 'Costas com costas', place: '???', note: 'A gente sentou no degrau e ele sentou do outro lado da porta. Ninguém falou nada. Na hora de ir embora ele trancou uma vez só.', icon: '🚪' }); arrumar(g); await cam.voltar(); soltar(g);
  };

  let primeiro = true, ocupado = false; const comecar = (f: (g: GameAPI) => Promise<void>): void => { if (ocupado) return; ocupado = true; void f(g0).finally(() => { ocupado = false; }); };
  return { porta, perola, update(dt) {
    if (primeiro) { primeiro = false; arrumar(g0); if (g0.flag(COLHERAM) && !g0.flag(DEIXARAM)) segurar(g0); } porta.update(dt); perola.update(dt); if (naMaoDele) naMao.update(dt); const p = passoDoFinal(g0), solto = !ocupado && !depuracaoDasCarpas.quieto;
    luaNova(p === 'lua'); portaNova(p === 'porta' || p === 'xicara' || p === 'degrau' || p === 'varanda'); itPorta.label = p === 'porta' ? 'Ouvir' : p === 'degrau' ? 'Deixar a xícara' : p === 'varanda' ? 'Olhar a xícara' : 'Ouvir'; itPorta.icon = p === 'porta' || p === 'xicara' ? '👂' : '🫖'; peNovo(p === 'xicara');
    const ja = pronto(dt), com = calma(dt); if (!solto) return; if (p === 'papel' && ja) comecar(chegouPapel); else if (temPerola(g0) && com) comecar(vemPerola); else if (p === 'costas') deCostas(dt, g0);
  } };
}
