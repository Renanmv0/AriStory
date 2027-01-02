import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SomNome } from '../../audio/efeitos';
import { brilhoEmLote } from '../../core/materials';
import { PALETTE as P } from '../../palette';

/**
 * A FORJA DOS CHAVEIROS: o kit com que cada figura é montada (`figuras.ts`, a primeira leva; `coisas.ts`, as coisas do
 * jogo). Tudo vira UMA malha com a cor nos vértices; o que acende, gira ou é de vidro vai à parte, no `extra`.
 *
 * A DOURADA é a mesma figura com cada cor levada para a rampa do ouro pela CLARIDADE dela: o olho continua escuro, o
 * brilho continua claro, e o bicho não vira uma bola amarela.
 */
export type Pinta = number | ((x: number, y: number, z: number) => number);
export type P3 = readonly [number, number, number];

const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const OURO = [P.chaveiroOuroFundo, P.chaveiroOuro, P.chaveiroOuroClaro].map((c) => new THREE.Color(c));

/** a cor de sempre levada para o ouro: o escuro vira bronze, o claro vira ouro pálido */
function dourar(cor: THREE.Color): void {
  const l = Math.sqrt(0.2126 * cor.r + 0.7152 * cor.g + 0.0722 * cor.b), k = Math.max(0, Math.min(1, (l - 0.12) / 0.83));
  if (k < 0.5) cor.copy(OURO[0]).lerp(OURO[1], k * 2); else cor.copy(OURO[1]).lerp(OURO[2], (k - 0.5) * 2);
}

/** junta pedaços pintados numa malha só */
export class Forja {
  private readonly partes: THREE.BufferGeometry[] = [];
  /** o TRAÇO DE DESENHO: com ele, cada pedaço ganha em volta uma casca preta virada do avesso, desta grossura */
  contorno = 0;
  constructor(private readonly ouro: boolean) {}

