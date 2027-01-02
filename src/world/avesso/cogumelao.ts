import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, flat, luzNoChao, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { Zes } from './cantos';

/**
 * O COGUMELÃO (`docs/O-AVESSO.md`, §11): um cogumelo de três metros que dorme sentado, de touca de dormir em cima do chapéu. Do lado de
 * lá ele está no lugar da roda d'água do vovô, e é nele que se gasta a koisinha: uma na mão dele, uma cócega de pena no nariz, e ele
 * espirra um chaveiro.
 *
 * A cena só dá as ordens (os alvos de `quer`, `espirrar`, `acender`); o corpo vai até elas sozinho, sem estalo. O quadro é o do chão em
 * que ele senta, virado para o `+Z`. As PINTAS do chapéu são o suspense: a cor delas diz o que vem, antes do espirro.
 */
type G = THREE.BufferGeometry;
const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), lerp = THREE.MathUtils.lerp, liso = THREE.MathUtils.smoothstep;
const C0 = new THREE.Color();
const pinta = (g: G, cor: number | ((x: number, y: number, z: number, c: THREE.Color) => void)): G => { const q = g.index ? g.toNonIndexed() : g, p = q.getAttribute('position'), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { if (typeof cor === 'number') C0.setHex(cor); else cor(p.getX(i), p.getY(i), p.getZ(i), C0); C0.toArray(a, i * 3); } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; };
const girado = (p: ReadonlyArray<readonly [number, number]>, n: number, suave = 0): THREE.LatheGeometry => { let q = p.map(([r, y]) => new THREE.Vector2(r, y)); if (suave) q = new THREE.SplineCurve(q).getPoints(suave).map((k) => k.setX(Math.max(0.0001, k.x))); return new THREE.LatheGeometry(q, n); };
const bola = (r: number, x = 0, y = 0, z = 0, e: readonly [number, number, number] = [1, 1, 1], n = 18): G => new THREE.SphereGeometry(r, n, Math.round(n * 0.66)).scale(...e).translate(x, y, z);
const a = new THREE.Color(), b = new THREE.Color();
const degrade = (baixo: number, alto: number, y0: number, y1: number) => (_x: number, y: number, _z: number, c: THREE.Color): void => { c.copy(a.setHex(baixo)).lerp(b.setHex(alto), liso(y, y0, y1)); };

// ------------------------------------------------------------------ as medidas que a cena usa (no quadro dele)
export const COGUMELAO = { /** onde a pena encosta */ nariz: [0, 1.02, 1.0] as const, /** a palma estendida, com a moeda em cima */ palma: [0.78, 0.86, 1.3] as const, /** o que ele ocupa no chão: o corpo e as pernas */ corpo: 1.02, pernas: { x: 0.44, z: 1.98 }, alto: 3.5 } as const;
/** o pano de fora do corpo na altura `y` */
const PERFIL: ReadonlyArray<readonly [number, number]> = [[0.0001, 0], [0.7, 0], [0.98, 0.16], [1.0, 0.45], [0.9, 0.82], [0.78, 1.15], [0.7, 1.45], [0.68, 1.75], [0.7, 2.06]];
const raioEm = (y: number): number => { for (let i = 2; i < PERFIL.length; i++) if (y <= PERFIL[i][1]) { const [r0, y0] = PERFIL[i - 1], [r1, y1] = PERFIL[i]; return lerp(r0, r1, (y - y0) / (y1 - y0)); } return 0.68; };
/** um ponto do rosto, e para onde ele olha */
const noRosto = (x: number, y: number, folga = 0): { p: THREE.Vector3; giro: number } => { const r = raioEm(y) + folga, k = Math.asin(THREE.MathUtils.clamp(x / r, -1, 1)); return { p: v(Math.sin(k) * r, y, Math.cos(k) * r), giro: k }; };
const assentar = (o: THREE.Object3D, x: number, y: number, folga = 0): void => { const q = noRosto(x, y, folga); o.position.copy(q.p); o.rotation.y = q.giro; };

const R = 1.5, ALTO = 1.16, N_PINTAS = 15;
const alturaDoChapeu = (r: number): number => 0.1 + ALTO * Math.pow(Math.max(0, 1 - Math.pow(r / R, 2.25)), 0.62);
const ESCURO = new THREE.Color(0, 0, 0);

