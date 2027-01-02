import * as THREE from 'three';
import { toon } from '../../../core/materials';
import { PALETTE as P } from '../../../palette';
import { fundir, juntarPorCor } from '../../../world/fundir';
import { Bicho, type AreaDoBicho, type PoseDoBicho } from '../Bicho';
import { tom } from '../aeroporto/Funcionario';

/**
 * OS BICHOS DE QUATRO PATAS da cidadezinha (pedido do Renan, 2026-12-24: "pode ter animais que andam em 4 patas"): uma
 * classe e uma ficha para cada um. A BURRINHA é a esteira de malas do aeroporto (anda em roda com as malas nos cestos); as
 * CABRITAS são o cortador de grama da pista, e saem correndo quando o avião chega; o POTRINHO aposta corrida com o táxi. Ninguém aqui fala: zurra, bale e olha.
 *
 * O corpo é um elipsoide deitado; o pescoço é um pivô (abaixa para pastar) e a cabeça outro (desfaz o ângulo). Cada perna tem
 * o joelho, e o passo é em diagonal.
 */
export interface FichaDeQuatroPatas {
  tipo: 'burrinha' | 'cabrita' | 'potro'; etiqueta: string; semente: number;
  pelo: number; claro: number; escuro: number;
  /** o corpo (meias-medidas) e a altura do ombro */
  corpo: readonly [number, number, number]; perna: number; grossura: number;
  pescoco: number; cranio: readonly [number, number, number]; focinho: readonly [number, number, number];
  escala: number; velocidade: number; mancha?: number;
}

export class QuatroPatas extends Bicho {
  /** `pastar` abaixa a cabeça até o capim, `alerta` levanta, `zurrar` joga a cabeça para trás */
  tarefa: 'solto' | 'pastar' | 'alerta' | 'zurrar' | 'dormir' = 'solto';
  private readonly corpo = new THREE.Group();
  private readonly pescoco = new THREE.Group();
  readonly cabeca = new THREE.Group();
  private readonly pernas: Array<{ coxa: THREE.Group; canela: THREE.Group; fase: number }> = [];
  private readonly orelhas: THREE.Group[] = [];
  private readonly olhos: THREE.Group[] = [];
  private readonly rabo = new THREE.Group();
  private readonly queixo = new THREE.Group();
  /** onde vão as malas (a burrinha): um cesto de cada lado */
  readonly cestos: [THREE.Object3D, THREE.Object3D] = [new THREE.Object3D(), new THREE.Object3D()];
  private t: number; private baixa = 0; private andou = 0; private antes = new THREE.Vector3();
  /** um pulinho de cabrito (a cena manda) */
  private pulo = 1;

  constructor(area: AreaDoBicho, readonly ficha: FichaDeQuatroPatas) {
    super(area, { velocidade: ficha.velocidade, descansoMin: 3, descansoMax: 8, chanceDeSentar: 0, somCadaMin: 14, somCadaMax: 34, semente: ficha.semente, curva: 1.9 });
    this.t = ficha.semente % 17; this.corpo.name = 'corpo'; this.pescoco.name = 'pescoco'; this.cabeca.name = 'cabeca'; this.rabo.name = 'rabo'; this.queixo.name = 'queixo'; this.group.add(this.corpo); this.montar(); this.group.scale.setScalar(ficha.escala);
    const partes: THREE.Group[] = []; this.group.traverse((o) => { if ((o as THREE.Group).isGroup && (o === this.group || o.name)) partes.push(o as THREE.Group); }); for (const p of partes) juntarPorCor(p); fundir(this.group); this.prontoParaAparecer(ficha.etiqueta);
  }