  /** a casca do traço: o pedaço estufado pela normal, do avesso (de frente só se vê o que sobra em volta dele) */
  private casca(geo: THREE.BufferGeometry, m: THREE.Matrix4, t: number): void {
    const c = new THREE.BufferGeometry(); c.setAttribute('position', geo.attributes.position.clone()); if (geo.index) c.setIndex(geo.index.clone());
    c.applyMatrix4(m); const g = mergeVertices(c, 1e-4); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, i = g.index!;
    for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) + n.getX(k) * t, p.getY(k) + n.getY(k) * t, p.getZ(k) + n.getZ(k) * t);
    for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); }
    g.computeVertexNormals(); const de = this.contorno; this.contorno = 0; this.peca(g, P.capyTraco); this.contorno = de;
  }
  /** uma figura inteira de outra forja, no lugar dela */
  juntar(outra: Forja, m: THREE.Matrix4): this { for (const p of outra.partes) this.partes.push(p.clone().applyMatrix4(m)); return this; }

  peca(geo: THREE.BufferGeometry, cor: Pinta, onde: P3 = [0, 0, 0], giro: P3 = [0, 0, 0], escala: P3 = [1, 1, 1]): this {
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const nome of Object.keys(g.attributes)) if (nome !== 'position' && nome !== 'normal') g.deleteAttribute(nome);
    _m.compose(new THREE.Vector3(...onde), _q.setFromEuler(_e.set(...giro)), new THREE.Vector3(...escala));
    if (this.contorno) this.casca(geo, _m.clone(), this.contorno);
    _m.compose(new THREE.Vector3(...onde), _q.setFromEuler(_e.set(...giro)), new THREE.Vector3(...escala));
    g.applyMatrix4(_m);
    const p = g.attributes.position, tinta = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 3) {
      const meio = (eixo: 'getX' | 'getY' | 'getZ'): number => (p[eixo](i) + p[eixo](i + 1) + p[eixo](i + 2)) / 3;
      _c.set(typeof cor === 'number' ? cor : cor(meio('getX'), meio('getY'), meio('getZ')));
      if (this.ouro) dourar(_c);
      for (let k = 0; k < 3; k++) tinta.set([_c.r, _c.g, _c.b], (i + k) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(tinta, 3));
    this.partes.push(g);
    return this;
  }

  bola(cor: Pinta, r: P3, onde: P3, giro?: P3, gomos = 16): this {
    return this.peca(new THREE.SphereGeometry(1, gomos, Math.max(6, Math.round(gomos * 0.7))), cor, onde, giro, r);
  }

  tubo(cor: Pinta, pontos: readonly P3[], r: number, passos = 10, gomos = 6, r1 = r): this {
    const curva = new THREE.CatmullRomCurve3(pontos.map((q) => new THREE.Vector3(...q)));
    const g = new THREE.TubeGeometry(curva, passos, 1, gomos), p = g.attributes.position, eixo = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= passos; i++) {
      curva.getPointAt(i / passos, eixo);
      for (let j = 0; j <= gomos; j++) {
        const k = i * (gomos + 1) + j;
        v.fromBufferAttribute(p, k).sub(eixo).multiplyScalar(r + (r1 - r) * (i / passos)).add(eixo); p.setXYZ(k, v.x, v.y, v.z);
      }
    }
    return this.peca(g, cor);
  }

  /** o ROLO: um tubo gordinho de pontas redondas, numa malha só (orelha, número, rabo) — sem a emenda de bola colada na ponta */
  rolo(cor: Pinta, pontos: readonly P3[], r0: number, r1 = r0, meios = 16, gomos = 12): this {
    const curva = new THREE.CatmullRomCurve3(pontos.map((q) => new THREE.Vector3(...q))), L = curva.getLength(), aneis: Array<[s: number, r: number, k: number]> = [], CAPA = 5;
    for (let i = 0; i < CAPA; i++) { const a = (1 - i / CAPA) * Math.PI / 2; aneis.push([r0 * (1 - Math.sin(a)), r0 * Math.cos(a), -Math.sin(a)]); }
    for (let i = 0; i <= meios; i++) { const k = i / meios; aneis.push([r0 + (L - r0 - r1) * k, r0 + (r1 - r0) * k, 0]); }
    for (let i = 1; i <= CAPA; i++) { const a = (i / CAPA) * Math.PI / 2; aneis.push([L - r1 * (1 - Math.sin(a)), r1 * Math.cos(a), Math.sin(a)]); }
    const n = aneis.length, fr = curva.computeFrenetFrames(n - 1), pos: number[] = [], nor: number[] = [], idx: number[] = [], C = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), q = new THREE.Vector3();
    aneis.forEach(([onde, r, k], i) => {
      const u = Math.max(0, Math.min(1, onde / L)); curva.getPointAt(u, C); curva.getTangentAt(u, T); N.copy(fr.normals[i]).addScaledVector(T, -T.dot(fr.normals[i])).normalize(); B.crossVectors(T, N);
      for (let j = 0; j <= gomos; j++) { const a = (j / gomos) * Math.PI * 2; q.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); pos.push(C.x + q.x * r, C.y + q.y * r, C.z + q.z * r); q.multiplyScalar(Math.sqrt(Math.max(0, 1 - k * k))).addScaledVector(T, k).normalize(); nor.push(q.x, q.y, q.z); }
      if (i) for (let j = 0; j < gomos; j++) { const a = (i - 1) * (gomos + 1) + j, b = i * (gomos + 1) + j; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return this.peca(g, cor);
  }

  chapa(cor: Pinta, forma: THREE.Shape, grossura: number, bisel: number, onde?: P3, giro?: P3, escala?: P3, gomos = 10): this {
    const g = new THREE.ExtrudeGeometry(forma, { depth: Math.max(0.001, grossura - bisel * 2), bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: gomos < 10 || bisel <= 0.006 ? 1 : 2, curveSegments: gomos });
    return this.peca(g.translate(0, 0, -(grossura - bisel * 2) / 2), cor, onde, giro, escala);
  }

  torno(cor: Pinta, perfil: ReadonlyArray<readonly [number, number]>, gomos: number, onde?: P3, giro?: P3, escala?: P3): this {
    return this.peca(new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), gomos), cor, onde, giro, escala);
  }

  geometria(): THREE.BufferGeometry { return mergeGeometries(this.partes)!; }
}

/** um ponto na casca de um elipsoide (`ax` para o lado, `ay` para cima) e o giro que olha para fora dela */
export function naCasca(centro: P3, r: P3, ax: number, ay: number, folga = 0): { onde: P3; giro: P3 } {
  const d = new THREE.Vector3(Math.sin(ax) * Math.cos(ay), Math.sin(ay), Math.cos(ax) * Math.cos(ay));
  const ponto = new THREE.Vector3(d.x * r[0], d.y * r[1], d.z * r[2]);
  const n = new THREE.Vector3(ponto.x / r[0] ** 2, ponto.y / r[1] ** 2, ponto.z / r[2] ** 2).normalize();
  ponto.addScaledVector(n, folga);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n));
  return { onde: [centro[0] + ponto.x, centro[1] + ponto.y, centro[2] + ponto.z], giro: [e.x, e.y, e.z] };
}

