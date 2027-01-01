import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, luzNoChao, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { EIXO_DA_PONTE } from '../chales/planta';
import { corpoDePeixe, costurar, moldar, peleDeCarpa } from '../chales/peixesDoAquino';
import { v3 } from '../chales/kit';
import type { Repintura } from '../halloween/repintar';
import { novaTextura, sorteio } from '../texturasDeChao';
import { doAvesso } from './cores';

/** OS CANTOS ERRADOS DA VILLA KOISA (`docs/O-AVESSO.md`, §6): as peças que só existem do lado de lá */

/** o fogo de lá: azul, e frio */
const C = new THREE.Color(), H = { h: 0, s: 0, l: 0 };
export const fogoFrio: Repintura = (r, g, b) => { C.setRGB(r, g, b); C.getHSL(H); const h = H.h * 360; if (H.s > 0.45 && (h < 62 || h > 340) && H.l > 0.3) { C.setHSL((212 - THREE.MathUtils.clamp(h, 0, 60) * 0.55) / 360, 0.95, Math.min(0.88, H.l * 1.1)); return [C.r, C.g, C.b]; } return doAvesso(r, g, b); };

// ================================================================== as carpas de pano, soltas
const QUANTAS = 5, SEGS = 16, GOMOS = 12;
/** uma volta comprida por cima da ponte e do remanso */
const VOLTA = ((): THREE.CatmullRomCurve3 => { const E = EIXO_DA_PONTE, no = (a: number, b: number, y: number): THREE.Vector3 => v3(E.x + E.ux * a - E.uz * b, y, E.z + E.uz * a + E.ux * b); return new THREE.CatmullRomCurve3([no(-10, 1.2, 4.0), no(-4.5, -1.1, 3.1), no(0, 0, 3.0), no(4.5, 1.1, 3.2), no(10, -1, 4.1), no(12.5, -6.5, 4.8), no(4, -9.5, 4.3), no(-5, -9, 4.0), no(-12, -5, 4.5)], true, 'centripetal'); })();
export class CarpasSoltas {
  readonly group = new THREE.Group(); private t = 0; private readonly pano: Array<{ q: THREE.Group; g: THREE.BufferGeometry; L: number; r: number }> = []; private readonly d = v3(0, 0, 0); private readonly comp = VOLTA.getLength();
  constructor() {
    this.group.name = 'carpas-soltas'; const CORES = [[P.koiNoite, P.koiNoiteClara], [P.avessoChapeuRosa, P.avessoChapeu], [P.avessoChapeuAzul, P.avessoCeu], [P.avessoAcesoRosa, P.avessoChapeuRosa], [P.avessoAceso, P.avessoChapeuAzul]];
    CORES.forEach(([a, b], i) => { const L = 2.1 - i * 0.23, r = 0.27 - i * 0.03, q = new THREE.Group(), g = corpoDePeixe(this.centro(i, L), this.perfil(r), SEGS, GOMOS, false), m = new THREE.Mesh(g, toon(0xffffff, { mapa: peleDeCarpa(`avesso-${i}`, a, b, P.avessoPe), doubleSide: true, glow: 0.06 })); m.frustumCulled = false; q.add(m); this.group.add(q); this.pano.push({ q, g, L, r }); }); this.update(0);
  }
  private centro(i: number, L: number) { return (k: number, p: THREE.Vector3): THREE.Vector3 => p.set((0.5 - k) * L, Math.sin(this.t * 2.3 - k * 4.6 + i * 1.3) * 0.13 * (0.25 + k), Math.sin(this.t * 2.9 - k * 5.2 + i) * 0.17 * k * k); }
  private perfil(r: number) { return (k: number): readonly [number, number] => { const corpo = k < 0.3 ? 0.86 + 0.14 * Math.sin((k / 0.3) * Math.PI / 2) : 1 - 0.68 * THREE.MathUtils.smoothstep(k, 0.3, 0.8), leque = THREE.MathUtils.smoothstep(k, 0.8, 1); return [r * (corpo * (1 - leque) + 0.05 * leque), r * (corpo + leque * 0.95)]; }; }
  update(dt: number): void {
    this.t += dt; let atras = 0; this.pano.forEach(({ q, g, L, r }, i) => { const u = (((this.t * 1.15 - atras) / this.comp) % 1 + 1) % 1; atras += L * 0.9 + 0.55; VOLTA.getPointAt(u, q.position); VOLTA.getTangentAt(u, this.d); q.rotation.set(0, Math.atan2(-this.d.z, this.d.x), Math.asin(THREE.MathUtils.clamp(this.d.y, -0.6, 0.6))); moldar(g, this.centro(i, L), this.perfil(r), SEGS, GOMOS, false); g.computeVertexNormals(); costurar(g, SEGS, GOMOS); });
  }
  static readonly QUANTAS = QUANTAS;
}

