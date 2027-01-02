import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { caixa, haste, rolo } from '../aeroporto/kit';
import { mala } from '../aeroporto/malas';
import { hex, macia, por, texturaDePlaca, torneado, tubo } from '../moveisDaBoutique';
import { fundir, juntarPorCor } from '../fundir';
import { novaTextura } from '../texturasDeChao';
import { tramaDeTecido, veioDeMadeira } from '../texturasDeCasa';

/**
 * ============================================== O TÁXI DA CIDADEZINHA
 *
 * A perua antiga do Caramelo, a única da praça (`docs/CHALES.md`): amarela de teto creme, os painéis de MADEIRA atrás, a
 * faixa de xadrez, o luminoso torto, o bagageiro com as malas amarradas e a lama da estrada subindo pelas portas.
 *
 * A lataria é uma PELE DE FATIAS (o molde do 2CV e do Bebito): a planta é uma superelipse, o perfil de lado tem o capô
 * redondo, a cintura na cabine e a traseira de perua. A cabine é OCA de verdade: a mesma fatia mergulha para dentro, vira o
 * forro das portas e o piso. As janelas vão ABERTAS (é estrada de terra, mas venta), então se vê quem vai sentado.
 *
 * O contrato dos carros da estrada: base em `y = 0`, a frente no `+Z`, o motorista à esquerda (`+X`), `update(dt, metros)`.
 */
export const TAXI = {
  meio: 2.16, meiaLargura: 0.93, chao: 0.33, cintura: 0.72, borda: 1.03, teto: 2.0,
  roda: 0.345, eixoFrente: 1.36, eixoTras: -1.24, bitola: 0.8,
  cabine: { tras: -1.78, frente: 0.86 }, piso: 0.4, assento: 0.66,
  motorista: { x: 0.42, z: 0.24 }, tras: { x: 0.44, z: -0.74 }, volante: { y: 1.06, z: 0.62 },
} as const;
const T = TAXI, ARCO = 0.42;
const preso = (x: number): number => Math.max(0, Math.min(1, x));
const suave = (x: number): number => { const k = preso(x); return k * k * (3 - 2 * k); };
const se = (t: number, n: number): number => Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(t)), n)), 1 / n);

// ================================================================ a pele
const meiaLargura = (z: number): number => T.meiaLargura * (z > 0 ? 1 - 0.13 * suave((z - 0.7) / 1.4) : 1) * se(z / T.meio, z > 0 ? 3.3 : 5.4);
function altoDaTampa(z: number): number {
  const f = T.cabine.frente; if (z > f) return T.borda + 0.05 * Math.sin(preso((z - f) / 0.7) * Math.PI) - 0.3 * Math.pow((z - f) / (T.meio - f), 3.2);
  return z < T.cabine.tras ? T.borda - 0.16 * Math.pow((T.cabine.tras - z) / (T.meio + T.cabine.tras), 1.6) : T.borda;
}
const soleiraLisa = (z: number): number => T.chao + 0.14 * Math.pow(Math.abs(z) / T.meio, 7);
function soleira(z: number): number {
  let y = soleiraLisa(z); for (const e of [T.eixoFrente, T.eixoTras]) { const d = Math.abs(z - e); if (d < ARCO) y = Math.max(y, T.roda + Math.sqrt(ARCO * ARCO - d * d)); }
  return Math.min(y, T.cintura + 0.03);
}
const cinturaEm = (z: number): number => Math.max(soleira(z) + 0.01, Math.min(T.cintura, soleiraLisa(z) + (altoDaTampa(z) - soleiraLisa(z)) * 0.55));
const OMBRO = 0.9;
/** o `x` da lataria na altura `y`: recolhe embaixo, vira o ombro em cima */
export function xDaPele(z: number, y: number): number {
  const w = meiaLargura(z), top = altoDaTampa(z), cin = Math.min(T.cintura, soleiraLisa(z) + (top - soleiraLisa(z)) * 0.55);
  if (y <= cin) { const t = preso((cin - y) / Math.max(1e-4, cin - soleiraLisa(z))); return w * (1 - 0.07 * t * t); }
  const s = Math.pow(preso((y - cin) / Math.max(1e-4, top - cin)), 1.35); return w * (OMBRO + (1 - OMBRO) * Math.sqrt(Math.max(0, 1 - s * s)));
}
const yDaTampa = (z: number, x: number): number => altoDaTampa(z) + 0.07 * (1 - Math.pow(Math.min(1, Math.abs(x) / Math.max(1e-4, meiaLargura(z) * OMBRO)), 2)) * suave((z - T.cabine.frente) / 0.25);
const naCabine = (z: number): boolean => z > T.cabine.tras && z < T.cabine.frente;
const ESTACOES = ((): number[] => {
  const N = 78, zs: number[] = []; for (let i = 0; i <= N; i++) zs.push(T.meio * 0.9994 * Math.sin((i / N - 0.5) * Math.PI));
  for (const e of [T.cabine.tras, T.cabine.frente]) zs.push(e - 0.002, e + 0.002); return zs.sort((a, b) => a - b);
})();
const ruido = (z: number, y: number): number => Math.sin(z * 9.1 + y * 5) * 0.5 + Math.sin(z * 23.7 - y * 11) * 0.3 + Math.sin(z * 4.3 + 1.7) * 0.4;

/** um quadro solto, posto na peça */
const grupo = (pai: THREE.Object3D, x: number, y: number, z: number): THREE.Group => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; };

