import * as THREE from 'three';
import { HOSPEDES, type QuemEntra } from '../../../minigames/ofuro';
import { PALETTE as P } from '../../../palette';
import { Forja, coracao, lacinho, naCasca, type P3 } from '../../chaveiros/forja';
import { geoBarquinho } from '../barquinho';

/**
 * OS HÓSPEDES DO OFURÔ LOTADO (`docs/CHALES.md`): a turma em versão MOCHI, do tamanho de uma bola de raio 1, de frente para `+Z`,
 * cada um com a roupa de banho dele. Cada bichinho são três coisas, porque se mexem separadas (e a cena desenha todos os iguais
 * num lote só):
 *
 * - o **corpo** (com orelha, chapéu, pé e o que ele trouxe para a água), numa malha pintada nos vértices;
 * - o **braço**, com a origem no ombro e a mão em `-Y`: ele abana na queda e abre no abraço;
 * - a **carinha**, uma malha por humor: de olho aberto, contente, de susto e de olho fechado (é também a piscada).
 */
export const HUMORES = ['normal', 'feliz', 'susto', 'sono'] as const;
export type Humor = (typeof HUMORES)[number];
export interface Bichinho { corpo: THREE.BufferGeometry; braco: THREE.BufferGeometry; rosto: Readonly<Record<Humor, THREE.BufferGeometry>>; /** onde o ombro fica, e o giro do braço em repouso */ ombro: P3; repouso: number; /** o alto da cabeça (onde a ficha pousa) */ topo: number }

const O: P3 = [0, 0, 0];
/** a mesma forja com menos gomos em quem é pequeno na tela (o patinho tem 30 pontos num celular): ninguém vê a diferença, e são quarenta na tina */
class ForjaDoOfuro extends Forja { constructor(private readonly k: number) { super(false); } override bola(cor: Parameters<Forja['bola']>[0], r: P3, onde: P3, giro?: P3, gomos = 16): this { return super.bola(cor, r, onde, giro, Math.max(6, Math.round(gomos * this.k))); } override rolo(cor: Parameters<Forja['rolo']>[0], p: readonly P3[], r0: number, r1 = r0, meios = 16, gomos = 12): this { return super.rolo(cor, p, r0, r1, Math.max(3, Math.round(meios * this.k)), Math.max(6, Math.round(gomos * this.k))); } override tubo(cor: Parameters<Forja['tubo']>[0], p: readonly P3[], r: number, passos = 10, gomos = 6, r1 = r): this { return super.tubo(cor, p, r, Math.max(3, Math.round(passos * this.k)), Math.max(4, Math.round(gomos * Math.min(1, this.k * 1.1))), r1); } }
const DETALHE = [0.6, 0.62, 0.66, 0.7, 0.74, 0.76, 0.8, 0.85, 0.9, 0.95, 1] as const;
type Rosto = { C?: P3; R: P3; /** onde os olhos ficam na casca, e o tamanho */ ax: number; ay: number; tam: number; olho?: number; blush?: number | null; bx?: number; by?: number; /** a boca: por cima de que casca, a altura e a largura; ou uma função (quem tem bico) */ boca: ((f: Forja, h: Humor) => void) | { C: P3; R: P3; ay: number; l: number; gatinho?: boolean; cor?: number; lingua?: boolean; r?: number } };

const pinta = (f: Forja, C: P3, R: P3, cor: number, ax: number, ay: number, r: P3, folga = 0, gomos = 12): void => { const q = naCasca(C, R, ax, ay, folga); f.bola(cor, r, q.onde, q.giro, gomos); };
const risco = (f: Forja, C: P3, R: P3, cor: number, pontos: ReadonlyArray<readonly [number, number]>, r: number, folga = 0.012, passos = 12): void => { f.tubo(cor, pontos.map(([a, b]) => naCasca(C, R, a, b, folga).onde), r, passos, 6); };
const anel = (f: Forja, cor: number, r: number, t: number, onde: P3, giro: P3 = O, fundo = 1, gomos = 34, volta = 9): void => { f.peca(new THREE.TorusGeometry(r, t, volta, gomos).rotateX(Math.PI / 2), cor, onde, giro, [1, 1, fundo]); };

function carinha(q: Rosto, h: Humor, k: number): THREE.BufferGeometry {
  const f = new ForjaDoOfuro(k), C = q.C ?? O, { R, ax, ay, tam } = q, cor = q.olho ?? P.chaveiroOlho;
  for (const s of [-1, 1]) {
    if (h === 'normal' || h === 'susto') {
      const t = h === 'susto' ? tam * 1.16 : tam, e = naCasca(C, R, s * ax, ay); f.bola(cor, [t, t * 1.24, t * 0.42], e.onde, e.giro, 18);
      // a cor do olho na metade de baixo, e os dois brilhos: o grande em cima e o pequeno embaixo, do mesmo lado nos dois olhos
      const b = naCasca(C, R, s * ax, ay - t * 0.42, t * 0.31); f.bola(P.ofuroOlhoFundo, [t * 0.6, t * 0.46, t * 0.12], b.onde, b.giro, 12);
      const a = naCasca(C, R, s * ax - t * 0.36, ay + t * 0.5, t * 0.36), c = naCasca(C, R, s * ax + t * 0.34, ay - t * 0.42, t * 0.38); f.bola(0xffffff, [t * 0.36, t * 0.4, t * 0.12], a.onde, a.giro, 10); f.bola(0xffffff, [t * 0.17, t * 0.18, t * 0.1], c.onde, c.giro, 8);
      if (h === 'susto') risco(f, C, R, cor, [[s * (ax - 0.12), ay + tam * 2.3], [s * ax, ay + tam * 2.65], [s * (ax + 0.13), ay + tam * 2.25]], tam * 0.13, 0.01, 8);
    } else { const u = h === 'feliz' ? 1 : -1, l = tam * 1.25; risco(f, C, R, cor, [-1, -0.62, 0, 0.62, 1].map((k) => [s * ax + k * l, ay + u * (0.75 - k * k * 1.15) * tam * 0.85] as const), tam * 0.24, 0.006, 14); }
    if (q.blush !== null) pinta(f, C, R, q.blush ?? P.chaveiroBlush, s * (q.bx ?? ax + 0.36), q.by ?? ay - 0.26, [tam * 1.05, tam * 0.66, 0.02], 0.004, 14);
  }
  if (typeof q.boca === 'function') q.boca(f, h);
  else {
    const { C: B, R: Q, ay: y, l, gatinho, lingua } = q.boca, tinta = q.boca.cor ?? P.chaveiroOlho, r = q.boca.r ?? 0.02;
    if (h === 'feliz' || (h === 'normal' && lingua)) {
      // a boca aberta: a meia-lua escura, assentada na casca, com a língua dentro
      const m = naCasca(B, Q, 0, y - l * 0.32, -0.01), k = h === 'feliz' ? 1 : 0.72; f.bola((_x, yy) => (yy > m.onde[1] + l * 0.2 * k ? tinta : P.ofuroBoca), [l * 0.72 * k, l * 0.56 * k, 0.045], m.onde, m.giro, 18); const g = naCasca(B, Q, 0, y - l * 0.62 * k, 0.012); f.bola(P.ofuroLingua, [l * 0.44 * k, l * (lingua ? 0.44 : 0.28) * k, 0.045], g.onde, g.giro, 14);
      risco(f, B, Q, tinta, gatinho ? [[-l, y + l * 0.14], [-l * 0.62, y - l * 0.16], [0, y + l * 0.12], [l * 0.62, y - l * 0.16], [l, y + l * 0.14]] : [[-l * 0.95, y + l * 0.12], [-l * 0.5, y - l * 0.04], [0, y - l * 0.08], [l * 0.5, y - l * 0.04], [l * 0.95, y + l * 0.12]], r, 0.02, 22);
    } else if (h === 'susto') { const m = naCasca(B, Q, 0, y - l * 0.2, 0); f.bola(P.ofuroBoca, [l * 0.32, l * 0.42, 0.04], m.onde, m.giro, 14); }
    else risco(f, B, Q, tinta, gatinho ? [[-l, y], [-l * 0.72, y - l * 0.36], [-l * 0.3, y - l * 0.34], [0, y + l * 0.06], [l * 0.3, y - l * 0.34], [l * 0.72, y - l * 0.36], [l, y]] : [[-l * 0.8, y + l * 0.08], [-l * 0.4, y - l * 0.24], [0, y - l * 0.32], [l * 0.4, y - l * 0.24], [l * 0.8, y + l * 0.08]], h === 'sono' ? r * 0.92 : r, 0.012, 24);
  }
  return f.geometria();
}

