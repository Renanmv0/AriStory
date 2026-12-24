import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { arvore } from '../arvores';
import { fundir, fundirComoFundo, juntarCores } from '../fundir';
import { hex, macia, por, texturaDePlaca, torneado, tubo } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { caixa, haste, rolo } from '../aeroporto/kit';
import { AVIAO } from '../aeroporto/aviaoBebito';
import { madeiraDaEstacao } from './estacao';

/**
 * O CAMPO DE POUSO da cidadezinha: a torre de madeira com o sino, a biruta (que é uma MEIA de verdade), os pneus caiados, a
 * cerquinha, a escada de subir no avião, os morros e as casinhas com a igreja lá atrás.
 */

// ================================================================== a torre

/** a TORRE DE CONTROLE: um mirante de quatro pernas, a casinha aberta, o sino, a luneta e a escadinha */
export const TORRE = { piso: 3.5, meia: 1.15, pe: 1.35 } as const;
export class TorreDoCaramelo {
  readonly group = new THREE.Group();
  readonly sino = new THREE.Group();
  private bate = 0; private t = 0;
  constructor() {
    const g = this.group, esc = madeiraDaEstacao(P.estacaoMadeira), cla = madeiraDaEstacao(P.estacaoMadeiraClara), { piso: Y, meia: M, pe: B } = TORRE; g.userData.peca = 'torre-do-caramelo';
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { por(g, tubo([[sx * B, -0.05, sz * B], [sx * (M + 0.02), Y, sz * (M + 0.02)], [sx * (M + 0.0), Y + 2.05, sz * (M + 0.0)]], 0.085, 8, 8), esc); por(g, torneado([[0, 0], [0.24, 0], [0.2, 0.2], [0, 0.2]], 10), P.pneuBranco, sx * B, 0, sz * B); }
    const viga = (a: readonly [number, number, number], b: readonly [number, number, number], r = 0.045): void => { por(g, tubo([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], r, 4, 7), cla); };
    const na = (y: number): number => B + (M - B) * (y / Y); for (const [y0, y1] of [[0.25, 1.75], [1.75, 3.2]] as const) for (let k = 0; k < 4; k++) { if (k === 0 && y0 < 1) continue; const c = Math.cos(k * Math.PI / 2), s = Math.sin(k * Math.PI / 2), q = (x: number, y: number): [number, number, number] => { const m = na(y); return [x * m * c + m * s, y, -x * m * s + m * c]; }; viga(q(-1, y0), q(1, y1)); viga(q(1, y0), q(-1, y1)); viga(q(-1, y1), q(1, y1), 0.05); }
    for (let i = 0; i < 9; i++) por(g, macia(0.3, 0.07, M * 2 + 0.66, 0.015), i % 3 ? cla : esc, -M - 0.16 + i * ((M * 2 + 0.32) / 8), Y, 0);
    // o guarda-corpo pintado, com o coração recortado de cada lado
    for (let k = 0; k < 4; k++) { const q = new THREE.Group(); q.rotation.y = k * Math.PI / 2; g.add(q); const z = M + 0.05; por(q, macia(M * 2 + 0.1, 0.08, 0.1, 0.02), P.pneuBranco, 0, Y + 0.92, z); for (let i = 0; i < 8; i++) por(q, macia(0.2, 0.78, 0.035, 0.012), i % 2 ? P.estacaoFaixa : P.pneuBranco, -M + 0.16 + i * ((M * 2 - 0.32) / 7), Y + 0.48, z); }
    // o telhadinho de quatro águas, com a birutinha de papel no alto
    const t = por(g, new THREE.ConeGeometry(2.25, 1.15, 4, 1).rotateY(Math.PI / 4), P.estacaoTelha, 0, Y + 2.6, 0); void t; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; por(g, tubo([[Math.sin(a) * 2.24, Y + 2.05, Math.cos(a) * 2.24], [Math.sin(a) * 1.1, Y + 2.62, Math.cos(a) * 1.1], [0, Y + 3.2, 0]], 0.06, 8, 7), P.estacaoTelhaClara); } por(g, macia(3.1, 0.1, 3.1, 0.03), esc, 0, Y + 2.03, 0); por(g, new THREE.SphereGeometry(0.1, 14, 10), P.taxiAmarelo, 0, Y + 3.24, 0); haste(g, P.taxiPreto, 0.012, 0.9, 0, Y + 3.2, 0, 6); por(g, new THREE.SphereGeometry(0.045, 9, 7), toon(P.fabricRed, { glow: 0.6 }), 0, Y + 4.1, 0);
    // a mesinha do rádio, a luneta e a caneca
    por(g, macia(1.1, 0.06, 0.45, 0.02), cla, -0.35, Y + 0.86, -0.8); por(g, caixa(0.5, 0.3, 0.24, 0.04, 2), P.estacaoMadeira, -0.55, Y + 1.04, -0.85); por(g, new THREE.CylinderGeometry(0.095, 0.095, 0.02, 18).rotateX(Math.PI / 2), P.birutaClara, -0.65, Y + 1.04, -0.725); for (const y of [0.98, 1.08]) por(g, new THREE.CylinderGeometry(0.025, 0.025, 0.03, 10).rotateX(Math.PI / 2), P.taxiCromo, -0.42, Y + y, -0.72); haste(g, P.taxiCromo, 0.008, 0.55, -0.36, Y + 1.18, -0.9, 5); por(g, torneado([[0, 0], [0.05, 0], [0.05, 0.1], [0.042, 0.1], [0, 0.01]], 12), P.fabricRed, 0.02, Y + 0.89, -0.76);
    { const l = new THREE.Group(); l.position.set(-0.75, Y + 1.12, 0.72); l.rotation.set(-0.12, -0.9, 0); g.add(l); rolo(l, P.taxiCouro, 0.055, 0.34, 'z', 0, 0, 0, 14); rolo(l, P.sininhoDaCabrita, 0.045, 0.3, 'z', 0, 0, 0.28, 14); rolo(l, P.sininhoDaCabrita, 0.066, 0.05, 'z', 0, 0, 0.44, 14); }
    // a escadinha de mão na frente
    for (const s of [-1, 1]) viga([s * 0.27, 0, B + 0.62], [s * 0.27, Y + 0.5, M + 0.12], 0.036); for (let i = 1; i < 11; i++) { const k = i / 11.4; rolo(g, esc, 0.027, 0.52, 'x', 0, k * (Y + 0.5), B + 0.62 + (M + 0.12 - B - 0.62) * k, 7); }
    // o SINO de avisar que tem avião
    const s = this.sino; s.name = 'sino'; s.position.set(M - 0.12, Y + 1.95, M + 0.32); por(g, macia(0.07, 0.07, 0.62, 0.015), esc, M - 0.12, Y + 1.99, M + 0.12); por(s, torneado([[0.0, -0.05], [0.06, -0.06], [0.085, -0.14], [0.1, -0.25], [0.15, -0.31], [0.135, -0.315], [0.085, -0.25], [0, -0.1]], 20), P.sininhoDaCabrita); por(s, new THREE.SphereGeometry(0.03, 9, 7), P.taxiPreto, 0, -0.3, 0); por(s, tubo([[0, -0.32, 0], [0.03, -1.6, 0.02], [-0.02, -3.0, 0.01], [0, -4.05, 0]], 0.012, 12, 5), P.fabricRed); por(s, new THREE.SphereGeometry(0.055, 10, 8).scale(1, 1.5, 1), P.fabricRed, 0, -4.08, 0); g.add(s);
    fundir(juntarCores(g));
  }
  tocar(): void { this.bate = 1.6; }
  update(dt: number): void { this.t += dt; this.bate = Math.max(0, this.bate - dt); this.sino.rotation.x = Math.sin(this.t * 13) * 0.16 * Math.min(1, this.bate) + Math.sin(this.t * 1.1) * 0.012; }
}

