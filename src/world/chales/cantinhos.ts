import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { brilhoEmLote, luzNoChao, toon } from '../../core/materials';
import { troncoCaido } from '../acampamento';
import { fundir, juntarCores } from '../fundir';
import { por, torneado } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { coracao, lampiao } from './construcao';
import { copa } from './floresta';
import { PINTADA, casca, corte, pedra, pintada, tabua, tora, v3 } from './kit';

/**
 * OS CANTINHOS dos chalés: o pórtico de troncos da chegada, os lampiões da trilha, o ofurô de madeira com a água
 * soltando vapor, a roda de troncos da fogueira e a árvore que o castor está roendo.
 */

/** o PÓRTICO: dois troncos com casca, a viga em cima, o telhadinho, os lampiões e o coração no meio (o nome do lugar ainda não existe: sem placa). Olha para `+Z` */
export function porticoDeTroncos(): THREE.Group {
  const g = new THREE.Group(), L = 2.35, H = 3.3; g.userData.peca = 'portico-de-troncos';
  for (const s of [-1, 1]) {
    tora(g, v3(s * L, -0.1, 0), v3(s * L, H + 0.25, 0), 0.23, P.casacaClara, { r2: 0.19, comCasca: true, gomos: 12 });
    tora(g, v3(s * L, H - 1.0, 0), v3(s * (L - 0.85), H - 0.12, 0), 0.09, P.casacaClara, { comCasca: true, gomos: 8 });
    for (const [dx, dz, r] of [[0.34, 0.2, 0.3], [-0.3, 0.3, 0.26], [0.1, -0.36, 0.3], [-0.42, -0.14, 0.22]] as const) pedra(g, r, dx * 9 + s, s * L + dx, 0, dz, { achata: 0.75, musgo: 0.55 });
    const l = lampiao(g, s * (L - 1.02), H - 0.36, 0.0, 1.2, 1.5); l.name = 'lampiao-do-portico';
  }
  tora(g, v3(-L - 0.75, H, 0), v3(L + 0.75, H, 0), 0.2, P.casacaClara, { comCasca: true, gomos: 12 }); tora(g, v3(-L - 0.35, H + 0.42, 0), v3(L + 0.35, H + 0.42, 0), 0.13, P.casacaClara, { comCasca: true, gomos: 10 });
  // a rodela de tronco com o coração entalhado, pendurada na viga
  for (const s of [-1, 1]) tora(g, v3(s * 0.22, H - 0.5, 0), v3(s * 0.22, H - 0.12, 0), 0.012, P.chaleFerro, { gomos: 5, semPontas: true });
  por(g, new THREE.CylinderGeometry(0.46, 0.46, 0.12, 20, 1, true).rotateX(Math.PI / 2), casca(P.casacaClara), 0, H - 0.86, 0); for (const s of [-1, 1]) { const d = por(g, new THREE.CircleGeometry(0.455, 20), corte(), 0, H - 0.86, s * 0.06); if (s < 0) d.rotation.y = Math.PI; }
  por(g, coracao(0.2, 0.03), P.chalePortaVermelha, 0, H - 0.88, 0.06);
  // a grinalda de folha e flor na viga
  const rnd = sorteio(88), folhas: THREE.BufferGeometry[] = []; for (let i = 0; i < 90; i++) { const x = (rnd() - 0.5) * (L * 2 + 0.9), a = rnd() * 6.28, f = new THREE.PlaneGeometry(0.13, 0.2, 1, 1).rotateX(-0.6 + rnd() * 1.2).rotateZ(rnd() * 6).translate(x, H + 0.2 + Math.sin(a) * 0.2, Math.cos(a) * 0.23); folhas.push(pintada(f, [P.leafMid, P.leafDark, P.leafLight][i % 3])); if (i % 5 === 0) folhas.push(pintada(new THREE.IcosahedronGeometry(0.06, 0).scale(1, 0.7, 1).translate(x + 0.05, H + 0.2 + Math.sin(a) * 0.26, Math.cos(a) * 0.28 + 0.03), [P.florDaMataRosa, P.florDaMataBranca, P.florDaMataAmarela][Math.floor(rnd() * 3)])); }
  por(g, mergeGeometries(folhas), toon(0xffffff, { corPorVertice: true, doubleSide: true }));
  return fundir(juntarCores(g));
}