  private m(pai: THREE.Object3D, g: THREE.BufferGeometry, cor: number | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh { const q = new THREE.Mesh(g, typeof cor === 'number' ? toon(cor) : cor); q.position.set(x, y, z); pai.add(q); return q; }
  private e(pai: THREE.Object3D, cor: number, sx: number, sy: number, sz: number, x = 0, y = 0, z = 0, n = 18): THREE.Mesh { const q = this.m(pai, new THREE.SphereGeometry(1, n, Math.max(6, Math.round(n * 0.7))), cor, x, y, z); q.scale.set(sx, sy, sz); return q; }

  private montar(): void {
    const f = this.ficha, c = this.corpo, h = this.cabeca, burra = f.tipo !== 'cabrita', [bx, by, bz] = f.corpo, potro = f.tipo === 'potro', alto = f.perna + by * 0.72; c.position.y = alto;
    // ---- o corpo com a cor nos vértices: a barriga clara (e as manchas)
    const g = new THREE.SphereGeometry(1, 30, 22), p = g.attributes.position as THREE.BufferAttribute, cor = new Float32Array(p.count * 3), a = new THREE.Color(f.pelo), b = new THREE.Color(f.claro), m = new THREE.Color(f.mancha ?? f.pelo), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); k.copy(a); if (f.mancha !== undefined) { const q = Math.sin(x * 3.1 + f.semente) + Math.sin(z * 4.2 + f.semente * 1.7) * 1.1 + Math.sin(y * 3.7 + 1) * 0.6; if (q > 0.55) k.copy(m); } if (y < -0.55 + Math.sin(z * 9) * 0.05) k.copy(b); cor.set([k.r, k.g, k.b], i * 3); p.setXYZ(i, x * bx * (1 - 0.1 * z * z * (z > 0 ? 1 : 0.4)), y * by + (z > 0.3 ? (z - 0.3) * 0.03 : 0) - (y < 0 ? 0.03 * (1 - z * z) : 0), z * bz); }
    g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); g.computeVertexNormals(); this.m(c, g, toon(0xffffff, { corPorVertice: true }));
    // ---- as pernas: a coxa, o joelho, a canela e o casco
    for (const [x, z, fase] of [[-1, 1, 0], [1, 1, Math.PI], [-1, -1, Math.PI], [1, -1, 0]] as const) {
      const coxa = new THREE.Group(), canela = new THREE.Group(), meia = f.perna / 2; coxa.name = `coxa${x}${z}`; canela.name = `canela${x}${z}`; coxa.position.set(x * bx * 0.62, f.perna - alto, z * bz * 0.62); canela.position.y = -meia; coxa.add(canela); c.add(coxa); this.pernas.push({ coxa, canela, fase });
      this.e(coxa, f.pelo, f.grossura * 1.6, f.perna * 0.42, f.grossura * 1.75, 0, 0.0, 0, 14); this.m(coxa, new THREE.CapsuleGeometry(f.grossura, meia * 0.7, 4, 12), f.pelo, 0, -meia * 0.55, 0); this.m(canela, new THREE.CapsuleGeometry(f.grossura * 0.84, meia * 0.62, 4, 12), burra ? f.claro : f.pelo, 0, -meia * 0.42, 0); this.m(canela, new THREE.CylinderGeometry(f.grossura * 0.92, f.grossura * 1.16, meia * 0.26, 14), burra ? P.burrinhaCasco : f.escuro, 0, -meia * 0.87, 0.006);
    }
    // ---- o pescoço (o pivô mora no ombro) e a cabeça
    const n = this.pescoco; n.position.set(0, by * 0.42, bz * 0.72); c.add(n); const L = f.pescoco; this.m(n, new THREE.CylinderGeometry(f.cranio[0] * 0.66, by * 0.52, L, 20, 1), f.pelo, 0, L * 0.42, 0); this.e(n, f.pelo, by * 0.66, by * 0.6, by * 0.66, 0, 0, 0, 22); h.position.set(0, L * 0.94, 0); n.add(h);
    const [cx, cy, cz] = f.cranio, [fx, fy, fz] = f.focinho; this.e(h, f.pelo, cx, cy, cz, 0, 0.03, 0, 26); this.e(h, f.claro, fx, fy, fz, 0, -cy * 0.34, cz * 0.86, 22);
    if (f.mancha !== undefined && f.semente % 2) this.e(h, f.mancha, cx * 0.52, cy * 0.58, cz * 0.5, cx * 0.46, 0.055, cz * 0.42, 18);
    for (const s of [-1, 1]) {
      this.e(h, f.escuro, fx * 0.15, fy * 0.13, 0.008, s * fx * 0.36, -cy * 0.24, cz * 0.86 + fz * 0.93, 8);
      const o = new THREE.Group(); o.name = `olho${s}`; const n2 = new THREE.Vector3(s * 0.74, 0.18, 0.64).normalize(); const fo = f.mancha !== undefined && f.semente % 2 && s > 0 ? 1.055 : 1; o.position.set(n2.x * cx * fo, 0.03 + n2.y * cy * fo, n2.z * cz * fo); o.lookAt(o.position.clone().add(new THREE.Vector3(n2.x / cx, n2.y / cy, n2.z / cz))); h.add(o); this.olhos.push(o); const r = cx * 0.21; this.e(o, 0x231c1c, r * 0.86, r * 1.16, r * 0.34, 0, 0, 0, 14); this.e(o, 0xffffff, r * 0.32, r * 0.34, r * 0.16, r * 0.24, r * 0.42, r * 0.28, 8); this.e(o, 0xffffff, r * 0.15, r * 0.15, r * 0.1, -r * 0.28, -r * 0.4, r * 0.29, 6);
      for (let i = 0; i < 3; i++) { const q = this.m(o, new THREE.CapsuleGeometry(r * 0.07, r * 0.4, 3, 5), 0x231c1c, s * r * (0.35 + i * 0.36), r * (1.2 - i * 0.22), r * 0.1); q.rotation.z = -s * (0.25 + i * 0.42); }
      const bl = this.e(h, 0xf5a3a6, cx * 0.2, cx * 0.13, cx * 0.05, s * cx * 0.86, -cy * 0.3, cz * 0.5, 10); bl.lookAt(bl.position.clone().multiplyScalar(3));
      const e = new THREE.Group(); e.name = `orelha${s}`; e.position.set(s * cx * 0.6, cy * 0.82, -cz * 0.12); h.add(e); this.orelhas.push(e);
      const Lo = potro ? cy * 1.2 : burra ? cy * 2.5 : cy * 1.05, lo = burra ? cx * 0.36 : cx * 0.32, aba = (q: number): THREE.BufferGeometry => { const y = new THREE.Shape(); y.moveTo(-lo * 0.55 * q, 0); y.bezierCurveTo(-lo * 1.35 * q, Lo * 0.42, -lo * 0.8 * q, Lo * 0.85 * (q === 1 ? 1 : 0.92), 0, Lo * (q === 1 ? 1 : 0.88)); y.bezierCurveTo(lo * 0.8 * q, Lo * 0.85 * (q === 1 ? 1 : 0.92), lo * 1.35 * q, Lo * 0.42, lo * 0.55 * q, 0); y.closePath(); const w = new THREE.ExtrudeGeometry(y, { depth: q === 1 ? 0.018 : 0.005, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 9 }), pp = w.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) pp.setZ(i, pp.getZ(i) + (pp.getX(i) / lo) ** 2 * lo * 0.4); w.computeVertexNormals(); return w; };
      this.m(e, aba(1), f.pelo); this.m(e, aba(0.58), 0xf0b4a8, 0, Lo * 0.05, 0.022); if (burra && !potro) this.e(e, f.escuro, lo * 0.34, Lo * 0.09, 0.018, 0, Lo * 0.95, 0.008, 9);
      if (!burra) { const q = new THREE.CatmullRomCurve3([new THREE.Vector3(s * cx * 0.3, cy * 0.8, 0), new THREE.Vector3(s * cx * 0.42, cy * 1.55, -cz * 0.12), new THREE.Vector3(s * cx * 0.55, cy * 1.9, -cz * 0.62)]); for (let i = 0; i < 12; i++) { const u = i / 12 + 0.02, pt = q.getPoint(u), r = cx * 0.2 * (1 - u * 0.76); this.e(h, i % 2 ? tom(P.cabritaChifre, 0.86) : P.cabritaChifre, r, r, r, pt.x, pt.y, pt.z, 10); } }
    }
    this.queixo.position.set(0, -cy * 0.34 - fy * 0.62, cz * 0.9); h.add(this.queixo); this.e(this.queixo, f.claro, fx * 0.72, fy * 0.3, fz * 0.72, 0, 0, 0, 14); const sorri = this.m(h, new THREE.TorusGeometry(fx * 0.5, 0.005, 5, 18, Math.PI * 0.9), f.escuro, 0, -cy * 0.34 - fy * 0.2, cz * 0.86 + fz * 0.8); sorri.rotation.set(0.35, 0, Math.PI * 1.05);
    if (burra) { // a franja, a crina em pé e o rabo de vassourinha
      for (let i = 0; i < 9; i++) this.e(n, f.escuro, 0.024, 0.05, 0.042, 0, L * (0.1 + i * 0.1), -by * 0.52 + i * 0.012, 9); for (let i = 0; i < 7; i++) { const q = this.e(h, f.escuro, 0.022, 0.058, 0.024, (i - 3) * 0.022, cy * 1.06 - Math.abs(i - 3) * 0.006, cz * 0.36, 8); q.rotation.set(0.75, 0, (i - 3) * 0.13); }
      this.rabo.position.set(0, by * 0.35, -bz * 0.96); const cd = this.m(this.rabo, new THREE.CapsuleGeometry(0.02, 0.24, 4, 9), f.pelo, 0, -0.13, -0.03); cd.rotation.x = 0.2; this.e(this.rabo, f.escuro, 0.045, 0.1, 0.045, 0, -0.32, -0.065, 12); if (!potro) this.cangalha(); else { this.e(this.rabo, f.escuro, 0.06, 0.17, 0.055, 0, -0.27, -0.06, 14); for (let i = 0; i < 9; i++) this.e(n, f.escuro, 0.05 - Math.abs(i - 4) * 0.004, 0.075, 0.05, 0.028, L * (0.1 + i * 0.1), -by * 0.42 + i * 0.012, 10).rotation.z = 0.35; this.e(h, 0xffffff, cx * 0.2, cy * 0.42, 0.012, 0, 0.05, cz * 0.985, 12); }
    } else { // o cavanhaque, o rabinho em pé e o sininho no lenço
      const q = this.m(h, new THREE.ConeGeometry(fx * 0.34, fy * 1.7, 10).rotateX(Math.PI), f.claro, 0, -cy * 0.34 - fy * 1.65, cz * 0.8); q.rotation.x = 0.12; this.rabo.position.set(0, by * 0.5, -bz * 0.93); const w = this.e(this.rabo, f.pelo, 0.034, 0.075, 0.03, 0, 0.055, -0.015, 12); w.rotation.x = -0.35;
      const cl = this.m(n, new THREE.TorusGeometry(f.cranio[0] * 0.92, 0.014, 8, 24).rotateX(Math.PI / 2), P.fabricRed, 0, L * 0.42, 0); cl.rotation.x = 0.1; this.e(n, P.sininhoDaCabrita, 0.03, 0.034, 0.03, 0, L * 0.42 - 0.035, f.cranio[0] * 0.98, 12);
    }
    c.add(this.rabo);
  }

  /** a CANGALHA: a manta listrada, a sela de madeira e os dois cestos de palha */
  private cangalha(): void {
    const c = this.corpo, [bx, by] = this.ficha.corpo;
    for (let i = 0; i < 7; i++) { const cor = [P.mantaDaBurrinha, P.mantaClara, P.mantaAzulDaBurrinha, P.mantaClara, P.mantaDaBurrinha, P.mantaClara, P.mantaAzulDaBurrinha][i]; const g = new THREE.TorusGeometry(1, 0.03, 5, 26, Math.PI * 1.16).rotateZ(-Math.PI * 0.08), m = this.m(c, g, cor, 0, 0.0, -0.21 + i * 0.066); const q = 1 - ((-0.21 + i * 0.066) / this.ficha.corpo[2]) ** 2; m.scale.set(bx * Math.sqrt(q) * 1.03, by * Math.sqrt(q) * 1.03, 1.24); }
    for (const z of [-0.17, 0.12]) for (const s of [-1, 1]) { const t = this.m(c, new THREE.CapsuleGeometry(0.019, 0.26, 4, 8), P.taxiMadeira, s * 0.055, by + 0.06, z); t.rotation.z = s * 0.72; } this.m(c, new THREE.CapsuleGeometry(0.018, 0.34, 4, 8).rotateX(Math.PI / 2), P.taxiMadeira, 0, by + 0.075, -0.025);
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * (bx + 0.135), -0.13, -0.02); c.add(g); const pf: Array<[number, number]> = [[0, 0], [0.13, 0], [0.155, 0.06], [0.172, 0.29], [0.15, 0.29], [0.13, 0.04], [0, 0.04]], ce = this.m(g, new THREE.LatheGeometry(pf.map(([x, y]) => new THREE.Vector2(x, y)), 22), toon(P.cestoDePalha, { doubleSide: true })); ce.scale.set(0.86, 1, 1.36);
      for (const [y, r] of [[0.05, 0.152], [0.13, 0.163], [0.21, 0.169], [0.285, 0.166]] as const) { const a = this.m(g, new THREE.TorusGeometry(r, y > 0.28 ? 0.018 : 0.011, 6, 26).rotateX(Math.PI / 2), P.cestoEscuro, 0, y, 0); a.scale.set(0.86, 1, 1.36); }
      const al = this.m(c, new THREE.CapsuleGeometry(0.01, 0.2, 3, 6), P.taxiCouro, s * (bx * 0.82), by * 0.86, 0.06); al.rotation.z = s * 0.9;
      const a = this.cestos[s < 0 ? 0 : 1]; a.position.set(s * (bx + 0.135), -0.08, -0.02); c.add(a);
    }
  }

  pular(): void { this.pulo = 0; }

  protected animar(dt: number, { andando, carinho }: PoseDoBicho): void {
    this.t += dt; const t = this.t, f = this.ficha, burra = f.tipo !== 'cabrita', q = Math.min(1, dt * 5);
    // o passo anda pela DISTÂNCIA (o casco não escorrega)
    const d = Math.hypot(this.group.position.x - this.antes.x, this.group.position.z - this.antes.z); this.antes.copy(this.group.position); const vel = d / Math.max(dt, 1e-3); if (d < 1) this.andou += (d / f.escala) / (f.perna * 1.75 * (1 + Math.max(0, vel - 1.5) * 0.27)) * Math.PI; const corre = d < 1 ? Math.min(1, Math.max(0, vel - 2.6) / 3) : 0, v = Math.min(1, d / Math.max(dt, 1e-3) / 0.4);
    this.pulo = Math.min(1, this.pulo + dt / 0.5); const pl = Math.sin(this.pulo * Math.PI);
    for (const { coxa, canela, fase } of this.pernas) { const a = this.andou + fase + (coxa.position.z > 0 ? 0 : 0.9 * corre), x = Math.sin(a) * (0.5 + 0.32 * corre) * v + pl * (coxa.position.z > 0 ? -0.6 : 0.7), k = Math.max(0, Math.cos(a)) * 0.8 * v + pl * 0.7; coxa.rotation.x += (x - (burra ? 0.06 : 0.17) * this.baixa - coxa.rotation.x) * Math.min(1, dt * 16); canela.rotation.x += (k - canela.rotation.x) * Math.min(1, dt * 16); }
    const alto = f.perna + f.corpo[1] * 0.72; this.corpo.position.y = alto + Math.abs(Math.sin(this.andou)) * (0.018 + 0.06 * corre) * v + Math.sin(t * 1.9) * 0.003 + pl * 0.3; this.corpo.rotation.z = Math.sin(this.andou) * 0.025 * v; this.corpo.rotation.x = Math.sin(this.pulo * Math.PI * 2) * -0.25 + this.baixa * (burra ? 0.06 : 0.17);
    // o pescoço: pastando a boca chega no capim; andando ele marca o passo
    const c = t % 11, pasta = this.tarefa === 'pastar' || (this.tarefa === 'solto' && !andando && !burra && c < 7); this.baixa += ((pasta && !andando ? 1 : 0) - this.baixa) * Math.min(1, dt * 2.6); const b = this.baixa, zurra = this.tarefa === 'zurrar', no = burra ? 0.52 : 0.4;
    const px = no + (burra ? 1.78 : 1.86) * b + Math.sin(this.andou * 2) * 0.045 * v - (zurra ? 0.35 : 0) - (this.tarefa === 'alerta' ? 0.22 : 0), hx = -no * 0.8 - 0.95 * b + (zurra ? -0.62 : 0) + Math.sin(t * 1.1) * 0.03 + (this.tarefa === 'dormir' ? 0.3 : 0);
    this.pescoco.rotation.x += (px - this.pescoco.rotation.x) * q; this.cabeca.rotation.x += (hx - this.cabeca.rotation.x) * q; const vira = b > 0.4 ? Math.sin(t * 0.9) * 0.25 : c > 8 ? Math.sin((c - 8) * 1.05) * 0.5 : 0; this.cabeca.rotation.y += ((andando ? 0 : vira) - this.cabeca.rotation.y) * q * 0.6; this.cabeca.rotation.z = Math.sin(t * 3) * 0.1 * carinho;
    this.queixo.position.y = -f.cranio[1] * 0.34 - f.focinho[1] * 0.62 - (zurra ? (0.5 + Math.sin(t * 9) * 0.5) * f.focinho[1] * 0.75 : pasta || b > 0.3 ? Math.max(0, Math.sin(t * 8)) * f.focinho[1] * 0.2 : 0); this.queixo.position.x = b > 0.3 ? Math.sin(t * 8 + 1) * 0.01 : 0;
    this.orelhas.forEach((o, i) => { const s = i ? 1 : -1, tique = Math.max(0, Math.sin(t * 0.83 + i * 2.4) - 0.92) * 10; const z = burra ? -s * (0.26 + (this.tarefa === 'dormir' ? 0.8 : 0) + carinho * 0.4 + Math.sin(this.andou * 2 - 0.7) * 0.06 * v) : -s * (1.35 - (this.tarefa === 'alerta' ? 0.5 : 0) + Math.sin(this.andou * 2 - 0.7) * 0.12 * v); o.rotation.z += (z + Math.sin(t * 21) * 0.2 * tique - o.rotation.z) * Math.min(1, dt * 12); o.rotation.y = -s * 0.25; });
    this.rabo.rotation.z = burra ? Math.sin(t * 1.7) * 0.22 + Math.max(0, Math.sin(t * 0.6) - 0.8) * Math.sin(t * 11) * 2 : Math.sin(t * 15) * 0.28 * (0.4 + Math.max(0, Math.sin(t * 0.7)));
    const pisca = (t * 1.0) % 4.3 < 0.13 || carinho > 0.4 || this.tarefa === 'dormir'; for (const o of this.olhos) o.scale.y = pisca ? 0.12 : 1;
  }
}

