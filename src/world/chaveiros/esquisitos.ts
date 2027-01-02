import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import type { FiguraEsquisita } from '../chaveirosData';
import { ESQUISITICES } from './esquisitices';
import { Forja, naCasca, type Monta, type P3 } from './forja';

/**
 * OS ESQUISITOS, a coleção do avesso (`docs/O-AVESSO.md`). Os quatro primeiros são pedido do Renan (2027-01-01): os dois
 * adoram a Drooling Capy e a Bunni (@droolingcapy), um casal de desenho: ele é a capivara babona, ela a coelha de orelha
 * enorme. E os dois na versão RAINHA e BOBO DA CORTE ("Humour me jester!" / "Yez my queen", a segunda imagem que ele mandou). São
 * desenho de caneta, e por isso têm o traço preto em volta (`Forja.contorno`).
 */
const T = 0.021;
/** o risco de caneta pousado na casca: os pontos são ângulos [para o lado, para cima] */
const risco = (f: Forja, C: P3, R: P3, pontos: ReadonlyArray<readonly [number, number]>, r = 0.0165): void => { f.tubo(P.capyTraco, pontos.map(([a, b]) => naCasca(C, R, a, b, 0.004).onde), r, pontos.length * 5, 6); for (const q of [pontos[0], pontos[pontos.length - 1]]) f.bola(P.capyTraco, [r, r, r], naCasca(C, R, q[0], q[1], 0.004).onde, undefined, 8); };
const ponto = (f: Forja, C: P3, R: P3, cor: number, a: number, b: number, r: number, chato = 0.5): void => { const q = naCasca(C, R, a, b, 0.002); f.bola(cor, [r, r * 1.1, r * chato], q.onde, q.giro, 10); };
/** uma forma estofada: a silhueta com a borda bem redonda e a luz correndo lisa por ela */
function estofada(f: Forja, cor: number, pontos: ReadonlyArray<readonly [number, number]>, grossura: number, bisel: number, onde: P3 = [0, 0, 0], passos = 4, degraus = 4): void {
  const c = new THREE.CatmullRomCurve3(pontos.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal'), s = new THREE.Shape(c.getPoints(pontos.length * passos).map((p) => new THREE.Vector2(p.x, p.y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, grossura - bisel * 2), bevelEnabled: true, bevelSize: bisel, bevelOffset: -bisel, bevelThickness: bisel, bevelSegments: degraus, curveSegments: 1 }).translate(0, 0, -(grossura - bisel * 2) / 2);
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); const liso = mergeVertices(g, 1e-4); liso.computeVertexNormals(); f.peca(liso, cor, onde);
}
/** o corpinho dos dois: um trapézio estofado, com o toco de braço em cima e o pezinho em bico embaixo (enterrados nele, para o traço só sair na ponta) */
function corpo(f: Forja, cor: number, y: number, l: number, maoNoPeito = false): void {
  // (uma bola empurrada para virar caixa, mais larga em cima: a silhueta extrudada dobrava sobre si mesma nos cantos)
  const g = new THREE.SphereGeometry(1, 28, 16), p = g.attributes.position, q = (k: number, e: number): number => Math.sign(k) * Math.abs(k) ** e;
  for (let i = 0; i < p.count; i++) { const Y = p.getY(i), c = Math.sqrt(Math.max(0, 1 - Y * Y)), x = c > 1e-6 ? p.getX(i) / c : 0, z = c > 1e-6 ? p.getZ(i) / c : 0, m = Math.max(0, 1 - Math.abs(Y) ** 4) ** 0.5, t = Math.max(0, 1 - Y) * 0.085; p.setXYZ(i, q(x, 0.62) * m * l * (0.97 - t), y - 0.17 + q(Y, 0.8) * 0.245, q(z, 0.7) * m * 0.185); }
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); const liso = mergeVertices(g, 1e-4); liso.computeVertexNormals(); f.peca(liso, cor);
  for (const s of [-1, 1]) { if (maoNoPeito && s < 0) f.rolo(cor, [[-l * 0.8, y - 0.06, 0.02], [-l * 0.86, y - 0.13, 0.15], [-l * 0.3, y - 0.15, 0.215]], 0.072, 0.038, 10, 12); else f.rolo(cor, [[s * l * 0.66, y - 0.02, 0.0], [s * l * 1.0, y - 0.045, 0.02], [s * l * 1.2, y - 0.085, 0.03]], 0.075, 0.03, 8, 12); f.rolo(cor, [[s * l * 0.62, y - 0.28, 0.02], [s * l * 0.66, y - 0.4, 0.03], [s * l * 0.7, y - 0.465, 0.035]], 0.085, 0.03, 8, 12); }
}
/** o fio de baba: escorre, engorda e acaba em gota */
const baba = (f: Forja, x: number, y: number, z: number, l: number, e = 1): void => { const de = f.contorno; f.contorno = T * 0.62; f.rolo(P.babaClara, [[x, y, z], [x + 0.004, y - l * 0.55, z + 0.012], [x, y - l, z + 0.006]], 0.017 * e, 0.036 * e, 10, 10); f.contorno = 0; f.bola(0xffffff, [0.01 * e, 0.014 * e, 0.006], [x - 0.012 * e, y - l + 0.012 * e, z + 0.04 * e], undefined, 6); f.contorno = de; };

