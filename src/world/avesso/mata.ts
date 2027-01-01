import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, flat, luzNoChao, nevoa, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { livreNaMata } from '../chales/floresta';
import { LIMITES, doRio } from '../chales/planta';
import { sorteio } from '../texturasDeChao';

/**
 * A MATA DA VILLA KOISA (`docs/O-AVESSO.md`, §6): por cima da floresta repintada, o que só existe do lado de lá. Os COGUMELOS-ÁRVORE, de
 * três a oito metros, com as lamelas acesas por baixo; os cogumelinhos de luz no mato; e a BRUMA lilás rasteira, que anda devagar. Tudo em
 * lote, e a luz é pintada.
 */
/** os grandes: [x, z, altura, cor] — onde a câmera não perde os dois atrás deles */
export const GIGANTES: ReadonlyArray<readonly [number, number, number, 0 | 1 | 2]> = [
  [-29.2, -20.5, 7.6, 0], [-18.2, -27.0, 6.2, 1], [-24.6, -26.6, 4.2, 2], [-30.2, -2.4, 6.8, 2], [-29.6, 11.6, 5.2, 1], [-20.2, -12.8, 3.6, 1], [-22.4, 1.6, 3.9, 0],
  [22.0, -25.0, 6.6, 1], [28.6, -12.6, 7.4, 0], [20.6, -4.8, 3.8, 2], [29.0, 6.8, 5.8, 1], [20.8, 9.0, 4.4, 0], [7.6, -14.6, 3.4, 0], [23.2, 24.0, 5.0, 2], [28.4, 17.4, 6.4, 0], [12.4, 30.6, 3.6, 1], [-31.8, 27.4, 6.0, 0],
];
const CHAPEUS = [P.avessoChapeu, P.avessoChapeuRosa, P.avessoChapeuAzul], ACESOS = [P.avessoAceso, P.avessoAcesoRosa, P.avessoAcesoAzul];
const pinta = (g: THREE.BufferGeometry, f: (x: number, y: number, z: number) => THREE.Color): THREE.BufferGeometry => { const q = g.index ? g.toNonIndexed() : g, p = q.getAttribute('position'), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) f(p.getX(i), p.getY(i), p.getZ(i)).toArray(a, i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; };
const girado = (perfil: ReadonlyArray<readonly [number, number]>, gomos = 26): THREE.LatheGeometry => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), gomos);

/** o cogumelo-árvore de altura 1 (o pé torto, a saia, o chapéu de sino com as pintas) */
export function gigante(cor: number): { corpo: THREE.BufferGeometry; lamelas: THREE.BufferGeometry } {
  const c = new THREE.Color(), pe = new THREE.Color(P.avessoPe), ch = new THREE.Color(cor), claro = new THREE.Color(P.avessoLamela), torto = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 3.1) * 0.035 * Math.min(1, y * 1.4)); } g.computeVertexNormals(); return g; };
  const partes = [
    pinta(torto(girado([[0.0001, -0.02], [0.13, -0.02], [0.105, 0.05], [0.07, 0.2], [0.058, 0.42], [0.062, 0.62], [0.085, 0.74]], 18)), (_x, y) => c.copy(pe).multiplyScalar(0.5 + Math.min(1, y * 1.3) * 0.5)),
    pinta(torto(girado([[0.06, 0.56], [0.12, 0.5], [0.128, 0.485], [0.1, 0.5], [0.06, 0.53]], 22)), () => c.copy(pe)),
    pinta(torto(girado([[0.335, 0.655], [0.36, 0.665], [0.352, 0.71], [0.31, 0.79], [0.24, 0.875], [0.14, 0.955], [0.06, 0.99], [0.0001, 1.0]], 30)), (x, y, z) => c.copy(ch).lerp(claro, 0.34 * (1 - THREE.MathUtils.smoothstep(y, 0.66, 0.78)) + 0.06 * Math.sin(Math.atan2(z, x) * 9))),
  ];
  const q = new THREE.Quaternion(), cima = new THREE.Vector3(0, 0, 1); for (let i = 0; i < 15; i++) { const a = i * 2.399, k = (i + 0.6) / 15, r = 0.05 + k * 0.265, y = 0.995 - Math.pow(r / 0.36, 2) * 0.27, n = new THREE.Vector3(Math.cos(a) * r * 1.1, 0.24, Math.sin(a) * r * 1.1).normalize(), e = 0.022 + ((i * 7) % 5) * 0.007; partes.push(pinta(torto(new THREE.SphereGeometry(1, 9, 6).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * r, y - 0.012, Math.sin(a) * r), q.setFromUnitVectors(cima, n), new THREE.Vector3(e, e, e * 0.42)))), () => c.copy(claro))); }
  // as lamelas: o forro, em raios, aceso
  const N = 64, pos: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, b = i % 2 ? 0.02 : 0; pos.push(Math.cos(a) * 0.06, 0.735, Math.sin(a) * 0.06, Math.cos(a) * 0.345, 0.66 + b, Math.sin(a) * 0.345); if (i < N) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
  const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); l.setIndex(ix);
  return { corpo: mergeGeometries(partes), lamelas: torto(l) };
}