// ================================================================== a biruta

/** a BIRUTA: a meia listrada do Caramelo num mastro (com o calcanhar e o remendo), enchendo e murchando com o vento */
const GOMOS = 78;
export class BirutaDeMeia {
  readonly group = new THREE.Group();
  private readonly braco = new THREE.Group();
  private readonly pano: THREE.Mesh;
  private readonly base: Float32Array;
  private t = 0;
  /** 0 calmaria, 1 vento bom */
  vento = 0.65;
  constructor() {
    const g = this.group; g.name = 'biruta-de-meia'; g.userData.peca = 'biruta-de-meia'; haste(g, P.pneuBranco, 0.07, 4.4, 0, 0, 0, 12, 0.045); for (const y of [0.9, 1.9, 2.9]) por(g, new THREE.CylinderGeometry(0.069, 0.073, 0.42, 12), P.birutaListra, 0, y, 0); por(g, torneado([[0, 0], [0.34, 0], [0.26, 0.16], [0, 0.18]], 14), P.pneuBranco); por(g, new THREE.SphereGeometry(0.075, 12, 9), P.taxiAmarelo, 0, 4.44, 0);
    const b = this.braco; b.name = 'braco-da-biruta'; b.position.y = 4.2; g.add(b); por(b, new THREE.TorusGeometry(0.27, 0.018, 7, 24).rotateY(Math.PI / 2), P.taxiPreto, 0.32, 0, 0); for (const s of [-1, 1]) por(b, tubo([[0, 0, 0], [0.18, s * 0.12, 0], [0.32, s * 0.26, 0]], 0.012, 6, 5), P.taxiPreto);
    // a meia: um tubo que afina, com o cano listrado, o calcanhar (a dobra) e o pé
    const N = GOMOS, R = 16, pos: number[] = [], cor: number[] = [], id: number[] = [], c = new THREE.Color(), lis = new THREE.Color(P.birutaListra), cla = new THREE.Color(P.birutaClara), azul = new THREE.Color(P.estacaoFaixa);
    for (let i = 0; i <= N; i++) { const u = i / N, calc = Math.exp(-(((u - 0.62) / 0.06) ** 2)), r = (0.27 * (1 - u * 0.34) + calc * 0.045) * (u > 0.93 ? Math.sqrt(Math.max(0, 1 - ((u - 0.93) / 0.07) ** 2)) : 1); for (let k = 0; k <= R; k++) { const a = (k / R) * Math.PI * 2; pos.push(u * 2.0, Math.cos(a) * r - calc * 0.03 * Math.cos(a), Math.sin(a) * r); c.copy(u < 0.07 ? azul : u > 0.86 || (calc > 0.35 && Math.cos(a) < 0.1) ? azul : Math.floor(u * 13) % 2 ? lis : cla); cor.push(c.r, c.g, c.b); if (i < N && k < R) { const q = i * (R + 1) + k; id.push(q, q + 1, q + R + 1, q + 1, q + R + 2, q + R + 1); } } }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); m.setIndex(id); m.computeVertexNormals(); this.pano = por(b, m, toon(0xffffff, { corPorVertice: true, doubleSide: true }), 0.32, 0, 0); this.pano.name = 'meia'; this.pano.frustumCulled = false; this.base = Float32Array.from(pos); this.dobrar(); fundir(juntarCores(g));
  }
  private dobrar(): void {
    const p = this.pano.geometry.attributes.position as THREE.BufferAttribute, b = this.base, cai = 1.15 - this.vento * 1.0; let x = 0, y = 0; const N = GOMOS, R = 17;
    for (let i = 0; i <= N; i++) { const u = i / N, pe = u > 0.62 ? (u - 0.62) * 0.9 : 0, a = -cai * Math.min(1, u * 2.4) + pe + Math.sin(this.t * 5 - u * 6) * 0.16 * this.vento * u, z = Math.sin(this.t * 3.1 - u * 5) * 0.09 * u * (0.4 + this.vento); if (i) { x += Math.cos(a) * (2 / N); y += Math.sin(a) * (2 / N); } for (let k = 0; k < R; k++) { const j = (i * R + k) * 3, h = b[j + 1], murcha = 1 - (1 - this.vento) * 0.45 * u; p.setXYZ(i * R + k, x - Math.sin(a) * h * murcha, y + Math.cos(a) * h * murcha, b[j + 2] * (1 + (1 - murcha) * 0.3) + z); } }
    p.needsUpdate = true; this.pano.geometry.computeVertexNormals();
  }
  update(dt: number): void { this.t += dt; this.braco.rotation.y = -0.5 + Math.sin(this.t * 0.37) * 0.35 + Math.sin(this.t * 1.3) * 0.05; this.dobrar(); }
}