/** o tufo amarelo de biquinho: gordo atrás, e a pontinha que sobe e vira */
function tufo(f: Forja, x: number, y: number, giro = 0, e = 1): void { const c = Math.cos(giro), q = Math.sin(giro); f.rolo(P.capyAmarelo, ([[-0.1, 0], [0.02, 0.03], [0.13, 0], [0.225, 0], [0.27, 0.055], [0.245, 0.11]] as const).map(([a, b]): P3 => [(a * c - b * q) * e + x, (a * q + b * c) * e + y, 0.03]), 0.088 * e, 0.016, 20, 14); }

/** a CAPIVARA: o cabeção deitado, os olhinhos lá nas pontas e o sorriso comprido; de BOBO DA CORTE, o chapéu de três pontas e a cara de quem obedece */
function capy(f: Forja, bobo: boolean): void {
  const C: P3 = [0, 0, 0], R: P3 = [0.5, 0.325, 0.34]; f.contorno = T;
  for (const s of [-1, 1]) f.bola(P.capyMarrom, [0.085, 0.082, 0.05], [s * (bobo ? 0.35 : 0.325), bobo ? 0.25 : 0.27, -0.02], [0, 0, -s * 0.5], 14);
  corpo(f, P.capyMarrom, -0.24, 0.4, bobo); f.bola(P.capyMarrom, R, C, undefined, 30);
  if (bobo) {
    // o chapéu: a copa, as três pontas caindo para os lados, os guizos creme e o tufo dele espetado na do meio
    f.bola(P.capyVermelho, [0.255, 0.19, 0.2], [0, 0.35, 0], undefined, 24);
    f.rolo(P.capyVermelho, [[-0.1, 0.38, 0], [-0.19, 0.54, 0.01], [-0.32, 0.585, 0.02], [-0.415, 0.52, 0.03]], 0.13, 0.042, 18, 14); f.rolo(P.capyVermelho, [[0.11, 0.37, 0], [0.24, 0.48, 0.01], [0.36, 0.475, 0.02], [0.44, 0.4, 0.03]], 0.13, 0.042, 18, 14);
    f.rolo(P.capyVermelho, [[0.03, 0.38, -0.01], [0.06, 0.55, 0], [0.13, 0.66, 0.01], [0.21, 0.69, 0.02]], 0.135, 0.05, 16, 14);
    for (const [x, y] of [[-0.44, 0.485], [0.462, 0.365]] as const) f.bola(P.capyCreme, [0.055, 0.055, 0.055], [x, y, 0.035], undefined, 14);
    f.peca(new THREE.TorusGeometry(1, 0.17, 10, 34).rotateX(Math.PI / 2), P.capyCreme, [0, 0.262, 0], [0, 0, 0], [0.262, 0.24, 0.205]); tufo(f, 0.27, 0.755, -0.42, 0.9);
  } else tufo(f, 0, 0.375);
  f.contorno = 0; for (const s of [-1, 1]) f.bola(P.capyEscuro, [0.045, 0.042, 0.02], [s * (bobo ? 0.352 : 0.325), bobo ? 0.25 : 0.272, 0.026], [0, 0, -s * 0.5], 10);
  for (const s of [-1, 1]) f.tubo(P.capyEscuro, [[-0.026, -0.555 - s * 0.018, 0.176], [0.026, -0.555 + s * 0.018, 0.176]], 0.009, 3, 5);
  if (bobo) { for (const s of [-1, 1]) risco(f, C, R, [[s * 0.84 - 0.075, -0.04], [s * 0.84 + 0.075, -0.045]], 0.0165); risco(f, C, R, [[-0.06, -0.5], [0.06, -0.5]], 0.0165); risco(f, C, R, [[0, -0.51], [0, -0.61]]); return; }
  for (const s of [-1, 1]) ponto(f, C, R, P.capyTraco, s * 0.93, 0.02, 0.026);
  risco(f, C, R, [[-0.1, -0.13], [0.0, -0.1], [0.1, -0.13]], 0.019); risco(f, C, R, [[0, -0.12], [0, -0.3], [0, -0.44]]);
  risco(f, C, R, [[-0.62, -0.2], [-0.5, -0.36], [-0.28, -0.46], [0, -0.49], [0.28, -0.46], [0.5, -0.36], [0.62, -0.2]]);
  const q = naCasca(C, R, 0.46, -0.4, 0.012).onde; f.contorno = T; baba(f, q[0], q[1], q[2], 0.2);
}

