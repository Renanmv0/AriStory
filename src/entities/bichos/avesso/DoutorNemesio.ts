import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { doAvesso } from '../../../world/avesso/cores';
import { bocaDoPeixe, mexerOPeixe, peixeNemesio } from '../../../world/chales/peixeSecretario';
import { fundir, juntarPorCor } from '../../../world/fundir';
import { repintar } from '../../../world/halloween/repintar';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Aquino } from '../chales/Aquino';

/**
 * O DOUTOR NEMÉSIO, o dono da Villa Koisa (`docs/O-AVESSO.md`, §7): o terno do Seu Aquino, do avesso, com luvas e um AQUÁRIO REDONDO
 * no lugar da cabeça, e o peixe lá dentro, soberano, de coroa e monóculo. Ele manda em tudo e não sabe nada: as curiosidades dele são
 * falsas, ditas com a maior certeza do mundo.
 *
 * A ÁGUA sacode de verdade: uma mola leva a linha d'água para o lado contrário do que o terno anda e vira, e o peixe chega atrasado
 * às curvas. Andou, ele para e segura o aquário com as duas mãos até assentar (`assentar`).
 */
const R = 0.4, FUNDO = -0.27, NIVEL = 0.15, CALOTA = Math.acos(NIVEL / R);
export class DoutorNemesio extends Aquino {
  static override readonly voz: VozDaFala = { nome: 'Doutor Nemésio', cor: P.falaDoutor };
  /** andou ou virou: as duas mãos no aquário até a água sossegar */
  assentando = 0;
  /** a curiosidade: o peixe dá uma volta, e o chapéu pula */
  empolgado = false;
  readonly aquario = new THREE.Group();
  private readonly q = peixeNemesio(); private readonly agua = new THREE.Group(); private readonly chapeu = new THREE.Group(); private readonly nado = new THREE.Group();
  private readonly bolhas: THREE.InstancedMesh; private readonly M = new THREE.Matrix4();
  private readonly antes = { x: 0, z: 0, g: 0, vx: 0, vz: 0, ok: false }; private bx = 0; private bz = 0; private vbx = 0; private vbz = 0; private atraso = 0; private vAtraso = 0; private bocaAbre = 0.4; private volta = 0; private pula = 0; private T = 0;

