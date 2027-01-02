import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir, juntarCores } from '../fundir';
import { hex, por, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { pedra, tora, v3 } from './kit';
import { placaDoNome } from './nome';

/**
 * =============================================== OS PEIXES DO SEU AQUINO
 *
 * O dono do resort é louco por peixe, e isso escapa para o condomínio inteiro (pedido do Renan, 2026-12-25: "não precisa
 * encher de peixe, mas colocar alguns detalhes em alguns lugares"). São seis, cada um num canto:
 *
 *   a placa do pórtico ...... o nome, com os dois peixinhos se beijando
 *   as carpas de pano ....... o koinobori na beira do rio: três carpas nadando no vento
 *   a fonte da carpa ........ do lado de lá, perto da fogueira
 *   o cata-vento ............ no telhado da casa grande
 *   a almofada .............. no sofazinho do chalé do coração
 *   a torneira .............. na banheira do Chalé VIP
 *
 * Todo corpo de peixe sai de `corpoDePeixe`: um tubo de lado achatado que segue uma curva no plano `XY`, a boca no começo.
 */
type Perfil = (k: number) => readonly [number, number];
/** a malha do corpo: `u` corre da boca ao rabo, `v` dá a volta (0 na barriga, 0,5 no lombo; os dois lados se espelham) */
export function corpoDePeixe(centro: (k: number, p: THREE.Vector3) => THREE.Vector3, perfil: Perfil, segs = 18, gomos = 14, fechado = true): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(), n = (segs + 1) * (gomos + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx: number[] = [];
  for (let i = 0; i <= segs; i++) for (let j = 0; j <= gomos; j++) { const a = i * (gomos + 1) + j; uv[a * 2] = i / segs; uv[a * 2 + 1] = 1 - Math.abs(1 - 2 * j / gomos); if (i < segs && j < gomos) { const b = a + gomos + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); moldar(g, centro, perfil, segs, gomos, fechado); g.computeVertexNormals(); costurar(g, segs, gomos); return g;
}
const A = v3(0, 0, 0), B = v3(0, 0, 0), T = v3(0, 0, 0);
/** refaz os vértices na curva de agora (o `koinobori` chama a cada quadro) */
export function moldar(g: THREE.BufferGeometry, centro: (k: number, p: THREE.Vector3) => THREE.Vector3, perfil: Perfil, segs: number, gomos: number, fechado: boolean, base = 0): void {
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= segs; i++) {
    const k = i / segs, [l, a] = perfil(k); centro(Math.max(0, k - 0.02), A); centro(Math.min(1, k + 0.02), B); T.copy(B).sub(A).normalize(); centro(k, A); const m = Math.hypot(T.x, T.y) || 1, ux = -T.y / m, uy = T.x / m;
    for (let j = 0; j <= gomos; j++) { const q = (j / gomos) * Math.PI * 2, c = -Math.cos(q) * a, s = Math.sin(q) * l; const f = fechado && (i === 0 || i === segs) ? 0.001 : 1; p.setXYZ(base + i * (gomos + 1) + j, A.x + ux * c * f, A.y + uy * c * f, A.z + s * f); }
  }
  p.needsUpdate = true;
}
/** a emenda da volta: a normal da primeira coluna e a da última são a mesma */
export function costurar(g: THREE.BufferGeometry, segs: number, gomos: number, base = 0): void {
  const n = g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i <= segs; i++) { const a = base + i * (gomos + 1), b = a + gomos; T.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, T.x, T.y, T.z); n.setXYZ(b, T.x, T.y, T.z); }
}