/** a pele inteira: por fora (amarela, com a lama embaixo) e por dentro (o forro, o piso) */
function geoDaPele(): { fora: THREE.BufferGeometry; dentro: THREE.BufferGeometry } {
  const FORA = 10, DENTRO = 5, fora: number[][] = [], dentro: number[][] = [], cor: number[] = [], cd: number[] = [];
  const am = new THREE.Color(P.taxiAmarelo), barro = new THREE.Color(P.taxiBarro), c = new THREE.Color();
  for (const z of ESTACOES) {
    const sol = soleira(z), cin = cinturaEm(z), top = altoDaTampa(z), xs = xDaPele(z, top), nos: number[][] = [];
    for (let k = 0; k < 4; k++) { const y = sol + (cin - sol) * (k / 3); nos.push([xDaPele(z, y), y]); }
    for (let k = 1; k <= 4; k++) { const y = cin + (top - cin) * Math.pow(Math.sin((k / 4) * Math.PI / 2), 0.85); nos.push([xDaPele(z, y), y]); }
    const xh = Math.max(0, xs - 0.075); nos.push([(xs + xh) / 2, yDaTampa(z, (xs + xh) / 2) + 0.006]); nos.push([xh, yDaTampa(z, xh)]);
    fora.push(nos.flat()); for (const [, y] of nos) { const lama = suave((0.62 + ruido(z, y) * 0.09 - y) / 0.12); c.copy(am).lerp(barro, lama * 0.92); cor.push(c.r, c.g, c.b); }
    const d: number[][] = [];
    if (naCabine(z)) { const naRoda = [T.eixoFrente, T.eixoTras].some((e) => Math.abs(z - e) < ARCO + 0.05) ? 0.2 : 0; d.push([xh, yDaTampa(z, xh)], [xh - 0.012, top - 0.06], [xh - 0.03 - naRoda * 0.2, 0.86], [xh - 0.05 - naRoda, T.piso], [0, T.piso]); }
    else for (let k = 0; k < DENTRO; k++) { const x = xh * (1 - k / (DENTRO - 1)); d.push([x, yDaTampa(z, x)]); }
    dentro.push(d.flat());
  }
  const montar = (linhas: number[][], n: number, cores: number[] | null): THREE.BufferGeometry => {
    const pos: number[] = [], id: number[] = [], col: number[] = [];
    for (const s of [1, -1]) { const base = pos.length / 3; ESTACOES.forEach((z, i) => { for (let k = 0; k < n; k++) { pos.push(s * linhas[i][k * 2], linhas[i][k * 2 + 1], z); if (cores) col.push(...cores.slice((i * n + k) * 3, (i * n + k) * 3 + 3)); } }); for (let i = 0; i < ESTACOES.length - 1; i++) for (let k = 0; k < n - 1; k++) { const a = base + i * n + k, b = a + 1, q = a + n, e = q + 1; if (s > 0) id.push(a, b, q, b, e, q); else id.push(a, q, b, b, q, e); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); if (cores) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
  };
  ESTACOES.forEach((z, i) => { for (let k = 0; k < DENTRO; k++) { c.setHex(naCabine(z) ? (k > 2 ? 0x8a5f43 : k > 0 ? P.taxiMadeiraClara : P.taxiCouro) : P.taxiAmarelo); void i; cd.push(c.r, c.g, c.b); } });
  return { fora: montar(fora, FORA, cor), dentro: montar(dentro, DENTRO, cd) };
}
/** uma FAIXA assentada na lateral (a pele, um fio para fora), com o UV em metros */
export function faixaNaPele(z0: number, z1: number, y0: number, y1: number, lado: number, fora: number, nz = 24, ny = 3): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], id: number[] = [];
  for (let i = 0; i <= nz; i++) for (let k = 0; k <= ny; k++) { const z = z0 + (z1 - z0) * (i / nz), y = Math.max(soleira(z), y0 + (y1 - y0) * (k / ny)); pos.push(lado * (xDaPele(z, y) + fora), y, z); uv.push(-lado * z, y); if (i < nz && k < ny) { const a = i * (ny + 1) + k, b = a + 1, c = a + ny + 1, d = c + 1; if (lado > 0) id.push(a, b, c, b, d, c); else id.push(a, c, b, b, c, d); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** o PARA-LAMA gordo dando a volta na roda, por fora da lata */
function geoDoParalama(eixo: number, lado: number): THREE.BufferGeometry {
  const pos: number[] = [], id: number[] = [], NA = 28, NB = 10, R = ARCO - 0.005, frente = eixo > 0, a0 = frente ? -0.12 : -0.02, a1 = Math.PI + (frente ? 0.24 : 0.12), cor: number[] = [], am = new THREE.Color(P.taxiAmarelo), barro = new THREE.Color(P.taxiBarro), c = new THREE.Color();
  for (let i = 0; i <= NA; i++) {
    const a = a0 + (a1 - a0) * (i / NA), dz = Math.cos(a), dy = Math.sin(a), h = 0.15 * Math.min(1, 0.3 + 0.7 * Math.min(i, NA - i) / 5), z0 = eixo + dz * R, y0 = T.roda + dy * R, xi = xDaPele(Math.max(-2.1, Math.min(2.1, z0)), Math.max(0.36, Math.min(0.85, y0))) - 0.04;
    for (let k = 0; k <= NB; k++) { const b = (k / NB) * Math.PI, r = R + h * Math.sin(b), y = T.roda + dy * r, x = xi + (T.meiaLargura + 0.075 - xi) * (1 - Math.cos(b)) / 2; pos.push(lado * x, y, eixo + dz * r); c.copy(am).lerp(barro, suave((0.55 + ruido(eixo + dz * r, y) * 0.07 - y) / 0.12) * 0.92); cor.push(c.r, c.g, c.b); }
  }
  for (let i = 0; i < NA; i++) for (let k = 0; k < NB; k++) { const a = i * (NB + 1) + k, b = a + 1, q = a + NB + 1, d = q + 1; if (lado > 0) id.push(a, q, b, b, q, d); else id.push(a, b, q, b, d, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(id); g.computeVertexNormals();
  const topo = Math.round(NA / 2) * (NB + 1) + 5; if (g.attributes.normal.getY(topo) < 0) { const v: number[] = []; for (let i = 0; i < id.length; i += 3) v.push(id[i], id[i + 2], id[i + 1]); g.setIndex(v); g.computeVertexNormals(); }
  return g;
}

const xadrez = (): THREE.CanvasTexture => novaTextura('taxi-xadrez', 0.13, (c, s) => { c.fillStyle = hex(P.taxiCreme); c.fillRect(0, 0, s, s); c.fillStyle = hex(P.taxiPreto); c.fillRect(0, 0, s / 2, s / 2); c.fillRect(s / 2, s / 2, s / 2, s / 2); }, 64);
const letreiro = (): THREE.CanvasTexture => texturaDePlaca('taxi-da-cidadezinha', 384, 128, (c, w, h) => { c.fillStyle = hex(P.taxiLuz); c.fillRect(0, 0, w, h); c.fillStyle = hex(P.taxiPreto); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 98px Fredoka, Nunito, sans-serif'; c.fillText('TÁXI', w / 2, h * 0.56); });
const placa = (): THREE.CanvasTexture => texturaDePlaca('taxi-placa', 320, 96, (c, w, h) => { c.fillStyle = hex(P.taxiCreme); c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = hex(P.taxiPreto); c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 58px Nunito, sans-serif'; c.fillText('AU-0001', w / 2, h * 0.55); });

export class Taxi {
  readonly group = new THREE.Group();
  /** a carroceria: balança nas molas (o que vai dentro é filho dela) */
  readonly lata = new THREE.Group();
  /** as âncoras de sentar, na altura do assento, olhando para a frente */
  readonly assentos = { motorista: new THREE.Object3D(), tras: [new THREE.Object3D(), new THREE.Object3D()] as [THREE.Object3D, THREE.Object3D] };
  private readonly rodas: THREE.Group[] = [];
  private readonly direcao: THREE.Group[] = [];
  readonly volante = new THREE.Group();
  /** onde as patas pegam no volante */
  readonly punhos = [new THREE.Object3D(), new THREE.Object3D()] as const;
  readonly malas = new THREE.Group();
  readonly luminoso = new THREE.Group();
  private readonly penduricalho = new THREE.Group();
  private t = 0; private mola = 0; private vel = 0; private vira = 0;
  /** a estrada de terra: quanto a lata sacode (0 a 1) */
  sacode = 0;
  /** o volante e as rodas da frente (−1 a 1) */
  curva = 0;

  constructor() {
    this.group.name = 'taxi'; this.lata.name = 'lata'; this.group.add(this.lata);
    this.montarLata(); this.montarCabine(); this.montarEstufa(); this.montarFrente(); this.montarRodas(); this.montarBagageiro();
    const partes: THREE.Group[] = []; this.group.traverse((o) => { if ((o as THREE.Group).isGroup && (o === this.group || o.name)) partes.push(o as THREE.Group); }); for (const p of partes) juntarPorCor(p);
    fundir(this.group); this.group.userData.peca = 'taxi-da-cidadezinha';
  }

  private montarLata(): void {
    const l = this.lata, pintada = toon(0xffffff, { corPorVertice: true, doubleSide: true }), madeira = toon(P.taxiMadeiraClara, { mapa: veioDeMadeira() }), quadro = toon(P.taxiMadeira, { mapa: veioDeMadeira() }), { fora, dentro } = geoDaPele();
    por(l, fora, pintada); por(l, dentro, pintada); por(l, macia(1.5, 0.1, 3.7, 0.03), P.taxiPreto, 0, 0.36, 0);
    for (const s of [1, -1]) {
      for (const e of [T.eixoFrente, T.eixoTras]) por(l, geoDoParalama(e, s), pintada);
      // a faixa de xadrez, os frisos cromados em cima e embaixo dela
      por(l, faixaNaPele(-0.72, 1.62, 0.8, 0.93, s, 0.006, 40, 2), toon(0xffffff, { mapa: xadrez() }));
      for (const y of [0.785, 0.935]) por(l, faixaNaPele(-0.72, 1.62, y, y + 0.014, s, 0.011, 40, 1), P.taxiCromo);
      // a MADEIRA de trás: os painéis claros e o quadro escuro por cima
      por(l, faixaNaPele(-1.99, -0.76, 0.56, 0.96, s, 0.007, 20, 4), madeira);
      for (const [y0, y1] of [[0.95, 0.985], [0.735, 0.765], [0.54, 0.575]] as const) por(l, faixaNaPele(-2.0, -0.74, y0, y1, s, 0.02, 20, 1), quadro);
      for (const z of [-2.0, -1.62, -1.2, -0.78]) por(l, faixaNaPele(z, z + 0.036, 0.55, 0.98, s, 0.021, 1, 6), quadro);
      // os riscos das portas, a maçaneta e o estribo
      for (const z of [0.84, -0.06, -0.735]) por(l, faixaNaPele(z, z + 0.012, 0.4, 1.0, s, 0.004, 1, 8), 0x9c6d1f);
      for (const z of [0.04, -0.64]) { const h = por(l, new THREE.CapsuleGeometry(0.014, 0.1, 4, 8).rotateX(Math.PI / 2), P.taxiCromo, s * (xDaPele(z, 0.745) + 0.024), 0.745, z); h.scale.x = 0.8; }
      por(l, macia(0.2, 0.045, 1.52, 0.02), P.taxiPreto, s * 0.9, 0.345, 0.06); for (let i = 0; i < 5; i++) por(l, new THREE.BoxGeometry(0.15, 0.01, 0.05), P.taxiCromo, s * 0.92, 0.369, -0.54 + i * 0.3);
    }
    // a tampa de trás de madeira, as lanterninhas, o para-choque, o estepe com a capa e a placa
    const zt = -2.13; por(l, macia(1.36, 0.36, 0.05, 0.02), madeira, 0, 0.74, zt); for (const y of [0.92, 0.56]) por(l, macia(1.44, 0.05, 0.075, 0.015), quadro, 0, y, zt - 0.004); for (const x of [-0.69, 0.69]) por(l, macia(0.055, 0.41, 0.08, 0.015), quadro, x, 0.74, zt - 0.006);
    for (const s of [-1, 1]) { por(l, new THREE.SphereGeometry(0.052, 14, 10), P.fabricRed, s * 0.84, 0.76, -2.05); por(l, new THREE.TorusGeometry(0.052, 0.013, 8, 18), P.taxiCromo, s * 0.84, 0.76, -2.07); }
    { const e = grupo(l, 0.3, 0.74, zt - 0.12); por(e, new THREE.CylinderGeometry(0.265, 0.265, 0.15, 30).rotateX(Math.PI / 2), P.taxiCreme); por(e, new THREE.TorusGeometry(0.255, 0.032, 8, 32), P.taxiCreme, 0, 0, -0.066); por(e, new THREE.CircleGeometry(0.17, 26).rotateY(Math.PI), toon(0xffffff, { mapa: this.capaDoEstepe() }), 0, 0, -0.078); }
    por(l, macia(0.36, 0.115, 0.014, 0.01), P.taxiPreto, -0.38, 0.66, zt - 0.034); por(l, new THREE.PlaneGeometry(0.34, 0.1).rotateY(Math.PI), toon(0xffffff, { mapa: placa() }), -0.38, 0.66, zt - 0.043);
    por(l, tubo([[-0.96, 0.46, -1.98], [-0.84, 0.46, -2.2], [0, 0.46, -2.26], [0.84, 0.46, -2.2], [0.96, 0.46, -1.98]], 0.036, 30, 9), P.taxiCromo); rolo(l, P.taxiPreto, 0.026, 0.3, 'z', 0.5, 0.34, -2.02, 10);
  }
  private capaDoEstepe(): THREE.CanvasTexture {
    return texturaDePlaca('taxi-estepe', 192, 192, (c, w) => { c.fillStyle = hex(P.taxiCreme); c.fillRect(0, 0, w, w); c.fillStyle = hex(P.taxiCouro); c.beginPath(); c.ellipse(w / 2, w * 0.6, 34, 28, 0, 0, 7); c.fill(); for (const [x, y, r] of [[0.27, 0.42, 0.3], [0.42, 0.26, 0], [0.58, 0.26, 0], [0.73, 0.42, -0.3]] as const) { c.beginPath(); c.ellipse(x * w, y * w, 13, 18, r, 0, 7); c.fill(); } });
  }

  private montarCabine(): void {
    const l = this.lata, couro = toon(P.taxiCouro, { mapa: tramaDeTecido() }), madeira = toon(P.taxiMadeira, { mapa: veioDeMadeira() }), pano = toon(P.taxiCreme, { mapa: tramaDeTecido() });
    const banco = (z: number, L: number, xs: number): void => {
      por(l, caixa(L, 0.2, 0.52, 0.075, 3), couro, xs, T.assento - 0.09, z + 0.02); const e = grupo(l, xs, T.assento - 0.02, z - 0.235); e.rotation.x = -0.14; por(e, caixa(L, 0.62, 0.15, 0.07, 3), couro, 0, 0.3, 0);
      const n = Math.max(2, Math.round(L / 0.24)); for (let i = 1; i < n; i++) { const x = -L / 2 + (L * i) / n; por(e, new THREE.CapsuleGeometry(0.0075, 0.44, 3, 6), 0x7d3a2b, x, 0.3, 0.074); por(l, new THREE.CapsuleGeometry(0.0075, 0.34, 3, 6).rotateX(Math.PI / 2), 0x7d3a2b, xs + x, T.assento + 0.009, z + 0.03); }
      por(l, macia(L - 0.12, 0.2, 0.4, 0.03), P.taxiPreto, xs, 0.47, z); // o caixão do banco
    };
    banco(T.motorista.z, 1.42, 0); banco(T.tras.z, 1.42, 0);
    // a manta de crochê no encosto de trás (quadradinhos) e a almofadinha
    const cores = [P.casinhaRosa, P.casinhaAzul, P.casinhaAmarela, P.casinhaVerde]; for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) por(l, new THREE.BoxGeometry(0.105, 0.105, 0.012), cores[(i + k * 3) % 4], -0.28 + i * 0.112, T.assento + 0.42 + k * 0.112, T.tras.z - 0.196 - k * 0.016).rotation.x = -0.14; por(l, macia(0.68, 0.012, 0.19, 0.005), pano, 0, T.assento + 0.61, T.tras.z - 0.31);
    // o porta-malas: a caixa de laranja, o pneu velho e o guarda-chuva
    { const g = grupo(l, -0.34, T.piso, -1.42); g.rotation.y = 0.1; for (const s of [-1, 1]) for (const y of [0.05, 0.15, 0.25]) { por(g, new THREE.BoxGeometry(0.52, 0.075, 0.018), madeira, 0, y, s * 0.17); por(g, new THREE.BoxGeometry(0.018, 0.075, 0.34), madeira, s * 0.26, y, 0); } for (let i = 0; i < 9; i++) por(g, new THREE.SphereGeometry(0.075, 14, 10), i % 4 ? 0xf49b32 : 0xf7ae45, -0.17 + (i % 3) * 0.17, 0.24 + (i % 2) * 0.03, -0.1 + Math.floor(i / 3) * 0.1); }
    { const g = grupo(l, 0.46, 0.7, -1.5); g.rotation.set(0.5, 0, 0.35); haste(g, P.taxiCouro, 0.012, 0.75, 0, -0.35, 0, 8); por(g, torneado([[0, -0.3], [0.03, -0.26], [0.055, 0.1], [0.02, 0.32], [0, 0.34]], 10), P.casinhaAzul); por(g, new THREE.TorusGeometry(0.04, 0.011, 7, 14, Math.PI), P.taxiCouro, 0.04, 0.4, 0); }
    // o painel de madeira, os relógios, o rádio, e o taxímetro
    por(l, caixa(1.52, 0.3, 0.2, 0.07, 3), madeira, 0, 0.93, 0.8); por(l, macia(1.56, 0.05, 0.27, 0.022), P.taxiCouro, 0, 1.075, 0.79);
    for (const [x, r] of [[0.33, 0.06], [0.5, 0.06], [0.0, 0.0]] as const) if (r) { rolo(l, P.taxiCromo, r + 0.01, 0.02, 'z', x, 0.965, 0.695, 22); rolo(l, P.taxiCreme, r, 0.026, 'z', x, 0.965, 0.694, 22); por(l, new THREE.BoxGeometry(0.007, r * 1.3, 0.008), P.fabricRed, x + 0.012, 0.98, 0.679).rotation.z = -0.6; }
    por(l, caixa(0.3, 0.11, 0.03, 0.012, 1), P.taxiPreto, -0.02, 0.95, 0.694); for (let i = 0; i < 5; i++) por(l, new THREE.BoxGeometry(0.2, 0.007, 0.006), P.taxiCromo, -0.02, 0.915 + i * 0.017, 0.677); for (const s of [-1, 1]) rolo(l, P.taxiCreme, 0.017, 0.02, 'z', -0.02 + s * 0.122, 0.95, 0.675, 12);
    { const g = grupo(l, 0.07, 1.1, 0.76); por(g, caixa(0.17, 0.13, 0.1, 0.02, 2), P.fabricRed, 0, 0.065, 0); por(g, new THREE.PlaneGeometry(0.13, 0.055).rotateY(Math.PI), toon(0xffffff, { mapa: this.taximetro() }), 0, 0.075, -0.0515); por(g, macia(0.05, 0.08, 0.012, 0.005), P.taxiCromo, 0.1, 0.16, 0); }
    // o volante grande de aro fino, com a buzina, e a coluna
    const v = this.volante; v.name = 'volante'; v.position.set(T.motorista.x, T.volante.y, T.volante.z); v.rotation.x = 0.5; l.add(v); por(v, new THREE.TorusGeometry(0.19, 0.016, 8, 34), P.taxiCreme); for (const a of [0.2, Math.PI - 0.2, -Math.PI / 2]) { const r = por(v, macia(0.17, 0.02, 0.012, 0.005), P.taxiCromo, Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.004); r.rotation.z = a; } por(v, new THREE.CylinderGeometry(0.042, 0.048, 0.03, 18).rotateX(Math.PI / 2), P.taxiCouro);
    this.punhos.forEach((p, i) => { p.position.set(i ? 0.175 : -0.175, 0.055, -0.03); v.add(p); }); { const c = rolo(l, P.taxiPreto, 0.022, 0.3, 'z', T.motorista.x, T.volante.y - 0.075, T.volante.z + 0.14, 10); c.rotation.x = 0.5; }
    // o retrovisor com o penduricalho de osso
    por(l, caixa(0.26, 0.075, 0.03, 0.02, 2), P.taxiCromo, 0, 1.8, 0.5); const q = this.penduricalho; q.name = 'penduricalho'; q.position.set(0, 1.76, 0.5); l.add(q); haste(q, P.taxiCouro, 0.004, 0.05, 0, -0.05, 0, 5); por(q, new THREE.CapsuleGeometry(0.014, 0.06, 4, 8).rotateZ(Math.PI / 2), P.taxiCreme, 0, -0.07, 0); for (const s of [-1, 1]) for (const k of [-1, 1]) por(q, new THREE.SphereGeometry(0.019, 10, 8), P.taxiCreme, s * 0.038, -0.07 + k * 0.014, 0);
    this.assentos.motorista.position.set(T.motorista.x, T.assento, T.motorista.z); this.assentos.tras.forEach((a, i) => a.position.set(i ? T.tras.x : -T.tras.x, T.assento, T.tras.z)); l.add(this.assentos.motorista, ...this.assentos.tras);
  }
  private taximetro(): THREE.CanvasTexture { return texturaDePlaca('taxi-taximetro', 192, 80, (c, w, h) => { c.fillStyle = '#2c2a30'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffcf5a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 52px Nunito, sans-serif'; c.fillText('1 AU', w / 2, h * 0.55); }); }

  /** as colunas, os vidros da frente e de trás e o teto creme */
  private montarEstufa(): void {
    const l = this.lata, topo = T.teto - 0.1, borda = T.borda - 0.02, x = (z: number): number => xDaPele(z, T.borda) - 0.04, X2 = 0.7;
    const col = (z0: number, z1: number, r: number, cor: number): void => { for (const s of [-1, 1]) por(l, tubo([[s * x(z0), borda, z0], [s * (x(z0) * 0.55 + X2 * 0.45 + 0.03), (borda + topo) / 2, (z0 + z1) / 2 + (z0 > 0.5 ? 0.02 : 0)], [s * X2, topo + 0.03, z1]], r, 12, 8), cor); };
    col(T.cabine.frente - 0.02, 0.46, 0.036, P.taxiAmarelo); col(-0.08, -0.1, 0.03, P.taxiAmarelo); col(-1.02, -1.0, 0.034, P.taxiMadeira); col(-1.76, -1.62, 0.038, P.taxiMadeira);
    const vidro = (z0: number, z1: number, k: number): void => { const g = new THREE.PlaneGeometry(1, 1, 12, 4), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5; p.setXYZ(i, u * (x(z0) + (X2 - x(z0)) * v), borda + (topo + 0.02 - borda) * v, z0 + (z1 - z0) * v + k * (1 - u * u) * 0.06); } g.computeVertexNormals(); const m = por(l, g, toon(P.taxiVidro, { opacity: 0.16, doubleSide: true })); m.name = `vidro-${k}`; m.userData.semSombra = true; m.renderOrder = 3; };
    vidro(T.cabine.frente - 0.02, 0.46, 1); vidro(-1.76, -1.62, -1);
    const pf = (a: number, b: number, k: number): void => { por(l, tubo([[-a, borda, b], [0, borda, b + k * 0.06], [a, borda, b]], 0.022, 16, 7), P.taxiCromo); }; pf(x(0.84), 0.84, 1); pf(x(-1.76), -1.76, -1);
    // o limpador, de um lado só
    por(l, tubo([[0.62, borda + 0.015, 0.93], [0.36, borda + 0.045, 0.915], [0.02, borda + 0.04, 0.915]], 0.007, 10, 5), P.taxiPreto);
    // o teto: uma almofada abaulada com a calha, e o forro por dentro
    const g = new THREE.BoxGeometry(1.62, 0.16, 2.36, 20, 3, 28), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.81, w = p.getZ(i) / 1.18, n = Math.pow(Math.pow(Math.abs(u), 5) + Math.pow(Math.abs(w), 6), 1 / 5), m = Math.max(Math.abs(u), Math.abs(w)), r = n > 1e-4 ? m / n : 1, uu = u * r, ww = w * r, y = p.getY(i); p.setXYZ(i, uu * 0.81 * (y > 0 ? 0.965 : 1), y > -0.079 ? y + 0.075 * (1 - uu * uu) * (1 - ww * ww * 0.7) - 0.045 * (y > 0.05 ? m ** 8 : 0) : y + 0.05, ww * 1.18 * (y > 0 ? 0.985 : 1) - 0.0); } g.computeVertexNormals(); por(l, g, P.taxiCreme, 0, T.teto - 0.05, -0.59);
    const calha = Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.36 * 0.815, T.teto - 0.09, -0.59 + Math.sign(s) * Math.abs(s) ** 0.32 * 1.185] as const; }); por(l, tubo(calha, 0.017, 96, 6), P.taxiCromo);
  }

  private montarFrente(): void {
    const l = this.lata, z = 2.165;
    // a grade sorridente: a moldura e as barras deitadas que curvam com o nariz
    for (let i = 0; i < 5; i++) { const y = 0.55 + i * 0.062, L = 0.345 - Math.abs(i - 2.4) * 0.01; por(l, tubo([[-L, y + 0.008, z + 0.0], [-L * 0.55, y, z + 0.022], [0, y - 0.006, z + 0.05], [L * 0.55, y, z + 0.022], [L, y + 0.008, z + 0.0]], 0.0155, 22, 7), P.taxiCromo); } por(l, caixa(0.74, 0.32, 0.05, 0.05, 2), P.taxiPreto, 0, 0.68, z - 0.03);
    por(l, tubo([[-0.385, 0.53, z - 0.01], [-0.395, 0.74, z + 0.0], [-0.3, 0.865, z + 0.005], [0, 0.895, z + 0.015], [0.3, 0.865, z + 0.005], [0.395, 0.74, z + 0.0], [0.385, 0.53, z - 0.01]], 0.024, 30, 8), P.taxiCromo);
    // os faróis redondos nos para-lamas, com o cílio de cromo
    for (const s of [-1, 1]) {
      const f = grupo(l, s * 0.755, 0.8, 1.86); f.rotation.y = s * 0.1; por(f, new THREE.SphereGeometry(0.15, 22, 14).scale(1, 1, 1.35), P.taxiAmarelo, 0, 0, -0.1); por(f, new THREE.TorusGeometry(0.128, 0.022, 9, 28), P.taxiCromo, 0, 0, 0.065);
      const v = por(f, new THREE.SphereGeometry(0.12, 22, 12).scale(1, 1, 0.45), toon(P.taxiLuz, { glow: 0.25 }), 0, 0, 0.065); v.name = `farol-${s}`; por(f, new THREE.TorusGeometry(0.146, 0.012, 6, 16, Math.PI * 0.7).rotateZ(Math.PI * 0.15), P.taxiCromo, 0, 0.012, 0.055);
      por(l, new THREE.SphereGeometry(0.042, 12, 9).scale(1, 0.8, 0.6), P.birutaListra, s * 0.76, 0.56, 1.955);
      // o retrovisor redondo de haste
      por(l, tubo([[s * 0.83, 1.0, 0.78], [s * 0.95, 1.08, 0.8], [s * 1.0, 1.15, 0.79]], 0.0085, 8, 6), P.taxiCromo); por(l, new THREE.SphereGeometry(0.062, 16, 10).scale(1, 1, 0.42), P.taxiCromo, s * 1.0, 1.18, 0.79);
    }
    // o para-choque com as duas garras, a placa e o osso de cromo no bico do capô
    por(l, tubo([[-0.98, 0.45, 1.86], [-0.84, 0.45, 2.14], [0, 0.45, 2.27], [0.84, 0.45, 2.14], [0.98, 0.45, 1.86]], 0.04, 30, 9), P.taxiCromo); for (const s of [-1, 1]) por(l, new THREE.CapsuleGeometry(0.036, 0.12, 5, 10), P.taxiCromo, s * 0.3, 0.47, 2.25);
    por(l, new THREE.PlaneGeometry(0.34, 0.1), toon(0xffffff, { mapa: placa() }), 0, 0.455, 2.313);
    { const o = grupo(l, 0, yDaTampa(1.86, 0) + 0.045, 1.86); o.rotation.x = 0.25; por(o, new THREE.CapsuleGeometry(0.014, 0.1, 5, 9).rotateX(Math.PI / 2), P.taxiCromo); for (const s of [-1, 1]) for (const k of [-1, 1]) por(o, new THREE.SphereGeometry(0.02, 10, 8), P.taxiCromo, k * 0.015, 0, s * 0.055); haste(o, P.taxiCromo, 0.012, 0.05, 0, -0.05, 0, 8); }
    // o vinco do capô
    por(l, tubo(Array.from({ length: 9 }, (_, i) => { const q = 0.92 + (i / 8) * 1.1; return [0, yDaTampa(q, 0) + 0.004, q] as const; }), 0.013, 20, 6), P.taxiCromo);
    // o luminoso, um tico torto, e a antena com o lacinho
    const t = this.luminoso; t.name = 'luminoso'; t.position.set(0, T.teto + 0.095, 0.24); t.rotation.set(0, 0.06, -0.05); l.add(t); por(t, caixa(0.5, 0.05, 0.17, 0.02, 1), P.taxiPreto, 0, 0.0, 0); por(t, caixa(0.6, 0.19, 0.19, 0.06, 3), toon(P.taxiLuz, { glow: 0.3 }), 0, 0.11, 0); for (const k of [0, 1]) por(t, new THREE.PlaneGeometry(0.48, 0.16).rotateY(k * Math.PI), toon(0xffffff, { mapa: letreiro() }), 0, 0.11, k ? -0.0975 : 0.0975);
    haste(l, P.taxiCromo, 0.006, 0.75, -0.72, 1.02, 0.95, 5); por(l, new THREE.SphereGeometry(0.02, 8, 6), P.fabricRed, -0.72, 1.78, 0.95);
  }

  private montarRodas(): void {
    for (const e of [T.eixoFrente, T.eixoTras]) for (const s of [-1, 1]) {
      const d = new THREE.Group(); d.name = `direcao-${e}-${s}`; d.position.set(s * T.bitola, T.roda, e); this.group.add(d); if (e > 0) this.direcao.push(d);
      const r = new THREE.Group(); r.name = `roda-${e}-${s}`; d.add(r); this.rodas.push(r); const g = new THREE.Group(); g.rotation.y = s * Math.PI / 2; r.add(g);
      por(g, new THREE.TorusGeometry(T.roda - 0.085, 0.085, 11, 30), P.taxiPneu); por(g, new THREE.TorusGeometry(T.roda - 0.105, 0.045, 7, 30), P.taxiCreme, 0, 0, 0.047); rolo(g, P.taxiAmarelo, 0.2, 0.09, 'z', 0, 0, 0.02, 26); por(g, torneado([[0, 0.075], [0.05, 0.07], [0.115, 0.03], [0.13, 0]], 22).rotateX(Math.PI / 2), P.taxiCromo, 0, 0, 0.065);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; por(g, new THREE.SphereGeometry(0.018, 7, 6), P.taxiCouro, Math.cos(a) * 0.162, Math.sin(a) * 0.162, 0.066); }
      for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, c = por(g, new THREE.BoxGeometry(0.045, 0.02, 0.13), P.taxiPneu, Math.cos(a) * (T.roda - 0.006), Math.sin(a) * (T.roda - 0.006), 0); c.rotation.z = a + Math.PI / 2; }
      por(this.lata, new THREE.CylinderGeometry(ARCO - 0.02, ARCO - 0.02, 0.3, 22, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), toon(P.taxiPreto, { doubleSide: true }), s * 0.72, T.roda, e).rotation.x = 0; // a caixa de roda
    }
  }

  /** o bagageiro: a grade de madeira e cromo, as malas dos dois amarradas, a cesta e a prancha de passar */
  private montarBagageiro(): void {
    const l = this.lata, y = T.teto + 0.07, z = -0.86, m = this.malas; for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) por(l, macia(0.06, 0.022, 1.36, 0.008), toon(P.taxiMadeira, { mapa: veioDeMadeira() }), x, y + 0.02, z);
    for (const h of [0.05, 0.15]) por(l, tubo([[-0.6, y + h, z - 0.72], [-0.6, y + h, z + 0.6], [-0.5, y + h, z + 0.7], [0.5, y + h, z + 0.7], [0.6, y + h, z + 0.6], [0.6, y + h, z - 0.72], [0.5, y + h, z - 0.76], [-0.5, y + h, z - 0.76], [-0.6, y + h, z - 0.72]], 0.011, 70, 6), P.taxiCromo); for (const x of [-0.6, 0.6]) for (const k of [-0.6, 0, 0.55]) haste(l, P.taxiCromo, 0.012, 0.17, x, y - 0.03, z + k, 7);
    m.name = 'malas'; m.position.set(0, y + 0.032, z); l.add(m); const deitar = (o: THREE.Object3D, x: number, zz: number, g: number): void => { const q = new THREE.Group(); q.position.set(x, 0.15, zz); q.rotation.set(-Math.PI / 2, 0, g); q.add(o); o.position.y = -0.37; m.add(q); }; deitar(mala('ari'), -0.28, 0.12, 0.05); deitar(mala('renan'), 0.28, 0.08, -0.06);
    for (const zz of [-0.12, 0.32]) por(m, tubo([[-0.6, 0.02, zz], [-0.5, 0.29, zz + 0.01], [0, 0.325, zz], [0.5, 0.29, zz + 0.02], [0.6, 0.02, zz]], 0.0125, 26, 6), P.taxiCouro);
    // a cesta de pão com o pano xadrez, atrás
    const c = grupo(l, -0.1, y + 0.03, z - 0.52); por(c, torneado([[0.0, 0], [0.17, 0], [0.21, 0.17], [0.185, 0.17], [0.15, 0.03], [0, 0.03]], 20), 0xc99a5b); for (const h of [0.05, 0.1, 0.15]) por(c, new THREE.TorusGeometry(0.183 + h * 0.18, 0.012, 6, 22).rotateX(Math.PI / 2), 0xa97a40, 0, h, 0); for (const [x, zz, r] of [[-0.06, 0.02, 0.4], [0.05, -0.03, -0.5], [0.02, 0.07, 1.2]] as const) { const b = por(c, new THREE.CapsuleGeometry(0.045, 0.17, 5, 12).rotateZ(Math.PI / 2), 0xdd9b4f, x, 0.17, zz); b.rotation.y = r; }
  }

  comMalas(sim: boolean): void { this.malas.visible = sim; }
  /** anda `metros`: as rodas rolam, a lata sacode, o volante vira */
  update(dt: number, metros = 0): void {
    this.t += dt; const t = this.t, anda = Math.min(1, Math.abs(metros) / Math.max(dt, 1e-3) / 3); for (const r of this.rodas) r.rotation.x += metros / T.roda;
    this.vira += (this.curva - this.vira) * Math.min(1, dt * 4); for (const d of this.direcao) d.rotation.y = this.vira * 0.4; this.volante.rotation.set(0.5, 0, -this.vira * 1.1);
    const alvo = anda * this.sacode * (Math.sin(t * 11) * 0.6 + Math.sin(t * 17.3) * 0.4) * 0.028; for (let resta = dt; resta > 0; resta -= 1 / 120) { const h = Math.min(resta, 1 / 120); this.vel += (-220 * (this.mola - alvo) - 11 * this.vel) * h; this.mola += this.vel * h; }
    this.lata.position.y = this.mola + (anda > 0.02 ? 0 : Math.sin(t * 38) * 0.0012 * this.ligado); this.lata.rotation.z = anda * this.sacode * Math.sin(t * 6.1) * 0.014 - this.vira * 0.02 * anda; this.lata.rotation.x = anda * this.sacode * Math.sin(t * 7.7 + 1) * 0.008;
    this.penduricalho.rotation.z = Math.sin(t * 5.2) * (0.05 + anda * 0.22) - this.vira * 0.2 * anda; this.penduricalho.rotation.x = Math.sin(t * 4.1) * anda * 0.16; this.luminoso.rotation.z = -0.05 + Math.sin(t * 23) * 0.012 * anda * this.sacode;
  }
  /** o motor ligado treme a lata um fio */
  ligado = 0;
  /** um tranco nas molas (o buraco, a freada) */
  tranco(f = 1): void { this.vel -= 0.9 * f; }
}