  constructor(area: AreaDoBicho) {
    super(area, { pata: P.avessoLuva, semCabeca: true, etiqueta: 'doutor-nemesio' });
    repintar(this.group, doAvesso); const h = this.aquario, fixo = new THREE.Group(), por = (pai: THREE.Object3D, g: THREE.BufferGeometry, m: number | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh => this.malha(pai, g, m, x, y, z); h.name = 'aquario'; h.position.set(0, 0.06, -0.03); this.cabeca.add(h); h.add(fixo);
    // ---- o colarinho de latão em que o aquário atarraxa, a areia, as pedrinhas e o castelinho torto
    const anel = (r: number, t: number, y: number, cor: number): void => { por(fixo, new THREE.TorusGeometry(r, t, 9, 36).rotateX(Math.PI / 2), cor, 0, y, 0); };
    anel(0.285, 0.034, -0.315, P.avessoCoroa); anel(0.275, 0.026, -0.36, P.avessoColarinho); anel(0.262, 0.02, 0.305, P.avessoCoroa);
    const areia = new THREE.SphereGeometry(R * 0.965, 28, 6, 0, Math.PI * 2, Math.acos(FUNDO / (R * 0.965)), Math.PI - Math.acos(FUNDO / (R * 0.965))); por(fixo, areia, toon(P.avessoRioFundo, { doubleSide: true })); const rf = Math.sqrt((R * 0.965) ** 2 - FUNDO ** 2); const topo = new THREE.CircleGeometry(rf, 28).rotateX(-Math.PI / 2), pt = topo.attributes.position; for (let i = 0; i < pt.count; i++) pt.setY(i, Math.sin(pt.getX(i) * 19) * Math.cos(pt.getZ(i) * 16) * 0.014); topo.computeVertexNormals(); por(fixo, topo, P.avessoXicaraLilas, 0, FUNDO, 0);
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.06 + (i % 5) * 0.042; this.esfera(fixo, [P.avessoAcesoRosa, P.avessoXicaraAzul, P.avessoCoroa, P.avessoPe][i % 4], 0.018 + (i % 3) * 0.006, 0.013, 0.018, Math.cos(a) * r, FUNDO + 0.012, Math.sin(a) * r, 7); }
    { const c = new THREE.Group(); c.position.set(-0.16, FUNDO, -0.1); c.rotation.set(0, 0.5, 0.12); fixo.add(c); for (const [x, y, r] of [[-0.05, 0.13, 0.036], [0.055, 0.17, 0.04]] as const) { por(c, new THREE.CylinderGeometry(r, r * 1.12, y, 12), P.avessoXicaraRosa, x, y / 2, 0); por(c, new THREE.ConeGeometry(r * 1.35, 0.07, 12), P.avessoChapeu, x, y + 0.034, 0); } por(c, new THREE.BoxGeometry(0.1, 0.085, 0.05), P.avessoXicaraRosa, 0, 0.042, 0); this.esfera(c, P.avessoEscuro, 0.018, 0.028, 0.004, 0, 0.03, 0.026, 10); }
    for (const [x, z, a, alto] of [[0.17, -0.12, 0, 0.27], [0.2, -0.07, 1, 0.2], [0.13, -0.16, 2, 0.34]] as const) { const f = new THREE.PlaneGeometry(0.03, alto, 1, 8).translate(0, alto / 2, 0), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / alto; p.setX(i, p.getX(i) * (1 - k * 0.8) + Math.sin(k * 7 + a) * 0.014); p.setZ(i, k * k * 0.05); } f.computeVertexNormals(); por(fixo, f, toon(P.avessoFolhaNova, { doubleSide: true }), x, FUNDO, z); }
    juntarPorCor(fixo); fundir(fixo);
    // ---- o peixe, com a coroa torta
    const px = this.q.peixe; px.scale.setScalar(1.62); repintar(px, doAvesso); this.nado.name = 'nado'; h.add(this.nado); this.nado.add(px); { const k = new THREE.Group(); k.position.set(0.006, 0.104, 0.05); k.rotation.set(0.24, 0, -0.16); px.add(k); por(k, new THREE.CylinderGeometry(0.042, 0.038, 0.016, 16, 1, true), toon(P.avessoCoroa, { doubleSide: true })); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; por(k, new THREE.ConeGeometry(0.0125, 0.036, 5), P.avessoCoroa, Math.cos(a) * 0.038, 0.024, Math.sin(a) * 0.038); this.esfera(k, P.avessoAcesoRosa, 0.0065, 0.0065, 0.0065, Math.cos(a) * 0.038, 0.044, Math.sin(a) * 0.038, 6); } juntarPorCor(k); fundir(k); }
    // ---- a água (a calota de baixo e a linha d'água, que giram juntas no meio da bola), o vidro e os brilhos dele
    const a = this.agua; a.name = 'agua'; h.add(a); por(a, new THREE.SphereGeometry(R * 0.972, 32, 18, 0, Math.PI * 2, CALOTA, Math.PI - CALOTA), toon(P.avessoAcesoAzul, { opacity: 0.2, glow: 0.3 })); por(a, new THREE.CircleGeometry(Math.sin(CALOTA) * R * 0.972, 34).rotateX(-Math.PI / 2), toon(P.avessoRioCrista, { opacity: 0.42, glow: 0.45, doubleSide: true }), 0, NIVEL, 0);
    const vidro = por(h, new THREE.SphereGeometry(R, 34, 20, 0, Math.PI * 2, 0.7, Math.PI - 1.28), toon(0xffffff, { opacity: 0.11, glow: 0.35 })); vidro.name = 'vidro'; vidro.renderOrder = 7; a.children.forEach((m, i) => { m.renderOrder = 5 + i; m.userData.semSombra = true; }); vidro.userData.semSombra = true;
    for (const [de, L, r, g] of [[-0.95, 0.75, 0.018, 0.5], [-0.02, 0.2, 0.014, 0.5]] as const) { const m = por(h, new THREE.TorusGeometry(R * 1.004, r, 5, 18, L).rotateZ(Math.PI / 2 + 0.25 + de * 0.2), toon(0xffffff, { opacity: 0.6, glow: 1 })); m.rotation.set(0.1, -0.85, de * 0.5); m.scale.z = 0.5; m.renderOrder = 8; m.userData.semSombra = true; void g; }
    // ---- o chapéu-coco, que tapa a boca do aquário
    const c = this.chapeu; c.name = 'chapeu'; h.add(c); por(c, new THREE.LatheGeometry([[0.36, 0.022], [0.372, 0.006], [0.35, -0.006], [0.25, -0.002], [0.245, 0.02], [0.24, 0.09], [0.215, 0.165], [0.16, 0.215], [0.08, 0.238], [0.0001, 0.243]].map(([x, y]) => new THREE.Vector2(x, y)), 36), toon(P.avessoChapeuCoco, { doubleSide: true })); por(c, new THREE.CylinderGeometry(0.246, 0.25, 0.05, 36, 1, true), toon(P.avessoFitaDoChapeu, { doubleSide: true }), 0, 0.047, 0); for (const s of [-1, 1]) por(c, new THREE.ConeGeometry(0.03, 0.06, 3).rotateZ(s * Math.PI / 2).scale(1, 1, 0.5), P.avessoFitaDoChapeu, 0.245, 0.047, s * 0.028).rotation.y = Math.PI / 2; juntarPorCor(c); fundir(c);
    this.bolhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), toon(P.avessoRioCrista, { opacity: 0.7, glow: 0.6 }), 8); this.bolhas.name = 'bolhas'; this.bolhas.frustumCulled = false; this.bolhas.userData.semSombra = true; this.bolhas.renderOrder = 6; h.add(this.bolhas);
    h.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = !o.userData.semSombra; }); this.update(0);
  }

  protected override trabalhar(dt: number, t: number, pose: PoseDoBicho): void {
    super.trabalhar(dt, t, pose); this.olhar.z *= 0.5; this.olhar.x *= 0.5;
    if (this.assentando > 0 && !pose.andando) { this.assentando -= dt; const k = Math.min(1, this.assentando * 2.5); if (k > 0.1) { this.levarMao(0, [-0.37, 2.0, 0.24]); this.levarMao(1, [0.37, 2.0, 0.24]); this.dobra = 0; this.olhar.y = 0; this.olhar.x = 0; } }
    if (pose.andando) this.assentando = 1.5;
  }

  protected override animar(dt: number, pose: PoseDoBicho): void {
    super.animar(dt, pose); if (!this.bolhas) return; this.T += dt; const t = this.T, g = this.group, A = this.antes, giro = g.rotation.y;
    // ---- a mola da água: empurrada pelo que o terno acelera (no quadro dele) e pelo giro
    if (dt > 0) {
      if (!A.ok || Math.hypot(g.position.x - A.x, g.position.z - A.z) > 1) { A.x = g.position.x; A.z = g.position.z; A.g = giro; A.vx = A.vz = 0; A.ok = true; }
      const vx = (g.position.x - A.x) / dt, vz = (g.position.z - A.z) / dt, ax = THREE.MathUtils.clamp((vx - A.vx) / dt, -6, 6), az = THREE.MathUtils.clamp((vz - A.vz) / dt, -6, 6), c = Math.cos(giro), s = Math.sin(giro), lado = ax * c - az * s, frente = ax * s + az * c, dg = Math.atan2(Math.sin(giro - A.g), Math.cos(giro - A.g)) / dt; A.x = g.position.x; A.z = g.position.z; A.g = giro; A.vx = vx; A.vz = vz;
      const passo = pose.andando ? Math.sin(pose.fase * 9) : 0;
      for (let resta = Math.min(dt, 0.1); resta > 0; resta -= 1 / 120) { const q = Math.min(resta, 1 / 120); this.vbx += (-62 * this.bx - 2.3 * this.vbx - frente * 3.2 + passo * 7) * q; this.vbz += (-62 * this.bz - 2.3 * this.vbz + lado * 3.2 + dg * 2.2 + passo * 4) * q; this.bx += this.vbx * q; this.bz += this.vbz * q; this.vAtraso += (-16 * this.atraso - 5 * this.vAtraso - dg * 9) * q; this.atraso += this.vAtraso * q; }
      this.bx = THREE.MathUtils.clamp(this.bx, -0.42, 0.42); this.bz = THREE.MathUtils.clamp(this.bz, -0.42, 0.42); this.atraso = THREE.MathUtils.clamp(this.atraso, -1.2, 1.2);
    }
    const cab = this.cabeca.rotation; this.agua.rotation.set(-cab.x + this.bx + Math.sin(t * 1.7) * 0.012, 0, -cab.z + this.bz + Math.sin(t * 1.3) * 0.014);
    // ---- o peixe: boia no meio, chega depois nas curvas, e rodopia na curiosidade
    if (this.empolgado) this.volta += dt * 7.5; else this.volta += (Math.ceil(this.volta / TAU - 0.02) * TAU - this.volta) * (1 - Math.exp(-dt * 6));
    const px = this.q.peixe; this.nado.rotation.y = this.atraso + this.volta; px.position.set(Math.sin(t * 0.8) * 0.025 + this.bz * -0.12, -0.065 + Math.sin(t * 1.4) * 0.016, 0.055 + Math.sin(t * 0.63) * 0.02 - this.bx * 0.12); px.rotation.set(-0.07, Math.sin(t * 0.5) * 0.16, Math.sin(t * 1.9) * 0.05 + this.bz * 0.4);
    this.bocaAbre += (bocaDoPeixe(t, this.falando) - this.bocaAbre) * (1 - Math.exp(-dt * 18)); mexerOPeixe(this.q, t, this.empolgado ? 1.8 : 0.5, 1, this.falando, this.bocaAbre);
    // ---- o chapéu: torto de lado, pula quando ele se empolga, e deixa sair a bolha
    this.pula += ((this.empolgado ? 1 : 0) - this.pula) * (1 - Math.exp(-dt * 9)); const salta = Math.abs(Math.sin(t * 9)) * 0.09 * this.pula; this.chapeu.position.set(0.012, 0.318 + salta, 0); this.chapeu.rotation.set(-0.05 - this.bx * 0.15, 0.4, 0.085 + this.bz * 0.2 + Math.sin(t * 9) * 0.07 * this.pula);
    for (let i = 0; i < 8; i++) { const k = (t * 0.55 + i / 8) % 1, fala = this.falando || this.empolgado, e = (fala ? 0.0135 : i < 2 ? 0.008 : 0) * (0.6 + (i % 3) * 0.3) * Math.min(1, k * 6) * (k > 0.88 ? (1 - k) * 8 : 1) + 0.0001; this.bolhas.setMatrixAt(i, this.M.makeScale(e, e, e).setPosition(Math.sin(i * 2.1 + k * 5) * 0.04 + 0.02, Math.min(NIVEL - 0.01, -0.06 + k * 0.24), 0.2 + Math.cos(i * 3) * 0.02)); } this.bolhas.instanceMatrix.needsUpdate = true;
  }
}
const TAU = Math.PI * 2;

