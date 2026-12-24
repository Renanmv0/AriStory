import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { acesoPorVertice, brilhoEmLote, toon } from '../core/materials';
import { PALETTE as P } from '../palette';
import { chaveiroPorId, type FichaDeChaveiro, type FiguraDoChaveiro } from './chaveirosData';

/**
 * OS CHAVEIROS QUE A DUPLA PENDURA NA CINTURA (`chaveirosData.ts` diz quais existem).
 *
 * A peça tem duas partes que balançam uma atrás da outra: a `corrente` (o mosquetão e os elos, com a origem no alto) e,
 * pendurado na ponta dela, o `pingente` (a figura). Quem balança é o corpo (`characters/ChaveiroNaCintura.ts`).
 *
 * Cada figura é UMA malha com a cor nos vértices (o `toon` das árvores), então um chaveiro inteiro são dois ou três
 * desenhos. As medidas daqui são em UNIDADES DA FIGURA (a cabeça de um bicho tem ~0,8); a escala de gente é o
 * `TAMANHO_DO_CHAVEIRO`, bem maior que um chaveiro de verdade: miudeza no tamanho real some na câmera do jogo.
 *
 * A DOURADA é a mesma figura com cada cor levada para a rampa do ouro pela CLARIDADE dela: o olho continua escuro, o
 * brilho continua claro, e o bicho não vira uma bola amarela.
 */

/** quantos metros tem uma unidade da figura, para uma pessoa de altura 1 */
export const TAMANHO_DO_CHAVEIRO = 0.1;
/** o comprimento da corrente, em unidades da figura */
export const COMPRIMENTO_DA_CORRENTE = 0.52;

type Pinta = number | ((x: number, y: number, z: number) => number);
type P3 = readonly [number, number, number];

const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const OURO = [P.chaveiroOuroFundo, P.chaveiroOuro, P.chaveiroOuroClaro].map((c) => new THREE.Color(c));

/** a cor de sempre levada para o ouro: o escuro vira bronze, o claro vira ouro pálido */
function dourar(cor: THREE.Color): void {
  const l = Math.sqrt(0.2126 * cor.r + 0.7152 * cor.g + 0.0722 * cor.b), k = Math.max(0, Math.min(1, (l - 0.12) / 0.83));
  if (k < 0.5) cor.copy(OURO[0]).lerp(OURO[1], k * 2); else cor.copy(OURO[1]).lerp(OURO[2], (k - 0.5) * 2);
}

/** junta pedaços pintados numa malha só */
class Forja {
  private readonly partes: THREE.BufferGeometry[] = [];
  constructor(private readonly ouro: boolean) {}

  peca(geo: THREE.BufferGeometry, cor: Pinta, onde: P3 = [0, 0, 0], giro: P3 = [0, 0, 0], escala: P3 = [1, 1, 1]): this {
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const nome of Object.keys(g.attributes)) if (nome !== 'position' && nome !== 'normal') g.deleteAttribute(nome);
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

  chapa(cor: Pinta, forma: THREE.Shape, grossura: number, bisel: number, onde?: P3, giro?: P3, escala?: P3): this {
    const g = new THREE.ExtrudeGeometry(forma, { depth: Math.max(0.001, grossura - bisel * 2), bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 10 });
    return this.peca(g.translate(0, 0, -(grossura - bisel * 2) / 2), cor, onde, giro, escala);
  }

  torno(cor: Pinta, perfil: ReadonlyArray<readonly [number, number]>, gomos: number, onde?: P3, giro?: P3, escala?: P3): this {
    return this.peca(new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), gomos), cor, onde, giro, escala);
  }

  geometria(): THREE.BufferGeometry { return mergeGeometries(this.partes)!; }
}

/** um ponto na casca de um elipsoide (`ax` para o lado, `ay` para cima) e o giro que olha para fora dela */
function naCasca(centro: P3, r: P3, ax: number, ay: number, folga = 0): { onde: P3; giro: P3 } {
  const d = new THREE.Vector3(Math.sin(ax) * Math.cos(ay), Math.sin(ay), Math.cos(ax) * Math.cos(ay));
  const ponto = new THREE.Vector3(d.x * r[0], d.y * r[1], d.z * r[2]);
  const n = new THREE.Vector3(ponto.x / r[0] ** 2, ponto.y / r[1] ** 2, ponto.z / r[2] ** 2).normalize();
  ponto.addScaledVector(n, folga);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n));
  return { onde: [centro[0] + ponto.x, centro[1] + ponto.y, centro[2] + ponto.z], giro: [e.x, e.y, e.z] };
}

/** os dois olhos ovais com o brilho, e o blush: pousados na casca da cabeça */
function rosto(f: Forja, centro: P3, r: P3, o: { ax?: number; ay?: number; tam?: number; olho?: number; blush?: number | null; by?: number; bx?: number } = {}): void {
  const { ax = 0.42, ay = 0.06, tam = 0.062, olho = P.chaveiroOlho, blush = P.chaveiroBlush, by = -0.24, bx = 0.74 } = o;
  for (const s of [-1, 1]) {
    const q = naCasca(centro, r, s * ax, ay);
    f.bola(olho, [tam, tam * 1.3, tam * 0.5], q.onde, q.giro, 12);
    const b = naCasca(centro, r, s * ax - 0.05, ay + 0.09, tam * 0.42);
    f.bola(0xffffff, [tam * 0.34, tam * 0.36, tam * 0.2], b.onde, b.giro, 8);
    if (blush !== null) { const k = naCasca(centro, r, s * bx, by, 0.002); f.bola(blush, [0.062, 0.042, 0.014], k.onde, k.giro, 10); }
  }
}

function coracao(l: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -l); s.bezierCurveTo(-l * 0.35, -l * 0.62, -l, -l * 0.22, -l, l * 0.3); s.bezierCurveTo(-l, l * 0.86, -l * 0.26, l * 0.98, 0, l * 0.44);
  s.bezierCurveTo(l * 0.26, l * 0.98, l, l * 0.86, l, l * 0.3); s.bezierCurveTo(l, -l * 0.22, l * 0.35, -l * 0.62, 0, -l);
  return s;
}

/** o laço de duas abas e o nó */
function lacinho(f: Forja, cor: number, onde: P3, e: number, giroZ = 0): void {
  const c = Math.cos(giroZ), n = Math.sin(giroZ);
  for (const s of [-1, 1]) f.peca(new THREE.ConeGeometry(0.62, 1, 10).rotateZ(s * Math.PI / 2), cor, [onde[0] + s * 0.5 * e * c, onde[1] + s * 0.5 * e * n, onde[2]], [0, 0, giroZ], [e, e, e * 0.5]);
  f.bola(cor, [0.26 * e, 0.28 * e, 0.24 * e], [onde[0], onde[1], onde[2] + 0.06 * e], undefined, 10);
}

/** o que a figura monta: devolve a altura (`topo`) onde o olhal se prende e o que não cabe na malha pintada */
interface Montada { topo: number; z?: number; extra?: (raiz: THREE.Group) => void }
type Monta = (f: Forja, rara: boolean, lado: 'ari' | 'renan' | null, ouro: boolean) => Montada;

