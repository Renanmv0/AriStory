import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../../../core/materials';
import { PALETTE as P } from '../../../palette';
import { corpoDePeixe, peleDeCarpa } from '../peixesDoAquino';
import { tingir } from '../floresta';
import { PINTADA, pintada, v3 } from '../kit';
import { LoteVivo } from './medidas';

/**
 * A CARPA DOURADA e o DRAGÃO em que ela se transforma no portão (a lenda chinesa do Longmen, que o Japão adotou: a carpa que
 * consegue subir a cachoeira inteira vira dragão). Os dois voam pelo RASTRO: a cabeça vai para onde a cena manda, e o corpo
 * passa por onde ela passou.
 */

/** a pele dourada, com um tico de luz própria DELA (o `glow` do toon é da cor do material, que aqui é branca: lavava o ouro) */
let acesa: THREE.MeshToonMaterial | null = null;
function peleAcesa(): THREE.MeshToonMaterial {
  if (acesa) return acesa; const mapa = peleDeCarpa('dourada', P.subidaCarpa, P.subidaCarpaRisco, P.koiCreme); acesa = toon(0xffffff, { mapa }).clone(); acesa.emissive.setHex(0xffffff); acesa.emissiveMap = mapa; acesa.emissiveIntensity = 0.34; return acesa;
}
/** a CARPA que leva os dois (~3,6 m): o corpo dourado com as escamas, as barbatanas de véu e os bigodes. Olha para o `+Z` */
export class CarpaDourada {
  readonly grupo = new THREE.Group();
  private readonly rabo = new THREE.Group();
  private readonly nadadeiras: THREE.Group[] = [];
  private t = 0;
  constructor() {
    const pele = peleAcesa(), veu = toon(0xffffff, { doubleSide: true, corPorVertice: true }), corpo = new THREE.Group(); this.grupo.name = 'carpa-dourada';
    const frente = corpoDePeixe((k, p) => p.set(1.55 - k * 1.95, Math.sin(k * Math.PI) * 0.04, 0), (k) => { const b = Math.sin(Math.min(1, k * 1.28 + 0.13) * Math.PI * 0.62); return [0.52 * b, 0.6 * b]; }, 14, 16), tras = corpoDePeixe((k, p) => p.set(-k * 1.35, 0, 0), (k) => [0.41 * (1 - k * 0.78), 0.5 * (1 - k * 0.66)], 9, 16);
    const uv = tras.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 + uv.getX(i) * 0.4); const uf = frente.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uf.count; i++) uf.setX(i, uf.getX(i) * 0.55);
    corpo.add(new THREE.Mesh(frente, pele)); this.rabo.position.x = -0.36; this.rabo.name = 'rabo'; this.rabo.add(new THREE.Mesh(tras, pele)); corpo.add(this.rabo);
    // o véu do rabo, as nadadeiras do peito e a do lombo: panos recortados com as nervuras
    const pano = (pts: ReadonlyArray<readonly [number, number]>, giro = 0): THREE.BufferGeometry => { const s = new THREE.Shape(); s.moveTo(...(pts[0] as [number, number])); s.splineThru(pts.slice(1).map(([a, b]) => new THREE.Vector2(a, b))); s.closePath(); const ouro = new THREE.Color(P.subidaCarpaRisco), creme = new THREE.Color(P.subidaEscamaClara); return tingir(new THREE.ShapeGeometry(s, 7).toNonIndexed(), (p, _f, c) => c.copy(ouro).lerp(creme, Math.min(1, Math.hypot(p.x, p.y) * 1.05))).rotateX(giro); };
    const cauda = new THREE.Mesh(pano([[0.1, 0], [-0.5, 0.35], [-1.15, 0.72], [-0.95, 0.25], [-0.8, 0], [-0.95, -0.25], [-1.15, -0.66], [-0.5, -0.32], [0.08, -0.02]]), veu); cauda.position.x = -1.22; cauda.name = 'cauda'; this.rabo.add(cauda);
    const lombo = new THREE.Mesh(pano([[0.55, 0], [0.3, 0.36], [-0.3, 0.3], [-0.75, 0.05], [-0.7, 0]]), veu); lombo.position.set(0.05, 0.5, 0); corpo.add(lombo);
    for (const l of [-1, 1]) { const g = new THREE.Group(); g.name = 'nadadeira'; const m = new THREE.Mesh(pano([[0.1, 0], [-0.1, 0.42], [-0.6, 0.62], [-0.55, 0.2], [-0.2, 0]], Math.PI / 2), veu); m.scale.z = l; g.add(m); g.position.set(0.72, -0.22, l * 0.42); corpo.add(g); this.nadadeiras.push(g); }
    const bigodes = mergeGeometries([-1, 1].map((l) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(1.42, -0.12, l * 0.14), v3(1.7, -0.24, l * 0.3), v3(1.62, -0.42, l * 0.5)]), 8, 0.022, 5))); corpo.add(new THREE.Mesh(bigodes, toon(P.koiLaranja)));
    // a boca: o beiço claro que fecha a ponta do corpo, e o sorriso
    corpo.add(new THREE.Mesh(mergeGeometries([pintada(new THREE.SphereGeometry(0.2, 12, 9).scale(0.8, 0.95, 0.9).translate(1.47, -0.02, 0), P.koiCreme), pintada(new THREE.TorusGeometry(0.1, 0.018, 5, 12, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2).translate(1.61, -0.02, 0), P.casaca)]), PINTADA()));
    corpo.rotation.y = -Math.PI / 2; this.grupo.add(corpo); this.grupo.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
  }
  tique(dt: number, forca = 1): void { this.t += dt; this.rabo.rotation.y = Math.sin(this.t * 10) * 0.34 * forca; this.nadadeiras.forEach((n, i) => { n.rotation.x = (i ? 1 : -1) * (0.35 + Math.sin(this.t * 8) * 0.4 * forca); }); this.grupo.children[0].rotation.x = Math.sin(this.t * 10 + 1.2) * 0.06 * forca; }
}

