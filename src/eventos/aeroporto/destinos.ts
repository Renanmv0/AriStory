import * as THREE from 'three';
import { pose, POSE_NEUTRA, type PoseLivre } from '../../characters/poseLivre';
import { toon } from '../../core/materials';
import type { GameAPI, SceneAmbient } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { MaqueteDoResort } from '../../world/aeroporto/maqueteDoResort';
import { JANELA_Y, JANELAS, ROTA, SALA, DESTINOS, type PainelDaRota, type ParedeDeAviao } from '../../world/aeroporto/salaDosDestinos';
import { folhetoInteiro } from '../../world/aeroporto/coisasDoCapy';
import { NOME_DO_RESORT, RESORT } from '../../world/chales/nome';
import { CHEGARAM_NA_CIDADEZINHA, DESTINO_VISTO } from '../ViagemDosBebitos';
import { A, conversa, R, sentarAqui, suave, type CameraDePerto, type Fala, type Relogio, type Tomada } from './ajudantes';
import { CAPY_CONVIDOU } from './feriasDoCapy/fase';

/**
 * =============================================== O QUE SE FAZ NA SALA DOS DESTINOS
 *
 * A ilhinha chega embrulhada em nuvem. Os dois assopram juntos, no três: as nuvens abrem, as luzinhas acendem uma a uma, o
 * aviãozinho entra com o nome na faixa, e a câmera voa rio acima até o chalé do coração. Dali em diante dá para voar outra
 * vez, ou fazer anoitecer lá dentro. As falas são PROVISÓRIAS.
 *
 * Cada coisa da sala é uma conversa: a janela aberta, as cortininhas abaixadas (que não deixam), a rota, o folheto e as malas.
 */
export interface PalcoDosDestinos { t: Relogio; cam: CameraDePerto; maquete: MaqueteDoResort; parede: ParedeDeAviao; rota: PainelDaRota; folhetos: THREE.Object3D; malas: THREE.Object3D }
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const LUGAR = 'Sala dos destinos';
const emPe = (): boolean => innerWidth / innerHeight < 0.8;