let forjaDosBracos = 1;
/** a patinha de pelo: gordinha, com a almofada na palma */
function bracinho(cor: number, l = 0.42, r = 0.15, enfeite?: (f: Forja) => void, palma: number | null = null): THREE.BufferGeometry { const f = new ForjaDoOfuro(forjaDosBracos); f.rolo(cor, [[0, 0.02, 0], [0, -l * 0.5, 0.03], [0, -l, 0.05]], r * 0.92, r * 1.06, 8, 12); if (palma !== null) f.bola(palma, [r * 0.55, r * 0.6, r * 0.3], [0, -l * 0.98, 0.05 + r * 0.86], undefined, 10); enfeite?.(f); return f.geometria(); }
const pezinhos = (f: Forja, cor: number, sola: number, x = 0.36, r = 0.2): void => { for (const s of [-1, 1]) { f.bola(cor, [r, r * 0.86, r * 1.05], [s * x, -0.82, 0.42], [0.35, s * 0.25, 0], 14); f.bola(sola, [r * 0.55, r * 0.5, r * 0.3], [s * x * 1.04, -0.79, 0.42 + r * 0.88], [0.1, s * 0.25, 0], 10); } };
/** a toalhinha dobrada na cabeça, de casa de banho: as dobras, a listra e a franja */
function toalhinha(f: Forja, y: number, cor: number, e = 1, giro: P3 = [0.06, 0.14, -0.05]): void {
  const c = new THREE.Shape(), l = 0.4 * e, a = 0.09 * e; c.moveTo(-l + a, -a); c.lineTo(l - a, -a); c.absarc(l - a, 0, a, -Math.PI / 2, Math.PI / 2, false); c.lineTo(-l + a, a); c.absarc(-l + a, 0, a, Math.PI / 2, Math.PI * 1.5, false);
  for (const [k, d, w] of [[0, 0, 1], [1, 0.03, 0.96]] as const) { f.chapa(P.ofuroToalha, c, 0.5 * e, 0.03, [d, y + k * a * 1.85, 0], giro, [w, 1, w], 12); f.chapa(cor, c, 0.075 * e, 0.008, [d - 0.01, y + k * a * 1.85 + 0.002, 0.13 * e], giro, [w * 1.012, 1.03, 1], 12); }
}
/** um montinho de espuma */
const espuma = (f: Forja, lista: ReadonlyArray<readonly [number, number, number, number]>): void => { for (const [x, y, z, r] of lista) f.bola(P.chaveiroEspuma, [r, r * 0.94, r], [x, y, z], undefined, 14); };

/** a cabeça de retalhos do Gatito: cada pano é uma fatia da bola cortada na linha da costura (pintar triângulo por triângulo serrilhava a emenda) */
function retalhos(creme: number, caramelo: number, chocolate: number): Array<[number, THREE.BufferGeometry]> {
  const borda = (y: number): number => { const w = Math.sqrt(Math.max(0, 1 - y * y)), e = 0.15 + Math.max(0, 0.28 - y) * 0.62; return e >= w ? Math.PI / 2 : Math.asin(e / w); };
  const pano = (y0: number, y1: number, de: (y: number) => number, ate: (y: number) => number, linhas: number, colunas: number): THREE.BufferGeometry => {
    const pos: number[] = [], idx: number[] = [], a0 = Math.asin(y0), a1 = Math.asin(y1); for (let i = 0; i <= linhas; i++) { const y = Math.sin(a1 + (a0 - a1) * (i / linhas)), w = Math.sqrt(Math.max(0, 1 - y * y)), p = de(y), q = ate(y); for (let j = 0; j <= colunas; j++) { const t = p + (q - p) * (j / colunas); pos.push(Math.sin(t) * w, y, Math.cos(t) * w); } }
    for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) { const a = i * (colunas + 1) + j, b = a + colunas + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  };
  return [[creme, pano(-1, 1, (y) => -borda(y), borda, 30, 10)], [caramelo, pano(-1, 1, borda, () => Math.PI, 30, 18)], [chocolate, pano(-0.25, 1, () => -Math.PI, (y) => -borda(y), 20, 18)], [creme, pano(-1, -0.25, () => -Math.PI, (y) => -borda(y), 12, 18)]];
}

interface Molde { corpo: (f: Forja) => void; braco: () => THREE.BufferGeometry; rosto: Rosto; ombro?: P3; repouso?: number; topo: number }
const BOLA: P3 = [0.98, 0.96, 0.92];