/** as ESCAMAS: a pele da carpa em canvas (`u` da boca ao rabo, `v` da barriga ao lombo) */
export function peleDeCarpa(chave: string, lombo: number, escama: number, barriga: number): THREE.CanvasTexture { return texturaDePlaca(`pele-de-carpa-${chave}`, 512, 256, (c, w, h) => pintarPele(c, w, h, lombo, escama, barriga)); }
function pintarPele(c: CanvasRenderingContext2D, w: number, h: number, lombo: number, escama: number, barriga: number): void {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, hex(lombo)); g.addColorStop(0.62, hex(lombo)); g.addColorStop(0.86, hex(barriga)); g.addColorStop(1, hex(barriga)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.lineWidth = 5; for (let i = 14; i >= 0; i--) for (let j = 0; j < 7; j++) { const x = w * (0.27 + i * 0.043), y = (j + (i % 2) * 0.5) * h * 0.135; if (y > h * 0.86) continue; c.strokeStyle = hex(escama); c.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)'; c.beginPath(); c.arc(x, y, h * 0.078, Math.PI * 0.5, Math.PI * 1.5, true); c.fill(); c.stroke(); }
    // a cara: a boca clara, a guelra e o olhão
    c.fillStyle = hex(lombo); c.fillRect(0, 0, w * 0.245, h * 0.8); c.fillStyle = hex(barriga); c.fillRect(0, 0, w * 0.045, h); c.strokeStyle = hex(barriga); c.lineWidth = 11; c.beginPath(); c.arc(w * 0.1, h * 0.55, h * 0.42, -1.1, 1.0); c.stroke();
    { const x = w * 0.135, y = h * 0.42; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, h * 0.135, 0, 7); c.fill(); c.fillStyle = '#23232c'; c.beginPath(); c.arc(x - h * 0.012, y, h * 0.083, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - h * 0.04, y - h * 0.035, h * 0.028, 0, 7); c.fill(); }
    // o rabo: as nervuras
    c.strokeStyle = hex(barriga); c.lineWidth = 6; for (let j = 0; j < 9; j++) { c.beginPath(); c.moveTo(w * 0.93, h * (0.06 + j * 0.11)); c.lineTo(w, h * (0.03 + j * 0.118)); c.stroke(); }
}

// ================================================================== a placa do pórtico

/** a PRANCHA do nome, pendurada na viga do pórtico por duas correntes: o nome dos dois lados. O meio dela em `y = 0` */
export function pranchaDoNome(corda = 0.42): THREE.Group {
  const g = new THREE.Group(), L = 2.3, H = 0.7, rnd = sorteio(41), s = new THREE.Shape(), n = 34;
  // a casca da tábua: a beira torta de uma fatia de tronco cortada de comprido
  const beira = (x: number, y: number): THREE.Vector2 => new THREE.Vector2(x + (rnd() - 0.5) * 0.035, y + (rnd() - 0.5) * 0.04); const pts: THREE.Vector2[] = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, e = 0.36, x = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), e) * L / 2, y = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), e) * H / 2; pts.push(beira(x, y)); } s.setFromPoints(pts);
  por(g, new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }).translate(0, 0, -0.045), P.chaleTora);
  for (const f of [1, -1]) { const m = por(g, new THREE.PlaneGeometry(L - 0.2, (L - 0.2) / 3.4), toon(0xffffff, { mapa: placaDoNome('madeira', 3.4), decal: true }), 0, 0, f * 0.069); m.renderOrder = 2; if (f < 0) m.rotation.y = Math.PI; }
  for (const x of [-0.86, 0.86]) { for (let i = 0; i < 6; i++) { const e = por(g, new THREE.TorusGeometry(0.034, 0.009, 5, 9).scale(0.75, 1.15, 1), P.chaleFerro, x, H / 2 + 0.01 + i * corda / 5.4, 0); e.rotation.y = (i % 2) * Math.PI / 2; } }
  return g;
}

// ================================================================== o cata-vento

/** a CARPA do cata-vento, recortada em ferro, de perfil para `+X`: as escamas e o olho são furos */
export function carpaDeFerro(): THREE.BufferGeometry {
  const f = new THREE.Shape(); f.moveTo(0.52, 0.2); f.quadraticCurveTo(0.4, 0.42, 0.12, 0.45); f.quadraticCurveTo(0.06, 0.6, -0.12, 0.57); f.quadraticCurveTo(-0.08, 0.48, -0.1, 0.42); f.quadraticCurveTo(-0.28, 0.36, -0.4, 0.27); f.quadraticCurveTo(-0.56, 0.48, -0.74, 0.5); f.quadraticCurveTo(-0.62, 0.32, -0.62, 0.24); f.quadraticCurveTo(-0.62, 0.12, -0.72, -0.02); f.quadraticCurveTo(-0.52, 0.0, -0.4, 0.17); f.quadraticCurveTo(-0.26, 0.09, -0.12, 0.06); f.quadraticCurveTo(-0.14, -0.03, -0.24, -0.08); f.quadraticCurveTo(-0.02, -0.08, 0.06, 0.03); f.quadraticCurveTo(0.36, 0.03, 0.5, 0.15); f.quadraticCurveTo(0.45, 0.18, 0.52, 0.2);
  const olho = new THREE.Path(); olho.absarc(0.34, 0.27, 0.035, 0, Math.PI * 2, true); f.holes.push(olho);
  for (const [x, y] of [[0.12, 0.31], [0.12, 0.19], [-0.02, 0.25], [-0.14, 0.31], [-0.14, 0.19], [-0.27, 0.25]] as const) { const e = new THREE.Path(); e.absarc(x, y, 0.042, Math.PI / 2, Math.PI * 1.5, false); e.quadraticCurveTo(x - 0.018, y, x, y + 0.042); f.holes.push(e); }
  return new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -0.015);
}