// ================================================================== os pneus, a cerca, a escada

/** os PNEUS CAIADOS da beira da pista, meio enterrados: dois lotes (o aro branco e a borracha de dentro) */
export function pneusCaiados(lugares: ReadonlyArray<readonly [number, number, number?]>): THREE.Group {
  const g = new THREE.Group(); g.userData.peca = 'pneus-caiados'; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(); const r = sorteio(31);
  for (const [geo, cor] of [[new THREE.TorusGeometry(0.33, 0.13, 9, 22), P.pneuBranco], [new THREE.TorusGeometry(0.25, 0.055, 7, 20), P.pneuDentro]] as const) { const l = new THREE.InstancedMesh(geo, toon(cor), lugares.length); const r2 = sorteio(31); lugares.forEach(([x, z, giro = 0], i) => { q.setFromEuler(e.set((r2() - 0.5) * 0.16, giro + (r2() - 0.5) * 0.3, 0)); l.setMatrixAt(i, m.compose(p.set(x, 0.06 + r2() * 0.05, z), q, s)); }); l.computeBoundingSphere(); g.add(l); } void r; return g;
}

/** a CERQUINHA de ripa branca, por trechos `[x0, z0, x1, z1]`: a ripa é um lote só, com as pontas em bico e um tico tortas */
export function cerquinha(trechos: ReadonlyArray<readonly [number, number, number, number]>): THREE.Group {
  const g = new THREE.Group(); g.userData.peca = 'cerquinha-branca'; const f = new THREE.Shape(); f.moveTo(-0.048, 0); f.lineTo(0.048, 0); f.lineTo(0.048, 0.82); f.lineTo(0, 0.92); f.lineTo(-0.048, 0.82); f.closePath(); const geo = new THREE.ExtrudeGeometry(f, { depth: 0.024, bevelEnabled: false }).translate(0, 0, -0.012); const ms: THREE.Matrix4[] = [], r = sorteio(71);
  for (const [x0, z0, x1, z1] of trechos) { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.round(L / 0.175), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; for (let i = 0; i <= n; i++) { const k = i / n, m = new THREE.Matrix4().compose(new THREE.Vector3(x0 + (x1 - x0) * k, 0.02, z0 + (z1 - z0) * k), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, (r() - 0.5) * 0.06)), new THREE.Vector3(1, 0.96 + r() * 0.08, 1)); ms.push(m); } const q = new THREE.Group(); q.position.set(cx, 0, cz); q.rotation.y = a; g.add(q); for (const y of [0.26, 0.64]) por(q, macia(L + 0.06, 0.07, 0.035, 0.01), P.pneuBranco, 0, y, -0.03); for (let i = 0; i <= Math.round(L / 1.9); i++) { const x = -L / 2 + (i / Math.round(L / 1.9)) * L; por(q, macia(0.1, 1.02, 0.1, 0.02), P.estacaoFaixa, x, 0.51, -0.075); por(q, new THREE.SphereGeometry(0.062, 10, 8), P.pneuBranco, x, 1.05, -0.075); } }
  const l = new THREE.InstancedMesh(geo, toon(P.pneuBranco), ms.length); ms.forEach((m, i) => l.setMatrixAt(i, m)); l.computeBoundingSphere(); g.add(l); return fundir(g);
}