/** um laço de duas orelhas, na cor dada */
function laco(f: Forja, cor: number, onde: P3, giro: number, e: number): void {
  const g = new Forja(false); g.contorno = T / e; for (const s of [-1, 1]) estofada(g, cor, [[s * 0.02, 0], [s * 0.09, 0.075], [s * 0.15, 0.085], [s * 0.165, 0], [s * 0.15, -0.085], [s * 0.09, -0.075]], 0.08, 0.018, [0, 0, 0], 4, 2); g.bola(cor, [0.045, 0.05, 0.05], [0, 0, 0.02], undefined, 12);
  f.juntar(g, new THREE.Matrix4().compose(new THREE.Vector3(...onde), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.25, giro)), new THREE.Vector3(e, e, e)));
}
/** a COELHA: as orelhas em leque, maiores que ela, o laço na raiz de uma e a boquinha de gato; de RAINHA, a coroa torta, o manto, o cetro de laço e a cara de mandona */
function bunni(f: Forja, rainha: boolean): void {
  const C: P3 = [0, 0, 0], R: P3 = [0.43, 0.27, 0.32]; f.contorno = T;
  for (const s of [-1, 1]) estofada(f, P.bunniRosa, ([[0.014, 0.1], [0.014, 0.42], [0.03, 0.7], [0.1, 0.79], [0.26, 0.8], [0.45, 0.73], [0.57, 0.6], [0.56, 0.47], [0.42, 0.28], [0.26, 0.1]] as const).map(([x, y]) => [s * x, y] as const), 0.17, 0.07, [0, 0, -0.03]);
  corpo(f, P.bunniRosa, -0.2, 0.36); f.bola(P.bunniRosa, R, C, undefined, 26);
  laco(f, P.bunniLaco, [-0.335, 0.235, 0.16], 0.75, 1); // torto, na raiz da orelha
  if (rainha) {
    // a coroa, torta, em cima da orelha dela
    const c = new THREE.Shape(([[-0.15, 0], [0.15, 0], [0.175, 0.2], [0.095, 0.105], [0.045, 0.225], [-0.015, 0.11], [-0.07, 0.21], [-0.11, 0.105], [-0.185, 0.175]] as const).map(([x, y]) => new THREE.Vector2(x, y))), giro: P3 = [0, 0, 0.2], coroa = new THREE.Matrix4().compose(new THREE.Vector3(-0.3, 0.745, -0.03), new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro)), new THREE.Vector3(1, 1, 1));
    const k = new Forja(false); k.contorno = T; k.chapa(P.capyAmarelo, c, 0.15, 0.016); k.contorno = 0; for (const [x, cor] of [[-0.09, P.bunniLaco], [0, 0xffffff], [0.09, P.bunniLaco]] as const) for (const z of [-1, 1]) k.bola(cor, [0.021, 0.027, 0.01], [x, 0.055, z * 0.078], undefined, 10); f.juntar(k, coroa);
    // o manto vermelho, a gola de pelo (aberta na frente) e o cetro na pata
    f.contorno = T; estofada(f, P.bunniManto, [[-0.3, -0.18], [-0.44, -0.26], [-0.5, -0.44], [-0.56, -0.66], [-0.3, -0.655], [0, -0.64], [0.3, -0.655], [0.56, -0.66], [0.5, -0.44], [0.44, -0.26], [0.3, -0.18], [0, -0.12]], 0.13, 0.05, [0, 0, -0.195], 3, 3);
    for (let i = 0; i < 11; i++) { const a = 0.95 + (i / 10) * 4.38, g = i % 2 ? 0.082 : 0.07; f.bola(0xffffff, [g, g * 0.95, g], [Math.sin(a) * 0.395, -0.245 - Math.cos(a) * 0.035 - (i % 2) * 0.012, Math.cos(a) * (Math.cos(a) < 0 ? 0.285 : 0.19)], undefined, 11); }
    f.rolo(0xffffff, [[-0.625, -0.7, 0.1], [-0.61, -0.34, 0.1], [-0.595, 0.0, 0.1]], 0.02, 0.02, 4, 8); f.rolo(P.bunniRosa, [[-0.34, -0.3, 0.06], [-0.48, -0.315, 0.1], [-0.61, -0.32, 0.135]], 0.06, 0.042, 8, 12); laco(f, P.bunniLacoClaro, [-0.592, 0.03, 0.11], 0.08, 0.84);
  }
  f.contorno = 0; for (const s of [-1, 1]) f.bola(0xffffff, [0.085, 0.175, 0.014], [s * 0.235, 0.49, 0.058], [0, 0, -s * 0.34], 18);
  f.bola(0xffffff, [0.058, 0.058, 0.014], [0, -0.42, 0.184], undefined, 16);
  for (const s of [-1, 1]) ponto(f, C, R, P.capyTraco, s * 0.86, -0.06, 0.025);
  if (!rainha) { risco(f, C, R, [[-0.26, -0.13], [-0.2, -0.24], [-0.09, -0.24], [0, -0.1], [0.09, -0.24], [0.2, -0.24], [0.26, -0.13]], 0.0155); return; }
  // a sobrancelha de mandona, e a boca aberta de um lado só, com a linguinha
  for (const s of [-1, 1]) risco(f, C, R, [[s * 0.98, 0.14], [s * 0.86, 0.09], [s * 0.74, 0.02]], 0.015);
  const q = naCasca(C, R, -0.1, -0.31, -0.004), l = naCasca(C, R, -0.1, -0.4, 0.01); f.bola(P.capyTraco, [0.06, 0.069, 0.012], q.onde, q.giro, 18); { const d = naCasca(C, R, -0.1, -0.31, 0.003); f.bola(P.bunniBoca, [0.046, 0.055, 0.013], d.onde, d.giro, 16); } f.bola(P.bunniLacoClaro, [0.031, 0.027, 0.014], l.onde, l.giro, 12);
  risco(f, C, R, [[-0.2, -0.11], [-0.16, -0.18], [-0.08, -0.19], [0, -0.06], [0.08, -0.19], [0.16, -0.18], [0.2, -0.11]], 0.0125);
}
const forjar = (monta: (f: Forja) => void): Forja => { const f = new Forja(false); monta(f); return f; };
const em = (x: number, y: number, z: number, e: number, rz = 0, ry = 0): THREE.Matrix4 => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), new THREE.Vector3(e, e, e));

