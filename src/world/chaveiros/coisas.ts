import * as THREE from 'three';
import { acesoPorVertice, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import type { CoisaDoJogo } from '../chaveirosData';
import { Forja, coracao, girarRodas, halos, naCasca, rosto, type Monta, type P3 } from './forja';

/**
 * A SEGUNDA LEVA DOS CHAVEIROS, pedida pelo Renan (2026-12-24): o Cinnamoroll, o frisbee e as coisas do jogo de vocês. A
 * rara sempre conta uma coisinha a mais do lugar de onde ela vem: a roda acende, a barraca é a da noite na clareira, o
 * orelhão toca. As cores são as da peça de verdade.
 */

/** retângulo de quina redonda, centrado */
function cantos(l: number, a: number, r: number): THREE.Shape {
  const s = new THREE.Shape(), x = l / 2, y = a / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
/** um disco em pé, olhando para o `+Z` */
const disco = (r: number, h: number, gomos = 24): THREE.BufferGeometry => new THREE.CylinderGeometry(r, r, h, gomos).rotateX(Math.PI / 2);
/** a mesma casca vista por dentro */
function avesso(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = geo.toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) for (const q of [p, n]) { a.fromBufferAttribute(q, i + 1); b.fromBufferAttribute(q, i + 2); q.setXYZ(i + 1, b.x, b.y, b.z); q.setXYZ(i + 2, a.x, a.y, a.z); }
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return g;
}
/** o que gira quando se anda: um lote com o nome que o corpo procura (`ChaveiroNaCintura`) */
function giram(raiz: THREE.Group, geo: THREE.BufferGeometry, onde: ReadonlyArray<readonly [number, number]>, y: number): void {
  const m = new THREE.InstancedMesh(geo, toon(0xffffff, { corPorVertice: true }), onde.length);
  m.name = 'rodas'; m.userData.onde = onde; m.userData.y = y; m.frustumCulled = false; raiz.add(m); girarRodas(m, 0);
}
/** o que acende: a mesma pintura, sem sombra nenhuma */
function aceso(raiz: THREE.Group, f: Forja): void { const m = new THREE.Mesh(f.geometria(), acesoPorVertice()); m.name = 'aceso'; raiz.add(m); }
/** a nuvem: as bolotas brancas com a barriga azulada */
function nuvem(f: Forja, x: number, y: number, z: number, e: number): void {
  const cor = (_x: number, h: number): number => (h < y - 0.06 * e ? P.chaveiroNuvemFundo : P.chaveiroNuvem);
  for (const [dx, dy, dz, r] of [[0, 0.04, 0, 0.2], [-0.2, -0.01, 0.03, 0.15], [0.21, 0, 0.02, 0.16], [-0.36, -0.05, 0, 0.1], [0.37, -0.05, 0, 0.105], [0.08, 0.02, 0.13, 0.14], [-0.1, 0, -0.12, 0.14]] as const) f.bola(cor, [r * e, r * 0.86 * e, r * e], [x + dx * e, y + dy * e, z + dz * e], undefined, 11);
}
const sorriso = (f: Forja, y: number, z: number, l = 0.045, r = 0.0085, x = 0): void => { f.tubo(P.chaveiroOlho, [[x - l, y, z - 0.006], [x, y - l * 0.55, z], [x + l, y, z - 0.006]], r, 8, 4); };

/** o ângulo da curva do coração a `k` do caminho (0 a 1): a curva anda devagar na ponta e no vão, e os pontos se amontoavam ali */
const noCoracao = ((): ((k: number) => number) => {
  const N = 240, em = (t: number): [number, number] => [16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)], soma = [0];
  for (let i = 1; i <= N; i++) { const [a, b] = em(((i - 1) / N) * Math.PI * 2), [c, d] = em((i / N) * Math.PI * 2); soma.push(soma[i - 1] + Math.hypot(c - a, d - b)); }
  return (k) => { const alvo = k * soma[N]; let i = 1; while (i < N && soma[i] < alvo) i++; return ((i - (soma[i] - alvo) / (soma[i] - soma[i - 1])) / N) * Math.PI * 2; };
})();