/** a ESCADA de subir no avião: de madeira pintada, com rodinhas e passadeira; a de cima fica na soleira. Sobe para o `−X` */
export const ESCADA = { degraus: 9, vao: 0.34, patamar: 1.05 } as const;
export function escadaDoAviao(): THREE.Group {
  const g = new THREE.Group(), H = AVIAO.porta.soleira, n = ESCADA.degraus, v = ESCADA.vao, L = n * v, esc = madeiraDaEstacao(P.estacaoMadeira), cla = madeiraDaEstacao(P.estacaoMadeiraClara); g.userData.peca = 'escada-do-aviao'; const P0 = ESCADA.patamar;
  por(g, macia(P0, 0.08, 1.3, 0.02), cla, P0 / 2, H - 0.04, 0); por(g, macia(P0 - 0.06, 0.02, 0.8, 0.006), P.fabricRed, P0 / 2, H + 0.006, 0);
  for (let i = 0; i < n; i++) { const y = H * (1 - (i + 1) / (n + 1)), x = P0 + v * (i + 0.5); por(g, macia(v + 0.05, 0.06, 1.3, 0.015), cla, x, y - 0.03, 0); por(g, macia(v + 0.02, 0.018, 0.8, 0.006), P.fabricRed, x, y + 0.006, 0); por(g, macia(0.03, H / (n + 1) - 0.02, 1.2, 0.01), P.pneuBranco, x + v / 2, y - 0.01 - H / (n + 1) / 2, 0); }
  for (const s of [-1, 1]) {
    const viga = por(g, macia(Math.hypot(L + v, H) - 0.42, 0.2, 0.07, 0.02), P.estacaoFaixa, P0 + (L + v) / 2 - 0.28, H / 2 + 0.02, s * 0.67); viga.rotation.z = -Math.atan2(H, L + v);
    for (const x of [0.12, P0 - 0.08]) por(g, macia(0.09, H - 0.03, 0.09, 0.02), esc, x, H / 2 - 0.015, s * 0.6); por(g, tubo([[0.05, H + 0.92, s * 0.66], [P0, H + 0.92, s * 0.66], [P0 + 0.35, H + 0.68, s * 0.66], [P0 + L * 0.98, 0.98, s * 0.66], [P0 + L + 0.12, 0.72, s * 0.66]], 0.034, 40, 8), P.pneuBranco); for (let i = 0; i < 8; i++) { const x = 0.1 + i * ((P0 + L - 0.1) / 7), chao = x < P0 ? H : H * (1 - (Math.floor((x - P0) / v) + 1) / (n + 1)), alto = (x < P0 ? H + 0.92 : H + 0.92 + (0.72 - H - 0.92) * ((x - P0) / (L + 0.12)) + 0.05 * Math.sin(Math.min(1, (x - P0) / 0.8) * Math.PI)) - 0.02; haste(g, P.pneuBranco, 0.02, Math.max(0.3, alto - chao), x, chao, s * 0.66, 7); }
    for (const x of [0.3, P0 + L - 0.45]) { por(g, new THREE.TorusGeometry(0.15, 0.055, 8, 18), P.pneuDentro, x, 0.2, s * 0.78); por(g, new THREE.CylinderGeometry(0.1, 0.1, 0.05, 14).rotateX(Math.PI / 2), P.taxiAmarelo, x, 0.2, s * 0.78); } por(g, macia(L + 0.6, 0.08, 0.08, 0.02), esc, P0 / 2 + L / 2 + 0.1, 0.24, s * 0.62);
    const x0: readonly [number, number, number] = [0.14, 0.3, s * 0.6], x1: readonly [number, number, number] = [P0 - 0.1, H - 0.2, s * 0.6]; por(g, tubo([x0, [(x0[0] + x1[0]) / 2, (x0[1] + x1[1]) / 2, s * 0.6], x1], 0.026, 4, 6), esc);
  }
  return fundir(juntarCores(g));
}
/** a altura do degrau na escada, `x` medido da porta do avião para fora */
export function alturaNaEscada(x: number): number {
  const H = AVIAO.porta.soleira, n = ESCADA.degraus; if (x < ESCADA.patamar) return H; const k = (x - ESCADA.patamar) / ESCADA.vao; return k >= n + 1 ? 0 : H * (1 - (Math.min(n, k) + 0.55) / (n + 1));
}