export class MataDoAvesso {
  readonly group = new THREE.Group(); readonly troncos: Array<readonly [number, number, number]> = [];
  private readonly bruma: THREE.InstancedMesh; private readonly halos: THREE.InstancedMesh; private readonly luzes: Array<{ x: number; y: number; z: number; e: number; c: THREE.Color; f: number }> = []; private readonly nuvens: Array<{ x: number; z: number; e: number; f: number }> = [];
  private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color(); private t = 0;
  constructor() {
    const g = this.group, m = this.m, q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), rnd = sorteio(7731); g.name = 'mata-do-avesso';
    const lote = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number, sombra = false, ordem = 0): THREE.InstancedMesh => { const l = new THREE.InstancedMesh(geo, mat, n); l.castShadow = l.receiveShadow = sombra; if (!sombra) l.userData.semSombra = true; l.renderOrder = ordem; g.add(l); return l; };
    // ---------------------------------------------------------------- os grandes
    const pocas: Array<[number, number, number, THREE.Color]> = [];
    for (const cor of [0, 1, 2] as const) {
      const meus = GIGANTES.filter((a) => a[3] === cor), geo = gigante(CHAPEUS[cor]), corpo = lote(geo.corpo, toon(0xffffff, { corPorVertice: true }), meus.length, true), lam = lote(geo.lamelas, flat(ACESOS[cor]), meus.length);
      meus.forEach(([x, z, h], i) => { const e = h * (0.86 + (h < 4.5 ? 0.3 : 0)); m.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(Y, i * 2.1 + x), new THREE.Vector3(e, h, e)); corpo.setMatrixAt(i, m); lam.setMatrixAt(i, m); this.troncos.push([x, z, 0.1 * e]); pocas.push([x, z, h * 1.15, new THREE.Color(ACESOS[cor])]); this.luzes.push({ x, y: h * 0.62, z, e: h * 0.95, c: new THREE.Color(ACESOS[cor]).multiplyScalar(0.34), f: i * 1.7 + cor }); });
      corpo.computeBoundingSphere(); lam.computeBoundingSphere();
    }
    // ---------------------------------------------------------------- os de luz, em tufos no mato
    const miudos: Array<[number, number, number, number]> = []; for (let n = 0, k = 0; n < 78 && k < 4000; k++) { const x = LIMITES.x0 + rnd() * (LIMITES.x1 - LIMITES.x0), z = LIMITES.z0 + rnd() * (LIMITES.z1 - LIMITES.z0); if (!livreNaMata(x, z, -0.1) || miudos.some((a) => Math.hypot(a[0] - x, a[1] - z) < 2.2 && a[3] >= 0 && Math.hypot(a[0] - x, a[1] - z) > 0.6)) continue; n++; const cor = Math.floor(rnd() * 3), quantos = 2 + Math.floor(rnd() * 4); for (let i = 0; i < quantos; i++) { const a = rnd() * 6.28, d = i ? 0.14 + rnd() * 0.3 : 0; miudos.push([x + Math.cos(a) * d, z + Math.sin(a) * d, 0.7 + rnd() * 1.1, cor]); } pocas.push([x, z, 1.5 + rnd() * 0.9, new THREE.Color(ACESOS[cor]).multiplyScalar(0.8)]); this.luzes.push({ x, y: 0.2, z, e: 0.95, c: new THREE.Color(ACESOS[cor]).multiplyScalar(0.5), f: rnd() * 6 }); }
    const pe = lote(new THREE.CylinderGeometry(0.014, 0.026, 0.16, 6, 1, true).translate(0, 0.08, 0), toon(P.avessoPe), miudos.length), sino = girado([[0.082, 0.118], [0.086, 0.128], [0.072, 0.17], [0.04, 0.206], [0.0001, 0.215]], 12);
    miudos.forEach(([x, z, e], i) => { m.compose(new THREE.Vector3(x, -0.01, z), q.setFromAxisAngle(Y, i), new THREE.Vector3(e, e, e)); pe.setMatrixAt(i, m); });
    for (const cor of [0, 1, 2]) { const meus = miudos.filter((a) => a[3] === cor), l = lote(sino, toon(ACESOS[cor], { glow: 0.7 }), meus.length); meus.forEach(([x, z, e], i) => { m.compose(new THREE.Vector3(x, -0.01, z), q.setFromAxisAngle(Y, i), new THREE.Vector3(e, e, e)); l.setMatrixAt(i, m); }); l.computeBoundingSphere(); } pe.computeBoundingSphere();
    const chao = lote(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), luzNoChao(0xffffff, 0.5), pocas.length, false, 3); pocas.forEach(([x, z, e, c], i) => { chao.setMatrixAt(i, m.makeScale(e, 1, e).setPosition(x, 0.03, z)); chao.setColorAt(i, c); }); chao.computeBoundingSphere();
    this.halos = lote(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.8, 0.7), this.luzes.length, false, 6); this.halos.frustumCulled = false; this.luzes.forEach((l, i) => { this.halos.setMatrixAt(i, m.makeScale(l.e, l.e, l.e).setPosition(l.x, l.y, l.z)); this.halos.setColorAt(i, l.c); });
    // ---------------------------------------------------------------- a bruma: nuvens rasteiras, no mato e por cima do rio
    for (let k = 0; this.nuvens.length < 46 && k < 900; k++) { const x = LIMITES.x0 - 4 + rnd() * 68, z = LIMITES.z0 - 2 + rnd() * 66; if (doRio(x, z).fora > 3 && !livreNaMata(x, z, 0.4)) continue; this.nuvens.push({ x, z, e: 7 + rnd() * 8, f: rnd() * 6.28 }); }
    this.bruma = lote(new THREE.PlaneGeometry(1, 0.62).rotateX(-Math.PI / 2), nevoa(P.avessoBruma, 0.2), this.nuvens.length, false, 5); this.bruma.frustumCulled = false; this.update(0);
  }
  update(dt: number): void {
    this.t += dt; const { m, t } = this; this.nuvens.forEach((n, i) => { this.bruma.setMatrixAt(i, m.makeRotationY(n.f + Math.sin(t * 0.06 + n.f) * 0.3).scale(new THREE.Vector3(n.e, 1, n.e)).setPosition(n.x + Math.sin(t * 0.09 + n.f) * 2.4, 0.34 + (i % 4) * 0.07, n.z + Math.cos(t * 0.07 + n.f * 2) * 1.8)); }); this.bruma.instanceMatrix.needsUpdate = true;
    this.luzes.forEach((l, i) => this.halos.setColorAt(i, this.c.copy(l.c).multiplyScalar(0.78 + 0.22 * Math.sin(t * 0.9 + l.f)))); this.halos.instanceColor!.needsUpdate = true;
  }
}