/** os LAMPIÕES DA TRILHA: um poste torto de galho com o lampião pendurado, todos numa peça só; a poça de luz num lote */
export function lampioesDaTrilha(postes: ReadonlyArray<readonly [number, number, number]>): THREE.Group {
  const g = new THREE.Group(), n = new THREE.Group(); g.userData.peca = 'lampioes-da-trilha';
  for (const [x, z, giro] of postes) {
    const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = giro; n.add(q);
    tora(q, v3(0, -0.1, 0), v3(0.06, 1.95, 0), 0.075, P.casacaClara, { r2: 0.055, comCasca: true, gomos: 8 }); tora(q, v3(0.05, 1.72, 0), v3(0.52, 1.98, 0), 0.036, P.casacaClara, { comCasca: true, gomos: 7 }); tora(q, v3(0.055, 1.38, 0), v3(0.32, 1.86, 0), 0.026, P.casacaClara, { comCasca: true, gomos: 6 });
    lampiao(q, 0.44, 1.92, 0, 1.15, 0); pedra(q, 0.17, x, 0.12, 0, 0.1, { musgo: 0.5 }); pedra(q, 0.14, z, -0.13, 0, 0.05, { musgo: 0.5 }); pedra(q, 0.13, x + z, 0.02, 0, -0.14, { musgo: 0.5 });
  }
  const f = new THREE.Group(); f.add(n); g.add(fundir(juntarCores(f)));
  const m = new THREE.Matrix4(), halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.chaleVidroAceso, 0.45), postes.length), pocas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), luzNoChao(P.chaleVidroAceso, 0.22), postes.length);
  postes.forEach(([x, z, giro], i) => { const lx = x + Math.cos(giro) * 0.44, lz = z - Math.sin(giro) * 0.44; halos.setMatrixAt(i, m.makeScale(1.35, 1.35, 1.35).setPosition(lx, 1.6, lz)); pocas.setMatrixAt(i, m.makeScale(3.2, 1, 3.2).setPosition(lx, 0.012, lz)); });
  for (const l of [halos, pocas]) { l.userData.semSombra = true; l.computeBoundingSphere(); g.add(l); } pocas.renderOrder = 3;
  return g;
}