// ================================================================== lá atrás

/** os MORROS em volta: três coroas de calotas, cada vez mais azuis (só para a câmera de cena; a isométrica não chega lá) */
export function morrosEmVolta(cx: number, cz: number, semente = 5): THREE.Group {
  const g = new THREE.Group(); g.name = 'morros'; const r = sorteio(semente);
  for (const [d, n, cor, base, h, larg] of [[185, 17, P.morroPerto, 0.86, 17, 46], [235, 16, P.morroMeio, 0.9, 30, 62], [292, 15, P.morroLonge, 0.94, 47, 84]] as const) {
    const geos: THREE.BufferGeometry[] = []; for (let i = 0; i < n; i++) { const a = ((i + r() * 0.5) / n) * Math.PI * 2, s = new THREE.SphereGeometry(1, 26, 9, 0, Math.PI * 2, 0, Math.PI / 2), p = s.attributes.position as THREE.BufferAttribute, k = r() * 9, hh = h * (0.65 + r() * 0.6), ll = larg * (0.85 + r() * 0.4), c = new Float32Array(p.count * 3), topo = new THREE.Color(cor), pe = new THREE.Color(cor).multiplyScalar(base), cc = new THREE.Color(); for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), q = 1 + Math.sin(x * 4 + k) * 0.07 + Math.sin(z * 5 + k * 2) * 0.06; p.setXYZ(j, x * ll * q, y ** 1.25 * hh * (1 + Math.sin(x * 6 + k) * 0.08) - 1.5, z * ll * 0.8 * q); cc.copy(pe).lerp(topo, y); c.set([cc.r, cc.g, cc.b], j * 3); } s.setAttribute('color', new THREE.BufferAttribute(c, 3)); s.computeVertexNormals(); s.translate(cx + Math.sin(a) * d, 0, cz + Math.cos(a) * d); geos.push(s); }
    const m = new THREE.Mesh(mergeGeometries(geos), toon(0xffffff, { corPorVertice: true })); m.userData.semSombra = true; g.add(m);
  }
  return g;
}