export function montarOsDestinos(w: WorldBuilder, l: PalcoDosDestinos): void {
  const { t, cam, maquete: M, parede } = l, g0 = w.game, I = SALA.ilha, visto = g0.flag(DESTINO_VISTO);
  M.nuvens = visto ? 1 : 0; M.luzes = visto ? 1 : 0; M.aviaoNoAr = visto ? 1 : 0;
  /** os dois lado a lado em volta da ilha, no ângulo `a` (0 é o +X), olhando para ela */
  const emVolta = (g: GameAPI, a: number, raio = 2.32, folga = 0.24): void => { const p = (q: number): [number, number] => [I.x + Math.cos(q) * raio, I.z + Math.sin(q) * raio], [x1, z1] = p(a - folga), [x2, z2] = p(a + folga); g.releasePlayer(x1, z1, Math.atan2(I.x - x1, I.z - z1)); g.releaseCompanion(x2, z2, Math.atan2(I.x - x2, I.z - z2)); g.lockPlayer(true); g.holdCompanion(I.x, I.z); };
  const soltos = (g: GameAPI): void => { g.freeCompanion(); g.lockPlayer(false); };

  // ================================================================== o sopro
  /** o bafinho dos dois até a ilha: bolotas brancas que abrem e somem, um lote */
  const bafo = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 1), toon(0xffffff, { opacity: 0.6, glow: 0.4 }), 22); bafo.visible = false; bafo.frustumCulled = false; bafo.userData.semSombra = true; bafo.name = 'bafinho'; w.root.add(bafo);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), p4 = V(0, 0, 0), s4 = V(1, 1, 1);
  const assoprar = async (g: GameAPI): Promise<void> => {
    const bocas = (['jogador', 'parceiro'] as const).map((quem) => { const p = quem === 'jogador' ? g.playerPosition() : g.companionPosition(); return V(p.x, 1.42, p.z); });
    const corpo = (enche: number, sopra: number): PoseLivre => pose({ tronco: { frente: -0.13 * enche + 0.2 * sopra }, cabeca: { frente: -0.12 * enche + 0.02 * sopra }, bracoE: { frente: 0.12 * enche - 0.1 * sopra, abre: 0.17 + 0.12 * enche }, bracoD: { frente: 0.12 * enche - 0.1 * sopra, abre: 0.17 + 0.12 * enche } });
    const por = (p: PoseLivre | null): void => { g.poseLivreNaCena('jogador', p); g.poseLivreNaCena('parceiro', p); };
    g.som('sopro'); await t.durante(0.42, (k) => por(corpo(suave(k), 0)));
    bafo.visible = true; void t.durante(2.9, (k) => { M.nuvens = Math.max(M.nuvens, k); });
    await t.durante(1.3, (k) => {
      const f = Math.min(1, k * 6); por(corpo(1 - suave(f), suave(f) * (1 - Math.max(0, k - 0.82) / 0.18 * 0.4)));
      for (let i = 0; i < 22; i++) { const b = bocas[i % 2], u = k * 1.7 - (i / 22) * 0.75, v = Math.max(0, Math.min(1, u)), dx = I.x - b.x, dz = I.z - b.z, d = Math.hypot(dx, dz); p4.set(b.x + dx / d * (0.38 + v * 1.5) - dz / d * Math.sin(i * 2.4) * 0.26 * v, 1.42 - v * 0.14 + Math.cos(i * 1.7) * 0.18 * v, b.z + dz / d * (0.38 + v * 1.5) + dx / d * Math.sin(i * 2.4) * 0.26 * v); s4.setScalar(Math.max(0.0001, u > 0 && u < 1 ? (0.4 + v * 1.9) * Math.sin(Math.PI * Math.min(1, v * 1.02)) : 0)); bafo.setMatrixAt(i, m4.compose(p4, q4, s4)); } bafo.instanceMatrix.needsUpdate = true;
    });
    bafo.visible = false; await t.durante(0.4, (k) => { const q = 0.6 * (1 - suave(k)); por(corpo(0, q)); }); por(POSE_NEUTRA); por(null);
  };

  // ================================================================== o voo rio acima, até o chalé do coração
  // (em metros do resort: onde a câmera está e para onde ela olha)
  const OLHO: ReadonlyArray<readonly [number, number, number]> = [[21, 24, 41], [9, 13, 32], [-0.5, 9.5, 23], [-5, 8.2, 13.5], [-3.4, 9.4, 6.5], [-3.0, 10.5, 3.4], [-6.2, 9.6, 4.6], [-9.4, 8.0, 5.4]];
  const MIRA: ReadonlyArray<readonly [number, number, number]> = [[0, 2, -4], [-1, 1.5, 6], [-4, 1.5, 6], [-3.5, 2, -4], [0.5, 5.5, -14], [0, 6.2, -14], [-9, 4.6, -7], [-16.4, 3.4, -4.6]];
  const olho = new THREE.CatmullRomCurve3(OLHO.map(([x, y, z]) => V(x, y, z)), false, 'centripetal'), mira = new THREE.CatmullRomCurve3(MIRA.map(([x, y, z]) => V(x, y, z)), false, 'centripetal');
  const voar = async (segundos: number, entrada = 1.2): Promise<void> => {
    const a = V(0, 0, 0), b = V(0, 0, 0), de = V(0, 0, 0), para = V(0, 0, 0), largo = emPe() ? 64 : 52, onde = (k: number): void => { olho.getPoint(k, a); mira.getPoint(k, b); M.ponto(a.x, a.y, a.z, de); M.ponto(b.x, b.y, b.z, para); if (emPe()) de.sub(para).multiplyScalar(1.3).add(para); };
    onde(0); await cam.ir({ de: de.clone(), para: para.clone(), fov: largo, fixa: true }, entrada);
    await t.durante(segundos, (k) => { onde(suave(k)); cam.seguir(de, para, largo); });
  };

  // ================================================================== a primeira vez
  const doAlto: Tomada = emPe() ? { de: V(I.x + 3.3, 4.5, I.z + 3.6), para: V(I.x, 0.86, I.z), fov: 62, fixa: true } : { de: V(I.x + 2.75, 3.4, I.z + 2.95), para: V(I.x, 0.93, I.z + 0.02), fov: 48, fixa: true };
  // (os dois em `π`, a câmera a uns 125° deles: um do lado do outro, de três quartos, e a ilha não tapa ninguém)
  const osDois: Tomada = emPe() ? { de: V(I.x + 2.5, 3.0, I.z + 5.0), para: V(I.x - 1.0, 1.15, I.z), fov: 60, fixa: true } : { de: V(I.x + 1.9, 3.35, I.z + 3.75), para: V(I.x - 1.0, 1.2, I.z), fov: 50, fixa: true };
  const deCaraNosDois: Tomada = emPe() ? { de: V(I.x + 1.3, 2.3, I.z + 3.6), para: V(I.x - 1.95, 1.25, I.z), fov: 58, fixa: true } : { de: V(I.x + 0.75, 2.75, I.z + 2.9), para: V(I.x - 1.75, 1.25, I.z), fov: 46, fixa: true };
  const primeira = async (g: GameAPI): Promise<void> => {
    const conhecem = g.flag(CHEGARAM_NA_CIDADEZINHA);
    g.lockPlayer(true); emVolta(g, Math.PI); await cam.ir(osDois, 1.5);
    await conversa(g, [[A, 'Tem um mundinho embaixo dessas nuvens.'], [R, conhecem ? 'Peraí. Eu conheço esse telhado.' : 'Será que é pra lá que a gente vai?'], [A, 'Assopra comigo. No três.'], [R, 'Um…'], [A, 'Dois…']]);
    await assoprar(g);
    void t.durante(2.6, (k) => { M.luzes = k; }); g.som('constelacao'); await cam.ir(doAlto, 1.8); void t.durante(1.6, (k) => { M.aviaoNoAr = suave(k); }); g.som('estrelaCadente'); await t.esperar(1.5);
    await conversa(g, RESORT.lendo);
    g.som('rioCorrendo'); await voar(9.5, 1.6); await t.esperar(0.5);
    await conversa(g, conhecem ? [[R, 'O nosso chalé.'], [A, 'Fizeram até o coraçãozinho da porta.']] : [[R, 'Aquele ali tem um coração.'], [A, 'Esse é o nosso. Já escolhi.']]);
    cam.cortar(deCaraNosDois);
    await conversa(g, [[A, 'Tem uma capivara no ofurô. De boia rosa.'], [R, 'É bonequinho.'], [A, 'Renan, ela PISCOU.'], ...(g.flag(CAPY_CONVIDOU) ? [[R, 'Então era esse o nome que borrou no folheto do Capy!'] as const] : []), [R, 'Quando a gente vai?'], [A, conhecem ? 'De novo? Agora.' : 'Agora. Já era pra gente estar lá.']]);
    g.setFlag(DESTINO_VISTO); g.soltarCoracoes(3); g.unlock({ id: 'viagem-destinos', title: 'O mundinho embaixo da nuvem', place: LUGAR, note: `A gente assoprou junto, e embaixo da nuvem tinha um rio, uma casa e um chalé com um coração. ${NOME_DO_RESORT}.`, icon: '☁️' });
    ilha.label = 'Ver o destino'; ilha.icon = '🐟'; await t.esperar(0.8); await cam.voltar(1.4); soltos(g);
  };

  // ================================================================== as outras vezes: voar, anoitecer, só olhar
  const NOITE: Partial<SceneAmbient> = { sky: 0x080e20, fog: 0x080e20, sunColor: 0x9db4e6, ambientColor: 0x7f97cc }, base = LUZ;
  const anoitecer = (g: GameAPI, k: number): void => { M.noite = k; const c = (a: number, b: number): number => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(); g.luzDoCeu(k <= 0 ? null : { sky: c(base.sky, NOITE.sky ?? 0), fog: c(base.fog, NOITE.fog ?? 0), sunColor: c(base.sunColor, NOITE.sunColor ?? 0), sunIntensity: base.sunIntensity * (1 - 0.72 * k), ambientColor: c(base.ambientColor, NOITE.ambientColor ?? 0), ambientIntensity: base.ambientIntensity * (1 - 0.5 * k) }); };
  let vez = 0;
  const OLHANDO: ReadonlyArray<readonly Fala[]> = [
    [[A, 'Tem dois bonequinhos descendo o rio de boia.'], [R, 'Um tem o seu cabelo.'], [A, 'E o outro tá gritando.'], [R, 'Então é a gente mesmo.']],
    [[R, 'Como é que isso fica flutuando?'], [A, 'É mágica.'], [R, 'Deve ser ímã.'], [A, 'Ímã é mágica com diploma.']],
    [[A, 'O rio cai pela beirada.'], [R, 'E vai pra onde?'], [A, 'Pra nuvem. Depois chove. Depois volta.'], [R, 'Faz mais sentido que o meu imposto de renda.']],
  ];
  const outras = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true); emVolta(g, Math.PI); await cam.ir(doAlto, 1.3);
    for (;;) {
      const i = await g.ask(NOME_DO_RESORT, ['Voar por cima do rio', M.noite > 0.5 ? 'Fazer amanhecer' : 'Fazer anoitecer', 'Só olhar', 'Pronto']);
      if (i === 0) { g.som('rioCorrendo'); await voar(8); await t.esperar(1.2); await cam.ir(doAlto, 1.5); }
      else if (i === 1) { const de = M.noite; g.som(de > 0.5 ? 'passarinho' : 'grilo'); await t.durante(2.4, (k) => anoitecer(g, de > 0.5 ? 1 - suave(k) : suave(k))); if (de < 0.5) { g.som('constelacao'); await conversa(g, vez++ % 2 ? [[R, 'Dá vontade de morar nessa janelinha.'], [A, 'Você não passa nem na porta.']] : [[A, 'Olha as janelinhas acesas.'], [R, 'Tem uma no último chalé.'], [A, 'Quem mora ali?'], [R, 'Ninguém disse que mora alguém.']]); } }
      else if (i === 2) { await conversa(g, OLHANDO[vez++ % OLHANDO.length]); }
      else break;
    }
    if (M.noite > 0) { const de = M.noite; void t.durante(1.2, (k) => anoitecer(g, de * (1 - suave(k)))); }
    await cam.voltar(1.2); soltos(g);
  };
  const ilha = w.interact({ id: 'destinos:ilha', x: I.x, z: I.z, radius: 2.95, label: visto ? 'Ver o destino' : 'Assoprar as nuvens', icon: visto ? '🐟' : '☁️', highlight: M.group, priority: 1, onInteract: async (g) => { ilha.enabled = false; try { await (g.flag(DESTINO_VISTO) ? outras(g) : primeira(g)); } finally { ilha.enabled = true; } } });

  // ================================================================== a janela aberta
  /** uma olhada em qualquer coisa: os dois postos, a câmera, a conversa da vez */
  const olhar = (o: { id: string; x: number; z: number; raio: number; label: string; icon: string; eu: readonly [number, number]; par: readonly [number, number]; f: number; tomada: () => Tomada; /** a câmera que passeia durante a conversa (no celular em pé, o que é largo não cabe) */ passeio?: () => Tomada | null; falas: ReadonlyArray<readonly Fala[]>; antes?: (g: GameAPI) => Promise<void>; alvo?: THREE.Object3D; fim?: (g: GameAPI) => void }): void => {
    let n = 0; w.interact({ id: o.id, x: o.x, z: o.z, radius: o.raio, label: o.label, icon: o.icon, highlight: o.alvo, priority: 2, onInteract: async (g) => { g.lockPlayer(true); g.releasePlayer(o.eu[0], o.eu[1], o.f); g.releaseCompanion(o.par[0], o.par[1], o.f); g.lockPlayer(true); g.holdCompanion(o.par[0] + Math.sin(o.f) * 3, o.par[1] + Math.cos(o.f) * 3); await cam.ir(o.tomada(), 1.3); await o.antes?.(g); const vai = o.passeio?.(); if (vai) void cam.ir(vai, 5); await conversa(g, o.falas[n++ % o.falas.length]); o.fim?.(g); await cam.voltar(); soltos(g); } });
  };
  const zj = SALA.z0 + 1.5, J = JANELAS[0];
  olhar({ id: 'destinos:janela', x: J.x, z: zj, raio: 0.95, label: 'Olhar pela janela', icon: '🪟', eu: emPe() ? [J.x - 0.72, zj - 0.1] : [J.x - 1.0, zj - 0.1], par: emPe() ? [J.x - 1.38, zj + 0.1] : [J.x - 1.75, zj + 0.12], f: 2.75, tomada: () => (emPe() ? { de: V(J.x - 0.05, 2.2, zj + 2.7), para: V(J.x - 0.62, 1.8, SALA.z0), fov: 74, fixa: true } : { de: V(J.x + 0.85, 2.15, zj + 1.5), para: V(J.x - 0.3, 1.98, SALA.z0), fov: 54, fixa: true }),
    falas: [[[A, 'Dá pra ver o rio daqui!'], [R, 'É pintura, bebito.'], [A, 'Eu SEI que é pintura. Deixa eu viajar.'], [R, 'Quer a janela ou o corredor?'], [A, 'Que pergunta.']], [[R, 'Tem um peixe pulando ali embaixo.'], [A, 'Ele tá pulando desde que a gente entrou.'], [R, 'Preparo físico.']], [[A, 'A asa é da WMB.'], [R, 'Então o CEO já passou por aqui.'], [A, 'Olha o vidro. Tem marca de focinho.']]] });

  // ================================================================== as cortininhas (ainda não!)
  let puxoes = 0;
  const puxar = (indice: number): void => {
    const j = JANELAS[indice], lado = Math.sign(j.x), xi = lado * 2.9;
    w.interact({ id: `destinos:cortina-${lado > 0 ? 'direita' : 'esquerda'}`, x: xi, z: zj, radius: 0.85, label: 'Levantar a cortininha', icon: '✋', priority: 2, onInteract: async (g) => {
      g.lockPlayer(true); const lx = j.x - lado * 0.62; g.releasePlayer(lx, zj - 0.32, lado > 0 ? 2.6 : -2.6); g.releaseCompanion(lx - lado * 0.85, zj + 0.05, lado > 0 ? 2.2 : -2.2); g.lockPlayer(true); g.holdCompanion(j.x, SALA.z0);
      await cam.ir(emPe() ? { de: V(j.x - lado * 0.5, 2.2, zj + 2.7), para: V(j.x - lado * 0.8, 1.7, SALA.z0), fov: 74, fixa: true } : { de: V(j.x + lado * 0.9, 2.05, zj + 1.9), para: V(j.x - lado * 0.42, 1.75, SALA.z0), fov: 52, fixa: true }, 1.2);
      const k0 = puxoes++ % 3, quem = g.playerName() === R ? R : A, outro = quem === A ? R : A;
      if (k0 === 0) await conversa(g, [[quem, 'Só uma espiadinha.']]); else if (k0 === 1) await conversa(g, [[outro, 'De novo?'], [quem, 'Vai que agora abriu.']]);
      g.som('cortininha'); await t.durante(0.7, (k) => { parede.aberta[indice] = 0.17 * suave(k); }); await t.durante(0.75, (k) => { parede.aberta[indice] = 0.17 + Math.sin(k * 40) * 0.008; }); g.som('cortininha'); await t.durante(0.12, (k) => { parede.aberta[indice] = 0.17 * (1 - k); }); parede.aberta[indice] = 0; await t.esperar(0.35);
      const depois: ReadonlyArray<readonly Fala[]> = [[[outro, 'O que tinha?'], [quem, 'Luz. Muita luz.'], [outro, 'É o próximo destino. Deixa ele se arrumar.']], [[quem, 'Ela me deu um TRANCO.'], [outro, 'Cortina com personalidade.']], [[quem, 'Eu vi uma coisa!'], [outro, 'O quê?'], [quem, 'O plástico da cortina. De pertinho.']]]; await conversa(g, depois[k0]);
      await cam.voltar(); soltos(g);
    } });
  };
  if (DESTINOS.length < 2) puxar(1); if (DESTINOS.length < 3) puxar(2);

  // ================================================================== a rota, o folheto, as malas e o sofá
  olhar({ id: 'destinos:rota', x: SALA.x0 + 1.15, z: -2.75, raio: 1.05, label: 'Ver como chega', icon: '🗺️', eu: [SALA.x0 + 1.25, -2.5], par: [SALA.x0 + 1.45, -3.3], f: -1.2, passeio: () => (emPe() ? { de: V(SALA.x0 + 3.9, 2.3, ROTA.z - 1.75), para: V(SALA.x0, 2.05, ROTA.z - 1.8), fov: 62, fixa: true } : null), tomada: () => (emPe() ? { de: V(SALA.x0 + 3.9, 2.3, ROTA.z + 1.75), para: V(SALA.x0, 2.05, ROTA.z + 1.75), fov: 62, fixa: true } : { de: V(SALA.x0 + 4.3, 2.35, ROTA.z + 0.5), para: V(SALA.x0, 2.1, ROTA.z - 0.1), fov: 56, fixa: true }),
    falas: [[[A, 'Casa, aeroporto, pista de terra…'], [R, 'PISTA DE TERRA?'], [A, 'E depois um táxi. E depois um peixe.'], [R, 'A pista é de TERRA, bebito.']], [[R, 'O tracinho do táxi faz curva demais.'], [A, 'É a estrada.'], [R, 'Ou é o motorista.']]] });
  olhar({ id: 'destinos:folheto', x: SALA.folhetos.x + 0.75, z: SALA.folhetos.z, raio: 1.0, label: 'Pegar um folheto', icon: '📖', alvo: l.folhetos, eu: [SALA.folhetos.x + 0.95, SALA.folhetos.z - (emPe() ? 0.72 : 0.35)], par: [SALA.folhetos.x + 0.95, SALA.folhetos.z + (emPe() ? 0.72 : 0.45)], f: -Math.PI / 2 + (emPe() ? 0 : 0.25), tomada: () => (emPe() ? { de: V(SALA.folhetos.x + 3.9, 2.1, SALA.folhetos.z), para: V(SALA.folhetos.x, 1.15, SALA.folhetos.z), fov: 74, fixa: true } : { de: V(SALA.folhetos.x + 2.6, 2.0, SALA.folhetos.z + 2.0), para: V(SALA.folhetos.x + 0.45, 1.15, SALA.folhetos.z), fov: 46, fixa: true }), antes: async (g) => { g.som('folhear'); await g.lerCarta(folhetoInteiro()); },
    falas: g0.flag(CAPY_CONVIDOU) ? [[[A, 'É o MESMO folheto do Capy!'], [R, 'Só que esse aqui não caiu na piscina.'], [A, '"Ninguém apita." Agora eu entendi por que ele escolheu.']], [[R, '"Avião, táxi e coragem."'], [A, 'A gente tem os três?'], [R, 'Dois e meio.']]] : [[[R, '"Avião, táxi e coragem."'], [A, 'A gente tem os três?'], [R, 'Dois e meio.']], [[A, '"Ninguém apita."'], [R, 'Por que alguém apitaria?'], [A, 'Deve ser coisa de salva-vidas.']]] });
  olhar({ id: 'destinos:malas', x: SALA.x1 - 1.65, z: SALA.z0 + 2.25, raio: 0.95, label: 'Ver as malas', icon: '🧳', alvo: l.malas, eu: [SALA.x1 - 2.25, SALA.z0 + 1.62], par: [SALA.x1 - 2.6, SALA.z0 + 2.4], f: 1.75, tomada: () => ({ de: V(SALA.x1 - 0.9, 1.9, SALA.z0 + 4.3), para: V(SALA.x1 - (emPe() ? 1.95 : 1.6), 0.92, SALA.z0 + 1.4), fov: emPe() ? 76 : 48, fixa: true }),
    falas: [[[R, 'Mala velha cheia de adesivo é a coisa mais chique que existe.'], [A, 'A nossa tem mais.'], [R, 'A nossa é nova.'], [A, 'Então é chique adiantado.']], [[A, 'De quem são?'], [R, 'De quem voltou.'], [A, 'E largou a mala aqui?'], [R, 'Ou de quem não voltou. Eu também não voltaria.']]] });
  sentarAqui(w, { id: 'destinos:sofa', x: SALA.sofa.x + 0.06, z: SALA.sofa.z, rot: Math.PI / 2, assento: 0.54, meia: 0.44, raio: 1.15, frente: 0.95, label: 'Sentar no sofá', icon: '🛋️', falas: [[A, 'Se eu fosse um lugar, eu era qual?'], [R, 'Um com rio. Você não para quieto.'], [R, 'Daqui a pouco tem cinco janelas abertas.'], [A, 'Vai faltar mala.'], [A, 'A gente podia ficar aqui viajando sentado.'], [R, 'É mais barato.']] });
}
/** a luz da sala (a cena usa a mesma no `ambient`) */
export const LUZ = { sky: 0x111d3c, fog: 0x111d3c, sunColor: 0xffeed2, sunIntensity: 1.75, ambientColor: 0xaec3ee, ambientIntensity: 1.2 } as const;
void JANELA_Y;