const MOLDES: Record<QuemEntra, Molde> = {
  // o patinho do lago, molhado de banho: o topete de pluma, o rabinho e uma espuminha
  patinho: {
    topo: 0.95, ombro: [0.86, -0.02, 0.18], repouso: 0.5,
    corpo: (f) => {
      f.bola(P.chaveiroPatinho, BOLA, O, undefined, 34); f.bola(P.ofuroPatinhoClaro, [0.64, 0.5, 0.3], [0, -0.52, 0.62], [0.42, 0, 0], 26);
      for (const [x, g, l] of [[-0.1, 0.5, 0.24], [0.02, 0.05, 0.32], [0.13, -0.45, 0.23]] as const) f.rolo(P.chaveiroPatinho, [[x * 0.4, 0.88, 0], [x * 0.7, 0.88 + l * 0.6, 0.03], [x - g * 0.22, 0.9 + l, 0.1]], 0.06, 0.035, 6, 8);
      f.peca(new THREE.ConeGeometry(0.22, 0.42, 14), P.chaveiroPatinho, [0, -0.12, -0.98], [-Math.PI / 2 + 0.75, 0, 0], [1.3, 1, 0.7]);
      for (const s of [-1, 1]) { f.bola(P.patoBico, [0.19, 0.075, 0.24], [s * 0.34, -0.9, 0.42], [0.2, s * 0.35, 0], 12); }
      espuma(f, [[0.36, 0.84, 0.24, 0.13], [0.47, 0.72, 0.32, 0.09], [0.24, 0.92, 0.18, 0.08]]);
    },
    braco: () => { const f = new ForjaDoOfuro(forjaDosBracos); f.bola(P.ofuroPatinhoAsa, [0.12, 0.33, 0.24], [0.02, -0.26, 0], undefined, 14); f.bola(P.ofuroPatinhoAsa, [0.08, 0.14, 0.1], [0.03, -0.5, -0.06], [0.4, 0, 0], 10); f.bola(P.ofuroPatinhoAsa, [0.075, 0.12, 0.09], [0.03, -0.46, 0.1], [-0.3, 0, 0], 10); return f.geometria(); },
    rosto: { R: BOLA, ax: 0.44, ay: 0.16, tam: 0.125, boca: (f, h) => {
      const abre = h === 'feliz' ? 0.2 : h === 'susto' ? 0.15 : 0.03; f.bola(P.patoBico, [0.29, 0.1, 0.26], [0, -0.06, 0.93], [0.08, 0, 0], 20); f.bola(P.patoBico, [0.19, 0.12, 0.16], [0, -0.01, 0.88], undefined, 16); if (abre > 0.05) f.bola(P.ofuroBoca, [0.22, abre * 0.55, 0.17], [0, -0.1 - abre * 0.42, 0.91], undefined, 14); f.bola(P.patoBicoEscuro, [0.22, 0.065, 0.2], [0, -0.13 - abre, 0.9], [0.18 + abre * 1.4, 0, 0], 16);
      for (const s of [-1, 1]) f.bola(P.patoBicoEscuro, [0.018, 0.014, 0.018], [s * 0.07, 0.055, 1.06], undefined, 6);
    } },
  },

  // o Gravetinho: o barquinho de papel na cabeça, as boinhas de braço e o rabo de remo
  gravetinho: {
    topo: 1.28, ombro: [0.84, -0.12, 0.28], repouso: 0.62,
    corpo: (f) => {
      f.bola(P.castorPelo, BOLA, O, undefined, 32); f.bola(P.castorBarriga, [0.6, 0.5, 0.3], [0, -0.52, 0.62], [0.42, 0, 0], 22);
      f.bola(P.castorRabo, [0.32, 0.56, 0.07], [-0.74, -0.52, -0.62], [0.1, 0.35, 0.95], 18);
      for (const s of [-1, 1]) { f.bola(P.castorPeloEscuro, [0.2, 0.21, 0.12], [s * 0.66, 0.68, -0.04], [0, 0, -s * 0.6], 16); f.bola(P.castorBarriga, [0.125, 0.135, 0.06], [s * 0.655, 0.675, 0.065], [0, 0, -s * 0.6], 12); f.bola(P.castorBochecha, [0.32, 0.27, 0.22], [s * 0.42, -0.14, 0.72], undefined, 18); f.bola(P.castorFocinho, [0.21, 0.165, 0.15], [s * 0.13, -0.13, 0.9], undefined, 16); }
      f.bola(P.castorNariz, [0.125, 0.088, 0.075], [0, 0.01, 1.03], undefined, 16); f.bola(0xffffff, [0.036, 0.02, 0.014], [-0.036, 0.05, 1.092], undefined, 8);
      f.peca(new THREE.BoxGeometry(0.095, 0.13, 0.05), P.castorLencoClaro, [-0.052, -0.33, 0.985], [0.1, 0, 0]); f.peca(new THREE.BoxGeometry(0.095, 0.13, 0.05), P.castorLencoClaro, [0.052, -0.33, 0.985], [0.1, 0, 0]);
      pezinhos(f, P.castorPe, P.castorBarriga, 0.4, 0.21);
      f.peca(geoBarquinho(1.55, 24), P.papelDoMapa, [0, 0.72, 0.02], [-0.06, 0, 0.05]); f.tubo(P.mapaRio, [[-0.05, 1.32, 0.12], [0.04, 1.2, 0.19], [0.0, 1.09, 0.26], [0.13, 1.0, 0.29]], 0.03, 12, 6); f.chapa(P.chalePortaVermelha, coracao(0.07), 0.024, 0.008, [-0.36, 1.03, 0.36], [-0.1, -0.5, 0]);
    },
    braco: () => bracinho(P.castorPelo, 0.42, 0.14, (f) => { for (const [k, cor, d] of [[0.075, P.boinhaCoral, 0.07], [0, P.boinhaBranca, 0.062], [-0.075, P.boinhaCoral, 0.07]] as const) f.peca(new THREE.TorusGeometry(0.165, d, 9, 20).rotateX(Math.PI / 2), cor, [0, -0.16 + k, 0.012]); }),
    rosto: { R: BOLA, ax: 0.4, ay: 0.28, tam: 0.12, bx: 0.78, by: 0.02, boca: { C: [0, -0.14, 0.74], R: [0.3, 0.2, 0.3], ay: -0.42, l: 0.34, cor: P.castorNariz, r: 0.016 } },
  },

  // o Pelusa: a touca cinza de pelo, os bigodes e a toalhinha dobrada na cabeça
  pelusa: {
    topo: 1.16, ombro: [0.84, -0.16, 0.3], repouso: 0.5,
    corpo: (f) => {
      f.bola(P.pelusaBranco, BOLA, O, undefined, 34); f.peca(new THREE.SphereGeometry(1, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.36), P.pelusaCinza, O, undefined, [BOLA[0] * 1.012, BOLA[1] * 1.012, BOLA[2] * 1.012]);
      for (const s of [-1, 1]) {
        f.peca(new THREE.ConeGeometry(0.33, 0.55, 18), P.pelusaCinza, [s * 0.62, 0.8, 0], [0, 0, -s * 0.46], [1, 1, 0.6]); f.peca(new THREE.ConeGeometry(0.215, 0.4, 16), P.pelusaOrelha, [s * 0.605, 0.775, 0.12], [0.08, 0, -s * 0.46], [1, 1, 0.45]);
        for (const k of [0, 1, 2]) f.tubo(P.pelusaCinzaEscuro, [[s * 0.56, -0.14 - k * 0.075, 0.76], [s * 0.86, -0.1 - k * 0.1, 0.64], [s * 1.1, -0.08 - k * 0.13, 0.46]], 0.014, 6, 5);
        f.bola(P.pelusaBranco, [0.23, 0.17, 0.16], [s * 0.145, -0.19, 0.84], undefined, 18);
      }
      f.bola(P.pelusaFocinho, [0.105, 0.072, 0.06], [0, -0.075, 0.985], undefined, 14);
      f.rolo(P.pelusaCinza, [[0.5, -0.72, -0.5], [0.95, -0.72, -0.5], [1.12, -0.4, -0.42], [1.0, -0.14, -0.36]], 0.12, 0.1, 14, 12); pezinhos(f, P.pelusaBranco, P.pelusaOrelha, 0.38, 0.19); toalhinha(f, 0.98, P.pelusaFocinho, 0.92);
    },
    braco: () => bracinho(P.pelusaBranco, 0.4, 0.15, undefined, P.pelusaOrelha),
    rosto: { R: BOLA, ax: 0.42, ay: 0.13, tam: 0.125, bx: 0.8, by: -0.14, boca: { C: [0, -0.17, 0.78], R: [0.34, 0.19, 0.25], ay: -0.3, l: 0.42, gatinho: true, r: 0.018 } },
  },

  // a Josefina: o casco com as placas em volta, a barriga clara e o laço
  josefina: {
    topo: 0.98, ombro: [0.88, -0.14, 0.3], repouso: 0.55,
    corpo: (f) => {
      const Q: P3 = [0, -0.1, -0.14], RC: P3 = [1.02, 0.94, 0.88]; f.bola(P.tartarugaCasco, RC, Q, undefined, 32);
      for (const [ax, ay] of [[1.42, 0.62], [-1.42, 0.62], [1.52, 0.0], [-1.52, 0.0], [1.42, -0.62], [-1.42, -0.62], [2.4, 0.4], [-2.4, 0.4], [Math.PI, 0.1], [2.5, -0.35], [-2.5, -0.35], [Math.PI, 0.85], [Math.PI, -0.65]] as const) { const q = naCasca(Q, RC, ax, ay, 0.005); f.peca(new THREE.CylinderGeometry(0.2, 0.245, 0.08, 6).rotateX(Math.PI / 2), P.tartarugaEscudo, q.onde, q.giro); }
      f.peca(new THREE.TorusGeometry(1, 0.1, 10, 40), P.tartarugaBarriga, [0, -0.12, 0.16], undefined, [0.9, 0.84, 0.9]); f.bola(P.tartarugaBarriga, [0.74, 0.62, 0.42], [0, -0.32, 0.5], undefined, 26); for (const y of [-0.3, -0.72]) risco(f, [0, -0.32, 0.5], [0.74, 0.62, 0.42], P.tartarugaEscudo, [[-0.85, y + 0.06], [-0.4, y], [0, y - 0.02], [0.4, y], [0.85, y + 0.06]], 0.018, 0.004, 16);
      const C: P3 = [0, 0.24, 0.26], R: P3 = [0.74, 0.64, 0.68]; f.bola(P.tartarugaPele, R, C, undefined, 30); f.bola(P.tartarugaPele, [0.42, 0.25, 0.24], [0, 0.03, 0.8], undefined, 20); for (const s of [-1, 1]) f.bola(P.tartarugaEscudo, [0.014, 0.018, 0.012], [s * 0.07, 0.14, 1.02], undefined, 6);
      for (const s of [-1, 1]) f.bola(P.tartarugaPele, [0.24, 0.17, 0.27], [s * 0.42, -0.9, 0.4], [0.2, s * 0.3, 0], 14); lacinho(f, P.lacoDaJosefina, [0.3, 0.83, 0.42], 0.42, -0.32);
    },
    braco: () => { const f = new ForjaDoOfuro(forjaDosBracos); f.bola(P.tartarugaPele, [0.16, 0.34, 0.12], [0.04, -0.27, 0.03], [0, 0, 0.12], 16); f.bola(P.tartarugaEscudo, [0.05, 0.05, 0.02], [0.03, -0.22, 0.14], undefined, 8); f.bola(P.tartarugaEscudo, [0.036, 0.036, 0.02], [0.07, -0.36, 0.14], undefined, 8); return f.geometria(); },
    rosto: { C: [0, 0.24, 0.26], R: [0.74, 0.64, 0.68], ax: 0.56, ay: 0.16, tam: 0.115, bx: 1.0, by: -0.18, boca: { C: [0, 0.03, 0.8], R: [0.42, 0.25, 0.24], ay: -0.16, l: 0.44, cor: P.tartarugaEscudo, r: 0.018 } },
  },

  // o Pibble: o olhão molhado, as bochechas de buldogue e a espuma do banho dele
  pibble: {
    topo: 1.2, ombro: [0.86, -0.18, 0.3], repouso: 0.42,
    corpo: (f) => {
      f.bola(P.pibblePelo, BOLA, O, undefined, 34); f.bola(P.ofuroPibbleClaro, [0.15, 0.36, 0.06], [0, 0.42, 0.825], [-0.45, 0, 0], 16); f.bola(P.pibbleRosa, [0.62, 0.52, 0.32], [0, -0.52, 0.62], [0.42, 0, 0], 22);
      for (const s of [-1, 1]) {
        f.bola(P.ofuroPibbleOrelha, [0.2, 0.17, 0.2], [s * 0.7, 0.68, 0.05], [0, 0, -s * 0.5], 16); f.rolo(P.ofuroPibbleOrelha, [[s * 0.68, 0.74, 0.08], [s * 0.9, 0.62, 0.14], [s * 1.0, 0.4, 0.2], [s * 0.98, 0.2, 0.24]], 0.17, 0.07, 10, 12); f.bola(P.ofuroPibbleClaro, [0.35, 0.28, 0.24], [s * 0.255, -0.24, 0.74], undefined, 20);
        for (const [x, y] of [[0.2, -0.13], [0.29, -0.12], [0.24, -0.195]] as const) f.bola(P.pibblePeloEscuro, [0.017, 0.017, 0.012], naBochechaDoPibble(s, x, y, 0.002), undefined, 6);
      }
      f.bola(P.ofuroPibbleClaro, FOCINHO.R, FOCINHO.C, undefined, 20);
      f.bola(P.pibblePeloEscuro, [0.17, 0.115, 0.1], [0, -0.03, 0.965], undefined, 18); f.bola(0xffffff, [0.05, 0.024, 0.016], [-0.05, 0.03, 1.045], undefined, 8);
      pezinhos(f, P.pibblePata, P.pibbleRosa, 0.38, 0.2); espuma(f, [[0, 0.98, 0.08, 0.27], [-0.25, 0.92, 0.16, 0.2], [0.25, 0.93, 0.1, 0.21], [0.08, 1.16, 0.06, 0.17], [-0.12, 1.12, 0.12, 0.13], [-0.4, 0.8, 0.24, 0.12], [0.42, 0.82, 0.2, 0.11], [0.02, 0.88, 0.36, 0.15]]);
    },
    braco: () => bracinho(P.pibblePelo, 0.4, 0.155, (f) => { f.bola(P.pibblePata, [0.165, 0.14, 0.165], [0, -0.42, 0.05], undefined, 12); }, P.pibbleRosa),
    rosto: { R: BOLA, ax: 0.5, ay: 0.12, tam: 0.15, blush: null, boca: (f, h) => {
      // o sorriso de cachorro: o fio do nariz e as duas curvas subindo pelas bochechas (caindo para os lados, liam como boca triste)
      const feliz = h === 'feliz', k = h === 'sono' ? 0.84 : 1, na = (x: number, y: number, folga: number): P3 => naBochechaDoPibble(1, x, y, folga); f.tubo(P.pibbleTraco, [na(0, -0.12, 0), na(0, -0.17, 0.004), na(0, -0.228, 0.008)], 0.016, 6, 6);
      if (h === 'susto') { f.bola(P.ofuroBoca, [0.07, 0.08, 0.04], na(0, -0.295, 0), [0.3, 0, 0], 14); return; }
      if (h !== 'sono') { f.bola(P.ofuroBoca, feliz ? [0.15, 0.13, 0.05] : [0.1, 0.085, 0.045], [0, feliz ? -0.325 : -0.29, 1.015], [0.25, 0, 0], 18); f.bola(P.ofuroLingua, feliz ? [0.095, 0.1, 0.045] : [0.066, 0.075, 0.04], [0, feliz ? -0.385 : -0.325, 1.04], [0.2, 0, 0], 14); }
      for (const s of [-1, 1]) f.tubo(P.pibbleTraco, ([[0.004, -0.225], [0.05, -0.272], [0.12, -0.292], [0.2, -0.288], [0.285, -0.25], [0.35, -0.185], [0.38, -0.115]] as const).map(([x, y]) => naBochechaDoPibble(s, x * k, y + (1 - k) * -0.1, 0.01)), 0.018, 20, 6);
    } },
  },

  // o Noel: o leque de penas aberto atrás, a pelanca, a viseira do bar de sucos e o avental
  noel: {
    topo: 1.06, ombro: [0.86, -0.16, 0.24], repouso: 0.5,
    corpo: (f) => {
      for (let i = 0; i < 11; i++) {
        const a = (i / 10 - 0.5) * 3.5, l = 1.4 - Math.abs(i - 5) * 0.03, forma = (k: number, kl: number): THREE.Shape => { const s = new THREE.Shape(), w = 0.25 * k, L = l * kl; s.moveTo(-w * 0.4, 0); s.quadraticCurveTo(-w * 1.05, L * 0.55, -w, L - w); s.absarc(0, L - w, w, Math.PI, 0, true); s.quadraticCurveTo(w * 1.05, L * 0.55, w * 0.4, 0); s.closePath(); return s; }, z = -0.4 - (i % 2) * 0.07, g: P3 = [-0.1, 0, -a];
        f.chapa(P.peruBarra, forma(1, 1), 0.05, 0.014, [0, 0.02, z], g, undefined, 8); f.chapa(i % 2 ? P.peruPenaClara : P.peruPena, forma(0.82, 0.9), 0.075, 0.012, [0, 0.02, z + 0.006], g, undefined, 8); f.chapa(P.peruCarunculo, forma(0.44, 0.74), 0.096, 0.01, [0, 0.02, z + 0.01], g, undefined, 6);
      }
      f.bola((_x, y) => (y > -0.18 ? P.peruCabeca : P.peruPena), BOLA, O, undefined, 34); f.bola(P.aventalDoNoel, [0.8, 0.52, 0.45], [0, -0.55, 0.46], undefined, 26); const b = new THREE.Shape(); b.moveTo(-0.26, 0.1); b.lineTo(0.26, 0.1); b.lineTo(0.26, -0.06); b.quadraticCurveTo(0.24, -0.16, 0, -0.17); b.quadraticCurveTo(-0.24, -0.16, -0.26, -0.06); b.closePath(); f.chapa(P.aventalFaixa, b, 0.05, 0.012, [0, -0.6, 0.89], [0.2, 0, 0]);
      f.peca(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 20).rotateX(Math.PI / 2), P.laranjaCasca, [0, -0.6, 0.93], [0.2, 0, 0]); f.peca(new THREE.CylinderGeometry(0.078, 0.078, 0.05, 20).rotateX(Math.PI / 2), P.laranjaPolpa, [0, -0.6, 0.932], [0.2, 0, 0]);
      // o babado de penas entre a cabeça azul e o avental
      for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 3.3; f.bola(i % 2 ? P.peruBarra : P.peruPenaClara, [0.13, 0.16, 0.08], [Math.sin(a) * 0.95, -0.2 - (i % 2) * 0.03, Math.cos(a) * 0.9], [0.1, a, 0], 10); }
      f.rolo(P.peruCarunculo, [[0.0, 0.25, 0.9], [0.1, 0.27, 1.01], [0.2, 0.17, 1.06], [0.235, 0.0, 1.04]], 0.055, 0.072, 14, 12); for (const [x, g] of [[-0.075, -0.16], [0.075, 0.2]] as const) f.bola(P.peruCarunculo, [0.1, 0.16, 0.08], [x, -0.27, 0.95], [0.2, 0, g], 14);
      // a viseira
      f.torno(P.aventalDoNoel, [[0.72, 0], [0.84, 0.01], [0.78, 0.22], [0.66, 0.24]], 32, [0, 0.55, 0], [-0.1, 0, 0]); f.torno(P.aventalFaixa, [[0.83, 0], [0.856, 0.01], [0.846, 0.06], [0.82, 0.065]], 32, [0, 0.6, 0], [-0.1, 0, 0]); f.peca(new THREE.CylinderGeometry(0.76, 0.84, 0.06, 28, 1, false, -Math.PI / 2, Math.PI), P.aventalDoNoel, [0, 0.62, 0.42], [0.1, 0, 0], [0.92, 1, 0.8]);
      for (const s of [-1, 1]) { f.bola(P.peruPata, [0.2, 0.07, 0.25], [s * 0.36, -0.95, 0.4], [0.2, s * 0.35, 0], 12); }
    },
    braco: () => { const f = new ForjaDoOfuro(forjaDosBracos); f.bola(P.peruPena, [0.13, 0.33, 0.25], [0.02, -0.25, 0], undefined, 16); for (const [y, z, g] of [[-0.5, -0.12, 0.4], [-0.55, 0.0, 0], [-0.48, 0.12, -0.35]] as const) f.bola(P.peruBarra, [0.075, 0.14, 0.075], [0.03, y, z], [g, 0, 0], 10); return f.geometria(); },
    rosto: { R: BOLA, ax: 0.5, ay: 0.24, tam: 0.12, bx: 0.88, by: 0.0, boca: (f, h) => {
      const abre = h === 'feliz' ? 0.13 : h === 'susto' ? 0.1 : 0.0; f.peca(new THREE.ConeGeometry(0.21, 0.46, 18), P.peruBico, [0, 0.06, 1.07], [Math.PI / 2 + 0.18, 0, 0], [1.1, 1, 0.75]); f.peca(new THREE.ConeGeometry(0.17, 0.34, 16), P.ofuroBicoEmbaixo, [0, -0.05 - abre * 0.6, 1.0], [Math.PI / 2 + 0.3 + abre * 2.6, 0, 0], [1.1, 1, 0.5]); if (abre) f.bola(P.ofuroLingua, [0.07, 0.03, 0.1], [0, -0.03 - abre * 0.35, 1.06], [0.3, 0, 0], 8);
    } },
  },

  // o Gatito, a pelúcia de retalhos: a costura no alto, a coleira do guizo e os óculos de natação na testa
  gatito: {
    topo: 1.0, ombro: [0.86, -0.18, 0.3], repouso: 0.46,
    corpo: (f) => {
      const cr = P.gatitoCreme, ca = P.gatitoCaramelo, ch = P.gatitoChocolate; for (const [cor, geo] of retalhos(cr, ca, ch)) f.peca(geo, cor, O, O, BOLA);
      for (const s of [-1, 1]) {
        const cor = s > 0 ? ca : ch; f.peca(new THREE.ConeGeometry(0.33, 0.56, 18), cor, [s * 0.62, 0.8, 0], [0, 0, -s * 0.44], [1, 1, 0.6]); f.peca(new THREE.ConeGeometry(0.21, 0.4, 16), P.lunaOrelhaDentro, [s * 0.605, 0.77, 0.125], [0.08, 0, -s * 0.44], [1, 1, 0.42]); f.bola(cr, [0.24, 0.18, 0.17], [s * 0.155, -0.2, 0.84], undefined, 18);
        for (const k of [0, 1, 2]) f.tubo(P.gatitoBordado, [[s * 0.58, -0.13 - k * 0.09, 0.755], [s * 0.84, -0.1 - k * 0.12, 0.6]], 0.013, 4, 5);
      }
      f.bola(P.gatitoBordado, [0.115, 0.078, 0.06], [0, -0.075, 0.99], undefined, 16); f.bola(0xffffff, [0.03, 0.016, 0.01], [-0.03, -0.045, 1.045], undefined, 6); for (let i = 0; i < 8; i++) { const q = naCasca(O, BOLA, 0, 0.98 + i * 0.13, 0.006); f.bola(P.gatitoBordado, [0.055, 0.014, 0.012], q.onde, q.giro, 6); }
      anel(f, P.gatitosAzul, 0.835, 0.066, [0, -0.5, 0.02], [0.12, 0, 0], 0.95, 44, 10); f.bola(P.gatoSino, [0.14, 0.14, 0.14], [0, -0.66, 0.84], undefined, 18); f.bola(P.gatitoBordado, [0.03, 0.04, 0.02], [0, -0.71, 0.97], undefined, 8); anel(f, P.ursaoOuro, 0.138, 0.012, [0, -0.645, 0.84], [0.1, 0, 0], 1, 22, 5);
      // os óculos de natação, na testa
      anel(f, P.gatitosAmarelo, 0.86, 0.035, [0, 0.52, -0.02], [-0.16, 0, 0], 0.96, 40, 6); for (const s of [-1, 1]) { const q = naCasca(O, BOLA, s * 0.27, 0.63, 0.05); f.bola(P.gatitosAzulEscuro, [0.2, 0.135, 0.06], q.onde, q.giro, 18); const v = naCasca(O, BOLA, s * 0.27, 0.63, 0.09); f.bola(P.ofuroLente, [0.155, 0.095, 0.045], v.onde, v.giro, 16); const l = naCasca(O, BOLA, s * 0.27 - 0.07, 0.67, 0.135); f.bola(0xffffff, [0.04, 0.018, 0.01], l.onde, l.giro, 8); } const n = naCasca(O, BOLA, 0, 0.63, 0.06); f.bola(P.gatitosAzulEscuro, [0.07, 0.035, 0.035], n.onde, n.giro, 8);
      f.rolo(ca, [[0.5, -0.7, -0.5], [0.95, -0.7, -0.5], [1.12, -0.38, -0.42], [1.0, -0.12, -0.36]], 0.12, 0.13, 14, 12); for (const s of [-1, 1]) { f.bola(s > 0 ? cr : ch, [0.2, 0.17, 0.22], [s * 0.38, -0.84, 0.4], [0.3, s * 0.25, 0], 14); }
    },
    braco: () => bracinho(P.gatitoCreme, 0.4, 0.155, undefined, P.gatitoLingua),
    rosto: { R: BOLA, ax: 0.44, ay: 0.13, tam: 0.12, bx: 0.8, by: -0.14, olho: P.gatitoBordado, boca: { C: [0, -0.18, 0.78], R: [0.36, 0.2, 0.25], ay: -0.3, l: 0.42, gatinho: true, lingua: true, cor: P.gatitoBordado, r: 0.02 } },
  },

  // o Walter: a orelha caída, a língua de fora, a gravatinha de garçom e a toalha de sauna amarrada
  walter: {
    topo: 1.04, ombro: [0.86, -0.18, 0.28], repouso: 0.46,
    corpo: (f) => {
      f.bola(P.cachorroPelo, BOLA, O, undefined, 36); f.bola(P.cachorroPeito, [0.6, 0.48, 0.3], [0, -0.54, 0.62], [0.42, 0, 0], 22); f.bola(P.cachorroPeito, [0.45, 0.33, 0.32], [0, -0.17, 0.74], undefined, 24); f.bola(P.cachorroPeito, [0.13, 0.3, 0.06], [0, 0.3, 0.86], [-0.32, 0, 0], 14);
      f.bola(P.cachorroFocinho, [0.18, 0.125, 0.1], [0, 0.0, 1.03], undefined, 18); f.bola(0xffffff, [0.05, 0.026, 0.018], [-0.05, 0.065, 1.112], undefined, 8);
      for (const s of [-1, 1]) { f.bola(P.cachorroOrelha, [0.19, 0.52, 0.31], [s * 0.94, 0.02, 0.02], [0.05, 0, s * 0.2], 22); for (const [x, y] of [[0.17, -0.16], [0.26, -0.24], [0.13, -0.27]] as const) f.bola(P.cachorroOrelha, [0.017, 0.017, 0.012], [s * x, y, 1.03 - x * 0.16], undefined, 6); }
      f.rolo(P.cachorroPelo, [[0.46, -0.62, -0.62], [0.85, -0.45, -0.66], [0.98, -0.1, -0.56]], 0.13, 0.08, 10, 12); pezinhos(f, P.cachorroPeito, P.cachorroOrelha, 0.38, 0.2); lacinho(f, P.gravataBorboleta, [0, -0.62, 0.93], 0.36);
      // a toalha torcida na testa, com o nó e as pontas
      const volta = (k: number): P3 => { const a = k * Math.PI * 2, q = 0.045 * Math.sin(k * Math.PI * 26); return [Math.sin(a) * (0.8 + q * 0.4), 0.6 + Math.cos(a) * 0.1 + q * 0.3, Math.cos(a) * (0.74 + q * 0.4)]; }; f.peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 52 }, (_, i) => new THREE.Vector3(...volta(i / 52))), true), 104, 0.082, 8, true), (x, _y, z) => (Math.floor((Math.atan2(x, z) / Math.PI) * 13 + 40) % 2 ? P.ofuroToalha : P.gravataBorboleta), O);
      f.bola(P.ofuroToalha, [0.13, 0.13, 0.12], [0.62, 0.7, 0.5], undefined, 12); for (const [g, l] of [[-2.05, 0.23], [-2.75, 0.25]] as const) f.bola(P.ofuroToalha, [0.075, l, 0.05], [0.64 - Math.sin(g) * l * 0.85, 0.68 + Math.cos(g) * l * 0.85, 0.58], [0.1, 0, g], 12);
    },
    braco: () => bracinho(P.cachorroPelo, 0.42, 0.155, (f) => { f.bola(P.cachorroPeito, [0.165, 0.14, 0.165], [0, -0.43, 0.05], undefined, 12); }, P.cachorroOrelha),
    rosto: { R: BOLA, ax: 0.46, ay: 0.22, tam: 0.12, bx: 0.82, by: -0.04, boca: { C: [0, -0.17, 0.74], R: [0.45, 0.33, 0.32], ay: -0.24, l: 0.4, gatinho: true, lingua: true, cor: P.cachorroFocinho, r: 0.02 } },
  },

  // o Capy: a laranja na cabeça e a boia de unicórnio
  capy: {
    topo: 1.3, ombro: [0.84, 0.02, 0.3], repouso: 0.75,
    corpo: (f) => {
      const R: P3 = [0.94, 0.95, 0.88]; f.bola(P.capivaraPelo, R, O, undefined, 36); f.peca(new THREE.CapsuleGeometry(0.36, 0.3, 8, 22).rotateZ(Math.PI / 2), P.capivaraClaro, [0, -0.04, 0.62], undefined, [0.92, 0.86, 0.92]); f.bola(P.capivaraFocinho, [0.27, 0.12, 0.1], [0, 0.12, 0.9], [-0.3, 0, 0], 20);
      for (const s of [-1, 1]) { f.bola(P.capivaraPelo, [0.04, 0.034, 0.02], [s * 0.1, 0.11, 0.995], undefined, 8); f.bola(P.capivaraEscuro, [0.17, 0.19, 0.11], [s * 0.64, 0.74, -0.06], [0, 0, -s * 0.5], 16); f.bola(P.capivaraFocinho, [0.09, 0.11, 0.05], [s * 0.635, 0.735, 0.03], [0, 0, -s * 0.5], 12); for (const [x, y] of [[0.3, -0.02], [0.38, -0.09], [0.26, -0.12]] as const) f.bola(P.capivaraEscuro, [0.016, 0.016, 0.012], [s * x, y, 0.94 - x * 0.12], undefined, 6); }
      // a laranja, com a folha e os poros
      f.bola(P.laranjaCasca, [0.27, 0.255, 0.27], [0, 1.12, 0.04], undefined, 22); f.bola(P.leafDark, [0.035, 0.03, 0.035], [0, 1.375, 0.04], undefined, 8); f.bola(P.leafDark, [0.15, 0.022, 0.07], [0.12, 1.4, 0.06], [0, -0.3, 0.32], 12); for (const [a, b] of [[0.3, 0.4], [-0.5, 0.1], [0.9, 0.0], [0.05, -0.1], [-0.2, 0.7], [-1.1, 0.5]] as const) pinta(f, [0, 1.12, 0.04], [0.27, 0.255, 0.27], P.laranjaPolpa, a, b, [0.018, 0.018, 0.008], 0.001, 6);
      // a boia de unicórnio
      const rosa = P.unicornioRosa; f.peca(new THREE.TorusGeometry(0.86, 0.2, 16, 52).rotateX(Math.PI / 2), rosa, [0, -0.5, 0], undefined, [1, 0.94, 0.95]); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.4; f.peca(new THREE.TorusGeometry(0.197, 0.018, 5, 20), P.unicornioClaro, [Math.sin(a) * 0.86, -0.5, Math.cos(a) * 0.82], [0, a + Math.PI / 2, 0]); }
      const u = (x: number, y: number, z: number): P3 => [0.64 + (x * 0.93 + z * 0.37) * 1.3, -0.38 + y * 1.3, 0.72 + (z * 0.93 - x * 0.37) * 1.3], v: P3 = [0, 0.38, 0]; f.tubo(rosa, [u(0, -0.12, 0), u(0, 0.04, 0.03), u(0, 0.16, 0.05)], 0.165, 8, 14); f.bola(rosa, [0.2, 0.195, 0.22], u(0, 0.2, 0.07), v, 18); f.bola(P.unicornioClaro, [0.15, 0.12, 0.155], u(0, 0.14, 0.18), v, 14);
      for (const s of [-1, 1]) { f.bola(P.chaveiroOlho, [0.032, 0.045, 0.024], u(s * 0.105, 0.235, 0.175), v, 8); f.peca(new THREE.ConeGeometry(0.065, 0.155, 9), rosa, u(s * 0.1, 0.36, 0.03), [0, 0.38, -s * 0.3], [1, 1, 0.6]); f.bola(P.chaveiroBlush, [0.026, 0.018, 0.01], u(s * 0.1, 0.155, 0.27), v, 6); } f.peca(new THREE.ConeGeometry(0.058, 0.33, 12).translate(0, 0.15, 0).rotateX(0.4), P.ursaoOuro, u(0, 0.32, 0.12), v);
      [P.unicornioCrina, P.unicornioLilas, P.unicornioCrina, P.unicornioLilas].forEach((c, i) => f.bola(c, [0.09, 0.1, 0.095], u(0, 0.36 - i * 0.13, -0.05 - Math.sin(i * 0.9) * 0.05), v, 10));
      pezinhos(f, P.capivaraEscuro, P.capivaraClaro, 0.34, 0.17);
    },
    braco: () => bracinho(P.capivaraPelo, 0.36, 0.145, (f) => f.bola(P.capivaraEscuro, [0.15, 0.12, 0.15], [0, -0.38, 0.05], undefined, 12)),
    rosto: { R: [0.94, 0.95, 0.88], ax: 0.62, ay: 0.4, tam: 0.1, bx: 0.95, by: 0.1, boca: { C: [0, -0.04, 0.6], R: [0.62, 0.31, 0.34], ay: -0.24, l: 0.3, gatinho: true, cor: P.capivaraFocinho, r: 0.02 } },
  },

  // o Cookie: as orelhonas, a tromba levantada e a touca de banho de bolinha
  cookie: {
    topo: 1.12, ombro: [0.82, -0.2, 0.36], repouso: 0.4,
    corpo: (f) => {
      const R: P3 = [0.93, 0.95, 0.9]; f.bola(P.elefantePele, R, O, undefined, 38); f.bola(P.elefanteClaro, [0.58, 0.44, 0.28], [0, -0.58, 0.58], [0.45, 0, 0], 22);
      for (const s of [-1, 1]) {
        f.bola(P.elefantePele, [0.46, 0.56, 0.11], [s * 1.0, 0.08, -0.12], [0, -s * 0.34, s * 0.12], 26); f.bola(P.elefanteOrelha, [0.35, 0.44, 0.075], [s * 1.02, 0.06, -0.055], [0, -s * 0.34, s * 0.12], 22); f.rolo(P.elefantePresa, [[s * 0.27, -0.24, 0.8], [s * 0.31, -0.36, 0.92], [s * 0.3, -0.38, 1.03]], 0.055, 0.03, 8, 10);
        f.bola(P.elefantePele, [0.24, 0.19, 0.24], [s * 0.4, -0.84, 0.36], [0.2, s * 0.2, 0], 16); for (const k of [-1, 0, 1]) f.bola(P.elefanteUnha, [0.055, 0.045, 0.03], [s * 0.4 + k * 0.11, -0.88, 0.58 - Math.abs(k) * 0.03], [0.2, k * 0.4, 0], 8);
      }
      // a tromba: sai, desce e sobe de lado, com os anéis
      const T: P3[] = [[0, 0.02, 0.78], [0, -0.1, 1.0], [0.04, -0.3, 1.12], [0.18, -0.43, 1.18], [0.38, -0.42, 1.2], [0.53, -0.27, 1.18], [0.56, -0.13, 1.16]]; f.rolo(P.elefantePele, T, 0.2, 0.105, 22, 16); f.bola(P.elefanteOrelha, [0.075, 0.03, 0.075], [0.565, -0.125, 1.16], [0, 0, -0.12], 12);
      const curva = new THREE.CatmullRomCurve3(T.map((q) => new THREE.Vector3(...q))); for (let i = 1; i < 7; i++) { const k = 0.16 + i * 0.105, p = curva.getPointAt(k), t = curva.getTangentAt(k), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), t)); f.peca(new THREE.TorusGeometry(0.2 - k * 0.093, 0.012, 5, 20), P.elefanteEscuro, [p.x, p.y, p.z], [e.x, e.y, e.z]); }
      // a touca de banho: o balão de plástico, as bolinhas e o babado com elástico
      const Q: P3 = [0, 0.58, -0.04], RT: P3 = [0.74, 0.54, 0.72]; f.peca(new THREE.SphereGeometry(1, 34, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), P.ofuroTouca, Q, [-0.12, 0, 0], RT); for (const [a, b] of [[0, 0.5], [0.75, 0.35], [-0.75, 0.35], [0.4, 1.0], [-0.42, 1.0], [1.5, 0.55], [-1.5, 0.55], [2.4, 0.5], [-2.4, 0.5], [Math.PI, 0.9], [1.25, 1.1], [-1.25, 1.1]] as const) pinta(f, Q, RT, P.chaveiroEspuma, a, b, [0.085, 0.085, 0.02], -0.004, 12);
      for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; f.bola(P.ofuroToucaBabado, [0.1, 0.07, 0.085], [Math.sin(a) * 0.755, 0.6 - 0.088 * Math.cos(a), -0.03 + Math.cos(a) * 0.735], [0, a, 0], 8); }
    },
    braco: () => bracinho(P.elefantePele, 0.42, 0.17, (f) => { for (const k of [-1, 0, 1]) f.bola(P.elefanteUnha, [0.05, 0.05, 0.03], [k * 0.085, -0.385, 0.175 - Math.abs(k) * 0.03], [0.6, k * 0.5, 0], 8); }),
    rosto: { R: [0.93, 0.95, 0.9], ax: 0.52, ay: 0.16, tam: 0.105, bx: 0.86, by: -0.1, boca: (f, h) => { if (h === 'feliz') { f.bola(P.ofuroBoca, [0.17, 0.12, 0.06], [-0.02, -0.42, 0.84], [0.42, 0, 0], 16); f.bola(P.ofuroLingua, [0.11, 0.065, 0.05], [-0.02, -0.47, 0.84], [0.45, 0, 0], 12); } else if (h === 'susto') f.bola(P.ofuroBoca, [0.075, 0.09, 0.05], [-0.02, -0.42, 0.85], [0.42, 0, 0], 12); else f.tubo(P.elefanteEscuro, [[-0.2, -0.37, 0.845], [-0.1, -0.43, 0.835], [0.02, -0.44, 0.83], [0.13, -0.41, 0.84]], 0.02, 10, 6); } },
  },

  // o Seu Aquino, que entrou de TERNO: a barba prateada, a gravata de peixe e o peixinho de óculos na cabeça
  aquino: {
    topo: 1.3, ombro: [0.86, -0.26, 0.28], repouso: 0.42,
    corpo: (f) => {
      f.bola((_x, y) => (y > -0.32 ? P.ursaoPelo : P.ursaoTerno), BOLA, O, undefined, 44); for (const s of [-1, 1]) { f.bola(P.ursaoPelo, [0.25, 0.25, 0.15], [s * 0.67, 0.71, -0.02], [0, 0, -s * 0.4], 20); f.bola(P.ursaoPeloClaro, [0.155, 0.155, 0.07], [s * 0.675, 0.715, 0.1], [0, 0, -s * 0.4], 16); }
      // a barba prateada em volta do rosto e o focinho
      for (const [volta, quantos, desce, t] of [[0, 19, 0, 0.12], [1, 16, 0.13, 0.14], [2, 11, 0.27, 0.13]] as const) for (let i = 0; i < quantos; i++) { const a = (i / (quantos - 1) - 0.5) * (2.35 - volta * 0.35), q = naCasca(O, BOLA, a, -0.13 - desce + Math.abs(a) * 0.26, -0.03), e = t * (0.85 + 0.3 * ((i * 0.618 + volta * 0.4) % 1)); f.bola((i * 7 + volta * 3) % 5 < 2 ? P.ofuroBarba : P.ursaoPrata, [e, e, e * 0.8], q.onde, q.giro, 10); }
      f.bola(P.ursaoFocinho, [0.43, 0.3, 0.3], [0, -0.07, 0.76], undefined, 26); f.bola(P.ursaoNariz, [0.17, 0.115, 0.09], [0, 0.1, 1.025], undefined, 18); f.bola(0xffffff, [0.05, 0.024, 0.016], [-0.05, 0.155, 1.1], undefined, 8);
      // o terno molhado: a camisa, as lapelas, a gravata com os peixinhos e o lenço
      const V = new THREE.Shape(); V.moveTo(-0.27, 0.16); V.lineTo(0.27, 0.16); V.lineTo(0, -0.42); V.closePath(); f.chapa(P.ursaoCamisa, V, 0.06, 0.01, [0, -0.56, 0.79], [0.5, 0, 0]); for (const s of [-1, 1]) { const L = new THREE.Shape(); L.moveTo(s * 0.24, 0.22); L.lineTo(s * 0.45, 0.06); L.lineTo(s * 0.33, 0.02); L.lineTo(s * 0.36, -0.08); L.lineTo(s * 0.02, -0.46); L.closePath(); f.peca(new THREE.ExtrudeGeometry(L, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), P.ursaoTernoLapela, [0, -0.56, 0.8], [0.5, 0, 0]); }
      f.bola(P.ursaoGravata, [0.085, 0.07, 0.06], [0, -0.46, 0.9], undefined, 12); const g = new THREE.Shape(); g.moveTo(-0.05, 0); g.lineTo(0.05, 0); g.lineTo(0.115, -0.32); g.lineTo(0, -0.43); g.lineTo(-0.115, -0.32); g.closePath(); f.chapa(P.ursaoGravata, g, 0.05, 0.014, [0, -0.5, 0.9], [0.5, 0, 0]); f.bola(P.ursaoOuro, [0.07, 0.036, 0.02], [0, -0.64, 0.87], [0.5, 0, 0], 12); f.peca(new THREE.ConeGeometry(0.04, 0.06, 3), P.ursaoOuro, [0.08, -0.64, 0.87], [0.5, 0, Math.PI / 2], [1, 1, 0.5]);
      const lenco = naCasca(O, BOLA, 0.62, -0.6, 0.015); f.peca(new THREE.ConeGeometry(0.1, 0.16, 4), P.ursaoCamisa, lenco.onde, [lenco.giro[0], lenco.giro[1], 0], [1, 1, 0.35]); for (const s of [-1, 1]) f.bola(P.ursaoPelo, [0.25, 0.2, 0.26], [s * 0.4, -0.86, 0.34], [0.2, s * 0.2, 0], 16);
      // o peixinho de óculos na cabeça: é o Nemésio, a trabalho
      const N: P3 = [0, 1.14, 0.1]; f.bola((x) => (Math.abs(x + 0.02) < 0.045 || Math.abs(x + 0.2) < 0.03 ? P.chaveiroNeve : P.chaveiroPeixinho), [0.29, 0.185, 0.16], N, [0, 0, 0.08], 26); for (const s of [-1, 1]) f.bola(P.chaveiroPeixinho, [0.15, 0.07, 0.035], [-0.36, 1.12 + s * 0.08, 0.08], [0, 0, -s * 0.7], 12); f.peca(new THREE.ConeGeometry(0.11, 0.17, 4), P.chaveiroPeixinho, [-0.02, 1.34, 0.1], [0, 0, 0.15], [1.4, 1, 0.25]); f.bola(P.chaveiroPeixinho, [0.09, 0.05, 0.025], [0.02, 1.08, 0.27], [0.3, 0, -0.5], 10);
      f.bola(0xffffff, [0.062, 0.066, 0.03], [0.17, 1.19, 0.225], [0, 0.5, 0], 12); f.bola(P.chaveiroOlho, [0.034, 0.042, 0.02], [0.18, 1.19, 0.25], [0, 0.5, 0], 10); f.peca(new THREE.TorusGeometry(0.082, 0.015, 6, 22), P.ursaoOuro, [0.177, 1.19, 0.25], [0, 0.5, 0]);
    },
    braco: () => { const f = new ForjaDoOfuro(forjaDosBracos); f.rolo(P.ursaoTerno, [[0, 0.02, 0], [0, -0.18, 0.03], [0, -0.32, 0.04]], 0.17, 0.18, 8, 14); f.peca(new THREE.TorusGeometry(0.155, 0.032, 7, 20).rotateX(Math.PI / 2), P.ursaoCamisa, [0, -0.36, 0.045]); f.bola(P.ursaoPelo, [0.17, 0.16, 0.17], [0, -0.46, 0.055], undefined, 14); f.bola(P.ursaoFocinho, [0.09, 0.08, 0.05], [0, -0.47, 0.2], undefined, 10); return f.geometria(); },
    rosto: { R: BOLA, ax: 0.44, ay: 0.3, tam: 0.1, bx: 0.8, by: 0.06, boca: { C: [0, -0.07, 0.76], R: [0.43, 0.3, 0.3], ay: -0.12, l: 0.36, cor: P.ursaoNariz, r: 0.02 } },
  },
};