export const COISAS: Record<CoisaDoJogo, Monta> = {
  cinnamoroll: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.4, 0.33, 0.33], W = P.chaveiroCinna;
    f.bola(W, R, C, undefined, 28);
    // as orelhonas: na comum elas caem dos lados; voando, abrem para cima
    for (const s of [-1, 1]) {
      const p: P3[] = rara ? [[s * 0.14, 0.17, -0.05], [s * 0.42, 0.33, -0.05], [s * 0.7, 0.34, -0.05], [s * 0.98, 0.16, -0.03]] : [[s * 0.14, 0.17, -0.05], [s * 0.42, 0.31, -0.03], [s * 0.6, 0.12, -0.01], [s * 0.63, -0.3, 0.03]];
      f.rolo(W, p, 0.085, 0.142, 20, 16);
    }
    for (const s of [-1, 1]) {
      const q = naCasca(C, R, s * 0.46, -0.04); f.bola(P.chaveiroCinnaOlho, [0.05, 0.072, 0.024], q.onde, q.giro, 14);
      const b = naCasca(C, R, s * 0.46 - 0.05, 0.05, 0.02); f.bola(0xffffff, [0.018, 0.02, 0.01], b.onde, b.giro, 8);
      const k = naCasca(C, R, s * 0.78, -0.3, 0.002); f.bola(P.chaveiroBlush, [0.066, 0.042, 0.014], k.onde, k.giro, 12);
    }
    for (const s of [-1, 1]) f.tubo(P.chaveiroOlho, [[0, -0.1, 0.319], [s * 0.012, -0.121, 0.318], [s * 0.038, -0.122, 0.316], [s * 0.055, -0.1, 0.313]], 0.0085, 10, 5);
    // o corpinho, as patinhas e o rabo enrolado de canela
    f.bola(W, [0.225, 0.22, 0.19], [0, -0.44, 0], undefined, 20);
    for (const s of [-1, 1]) { f.bola(W, [0.062, 0.1, 0.066], [s * 0.2, -0.38, 0.1], [0.5, 0, s * 0.7], 10); f.bola(W, [0.085, 0.066, 0.115], [s * 0.115, rara ? -0.6 : -0.635, 0.1], undefined, 12); }
    f.tubo(W, Array.from({ length: 16 }, (_, i): P3 => { const a = i * 0.62, r = 0.022 + i * 0.0076; return [-0.29 + Math.cos(a) * r, -0.47 + Math.sin(a) * r, -0.05]; }), 0.034, 34, 8);
    f.bola(P.chaveiroNuvemFundo, [0.022, 0.022, 0.012], [-0.29, -0.47, -0.012], undefined, 8);
    if (rara) nuvem(f, 0, -0.72, 0.02, 1.05);
    return { topo: 0.33, z: rara ? -0.07 : 0 }; // (a voadora vai um dedo à frente: de colo, a nuvem entrava na perna)
  },

  frisbee: (f, rara) => {
    // o disco de frente: a beira virada, as canaletas e o coração dos dois lados
    f.torno(P.frisbee, [[0, -0.05], [0.3, -0.045], [0.4, -0.035], [0.45, 0], [0.4, 0.035], [0.3, 0.045], [0, 0.05]], 40, undefined, [Math.PI / 2, 0, 0]);
    for (const z of [-1, 1]) {
      f.peca(new THREE.TorusGeometry(0.405, 0.022, 7, 40), P.chaveiroPena, [0, 0, z * 0.026]);
      for (const r of [0.315, 0.27]) f.peca(new THREE.TorusGeometry(r, 0.0085, 5, 36), P.chaveiroFrisbeeSulco, [0, 0, z * 0.046]);
      f.peca(disco(0.215, 0.02, 30), P.chaveiroPena, [0, 0, z * 0.046]); f.chapa(P.chaveiroCoracao, coracao(0.115), 0.03, 0.008, [0, -0.005, z * 0.062]);
    }
    if (rara) for (const s of [-1, 1]) {
      // a asinha: três penas de cada camada, abrindo para cima
      for (const [i, [a, l, x, y]] of ([[0.35, 0.36, 0.44, 0.13], [0.72, 0.33, 0.46, 0.06], [1.1, 0.27, 0.45, 0]] as const).entries()) f.bola(i === 2 ? P.chaveiroNuvemFundo : P.chaveiroPena, [0.095, l * 0.66, 0.036], [s * (x + Math.sin(a) * l * 0.42), y + Math.cos(a) * l * 0.42, -0.02 + i * 0.02], [0, 0, -s * a], 14);
      f.bola(P.chaveiroPena, [0.08, 0.1, 0.045], [s * 0.46, 0.03, 0.02], [0, 0, -s * 0.5], 12);
    }
    return { topo: 0.44 };
  },

  'roda-gigante': (f, rara, _lado, ouro) => {
    // os cavaletes e a base ficam; o aro (com as gôndolas) gira quando se anda
    for (const z of [-1, 1]) for (const s of [-1, 1]) f.tubo(P.rodaVermelho, [[0, 0, z * 0.13], [s * 0.15, -0.3, z * 0.145], [s * 0.27, -0.57, z * 0.16]], 0.026, 6, 7, 0.032);
    f.chapa(P.rodaMosaicoClaro, cantos(0.72, 0.085, 0.035), 0.4, 0.014, [0, -0.6, 0]); f.chapa(P.rodaVermelho, cantos(0.62, 0.04, 0.018), 0.34, 0.008, [0, -0.655, 0]);
    for (const z of [-1, 1]) f.bola(P.gold, [0.055, 0.055, 0.026], [0, 0, z * 0.165], undefined, 14);
    f.chapa(P.chaveiroCoracao, coracao(0.062), 0.022, 0.005, [0, -0.6, 0.205]);
    const gira = (raiz: THREE.Group): void => {
      const r = new Forja(ouro);
      for (const z of [-0.06, 0.06]) { r.peca(new THREE.TorusGeometry(0.42, 0.021, 6, 40), P.metalWhite, [0, 0, z]); r.peca(new THREE.TorusGeometry(0.24, 0.013, 5, 28), P.rodaVermelho, [0, 0, z]); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; r.peca(new THREE.CylinderGeometry(0.0105, 0.0105, 0.41, 5), P.metalWhite, [Math.cos(a) * 0.21, Math.sin(a) * 0.21, z], [0, 0, a - Math.PI / 2]); } }
      r.peca(disco(0.075, 0.2, 18), P.rodaVermelho);
      const cores = [P.metalWhite, P.chaveiroBlush, P.metalWhite, P.chaveiroPatinho, P.metalWhite, P.chaveiroNuvemFundo, P.metalWhite, P.chaveiroPistache];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * 0.43, y = Math.sin(a) * 0.43; r.bola(cores[i], [0.078, 0.078, 0.095], [x, y, 0], undefined, 12); r.peca(new THREE.TorusGeometry(0.078, 0.013, 5, 14), P.rodaVermelho, [x, y, 0], [0, 0, a]); }
      if (rara) for (let i = 0; i < 16; i++) { const a = (i + 0.5) * Math.PI / 8; r.bola(P.luzDoPortao, [0.022, 0.022, 0.022], [Math.cos(a) * 0.335, Math.sin(a) * 0.335, 0.075], undefined, 6); }
      giram(raiz, r.geometria(), [[0, 0]], 0);
      if (rara) halos(raiz, P.luzDoPortao, Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + 0.39; return [Math.cos(a) * 0.335, Math.sin(a) * 0.335, 0.12, 0.24] as const; }), 'halo');
    };
    return { topo: 0.5, extra: gira };
  },

  patim: (f, rara, _lado, ouro) => {
    const corpo = rara ? P.patinsGeloBota : P.chaveiroPatim, claro = rara ? P.patinsGelo : P.chaveiroPatimClaro, sola = rara ? P.patinsGeloRoda : P.lojaPatinsCoral;
    // a bota de perfil, com o bico para a direita
    const b = new THREE.Shape(); b.moveTo(-0.3, -0.24); b.lineTo(0.32, -0.24); b.quadraticCurveTo(0.42, -0.23, 0.41, -0.12); b.quadraticCurveTo(0.39, 0.0, 0.2, 0.03); b.quadraticCurveTo(0.09, 0.06, 0.08, 0.2); b.lineTo(0.08, 0.34); b.lineTo(-0.26, 0.35); b.quadraticCurveTo(-0.25, 0.16, -0.31, 0.02); b.quadraticCurveTo(-0.36, -0.12, -0.3, -0.24);
    f.chapa(corpo, b, 0.27, 0.06);
    const cano = new THREE.Shape(); cano.moveTo(-0.285, 0.34); cano.lineTo(0.105, 0.32); cano.quadraticCurveTo(0.13, 0.38, 0.11, 0.44); cano.lineTo(-0.27, 0.46); cano.quadraticCurveTo(-0.31, 0.4, -0.285, 0.34); f.chapa(claro, cano, 0.3, 0.035);
    f.chapa(sola, cantos(0.74, 0.07, 0.03), 0.27, 0.014, [0.045, -0.262, 0]); f.bola(claro, [0.13, 0.115, 0.13], [0.3, -0.135, 0], undefined, 16);
    for (const s of [-1, 1]) {
      f.chapa(P.chaveiroCoracao, coracao(0.072), 0.02, 0.005, [-0.12, 0.05, s * 0.138]);
      for (let i = 0; i < 4; i++) f.bola(P.bebitoCromo, [0.015, 0.015, 0.012], [0.085 + i * 0.032 * (i < 2 ? 0.2 : 1), 0.29 - i * 0.082, s * 0.095], undefined, 7);
    }
    for (let i = 0; i < 4; i++) f.tubo(P.chaveiroPena, [[0.075 + i * 0.03 * (i < 2 ? 0.3 : 1), 0.29 - i * 0.082, -0.1], [0.118 + i * 0.034 * (i < 2 ? 0.3 : 1), 0.31 - i * 0.078, 0], [0.075 + i * 0.03 * (i < 2 ? 0.3 : 1), 0.29 - i * 0.082, 0.1]], 0.014, 8, 5);
    if (rara) {
      const l = new THREE.Shape(); l.moveTo(-0.36, -0.52); l.lineTo(0.4, -0.52); l.quadraticCurveTo(0.56, -0.51, 0.55, -0.37); l.lineTo(0.505, -0.37); l.quadraticCurveTo(0.5, -0.455, 0.4, -0.455); l.lineTo(-0.36, -0.455); l.closePath(); f.chapa(P.aeroAluminio, l, 0.045, 0.01);
      for (const x of [-0.2, 0.26]) { f.peca(new THREE.CylinderGeometry(0.03, 0.045, 0.17, 10), P.bebitoCromo, [x, -0.375, 0]); f.chapa(P.bebitoCromo, cantos(0.2, 0.03, 0.012), 0.2, 0.006, [x, -0.302, 0]); }
      return { topo: 0.43, z: 0 };
    }
    for (const x of [-0.18, 0.26]) f.peca(new THREE.BoxGeometry(0.075, 0.09, 0.2), P.bebitoCromo, [x, -0.32, 0]); f.bola(P.patinsDeGeloSalto, [0.055, 0.05, 0.055], [0.43, -0.3, 0], undefined, 10);
    return {
      topo: 0.43,
      extra: (raiz) => { const r = new Forja(ouro); r.torno(P.lojaPatinsCoral, [[0, -0.045], [0.07, -0.05], [0.105, -0.035], [0.11, 0], [0.105, 0.035], [0.07, 0.05], [0, 0.045]], 18, undefined, [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { r.peca(disco(0.05, 0.012, 14), P.chaveiroPena, [0, 0, s * 0.05]); r.bola(P.bebitoCromo, [0.018, 0.018, 0.012], [0, 0, s * 0.058], undefined, 7); for (let i = 0; i < 3; i++) r.bola(P.lojaPatinsCoral, [0.011, 0.011, 0.008], [Math.cos(i * 2.094) * 0.034, Math.sin(i * 2.094) * 0.034, s * 0.057], undefined, 6); } giram(raiz, r.geometria(), [[-0.18, 0.12], [0.26, 0.12], [-0.18, -0.12], [0.26, -0.12]], -0.4); },
    };
  },

  xadrez: (f, rara, _lado, ouro) => {
    const cavalo = rara || ouro, cor = rara ? P.xadrezPanoEscuro : P.xadrezClaro, friso = cavalo ? P.xadrezDourado : P.xadrezEscuro;
    f.torno(cor, [[0, -0.66], [0.3, -0.66], [0.325, -0.62], [0.32, -0.56], [0.27, -0.52], [0.25, -0.47], [0.2, -0.42], [0.17, -0.36], [0, -0.36]], 32);
    f.peca(new THREE.TorusGeometry(0.262, 0.02, 7, 32).rotateX(Math.PI / 2), friso, [0, -0.505, 0]); f.peca(new THREE.TorusGeometry(0.318, 0.014, 6, 32).rotateX(Math.PI / 2), friso, [0, -0.6, 0]);
    if (!cavalo) {
      f.torno(cor, [[0.17, -0.38], [0.125, -0.24], [0.105, -0.1], [0.13, -0.03], [0.21, 0], [0.215, 0.03], [0.12, 0.055], [0, 0.06]], 28);
      const C: P3 = [0, 0.24, 0], R: P3 = [0.24, 0.24, 0.24]; f.bola(cor, R, C, undefined, 26); rosto(f, C, R, { ax: 0.4, ay: 0.06, tam: 0.036, by: -0.22, bx: 0.72 }); sorriso(f, 0.185, 0.236, 0.035, 0.0075);
      return { topo: 0.47 };
    }
    const c = new THREE.Shape(); c.moveTo(0.19, -0.42); c.bezierCurveTo(0.24, -0.2, 0.33, 0.1, 0.19, 0.31); c.quadraticCurveTo(0.15, 0.37, 0.09, 0.385); c.lineTo(0.055, 0.5); c.lineTo(-0.025, 0.38); c.quadraticCurveTo(-0.13, 0.33, -0.19, 0.24); c.lineTo(-0.35, 0.09);
    c.quadraticCurveTo(-0.41, 0.02, -0.36, -0.045); c.quadraticCurveTo(-0.31, -0.09, -0.25, -0.05); c.quadraticCurveTo(-0.17, 0.0, -0.085, -0.005); c.quadraticCurveTo(-0.02, -0.03, -0.055, -0.13); c.quadraticCurveTo(-0.17, -0.25, -0.19, -0.42); c.closePath();
    f.chapa(cor, c, 0.24, 0.06);
    // a crina em gomos, as orelhas, o olho e a rédea dourada
    const costas = new THREE.CubicBezierCurve(new THREE.Vector2(0.19, -0.42), new THREE.Vector2(0.24, -0.2), new THREE.Vector2(0.33, 0.1), new THREE.Vector2(0.19, 0.31));
    for (let i = 0; i < 8; i++) { const q = costas.getPoint(0.36 + (i / 7) * 0.62); f.bola(friso, [0.07, 0.085, 0.09], [q.x + 0.05, q.y + 0.01, 0], [0, 0, 0.1 + i * 0.07], 12); }
    f.bola(friso, [0.06, 0.05, 0.075], [0.115, 0.385, 0], [0, 0, 0.5], 12); f.bola(friso, [0.05, 0.075, 0.06], [-0.045, 0.375, 0], [0, 0, 0.9], 12);
    for (const s of [-1, 1]) {
      f.peca(new THREE.ConeGeometry(0.05, 0.13, 8), cor, [0.035, 0.44, s * 0.065], [s * 0.18, 0, 0.1]);
      f.bola(0xffffff, [0.036, 0.034, 0.014], [-0.1, 0.19, s * 0.118], undefined, 12); f.bola(P.chaveiroOlho, [0.023, 0.026, 0.012], [-0.107, 0.188, s * 0.127], undefined, 10); f.bola(P.chaveiroOlho, [0.014, 0.018, 0.012], [-0.335, 0.025, s * 0.1], undefined, 7);
      f.tubo(friso, [[-0.24, 0.17, s * 0.1], [-0.245, 0.06, s * 0.13], [-0.22, -0.045, s * 0.1]], 0.013, 8, 5); f.tubo(friso, [[-0.24, 0.07, s * 0.126], [-0.08, 0.08, s * 0.13], [0.1, 0.2, s * 0.115]], 0.011, 8, 5);
    }
    return { topo: 0.4, z: 0 };
  },

  barraca: (f, rara) => {
    // o cantinho da clareira: a ilha de grama, a barraca laranja e um pinheirinho
    const chao = rara ? P.pinheiroAltoMeio : P.leafMid;
    f.torno(P.chaleTerraDeVaso, [[0, -0.62], [0.2, -0.6], [0.42, -0.5], [0.5, -0.42]], 26); f.torno(chao, [[0.5, -0.43], [0.52, -0.39], [0.48, -0.345], [0, -0.335]], 30);
    const C: P3 = [-0.04, -0.345, 0], R: P3 = [0.37, 0.48, 0.34], porta = (x: number, y: number): number => ((x - C[0]) / 0.17) ** 2 + ((y + 0.345) / 0.33) ** 2;
    f.peca(new THREE.SphereGeometry(1, 44, 18, 0, Math.PI * 2, 0, Math.PI / 2), (x, y, z) => (z > 0.05 && porta(x, y) < 1 ? P.barracaInterna : y < -0.23 ? P.barracaCinza : P.barracaLaranja), C, undefined, R);
    for (const s of [-1, 1]) f.tubo(P.barracaVareta, Array.from({ length: 9 }, (_, i): P3 => { const a = (i / 8) * Math.PI, k = Math.cos(a); return [C[0] + k * 0.262 * 1.02, C[1] + Math.sin(a) * 0.49, k * s * 0.242 * 1.02]; }), 0.0125, 20, 5);
    // a beira da porta e a aba enrolada do lado
    f.tubo(P.barracaCorda, Array.from({ length: 11 }, (_, i): P3 => { const a = (i / 10) * Math.PI, x = Math.cos(a) * 0.172, y = Math.sin(a) * 0.33; return [C[0] + x, C[1] + y, Math.sqrt(Math.max(0.02, 1 - (x / 0.37) ** 2 - (y / 0.48) ** 2)) * 0.352]; }), 0.017, 30, 6);
    f.tubo(P.barracaLaranja, [[C[0] - 0.185, -0.33, 0.31], [C[0] - 0.19, -0.18, 0.285], [C[0] - 0.15, -0.06, 0.255]], 0.028, 8, 7);
    f.peca(new THREE.CylinderGeometry(0.022, 0.028, 0.1, 7), P.chaleToraEscura, [0.36, -0.3, -0.12]); for (const [y, r] of [[-0.2, 0.125], [-0.1, 0.1], [-0.01, 0.07]] as const) f.peca(new THREE.ConeGeometry(r, 0.16, 9), rara ? P.leafDark : P.pinheiroAltoClaro, [0.36, y, -0.12]);
    for (const [x, z, t] of [[0.3, 0.27, 0.04], [0.22, 0.34, 0.028], [-0.4, 0.2, 0.035]] as const) f.bola(P.chalePedra, [t, t * 0.7, t], [x, -0.325, z], undefined, 7);
    if (!rara) { for (const [x, z, c] of [[0.13, 0.4, P.florDaMataRosa], [0.05, 0.43, P.florDaMataAmarela], [-0.28, 0.35, P.florDaMataBranca]] as const) { for (let i = 0; i < 5; i++) f.bola(c, [0.017, 0.011, 0.017], [x + Math.cos(i * 1.257) * 0.022, -0.31, z + Math.sin(i * 1.257) * 0.022], undefined, 6); f.bola(P.gold, [0.012, 0.012, 0.012], [x, -0.305, z], undefined, 6); } return { chato: 0.7, topo: 0.15 }; }
    // de noite: a lua, as estrelas e a lanterna acesa lá dentro
    const lua = new THREE.Shape(); lua.absarc(0, 0, 0.12, 0.75, 5.53, false); lua.absarc(0.075, 0, 0.088, 5.05, 1.23, true); f.chapa(P.chaveiroPatinho, lua, 0.045, 0.01, [0.33, 0.2, 0.02], [0, 0, 0.5]);
    f.tubo(P.bebitoCromo, [[0, 0.16, 0], [0.18, 0.27, 0], [0.31, 0.29, 0.01]], 0.011, 8, 5);
    return {
      topo: 0.17,
      extra: (raiz) => {
        const l = new Forja(false), g = new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2); l.peca(g, (_x, y) => (y > -0.14 ? P.luzDaLanterna : P.aboboraPolpaAcesa), [C[0], -0.34, 0.25], [0.1, 0, 0], [0.155, 0.315, 0.1]); aceso(raiz, l);
        halos(raiz, P.luzDaLanterna, [[C[0], -0.13, 0.5, 0.5], [0.33, 0.2, 0.1, 0.42], [-0.34, 0.16, 0.02, 0.16], [-0.18, 0.3, -0.05, 0.12], [0.12, 0.38, 0, 0.13]], 'halo');
      },
    };
  },

  'vaga-lumes': (f, rara, _lado, ouro) => {
    // a tampa rosa, o fundo de grama e os pontinhos; o vidro vai à parte
    f.torno(P.poteTampa, [[0, 0.3], [0.25, 0.3], [0.272, 0.315], [0.272, 0.4], [0.25, 0.425], [0, 0.43]], 28); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; f.bola(P.poteTampa, [0.015, 0.045, 0.015], [Math.cos(a) * 0.272, 0.357, Math.sin(a) * 0.272], undefined, 6); }
    f.torno(P.leafDark, [[0, -0.47], [0.26, -0.47], [0.29, -0.42], [0.27, -0.36], [0, -0.33]], 24);
    for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.05 + 0.19 * ((i * 0.7549) % 1), h = (rara ? 0.1 : 0.16) + 0.13 * ((i * 0.37) % 1); f.peca(new THREE.ConeGeometry(0.018, h, 5), i % 3 ? P.leafMid : P.leafLight, [Math.cos(a) * r, -0.34 + h / 2, Math.sin(a) * r], [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]); }
    if (!rara) { f.tubo(P.gravetoMarrom, [[-0.12, -0.34, 0.02], [-0.03, -0.12, -0.03], [0.1, 0.1, 0.02]], 0.016, 8, 6, 0.01); f.bola(P.leafLight, [0.05, 0.012, 0.026], [0.05, 0.03, 0.02], [0, 0, 0.8], 8); }
    f.tubo(P.chaveiroCoracao, [[-0.24, 0.235, 0.1], [0, 0.225, 0.268], [0.24, 0.235, 0.1]], 0.016, 14, 6); for (const s of [-1, 1]) { f.peca(new THREE.TorusGeometry(0.044, 0.013, 6, 14), P.chaveiroCoracao, [s * 0.046, 0.235, 0.28], [0, 0, s * 0.4], [1.2, 0.85, 1]); f.tubo(P.chaveiroCoracao, [[0, 0.225, 0.28], [s * 0.04, 0.16, 0.29], [s * 0.05, 0.1, 0.292]], 0.012, 5, 5); }
    const pontos: P3[] = rara
      ? Array.from({ length: 16 }, (_, i): P3 => { const t = noCoracao(i / 16); const x = 0.0132 * 16 * Math.sin(t) ** 3; return [x, -0.03 + 0.0132 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), Math.sqrt(0.33 ** 2 - x * x) + 0.012]; }) // (rente ao vidro, por fora: por trás dele o brilho morre)
      : [[-0.12, 0.08, 0.08], [0.13, -0.05, 0.1], [0.02, -0.17, 0.12], [-0.13, -0.13, -0.02], [0.08, 0.13, -0.05]];
    return {
      topo: 0.43,
      extra: (raiz) => {
        const vidro = new THREE.Mesh(new THREE.LatheGeometry(([[0, -0.52], [0.26, -0.52], [0.32, -0.47], [0.33, -0.4], [0.33, 0.14], [0.31, 0.22], [0.25, 0.27], [0.25, 0.31]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 32), toon(rara ? P.poteVidroDaNoite : P.poteVidroDoChaveiro, { opacity: rara ? 0.5 : 0.36 })); vidro.name = 'vidro'; vidro.renderOrder = 1; vidro.userData.semSombra = true; raiz.add(vidro);
        const l = new Forja(false); for (const q of pontos) l.bola(P.vagaLume, rara ? [0.026, 0.026, 0.026] : [0.034, 0.034, 0.034], q, undefined, 9); aceso(raiz, l); raiz.children[raiz.children.length - 1].renderOrder = 2;
        if (!ouro) halos(raiz, P.vagaLumeBrilho, pontos.map((q) => [q[0], q[1], q[2] + 0.03, rara ? 0.2 : 0.34] as const), 'halo');
      },
    };
  },

  radinho: (f, rara) => {
    f.chapa(P.radinhoCorpo, cantos(0.92, 0.54, 0.09), 0.27, 0.045, [0, -0.12, 0]); f.chapa(P.radinhoPainel, cantos(0.8, 0.42, 0.05), 0.02, 0.006, [0, -0.12, 0.137]);
    // o alto-falante de anéis, o mostrador com a agulha e os dois botões
    f.peca(disco(0.165, 0.02, 28), P.radinhoGrade, [-0.19, -0.13, 0.15]); for (const r of [0.05, 0.095, 0.14]) f.peca(new THREE.TorusGeometry(r, 0.011, 5, 26), P.radinhoCromo, [-0.19, -0.13, 0.163]); f.peca(new THREE.TorusGeometry(0.17, 0.018, 7, 30), P.radinhoCromo, [-0.19, -0.13, 0.152]);
    f.chapa(rara ? P.radinhoMostradorAceso : P.radinhoMostrador, cantos(0.31, 0.12, 0.025), 0.022, 0.005, [0.19, -0.03, 0.153]); for (let i = 0; i < 7; i++) f.peca(new THREE.BoxGeometry(0.007, i % 3 ? 0.026 : 0.044, 0.006), P.radinhoGrade, [0.075 + i * 0.038, -0.005, 0.167]); f.peca(new THREE.BoxGeometry(0.01, 0.095, 0.008), P.radinhoAgulha, [0.225, -0.03, 0.169]);
    for (const x of [0.1, 0.27]) { f.peca(disco(0.058, 0.05, 18), P.radinhoBotao, [x, -0.2, 0.165]); f.peca(new THREE.BoxGeometry(0.011, 0.05, 0.012), P.radinhoCorpoEscuro, [x, -0.182, 0.192]); }
    f.bola(rara ? P.radinhoLedAceso : P.radinhoLedApagado, [0.015, 0.015, 0.01], [0.33, -0.115, 0.153], undefined, 8);
    // a alça de couro por cima e a antena esticada
    f.tubo(P.radinhoAlca, [[-0.4, 0.1, 0], [-0.37, 0.27, 0], [-0.15, 0.32, 0], [0.15, 0.32, 0], [0.37, 0.27, 0], [0.4, 0.1, 0]], 0.032, 26, 8); for (const s of [-1, 1]) f.peca(disco(0.045, 0.3, 14), P.radinhoCromo, [s * 0.4, 0.09, 0]);
    f.tubo(P.radinhoCromo, [[0.34, 0.14, -0.1], [0.44, 0.34, -0.1], [0.53, 0.52, -0.1]], 0.014, 6, 6, 0.009); f.bola(P.radinhoAgulha, [0.024, 0.024, 0.024], [0.535, 0.53, -0.1], undefined, 8);
    for (const x of [-0.3, 0.3]) f.peca(new THREE.CapsuleGeometry(0.028, 0.14, 3, 8).rotateX(Math.PI / 2), P.radinhoPe, [x, -0.4, 0]);
    if (!rara) return { topo: 0.35 };
    const nota = (x: number, y: number, z: number, e: number, cor: number): void => { f.bola(cor, [0.055 * e, 0.042 * e, 0.034 * e], [x, y, z], [0, 0, 0.4], 12); f.peca(new THREE.CylinderGeometry(0.012 * e, 0.012 * e, 0.2 * e, 6), cor, [x + 0.046 * e, y + 0.1 * e, z]); f.tubo(cor, [[x + 0.046 * e, y + 0.2 * e, z], [x + 0.1 * e, y + 0.15 * e, z], [x + 0.11 * e, y + 0.08 * e, z]], 0.017 * e, 7, 6, 0.008 * e); };
    nota(-0.5, 0.2, 0.06, 1.15, P.chaveiroNota); nota(-0.36, 0.42, 0.03, 0.9, P.chaveiroPatinho); nota(0.24, 0.42, 0.08, 1, P.chaveiroCinnaOlho);
    f.tubo(P.bebitoCromo, [[-0.42, 0.12, 0.04], [-0.47, 0.17, 0.05], [-0.5, 0.2, 0.05]], 0.009, 4, 4); f.tubo(P.bebitoCromo, [[-0.3, 0.3, 0.02], [-0.35, 0.36, 0.03], [-0.36, 0.41, 0.03]], 0.009, 4, 4); f.tubo(P.bebitoCromo, [[0.2, 0.31, 0.03], [0.23, 0.36, 0.07], [0.24, 0.41, 0.07]], 0.009, 4, 4);
    return { topo: 0.35, extra: (raiz) => halos(raiz, P.radinhoMostradorAceso, [[0.19, -0.03, 0.26, 0.36]], 'halo') };
  },

  abobora: (f, rara, _lado, ouro) => {
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + Math.PI / 2; f.bola(i % 2 ? P.abobora : P.aboboraClara, [0.2, 0.33, 0.2], [Math.cos(a) * 0.235, -0.08, Math.sin(a) * 0.2], undefined, 16); }
    f.bola(P.aboboraFunda, [0.3, 0.3, 0.27], [0, -0.08, 0], undefined, 16);
    const acende = rara && !ouro, cara = acende ? new Forja(false) : f, cor = acende ? P.aboboraPolpaAcesa : P.aboboraOco;
    const tri = (l: number): THREE.Shape => { const s = new THREE.Shape(); s.moveTo(-l, -l * 0.7); s.quadraticCurveTo(0, -l * 0.95, l, -l * 0.7); s.quadraticCurveTo(l * 0.5, l * 0.3, 0, l * 0.95); s.quadraticCurveTo(-l * 0.5, l * 0.3, -l, -l * 0.7); return s; };
    for (const s of [-1, 1]) cara.chapa(cor, tri(0.078), 0.12, 0.004, [s * 0.155, 0.02, 0.35], [0, s * 0.36, -s * 0.12]);
    cara.chapa(cor, tri(0.034), 0.1, 0.003, [0, -0.085, 0.385]);
    const boca = new THREE.Shape(); boca.moveTo(-0.21, -0.125); boca.quadraticCurveTo(0, -0.225, 0.21, -0.125); boca.quadraticCurveTo(0.14, -0.29, 0.055, -0.3); boca.lineTo(0.055, -0.245); boca.lineTo(-0.04, -0.245); boca.lineTo(-0.04, -0.305); boca.quadraticCurveTo(-0.15, -0.285, -0.21, -0.125); cara.chapa(cor, boca, 0.14, 0.004, [0, 0, 0.345]);
    if (!acende) for (const s of [-1, 1]) f.bola(P.chaveiroBlush, [0.05, 0.034, 0.014], [s * 0.285, -0.1, 0.302], [0, s * 0.75, 0], 10);
    f.tubo(P.aboboraFolha, [[0.05, 0.22, 0.05], [0.18, 0.31, 0.08], [0.27, 0.25, 0.11], [0.24, 0.18, 0.15]], 0.012, 12, 5);
    if (!rara) { f.tubo(P.aboboraCabinho, [[0, 0.18, 0], [0.0, 0.29, 0], [0.05, 0.36, 0.01]], 0.056, 8, 8, 0.036); f.bola(P.aboboraFolha, [0.12, 0.018, 0.078], [-0.13, 0.25, 0.07], [0.3, 0.4, 0.3], 12); return { topo: 0.36 }; }
    // o chapéu de bruxa, com a ponta caída e a fivela
    const H = 0.085; // (o chapéu pousa por cima dos gomos)
    f.torno(P.chaveiroFitilho, [[0, 0.17], [0.36, 0.185], [0.375, 0.2], [0.36, 0.215], [0.215, 0.225]], 30, [0, H, 0], [0.06, 0, -0.08]);
    f.tubo(P.chaveiroFitilho, [[0.01, 0.2 + H, 0], [0.02, 0.36 + H, -0.005], [0.03, 0.5 + H, -0.01], [0.1, 0.62 + H, -0.01], [0.21, 0.62 + H, 0]], 0.215, 18, 18, 0.03);
    f.torno(P.aboboraClara, [[0.2, 0.22], [0.216, 0.225], [0.205, 0.285], [0.19, 0.29]], 28, [0.015, H, 0], [0.06, 0, -0.08]); f.chapa(P.gold, cantos(0.1, 0.08, 0.015), 0.03, 0.006, [0.035, 0.255 + H, 0.212], [0.02, 0, -0.08]);
    return { topo: 0.66, z: 0, extra: acende ? (raiz) => { aceso(raiz, cara); halos(raiz, P.aboboraVela, [[0, -0.09, 0.52, 0.62]], 'halo'); } : undefined };
  },

  arepita: (f, rara) => {
    // as duas metades tostadas e o queijo escorrendo no meio, com a carinha na de cima
    const tostada = (x: number, y: number, z: number): number => (Math.sin(x * 23 + 1.2) * Math.cos(y * 21 - 0.6) + Math.sin(z * 17 + x * 9) * 0.5 > 0.62 ? P.arepaMarca : P.arepaDourada);
    f.bola((x, y, z) => (y > 0.08 ? tostada(x, z, y) : P.arepaMilho), [0.42, 0.18, 0.4], [0, 0.06, 0], undefined, 30); f.bola((x, y, z) => (y < -0.33 ? tostada(x, z, y) : P.arepaMilho), [0.42, 0.17, 0.4], [0, -0.27, 0], undefined, 30);
    f.torno(P.arepaQueijo, [[0, -0.165], [0.39, -0.165], [0.43, -0.125], [0.42, -0.075], [0.36, -0.05], [0, -0.05]], 34);
    for (const [a, l] of [[0.35, 0.13], [0.95, 0.085], [1.75, 0.15], [2.35, 0.09], [2.85, 0.12], [4.2, 0.12], [5.3, 0.1]] as const) { const x = Math.cos(a) * 0.415, z = Math.sin(a) * 0.395; f.peca(new THREE.CapsuleGeometry(0.044, l, 4, 9), P.arepaQueijo, [x, -0.14 - l / 2, z]); f.bola(P.arepaQueijo, [0.053, 0.053, 0.053], [x, -0.14 - l, z], undefined, 9); }
    f.bola(P.fabricRed, [0.1, 0.03, 0.06], [-0.3, -0.045, 0.27], [0, -0.7, 0], 12); f.bola(P.leafLight, [0.13, 0.02, 0.07], [0.27, -0.045, 0.29], [0.1, 0.7, 0], 12);
    const C: P3 = [0, 0.06, 0], R: P3 = [0.42, 0.18, 0.4]; for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.26, 0.16); f.bola(P.chaveiroOlho, [0.036, 0.048, 0.02], q.onde, [0, s * 0.26, 0], 12); f.bola(0xffffff, [0.012, 0.014, 0.008], [q.onde[0] - 0.012, q.onde[1] + 0.018, q.onde[2] + 0.017], undefined, 7); const k = naCasca(C, R, s * 0.46, -0.02, 0.003); f.bola(P.chaveiroBlush, [0.045, 0.027, 0.012], k.onde, [0, s * 0.46, 0], 10); }
    sorriso(f, 0.063, 0.408, 0.035);
    if (!rara) return { topo: 0.24 };
    // a bandeirinha da Tia Liz no palito
    f.peca(new THREE.CylinderGeometry(0.013, 0.013, 0.42, 7), P.wood, [0.16, 0.38, -0.02]); f.bola(P.gold, [0.024, 0.024, 0.024], [0.16, 0.6, -0.02], undefined, 8);
    for (const [i, c] of [P.venezuelaAmarelo, P.venezuelaAzul, P.venezuelaVermelho].entries()) f.peca(new THREE.BoxGeometry(0.3, 0.062, 0.02, 8, 1, 1), c, [0.32, 0.53 - i * 0.062, -0.02], [0, 0.12, 0]);
    for (let i = 0; i < 5; i++) { const a = Math.PI * (0.2 + 0.15 * i); for (const s of [-1, 1]) f.bola(0xffffff, [0.0085, 0.0085, 0.005], [0.32 + Math.cos(a) * 0.055, 0.448 + Math.sin(a) * 0.027, -0.02 + s * 0.013], undefined, 6); }
    return { topo: 0.24 };
  },

  brigadeiro: (f, rara, _lado, ouro) => {
    const cor = rara ? P.chaveiroCocoRalado : ouro ? P.arepaDourada : P.brigadeiro, forminha = rara ? P.gold : P.chaveiroPapel, C: P3 = [0, 0.02, 0], R: P3 = [0.32, 0.31, 0.32];
    f.bola(cor, R, C, undefined, 28);
    // o granulado (ou o coco ralado), deitado na casca, longe da carinha
    for (let i = 0; i < 84; i++) { const ax = i * 2.4, ay = -0.3 + 1.7 * ((i * 0.7549) % 1), lado = Math.atan2(Math.sin(ax), Math.cos(ax)); if (Math.abs(lado) < 0.86 && ay < 0.5) continue; const q = naCasca(C, R, ax, ay, 0.004); f.peca(new THREE.CapsuleGeometry(rara ? 0.0095 : 0.0135, rara ? 0.06 : 0.044, 2, 5), rara ? (i % 3 ? 0xffffff : P.arepaQueijo) : (i % 3 ? P.chocolate : P.patinsDeGeloSola), q.onde, [q.giro[0], q.giro[1], i * 1.3]); }
    // a forminha pregueada: cada prega é um gomo
    const pregas = 26, alto = 0.33, pos: number[] = []; const v = (i: number, topo: boolean): P3 => { const a = (i / (pregas * 2)) * Math.PI * 2, r = (topo ? 0.42 : 0.24) * (i % 2 ? 1.045 : 0.955); return [Math.cos(a) * r, topo ? -0.03 + (i % 2 ? 0.02 : 0) : -0.03 - alto, Math.sin(a) * r]; };
    for (let i = 0; i < pregas * 2; i++) { const a = v(i, false), b = v(i + 1, false), c = v(i + 1, true), d = v(i, true); pos.push(...a, ...d, ...c, ...a, ...c, ...b, ...a, ...c, ...d, ...a, ...b, ...c); pos.push(0, -0.355, 0, ...a, ...b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); f.peca(g, forminha);
    if (!rara) for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.36, 0.16); f.bola(P.chaveiroPena, [0.058, 0.07, 0.016], q.onde, q.giro, 14); }
    rosto(f, C, [R[0] + 0.012, R[1] + 0.012, R[2] + 0.012], { ax: 0.35, ay: 0.155, tam: rara ? 0.042 : 0.036, by: -0.02, bx: 0.7 }); f.tubo(rara ? P.chaveiroOlho : P.chaveiroPena, [[-0.04, 0.035, 0.318], [0, 0.012, 0.326], [0.04, 0.035, 0.318]], 0.0085, 8, 4);
    if (rara) { f.peca(new THREE.CylinderGeometry(0.016, 0.024, 0.13, 7), P.patinsDeGeloSalto, [0, 0.37, 0.02]); f.bola(P.patinsDeGeloSalto, [0.036, 0.03, 0.036], [0, 0.435, 0.02], undefined, 9); for (let i = 0; i < 4; i++) f.peca(new THREE.ConeGeometry(0.014, 0.045, 5), P.patinsDeGeloSalto, [Math.cos(i * 1.571) * 0.034, 0.435, 0.02 + Math.sin(i * 1.571) * 0.034], [Math.sin(i * 1.571) * 1.1, 0, -Math.cos(i * 1.571) * 1.1]); return { topo: 0.46 }; }
    return { topo: 0.33 };
  },

  aviao: (f, rara) => {
    // de perfil, gordinho, com o bico para a direita: a barriga coral, a faixa e a cauda da WMB
    const corpo = (_x: number, y: number): number => (y < -0.105 ? P.aeroCoral : P.aeroTaxi);
    f.peca(new THREE.LatheGeometry(([[0, -0.52], [0.05, -0.51], [0.115, -0.42], [0.175, -0.28], [0.205, -0.1], [0.205, 0.2], [0.185, 0.36], [0.12, 0.48], [0.05, 0.53], [0, 0.535]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 30).rotateZ(-Math.PI / 2), corpo, [0, 0, 0], undefined, [1, 1.05, 1]);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) f.bola(P.chaveiroVidro, [0.026, 0.032, 0.012], [-0.25 + i * 0.092, 0.055, s * 0.193], undefined, 9);
      f.bola(P.chaveiroVidro, [0.055, 0.036, 0.02], [0.385, 0.075, s * 0.122], [0, s * 0.55, -0.25], 10);
      // a asa, a turbina com o anel e o coração da companhia
      const a = new THREE.Shape(); a.moveTo(-0.13, 0); a.lineTo(0.13, 0); a.quadraticCurveTo(0.02, 0.26, -0.1, 0.42); a.quadraticCurveTo(-0.17, 0.44, -0.2, 0.4); a.closePath(); f.chapa(P.aeroAco, a, 0.045, 0.012, [0.03, -0.075, s * 0.15], [s * (Math.PI / 2 - 0.12), 0, 0], [1, 1, 1]);
      f.peca(new THREE.CapsuleGeometry(0.062, 0.09, 5, 14).rotateZ(Math.PI / 2), P.aeroMarca, [0.05, -0.165, s * 0.28]); f.peca(new THREE.TorusGeometry(0.056, 0.013, 6, 18).rotateY(Math.PI / 2), P.bebitoCromo, [0.14, -0.165, s * 0.28]);
      const e = new THREE.Shape(); e.moveTo(-0.06, 0); e.lineTo(0.07, 0); e.lineTo(-0.03, 0.17); e.lineTo(-0.1, 0.17); e.closePath(); f.chapa(P.aeroMarca, e, 0.03, 0.008, [-0.42, 0.06, s * 0.05], [s * Math.PI / 2, 0, 0]);
    }
    const cauda = new THREE.Shape(); cauda.moveTo(-0.5, 0.05); cauda.lineTo(-0.22, 0.14); cauda.quadraticCurveTo(-0.34, 0.22, -0.4, 0.4); cauda.quadraticCurveTo(-0.45, 0.43, -0.53, 0.41); cauda.closePath(); f.chapa(P.aeroMarca, cauda, 0.055, 0.014);
    for (const z of [-1, 1]) f.chapa(P.aeroCoral, coracao(0.066), 0.014, 0.003, [-0.425, 0.25, z * 0.03]);
    if (rara) { nuvem(f, -0.02, -0.4, 0.0, 1.15); nuvem(f, 0.5, -0.2, 0.18, 0.5); nuvem(f, -0.52, -0.13, 0.2, 0.42); }
    return { topo: 0.21 };
  },

  orelhao: (f, rara, _lado, ouro) => {
    const eixo = new THREE.Vector3(0, -0.36, 0.93).normalize(), corte = 1.2, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eixo), E: P3 = [0.84, 1.05, 0.88];
    const casca = (r: number): THREE.BufferGeometry => new THREE.SphereGeometry(r, 36, 18, 0, Math.PI * 2, corte, Math.PI - corte).applyQuaternion(q);
    f.peca(casca(0.48), P.aeroCoral, [0, 0.02, 0], undefined, E); f.peca(avesso(casca(0.462)), P.arepaCrua, [0, 0.02, 0], undefined, E);
    f.peca(new THREE.TorusGeometry(0.471 * Math.sin(corte), 0.024, 8, 40).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), eixo)).translate(eixo.x * 0.471 * Math.cos(corte), eixo.y * 0.471 * Math.cos(corte), eixo.z * 0.471 * Math.cos(corte)), P.aeroCoral, [0, 0.02, 0], undefined, E);
    // a haste e o pé
    f.peca(new THREE.CylinderGeometry(0.04, 0.046, 0.5, 12), P.aeroAluminio, [0, -0.58, -0.17]); f.torno(P.aeroGrafite, [[0, -0.05], [0.17, -0.05], [0.18, -0.02], [0.15, 0.02], [0, 0.03]], 22, [0, -0.83, -0.17]);
    // o aparelho: o visor, as teclas, o gancho e o fio enrolado
    f.chapa(P.aeroMarca, cantos(0.32, 0.42, 0.05), 0.12, 0.02, [0.03, 0.0, -0.13]); f.chapa(P.aeroTelaClara, cantos(0.2, 0.07, 0.015), 0.014, 0.003, [0.06, 0.13, -0.064]);
    for (let i = 0; i < 9; i++) f.bola(P.aeroTaxi, [0.02, 0.017, 0.012], [0.005 + (i % 3) * 0.055, 0.045 - Math.floor(i / 3) * 0.052, -0.065], undefined, 7);
    const t: P3[] = rara ? [[-0.21, 0.02, 0.1], [-0.15, -0.09, 0.17], [-0.13, -0.24, 0.16]] : [[-0.1, 0.14, -0.03], [-0.09, 0.02, 0.0], [-0.1, -0.12, -0.03]];
    f.tubo(P.aeroPreto, t, 0.028, 10, 9); for (const i of [0, 2]) f.bola(P.aeroPreto, [0.048, 0.04, 0.042], t[i], undefined, 12);
    f.tubo(P.aeroGrafite, Array.from({ length: 26 }, (_, i): P3 => { const k = i / 25, a = i * 1.9; return [t[2][0] + (0.05 - t[2][0]) * k + Math.cos(a) * 0.016, t[2][1] - Math.sin(k * Math.PI) * 0.13 + (-0.18 - t[2][1]) * k, t[2][2] + (-0.07 - t[2][2]) * k + Math.sin(a) * 0.016]; }), 0.0085, 60, 4);
    if (!rara) { f.chapa(P.aeroPlaca, coracao(0.06), 0.02, 0.004, [0, 0.4, 0.29], [-0.75, 0, 0]); return { topo: 0.52 }; }
    // tocando: os risquinhos em volta e as ondas do gancho
    for (const s of [-1, 1]) for (const [a, l] of [[0.7, 0.09], [1.02, 0.13], [1.34, 0.09]] as const) f.peca(new THREE.CapsuleGeometry(0.02, l, 4, 8), P.aeroPlaca, [s * Math.sin(a) * 0.56, 0.02 + Math.cos(a) * 0.62, 0.04], [0, 0, -a * s]);
    return { topo: 0.52, extra: ouro ? undefined : (raiz) => halos(raiz, P.aeroPlaca, [[0, 0.02, -0.05, 0.75]], 'halo') };
  },

  'six-seven': (f, rara) => {
    // o "six seven" do Gatito: o 6 azul e o 7 amarelo, gordinhos, de mãos dadas
    const r = 0.092;
    f.rolo(P.gatitosAzul, [[-0.1, 0.34, 0], [-0.29, 0.25, 0], [-0.41, 0.03, 0], [-0.42, -0.18, 0]], r, r, 18, 14); f.peca(new THREE.TorusGeometry(0.17, r, 14, 34), P.gatitosAzul, [-0.25, -0.17, 0]);
    f.rolo(P.gatitosAmarelo, [[0.06, 0.3, 0], [0.24, 0.3, 0], [0.48, 0.3, 0]], r, r, 8, 14); f.rolo(P.gatitosAmarelo, [[0.42, 0.34, 0], [0.34, 0.08, 0], [0.25, -0.12, 0], [0.18, -0.4, 0]], r, r, 16, 14);
    // o reflexo de esmalte nos dois
    f.tubo(P.chaveiroPena, [[-0.2, 0.325, 0.083], [-0.32, 0.225, 0.085], [-0.395, 0.08, 0.087]], 0.014, 12, 6); f.tubo(P.chaveiroPena, [[0.1, 0.33, 0.085], [0.24, 0.332, 0.087], [0.36, 0.33, 0.085]], 0.014, 8, 6);
    f.bola(P.chaveiroCoracao, [0.045, 0.045, 0.045], [-0.02, 0.02, 0.03], undefined, 10); f.chapa(P.chaveiroCoracao, coracao(0.085), 0.09, 0.025, [-0.02, 0.06, 0]);
    if (!rara) { for (const s of [-1, 1]) { f.bola(P.chaveiroOlho, [0.02, 0.028, 0.014], [-0.25 + s * 0.055, -0.325, 0.09], undefined, 9); } sorriso(f, -0.355, 0.094, 0.022, 0.007, -0.25); return { topo: 0.38 }; }
    // na rara, o 6 é o próprio Gatito: a cara no buraco do número, as orelhas em cima e as patinhas fazendo o gesto
    f.bola((x) => (x < -0.27 ? P.gatitoCaramelo : P.gatitoCreme), [0.15, 0.145, 0.13], [-0.25, -0.17, 0.035], undefined, 20);
    for (const s of [-1, 1]) {
      f.peca(new THREE.ConeGeometry(0.06, 0.1, 9), s < 0 ? P.gatitoCaramelo : P.gatitoChocolate, [-0.25 + s * 0.1, -0.03, 0.09], [0.15, 0, -s * 0.35], [1, 1, 0.6]);
      f.bola(P.gatitoBordado, [0.019, 0.026, 0.012], [-0.25 + s * 0.052, -0.155, 0.16], undefined, 9); f.bola(P.chaveiroBlush, [0.024, 0.015, 0.008], [-0.25 + s * 0.09, -0.205, 0.148], undefined, 8);
      f.peca(new THREE.TorusGeometry(0.036, 0.0065, 5, 16), P.gatitoOculos, [-0.25 + s * 0.052, -0.155, 0.17]);
      f.bola(s < 0 ? P.gatitoCaramelo : P.gatitoCreme, [0.058, 0.058, 0.045], [s < 0 ? -0.5 : 0.02, s < 0 ? -0.05 : -0.17, 0.1], undefined, 12);
    }
    f.bola(P.gatitoLingua, [0.014, 0.01, 0.01], [-0.25, -0.19, 0.167], undefined, 7); sorriso(f, -0.212, 0.164, 0.02, 0.0055, -0.25);
    f.tubo(P.gatitoChocolate, [[0.24, -0.3, -0.07], [0.42, -0.36, -0.08], [0.5, -0.24, -0.07], [0.45, -0.14, -0.05]], 0.036, 14, 8, 0.028);
    return { topo: 0.38 };
  },
};