export const ESQUISITAS: Record<FiguraEsquisita, Monta> = {
  ...ESQUISITICES,
  'drooling-capy': (f) => { f.juntar(forjar((g) => capy(g, false)), em(0, 0, 0, 1)); return { topo: 0.5, bobo: (t, c) => { c.rotation.z = Math.sin(t * 1.4) * 0.07; c.scale.set(1 + Math.sin(t * 2.8) * 0.012, 1 - Math.sin(t * 2.8) * 0.018, 1); } }; },
  bunni: (f) => { f.juntar(forjar((g) => bunni(g, false)), em(0, 0, 0, 0.94)); return { topo: 0.77, bobo: (t, c) => { const q = Math.max(0, Math.sin(t * 6)) * (t % 3.4 < 1.05 ? 1 : 0); c.position.y = (c.userData.y as number) + q * 0.07; c.scale.y = 1 + q * 0.03; } }; },
  'bunni-rainha': (f) => { f.juntar(forjar((g) => bunni(g, true)), em(0.05, 0, 0, 0.94)); return { topo: 0.77, bobo: (t, c) => { const q = t % 4; c.rotation.z = q < 1.2 ? Math.sin((q / 1.2) * Math.PI * 2) * 0.1 : 0; } }; },
  'drooling-capy-bobo': (f) => { f.juntar(forjar((g) => capy(g, true)), em(0, 0, 0, 0.96)); return { topo: 0.76, bobo: (t, c) => { const q = t % 3.6; c.rotation.z = q < 1.5 ? Math.sin(q * 16) * 0.07 * (1 - q / 1.5) : 0; c.rotation.y = Math.sin(t * 0.9) * 0.25; } }; },
};