/**
 * O AQUININHO, o secretário: o Seu Aquino com dois palmos, debaixo d'água, dentro do aquário da mesa. De terno, com máscara de
 * mergulho e respirador, ele carimba papel molhado o dia inteiro. É eficiente, e as curiosidades dele, as de urso, são todas verdade.
 */
export class Aquininho extends Aquino {
  static override readonly voz: VozDaFala = { nome: 'Aquininho', cor: P.falaAquininho };
  static readonly ESCALA = 0.155;
  /** o serviço: o carimbo batendo. A cena ouve por `aoCarimbar` */
  carimbando = true; aoCarimbar: (() => void) | null = null;
  private readonly carimbo = new THREE.Group(); private bateu = false;
  constructor(area: AreaDoBicho) {
    super(area, { etiqueta: 'aquininho' }); repintar(this.group, doAvesso); const h = this.cabeca, m = new THREE.Group(); m.name = 'mascara'; h.add(m);
    // a máscara: a borracha em volta dos olhos, o vidro, a tira e o respirador com a ponta laranja
    const S = new THREE.Shape(); S.moveTo(-0.27, 0.0); S.bezierCurveTo(-0.28, 0.14, -0.2, 0.17, 0, 0.16); S.bezierCurveTo(0.2, 0.17, 0.28, 0.14, 0.27, 0); S.bezierCurveTo(0.26, -0.11, 0.12, -0.12, 0.07, -0.05); S.bezierCurveTo(0.04, -0.01, -0.04, -0.01, -0.07, -0.05); S.bezierCurveTo(-0.12, -0.12, -0.26, -0.11, -0.27, 0);
    const dobrar = (g: THREE.BufferGeometry, z: number): THREE.BufferGeometry => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + z - p.getX(i) ** 2 * 1.5); g.computeVertexNormals(); return g; }, pts = S.getSpacedPoints(54).slice(0, -1).map((q) => new THREE.Vector3(q.x, q.y, 0.405 - q.x * q.x * 1.5));
    this.malha(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.026, 7, true), P.avessoAcesoRosa, 0, 0.055, 0); const lente = this.malha(m, dobrar(new THREE.ShapeGeometry(S, 10), 0.408), toon(P.avessoXicaraAzul, { opacity: 0.45, glow: 0.5, doubleSide: true }), 0, 0.055, 0); lente.userData.semSombra = true; lente.renderOrder = 6;
    this.malha(m, new THREE.TorusGeometry(0.405, 0.02, 6, 36, Math.PI * 1.36).rotateX(Math.PI / 2).rotateY(Math.PI * 1.18), P.avessoChapeuCoco, 0, 0.07, -0.01).scale.set(1, 1.4, 0.88);
    this.tubo(m, P.avessoAcesoRosa, [[0.1, -0.2, 0.42], [0.3, -0.22, 0.34], [0.46, -0.08, 0.13], [0.47, 0.25, 0.02], [0.45, 0.62, -0.02]], 0.03, 30, 8); this.tubo(m, P.avessoCoroa, [[0.452, 0.58, -0.016], [0.448, 0.68, -0.022]], 0.037, 4, 9); juntarPorCor(m); fundir(m);
    const c = this.carimbo; c.name = 'carimbo'; this.maos[0].add(c); c.position.set(0, -0.11, 0.06); this.malha(c, new THREE.SphereGeometry(0.06, 12, 9), P.avessoMadeira, 0, 0.09, 0); this.malha(c, new THREE.CylinderGeometry(0.026, 0.05, 0.13, 12), P.avessoMadeira, 0, 0.02, 0); this.malha(c, new THREE.BoxGeometry(0.17, 0.05, 0.12), P.avessoCarimbo, 0, -0.06, 0); juntarPorCor(c); fundir(c); this.aprumar(c, 0);
    this.group.scale.setScalar(Aquininho.ESCALA); this.update(0);
  }
  protected override trabalhar(dt: number, t: number, pose: PoseDoBicho): void {
    super.trabalhar(dt, t, pose); if (!this.carimbo) return; this.carimbo.visible = this.carimbando;
    if (!this.carimbando) return; // almofada, papel, papel, e olha o próximo
    const c = (t * 0.95) % 3, n = Math.floor(c), k = c - n, bate = k < 0.55 ? Math.sin((k / 0.55) * Math.PI) : 0, x = [-0.46, -0.1, -0.02][n], foi = k > 0.55; this.pressaDoCorpo = 15; this.levarMao(0, [x, 1.2 + bate * 0.24, 0.62]); this.levarMao(1, [0.3, 1.13, 0.58]); this.dobra = 0.1 + (1 - bate) * 0.05; this.olhar.x = 0.2; this.olhar.y = n === 0 ? 0.2 : 0; if (foi && !this.bateu && n > 0) this.aoCarimbar?.(); this.bateu = foi;
  }
}