/** o OFURÔ: a tina de ripa com os aros de cobre, o banquinho de entrar, o deque, a prateleira com toalhas, e o vapor */
export const OFURO = { raio: 1.12, alto: 0.82, agua: 0.7, banco: 0.28 } as const;
export class Ofuro {
  readonly group = new THREE.Group();
  readonly agua: THREE.Mesh;
  private readonly vapor: THREE.InstancedMesh;
  private t = 0; private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color();
  constructor() {
    const g = this.group, { raio: R, alto: H } = OFURO, N = 26; g.userData.peca = 'ofuro';
    for (let i = 0; i < 9; i++) tabua(g, 3.5 - Math.abs(i - 4) * 0.12, 0.08, 0.37, i % 3 === 1 ? P.chaleTabuaClara : P.chaleTabua, 0, 0.0, -1.55 + i * 0.388);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, w = (2 * Math.PI * R) / N; tabua(g, w - 0.008, H + (i % 2) * 0.012, 0.07, [P.chaleTora, P.chaleTabua, P.chaleTabuaClara][(i * 5) % 3], Math.sin(a) * R, 0.04 + H / 2, Math.cos(a) * R, [0, a, 0]); }
    for (const y of [0.17, 0.66]) por(g, new THREE.TorusGeometry(R + 0.042, 0.016, 6, 40).rotateX(Math.PI / 2), P.chaleLatao, 0, y, 0);
    por(g, new THREE.CylinderGeometry(R - 0.04, R - 0.04, 0.05, 30), P.chaleToraEscura, 0, 0.08, 0);
    // a beirada larga, para apoiar o braço
    const aro = new THREE.LatheGeometry([[R - 0.09, H + 0.03], [R + 0.09, H + 0.03], [R + 0.09, H + 0.075], [R - 0.09, H + 0.075], [R - 0.09, H + 0.03]].map(([x, y]) => new THREE.Vector2(x, y)), 34); por(g, aro, toon(P.chaleTabuaClara, { doubleSide: true }));
    // os dois degraus, na frente
    for (const [y, z, l] of [[0.46, R + 0.24, 0.8], [0.24, R + 0.5, 0.9]] as const) { tabua(g, l, 0.06, 0.28, P.chaleTabuaClara, 0, y, z); for (const s of [-1, 1]) tabua(g, 0.06, y, 0.24, P.chaleViga, s * (l / 2 - 0.08), y / 2, z); }
    // as toalhas dobradas num toco, e o sabonete num pratinho; o patinho de borracha na beira
    por(g, new THREE.CylinderGeometry(0.24, 0.27, 0.42, 12, 1, true), casca(P.casacaClara), 1.45, 0.24, 0.95); por(g, new THREE.CircleGeometry(0.238, 12).rotateX(-Math.PI / 2), corte(), 1.45, 0.45, 0.95);
    for (const [i, cor] of [P.boiaCoral, P.boiaBranca, P.florDaMataAzul].entries()) por(g, new THREE.CapsuleGeometry(0.05, 0.25, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.8, 1.7), cor, 1.45, 0.5 + i * 0.078, 0.95).rotation.y = i * 0.12;
    const pato = new THREE.Group(); pato.name = 'patinho-do-ofuro'; pato.position.set(0.42, OFURO.agua + 0.02, -0.4); pato.rotation.y = 0.7; g.add(pato); por(pato, new THREE.SphereGeometry(0.075, 12, 9).scale(1, 0.75, 1.25), P.boiaAmarela, 0, 0.04, 0); por(pato, new THREE.SphereGeometry(0.052, 12, 9), P.boiaAmarela, 0, 0.115, 0.055); por(pato, new THREE.ConeGeometry(0.02, 0.045, 7).rotateX(Math.PI / 2), P.boiaCoral, 0, 0.11, 0.118); for (const s of [-1, 1]) por(pato, new THREE.SphereGeometry(0.008, 6, 5), P.castorNariz, s * 0.025, 0.13, 0.098);
    // a água, com a pétala boiando
    this.agua = por(g, new THREE.CircleGeometry(R - 0.03, 32).rotateX(-Math.PI / 2), toon(P.ofuroAgua, { opacity: 0.88 }), 0, OFURO.agua, 0); this.agua.name = 'agua-do-ofuro'; this.agua.userData.semSombra = true;
    const rnd = sorteio(12), pet: THREE.BufferGeometry[] = []; for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = (0.35 + rnd() * 0.6) * (R - 0.1); pet.push(pintada(new THREE.CircleGeometry(0.038, 6).scale(1, 1.4, 1).rotateX(-Math.PI / 2 + 0.12).rotateY(rnd() * 6).translate(Math.cos(a) * r, 0, Math.sin(a) * r), i % 3 ? P.florDaMataRosa : P.florDaMataBranca)); }
    const petalas = por(g, mergeGeometries(pet), PINTADA(), 0, OFURO.agua + 0.012, 0); petalas.name = 'petalas'; petalas.userData.semSombra = true;
    fundir(juntarCores(g));
    this.vapor = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vaporClaro, 0.14), 12); this.vapor.frustumCulled = false; this.vapor.userData.semSombra = true; for (let i = 0; i < 12; i++) this.vapor.setColorAt(i, this.c.setScalar(0)); g.add(this.vapor); this.update(0);
  }
  update(dt: number): void {
    this.t += dt; const p = this.group.getObjectByName('petalas'), d = this.group.getObjectByName('patinho-do-ofuro'); if (p) p.rotation.y = this.t * 0.05; if (d) { d.position.y = OFURO.agua + 0.02 + Math.sin(this.t * 1.7) * 0.012; d.rotation.y = 0.7 + Math.sin(this.t * 0.4) * 0.6; d.rotation.z = Math.sin(this.t * 1.3) * 0.06; }
    for (let i = 0; i < 12; i++) { const k = (this.t * 0.16 + i * 0.137) % 1, a = i * 2.4, r = 0.2 + ((i * 7) % 5) * 0.16; this.vapor.setMatrixAt(i, this.m.makeScale(0.5 + k * 0.9, 1, 1).setPosition(Math.cos(a) * r + Math.sin(this.t * 0.7 + i) * 0.08, OFURO.agua + 0.15 + k * 1.15, Math.sin(a) * r)); this.vapor.setColorAt(i, this.c.setScalar(Math.sin(k * Math.PI) * 0.55)); }
    this.vapor.instanceMatrix.needsUpdate = true; this.vapor.instanceColor!.needsUpdate = true;
  }
}