const FIGURA: Record<FiguraDoChaveiro, Monta> = {
  pelusa: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.44, 0.39, 0.38];
    f.bola(P.pelusaBranco, R, C, undefined, 26);
    // a touca cinza: uma calota um fio por fora, tombada para trás (na frente ela para logo acima dos olhos)
    f.peca(new THREE.SphereGeometry(1, 34, 14, 0, Math.PI * 2, 0, Math.PI * 0.53).rotateX(-0.34), P.pelusaCinza, C, undefined, [R[0] * 1.014, R[1] * 1.014, R[2] * 1.014]);
    for (const s of [-1, 1]) {
      f.peca(new THREE.ConeGeometry(0.155, 0.27, 12), P.pelusaCinza, [s * 0.27, 0.36, 0], [0, 0, -s * 0.36], [1, 1, 0.62]);
      f.peca(new THREE.ConeGeometry(0.1, 0.19, 10), P.pelusaOrelha, [s * 0.262, 0.345, 0.06], [0.06, 0, -s * 0.36], [1, 1, 0.5]);
      f.tubo(P.pelusaCinzaEscuro, [[s * 0.26, -0.11, 0.3], [s * 0.42, -0.08, 0.27], [s * 0.54, -0.05, 0.2]], 0.008, 4, 4);
      f.tubo(P.pelusaCinzaEscuro, [[s * 0.25, -0.16, 0.29], [s * 0.41, -0.17, 0.26], [s * 0.52, -0.19, 0.2]], 0.008, 4, 4);
      f.bola(P.pelusaBranco, [0.095, 0.075, 0.07], [s * 0.065, -0.14, 0.335], undefined, 12);
    }
    rosto(f, C, R, { ax: 0.44, ay: 0.0, tam: 0.062 });
    f.bola(P.pelusaFocinho, [0.052, 0.036, 0.034], [0, -0.092, 0.4], undefined, 10);
    f.tubo(P.chaveiroOlho, [[-0.078, -0.168, 0.395], [-0.06, -0.192, 0.398], [-0.03, -0.195, 0.404], [0, -0.165, 0.41], [0.03, -0.195, 0.404], [0.06, -0.192, 0.398], [0.078, -0.168, 0.395]], 0.0085, 18, 4);
    if (rara) { lacinho(f, P.gravataBorboleta, [0, -0.4, 0.2], 0.24); f.bola(P.gatoSino, [0.075, 0.075, 0.075], [0, -0.52, 0.2], undefined, 12); f.bola(P.chaveiroOlho, [0.018, 0.018, 0.012], [0, -0.54, 0.272], undefined, 6); }
    return { topo: 0.39 };
  },

  walter: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.39, 0.38, 0.36];
    f.bola(P.cachorroPelo, R, C, undefined, 26);
    f.bola(P.cachorroPeito, [0.21, 0.16, 0.19], [0, -0.13, 0.27], undefined, 18);
    f.bola(P.cachorroFocinho, [0.095, 0.066, 0.06], [0, -0.055, 0.45], undefined, 14); f.bola(0xffffff, [0.028, 0.014, 0.012], [-0.03, -0.022, 0.498], undefined, 8);
    f.tubo(P.cachorroFocinho, [[-0.1, -0.165, 0.43], [-0.078, -0.198, 0.436], [-0.04, -0.203, 0.45], [0, -0.165, 0.464], [0.04, -0.203, 0.45], [0.078, -0.198, 0.436], [0.1, -0.165, 0.43]], 0.01, 18, 4);
    f.bola(P.chaveiroBlush, [0.05, 0.06, 0.025], [0, -0.235, 0.41], [0.4, 0, 0], 10);
    for (const s of [-1, 1]) f.bola(P.cachorroOrelha, [0.085, 0.25, 0.15], [s * 0.385, -0.03, 0.02], [0, 0, s * 0.24], 16);
    rosto(f, C, R, { ax: 0.44, ay: 0.2, tam: 0.06, blush: null });
    lacinho(f, P.gravataBorboleta, [0, -0.39, 0.17], 0.2);
    if (!rara) return { topo: 0.38 };
    f.torno(P.chaveiroLouca, [[0.25, 0], [0.262, 0.03], [0.258, 0.15], [0.25, 0.17]], 20, [0, 0.29, 0]);
    for (let i = 0; i < 6; i++) f.bola(P.chaveiroLouca, [0.155, 0.14, 0.155], [Math.cos(i * Math.PI / 3) * 0.17, 0.52, Math.sin(i * Math.PI / 3) * 0.17], undefined, 12);
    f.bola(P.chaveiroLouca, [0.19, 0.14, 0.19], [0, 0.59, 0], undefined, 14);
    return { topo: 0.72 };
  },

  cookie: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.35, 0.33];
    f.bola(P.elefantePele, R, C, undefined, 26);
    for (const s of [-1, 1]) {
      f.bola(P.elefantePele, [0.25, 0.29, 0.06], [s * 0.45, 0.0, -0.08], [0, -s * 0.42, s * 0.1], 18);
      f.bola(P.elefanteOrelha, [0.18, 0.215, 0.04], [s * 0.457, -0.01, -0.045], [0, -s * 0.42, s * 0.1], 16);
      f.peca(new THREE.ConeGeometry(0.034, 0.16, 8), P.elefantePresa, [s * 0.13, -0.24, 0.33], [Math.PI - 0.55, 0, -s * 0.16]);
    }
    f.tubo(P.elefantePele, [[0, -0.02, 0.27], [0, -0.17, 0.42], [0.02, -0.36, 0.41], [0.08, -0.48, 0.44], [0.13, -0.48, 0.54]], 0.105, 16, 10, 0.058);
    for (let i = 0; i < 4; i++) f.peca(new THREE.TorusGeometry(0.093 - i * 0.009, 0.0085, 4, 14, Math.PI * 0.9), P.elefanteEscuro, [0.002 + i * 0.012, -0.17 - i * 0.075, 0.41 - i * 0.004], [Math.PI / 2 - 0.25, 0, Math.PI * 0.05]);
    f.bola(P.elefanteOrelha, [0.036, 0.036, 0.02], [0.142, -0.48, 0.592], undefined, 10);
    rosto(f, C, R, { ax: 0.5, ay: 0.1, tam: 0.052, by: -0.2, bx: 0.86 });
    // o quepe da bilheteria
    f.torno(P.fabricBlue, [[0.255, 0], [0.265, 0.03], [0.24, 0.12], [0.15, 0.19], [0, 0.215]], 20, [0, 0.24, 0]);
    f.torno(P.fabricRed, [[0.262, 0], [0.278, 0.01], [0.276, 0.045], [0.262, 0.05]], 20, [0, 0.235, 0]);
    f.bola(P.fabricBlue, [0.2, 0.022, 0.13], [0, 0.245, 0.26], [0.25, 0, 0], 14);
    f.bola(P.fabricRed, [0.035, 0.03, 0.035], [0, 0.46, 0], undefined, 8);
    if (rara) {
      const b = new THREE.Shape(); b.moveTo(-0.17, -0.085); b.lineTo(0.17, -0.085); b.absarc(0.17, 0, 0.028, -Math.PI / 2, Math.PI / 2, true); b.lineTo(0.17, 0.085); b.lineTo(-0.17, 0.085); b.absarc(-0.17, 0, 0.028, Math.PI / 2, -Math.PI / 2, true);
      f.chapa(P.gold, b, 0.022, 0.004, [0.2, -0.53, 0.56], [0, 0.1, 0.24]); f.chapa(P.fabricRed, coracao(0.05), 0.03, 0.004, [0.2, -0.53, 0.56], [0, 0.1, 0.24]);
    }
    return { topo: 0.47 };
  },

  'jean-luc': (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.37, 0.34];
    f.bola(P.patoPena, R, C, undefined, 26);
    f.bola(P.patoBico, [0.185, 0.055, 0.2], [0, -0.09, 0.36], [0.12, 0, 0], 18); f.bola(P.patoBico, [0.12, 0.075, 0.1], [0, -0.045, 0.3], undefined, 14);
    f.bola(P.patoBicoEscuro, [0.15, 0.04, 0.16], [0, -0.15, 0.33], [0.24, 0, 0], 16);
    for (const s of [-1, 1]) f.bola(P.patoBicoEscuro, [0.014, 0.01, 0.018], [s * 0.05, -0.022, 0.4], undefined, 6);
    rosto(f, C, R, { ax: 0.5, ay: 0.14, tam: 0.058, olho: rara ? P.chaveiroOlho : P.azulFranca, by: -0.16, bx: 0.78 });
    // a boina, tombada para um lado
    f.bola(P.azulFranca, [0.35, 0.115, 0.33], [0.05, 0.335, -0.01], [0, 0, -0.16], 24); f.torno(P.azulFranca, [[0.225, 0], [0.24, 0.02], [0.235, 0.07]], 20, [0, 0.235, 0]);
    f.peca(new THREE.CylinderGeometry(0.018, 0.022, 0.09, 6), P.azulFranca, [0.06, 0.46, -0.01], [0, 0, -0.3]);
    // o lenço listrado da camisa, no pé da cabeça
    f.torno(P.camisaDoJeanLuc, [[0.15, -0.45], [0.222, -0.42], [0.238, -0.36], [0.2, -0.28]], 22);
    for (const [y, r] of [[-0.415, 0.222], [-0.352, 0.237]] as const) f.peca(new THREE.TorusGeometry(r, 0.0165, 6, 24).rotateX(Math.PI / 2), P.azulFranca, [0, y, 0]);
    if (rara) {
      for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.44, 0.13, 0.028); f.bola(P.chaveiroOlho, [0.118, 0.098, 0.026], q.onde, q.giro, 16); const b = naCasca(C, R, s * 0.44 - 0.1, 0.22, 0.052); f.bola(P.chaveiroVidro, [0.03, 0.014, 0.008], b.onde, b.giro, 8); }
      f.tubo(P.chaveiroOlho, [[-0.07, 0.055, 0.365], [0, 0.075, 0.38], [0.07, 0.055, 0.365]], 0.013, 6, 5);
      f.peca(new THREE.CylinderGeometry(0.16, 0.16, 0.035, 22).rotateX(Math.PI / 2), P.vermelhoFranca, [0.4, -0.27, 0.14], [0, 0, -0.5]); f.peca(new THREE.TorusGeometry(0.16, 0.017, 6, 22), P.wood, [0.4, -0.27, 0.14]);
      f.peca(new THREE.CylinderGeometry(0.027, 0.034, 0.17, 8), P.wood, [0.293, -0.468, 0.14], [0, 0, -0.5]);
    }
    return { topo: 0.44 };
  },

  josefina: (f, rara) => {
    // em pé, como pelúcia: o casco nas costas, a barriga clara na frente
    const casco: P3 = [0, -0.36, -0.06], RC: P3 = [0.42, 0.42, 0.25];
    f.bola(P.tartarugaCasco, RC, casco, undefined, 24);
    for (const [ax, ay] of [[1.0, 0.55], [-1.0, 0.55], [1.15, -0.1], [-1.15, -0.1], [1.0, -0.7], [-1.0, -0.7], [2.6, 0.5], [-2.6, 0.5], [Math.PI, -0.1], [2.3, -0.4], [-2.3, -0.4]] as const) { const q = naCasca(casco, RC, ax, ay); f.peca(new THREE.CylinderGeometry(0.078, 0.092, 0.03, 6).rotateX(Math.PI / 2), P.tartarugaEscudo, q.onde, q.giro); }
    f.peca(new THREE.TorusGeometry(1, 0.075, 8, 28), P.tartarugaBarriga, [0, -0.36, 0.02], undefined, [0.385, 0.385, 0.5]);
    f.bola(P.tartarugaBarriga, [0.33, 0.35, 0.18], [0, -0.38, 0.06], undefined, 20);
    for (const y of [-0.27, -0.43]) f.tubo(P.tartarugaEscudo, [[-0.24, y, 0.18], [0, y - 0.03, 0.245], [0.24, y, 0.18]], 0.009, 6, 4);
    for (const s of [-1, 1]) { f.bola(P.tartarugaPele, [0.085, 0.13, 0.085], [s * 0.37, -0.22, 0.12], [0.3, 0, s * 0.75], 12); f.bola(P.tartarugaPele, [0.115, 0.085, 0.13], [s * 0.19, -0.76, 0.12], undefined, 12); }
    const C: P3 = [0, 0.13, 0.06], R: P3 = [0.27, 0.24, 0.25];
    f.bola(P.tartarugaPele, R, C, undefined, 22); f.bola(P.tartarugaPele, [0.15, 0.1, 0.12], [0, 0.06, 0.25], undefined, 14);
    rosto(f, C, R, { ax: 0.52, ay: 0.16, tam: 0.046, by: -0.2, bx: 0.8 });
    f.tubo(P.chaveiroOlho, [[-0.07, 0.045, 0.352], [0, 0.015, 0.372], [0.07, 0.045, 0.352]], 0.0085, 6, 4);
    lacinho(f, P.lacoDaJosefina, [0.13, 0.33, 0.14], 0.17, -0.3);
    if (rara) {
      f.torno(P.aventalDoNoel, [[0, -0.1], [0.1, -0.1], [0.11, 0.06], [0.1, 0.075]], 16, [-0.02, -0.34, 0.3]); f.peca(new THREE.CylinderGeometry(0.018, 0.03, 0.19, 8), P.aventalDoNoel, [0.13, -0.31, 0.3], [0, 0, -0.95]);
      f.bola(P.aventalFaixa, [0.03, 0.045, 0.045], [0.215, -0.25, 0.3], [0, 0, 0.6], 10); f.peca(new THREE.TorusGeometry(0.07, 0.014, 5, 14, Math.PI * 1.15), P.aventalDoNoel, [-0.12, -0.33, 0.3], [0, 0, 1.4]);
      f.peca(new THREE.ConeGeometry(0.03, 0.07, 8), P.leafDark, [-0.02, -0.235, 0.3]); for (let i = 0; i < 5; i++) f.bola(P.florCamelia, [0.034, 0.034, 0.018], [-0.02 + Math.cos(i * 1.257) * 0.045, -0.175 + Math.sin(i * 1.257) * 0.045, 0.33], undefined, 8); f.bola(P.gold, [0.026, 0.026, 0.02], [-0.02, -0.175, 0.342], undefined, 8);
    }
    return { topo: 0.37, z: 0.04 };
  },

  capy: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.36, 0.33, 0.32];
    f.bola(P.capivaraPelo, R, C, undefined, 26);
    f.peca(new THREE.CapsuleGeometry(0.17, 0.13, 6, 14).rotateZ(Math.PI / 2), P.capivaraPelo, [0, -0.13, 0.25], undefined, [1, 0.94, 0.86]);
    f.bola(P.capivaraFocinho, [0.13, 0.055, 0.05], [0, -0.045, 0.385], [-0.25, 0, 0], 14);
    for (const s of [-1, 1]) { f.bola(P.capivaraPelo, [0.02, 0.018, 0.012], [s * 0.05, -0.05, 0.436], undefined, 6); f.bola(P.capivaraEscuro, [0.075, 0.08, 0.045], [s * 0.26, 0.27, -0.05], [0, 0, -s * 0.4], 12); const k = naCasca(C, R, s * 0.95, -0.2, 0.002); f.bola(P.chaveiroBlush, [0.052, 0.036, 0.014], k.onde, k.giro, 10); }
    f.tubo(P.capivaraFocinho, [[0, -0.09, 0.412], [0, -0.155, 0.4]], 0.0085, 3, 4); f.tubo(P.capivaraFocinho, [[-0.095, -0.17, 0.372], [-0.072, -0.195, 0.374], [-0.036, -0.196, 0.386], [0, -0.155, 0.4], [0.036, -0.196, 0.386], [0.072, -0.195, 0.374], [0.095, -0.17, 0.372]], 0.0085, 18, 4);
    // os óculos de natação, a lente de ponta a ponta
    f.peca(new THREE.CylinderGeometry(1.03, 1.03, 0.125, 26, 1, true, -1.02, 2.04), P.oculosEsportivoLente, [0, 0.105, 0], undefined, [0.36, 1, 0.325]);
    for (const y of [0.045, 0.165]) f.peca(new THREE.TorusGeometry(1.03, 0.045, 5, 26, 2.1).rotateZ(Math.PI / 2 - 1.05).rotateX(Math.PI / 2), P.salvaVidasBranco, [0, y, 0], undefined, [0.36, 0.36, 0.325]);
    f.peca(new THREE.CylinderGeometry(1.012, 1.012, 0.05, 24, 1, true, 1.0, Math.PI * 2 - 2.0), P.salvaVidasBranco, [0, 0.105, 0], undefined, [0.36, 1, 0.325]);
    for (const [x, g] of [[-0.12, 0.1], [-0.075, 0.07]] as const) f.peca(new THREE.CapsuleGeometry(0.009, g * 0.7, 3, 5), P.oculosEsportivoReflexo, [x, 0.105, Math.sqrt(Math.max(0, 1 - (x / 0.372) ** 2)) * 0.342], [0, 0, -0.5]);
    if (rara) f.peca(new THREE.TorusGeometry(0.31, 0.105, 12, 36).rotateX(Math.PI / 2), (x, _y, z) => (Math.floor((Math.atan2(z, x) + Math.PI + 0.39) / (Math.PI / 4)) % 2 ? P.salvaVidasVermelho : P.salvaVidasBranco), [0, -0.4, 0], undefined, [1.15, 1, 0.92]);
    return { topo: 0.33 };
  },

  gravetinho: (f, rara) => {
    f.bola(P.castorPelo, [0.29, 0.29, 0.23], [0, -0.52, 0], undefined, 20); f.bola(P.castorBarriga, [0.19, 0.19, 0.1], [0, -0.52, 0.155], undefined, 16);
    // o rabo de remo xadrez, à mostra do lado
    f.bola(P.castorRabo, [0.14, 0.27, 0.035], [-0.34, -0.55, -0.1], [0, 0.25, 0.75], 16);
    for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) f.peca(new THREE.CapsuleGeometry(0.0075, 0.2, 2, 4), P.castorRaboRisco, [-0.34 + i * 0.062, -0.55 + i * 0.066, -0.063], [0, 0, 0.75 + s * 0.78]);
    for (const s of [-1, 1]) { f.bola(P.castorPe, [0.11, 0.055, 0.15], [s * 0.15, -0.79, 0.08], [0, s * 0.3, 0], 12); if (!rara) f.bola(P.castorPelo, [0.062, 0.14, 0.066], [s * 0.26, -0.45, 0.1], [0.25, 0, s * 0.4], 10); }
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.3, 0.3];
    f.bola(P.castorPelo, R, C, undefined, 26);
    for (const s of [-1, 1]) {
      f.bola(P.castorBochecha, [0.14, 0.13, 0.13], [s * 0.19, -0.09, 0.12], undefined, 14); f.bola(P.castorFocinho, [0.105, 0.085, 0.085], [s * 0.066, -0.1, 0.245], undefined, 14);
      f.bola(P.castorPeloEscuro, [0.075, 0.078, 0.045], [s * 0.225, 0.235, -0.02], undefined, 12); f.bola(P.castorBarriga, [0.045, 0.048, 0.02], [s * 0.225, 0.232, 0.02], undefined, 10);
      f.bola(P.chaveiroBlush, [0.042, 0.03, 0.013], [s * 0.255, -0.1, 0.222], [0, s * 0.75, 0], 8);
      f.peca(new THREE.BoxGeometry(0.047, 0.09, 0.022), P.castorLencoClaro, [s * 0.025, -0.2, 0.29], [0.06, 0, 0]);
    }
    rosto(f, C, R, { ax: 0.42, ay: 0.2, tam: 0.05, blush: null });
    f.bola(P.castorNariz, [0.062, 0.045, 0.042], [0, -0.035, 0.322], undefined, 12); f.bola(0xffffff, [0.017, 0.01, 0.008], [-0.018, -0.014, 0.358], undefined, 6);
    f.bola(P.castorFolha, [0.13, 0.018, 0.06], [0.07, 0.315, 0.02], [0, -0.3, 0.32], 12); f.tubo(P.castorFolha, [[0, 0.285, 0.02], [-0.03, 0.33, 0.02]], 0.011, 3, 4);
    if (rara) {
      // o capacete da obra e o graveto nos braços
      f.torno(P.castorCapacete, [[0.33, 0], [0.335, 0.02], [0.27, 0.035], [0.262, 0.07], [0.235, 0.16], [0.15, 0.225], [0, 0.245]], 22, [0, 0.13, 0], [-0.1, 0, 0], [1, 1, 0.94]); f.peca(new THREE.TorusGeometry(0.235, 0.026, 6, 16, Math.PI), P.castorCapacete, [0, 0.15, -0.01], [-0.1, Math.PI / 2, 0]);
      f.peca(new THREE.CylinderGeometry(0.046, 0.05, 0.62, 9).rotateZ(Math.PI / 2 + 0.14), P.gravetoMarrom, [0, -0.44, 0.24]); for (const s of [-1, 1]) { f.peca(new THREE.ConeGeometry(0.048, 0.09, 9).rotateZ(-s * Math.PI / 2 + 0.14), P.roidoClaro, [s * 0.345, -0.44 + s * 0.049, 0.24]); f.bola(P.castorPelo, [0.066, 0.13, 0.066], [s * 0.22, -0.4, 0.17], [-0.5, 0, s * 0.5], 10); f.bola(P.castorPe, [0.05, 0.05, 0.05], [s * 0.17, -0.45 + s * 0.02, 0.29], undefined, 8); }
      return { topo: 0.36 };
    }
    return { topo: 0.3 };
  },

  pibble: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.33, 0.32];
    f.bola(P.pibblePelo, R, C, undefined, 26);
    for (const s of [-1, 1]) {
      f.bola(P.pibblePelo, [0.13, 0.11, 0.05], [s * 0.33, 0.16, -0.02], [0, -s * 0.3, s * 0.45], 12); f.bola(P.pibbleRosa, [0.085, 0.07, 0.03], [s * 0.335, 0.15, 0.022], [0, -s * 0.3, s * 0.45], 10);
      f.bola(P.pibblePelo, [0.135, 0.125, 0.12], [s * 0.105, -0.17, 0.23], undefined, 14); // as bochechas de bulldog
      f.tubo(P.pibbleTraco, [[0, -0.095, 0.345], [s * 0.1, -0.12, 0.352], [s * 0.2, -0.2, 0.3], [s * 0.21, -0.25, 0.25]], 0.0095, 8, 4);
    }
    // o olhão molhado, com os dois brilhos
    for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.52, 0.06); f.bola(P.chaveiroOlho, [0.085, 0.08, 0.034], q.onde, q.giro, 14); const a = naCasca(C, R, s * 0.52 - 0.07, 0.14, 0.03), b = naCasca(C, R, s * 0.52 + 0.09, -0.04, 0.028); f.bola(0xffffff, [0.03, 0.03, 0.012], a.onde, a.giro, 8); f.bola(0xffffff, [0.016, 0.016, 0.008], b.onde, b.giro, 6); }
    f.bola(P.pibblePeloEscuro, [0.066, 0.045, 0.045], [0, -0.075, 0.345], undefined, 12);
    f.bola(P.chaveiroBlush, [0.045, 0.055, 0.03], [0, -0.275, 0.29], [0.4, 0, 0], 10);
    if (!rara) { // de gravata de diretor, no peito rosa
      f.bola(P.pibblePelo, [0.27, 0.24, 0.21], [0, -0.48, 0], undefined, 18); f.bola(P.pibbleRosa, [0.2, 0.19, 0.12], [0, -0.5, 0.115], undefined, 16);
      const g = new THREE.Shape(); g.moveTo(-0.03, 0.1); g.lineTo(0.03, 0.1); g.lineTo(0.06, -0.09); g.lineTo(0, -0.14); g.lineTo(-0.06, -0.09); g.closePath(); f.chapa(P.aeroCoral, g, 0.03, 0.006, [0, -0.46, 0.232], [-0.12, 0, 0]); f.bola(P.aeroCoral, [0.04, 0.032, 0.028], [0, -0.345, 0.245], undefined, 8);
      for (const s of [-1, 1]) { f.bola(P.pibblePelo, [0.066, 0.12, 0.066], [s * 0.255, -0.44, 0.07], [0.2, 0, s * 0.35], 10); f.bola(P.pibblePata, [0.095, 0.06, 0.12], [s * 0.13, -0.7, 0.09], undefined, 10); }
      return { topo: 0.33 };
    }
    f.torno(P.chaveiroLouca, [[0, -0.31], [0.27, -0.31], [0.37, -0.23], [0.41, 0], [0.445, 0.02], [0.44, 0.045], [0.4, 0.035]], 28, [0, -0.45, 0.02], undefined, [1.12, 1, 0.8]);
    f.torno(P.aeroCoral, [[0.392, -0.13], [0.412, -0.11], [0.415, -0.07], [0.402, -0.055]], 28, [0, -0.45, 0.02], undefined, [1.12, 1, 0.8]);
    for (const [x, z] of [[-0.26, 0.17], [0.26, 0.17], [-0.26, -0.13], [0.26, -0.13]] as const) f.bola(P.gold, [0.05, 0.055, 0.05], [x, -0.775, z], undefined, 8);
    for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.18 + 0.2 * ((i * 0.618) % 1), t = 0.055 + 0.04 * ((i * 0.37) % 1); f.bola(P.chaveiroEspuma, [t, t, t], [Math.cos(a) * r * 1.12, -0.41 + t * 0.4, 0.02 + Math.sin(a) * r * 0.8], undefined, 9); }
    f.bola(P.chaveiroEspuma, [0.13, 0.075, 0.12], [0.02, 0.33, 0.02], undefined, 12); f.bola(P.chaveiroEspuma, [0.085, 0.07, 0.08], [-0.09, 0.32, 0.06], undefined, 10); f.bola(P.chaveiroEspuma, [0.07, 0.07, 0.07], [0.04, 0.4, 0.02], undefined, 10);
    f.bola(P.chaveiroPatinho, [0.085, 0.06, 0.07], [0.27, -0.37, 0.25], [0, 0.4, 0], 12); f.bola(P.chaveiroPatinho, [0.052, 0.052, 0.052], [0.29, -0.295, 0.28], undefined, 10); f.bola(P.patoBico, [0.03, 0.013, 0.026], [0.305, -0.3, 0.33], [0, 0.4, 0], 8); for (const s of [-1, 1]) f.bola(P.chaveiroOlho, [0.009, 0.011, 0.007], [0.295 + s * 0.022, -0.28, 0.327 - s * 0.006], undefined, 6);
    return { topo: 0.44 };
  },

  casquinha: (f, rara) => {
    f.peca(new THREE.CylinderGeometry(0.27, 0.03, 0.6, 24, 1, false), P.casquinhaWaffle, [0, -0.62, 0]);
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) f.tubo(P.casquinhaGrelha, Array.from({ length: 8 }, (_, i): P3 => { const q = i / 7, a = k * Math.PI / 4 + s * q * 1.5, raio = 0.272 - q * 0.236; return [Math.sin(a) * raio, -0.33 - q * 0.575, Math.cos(a) * raio]; }), 0.0095, 9, 4);
    f.torno(P.casquinhaWaffle, [[0.255, -0.36], [0.29, -0.345], [0.295, -0.3], [0.262, -0.285]], 24);
    const bola = (cor: number, x: number, y: number, z: number, r: number): void => { f.bola(cor, [r, r * 0.95, r], [x, y, z], undefined, 20); for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; f.bola(cor, [r * 0.26, r * (0.18 + 0.08 * Math.sin(i * 2.7)), r * 0.24], [x + Math.cos(a) * r * 0.86, y - r * 0.56, z + Math.sin(a) * r * 0.86], undefined, 8); } };
    const topo = rara ? 0.36 : 0.13;
    if (rara) { bola(P.capivaraPelo, -0.15, -0.17, 0.02, 0.2); bola(P.chaveiroPistache, 0.16, -0.16, 0.02, 0.2); bola(P.morango, 0, 0.1, 0.02, 0.21); } else bola(P.morango, 0, -0.14, 0, 0.29);
    const C: P3 = rara ? [0, 0.1, 0.02] : [0, -0.14, 0], r = rara ? 0.21 : 0.29;
    for (let i = 0; i < (rara ? 16 : 12); i++) { const q = naCasca(C, [r, r, r], i * 2.4, 0.35 + 0.85 * ((i * 0.618) % 1), 0.004); f.peca(new THREE.CapsuleGeometry(0.0125, 0.036, 2, 5), [P.fabricBlue, P.gold, P.chaveiroPistache, 0xffffff][i % 4], q.onde, [q.giro[0], q.giro[1], i * 1.3]); }
    if (!rara) { // o rostinho
      rosto(f, C, [r, r, r], { ax: 0.34, ay: 0.0, tam: 0.036, by: -0.24, bx: 0.62 }); f.tubo(P.chaveiroOlho, [[-0.04, -0.19, 0.287], [0, -0.208, 0.288], [0.04, -0.19, 0.287]], 0.0075, 6, 4);
    }
    f.bola(P.cerejaDoMano, [0.075, 0.072, 0.075], [0.0, topo - 0.03, 0.05], undefined, 14); f.bola(0xffffff, [0.018, 0.018, 0.01], [-0.025, topo, 0.115], undefined, 6); f.tubo(P.leafDark, [[0, topo + 0.03, 0.05], [0.03, topo + 0.1, 0.05], [0.09, topo + 0.13, 0.05]], 0.0095, 5, 4);
    return { topo };
  },

  bebito: (f, rara, _lado, ouro) => {
    // de perfil: é o lado que se vê pendurado
    const baixo = new THREE.Shape(); baixo.moveTo(-0.5, -0.36); baixo.lineTo(0.5, -0.36); baixo.quadraticCurveTo(0.56, -0.34, 0.55, -0.22); baixo.quadraticCurveTo(0.53, -0.08, 0.34, -0.06); baixo.lineTo(-0.42, -0.04); baixo.quadraticCurveTo(-0.56, -0.08, -0.55, -0.24); baixo.quadraticCurveTo(-0.55, -0.35, -0.5, -0.36);
    f.chapa(P.bebitoAzulCeu, baixo, 0.44, 0.06);
    const alto = new THREE.Shape(); alto.moveTo(-0.38, -0.08); alto.quadraticCurveTo(-0.36, 0.17, -0.22, 0.2); alto.lineTo(0.08, 0.2); alto.quadraticCurveTo(0.2, 0.18, 0.31, -0.08); alto.closePath();
    f.chapa(P.bebitoAzulCeu, alto, 0.36, 0.05);
    const teto = new THREE.Shape(); teto.moveTo(-0.345, 0.115); teto.quadraticCurveTo(-0.31, 0.205, -0.21, 0.212); teto.lineTo(0.08, 0.212); teto.quadraticCurveTo(0.165, 0.2, 0.225, 0.115); teto.closePath(); f.chapa(P.bebitoCreme, teto, 0.375, 0.05);
    for (const s of [-1, 1]) {
      const v = (a: number, b: number, c: number, d: number): THREE.Shape => { const h = new THREE.Shape(); h.moveTo(a, -0.045); h.lineTo(b, -0.045); h.lineTo(d, 0.07); h.lineTo(c, 0.07); h.closePath(); return h; };
      f.chapa(P.chaveiroVidro, v(-0.36, -0.08, -0.34, -0.08), 0.014, 0.003, [0, 0, s * 0.181]); f.chapa(P.chaveiroVidro, v(-0.035, 0.26, -0.035, 0.205), 0.014, 0.003, [0, 0, s * 0.181]);
      f.peca(new THREE.BoxGeometry(0.98, 0.024, 0.012), P.bebitoCromo, [0, -0.215, s * 0.222]); f.peca(new THREE.CapsuleGeometry(0.01, 0.055, 2, 5).rotateZ(Math.PI / 2), P.bebitoCromo, [-0.02, -0.12, s * 0.226]);
      f.bola(P.bebitoFarol, [0.03, 0.056, 0.056], [0.545, -0.18, s * 0.13], undefined, 12); f.bola(P.bebitoLanterna, [0.024, 0.045, 0.04], [-0.55, -0.19, s * 0.14], undefined, 10);
    }
    for (const x of [-0.565, 0.565]) f.peca(new THREE.CapsuleGeometry(0.028, 0.34, 3, 8).rotateX(Math.PI / 2), P.bebitoCromo, [x, -0.32, 0]);
    if (rara) { f.peca(new THREE.BoxGeometry(0.075, 0.026, 0.4), P.bebitoLacoRosa, [-0.07, 0.255, 0]); for (const s of [-1, 1]) f.peca(new THREE.BoxGeometry(0.075, 0.3, 0.02), P.bebitoLacoRosa, [-0.07, 0.1, s * 0.196]); lacinho(f, P.bebitoLacoRosa, [-0.07, 0.3, 0.08], 0.21); }
    const rodas = (raiz: THREE.Group): void => {
      const r = new Forja(ouro); r.torno(P.bebitoPneu, [[0.0, -0.05], [0.085, -0.055], [0.135, -0.05], [0.148, -0.03], [0.148, 0.03], [0.135, 0.05], [0.085, 0.055], [0, 0.05]], 18, undefined, [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) { r.peca(new THREE.RingGeometry(0.075, 0.098, 18), P.bebitoBandaBranca, [0, 0, s * 0.0565], [s < 0 ? Math.PI : 0, 0, 0]); r.bola(P.bebitoCromo, [0.066, 0.066, 0.026], [0, 0, s * 0.05], undefined, 10); for (let i = 0; i < 4; i++) r.bola(P.bebitoChassi, [0.013, 0.013, 0.01], [Math.cos(i * 1.571) * 0.042, Math.sin(i * 1.571) * 0.042, s * 0.07], undefined, 6); }
      const m = new THREE.InstancedMesh(r.geometria(), toon(0xffffff, { corPorVertice: true }), 4); m.name = 'rodas'; m.userData.onde = [[-0.32, 0.2], [0.33, 0.2], [-0.32, -0.2], [0.33, -0.2]]; m.userData.y = -0.36; m.frustumCulled = false; raiz.add(m); girarRodas(m, 0);
    };
    return { topo: rara ? 0.27 : 0.25, extra: rodas };
  },

  'meio-coracao': (f, rara, lado) => {
    // um coração partido em ziguezague: o Ari leva uma metade e o Renan a outra; no retrato aparecem as duas
    const L = 0.46, quebra: Array<[number, number]> = [[0, 0.2], [0.075, 0.09], [-0.065, -0.03], [0.07, -0.16], [-0.04, -0.29], [0, -0.46]];
    const metade = (s: 1 | -1): THREE.Shape => {
      const h = new THREE.Shape(); h.moveTo(0, -L); h.bezierCurveTo(s * L * 0.35, -L * 0.62, s * L, -L * 0.22, s * L, L * 0.3); h.bezierCurveTo(s * L, L * 0.86, s * L * 0.26, L * 0.98, 0, L * 0.44);
      for (const [x, y] of quebra.slice(1, -1)) h.lineTo(x, y);
      h.closePath(); return h;
    };
    const letra = (qual: 'A' | 'R', x: number): void => {
      const h = new THREE.Shape(), t = 0.034;
      if (qual === 'A') { h.moveTo(-0.1, -0.13); h.lineTo(-0.1 + t * 1.2, -0.13); h.lineTo(-0.03, -0.045); h.lineTo(0.03, -0.045); h.lineTo(0.1 - t * 1.2, -0.13); h.lineTo(0.1, -0.13); h.lineTo(0.022, 0.13); h.lineTo(-0.022, 0.13); h.closePath(); const o = new THREE.Path(); o.moveTo(-0.018, -0.005); o.lineTo(0.018, -0.005); o.lineTo(0, 0.07); o.closePath(); h.holes.push(o); }
      else { h.moveTo(-0.085, -0.13); h.lineTo(-0.085 + t, -0.13); h.lineTo(-0.085 + t, -0.025); h.lineTo(-0.02, -0.025); h.lineTo(0.05, -0.13); h.lineTo(0.092, -0.13); h.lineTo(0.026, -0.018); h.bezierCurveTo(0.1, 0.0, 0.1, 0.13, 0, 0.13); h.lineTo(-0.085, 0.13); h.closePath(); const o = new THREE.Path(); o.moveTo(-0.05, 0.012); o.lineTo(-0.05, 0.095); o.lineTo(0, 0.095); o.bezierCurveTo(0.05, 0.095, 0.05, 0.012, 0, 0.012); o.closePath(); h.holes.push(o); }
      for (const s of [-1, 1]) f.chapa(P.chaveiroCoracaoVivo, h, 0.03, 0.005, [x, 0.03, s * 0.088], [0, s < 0 ? Math.PI : 0, 0], [0.95, 0.95, 1]);
    };
    const abre = lado ? 0 : 0.045;
    for (const s of [-1, 1] as const) {
      if (lado === 'ari' && s === 1) continue; if (lado === 'renan' && s === -1) continue;
      const x = lado ? -s * 0.2 : s * abre;
      f.chapa(P.chaveiroCoracao, metade(s), 0.17, 0.035, [x, 0, 0], undefined, [0.93, 0.93, 1]);
      // o reflexo de esmalte no alto da curva
      for (const z of [-1, 1]) f.tubo(P.chaveiroCoracaoVivo, [[x + s * 0.36, 0.2, z * 0.082], [x + s * 0.33, 0.29, z * 0.083], [x + s * 0.24, 0.335, z * 0.082]], 0.017, 6, 5);
      // cada um leva a inicial do outro
      if (rara) letra(s === -1 ? 'R' : 'A', x + s * 0.235); else for (const z of [-1, 1]) f.chapa(P.chaveiroCoracaoVivo, coracao(0.075), 0.03, 0.006, [x + s * 0.235, 0.05, z * 0.084]);
    }
    return { topo: 0.36 };
  },

  cogumelo: (f, rara, _lado, ouro) => {
    const chapeu = rara ? P.cogumeloDaNoite : P.cogumeloChapeu, pinta = rara ? P.cogumeloDaNoiteClaro : 0xffffff, C: P3 = [0, -0.1, 0], R: P3 = [0.42, 0.36, 0.4];
    f.torno(rara ? P.cogumeloDaNoitePe : P.cogumeloPe, [[0, -0.6], [0.2, -0.6], [0.245, -0.52], [0.225, -0.36], [0.185, -0.2], [0.19, -0.1]], 22);
    f.torno(rara ? P.cogumeloDaNoiteClaro : P.cogumeloPe, [[0.14, -0.13], [0.3, -0.165], [0.4, -0.14]], 26); // as lâminas de baixo
    const cap = new Forja(ouro), alvo = rara && !ouro ? cap : f;
    alvo.peca(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), chapeu, C, undefined, R); alvo.peca(new THREE.TorusGeometry(0.4, 0.034, 8, 28).rotateX(Math.PI / 2), chapeu, [0, -0.148, 0], undefined, [1.02, 1, 0.97]);
    for (const [ax, ay, t] of [[0, 0.62, 0.085], [0.95, 0.42, 0.07], [-0.9, 0.35, 0.075], [1.9, 0.7, 0.08], [-2.0, 0.55, 0.07], [3.0, 0.4, 0.085], [0.5, 1.15, 0.06], [-0.55, 0.12, 0.04], [0.42, 0.1, 0.042]] as const) { const q = naCasca(C, R, ax, ay, 0.002); alvo.bola(pinta, [t, t, 0.02], q.onde, q.giro, 12); }
    rosto(f, [0, -0.38, 0], [0.225, 0.3, 0.225], { ax: 0.42, ay: 0.04, tam: 0.034, by: -0.2, bx: 0.8 }); f.tubo(P.chaveiroOlho, [[-0.035, -0.425, 0.222], [0, -0.445, 0.226], [0.035, -0.425, 0.222]], 0.0075, 6, 4);
    f.bola(P.castorFolha, [0.09, 0.012, 0.045], [0.2, -0.585, 0.12], [0, -0.5, 0.35], 10);
    const acende = (raiz: THREE.Group): void => { const m = new THREE.Mesh(cap.geometria(), acesoPorVertice()); m.name = 'chapeu-aceso'; raiz.add(m); halos(raiz, P.cogumeloDaNoite, [[0, -0.05, 0.12, 1.25]], 'halo'); };
    return { topo: 0.26, extra: rara && !ouro ? acende : undefined };
  },

  'chave-do-chale': (f) => {
    // a chave antiga: a cabeça é um coração vazado, os dentes têm um coraçãozinho recortado
    const pontos: P3[] = []; for (let i = 0; i < 28; i++) { const t = (i / 28) * Math.PI * 2; pontos.push([0.0165 * 16 * Math.sin(t) ** 3, -0.02 + 0.0165 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 0]); }
    const volta = new THREE.CatmullRomCurve3(pontos.map((q) => new THREE.Vector3(...q)), true); f.peca(new THREE.TubeGeometry(volta, 60, 0.052, 9, true), P.ouroDeJoia);
    f.chapa(P.chaveiroCoracao, coracao(0.115), 0.07, 0.022, [0, -0.0, 0]); for (const z of [-1, 1]) f.bola(P.chaveiroCoracaoVivo, [0.022, 0.014, 0.008], [-0.055, 0.045, z * 0.036], [0, 0, 0.5], 8);
    for (const [y, r, t] of [[-0.33, 0.085, 0.03], [-0.385, 0.066, 0.024]] as const) f.peca(new THREE.TorusGeometry(r * 0.72, t, 8, 18).rotateX(Math.PI / 2), P.ouroDeJoia, [0, y, 0]);
    f.peca(new THREE.CylinderGeometry(0.043, 0.043, 0.66, 12), P.ouroDeJoia, [0, -0.66, 0]); f.bola(P.ouroDeJoia, [0.058, 0.05, 0.058], [0, -0.99, 0], undefined, 12);
    const dente = new THREE.Shape(); dente.moveTo(0, 0.12); dente.lineTo(0.21, 0.12); dente.lineTo(0.21, 0.045); dente.lineTo(0.15, 0.045); dente.lineTo(0.15, -0.02); dente.lineTo(0.235, -0.02); dente.lineTo(0.235, -0.12); dente.lineTo(0, -0.12); dente.closePath(); f.chapa(P.ouroDeJoia, dente, 0.06, 0.01, [0.02, -0.83, 0]);
    // a etiqueta de madeira do chalé, amarrada na cabeça da chave
    const casa = new THREE.Shape(); casa.moveTo(-0.13, -0.14); casa.lineTo(0.13, -0.14); casa.lineTo(0.13, 0.03); casa.lineTo(0.0, 0.17); casa.lineTo(-0.13, 0.03); casa.closePath(); f.chapa(P.wood, casa, 0.05, 0.01, [-0.24, -0.5, 0.05], [0, 0, 0.16]);
    for (const z of [0.082, 0.018]) f.chapa(P.chaveiroCoracao, coracao(0.055), 0.012, 0.003, [-0.236, -0.53, z], [0, 0, 0.16]); f.tubo(P.chaleTelhaVinho, [[-0.21, -0.36, 0.05], [-0.18, -0.26, 0.06], [-0.13, -0.2, 0.03]], 0.014, 6, 5);
    return { topo: 0.17, extra: (raiz) => halos(raiz, P.chaveiroOuroClaro, [[-0.23, 0.12, 0.1, 0.2], [0.2, -0.05, 0.1, 0.16], [0.06, -0.62, 0.1, 0.18]], 'faiscas') };
  },
};