// ================================================================== o ofurô cheio de céu
/** um pedaço de céu redondo, com estrelas e um cardume que ninguém chamou */
export function aguaDeCeu(): THREE.MeshToonMaterial {
  const mapa = novaTextura('avesso-agua-de-ceu', 1, (c, s) => {
    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, '#3a2f96'); g.addColorStop(0.6, '#1d1460'); g.addColorStop(1, '#0d0730'); c.fillStyle = g; c.fillRect(0, 0, s, s); const rnd = sorteio(88);
    for (let i = 0; i < 150; i++) { const x = rnd() * s, y = rnd() * s, r = 0.8 + Math.pow(rnd(), 4) * 4.4; c.globalAlpha = 0.5 + rnd() * 0.5; c.fillStyle = i % 5 ? '#ffffff' : '#ffc9f2'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (r > 3) { c.globalAlpha = 0.5; c.fillRect(x - r * 3, y - 0.6, r * 6, 1.2); c.fillRect(x - 0.6, y - r * 3, 1.2, r * 6); } } c.globalAlpha = 1;
  }, 512);
  const m = toon(0xffffff, { mapa }).clone(); m.emissive = new THREE.Color(0xffffff); m.emissiveMap = mapa; m.emissiveIntensity = 0.75; return m;
}

// ================================================================== a árvore que dá xícara
export const PE_DE_XICARA = { x: 16.2, z: 25.4, /** a xícara cheia, no quadro da árvore */ cheia: [0.52, 1.52, 1.18] as const, alto: 3.1 } as const;
const pinta = (g: THREE.BufferGeometry, cor: number, f = 1): THREE.BufferGeometry => { const q = g.index ? g.toNonIndexed() : g, n = q.getAttribute('position').count, a = new Float32Array(n * 3), c = new THREE.Color(cor).multiplyScalar(f); for (let i = 0; i < n; i++) c.toArray(a, i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; };
export const xicara = (): THREE.BufferGeometry => mergeGeometries([new THREE.LatheGeometry([[0.0001, 0], [0.035, 0], [0.04, 0.012], [0.068, 0.05], [0.082, 0.12], [0.074, 0.12], [0.06, 0.05], [0.0001, 0.025]].map(([a, b]) => new THREE.Vector2(a, b)), 18).toNonIndexed(), new THREE.TorusGeometry(0.034, 0.0095, 6, 12).translate(0.1, 0.068, 0).toNonIndexed()]);
export class PeDeXicara {
  readonly group = new THREE.Group(); private readonly xicaras: THREE.InstancedMesh; private readonly onde: Array<{ p: THREE.Vector3; f: number; g: number }> = []; private readonly vapor: THREE.InstancedMesh; private readonly cha: THREE.Mesh; private t = 0; private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly e = new THREE.Euler(); private readonly s = v3(1, 1, 1); private readonly c = new THREE.Color(); /** a colhida some até a próxima visita */ private colhidas = new Set<number>();
  constructor() {
    const g = this.group, rnd = sorteio(615), partes: THREE.BufferGeometry[] = []; g.userData.peca = 'pe-de-xicara';
    const galho = (ps: THREE.Vector3[], r0: number, r1: number): void => { const k = new THREE.CatmullRomCurve3(ps), q = new THREE.TubeGeometry(k, 14, 1, 9), p = q.getAttribute('position'), c = v3(0, 0, 0); for (let i = 0; i <= 14; i++) { k.getPoint(i / 14, c); const r = r0 + (r1 - r0) * (i / 14); for (let j = 0; j <= 9; j++) { const a = i * 10 + j; p.setXYZ(a, c.x + (p.getX(a) - c.x) * r, c.y + (p.getY(a) - c.y) * r, c.z + (p.getZ(a) - c.z) * r); } } q.computeVertexNormals(); partes.push(pinta(q, P.avessoChapeu, 0.55)); };
    galho([v3(0, -0.1, 0), v3(0.1, 0.5, 0.05), v3(-0.08, 1.1, 0), v3(0.05, 1.9, -0.05)], 0.26, 0.12); for (const [a, L, y] of [[0.5, 1.3, 1.75], [1.9, 1.15, 1.9], [3.2, 1.25, 1.7], [4.4, 1.2, 1.95], [5.5, 1.1, 1.8]]) galho([v3(0, y - 0.55, 0), v3(Math.cos(a) * L * 0.5, y + 0.1, Math.sin(a) * L * 0.5), v3(Math.cos(a) * L, y + 0.25, Math.sin(a) * L)], 0.1, 0.03);
    // a copa: almofadas de folha em três azuis, com folhinhas soltas na beira
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.55 + (i % 3) * 0.3 : 0, e = 0.62 + ((i * 5) % 4) * 0.07, bruta = new THREE.IcosahedronGeometry(e, 3); bruta.deleteAttribute('uv'); bruta.deleteAttribute('normal'); const q = mergeVertices(bruta), p = q.getAttribute('position'); for (let k = 0; k < p.count; k++) { const b = 1 + 0.07 * Math.sin(p.getX(k) * 9 + i) * Math.cos(p.getZ(k) * 8 - i) + 0.05 * Math.sin(p.getY(k) * 13); p.setXYZ(k, p.getX(k) * b, p.getY(k) * b * 0.72, p.getZ(k) * b); } q.computeVertexNormals(); partes.push(pinta(q.translate(Math.cos(a) * r, 2.35 + (i ? 0.1 * ((i * 3) % 4) : 0.45), Math.sin(a) * r), [P.avessoFolha, P.avessoFolhaClara, P.avessoFolhaFunda][i % 3])); }
    for (let i = 0; i < 340; i++) { const a = rnd() * 6.28, b = (rnd() - 0.3) * 1.5, r = 1.5 * Math.cos(b * 0.75), q = new THREE.ConeGeometry(0.052, 0.17, 4, 1, true).scale(1, 1, 0.3); q.applyMatrix4(new THREE.Matrix4().compose(v3(Math.cos(a) * r, 2.5 + Math.sin(b) * 0.72, Math.sin(a) * r), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 6, rnd() * 3)), v3(1, 1, 1))); partes.push(pinta(q, i % 3 ? P.avessoFolhaNova : P.avessoFolhaClara)); }
    const arvore = new THREE.Mesh(mergeGeometries(partes), toon(0xffffff, { corPorVertice: true })); arvore.castShadow = arvore.receiveShadow = true; g.add(arvore);
    // as xícaras, penduradas pela asa; a 0 é a cheia, de pé
    this.onde.push({ p: v3(...PE_DE_XICARA.cheia), f: 0, g: 0.5 }); for (let i = 1; i < 19; i++) { const a = i * 0.72 + rnd() * 0.3, r = 0.75 + rnd() * 0.62; this.onde.push({ p: v3(Math.cos(a) * r, 1.62 + rnd() * 0.3 - (r > 1.15 ? 0 : 0.12), Math.sin(a) * r), f: rnd() * 6, g: rnd() * 6 }); }
    const N = this.onde.length; this.xicaras = new THREE.InstancedMesh(xicara(), toon(0xffffff, { doubleSide: true }), N); this.xicaras.castShadow = true; const CORES = [P.avessoXicara, P.avessoXicaraRosa, P.avessoXicaraAzul, P.avessoXicaraLilas]; for (let i = 0; i < N; i++) this.xicaras.setColorAt(i, this.c.setHex(CORES[i % 4])); g.add(this.xicaras);
    const fio = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 4).translate(0, 0.5, 0), toon(P.avessoChapeu), N); this.onde.forEach((o, i) => fio.setMatrixAt(i, this.m.makeScale(1, Math.max(0.2, 2.15 - o.p.y), 1).setPosition(o.p.x, o.p.y + (i ? 0.02 : 0.1), o.p.z))); g.add(fio);
    const cha = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18).rotateX(-Math.PI / 2), toon(P.casaca, { glow: 0.15 })); cha.name = 'cha-quente'; this.cha = cha; cha.position.set(PE_DE_XICARA.cheia[0], PE_DE_XICARA.cheia[1] + 0.145, PE_DE_XICARA.cheia[2]); g.add(cha);
    this.vapor = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xfff4e6, 0.5), 8); this.vapor.frustumCulled = false; const luz = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), luzNoChao(P.avessoAceso, 0.3)); luz.position.y = 0.04; luz.renderOrder = 3; for (const o of [this.vapor, luz, fio, cha]) o.userData.semSombra = true; g.add(this.vapor, luz); this.update(0);
  }
  /** a cheia já foi colhida: some ela, o chá e a fumaça */ semACheia = false;
  /** tira uma das vazias (devolve onde ela estava, no quadro da árvore) */
  colher(): THREE.Vector3 { const livres = this.onde.map((_, i) => i).filter((i) => i && !this.colhidas.has(i) && this.onde[i].p.z > 0.1), i = livres[0] ?? 1; if (livres.length < 2) this.colhidas.clear(); this.colhidas.add(i); return this.onde[i].p.clone(); }
  update(dt: number): void {
    this.t += dt; const t = this.t; this.onde.forEach((o, i) => { const e = this.colhidas.has(i) || (!i && this.semACheia) ? 0.0001 : i ? 1.15 : 1.35; this.e.set(Math.sin(t * 1.1 + o.f) * 0.1, o.g, i ? -1.15 + Math.sin(t * 1.4 + o.f) * 0.14 : 0); this.xicaras.setMatrixAt(i, this.m.compose(o.p, this.q.setFromEuler(this.e), this.s.setScalar(e))); }); this.xicaras.instanceMatrix.needsUpdate = true;
    this.vapor.visible = this.cha.visible = !this.semACheia; const [x, y, z] = PE_DE_XICARA.cheia; for (let i = 0; i < 8; i++) { const k = (t * 0.3 + i / 8) % 1, e = 0.1 + k * 0.2; this.vapor.setMatrixAt(i, this.m.makeScale(e, e * 1.5, e).setPosition(x + Math.sin(k * 5 + t * 0.7) * 0.04, y + 0.2 + k * 0.5, z)); this.vapor.setColorAt(i, this.c.setScalar(Math.sin(k * Math.PI) * 0.55)); } this.vapor.instanceMatrix.needsUpdate = this.vapor.instanceColor!.needsUpdate = true;
  }
}