/** a RODA DA FOGUEIRA: três troncos de sentar em volta, o monte de lenha e os espetos de marshmallow no toco (a fogueira é a do kit) */
export function rodaDaFogueira(): THREE.Group {
  const g = new THREE.Group(); g.userData.peca = 'roda-da-fogueira';
  for (const [x, z, giro, L] of RODA) { const t = troncoCaido(L, 0.23); t.position.set(x, 0, z); t.rotation.y = giro; g.add(t); }
  por(g, new THREE.CylinderGeometry(0.21, 0.24, 0.44, 12, 1, true), casca(P.casacaClara), 1.75, 0.22, 1.55); por(g, new THREE.CircleGeometry(0.208, 12).rotateX(-Math.PI / 2), corte(), 1.75, 0.441, 1.55);
  por(g, torneado([[0.0001, 0], [0.11, 0], [0.14, 0.05], [0.128, 0.05], [0.0001, 0.015]], 16), P.chalePortaAzul, 1.75, 0.442, 1.55); for (let i = 0; i < 7; i++) por(g, new THREE.CapsuleGeometry(0.024, 0.02, 3, 8), i % 3 ? P.boiaBranca : P.florDaMataRosa, 1.75 + Math.cos(i * 0.95) * 0.06, 0.49 + (i === 6 ? 0.045 : 0), 1.55 + Math.sin(i * 0.95) * 0.06).rotation.z = i;
  for (const [dx, a] of [[0.1, 0.12], [0.16, -0.05]] as const) tora(g, v3(1.98 + dx, 0, 1.4), v3(1.86 + dx + a, 0.95, 1.52), 0.011, P.gravetoMarrom, { gomos: 5 });
  return fundir(juntarCores(g));
}
/** os três troncos: [x, z, giro, comprimento] em volta da fogueira */
export const RODA: ReadonlyArray<readonly [number, number, number, number]> = [[-0.1, -2.05, 0.04, 2.2], [-2.05, 0.15, Math.PI / 2 - 0.08, 2.1], [2.05, -0.35, -Math.PI / 2 + 0.3, 1.9]];

/**
 * a ÁRVORE SENDO ROÍDA: o tronco de pé com a cintura de ampulheta clara (o grupo `de-pe`, que balança em volta da
 * cintura quando o castor grita "madeira!"), com a copinha; as lascas em volta, dois tocos já derrubados e a tora caída.
 * É uma árvore NOVA e baixa de propósito: mais alta, a copa taparia na câmera quem conversa com os castores.
 */
