import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir, juntarCores } from '../fundir';
import { Lote, quina } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';

/**
 * O CARRINHO DE CHÁ do Seu Aquino, com o aquário do Nemésio em cima: é assim que o peixe sai da casa grande. Dois andares de
 * madeira com o parapeito de latão, a toalhinha de bico embaixo do aquário, o bule de escama, as xícaras e os biscoitos de
 * peixinho no andar de baixo, duas rodas grandes de raio atrás e duas pequenas na frente — uma delas torta, a que guincha.
 *
 * `y = 0` no chão. O `+Z` é para onde o peixe olha; o puxador fica do outro lado, e é por ele que o carrinho é levado: o
 * Nemésio vai de costas. `levarPara` é um reboque de verdade (o eixo segue o puxador, sem estalo).
 */
export const CARRINHO = { l: 1.16, p: 0.64, topo: 0.8, puxador: { y: 0.98, z: -0.62 } } as const;
const RODA_G = 0.17, RODA_P = 0.075;

export class CarrinhoDeCha {
  readonly group = new THREE.Group();
  /** onde o aquário pousa */
  readonly mesa = new THREE.Group();
  /** quanto já andou (a cena toca um "nhec" a cada tanto) */
  andou = 0;
  private readonly rodas: Array<{ eixo: THREE.Object3D; gira: THREE.Object3D; r: number; torta: boolean }> = [];
  private readonly treme = new THREE.Group();
  private velocidade = 0;