// ================================================================== as carpas de pano

/**
 * O KOINOBORI: o mastro com três carpas de pano de boca aberta, que enchem e nadam no vento. O corpo é refeito a cada
 * quadro na curva da onda (360 vértices: barato), só quando está à vista de quem chama. O vento sopra para `+X`.
 */
export class Koinobori {
  readonly group = new THREE.Group(); private readonly voo = new THREE.Group(); private readonly bola: THREE.Group; private t = 0;
  /** as três numa malha só (cada uma com o seu pedaço dos vértices e a sua faixa da pele) */ private readonly pano: THREE.BufferGeometry; private readonly carpas: Array<{ centro: (k: number, p: THREE.Vector3) => THREE.Vector3; perfil: Perfil }> = [];
  static readonly ALTO = 5.1; /** quantas nadam nele (o censo do Nemésio pergunta) */ static readonly QUANTAS = 3; private static readonly S = 15; private static readonly G = 12;
  constructor() {
    const g = this.group, H = Koinobori.ALTO, fixo = new THREE.Group(); g.userData.peca = 'koinobori'; g.add(fixo);
    tora(fixo, v3(0, -0.2, 0), v3(0, H, 0), 0.085, P.chaleTora, { r2: 0.05, gomos: 10, semPontas: true }); por(fixo, new THREE.SphereGeometry(0.1, 14, 10), P.chaleLatao, 0, H + 0.08, 0); for (const y of [0.5, 1.4, 2.3, 3.2]) por(fixo, new THREE.CylinderGeometry(0.088 - y * 0.007, 0.09 - y * 0.007, 0.05, 10), P.chaleToraEscura, 0, y, 0);
    for (const [x, z, r, s] of [[0.22, 0.1, 0.2, 3], [-0.19, 0.15, 0.17, 5], [0.03, -0.23, 0.19, 8]] as const) pedra(fixo, r, s, x, 0, z, { achata: 0.7, musgo: 0.6 }); fundir(juntarCores(fixo));
    // a roda de flechas do alto, que gira
    const b = this.bola = new THREE.Group(); b.name = 'roda-de-flechas'; b.position.set(0, H - 0.17, 0.12); g.add(b); for (let i = 0; i < 6; i++) { const q = new THREE.Group(); q.rotation.z = i * Math.PI / 3; b.add(q); por(q, new THREE.BoxGeometry(0.018, 0.26, 0.014), P.chaleLatao, 0, 0.13, 0); por(q, new THREE.CylinderGeometry(0, 0.065, 0.11, 4).scale(1, 1, 0.35), i % 2 ? P.koiLaranja : P.koiCreme, 0, 0.3, 0); } fundir(juntarCores(b));
    const v = this.voo, amarras = new THREE.Group(); v.name = 'carpas-no-vento'; g.add(v);
    const TRES = [[H - 0.62, 1.95, 0.25, P.koiPreto, 0x8d8f9c, P.koiCreme], [H - 1.36, 1.62, 0.21, P.koiLaranja, P.koiLaranjaFundo, P.koiCreme], [H - 1.99, 1.3, 0.17, P.unicornioRosa, P.unicornioCrina, P.koiCreme]] as const; TRES.forEach(([y, L, r], i) => {
      const centro = (k: number, p: THREE.Vector3): THREE.Vector3 => { const t = this.t, f = i * 1.7, sopro = 0.5 + 0.5 * Math.sin(t * 0.42 + i * 0.5); return p.set(0.2 + k * L * (0.94 + sopro * 0.06), y - k * k * (0.42 - sopro * 0.34) * L + Math.sin(t * 3.1 - k * 5.2 + f) * 0.085 * k * L, Math.sin(t * 2.3 - k * 4.4 + f) * 0.13 * k * L); };
      // (a boca redonda, a barriga cheia, o pé do rabo fino, e o rabo que abre em leque, chato)
      const perfil = (k: number): readonly [number, number] => { const corpo = k < 0.3 ? 0.86 + 0.14 * Math.sin(k / 0.3 * Math.PI / 2) : 1 - 0.68 * THREE.MathUtils.smoothstep(k, 0.3, 0.8), leque = THREE.MathUtils.smoothstep(k, 0.8, 1); return [r * (corpo * (1 - leque) + 0.05), r * (corpo + leque * 0.85)]; };
      this.carpas.push({ centro, perfil });
      por(amarras, new THREE.TorusGeometry(r * 0.88, 0.014, 6, 18).rotateY(Math.PI / 2), P.chaleLatao, 0.2, y, 0); for (const s of [-1, 1]) { const c = por(amarras, new THREE.CylinderGeometry(0.006, 0.006, 1, 4), P.koiCreme); const de = v3(0.03, y + s * 0.02, 0), ate = v3(0.2, y + s * r * 0.86, 0); c.position.copy(de).lerp(ate, 0.5); c.scale.y = de.distanceTo(ate); c.quaternion.setFromUnitVectors(v3(0, 1, 0), ate.sub(de).normalize()); }
    });
    // tudo o que voa é UMA malha com uma pele só: as três faixas das carpas e, embaixo, a tirinha do latão (os aros) e do creme (as cordinhas)
    const { S, G } = Koinobori, ALTURA = 800, partes = this.carpas.map((c, i) => { const g3 = corpoDePeixe(c.centro, c.perfil, S, G, false), uv = g3.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setY(q, 1 - (i * 256 + 1 + (1 - uv.getY(q)) * 254) / ALTURA); return g3; });
    amarras.updateMatrixWorld(true); amarras.traverse((o) => { if (!(o instanceof THREE.Mesh)) return; const g3 = (o.geometry as THREE.BufferGeometry).clone().applyMatrix4(o.matrix), uv = g3.attributes.uv, u = o.geometry.type === 'TorusGeometry' ? 0.25 : 0.75; for (let q = 0; q < uv.count; q++) uv.setXY(q, u, 16 / ALTURA); partes.push(g3); }); this.pano = mergeGeometries(partes)!;
    const pele = texturaDePlaca('pele-das-carpas-de-pano', 512, ALTURA, (c, w) => { TRES.forEach((q, i) => { c.save(); c.translate(0, i * 256); c.beginPath(); c.rect(0, 0, w, 256); c.clip(); pintarPele(c, w, 256, q[3], q[4], q[5]); c.restore(); }); c.fillStyle = hex(P.chaleLatao); c.fillRect(0, 768, w / 2, 32); c.fillStyle = hex(P.koiCreme); c.fillRect(w / 2, 768, w / 2, 32); });
    const malha = new THREE.Mesh(this.pano, toon(0xffffff, { mapa: pele, doubleSide: true })); malha.name = 'carpas-de-pano'; malha.frustumCulled = false; v.add(malha); this.update(0);
  }
  update(dt: number): void {
    this.t += dt; const t = this.t; this.voo.rotation.y = Math.sin(t * 0.31) * 0.16 + Math.sin(t * 0.83) * 0.05; this.bola.rotation.z -= dt * (1.1 + Math.sin(t * 0.42) * 0.6);
    const { S, G } = Koinobori, n = (S + 1) * (G + 1); for (let i = 0; i < 3; i++) moldar(this.pano, this.carpas[i].centro, this.carpas[i].perfil, S, G, false, i * n);
    this.pano.computeVertexNormals(); for (let i = 0; i < 3; i++) costurar(this.pano, S, G, i * n);
  }
}