// ================================================================== o gancho que falta, e os zês da rede
/** o gancho 128: de latão, maior que os outros, virado para cima, e vazio */
export function ganchoVazio(): THREE.Group {
  const g = new THREE.Group(); g.name = 'gancho-128'; g.scale.setScalar(1.15); const k = new THREE.CatmullRomCurve3([v3(0, -0.03, 0), v3(0, -0.03, 0.03), v3(0, -0.072, 0.052), v3(0, -0.098, 0.09), v3(0, -0.078, 0.122), v3(0, -0.04, 0.126)]), por = (geo: THREE.BufferGeometry, cor: number, x = 0, y = 0, z = 0): void => { const m = new THREE.Mesh(geo, toon(cor)); m.position.set(x, y, z); g.add(m); };
  // (um pires de madeira escura com a beira de latão, e o gancho de xícara saindo do meio: vazio, e bem polido)
  por(new THREE.CylinderGeometry(0.15, 0.16, 0.03, 28).rotateX(Math.PI / 2), P.avessoMadeira, 0, 0, -0.02); por(new THREE.TorusGeometry(0.15, 0.009, 7, 32), P.chaveiroOuro, 0, 0, -0.004);
  por(new THREE.CylinderGeometry(0.03, 0.036, 0.014, 18).rotateX(Math.PI / 2), P.chaveiroOuro, 0, -0.03, 0.002); por(new THREE.TubeGeometry(k, 20, 0.0115, 8), P.chaveiroOuroClaro); por(new THREE.SphereGeometry(0.017, 10, 8), P.chaveiroOuroClaro, 0, -0.036, 0.126);
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.avessoLanterna, 0.22), 1); halo.setMatrixAt(0, new THREE.Matrix4().makeScale(0.62, 0.62, 1)); halo.position.z = 0.1; halo.userData.semSombra = true; g.add(halo); return g;
}
/** os "z" de quem ronca sem estar lá */
export class Zes {
  readonly malha: THREE.InstancedMesh; private t = 0; private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly p = v3(0, 0, 0); private readonly s = v3(1, 1, 1); /** 0 quietos, 1 roncando */ forca = 1;
  constructor() { const s = new THREE.Shape(); s.moveTo(-0.1, 0.12); s.lineTo(0.1, 0.12); s.lineTo(0.1, 0.075); s.lineTo(-0.035, -0.075); s.lineTo(0.1, -0.075); s.lineTo(0.1, -0.12); s.lineTo(-0.1, -0.12); s.lineTo(-0.1, -0.075); s.lineTo(0.035, 0.075); s.lineTo(-0.1, 0.075); this.malha = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), toon(P.avessoLamela, { glow: 0.5 }), 4); this.malha.userData.semSombra = true; this.malha.frustumCulled = false; this.update(0); }
  update(dt: number): void { this.t += dt; for (let i = 0; i < 4; i++) { const k = (this.t * 0.22 + i / 4) % 1, e = (0.4 + k * 0.9) * Math.sin(Math.min(1, k * 1.25) * Math.PI) * this.forca; this.p.set(Math.sin(k * 5 + i) * 0.22 + k * 0.4, k * 1.3, 0); this.malha.setMatrixAt(i, this.m.compose(this.p, this.q.setFromEuler(new THREE.Euler(0, 0.78, Math.sin(k * 6 + i) * 0.3)), this.s.setScalar(Math.max(0.0001, e)))); } this.malha.instanceMatrix.needsUpdate = true; }
}