/** uma CASINHA de cidade pequena: a cor, a barra, a porta, as janelas, a telha (versão de longe, bem leve) */
function casinha(cor: number, l: number, alto: number, porta: number, s: number): THREE.Group {
  const g = new THREE.Group(), f = 4.4, r = sorteio(s); const empena = new THREE.Shape(); empena.moveTo(-f / 2, 0); empena.lineTo(f / 2, 0); empena.lineTo(f / 2, alto); empena.lineTo(0, alto + 1.5); empena.lineTo(-f / 2, alto); empena.closePath(); por(g, new THREE.ExtrudeGeometry(empena, { depth: l, bevelEnabled: false }).translate(0, 0, -l / 2).rotateY(Math.PI / 2), cor); por(g, new THREE.BoxGeometry(l + 0.06, 0.55, f + 0.06), P.pneuBranco, 0, 0.27, 0);
  const inc = Math.atan2(1.5, f / 2), a = Math.hypot(1.5, f / 2) + 0.35; for (const k of [1, -1]) { const t = por(g, new THREE.BoxGeometry(l + 0.5, 0.12, a), P.estacaoTelha, 0, alto + 1.5 - Math.sin(inc) * a / 2 + 0.07, k * Math.cos(inc) * a / 2); t.rotation.x = k * inc; for (let i = 1; i < 5; i++) { const q = por(g, new THREE.BoxGeometry(l + 0.52, 0.06, 0.05), P.estacaoTelhaClara, 0, alto + 1.62 - Math.sin(inc) * a * i / 5 + 0.05, k * Math.cos(inc) * a * i / 5); q.rotation.x = k * inc; } }
  const px = (r() - 0.5) * (l - 2.4), z = f / 2; por(g, new THREE.BoxGeometry(1.0, 2.1, 0.1), porta, px, 1.05, z + 0.03); por(g, new THREE.BoxGeometry(1.2, 0.12, 0.14), P.pneuBranco, px, 2.16, z + 0.04); for (let x = -l / 2 + 0.95; x < l / 2 - 0.4; x += 1.6) if (Math.abs(x - px) > 1.25) { por(g, new THREE.BoxGeometry(0.95, 1.1, 0.08), P.pneuBranco, x, 1.55, z + 0.02); por(g, new THREE.BoxGeometry(0.8, 0.95, 0.1), P.estacaoVidro, x, 1.55, z + 0.025); por(g, new THREE.BoxGeometry(0.06, 0.95, 0.12), porta, x, 1.55, z + 0.03); } return g;
}
/** a IGREJINHA: a nave, a torre com o sino e o relógio */
function igrejinha(): THREE.Group {
  const g = casinha(P.igrejinha, 5.4, 4.2, P.estacaoPorta, 3); g.rotation.y = 0; const t = new THREE.Group(); t.position.set(-3.6, 0, 0.8); g.add(t); por(t, new THREE.BoxGeometry(2.3, 7.4, 2.3), P.igrejinha, 0, 3.7, 0); for (const y of [4.6, 7.4]) por(t, new THREE.BoxGeometry(2.55, 0.22, 2.55), P.estacaoFaixa, 0, y, 0); por(t, new THREE.ConeGeometry(1.75, 2.4, 4, 1).rotateY(Math.PI / 4), P.estacaoFaixa, 0, 8.7, 0); por(t, new THREE.SphereGeometry(0.16, 10, 8), P.taxiAmarelo, 0, 9.95, 0); for (const k of [0, 1]) { const q = new THREE.Group(); q.rotation.y = k * Math.PI / 2; t.add(q); por(q, new THREE.CapsuleGeometry(0.45, 0.9, 4, 14).scale(1, 1, 0.12), 0x55606b, 0, 6.1, 1.13); por(q, new THREE.CylinderGeometry(0.52, 0.52, 0.08, 20).rotateX(Math.PI / 2), P.taxiPreto, 0, 3.6, 1.14); por(q, new THREE.CylinderGeometry(0.45, 0.45, 0.1, 20).rotateX(Math.PI / 2), 0xffffff, 0, 3.6, 1.15); por(q, new THREE.BoxGeometry(0.05, 0.36, 0.04), P.taxiPreto, 0, 3.75, 1.21); por(q, new THREE.BoxGeometry(0.28, 0.05, 0.04), P.taxiPreto, 0.12, 3.6, 1.21); } return g;
}
/** a CIDADEZINHA: a rua de casinhas coloridas que sobe até a igreja */
export function cidadezinha(): THREE.Group {
  const g = new THREE.Group(), cs = [P.casinhaRosa, P.casinhaAzul, P.casinhaAmarela, P.casinhaVerde, P.igrejinha, P.birutaListra]; let x = 0; const r = sorteio(12);
  for (let i = 0; i < 8; i++) { const l = 5 + r() * 2.6, c = casinha(cs[(i * 5 + 1) % 6], l, 2.7 + r() * 0.5, [P.estacaoPorta, P.fabricRed, P.taxiMadeira, P.leafDark][i % 4], 20 + i); x += l / 2; c.position.set(x, 0, -Math.sin(i * 0.7) * 1.4); c.rotation.y = 0.05 - i * 0.012; g.add(c); x += l / 2 + 0.7 + r() * 1.2; }
  const ig = igrejinha(); ig.position.set(23, 0, -11); ig.scale.setScalar(1.25); g.add(ig); for (let i = 0; i < 6; i++) { const c = casinha(cs[(i * 2 + 3) % 6], 5 + r() * 2, 2.8, [P.fabricRed, P.estacaoPorta][i % 2], 40 + i); c.position.set(-4 + i * 8.2 + (i > 2 ? 6 : 0), 0, -15 - r() * 4); g.add(c); } return fundirComoFundo(g);
}
/** um bosque de fundo (as árvores do parque), num grupo juntado */
export function bosque(pes: ReadonlyArray<readonly [number, number, number, 'redonda' | 'florida' | 'pinheiro']>): THREE.Group { const g = new THREE.Group(); for (const [x, z, e, tipo] of pes) { const a = arvore(tipo, e, Math.abs(x * 7.3 + z * 3.1) % 97); a.position.set(x, 0, z); a.rotation.y = x + z; g.add(a); } return fundirComoFundo(g); }