export type CorDaPinta = 'dormindo' | 'azul' | 'roxa' | 'olho';
const LUZ: Record<CorDaPinta, number> = { dormindo: P.cogumelaoPinta, azul: P.pintaAzul, roxa: P.pintaRoxa, olho: P.pintaFinal };

export class Cogumelao {
  readonly group = new THREE.Group(); readonly palma = new THREE.Object3D(); readonly narina = new THREE.Object3D();
  /** aonde o corpo vai: a mão estendida, o ar puxado, a boca, a coceira no nariz e a cara apertada (de 0 a 1) */
  readonly quer = { mao: 0, ar: 0, boca: 0.16, coceira: 0, aperta: 0 }; private readonly e = { mao: 0, ar: 0, boca: 0.16, coceira: 0, aperta: 0 };
  /** quão depressa ele obedece */ pressa = 5;
  private readonly corpo = new THREE.Group(); private readonly rosto = new THREE.Group(); private readonly chapeu = new THREE.Group(); private readonly gorro = new THREE.Group(); private readonly rabo: THREE.Group[] = []; private readonly pompom = new THREE.Group(); private readonly nariz = new THREE.Group(); private readonly boca = new THREE.Group(); private readonly dorme = new THREE.Group(); private readonly apertado = new THREE.Group();
  private readonly bracos: THREE.Group[] = []; private readonly antes: THREE.Group[] = []; private readonly pes: THREE.Group[] = []; private readonly acesas: THREE.InstancedMesh; private readonly pupilas: THREE.InstancedMesh; private readonly halos: THREE.InstancedMesh; private readonly chao: THREE.Mesh; private readonly zes = new Zes();
  private readonly ondePinta: Array<{ p: THREE.Vector3; q: THREE.Quaternion; r: number; luz: number; alvo: number; cor: THREE.Color; abre: number; quer: number; falta: number }> = [];
  /** de pé, dormindo ou não: o som do ronco sai daqui, uma vez por puxada */ aoRoncar: (() => void) | null = null; private puxando = false;
  private t = 0; private tranco = 0; private veloc = 0; private coxeio = 0; private gorroVoa: { t: number; p: THREE.Vector3; de: THREE.Matrix4 } | null = null; private readonly m = new THREE.Matrix4(); private readonly s = v(1, 1, 1); private readonly c = new THREE.Color(); private readonly q = new THREE.Quaternion(); private readonly p = v(0, 0, 0);
  constructor() {
    const g = this.group, cv = toon(0xffffff, { corPorVertice: true }), malha = (pai: THREE.Object3D, geos: G[], m: THREE.Material = cv): THREE.Mesh => { const q = new THREE.Mesh(mergeGeometries(geos), m); q.castShadow = q.receiveShadow = true; pai.add(q); return q; }; g.name = 'cogumelao'; g.userData.peca = 'cogumelao';
    // ---------------------------------------------------------------- o corpo: o pé gordo, a saia franzida e o rosto
    const corpo = pinta(girado(PERFIL, 40, 34), (x, y, z, c) => { degrade(P.cogumelaoFundo, P.cogumelao, -0.1, 0.9)(x, y, z, c); const f = Math.atan2(x, z); c.lerp(a.setHex(P.cogumelaoRosa), 0.3 * Math.exp(-Math.pow((y - 0.55) / 0.35, 2)) * Math.exp(-f * f * 1.4)); c.multiplyScalar(1 - 0.05 * Math.max(0, Math.sin(f * 17)) * liso(y, 1.4, 0.2)); });
    const saia = new THREE.LatheGeometry([[0.69, 1.62], [0.82, 1.56], [0.96, 1.43], [0.985, 1.4], [0.94, 1.42], [0.8, 1.5], [0.7, 1.56]].map(([r, y]) => new THREE.Vector2(r, y)), 96), ps = saia.getAttribute('position'); for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i), r = Math.hypot(x, z), f = Math.atan2(x, z), k = liso(r, 0.72, 0.98), frente = Math.exp(-f * f * 2.2); ps.setXYZ(i, x * (1 + 0.035 * k * Math.sin(f * 16)), y + k * (0.035 * Math.sin(f * 16 + 1) + frente * 0.2), z * (1 + 0.035 * k * Math.sin(f * 16)) - frente * k * 0.1); } saia.computeVertexNormals();
    malha(this.corpo, [corpo, pinta(saia, degrade(P.cogumelaoRosa, P.cogumelaoMeia, 1.38, 1.6)), pinta(bola(0.032, 0, 0.5, 0.995, [1, 1, 0.3], 12), P.cogumelaoFundo)]); // (e o umbigo)
    g.add(this.corpo); this.corpo.add(this.rosto); const rosto = this.rosto;
    for (const s of [-1, 1]) {
      const bochecha = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), toon(P.cogumelaoNariz, { opacity: 0.55, decal: true })); assentar(bochecha, s * 0.46, 1.03, 0.012); bochecha.scale.y = 0.72; bochecha.renderOrder = 2; bochecha.userData.semSombra = true; rosto.add(bochecha);
      // dormindo: a pálpebra é um arco gordo com três cílios
      const fecha = new THREE.Group(); assentar(fecha, s * 0.31, 1.29, 0.01); malha(fecha, [pinta(new THREE.TorusGeometry(0.115, 0.017, 7, 20, Math.PI * 0.86).rotateZ(Math.PI * 1.07), P.cogumelaoLinha), ...[-0.75, 0, 0.75].map((k) => pinta(new THREE.CapsuleGeometry(0.011, 0.05, 3, 6).translate(0, -0.155, 0).rotateZ(k), P.cogumelaoLinha))]); this.dorme.add(fecha);
      // apertado: ">" e "<"
      const aperta = new THREE.Group(); assentar(aperta, s * 0.31, 1.27, 0.014); malha(aperta, [1, -1].map((k) => pinta(new THREE.CapsuleGeometry(0.019, 0.17, 4, 8).translate(0, 0.085, 0).rotateZ(s * (Math.PI / 2 + k * 0.42)).translate(-s * 0.1, 0, 0), P.cogumelaoLinha))); this.apertado.add(aperta);
      const testa = new THREE.Group(); assentar(testa, s * 0.3, 1.47, 0.006); testa.name = 'sobrancelha'; malha(testa, [pinta(new THREE.CapsuleGeometry(0.02, 0.13, 4, 8).rotateZ(Math.PI / 2 - s * 0.16), P.cogumelaoFundo)]); rosto.add(testa);
    }
    rosto.add(this.dorme, this.apertado); this.apertado.visible = false;
    assentar(this.nariz, 0, 1.08, -0.02); this.nariz.add(this.narina); this.narina.position.set(0, -0.06, 0.28); malha(this.nariz, [pinta(bola(0.2, 0, 0, 0.09, [1.12, 0.92, 0.95], 26), degrade(P.cogumelaoRosa, P.cogumelaoNariz, -0.2, 0.1)), pinta(bola(0.045, 0.07, 0.085, 0.235, [1.25, 0.75, 0.6], 12), 0xfff0fa)]); for (const s of [-1, 1]) malha(this.nariz, [pinta(bola(0.032, s * 0.085, -0.115, 0.2, [1.2, 0.8, 0.7], 12), P.cogumelaoLinha)]); rosto.add(this.nariz);
    assentar(this.boca, 0, 0.78, 0.0); this.boca.rotation.x = -0.32; malha(this.boca, [pinta(bola(0.15, 0, 0, 0, [1.15, 1, 0.22], 24), P.cogumelaoBoca), pinta(bola(0.1, 0, -0.07, 0.022, [1, 0.6, 0.2], 18), P.cogumelaoLingua)]); rosto.add(this.boca);
    // ---------------------------------------------------------------- o chapéu, com as lamelas acesas por baixo e as pintas
    const ch = this.chapeu; ch.position.set(0, 1.66, -0.1); ch.rotation.x = -0.2; this.corpo.add(ch);
    const casca: Array<readonly [number, number]> = [[1.3, 0.0], [1.44, -0.05], [1.53, -0.01], [1.535, 0.07]]; for (let i = 0; i <= 22; i++) { const r = R * Math.cos((i / 22) * Math.PI / 2); casca.push([Math.max(0.0001, r), alturaDoChapeu(r)]); }
    const topo = girado(casca, 56), pt = topo.getAttribute('position'); for (let i = 0; i < pt.count; i++) { const x = pt.getX(i), y = pt.getY(i), z = pt.getZ(i), f = Math.atan2(z, x), k = liso(Math.hypot(x, z), 0.5, 1.5); pt.setXYZ(i, x * (1 + 0.018 * k * Math.sin(f * 5 + 1)), y + 0.05 * k * Math.sin(f * 3 + 2), z * (1 + 0.018 * k * Math.sin(f * 5 + 1))); } topo.computeVertexNormals();
    malha(ch, [pinta(topo, (x, y, z, c) => { degrade(P.cogumelaoChapeuFundo, P.cogumelaoChapeu, 0.0, 0.85)(x, y, z, c); c.multiplyScalar(0.97 + 0.05 * Math.sin(Math.atan2(z, x) * 13 + y * 4)); })]);
    const NL = 72, pos: number[] = [], ix: number[] = [], cores: number[] = []; for (let i = 0; i <= NL; i++) { const f = (i / NL) * Math.PI * 2, d = i % 2 ? 0.05 : 0; pos.push(Math.cos(f) * 0.5, 0.16, Math.sin(f) * 0.5, Math.cos(f) * 1.36, -0.02 + d, Math.sin(f) * 1.36); for (const k of [P.avessoAcesoRosa, P.cogumelaoMeia]) { C0.setHex(k).multiplyScalar(i % 2 ? 0.62 : 0.9); cores.push(C0.r, C0.g, C0.b); } if (i < NL) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const lam = new THREE.BufferGeometry(); lam.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lam.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3)); lam.setIndex(ix); lam.computeVertexNormals(); const l = new THREE.Mesh(lam, toon(0xffffff, { corPorVertice: true, glow: 0.12, doubleSide: true })); l.name = 'lamelas'; l.userData.semSombra = true; ch.add(l);
    // (as três da frente são as maiores: é por elas que se lê o que vem; as outras caem na espiral, sem encostar em ninguém)
    const Z = v(0, 0, 1); for (let i = 0, k = 0; i < N_PINTAS && k < 300; k++) {
      const f = i < 3 ? Math.PI / 2 + (i - 1) * 0.62 : k * 2.399, r = i < 3 ? (i === 1 ? 1.27 : 1.2) : 0.5 + ((k * 0.137) % 1) * 0.84, x = Math.cos(f) * r, z = Math.sin(f) * r, y = alturaDoChapeu(r), d = 0.01, e = (alturaDoChapeu(r - d) - alturaDoChapeu(r + d)) / (2 * d), t = i < 3 ? 0.2 : 0.11 + ((i * 7) % 5) * 0.017, p = v(x, y, z);
      if (this.ondePinta.some((o) => o.p.distanceTo(p) < o.r + t + 0.07)) continue; i++; this.ondePinta.push({ p, q: new THREE.Quaternion().setFromUnitVectors(Z, v(Math.cos(f) * e, 1, Math.sin(f) * e).normalize()), r: t, luz: 0, alvo: 0, cor: new THREE.Color(P.cogumelaoPinta), abre: 0, quer: 0, falta: 0 });
    }
    const lote = (geo: G, mt: THREE.Material, sombra: boolean): THREE.InstancedMesh => { const q = new THREE.InstancedMesh(geo, mt, N_PINTAS); q.boundingSphere = new THREE.Sphere(v(0, 0.4, 0), 2.4); if (!sombra) q.userData.semSombra = true; ch.add(q); return q; }, disco = bola(1, 0, 0, 0, [1, 1, 0.2], 22);
    const calombo = lote(disco, toon(P.cogumelaoPinta, { glow: 0.06 }), true); this.acesas = lote(disco, flat(0xffffff), false); this.pupilas = lote(disco, toon(P.cogumelaoBoca), false); this.halos = lote(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.9, 0.25), false); this.halos.renderOrder = 6;
    this.ondePinta.forEach((o, i) => { calombo.setMatrixAt(i, this.m.compose(o.p, o.q, this.s.setScalar(o.r))); this.acesas.setColorAt(i, o.cor); this.halos.setColorAt(i, ESCURO); });
    // ---------------------------------------------------------------- a touca de dormir, caída de lado, com o pompom
    const go = this.gorro; go.position.set(0.1, alturaDoChapeu(0.1) - 0.05, 0.05); go.rotation.set(0.16, 0.5, -0.14); ch.add(go); const listra = (y0: number) => (_x: number, y: number, _z: number, c: THREE.Color): void => { c.setHex(Math.floor((y + y0) / 0.11) % 2 ? P.cogumelaoGorroListra : P.cogumelaoGorro); };
    malha(go, [pinta(new THREE.TorusGeometry(0.375, 0.085, 10, 34).rotateX(Math.PI / 2).translate(0, 0.02, 0), P.cogumelaoGorroListra), pinta(girado([[0.37, 0.02], [0.35, 0.16], [0.29, 0.33], [0.2, 0.5]], 30, 12), listra(0.06))]);
    let pai: THREE.Group = go, r0 = 0.2; for (let i = 0; i < 4; i++) { const k = new THREE.Group(), L = 0.22, r1 = r0 - 0.038; k.name = `gomo-${i}`; k.position.y = i ? L : 0.5; malha(k, [pinta(bola(r0 * 1.005, 0, 0, 0, [1, 1, 1], 18), i % 2 ? P.cogumelaoGorroListra : P.cogumelaoGorro), pinta(new THREE.CylinderGeometry(r1, r0, L, 20, 4, true).translate(0, L / 2, 0), (_x, y, _z, c) => c.setHex((y < L / 2) === (i % 2 === 0) ? P.cogumelaoGorro : P.cogumelaoGorroListra))]); pai.add(k); this.rabo.push(k); pai = k; r0 = r1; }
    const fofo: G[] = []; for (let i = 0; i < 26; i++) { const y = 1 - (i + 0.5) / 13, q = Math.sqrt(Math.max(0, 1 - y * y)), f = i * 2.4; fofo.push(pinta(bola(0.062, Math.cos(f) * q * 0.085, y * 0.085, Math.sin(f) * q * 0.085, [1, 1, 1], 9), i % 3 ? P.cogumelaoPompom : P.cogumelaoGorroListra)); } this.pompom.position.y = 0.3; malha(this.pompom, fofo); pai.add(this.pompom);
    // ---------------------------------------------------------------- os braços (dois ossos) e as luvas
    for (const s of [-1, 1]) {
      const br = new THREE.Group(), an = new THREE.Group(); br.position.set(s * 0.74, 1.16, 0.2); an.position.y = -0.46; br.name = 'braco'; an.name = 'antebraco';
      malha(br, [pinta(new THREE.CapsuleGeometry(0.135, 0.44, 6, 16).translate(0, -0.22, 0), degrade(P.cogumelaoFundo, P.cogumelao, -0.7, 0.0))]);
      malha(an, [pinta(new THREE.CapsuleGeometry(0.122, 0.34, 6, 16).translate(0, -0.18, 0), P.cogumelao), pinta(new THREE.TorusGeometry(0.128, 0.04, 8, 20).rotateX(Math.PI / 2).translate(0, -0.37, 0), P.cogumelaoMeia), pinta(bola(0.185, 0, -0.53, 0, [1, 0.95, 0.62], 20), P.cogumelaoMeia), ...[-0.1, 0, 0.1].map((x) => pinta(new THREE.CapsuleGeometry(0.058, 0.09, 4, 10).translate(x, -0.7, 0.01), P.cogumelaoMeia)), pinta(new THREE.CapsuleGeometry(0.056, 0.1, 4, 10).rotateZ(s * -0.9).translate(-s * 0.19, -0.5, 0.05), P.cogumelaoMeia)]);
      br.add(an); this.corpo.add(br); this.bracos.push(br); this.antes.push(an); if (s > 0) { this.palma.position.set(0, -0.55, 0.15); an.add(this.palma); }
    }
    // ---------------------------------------------------------------- as pernas esticadas: meia listrada e bota de ponta para cima
    for (const s of [-1, 1]) {
      const pe = new THREE.Group(); pe.position.set(s * 0.43, 0.2, 0.74); pe.rotation.y = s * 0.16; const meia: G[] = []; for (let i = 0; i < 6; i++) meia.push(pinta(new THREE.CylinderGeometry(0.176, 0.18, 0.115, 20).rotateX(Math.PI / 2).translate(0, 0, 0.05 + i * 0.115), i % 2 ? P.cogumelaoMeia : P.cogumelaoBota));
      const bota = new THREE.Group(); bota.position.z = 0.72; bota.name = 'bota'; malha(pe, meia); malha(bota, [pinta(new THREE.TorusGeometry(0.19, 0.055, 9, 24).translate(0, 0, 0.0), P.cogumelaoMeia), pinta(bola(0.225, 0, 0.02, 0.1, [0.98, 1, 0.85], 22), P.cogumelaoBota), pinta(bola(0.2, 0, 0.21, 0.13, [1.05, 1.28, 0.82], 22), P.cogumelaoBota), pinta(bola(0.212, 0, 0.1, 0.215, [1.06, 1.72, 0.34], 22), P.cogumelaoSola), ...[0.06, 0.16].map((y) => pinta(new THREE.CapsuleGeometry(0.013, 0.13, 3, 6).rotateZ(Math.PI / 2).translate(0, y + 0.08, -0.045 - y * 0.02), P.cogumelaoMeia))]);
      pe.add(bota); g.add(pe); this.pes.push(bota);
    }
    // ---------------------------------------------------------------- a luz dele no chão e os zês do ronco
    this.chao = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4).rotateX(-Math.PI / 2), luzNoChao(P.avessoAcesoRosa, 0.5).clone()); this.chao.position.set(0, 0.035, 0.4); this.chao.renderOrder = 3; this.chao.userData.semSombra = true; g.add(this.chao); this.zes.malha.position.set(0.75, 2.5, 0.9); this.zes.malha.scale.setScalar(1.25); g.add(this.zes.malha); this.update(0);
  }
  /** as pintas: quantas estão acesas (`k`, 0 a 1) e de que cor; `olho` abre uma pupila em cada uma */
  acender(cor: CorDaPinta, k = 1): void { this.ondePinta.forEach((o, i) => { const vai = cor !== 'dormindo' && i < Math.round(k * N_PINTAS); o.alvo = vai ? 1 : 0; o.quer = vai && cor === 'olho' ? 1 : 0; o.falta = vai ? i * 0.045 : 0; if (vai) o.cor.setHex(LUZ[cor]); }); }
  /** O ESPIRRO: o corpo inteiro vai para a frente e volta */
  espirrar(): void { this.veloc = 15; this.coxeio = 1; }
  /** a touca voa (e, no fim, aparece de volta na cabeça) */
  perderATouca(): void { const o = this.gorro; if (this.gorroVoa) return; o.updateWorldMatrix(true, false); this.group.updateWorldMatrix(true, false); this.gorroVoa = { t: 0, p: v(0, 0, 0), de: new THREE.Matrix4().copy(this.group.matrixWorld).invert().multiply(o.matrixWorld) }; this.group.add(o); this.gorroVoa.de.decompose(o.position, o.quaternion, this.s); this.gorroVoa.p.copy(o.position); }
  porATouca(): void { this.gorroVoa = null; const o = this.gorro; this.chapeu.add(o); o.visible = true; o.position.set(0.1, alturaDoChapeu(0.1) - 0.05, 0.05); o.rotation.set(0.16, 0.5, -0.14); o.scale.setScalar(1); }
  get temTouca(): boolean { return !this.gorroVoa; }
  update(dt: number): void {
    this.t += dt; const { t, e, quer } = this, k = 1 - Math.exp(-dt * this.pressa); for (const q of ['mao', 'ar', 'boca', 'coceira', 'aperta'] as const) e[q] += (quer[q] - e[q]) * k;
    // o tranco do espirro: uma mola
    for (let resta = Math.min(dt, 0.1); resta > 0; resta -= 1 / 120) { const h = Math.min(resta, 1 / 120); this.veloc += (-170 * this.tranco - 9 * this.veloc) * h; this.tranco += this.veloc * h; } this.coxeio *= Math.exp(-dt * 1.3);
    const sono = (1 - e.ar) * (1 - e.coceira * 0.6), ronco = Math.sin(t * 1.25), puxa = Math.max(0, ronco), T = THREE.MathUtils.clamp(this.tranco, -0.6, 0.9), gordo = 1 + 0.022 * ronco * sono + e.ar * 0.13 - Math.max(0, T) * 0.16;
    if (ronco > 0 !== this.puxando) { this.puxando = ronco > 0; if (this.puxando && sono > 0.9) this.aoRoncar?.(); }
    this.corpo.scale.set(gordo, 1 + 0.014 * ronco * sono + e.ar * 0.07 - Math.max(0, T) * 0.1, gordo); this.corpo.rotation.x = 0.02 * ronco * sono - e.ar * 0.17 + T * 0.42; this.corpo.rotation.z = Math.sin(t * 0.43) * 0.02 * sono;
    this.chapeu.rotation.x = -0.2 - e.ar * 0.1 + T * 0.5 + 0.012 * Math.sin(t * 1.25 - 0.6) * sono; this.chapeu.position.y = 1.66 + e.ar * 0.05 - T * 0.05; this.chapeu.scale.set(1 + T * 0.06, 1 - T * 0.12, 1 + T * 0.06);
    // o rosto: a boca do ronco, o nariz que coça, a cara apertada
    const bocao = Math.max(0.1, e.boca + 0.09 * puxa * sono); this.boca.scale.set(0.55 + bocao * 0.9, 0.2 + bocao * 1.5, 1); this.boca.position.y = 0.79 - bocao * 0.07; const coca = e.coceira; this.nariz.rotation.z = Math.sin(t * 27) * 0.13 * coca; this.nariz.scale.set(1 + 0.06 * puxa * sono + Math.sin(t * 31) * 0.05 * coca + e.ar * 0.12, 1 - 0.04 * puxa * sono + e.ar * 0.05, 1 + e.ar * 0.1); this.nariz.position.y = 1.08 + e.ar * 0.03 + Math.sin(t * 19) * 0.012 * coca;
    this.apertado.visible = e.aperta > 0.5; this.dorme.visible = !this.apertado.visible; this.rosto.children.forEach((o) => { if (o.name === 'sobrancelha') o.position.y = 1.47 + e.ar * 0.07 - e.aperta * 0.09 + Math.sin(t * 9) * 0.02 * coca; });
    // os braços: o esquerdo na barriga, o direito também, até estender a palma
    const sobe = 0.02 * ronco * sono, [bE, bD] = this.bracos, [aE, aD] = this.antes, ag = e.ar * 0.5; bE.rotation.set(-0.42 - sobe - ag * 0.6, 0, -0.16 - ag * 0.9 - T * 0.5, 'YXZ'); aE.rotation.set(-1.25 - ag * 0.3, 0.9, 0, 'YXZ');
    const M = e.mao; bD.rotation.set(lerp(-0.42 - sobe - ag * 0.6, -0.92, M), 0, lerp(0.16 + ag * 0.9 + T * 0.5, 0.1, M), 'YXZ'); aD.rotation.set(lerp(-1.25 - ag * 0.3, -0.66, M), lerp(-0.9, 0, M), 0, 'YXZ');
    this.pes.forEach((o, i) => { o.rotation.z = Math.sin(t * 0.8 + i * 2) * 0.05 * sono; o.rotation.x = -e.ar * 0.35 + Math.sin(t * 34 + i * 2) * 0.1 * e.ar * coca - T * 0.5; });
    // a touca: cada gomo chega um pouco depois
    if (this.gorroVoa) { const f = this.gorroVoa; f.t += dt; const u = f.t, o = this.gorro; o.position.set(f.p.x - u * 1.5, f.p.y + 4.6 * u - 2.5 * u * u, f.p.z - u * 2.6); o.rotation.set(u * 2.2, u * 3.4, u * 1.4); o.visible = o.position.y > -1; }
    this.rabo.forEach((o, i) => { const at = t * 1.25 - i * 0.5; o.rotation.z = -(0.42 + i * 0.1) + Math.sin(at) * 0.05 + (this.gorroVoa ? Math.sin(t * 16 - i) * 0.3 : 0) + e.ar * 0.16; o.rotation.x = Math.sin(at * 0.7 + 1) * 0.06 + T * 1.1 - e.ar * 0.12; }); this.pompom.rotation.z = Math.sin(t * 1.25 - 2.4) * 0.2;
    // as pintas
    let claro = 0; const tremor = e.ar * 0.05; this.ondePinta.forEach((o, i) => { if ((o.falta -= dt) <= 0) { o.luz += (o.alvo - o.luz) * (1 - Math.exp(-dt * (o.alvo ? 9 : 3))); o.abre += (o.quer - o.abre) * (1 - Math.exp(-dt * 6)); } const L = o.luz, pulsa = 0.86 + 0.14 * Math.sin(t * 6 + i), pisca = o.abre * (Math.sin(t * 0.9 + i * 1.7) > 0.97 ? 0.1 : 1); claro += L / N_PINTAS;
      const inc = 1 + tremor * Math.sin(t * 30 + i * 2) * coca; this.acesas.setMatrixAt(i, this.m.compose(this.p.copy(o.p), o.q, this.s.set(o.r * 1.03 * inc, o.r * 1.03 * inc , o.r * 1.05).multiplyScalar(L > 0.03 ? Math.min(1, 0.4 + L * 0.6) : 0.0001))); this.acesas.setColorAt(i, this.c.copy(o.cor).multiplyScalar(0.82 + 0.18 * pulsa));
      this.p.set(Math.sin(t * 0.7) * 0.28, Math.cos(t * 0.5 + 1) * 0.16 + 0.1, 0.17).multiplyScalar(o.r).applyQuaternion(o.q).add(o.p); this.pupilas.setMatrixAt(i, this.m.compose(this.p, o.q, this.s.set(o.r * 0.5, o.r * 0.62 * Math.max(0.05, pisca), o.r * 0.5).multiplyScalar(o.abre > 0.05 ? 1 : 0.0001)));
      this.halos.setMatrixAt(i, this.m.makeScale(o.r * 5.5, o.r * 5.5, o.r * 5.5).setPosition(o.p.x, o.p.y, o.p.z)); this.halos.setColorAt(i, this.c.copy(o.cor).multiplyScalar(L * 0.17 * pulsa)); }); for (const m of [this.acesas, this.pupilas, this.halos]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    const luz = this.chao.material as THREE.MeshBasicMaterial; luz.opacity = 0.4 + claro * 0.35; if (claro > 0.1) luz.color.lerp(this.ondePinta[1].cor, 1 - Math.exp(-dt * 4)); else luz.color.lerp(this.c.setHex(P.avessoAcesoRosa), 1 - Math.exp(-dt * 2)); this.zes.forca += ((sono > 0.9 && e.aperta < 0.2 && this.coxeio < 0.25 ? 1 : 0) - this.zes.forca) * (1 - Math.exp(-dt * 5)); this.zes.update(dt * 0.9); void this.q;
  }
  /** o coice de depois do espirro (0 a 1), para a cena balançar o que está em volta */
  get abalo(): number { return this.coxeio; }
}