  constructor() {
    const g = this.group, c = new THREE.Group(), { l, p, topo } = CARRINHO, M = P.gabineteLambriClaro, O = P.ursaoOuro; g.userData.peca = 'carrinho-de-cha'; g.name = 'carrinho-de-cha';
    // os dois andares e os quatro balaústres
    for (const y of [topo - 0.02, 0.3]) { por(c, quina(l, 0.036, p, 0.014), M, 0, y, 0); por(c, quina(l - 0.1, 0.012, p - 0.1, 0.005), P.gabineteLambri, 0, y - 0.022, 0); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) por(c, torneado([[0.0001, 0], [0.017, 0], [0.017, 0.05], [0.026, 0.07], [0.014, 0.1], [0.013, 0.24], [0.024, 0.28], [0.013, 0.32], [0.013, 0.5], [0.027, 0.53], [0.02, 0.575], [0.0001, 0.575]], 12), O, x * (l / 2 - 0.055), 0.215, z * (p / 2 - 0.055));
    // o parapeito do andar de baixo, com as bolinhas
    for (const z of [-1, 1]) por(c, new THREE.CylinderGeometry(0.008, 0.008, l - 0.11, 8).rotateZ(Math.PI / 2), O, 0, 0.405, z * (p / 2 - 0.055)); for (const x of [-1, 1]) por(c, new THREE.CylinderGeometry(0.008, 0.008, p - 0.11, 8).rotateX(Math.PI / 2), O, x * (l / 2 - 0.055), 0.405, 0);
    // o puxador: dois braços em curva e a barra de madeira
    const u = CARRINHO.puxador; for (const x of [-1, 1]) por(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x * 0.36, topo - 0.03, -p / 2 + 0.03), new THREE.Vector3(x * 0.36, topo + 0.04, -p / 2 - 0.13), new THREE.Vector3(x * 0.35, u.y - 0.02, u.z + 0.06), new THREE.Vector3(x * 0.34, u.y, u.z)]), 16, 0.014, 8), O);
    por(c, new THREE.CapsuleGeometry(0.023, 0.74, 5, 12).rotateZ(Math.PI / 2), M, 0, u.y, u.z); for (const x of [-1, 1]) por(c, new THREE.SphereGeometry(0.03, 12, 8), O, x * 0.4, u.y, u.z);
    // a toalhinha: o pano e o bico de meia-lua caindo nos quatro lados
    por(c, quina(l + 0.012, 0.008, p + 0.012, 0.003), 0xffffff, 0, topo + 0.002, 0);
    const bico = new THREE.Shape(); bico.moveTo(-0.048, 0); bico.absarc(0, 0, 0.048, Math.PI, Math.PI * 2, false); bico.lineTo(-0.048, 0); const furo = new THREE.Path(); furo.absarc(0, -0.022, 0.011, 0, 7, true); bico.holes.push(furo);
    const meiaLua = new Lote(new THREE.ExtrudeGeometry(bico, { depth: 0.005, bevelEnabled: false, curveSegments: 7 }), toon(0xffffff)), Q = new THREE.Quaternion(), fila = (n: number, comp: number, f: (k: number) => THREE.Vector3, giro: number): void => { Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro); const e = comp / n / 0.096; for (let i = 0; i < n; i++) meiaLua.por(null, f((i + 0.5) / n - 0.5), Q.clone(), e); };
    for (const s of [1, -1]) { fila(12, l, (k) => new THREE.Vector3(k * l, topo + 0.003, s * (p / 2 + 0.004)), s > 0 ? 0 : Math.PI); fila(7, p, (k) => new THREE.Vector3(s * (l / 2 + 0.004), topo + 0.003, k * p), s * Math.PI / 2); }
    meiaLua.montar(c); g.add(fundir(juntarCores(c)));
    this.mesa.position.y = topo + 0.008; g.add(this.mesa); this.servir(); g.add(this.treme);
    // as rodas: o garfo vira e o aro gira
    for (const [x, z, r, torta] of [[-1, -1, RODA_G, false], [1, -1, RODA_G, false], [-1, 1, RODA_P, false], [1, 1, RODA_P, true]] as const) {
      const eixo = new THREE.Group(), gira = new THREE.Group(), q = new THREE.Group(); eixo.name = 'garfo'; gira.name = 'roda'; eixo.position.set(x * (r === RODA_G ? l / 2 + 0.02 : l / 2 - 0.055), r, z * (p / 2 - 0.1)); gira.add(q); eixo.add(gira); g.add(eixo);
      por(q, new THREE.TorusGeometry(r - 0.012, 0.013, 8, r === RODA_G ? 30 : 18).rotateY(Math.PI / 2), P.ursaoTerno); por(q, new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.034, 12).rotateZ(Math.PI / 2), O);
      const n = r === RODA_G ? 10 : 5; for (let i = 0; i < n; i++) por(q, new THREE.CylinderGeometry(0.0055, 0.0055, r - 0.02, 5).translate(0, (r - 0.02) / 2, 0).rotateX((i / n) * Math.PI * 2), O); fundir(q);
      const haste = new THREE.Group(); haste.name = 'haste'; if (r === RODA_P) { por(haste, new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), O, 0, 0.13, 0); for (const s of [-1, 1]) por(haste, quina(0.006, 0.11, 0.026, 0.002), O, s * 0.026, 0.045, 0); por(haste, quina(0.06, 0.008, 0.028, 0.003), O, 0, 0.097, 0); } else por(haste, new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8).rotateZ(Math.PI / 2), O, -x * 0.06, 0, 0);
      eixo.add(fundir(haste)); this.rodas.push({ eixo, gira, r, torta });
    }
    g.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
  }

  /** o andar de baixo: o bule, as xícaras, os biscoitos e o pote de ração (a louça treme quando ele anda) */
  private servir(): void {
    const s = new THREE.Group(), y = 0.319; this.treme.name = 'louca'; this.treme.add(s);
    const bule = new THREE.Group(); bule.position.set(-0.3, y, 0.05); bule.rotation.y = 0.5; s.add(bule);
    por(bule, torneado([[0.0001, 0], [0.055, 0], [0.06, 0.012], [0.1, 0.05], [0.112, 0.095], [0.092, 0.145], [0.05, 0.168], [0.0001, 0.17]], 26), P.nemesioEscama);
    for (let f = 0; f < 3; f++) for (let i = 0; i < 16; i++) { const a = ((i + (f % 2) / 2) / 16) * Math.PI * 2, h = 0.062 + f * 0.032, r = [0.106, 0.113, 0.105][f]; const e = por(bule, new THREE.SphereGeometry(0.019, 7, 5), f % 2 ? P.nemesioEscamaClara : P.nemesioVeu, Math.cos(a) * r, h, Math.sin(a) * r); e.scale.set(1, 0.9, 0.34); e.rotation.y = Math.PI / 2 - a; }
    por(bule, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.09, 0.07, 0), new THREE.Vector3(0.15, 0.085, 0), new THREE.Vector3(0.165, 0.14, 0), new THREE.Vector3(0.195, 0.165, 0)]), 14, 0.017, 10), P.nemesioEscama); por(bule, new THREE.TorusGeometry(0.05, 0.011, 8, 18, Math.PI * 1.15).rotateZ(Math.PI / 2 - 0.25), P.ursaoOuro, -0.1, 0.1, 0);
    por(bule, torneado([[0.0001, 0.03], [0.014, 0.026], [0.018, 0.012], [0.05, 0.004], [0.052, 0], [0.0001, 0]].reverse() as Array<[number, number]>, 18), P.nemesioEscamaClara, 0, 0.166, 0);
    for (const [x, z, a] of [[0.0, 0.14, 0.6], [0.04, -0.12, 2.4], [-0.12, -0.17, 4]] as const) {
      const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = a; s.add(c);
      por(c, torneado([[0.0001, 0], [0.032, 0], [0.066, 0.01], [0.065, 0.014], [0.03, 0.006], [0.0001, 0.006]], 18), 0xffffff); por(c, torneado([[0.0001, 0.006], [0.022, 0.006], [0.036, 0.022], [0.043, 0.056], [0.039, 0.056], [0.032, 0.024], [0.0001, 0.016]], 18), 0xffffff);
      por(c, new THREE.CircleGeometry(0.0385, 16).rotateX(-Math.PI / 2), P.ursaoPelo, 0, 0.048, 0); por(c, new THREE.TorusGeometry(0.016, 0.005, 6, 12), P.ursaoOuro, 0.05, 0.034, 0);
    }
    const prato = new THREE.Group(); prato.position.set(0.3, y, 0.04); s.add(prato); por(prato, torneado([[0.0001, 0], [0.06, 0], [0.12, 0.016], [0.118, 0.021], [0.058, 0.007], [0.0001, 0.007]], 24), 0xffffff);
    const peixe = new THREE.Shape(); peixe.moveTo(0.04, 0); peixe.quadraticCurveTo(0.012, 0.032, -0.022, 0.006); peixe.lineTo(-0.044, 0.022); peixe.lineTo(-0.044, -0.022); peixe.lineTo(-0.022, -0.006); peixe.quadraticCurveTo(0.012, -0.032, 0.04, 0);
    const bisc = new THREE.ExtrudeGeometry(peixe, { depth: 0.008, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 8 }).rotateX(-Math.PI / 2);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i < 5 ? 0.056 : 0.022, m = por(prato, bisc, i % 3 ? P.casquinhaWaffle : P.biscoitoMassa, Math.cos(a) * r, 0.01 + Math.floor(i / 5) * 0.014, Math.sin(a) * r); m.rotation.y = a * 1.7; }
    fundir(juntarCores(s));
  }

  /** o puxador foi para (x, z): o carrinho vem atrás, como um reboque; `ja` põe no lugar sem andar */
  levarPara(x: number, z: number, ja?: number): void {
    const g = this.group, d = -CARRINHO.puxador.z; let dx = g.position.x - x, dz = g.position.z - z;
    if (ja !== undefined) { dx = Math.sin(ja); dz = Math.cos(ja); }
    const n = Math.hypot(dx, dz) || 1, nx = x + (dx / n) * d, nz = z + (dz / n) * d; if (ja === undefined) this.velocidade += Math.hypot(nx - g.position.x, nz - g.position.z);
    g.position.x = nx; g.position.z = nz; g.rotation.y = Math.atan2(dx / n, dz / n);
  }
  update(dt: number, t: number): void {
    const v = this.velocidade; this.velocidade = 0; this.andou += v; const anda = Math.min(1, v / Math.max(dt, 0.001) / 0.8);
    for (const r of this.rodas) { r.gira.rotation.x -= v / r.r; if (r.torta) { r.eixo.rotation.y = 0.16 + Math.sin(this.andou * 13) * 0.3 * anda; r.gira.rotation.z = 0.12; } else if (r.r === RODA_P) r.eixo.rotation.y = Math.sin(this.andou * 3) * 0.08 * anda; }
    this.treme.position.y = Math.abs(Math.sin(t * 31)) * 0.0035 * anda; this.treme.rotation.z = Math.sin(t * 23) * 0.004 * anda;
  }
}