// ================================================================== a fonte da carpa

/** a FONTE: a bacia de pedra, a carpa em pé na ponta do rabo e o chafariz que ela cospe (as gotas num lote, os anéis na água noutro) */
export class FonteDaCarpa {
  readonly group = new THREE.Group(); private readonly gotas: THREE.InstancedMesh; private readonly aneis: THREE.InstancedMesh; private readonly dados: Array<{ a: number; f: number; r: number; v: number }> = []; private t = 0; private esguicho = 0;
  static readonly RAIO = 1.12; private static readonly BOCA = v3(0.17, 1.62, 0); private readonly M = new THREE.Matrix4(); private readonly Q = new THREE.Quaternion(); private readonly E = v3(1, 1, 1);
  constructor() {
    const g = this.group, fixo = new THREE.Group(), rnd = sorteio(1207); g.userData.peca = 'fonte-da-carpa'; g.add(fixo);
    // a bacia: o pé, a barriga e a borda boleada; as pedras em volta com musgo
    por(fixo, torneado([[0.0001, 0], [0.98, 0], [1.02, 0.1], [0.95, 0.16], [1.0, 0.34], [1.1, 0.42], [1.12, 0.5], [1.06, 0.55], [0.96, 0.53], [0.92, 0.44], [0.88, 0.2], [0.0001, 0.16]], 36), P.chalePedra); por(fixo, new THREE.TorusGeometry(1.02, 0.035, 6, 36).rotateX(Math.PI / 2), P.chalePedraEscura, 0, 0.2, 0);
    for (let i = 0; i < 13; i++) { const a = i * 0.4833 + rnd() * 0.2, r = 1.12 + rnd() * 0.12; pedra(fixo, 0.12 + rnd() * 0.1, 300 + i, Math.cos(a) * r, 0, Math.sin(a) * r, { achata: 0.7, musgo: 0.7 }); }
    for (let i = 0; i < 7; i++) { const a = i * 0.9; pedra(fixo, 0.2 + (i % 3) * 0.05, 340 + i, Math.cos(a) * 0.24, 0.3, Math.sin(a) * 0.24, { achata: 0.8, musgo: 0.5 }); }
    // a carpa: em pé no rabo, dobrada num S, a boca para cima
    const curva = new THREE.CatmullRomCurve3([v3(0.2, 1.56, 0), v3(0.17, 1.4, 0), v3(0.02, 1.14, 0), v3(-0.1, 0.88, 0), v3(-0.04, 0.64, 0), v3(0.1, 0.52, 0)], false, 'centripetal'); const pele = toon(0xffffff, { mapa: peleDeCarpa('pedra', 0xb9b6a8, 0x8f8d82, 0xd8d5c6) });
    const corpo = corpoDePeixe((k, p) => curva.getPoint(k, p), (k) => { const q = 0.3 + 0.7 * Math.sin(Math.min(1, k / 0.42) * Math.PI / 2), s = k < 0.42 ? q : 1 - 0.76 * THREE.MathUtils.smoothstep(k, 0.42, 0.98); return [0.21 * s, 0.31 * s]; }, 20, 16); por(fixo, corpo, pele);
    por(fixo, new THREE.TorusGeometry(0.066, 0.026, 8, 16).rotateX(Math.PI / 2 - 0.2), 0xd8d5c6, 0.196, 1.575, 0).rotation.z = -0.2;
    for (const z of [-1, 1]) for (const [k, l] of [[0, 1], [1, 0.7]] as const) por(fixo, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0.25 + k * 0.02, 1.5 - k * 0.07, z * 0.07), v3(0.33 + k * 0.01, 1.47 - k * 0.07, z * (0.07 + 0.09 * l)), v3(0.36, 1.38 - k * 0.07, z * (0.08 + 0.15 * l)), v3(0.35, 1.29 - k * 0.05, z * (0.08 + 0.16 * l))]), 8, 0.013, 6), 0xd8d5c6); // os bigodinhos
    const leque = (pts: ReadonlyArray<readonly [number, number]>, x: number, y: number, z: number, rx: number, ry: number, rz: number): void => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(pts[i][0], pts[i][1], pts[(i + 1) % pts.length][0], pts[(i + 1) % pts.length][1]); const m = por(fixo, new THREE.ExtrudeGeometry(s, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }).translate(0, 0, -0.012), 0xa9a698, x, y, z); m.rotation.set(rx, ry, rz); };
    leque([[0, 0], [0.2, 0.24], [0.52, 0.3], [0.36, 0.1], [0.38, 0.0], [0.38, -0.12], [0.5, -0.24], [0.18, -0.2]], 0.07, 0.55, 0, 0, 0, 0.12); // o rabo
    leque([[0.2, -0.04], [0.16, 0.24], [-0.14, 0.3], [-0.1, 0.12], [-0.24, 0.0], [-0.1, -0.05]], -0.2, 1.16, 0, 0, 0, 1.05); // o lombo
    for (const s of [-1, 1]) leque([[0, 0], [0.16, 0.06], [0.24, -0.08], [0.12, -0.1], [0.02, -0.14], [-0.02, -0.06]], 0.14, 1.16, s * 0.17, 0, s * -0.85, -0.2); // as nadadeiras
    fundir(juntarCores(fixo));
    const agua = por(g, new THREE.CircleGeometry(0.94, 36).rotateX(-Math.PI / 2), toon(P.aquarioClaro, { glow: 0.16 }), 0, 0.46, 0); agua.name = 'agua-da-fonte'; agua.userData.semSombra = true;
    this.aneis = new THREE.InstancedMesh(new THREE.RingGeometry(0.86, 1, 22).rotateX(-Math.PI / 2), toon(0xffffff, { opacity: 0.5, glow: 0.3 }), 10); this.gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.021, 7, 5), toon(P.aquarioLuz, { glow: 0.35 }), 120); for (const m of [this.aneis, this.gotas]) { m.userData.semSombra = true; m.frustumCulled = false; g.add(m); } this.aneis.name = 'aneis-da-fonte'; this.gotas.name = 'gotas-da-fonte';
    for (let i = 0; i < 120; i++) this.dados.push({ a: (i % 10) * 0.6283 + (rnd() - 0.5) * 0.2, f: rnd(), r: 0.5 + rnd() * 0.2, v: 0.9 + rnd() * 0.25 }); this.update(0);
  }
  /** 1 a fonte de sempre, 0 a água parada (o final da Villa Koisa) */ vazao = 1;
  /** um esguicho mais alto, por uns segundos (alguém fez carinho nela) */
  esguichar(): void { this.esguicho = 1; }
  update(dt: number): void {
    this.t += dt; this.esguicho = Math.max(0, this.esguicho - dt * 0.4); const B0 = FonteDaCarpa.BOCA, alto = 0.34 + Math.sin(this.t * 1.7) * 0.03 + this.esguicho * 0.75, queda = B0.y - 0.46;
    this.dados.forEach((d, i) => { const k = (this.t * 0.95 * d.v + d.f) % 1, r = d.r * (1 + this.esguicho * 0.18) * k, sobe = Math.sqrt(alto), cai = Math.sqrt(alto + queda), q = k * (sobe + cai), y = B0.y + alto - (sobe - q) * (sobe - q), e = 0.75 + k * 0.45; this.E.set(e, e * (1 + Math.abs(sobe - q) * 0.7), e); this.gotas.setMatrixAt(i, this.M.compose(A.set(B0.x * (1 - k * 0.5) + Math.cos(d.a) * r, Math.max(0.46, y), Math.sin(d.a) * r), this.Q, this.E)); });
    for (let i = 0; i < 10; i++) { const k = (this.t * 0.8 + i * 0.37) % 1, a = i * 0.6283, r = 0.58 + (i % 3) * 0.05, e = 0.03 + k * 0.15; this.E.set(e, 1, e); this.aneis.setMatrixAt(i, this.M.compose(A.set(0.08 + Math.cos(a) * r, 0.466 + i * 0.0006, Math.sin(a) * r), this.Q, this.E)); }
    this.gotas.count = Math.round(120 * this.vazao); this.aneis.count = Math.round(10 * this.vazao); this.gotas.instanceMatrix.needsUpdate = this.aneis.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================== dentro das casas

/** a ALMOFADA DE PEIXE, estofada, com as escamas costuradas: deitada de lado, a boca para `+X`, encostada em `y = 0` */
export function almofadaDePeixe(lombo: number = P.koiLaranja, escama: number = P.koiLaranjaFundo): THREE.Group {
  const g = new THREE.Group(); const corpo = corpoDePeixe((k, p) => p.set(0.3 - k * 0.6, 0, 0), (k) => { const s = k < 0.4 ? Math.sin((0.12 + k / 0.4 * 0.88) * Math.PI / 2) : 1 - 0.74 * THREE.MathUtils.smoothstep(k, 0.4, 1); return [0.1 * s, 0.17 * s]; }, 18, 16); por(g, corpo, toon(0xffffff, { mapa: peleDeCarpa(`almofada-${lombo}`, lombo, escama, P.koiCreme) }));
  const gomo = (x: number, y: number, l: number, a: number, r: number, cor: number): void => { por(g, new THREE.SphereGeometry(1, 12, 9).scale(l, a, 0.045), cor, x, y, 0).rotation.z = r; }; gomo(-0.385, 0.085, 0.12, 0.062, -0.7, lombo); gomo(-0.385, -0.085, 0.12, 0.062, 0.7, lombo); gomo(0.0, 0.185, 0.11, 0.05, 0.25, escama); gomo(-0.02, -0.17, 0.07, 0.035, -0.3, escama);
  g.userData.peca = 'almofada-de-peixe'; return g;
}

/** a TORNEIRA DE PEIXE, de latão: a carpa em pé na borda, dobrada para a frente, a bica na boca virada para `+X`; a base em `y = 0` */
export function torneiraDePeixe(): THREE.Group {
  const g = new THREE.Group(), curva = new THREE.CatmullRomCurve3([v3(0.205, 0.2, 0), v3(0.17, 0.25, 0), v3(0.08, 0.285, 0), v3(0.0, 0.22, 0), v3(-0.01, 0.11, 0), v3(0.0, 0.03, 0)], false, 'centripetal'); por(g, torneado([[0.0001, 0], [0.062, 0], [0.064, 0.012], [0.042, 0.028], [0.034, 0.05], [0.0001, 0.05]], 20), P.boutiqueOuro);
  por(g, corpoDePeixe((k, p) => curva.getPoint(k, p), (k) => { const s = k < 0.36 ? 0.45 + 0.55 * Math.sin(k / 0.36 * Math.PI / 2) : 1 - 0.55 * THREE.MathUtils.smoothstep(k, 0.36, 1); return [0.044 * s, 0.052 * s]; }, 20, 12), toon(0xffffff, { mapa: peleDeCarpa('latao', P.boutiqueOuro, 0xa87a2e, 0xf3d58c) }));
  // a do lombo segue a curva; as duas do peito abrem para os lados; e as manoplas saem da mesma travessa que a coluna
  const asa = (f: THREE.Shape, x: number, y: number, z: number, ry: number, rz: number): void => { const m = por(g, new THREE.ExtrudeGeometry(f, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -0.004), P.boutiqueOuro, x, y, z); m.rotation.set(0, ry, rz); };
  const lombo = new THREE.Shape(); lombo.moveTo(0.055, -0.012); lombo.quadraticCurveTo(0.03, 0.05, -0.05, 0.058); lombo.quadraticCurveTo(-0.032, 0.024, -0.055, -0.012); lombo.closePath(); asa(lombo, 0.012, 0.305, 0, 0, 0.72);
  const peito = new THREE.Shape(); peito.moveTo(0, 0); peito.quadraticCurveTo(-0.03, 0.03, -0.07, 0.012); peito.quadraticCurveTo(-0.05, -0.012, -0.062, -0.036); peito.quadraticCurveTo(-0.02, -0.03, 0, 0); for (const s of [-1, 1]) asa(peito, 0.075, 0.25, s * 0.038, s * 0.75, 0.2);
  por(g, new THREE.CylinderGeometry(0.011, 0.011, 0.26, 10).rotateX(Math.PI / 2), P.boutiqueOuro, 0, 0.03, 0); for (const s of [-1, 1]) { por(g, torneado([[0.0001, 0], [0.018, 0.004], [0.012, 0.03], [0.012, 0.05], [0.034, 0.056], [0.036, 0.066], [0.02, 0.074], [0.0001, 0.076]], 14), P.boutiqueOuro, 0, 0.018, s * 0.125); por(g, new THREE.SphereGeometry(0.011, 8, 6), 0xe9f3f6, 0, 0.094, s * 0.125); }
  g.userData.peca = 'torneira-de-peixe'; return g;
}