/** A PENA da cócega: a haste clara e as barbas em duas cores, curvada (a ponta é o `+Y`; a origem é onde se segura) */
export function penaDeCocega(): THREE.Group {
  const g = new THREE.Group(), k = new THREE.CatmullRomCurve3([v(0, -0.12, 0), v(0, 0.12, 0), v(0.02, 0.42, 0.01), v(0.1, 0.78, 0.03)]), n = 34, ps: number[] = [], cs: number[] = [], ix: number[] = [], p = v(0, 0, 0), q = v(0, 0, 0); g.name = 'pena';
  // (as barbas são fitinhas soltas, uma por uma: a borda da pena sai desfiada, e não serrilhada)
  for (let i = 0; i < n; i++) for (const lado of [-1, 1]) { const u = 0.2 + 0.78 * (i / n), w = (0.15 * Math.pow(Math.sin(Math.min(1, (i / n) * 0.9 + 0.1) * Math.PI), 0.55) + 0.012) * (1 - 0.1 * ((i * 7) % 4 === 0 ? 1 : 0)); k.getPoint(u, p); k.getTangent(u, q); const nx = q.y * lado, ny = -q.x * lado, g0 = 0.02, sobe = 0.085 + 0.05 * (i / n), m = ps.length / 3, cor = (x: number): void => { C0.setHex(P.penaDoAvessoFunda).lerp(b.setHex(P.penaDoAvesso), x * (1 - 0.55 * Math.pow(i / n, 3))); cs.push(C0.r, C0.g, C0.b); };
    for (const [x, g, c] of [[0, 1, 0.1], [0.55, 0.95, 0.65], [1, 0.1, 1]] as const) for (const d of [-1, 1]) { const y = sobe * x * x - 0.018 * x + d * g0 * g; ps.push(p.x + nx * w * x + q.x * y, p.y + ny * w * x + q.y * y, p.z + 0.03 * x * x + (i % 2) * 0.002); cor(c); } for (const r of [0, 2]) ix.push(m + r, m + r + 1, m + r + 2, m + r + 2, m + r + 1, m + r + 3); }
  const barba = new THREE.BufferGeometry(); barba.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); barba.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); barba.setIndex(ix); barba.computeVertexNormals(); const m = new THREE.Mesh(barba, toon(0xffffff, { corPorVertice: true, doubleSide: true, glow: 0.1 })), haste = new THREE.Mesh(new THREE.TubeGeometry(k, 20, 0.0095, 6), toon(P.cogumelaoMeia)); m.castShadow = haste.castShadow = true; g.add(m, haste); return g;
}