/** as rodinhas do Bebito rodam com o balanço (quem chama é o corpo) */
export function girarRodas(m: THREE.InstancedMesh, giro: number): void {
  _q.setFromEuler(_e.set(0, 0, -giro));
  (m.userData.onde as Array<[number, number]>).forEach(([x, z], i) => m.setMatrixAt(i, _m.makeRotationFromQuaternion(_q).setPosition(x, m.userData.y as number, z)));
  m.instanceMatrix.needsUpdate = true;
}

/** a faísca de quatro pontas, que vira sempre para a câmera */
let geoDaFaisca: THREE.BufferGeometry | null = null;
function faisca(): THREE.BufferGeometry {
  if (geoDaFaisca) return geoDaFaisca;
  const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.085 : 0.5; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); } s.closePath();
  const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, 0.5);
  return (geoDaFaisca = g);
}

/** um lote de brilhos (o `halo` macio do cogumelo ou as `faiscas` do ouro): a força de cada um é a cor da cópia */
function halos(raiz: THREE.Group, cor: number, onde: ReadonlyArray<readonly [number, number, number, number]>, nome: 'halo' | 'faiscas'): void {
  const m = new THREE.InstancedMesh(nome === 'faiscas' ? faisca() : new THREE.PlaneGeometry(1, 1), brilhoEmLote(cor, nome === 'faiscas' ? 0.95 : 0.55), onde.length);
  m.name = nome; m.userData.semSombra = true; m.frustumCulled = false; m.renderOrder = 3;
  onde.forEach(([x, y, z, t], i) => { m.setMatrixAt(i, new THREE.Matrix4().makeScale(t, t, t).setPosition(x, y, z)); m.setColorAt(i, _c.setScalar(nome === 'faiscas' ? 0.7 : 1)); });
  raiz.add(m);
}

