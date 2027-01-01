import * as THREE from 'three';
import { toon } from '../../core/materials';
import type { VozDaFala } from '../../core/types';
import { PALETTE as P } from '../../palette';
import { Forja, naCasca, type P3 } from '../chaveiros/forja';
import { fundir, juntarCores } from '../fundir';
import { haloDeLampada } from '../furniture';
import { quina } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { Bolhas } from './aquarios';

/**
 * O NEMÉSIO, o peixe de estimação do Seu Aquino (pedido do Renan, 2026-12-24): "um aquário em cima da mesa com um peixe de
 * estimação que fala engraçado, ele tenta falar com um secretário chique mas sempre fala um fato interessante sobre peixes
 * depois". O nome é provisório.
 *
 * Um peixinho-dourado de véu, de monóculo com cordão, bigodinho e gravata-borboleta. O aquário dele é um ESCRITÓRIO: a
 * escrivaninha de coral com o telefone de concha, a bandeja de conchinhas despachadas e a alga de vaso no canto. Quem anda no
 * relógio é ele: passeia de um lado para o outro e, na conversa (`atender`), vem para o vidro, vira de frente e empina.
 */
const L = 1.0, A = 0.56, F = 0.5, BASE = 0.07, VIDRO = 0.012;
/** o aquário por fora, e a altura do meio do peixe (a câmera de perto lê) */
export const AQUARIO_DA_MESA = { l: L, alto: A + BASE, f: F, rosto: BASE + 0.31 } as const;