/** os dois olhos ovais com o brilho, e o blush: pousados na casca da cabeça */
export function rosto(f: Forja, centro: P3, r: P3, o: { ax?: number; ay?: number; tam?: number; olho?: number; blush?: number | null; by?: number; bx?: number } = {}): void {
  const { ax = 0.42, ay = 0.06, tam = 0.062, olho = P.chaveiroOlho, blush = P.chaveiroBlush, by = -0.24, bx = 0.74 } = o;
  for (const s of [-1, 1]) {
    const q = naCasca(centro, r, s * ax, ay);
    f.bola(olho, [tam, tam * 1.3, tam * 0.5], q.onde, q.giro, 12);
    const b = naCasca(centro, r, s * ax - 0.05, ay + 0.09, tam * 0.42);
    f.bola(0xffffff, [tam * 0.34, tam * 0.36, tam * 0.2], b.onde, b.giro, 8);
    if (blush !== null) { const k = naCasca(centro, r, s * bx, by, 0.002); f.bola(blush, [0.062, 0.042, 0.014], k.onde, k.giro, 10); }
  }
}

export function coracao(l: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -l); s.bezierCurveTo(-l * 0.35, -l * 0.62, -l, -l * 0.22, -l, l * 0.3); s.bezierCurveTo(-l, l * 0.86, -l * 0.26, l * 0.98, 0, l * 0.44);
  s.bezierCurveTo(l * 0.26, l * 0.98, l, l * 0.86, l, l * 0.3); s.bezierCurveTo(l, -l * 0.22, l * 0.35, -l * 0.62, 0, -l);
  return s;
}

/** o laço de duas abas e o nó */
export function lacinho(f: Forja, cor: number, onde: P3, e: number, giroZ = 0): void {
  const c = Math.cos(giroZ), n = Math.sin(giroZ);
  for (const s of [-1, 1]) f.peca(new THREE.ConeGeometry(0.62, 1, 10).rotateZ(s * Math.PI / 2), cor, [onde[0] + s * 0.5 * e * c, onde[1] + s * 0.5 * e * n, onde[2]], [0, 0, giroZ], [e, e, e * 0.5]);
  f.bola(cor, [0.26 * e, 0.28 * e, 0.24 * e], [onde[0], onde[1], onde[2] + 0.06 * e], undefined, 10);
}

/** o que a figura monta: devolve a altura (`topo`) onde o olhal se prende e o que não cabe na malha pintada */
export interface Montada {
  /** achata a figura no fundo (1 é como foi modelada): o cantinho com chão de grama não cabe no colo de quem senta */
  chato?: number; topo: number; z?: number; extra?: (raiz: THREE.Group) => void;
  /** o movimento bobo de cada esquisito (a cintura, o quadro e o prêmio chamam a cada quadro) */
  bobo?: Bobo;
  /** toca sozinho, baixinho, de tanto em tanto tempo */
  toca?: { som: SomNome; cada: number } }
/** `corpo` é a figura inteira (a altura de descanso em `userData.y`), `extra` o que foi montado à parte, `figura` a malha pintada */
export type Bobo = (t: number, corpo: THREE.Object3D, extra: THREE.Object3D | null, figura: THREE.Object3D) => void;
export type Monta = (f: Forja, rara: boolean, lado: 'ari' | 'renan' | null, ouro: boolean) => Montada;

/** as rodinhas do Bebito rodam com o balanço (quem chama é o corpo) */
export function girarRodas(m: THREE.InstancedMesh, giro: number): void {
  _q.setFromEuler(_e.set(0, 0, -giro));
  (m.userData.onde as Array<[number, number]>).forEach(([x, z], i) => m.setMatrixAt(i, _m.makeRotationFromQuaternion(_q).setPosition(x, m.userData.y as number, z)));
  m.instanceMatrix.needsUpdate = true;
}

/** a faísca de quatro pontas, que vira sempre para a câmera */
let geoDaFaisca: THREE.BufferGeometry | null = null;
export function faisca(): THREE.BufferGeometry {
  if (geoDaFaisca) return geoDaFaisca;
  const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.085 : 0.5; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); } s.closePath();
  const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, 0.5);
  return (geoDaFaisca = g);
}

/** um lote de brilhos (o `halo` macio do cogumelo ou as `faiscas` do ouro): a força de cada um é a cor da cópia */
export function halos(raiz: THREE.Group, cor: number, onde: ReadonlyArray<readonly [number, number, number, number]>, nome: 'halo' | 'faiscas'): void {
  const m = new THREE.InstancedMesh(nome === 'faiscas' ? faisca() : new THREE.PlaneGeometry(1, 1), brilhoEmLote(cor, nome === 'faiscas' ? 0.95 : 0.55), onde.length);
  m.name = nome; m.userData.semSombra = true; m.frustumCulled = false; m.renderOrder = 3;
  onde.forEach(([x, y, z, t], i) => { m.setMatrixAt(i, new THREE.Matrix4().makeScale(t, t, t).setPosition(x, y, z)); m.setColorAt(i, _c.setScalar(nome === 'faiscas' ? 0.7 : 1)); });
  raiz.add(m);
}