/** o mosquetão, os elos e a argola da figura, do metal da raridade; a origem é o ponto preso no cós */
function corrente(ficha: FichaDeChaveiro): THREE.Mesh {
  const metal = ficha.raridade === 'comum' ? P.chaveiroAco : ficha.raridade === 'rara' ? P.chaveiroRose : P.chaveiroOuro, f = new Forja(false);
  f.peca(new THREE.TorusGeometry(0.1, 0.027, 7, 20), metal, [0, -0.09, 0], undefined, [0.86, 1.12, 1]); f.bola(metal, [0.04, 0.032, 0.04], [0, -0.215, 0], undefined, 8);
  for (let i = 0; i < 3; i++) f.peca(new THREE.TorusGeometry(0.044, 0.0155, 6, 12), metal, [0, -0.272 - i * 0.066, 0], [0, i % 2 ? Math.PI / 2 : 0, 0], [0.8, 1.15, 1]);
  f.peca(new THREE.TorusGeometry(0.066, 0.019, 6, 16), metal, [0, -COMPRIMENTO_DA_CORRENTE + 0.045, 0], [0, Math.PI / 2, 0]);
  return new THREE.Mesh(f.geometria(), toon(0xffffff, { corPorVertice: true }));
}

/** as geometrias já forjadas (o chaveiro de cada um é uma malha nova, mas a forja é uma vez só) */
const forjadas = new Map<string, { geo: THREE.BufferGeometry; montada: Montada }>();