export function arvoreRoida(): THREE.Group {
  const g = new THREE.Group(), rnd = sorteio(611); g.userData.peca = 'arvore-roida';
  const roido = (onde: THREE.Object3D, x: number, z: number, y0: number, r0: number, y1: number, r1: number): void => {
    // o corte roído: as facetas claras afinando até a cintura
    const q = new THREE.CylinderGeometry(r1, r0, y1 - y0, 11, 3, true).toNonIndexed(), p = q.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const a = Math.round(Math.atan2(p.getX(i), p.getZ(i)) * 100) / 100, k = 1 + Math.sin(a * 5 + p.getY(i) * 30) * 0.09; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals();
    const cor = pintada(q, P.roidoClaro), c = cor.attributes.color as THREE.BufferAttribute, k = new THREE.Color(P.roidoMiolo); for (let i = 0; i < c.count; i++) if (Math.floor(i / 3) % 3 === 0) c.setXYZ(i, k.r, k.g, k.b);
    por(onde, cor, PINTADA(), x, (y0 + y1) / 2, z);
  };
  const pe = (x: number, z: number, r: number): void => { tora(g, v3(x, -0.1, z), v3(x, 0.46, z), r * 1.12, P.casacaClara, { r2: r, comCasca: true, gomos: 12, semPontas: true }); };
  for (const [x, z, r] of [[1.9, -1.35, 0.24], [-1.7, 1.75, 0.2]] as const) { pe(x, z, r); roido(g, x, z, 0.45, r * 0.99, 0.86, r * 0.1); }
  pe(0, 0, 0.3); roido(g, 0, 0, 0.45, 0.297, 0.78, 0.108);
  const dePe = new THREE.Group(); dePe.name = 'de-pe'; dePe.position.y = 0.78; g.add(dePe);
  roido(dePe, 0, 0, -0.02, 0.108, 0.34, 0.291); tora(dePe, v3(0, 0.32, 0), v3(0.05, 1.75, 0), 0.291, P.casacaClara, { r2: 0.13, comCasca: true, gomos: 12, semPontas: true });
  for (const [x, y, z] of [[0.52, 1.95, 0.16], [-0.42, 2.0, -0.28]] as const) tora(dePe, v3(0.03, 1.3, 0), v3(x, y, z), 0.075, P.casacaClara, { r2: 0.04, comCasca: true, gomos: 7, semPontas: true });
  por(dePe, mergeGeometries(copa([[0.56, 0.05, 2.15, 0], [0.44, 0.56, 1.95, 0.2], [0.42, -0.48, 2.0, -0.28], [0.38, 0.05, 1.86, 0.5], [0.36, 0.2, 1.9, -0.5], [0.36, 0.02, 2.6, 0]], 150, 0.19, [P.leafMid, P.betulaFolha, P.betulaFolhaClara], 0.37)), PINTADA());
  // a tora derrubada, com a ponta de lápis, e o monte de lasca
  tora(g, v3(2.3, 0.2, 0.0), v3(3.5, 0.2, 1.9), 0.2, P.casacaClara, { comCasca: true, gomos: 11 });
  const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 90; i++) { const c = i % 3, [cx, cz] = [[0, 0], [1.9, -1.35], [-1.7, 1.75]][c], a = rnd() * 6.28, r = 0.32 + Math.pow(rnd(), 1.4) * 0.75, t = 0.035 + rnd() * 0.04; l.push(pintada(new THREE.TetrahedronGeometry(t).scale(1.3, 0.4, 0.8).rotateY(rnd() * 6).translate(cx + Math.cos(a) * r, 0.018 + rnd() * 0.02, cz + Math.sin(a) * r), rnd() < 0.7 ? P.roidoClaro : P.roidoMiolo)); }
  por(g, mergeGeometries(l), PINTADA());
  return fundir(juntarCores(g));
}