/** a plaquinha de madeira escrita à mão, no poste torto */
export function plaquinhaDaTorre(chave: string, linhas: readonly string[], l = 1.2): THREE.Group {
  const g = new THREE.Group(); g.userData.peca = 'plaquinha-do-caramelo'; haste(g, madeiraDaEstacao(P.estacaoMadeira), 0.045, 1.25, 0, 0, 0, 8).rotation.z = 0.03; por(g, macia(l, 0.56, 0.06, 0.02), madeiraDaEstacao(P.estacaoMadeira), 0, 1.12, 0.05); const m = por(g, new THREE.PlaneGeometry(l - 0.08, 0.48), toon(0xffffff, { mapa: texturaDePlaca(`plaquinha-${chave}`, 480, Math.round(480 * 0.48 / (l - 0.08)), (c, w, h) => { c.fillStyle = hex(P.estacaoParede); c.fillRect(0, 0, w, h); c.fillStyle = hex(P.carameloEscuro); c.textAlign = 'center'; c.textBaseline = 'middle'; linhas.forEach((t, i) => { let px = i ? 34 : 50; c.font = `700 ${px}px Fredoka, Nunito, sans-serif`; while (c.measureText(t).width > w - 34 && px > 14) c.font = `700 ${--px}px Fredoka, Nunito, sans-serif`; c.fillText(t, w / 2, h * ((i + 0.5 + 0.15) / (linhas.length + 0.3))); }); }) }), 0, 1.12, 0.082); void m; return fundir(juntarCores(g));
}