/**
 * UM CHAVEIRO PRONTO, na unidade da figura (quem pendura dá a escala). `quem` só importa para a metade do coração: o
 * Ari leva a esquerda, o Renan a direita, e sem ninguém (o retrato do painel) vêm as duas.
 */
export function chaveiro(id: string, quem: string | null = null): THREE.Group {
  const ficha = chaveiroPorId(id), raiz = new THREE.Group();
  if (!ficha) return raiz;
  const lado = ficha.figura === 'meio-coracao' && (quem === 'ari' || quem === 'renan') ? quem : null, chave = `${id}|${lado ?? ''}`, ouro = ficha.raridade === 'dourada';
  let pronta = forjadas.get(chave);
  if (!pronta) {
    const f = new Forja(ouro), montada = FIGURA[ficha.figura](f, ficha.raridade === 'rara', lado, ouro);
    pronta = { geo: f.geometria().translate(0, -montada.topo - 0.02, -(montada.z ?? 0)), montada }; forjadas.set(chave, pronta);
  }
  const elos = new THREE.Group(), pingente = new THREE.Group(), figura = new THREE.Mesh(pronta.geo, toon(0xffffff, { corPorVertice: true }));
  raiz.name = 'chaveiro'; raiz.userData.chaveiro = id; elos.name = 'corrente'; pingente.name = 'pingente'; pingente.position.y = -COMPRIMENTO_DA_CORRENTE;
  elos.add(corrente(ficha), pingente); pingente.add(figura); raiz.add(elos);
  if (pronta.montada.extra) { const g = new THREE.Group(); g.position.set(0, -pronta.montada.topo - 0.02, -(pronta.montada.z ?? 0)); pronta.montada.extra(g); pingente.add(g); }
  if (ouro) { if (!pronta.geo.boundingBox) pronta.geo.computeBoundingBox(); const b = pronta.geo.boundingBox!, l = b.max.x - b.min.x, a = b.max.y - b.min.y; halos(pingente, P.chaveiroOuroClaro, [[b.min.x + l * 0.2, b.max.y - a * 0.22, b.max.z + 0.05, 0.24], [b.max.x - l * 0.16, b.max.y - a * 0.42, b.max.z + 0.05, 0.18], [b.min.x + l * 0.36, b.min.y + a * 0.2, b.max.z + 0.05, 0.2]], 'faiscas'); }
  // quanto a figura tem de costas e de comprido: o corpo usa para ela não entrar na coxa nem na saia
  pronta.geo.computeBoundingBox(); raiz.userData.costas = -pronta.geo.boundingBox!.min.z; raiz.userData.comprido = -pronta.geo.boundingBox!.min.y;
  raiz.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = !o.userData.semSombra; });
  return raiz;
}