const GOMOS = 30, PASSO_DO_GOMO = 0.34;
/** o DRAGÃO: a mesma cara de carpa, crescida, com chifres e juba; o corpo comprido em gomos que passam por onde a cabeça passou */
export class Dragao {
  readonly grupo = new THREE.Group();
  readonly cabeca = new THREE.Group();
  private readonly gomos: LoteVivo;
  private readonly cristas: LoteVivo;
  private readonly patas: LoteVivo;
  private readonly rastro: THREE.Vector3[] = [];
  private readonly a = v3(0, 0, 0);
  private readonly b = v3(0, 0, 0);
  private readonly m = new THREE.Matrix4();
  private readonly o = new THREE.Object3D();
  private readonly mandibula = new THREE.Group();
  private t = 0;
  constructor() {
    this.grupo.name = 'dragao'; const pinta = PINTADA(), junta = (g: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(g.map((q) => { const r = q.index ? q.toNonIndexed() : q; if (r.attributes.uv) r.deleteAttribute('uv'); return r; }));
    // um gomo: o anel do corpo com as escamas em relevo e a barriga clara de placas
    const g = new THREE.CylinderGeometry(0.44, 0.5, 0.46, 14, 1, true).rotateX(Math.PI / 2).toNonIndexed(), p = g.attributes.position, cor = new Float32Array(p.count * 3), c = new THREE.Color(), lombo = new THREE.Color(P.subidaDragao), claro = new THREE.Color(P.subidaDragaoClaro), ouro = new THREE.Color(P.subidaEscamaClara);
    for (let f = 0; f < p.count / 3; f++) { const y = (p.getY(f * 3) + p.getY(f * 3 + 1) + p.getY(f * 3 + 2)) / 3; c.copy(y < -0.22 ? ouro : lombo).lerp(claro, y < -0.22 ? 0 : (f % 4 < 2 ? 0.34 : 0.08) + Math.max(0, y) * 0.3); for (let i = 0; i < 3; i++) cor.set([c.r, c.g, c.b], (f * 3 + i) * 3); } g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const chama = (h: number, w: number): THREE.BufferGeometry => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(-w * 0.6, h * 0.6, -w * 1.5, h); s.quadraticCurveTo(w * 0.7, h * 0.75, w, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.025).rotateY(-Math.PI / 2); };
    this.gomos = new LoteVivo(g, pinta, GOMOS, { nome: 'gomos-do-dragao' }); this.cristas = new LoteVivo(pintada(chama(0.46, 0.17), P.subidaDragaoCrina), pinta, GOMOS, { nome: 'crista-do-dragao' });
    this.patas = new LoteVivo(junta([pintada(new THREE.CapsuleGeometry(0.13, 0.32, 3, 8).rotateX(0.5).translate(0, -0.2, 0.06), P.subidaDragao), ...[-1, 0, 1].map((i) => pintada(new THREE.ConeGeometry(0.045, 0.2, 5).rotateX(1.9).translate(i * 0.09, -0.42, 0.24), P.koiCreme))]), pinta, 4, { nome: 'patas-do-dragao' }); this.grupo.add(this.gomos.malha, this.cristas.malha, this.patas.malha);
    // a cabeça (olha para o +Z): focinho largo, narinas, olhos grandes, chifres de galho, juba em chamas e bigodes compridos
    const bola = (r: number, x: number, y: number, z: number, h: number, s: readonly [number, number, number] = [1, 1, 1]): THREE.BufferGeometry => pintada(new THREE.SphereGeometry(r, 14, 10).scale(...s).translate(x, y, z), h), partes: THREE.BufferGeometry[] = [bola(0.62, 0, 0.08, 0.1, P.subidaDragao, [1, 0.86, 1]), bola(0.44, 0, -0.04, 0.72, P.subidaDragao, [1.02, 0.62, 1.05]), bola(0.13, 0.22, 0.17, 1.02, P.subidaDragaoClaro), bola(0.13, -0.22, 0.17, 1.02, P.subidaDragaoClaro)];
    for (const l of [-1, 1]) {
      partes.push(bola(0.2, l * 0.36, 0.38, 0.42, 0xffffff, [0.8, 1, 0.7]), bola(0.125, l * 0.4, 0.385, 0.525, 0x2b2430, [0.8, 1.05, 0.5]), bola(0.04, l * 0.39, 0.45, 0.59, 0xffffff), bola(0.1, l * 0.5, 0.04, 0.62, P.subidaNinfeiaFlor, [0.4, 0.6, 1]), bola(0.05, l * 0.22, 0.2, 1.12, P.subidaCascoJunta, [1, 0.7, 0.5]));
      partes.push(pintada(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(l * 0.28, 0.55, 0), v3(l * 0.5, 0.95, -0.25), v3(l * 0.55, 1.3, -0.65)]), 8, 0.075, 6), P.koiCreme), pintada(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(l * 0.48, 0.92, -0.22), v3(l * 0.72, 1.05, -0.12), v3(l * 0.8, 1.22, 0)]), 5, 0.05, 6), P.koiCreme), pintada(new THREE.SphereGeometry(0.2, 8, 6).scale(0.25, 0.55, 1.1).rotateY(l * 0.7).translate(l * 0.66, 0.35, -0.12), P.subidaDragaoClaro));
      partes.push(pintada(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(l * 0.32, 0.02, 1.05), v3(l * 0.75, 0.12, 1.2), v3(l * 1.05, -0.1, 0.75), v3(l * 1.3, 0.05, 0.1)]), 14, 0.03, 5), P.subidaEscama));
    }
    for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 3.7; partes.push(pintada(chama(0.72 - Math.abs(a) * 0.07, 0.2).rotateY(Math.PI / 2).rotateX(-0.75).translate(0, 0.45, 0).rotateZ(-a).translate(0, 0.02, -0.32), i % 2 ? P.subidaDragaoCrina : P.subidaEscama)); }
    const dentes = [-0.24, -0.08, 0.08, 0.24].map((x) => pintada(new THREE.ConeGeometry(0.04, 0.1, 5).rotateX(Math.PI).translate(x, -0.19, 1.0 - Math.abs(x) * 0.3), 0xffffff)); this.cabeca.add(new THREE.Mesh(junta([...partes, ...dentes]), pinta));
    this.mandibula.name = 'mandibula'; this.mandibula.position.set(0, -0.2, 0.3); this.mandibula.add(new THREE.Mesh(junta([bola(0.36, 0, -0.06, 0.34, P.subidaDragaoClaro, [1, 0.42, 1.12]), bola(0.2, 0, 0.05, 0.4, P.subidaLingua, [0.8, 0.3, 1.3]), ...[0, 1, 2].map((i) => pintada(new THREE.ConeGeometry(0.075, 0.3, 5).rotateX(2.6).translate((i - 1) * 0.12, -0.28, 0.42), P.subidaDragaoCrina))]), pinta)); this.cabeca.add(this.mandibula); this.grupo.add(this.cabeca);
    this.cabeca.traverse((q) => { if (q instanceof THREE.Mesh) { q.castShadow = true; q.receiveShadow = true; } });
  }
  /** nasce em `p`, com o corpo inteiro esticado para `atras` */
  nascer(p: THREE.Vector3, atras: THREE.Vector3): void { this.rastro.length = 0; for (let i = 0; i < 90; i++) this.rastro.push(p.clone().addScaledVector(atras, i * 0.14)); }
  /** a cabeça vai para `p`; `tamanho` 0 a 1 é o corpo crescendo da carpa */
  voar(p: THREE.Vector3, dt: number, tamanho = 1): void {
    this.t += dt; const topo = this.rastro[0]; if (!topo || topo.distanceTo(p) > 0.13) { const velho = this.rastro.length >= 110 ? this.rastro.pop()! : v3(0, 0, 0); this.rastro.unshift(velho.copy(p)); }
    this.no(0.5, this.a); this.o.position.copy(p); this.o.up.set(0, 1, 0); this.b.copy(p).multiplyScalar(2).sub(this.a); this.o.lookAt(this.b); this.cabeca.position.copy(p); this.cabeca.quaternion.slerp(this.o.quaternion, 1 - Math.exp(-dt * 14)); this.cabeca.scale.setScalar(0.55 + tamanho * 0.5); this.mandibula.rotation.x = 0.16 + Math.max(0, Math.sin(this.t * 2.3)) * 0.22;
    this.gomos.limpa(); this.cristas.limpa(); this.patas.limpa(); const n = Math.round(GOMOS * tamanho);
    for (let i = 0; i < n; i++) {
      const d = 0.32 + i * PASSO_DO_GOMO, k = i / GOMOS; this.no(d, this.a); this.no(d + 0.3, this.b); const onda = Math.sin(this.t * 5 - i * 0.42) * 0.1 * Math.min(1, i / 5); this.o.position.copy(this.a); this.o.position.y += onda; this.b.y += onda; this.o.lookAt(this.b.multiplyScalar(-1).addScaledVector(this.o.position, 2)); const s = (i < 3 ? 0.92 + i * 0.04 : 1.04 - k * k * 0.92) * (0.6 + tamanho * 0.4); this.o.scale.set(s, s, 1.05); this.o.updateMatrix(); this.gomos.porMatriz(this.o.matrix);
      this.m.makeTranslation(0, 0.4, 0); this.o.scale.set(s, s, s); this.o.updateMatrix(); this.cristas.porMatriz(this.m.premultiply(this.o.matrix)); if (i === 5 || i === 17) for (const l of [-1, 1]) { this.m.makeRotationX(Math.sin(this.t * 5 + i + l) * 0.35).setPosition(l * 0.4, -0.12, 0); this.patas.porMatriz(this.m.premultiply(this.o.matrix)); }
    }
    this.gomos.fim(); this.cristas.fim(); this.patas.fim();
  }
  /** o ponto do rastro a `d` metros da cabeça */
  no(d: number, alvo: THREE.Vector3): THREE.Vector3 { const r = this.rastro; let falta = d; for (let i = 0; i < r.length - 1; i++) { const q = r[i].distanceTo(r[i + 1]); if (falta <= q) return alvo.lerpVectors(r[i], r[i + 1], q ? falta / q : 0); falta -= q; } return alvo.copy(r[r.length - 1]); }
}