export const FICHA_DA_BURRINHA: FichaDeQuatroPatas = { tipo: 'burrinha', etiqueta: 'burrinha', semente: 707, pelo: P.burrinhaPelo, claro: P.burrinhaClaro, escuro: P.burrinhaCrina, corpo: [0.27, 0.27, 0.46], perna: 0.46, grossura: 0.056, pescoco: 0.36, cranio: [0.165, 0.17, 0.2], focinho: [0.115, 0.1, 0.12], escala: 1.12, velocidade: 0.62 };
const cabra = (etiqueta: string, semente: number, pelo: number, claro: number, mancha: number | undefined, escala: number): FichaDeQuatroPatas => ({ tipo: 'cabrita', etiqueta, semente, pelo, claro, escuro: P.cabritaPreta, corpo: [0.18, 0.185, 0.29], perna: 0.3, grossura: 0.037, pescoco: 0.25, cranio: [0.125, 0.125, 0.14], focinho: [0.082, 0.072, 0.085], escala, velocidade: 0.7, mancha });
export const FICHAS_DAS_CABRITAS: readonly FichaDeQuatroPatas[] = [cabra('cabrita-nata', 311, P.cabritaBranca, 0xffffff, P.cabritaCaramelo, 1.05), cabra('cabrita-canela', 422, P.cabritaCaramelo, P.cabritaBranca, undefined, 0.98), cabra('cabrita-carvao', 533, P.cabritaBranca, 0xffffff, P.cabritaPreta, 0.72)];
/** o POTRINHO do pasto da estrada: caramelo-claro, de crina creme e uma estrela na testa */
export const FICHA_DO_POTRINHO: FichaDeQuatroPatas = { tipo: 'potro', etiqueta: 'potrinho', semente: 818, pelo: P.potroPelo, claro: P.potroClaro, escuro: P.potroCrina, corpo: [0.22, 0.24, 0.42], perna: 0.56, grossura: 0.052, pescoco: 0.42, cranio: [0.15, 0.16, 0.2], focinho: [0.105, 0.095, 0.12], escala: 1.2, velocidade: 0.9 };