/** um VÉU: a grade em leque (do ângulo `a0` ao `a1`, no plano `x` para fora e `y` para cima) com a beira ondulada e as pregas */
function leque(a0: number, a1: number, raio: (k: number) => number, prega: number, n = 30, m = 9): THREE.BufferGeometry {
  const pos: number[] = [], id: number[] = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const k = i / n, u = j / m, a = a0 + (a1 - a0) * k, r = raio(k) * (0.06 + 0.94 * u); pos.push(Math.cos(a) * r, Math.sin(a) * r, Math.sin(k * n * 0.9) * prega * u); if (i < n && j < m) { const q = i * (m + 1) + j; id.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** a cor do véu: a escama no pé, o degradê para a ponta clara e os raios */
const corDoVeu = (R: number) => (x: number, y: number, z: number): number => { const d = Math.hypot(x, y, z) / R, raio = Math.sin(Math.atan2(y, Math.hypot(x, z)) * 26) > 0.55; return d > 0.84 ? P.nemesioVeuPonta : d > 0.56 ? (raio ? P.nemesioVeuPonta : P.nemesioVeu) : d > 0.3 ? (raio ? P.nemesioVeu : P.nemesioEscamaClara) : P.nemesioEscama; };
const pintado = (): THREE.Material => toon(0xffffff, { corPorVertice: true, doubleSide: true });

/** o PEIXE, sozinho, sem o aquário dele: os pedaços que se mexem (o Doutor Nemésio, do avesso, é o mesmo peixe com outro emprego) */
export interface PeixeNemesio { peixe: THREE.Group; rabo: THREE.Group; nadadeiras: THREE.Group[]; boca: THREE.Group; monoculo: THREE.Mesh }
export function peixeNemesio(): PeixeNemesio {
  const R: P3 = [0.088, 0.1, 0.122], x = new THREE.Group(), rabo = new THREE.Group(), nadadeiras: THREE.Group[] = []; x.name = 'nemesio';
  const f = new Forja(false), ovo = new THREE.SphereGeometry(1, 26, 24).rotateX(Math.PI / 2), p = ovo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z < 0 ? 1 - 0.6 * Math.pow(-z, 1.8) : 1; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } ovo.computeVertexNormals();
  // as escamas são uma tinta: meias-luas claras do ombro para trás
  f.peca(ovo, (a, y, z) => { if (y < -0.052 + Math.max(0, -z) * 0.25) return P.nemesioBarriga; if (z > 0.035) return P.nemesioEscama; const l = z / 0.026, c = y / 0.026 + (Math.floor(l) % 2) * 0.5; return (l - Math.floor(l)) + Math.abs(c - Math.floor(c) - 0.5) * 0.7 > 0.86 ? P.nemesioEscamaClara : P.nemesioEscama + (a > 9 ? 1 : 0); }, [0, 0, 0], undefined, R);
  f.peca(leque(0.42, 2.75, (k) => 0.098 * (0.72 + 0.34 * Math.sin(k * 2.6 + 0.35)) , 0.0045).rotateY(Math.PI / 2).translate(0, 0.076, -0.005), (a, y, z) => corDoVeu(0.098)(z + 0.005, y - 0.076, a));
  // os olhos grandes, a sobrancelha de quem sabe, as bochechas e o focinho
  for (const s of [-1, 1]) { const q = naCasca([0, 0, 0], R, s * 0.62, 0.24, 0); f.bola(0xffffff, [0.036, 0.04, 0.022], q.onde, q.giro, 18); const o = naCasca([0, 0, 0], R, s * 0.56, 0.23, 0.017); f.bola(P.peixeOlho, [0.021, 0.026, 0.01], o.onde, o.giro, 14); const b = naCasca([0, 0, 0], R, s * 0.56 - 0.06, 0.34, 0.026); f.bola(0xffffff, [0.008, 0.009, 0.004], b.onde, b.giro, 8); const k = naCasca([0, 0, 0], R, s * 0.86, -0.2, 0.001); f.bola(P.peixeBlush, [0.018, 0.012, 0.005], k.onde, k.giro, 10); }
  // o bigodinho fino, enrolado nas pontas
  for (const s of [-1, 1]) f.tubo(P.nemesioGravata, [[s * 0.004, -0.014, 0.122], [s * 0.022, -0.02, 0.121], [s * 0.044, -0.014, 0.11], [s * 0.056, 0.0, 0.1], [s * 0.05, 0.007, 0.104]], 0.0052, 12, 6, 0.0026);
  // o monóculo com o cordão, e a gravata-borboleta
  const mo = naCasca([0, 0, 0], R, 0.6, 0.24, 0.03), lente = new Forja(false); lente.peca(new THREE.TorusGeometry(0.041, 0.0052, 7, 26), P.ursaoOuro, mo.onde, mo.giro); lente.tubo(P.ursaoOuro, [[mo.onde[0] + 0.03, mo.onde[1] - 0.026, mo.onde[2] - 0.012], [0.102, -0.03, 0.05], [0.098, -0.055, 0.01], [0.078, -0.05, -0.02]], 0.0024, 14, 5);
  for (const s of [-1, 1]) f.peca(new THREE.ConeGeometry(0.03, 0.045, 12).rotateZ(s * Math.PI / 2), P.nemesioGravata, [s * 0.026, -0.082, 0.082], [0.5, 0, 0], [1, 1, 0.55]); f.bola(P.ursaoColete, [0.013, 0.013, 0.012], [0, -0.081, 0.092], undefined, 10);
  const corpo = por(x, f.geometria(), pintado()); corpo.name = 'corpo-do-nemesio'; const monoculo = por(x, lente.geometria(), pintado()); monoculo.name = 'monoculo';
  // o rabo de véu, duas folhas, num pivô
  const r = new Forja(false); for (const s of [-1, 1]) r.peca(leque(-1.15, 1.15, (k) => 0.19 * (0.62 + 0.38 * Math.pow(Math.abs(Math.sin((k - 0.5) * Math.PI)), 0.8) - (k < 0.04 || k > 0.96 ? 0.12 : 0)), 0.007), corDoVeu(0.19), [0, 0, 0], [0, Math.PI / 2 + s * 0.22, 0]); rabo.name = 'rabo'; rabo.position.set(0, 0.004, -0.108); x.add(rabo); por(rabo, r.geometria(), pintado());
  // as nadadeiras: são os braços dele
  for (const s of [-1, 1]) { const n = new THREE.Group(); n.name = `nadadeira-${s}`; n.position.set(s * 0.076, -0.03, 0.03); x.add(n); nadadeiras.push(n); const k = new Forja(false); k.peca(leque(-0.95, 0.75, (q) => 0.098 * (0.7 + 0.3 * Math.sin(q * 3.1)), 0.004).rotateY(s > 0 ? 0 : Math.PI), corDoVeu(0.098)); por(n, k.geometria(), pintado()); }
  // a boca, que abre redonda
  const b = new THREE.Group(); b.name = 'boca'; b.position.set(0, -0.034, 0.112); x.add(b); por(b, new THREE.TorusGeometry(0.015, 0.0065, 8, 18), P.peixeBoca); por(b, new THREE.CircleGeometry(0.014, 14), P.ursaoBoca, 0, 0, 0.001);
  // (sem pálpebra: peixe não pisca, e ele se gaba disso)
  x.traverse((o) => { o.userData.semSombra = true; }); x.scale.setScalar(1.12); return { peixe: x, rabo, nadadeiras, boca: b, monoculo };
}

/** o que nele vive sozinho: o rabo, as nadadeiras (que são os braços dele) e a boca. `v` é a pressa, `a` quanto ele atende */
export function mexerOPeixe(q: PeixeNemesio, t: number, v: number, a: number, falando: boolean, abre: number): void {
  q.rabo.rotation.y = Math.sin(t * (4 + v * 3)) * (0.24 + v * 0.18); q.nadadeiras.forEach((n, i) => { const s = i ? 1 : -1; n.rotation.set(0, -s * (0.55 + Math.sin(t * 5 + i) * 0.22), s * (Math.sin(t * (falando ? 7.5 : 4.2) + i * 0.8) * (falando ? 0.5 : 0.22) + 0.12 * a)); }); q.boca.scale.set(0.8 + abre * 0.25, abre, 1);
}
/** quanto a boca quer abrir */
export const bocaDoPeixe = (t: number, falando: boolean): number => (falando ? 0.55 + Math.abs(Math.sin(t * 11) * Math.sin(t * 4.7)) * 0.9 : 0.42 + Math.max(0, Math.sin(t * 2.2)) * 0.2);

export class Nemesio {
  static readonly voz: VozDaFala = { nome: 'Nemésio', cor: P.falaNemesio };
  readonly group = new THREE.Group();
  /** com a palavra: a boca abre e fecha */
  falando = false;
  /** o fato do dia: ele rodopia de empolgação */
  empolgado = false;
  private readonly q = peixeNemesio(); private readonly peixe = this.q.peixe;
  private readonly bolhas: Bolhas; private readonly borbulhas: THREE.InstancedMesh; private atende = 0; private quer = 0; private t = 0; private abre = 0; private giro = 0; private volta = 0; private ax = 0; private az = 0;
  /** à parte: tem dia em que ele perde (o pedido do dia) */
  readonly monoculo = this.q.monoculo;
  private readonly m = new THREE.Matrix4();

  constructor() {
    const g = this.group; g.userData.peca = 'aquario-do-nemesio'; this.montarOEscritorio();
    this.bolhas = new Bolhas([[-0.41, BASE + 0.1, -0.15]], BASE + A - 0.06, 8, 0.013); g.add(this.bolhas.malha);
    this.borbulhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), toon(P.aquarioLuz, { opacity: 0.7, glow: 0.5 }), 6); this.borbulhas.name = 'borbulhas'; this.borbulhas.userData.semSombra = true; this.borbulhas.frustumCulled = false; this.borbulhas.renderOrder = 3; g.add(this.borbulhas);
    g.add(this.peixe); this.update(0);
  }

  private montarOEscritorio(): void {
    const g = this.group, c = new THREE.Group(); g.add(c);
    // a base de madeira com o friso de latão, as cantoneiras e a tampa acesa
    por(c, quina(L + 0.1, BASE, F + 0.1, 0.022), P.gabineteLambriClaro, 0, BASE / 2, 0); por(c, quina(L + 0.06, 0.016, F + 0.06, 0.007), P.ursaoOuro, 0, BASE + 0.004, 0);
    for (const x of [-1, 1]) for (const z of [-1, 1]) por(c, new THREE.CylinderGeometry(0.011, 0.011, A, 8), P.ursaoOuro, x * (L / 2 + 0.004), BASE + A / 2, z * (F / 2 + 0.004));
    for (const z of [-1, 1]) por(c, new THREE.CylinderGeometry(0.01, 0.01, L, 8).rotateZ(Math.PI / 2), P.ursaoOuro, 0, BASE + A, z * (F / 2 + 0.004)); for (const x of [-1, 1]) por(c, new THREE.CylinderGeometry(0.01, 0.01, F, 8).rotateX(Math.PI / 2), P.ursaoOuro, x * (L / 2 + 0.004), BASE + A, 0);
    // o fundo de papel marinho (o vidro de trás), a areia e as pedrinhas
    por(c, new THREE.PlaneGeometry(L - 0.02, A - 0.02), toon(P.aquarioMeio, { glow: 0.28 }), 0, BASE + A / 2, -F / 2 + 0.006);
    const areia = new THREE.PlaneGeometry(L - 0.02, F - 0.02, 16, 8).rotateX(-Math.PI / 2), p = areia.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, BASE + 0.045 + Math.sin(p.getX(i) * 9) * 0.008 - p.getZ(i) * 0.03); areia.computeVertexNormals(); por(c, areia, P.aquarioAreia);
    for (const [x, z, r, cor] of [[-0.42, 0.14, 0.022, P.coralRosa], [-0.3, 0.19, 0.016, P.aquarioPedra], [0.02, 0.2, 0.018, P.coralAmarelo], [0.44, 0.17, 0.024, P.aquarioPedra], [0.34, 0.21, 0.015, P.coralRosa], [-0.12, 0.17, 0.014, P.aquarioPedra]] as const) por(c, new THREE.SphereGeometry(r, 10, 7), cor, x, BASE + 0.045, z).scale.set(1, 0.7, 1);
    // a escrivaninha de coral, com o telefone de concha, a papelada e a luminária
    const mx = 0.27, mz = -0.1, my = BASE + 0.17; por(c, quina(0.32, 0.022, 0.17, 0.009), P.coralLaranja, mx, my, mz); for (const s of [-1, 1]) por(c, torneado([[0.03, 0], [0.022, 0.03], [0.034, 0.07], [0.024, 0.12]], 12), P.coralLaranja, mx + s * 0.115, BASE + 0.04, mz);
    const conc = (x: number, y: number, z: number, r: number, cor: number, rx: number, ry = 0): void => { const e = new THREE.SphereGeometry(1, 18, 7, 0, Math.PI * 2, 0, Math.PI / 2), q = e.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), k = 1 + Math.cos(a * 9) * 0.07; q.setXYZ(i, q.getX(i) * k, q.getY(i) * 0.42, q.getZ(i) * k); } e.computeVertexNormals(); const m = por(c, e, toon(cor, { doubleSide: true }), x, y, z); m.scale.setScalar(r); m.rotation.set(rx, ry, 0); };
    conc(mx - 0.09, my + 0.012, mz, 0.034, P.coralRosa, 0); por(c, new THREE.TorusGeometry(0.03, 0.009, 7, 14, Math.PI), P.ursaoOuro, mx - 0.09, my + 0.028, mz); for (const s of [-1, 1]) por(c, new THREE.SphereGeometry(0.014, 9, 7), P.ursaoOuro, mx - 0.09 + s * 0.03, my + 0.03, mz);
    for (let i = 0; i < 4; i++) por(c, quina(0.075, 0.005, 0.055, 0.002), i % 2 ? P.ursaoCamisa : P.nemesioVeuPonta, mx + 0.0, my + 0.014 + i * 0.006, mz + 0.02).rotation.y = i * 0.22; conc(mx + 0.004, my + 0.04, mz + 0.02, 0.016, P.coralRoxo, 0);
    por(c, torneado([[0.026, 0], [0.026, 0.006], [0.006, 0.01], [0.006, 0.075]], 12), P.ursaoOuro, mx + 0.1, my + 0.01, mz - 0.02); conc(mx + 0.1, my + 0.08, mz - 0.02, 0.036, P.coralAmarelo, 0); por(c, new THREE.SphereGeometry(0.014, 9, 7), toon(P.aquarioLuz, { glow: 0.95 }), mx + 0.1, my + 0.078, mz - 0.02);
    // o quadrinho do chefe na parede do fundo (um urso de coração), e a alga no vaso
    por(c, quina(0.12, 0.1, 0.012, 0.005), P.ursaoOuro, -0.12, BASE + 0.4, -F / 2 + 0.014); por(c, new THREE.PlaneGeometry(0.098, 0.078), P.nemesioVeuPonta, -0.12, BASE + 0.4, -F / 2 + 0.022); for (const [x, y, r, cor] of [[0, -0.004, 0.024, P.ursaoPelo], [-0.019, 0.016, 0.009, P.ursaoPelo], [0.019, 0.016, 0.009, P.ursaoPelo], [0, -0.011, 0.011, P.ursaoFocinho]] as const) { const d = por(c, new THREE.CircleGeometry(r, 16), cor, -0.12 + x, BASE + 0.4 + y, -F / 2 + (cor === P.ursaoFocinho ? 0.026 : 0.024)); d.userData.semSombra = true; }
    por(c, torneado([[0.0001, 0], [0.034, 0], [0.046, 0.05], [0.04, 0.052], [0.036, 0.044], [0.0001, 0.044]], 14), P.coralRoxo, -0.41, BASE + 0.045, -0.15); for (let i = 0; i < 6; i++) { const a = i * 1.05, h = 0.16 + (i % 3) * 0.045, fita = new THREE.PlaneGeometry(0.026, h, 1, 6).translate(0, h / 2, 0), q = fita.attributes.position; for (let j = 0; j < q.count; j++) { const y = q.getY(j) / h; q.setX(j, q.getX(j) * (1 - y * 0.75)); q.setZ(j, y * y * 0.05 + Math.sin(y * 8 + i) * 0.007); } fita.computeVertexNormals(); por(c, fita.rotateY(a), toon(i % 2 ? P.algaClara : P.algaFunda, { doubleSide: true }), -0.41, BASE + 0.085, -0.15); }
    fundir(juntarCores(c));
    // a água, a flor d'água e os reflexos do vidro
    const agua = por(g, new THREE.BoxGeometry(L - 0.01, A - 0.05, F - 0.01), toon(P.aquarioClaro, { opacity: 0.16, glow: 0.2 }), 0, BASE + (A - 0.05) / 2 + 0.004, 0); agua.name = 'agua-do-aquario'; agua.userData.semSombra = true; agua.renderOrder = 4;
    const flor = por(g, new THREE.PlaneGeometry(L - 0.012, F - 0.012).rotateX(-Math.PI / 2), toon(P.aquarioLuz, { opacity: 0.3, glow: 0.4 }), 0, BASE + A - 0.045, 0); flor.name = 'flor-da-agua'; flor.userData.semSombra = true; flor.renderOrder = 5;
    const r = por(g, new THREE.ShapeGeometry(new THREE.Shape([[-0.42, 0.03], [-0.36, 0.03], [-0.2, A - 0.07], [-0.26, A - 0.07]].map(([x, y]) => new THREE.Vector2(x, y)))), toon(0xffffff, { opacity: 0.2, glow: 1 }), 0, BASE, F / 2 + VIDRO); r.userData.semSombra = true; r.renderOrder = 6;
    const h = haloDeLampada(1.5, P.aquarioClaro, 0.22); h.position.set(0, BASE + A / 2, 0); g.add(h);
  }

  /** vir para o vidro e olhar para quem chegou (`lado`: o giro, no quadro do aquário, de quem ele encara) */
  atender(sim: boolean, lado = 0): void { this.quer = sim ? 1 : 0; this.giro = lado; }

  update(dt: number): void {
    this.t += dt; const t = this.t; this.bolhas.update(dt); this.atende += (this.quer - this.atende) * (1 - Math.exp(-dt * 3.2)); const a = this.atende, x = this.peixe;
    // o passeio: um oito deitado na frente da escrivaninha
    const w = t * 0.55, px = -0.06 + Math.sin(w) * 0.26, pz = 0.07 + Math.sin(w * 2) * 0.06, vx = Math.cos(w) * 0.26, vz = Math.cos(w * 2) * 0.12, y = BASE + 0.3 + Math.sin(t * 0.9) * 0.03;
    this.ax = -0.07; this.az = 0.12; x.position.set(px + (this.ax - px) * a, y + (BASE + 0.31 + Math.sin(t * 1.7) * 0.008 - y) * a, pz + (this.az - pz) * a);
    if (this.empolgado) this.volta += dt * 5.2; else this.volta += (Math.ceil(this.volta / TAU - 0.02) * TAU - this.volta) * (1 - Math.exp(-dt * 6));
    const passeio = Math.atan2(vx, vz); x.rotation.set(-0.12 * a + (this.empolgado ? Math.sin(t * 9) * 0.1 : 0), passeio + Math.atan2(Math.sin(this.giro - passeio), Math.cos(this.giro - passeio)) * a + this.volta, Math.sin(t * 2.1) * 0.05);
    this.abre += (bocaDoPeixe(t, this.falando) - this.abre) * (1 - Math.exp(-dt * 18)); mexerOPeixe(this.q, t, 1 - a * 0.45 + (this.empolgado ? 1 : 0), a, this.falando, this.abre);
    // as borbulhas da fala
    for (let i = 0; i < 6; i++) { const k = (t * 0.7 + i / 6) % 1, e = this.falando || this.empolgado ? 0.0085 * (0.5 + (i % 3) * 0.3) * Math.min(1, k * 6) * (k > 0.85 ? (1 - k) * 6 : 1) : 0.0001; this.borbulhas.setMatrixAt(i, this.m.makeScale(e, e, e).setPosition(x.position.x + Math.sin(i * 2.1 + k * 5) * 0.03, Math.min(BASE + A - 0.06, x.position.y + 0.02 + k * 0.2), x.position.z + 0.11 + Math.cos(i * 3) * 0.015)); } this.borbulhas.instanceMatrix.needsUpdate = true;
  }
}
const TAU = Math.PI * 2;