const prontos = new Map<QuemEntra, Bichinho>();
/** `leve`: a versão da tina que fica na mata (vista de longe, com menos gomos; não entra na lista dos prontos) */
/** o focinho do Pibble, entre as duas bochechas */
const FOCINHO = { C: [0, -0.22, 0.88] as P3, R: [0.22, 0.17, 0.17] as P3 };
/** um ponto na pele das bochechas e do focinho do Pibble (as sardas e o sorriso assentam nela) */
function naBochechaDoPibble(s: number, x: number, y: number, folga: number): P3 {
  const pele = (cx: number, cy: number, cz: number, a: number, b: number, c: number): number => { const q = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2; return q > 0 ? cz + c * Math.sqrt(q) : 0; }, { C, R } = FOCINHO;
  return [s * x, y, Math.max(pele(0.255, -0.24, 0.74, 0.35, 0.28, 0.24), pele(C[0], C[1], C[2], R[0], R[1], R[2])) + folga];
}

export function bichinho(quem: QuemEntra, leve = 1): Bichinho {
  const ja = leve === 1 ? prontos.get(quem) : undefined; if (ja) return ja; const m = MOLDES[quem], k = DETALHE[HOSPEDES.indexOf(quem)] * leve, f = new ForjaDoOfuro(k); forjaDosBracos = k; m.corpo(f);
  const b: Bichinho = { corpo: f.geometria(), braco: m.braco(), rosto: Object.fromEntries(HUMORES.map((h) => [h, carinha(m.rosto, h, k)])) as Record<Humor, THREE.BufferGeometry>, ombro: m.ombro ?? [0.86, -0.16, 0.28], repouso: m.repouso ?? 0.5, topo: m.topo }; if (leve === 1) prontos.set(quem, b); return b;
}
/** um hóspede inteiro e solto (para o retrato da fila e para a porta do ofurô) */
export function bichinhoSolto(n: number, material: THREE.Material, humor: Humor = 'normal', abre = 0): THREE.Group {
  const b = bichinho(HOSPEDES[n]), g = new THREE.Group(); g.add(new THREE.Mesh(b.corpo, material), new THREE.Mesh(b.rosto[humor], material)); for (const s of [-1, 1]) { const m = new THREE.Mesh(b.braco, material); m.position.set(s * b.ombro[0], b.ombro[1], b.ombro[2]); m.rotation.set(-0.35 - abre * 0.5, 0, s * (b.repouso + abre)); g.add(m); } return g;
}
