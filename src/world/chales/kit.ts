import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { uvEmMetrosPorTriangulo } from '../acabamento';
import { Lote } from '../lojaDeRoupas';
import { por } from '../moveisDaBoutique';
import { novaTextura, sorteio } from '../texturasDeChao';
import { veioDeMadeira } from '../texturasDeCasa';

/**
 * O KIT DOS CHALÉS: a tora com a casca e o corte dos anéis, a pedra com musgo em cima, o muro de pedra, a água de
 * telhas de madeira e a tábua com veio. Tudo o que se levanta na floresta (a casa grande, os chalezinhos, a ponte, o
 * cais, o pórtico) sai daqui, para ser tudo da mesma madeira e da mesma pedra.
 */

export const V = THREE.Vector3;
export const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const SEM_GIRO = new THREE.Quaternion();

// ================================================================== as texturas

/** a CASCA de árvore: placas compridas com a fresta escura entre elas (corre no `v`) */
export function cascaDeArvore(): THREE.CanvasTexture {
  return novaTextura('chales-casca', 0.8, (c, s) => {
    const rnd = sorteio(7331);
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 62; i++) {
      const x0 = rnd() * s, y0 = rnd() * s, longo = s * (0.18 + rnd() * 0.36), amp = 2 + rnd() * 5, fase = rnd() * 6;
      c.strokeStyle = `rgba(70,42,22,${0.12 + rnd() * 0.24})`; c.lineWidth = 2 + rnd() * 4.5; c.lineCap = 'round';
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
        c.beginPath();
        for (let q = 0; q <= longo; q += 6) { const x = x0 + dx + Math.sin(q * 0.03 + fase) * amp, y = y0 + dy + q; if (q === 0) c.moveTo(x, y); else c.lineTo(x, y); }
        c.stroke();
      }
    }
    for (let i = 0; i < 24; i++) { const x = rnd() * s, y = rnd() * s; c.fillStyle = `rgba(255,240,210,${0.1 + rnd() * 0.14})`; c.beginPath(); c.ellipse(x, y, 3 + rnd() * 5, 12 + rnd() * 22, 0, 0, 7); c.fill(); }
  });
}

/** o CORTE da tora: os anéis, o miolo e a casca em volta (no disco de 0 a 1) */
export function aneisDaTora(): THREE.CanvasTexture {
  const t = novaTextura('chales-aneis', 1, (c, s) => {
    const rnd = sorteio(1207), m = s / 2;
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s);
    for (let r = 5; r < m; r += 6 + rnd() * 6) { c.strokeStyle = `rgba(150,95,50,${0.2 + rnd() * 0.22})`; c.lineWidth = 1.8 + rnd() * 1.6; c.beginPath(); c.ellipse(m, m, r, r * (0.94 + rnd() * 0.08), rnd(), 0, 7); c.stroke(); }
    c.strokeStyle = 'rgba(88,54,30,0.95)'; c.lineWidth = s * 0.07; c.beginPath(); c.arc(m, m, m - s * 0.034, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(90,55,30,0.5)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(m, m); c.lineTo(m + m * 0.42, m + m * 0.2); c.lineTo(m + m * 0.8, m + m * 0.24); c.stroke();
  }, 128);
  t.repeat.set(1, 1);
  return t;
}

/** o MURO DE PEDRA: pedra irregular de cinco cinzas quentes, assentada com o rejunto claro */
export function muroDePedra(): THREE.CanvasTexture {
  return novaTextura('chales-muro-de-pedra', 1.9, (c, s) => {
    const rnd = sorteio(8080), k = new THREE.Color();
    const css = (hex: number, l: number): string => `#${k.set(hex).offsetHSL(0, 0, l).getHexString()}`;
    c.fillStyle = css(P.chaleRejunto, -0.1); c.fillRect(0, 0, s, s);
    // fiadas de altura parecida, cada pedra com a sua largura, de quina comida
    const fiadas = 7, alto = s / fiadas, tons = [P.chalePedra, P.chalePedraClara, P.chalePedraEscura, P.chalePedra, P.seixoClaro];
    for (let j = 0; j < fiadas; j++) {
      const larguras: number[] = []; let soma = 0;
      while (soma < 0.999) { const q = Math.min(1 - soma, 0.12 + rnd() * 0.13); larguras.push(1 - soma - q < 0.09 ? 1 - soma : q); soma += larguras[larguras.length - 1]; }
      let x = rnd() * s;
      for (const q of larguras) {
        const w = q * s, y = j * alto, cor = css(tons[Math.floor(rnd() * tons.length)], (rnd() - 0.5) * 0.07), f = 4 + rnd() * 2, cantos = [0, 0, 0, 0].map(() => 7 + rnd() * 10), dy = (rnd() - 0.5) * 4;
        for (const dx of [-s, 0, s]) for (const ddy of [-s, 0, s]) {
          const X = x + dx + f, Y = y + ddy + f + dy, W = w - f * 1.6, H = alto - f * 1.6;
          if (X > s || X + W < 0 || Y > s || Y + H < 0) continue;
          c.fillStyle = 'rgba(80,66,50,0.35)'; caixinha(c, X + 1, Y + 3, W, H, cantos); c.fill();
          c.fillStyle = cor; caixinha(c, X, Y, W, H, cantos); c.fill();
          c.fillStyle = 'rgba(255,255,255,0.2)'; caixinha(c, X + 4, Y + 3, W * 0.72, H * 0.3, [6, 6, 6, 6]); c.fill();
        }
        x = (x + w) % s;
      }
    }
  }, 512);
}
function caixinha(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number[]): void {
  const m = Math.min(w, h) / 2 - 0.5, [a, b, d, e] = r.map((q) => Math.max(0.5, Math.min(q, m)));
  c.beginPath(); c.moveTo(x + a, y); c.lineTo(x + w - b, y); c.quadraticCurveTo(x + w, y, x + w, y + b); c.lineTo(x + w, y + h - d); c.quadraticCurveTo(x + w, y + h, x + w - d, y + h);
  c.lineTo(x + e, y + h); c.quadraticCurveTo(x, y + h, x, y + h - e); c.lineTo(x, y + a); c.quadraticCurveTo(x, y, x + a, y); c.closePath();
}

// ================================================================== a madeira

export const madeira = (cor: number): THREE.MeshToonMaterial => toon(cor, { mapa: veioDeMadeira() });
export const casca = (cor: number = P.casaca): THREE.MeshToonMaterial => toon(cor, { mapa: cascaDeArvore() });
export const corte = (): THREE.MeshToonMaterial => toon(P.chaleTabuaClara, { mapa: aneisDaTora() });
export const pedraDeMuro = (): THREE.MeshToonMaterial => toon(0xffffff, { mapa: muroDePedra() });

/** caixa de madeira com o veio em metros, correndo no comprido */
export function tabua(pai: THREE.Object3D, l: number, a: number, p: number, cor: number, x: number, y: number, z: number, giro: readonly [number, number, number] = [0, 0, 0]): THREE.Mesh {
  const m = por(pai, uvEmMetrosPorTriangulo(new THREE.BoxGeometry(l, a, p)), madeira(cor), x, y, z);
  m.rotation.set(giro[0], giro[1], giro[2]);
  return m;
}

/** a TORA de `a` até `b`: a casca (ou a madeira lisa) e as duas pontas com os anéis */
export function tora(pai: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, cor: number = P.chaleTora, opts: { r2?: number; gomos?: number; comCasca?: boolean; semPontas?: boolean } = {}): void {
  const d = b.clone().sub(a), L = d.length(), r2 = opts.r2 ?? r, gomos = opts.gomos ?? 10, q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize());
  const geo = new THREE.CylinderGeometry(r2, r, L, gomos, 1, true), uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * 2 * r, uv.getY(i) * L);
  // (o veio do kit corre deitado no `u`: na madeira lisa os dois trocam de lugar)
  if (!opts.comCasca) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
  geo.applyQuaternion(q);
  por(pai, geo, opts.comCasca ? casca(cor) : madeira(cor), (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  if (opts.semPontas) return;
  for (const [onde, raio, lado] of [[a, r, -1], [b, r2, 1]] as const) {
    const disco = new THREE.CircleGeometry(raio * 0.995, gomos).rotateX(-lado * Math.PI / 2).applyQuaternion(q);
    por(pai, disco, corte(), onde.x, onde.y, onde.z);
  }
}

// ================================================================== a pedra

const ruidoNoPonto = (x: number, y: number, z: number, k: number): number => {
  const n = Math.sin(x * 1.9 + k) * Math.cos(y * 2.3 - k * 1.7) + Math.sin(z * 2.1 + k * 2.3 + x) * 0.8 + Math.sin((x + y + z) * 3.7 + k * 5.1) * 0.35;
  return n / 2.15;
};
/**
 * A PEDRA DA SERRA, só a geometria (a cor vai nos vértices: o cinza de cada faceta, o pé mais escuro e o MUSGO nas
 * que olham para cima). `achata` é a altura em relação à largura. Centrada, com o fundo enterrado um quarto.
 */
export function geoPedra(r: number, semente: number, opts: { achata?: number; musgo?: number; detalhe?: number; tom?: number } = {}): THREE.BufferGeometry {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, opts.detalhe ?? 1).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position as THREE.BufferAttribute, q = v3(0, 0, 0), achata = opts.achata ?? 0.72;
  const rnd = sorteio(Math.floor(semente * 7919) + 3), giro = rnd() * 6.28, sx = 0.88 + rnd() * 0.34, sz = 0.88 + rnd() * 0.3;
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i);
    const k = 1 + ruidoNoPonto(q.x * 1.3, q.y * 1.3, q.z * 1.3, semente * 9.1) * 0.24;
    q.multiplyScalar(k * r); q.x *= sx; q.z *= sz; q.y *= achata;
    p.setXYZ(i, q.x, q.y, q.z);
  }
  const f = g.toNonIndexed().rotateY(giro);
  f.computeVertexNormals();
  const n = f.attributes.normal, pos = f.attributes.position, cor = new Float32Array(pos.count * 3), c = new THREE.Color(), base = new THREE.Color(opts.tom ?? P.chalePedra), clara = new THREE.Color(P.chalePedraClara), escura = new THREE.Color(P.chalePedraEscura), m1 = new THREE.Color(P.musgo), m2 = new THREE.Color(P.musgoClaro), musgo = opts.musgo ?? 0.5;
  for (let i = 0; i < pos.count; i += 3) {
    const ny = n.getY(i), y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3 / (r * achata), s = rnd();
    c.copy(base).lerp(s > 0.5 ? clara : escura, Math.abs(s - 0.5) * 1.1).lerp(escura, Math.max(0, -y) * 0.5);
    if (ny > 1 - musgo * 0.62 && y > 0) c.copy(m1).lerp(m2, 0.25 + rnd() * 0.75);
    for (let j = 0; j < 3; j++) cor.set([c.r, c.g, c.b], (i + j) * 3);
  }
  f.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  return f;
}
export const PINTADA = (): THREE.MeshToonMaterial => toon(0xffffff, { corPorVertice: true });
export function pedra(pai: THREE.Object3D, r: number, semente: number, x: number, y: number, z: number, opts: Parameters<typeof geoPedra>[2] = {}): THREE.Mesh {
  return por(pai, geoPedra(r, semente, opts), PINTADA(), x, y + r * (opts.achata ?? 0.72) * 0.55, z);
}

/** a cor lisa nos vértices (para juntar tudo o que é miúdo numa malha só) */
export function pintada(geo: THREE.BufferGeometry, cor: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo, k = new THREE.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3);
  if (g.attributes.uv) g.deleteAttribute('uv');
  for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

// ================================================================== o telhado

/** a tabuinha: 1 de largura, 1 de comprimento (desce no `+Z`), a ponta de baixo mais grossa e a quina comida */
let geoTabuinha: THREE.BufferGeometry | null = null;
function tabuinha(): THREE.BufferGeometry {
  if (geoTabuinha) return geoTabuinha;
  // o tampo (a ponta de baixo com as quinas comidas) e a saia em volta dele: o fundo encosta na laje e não se vê
  const c: Array<[number, number]> = [[-0.47, 0], [-0.47, 0.88], [-0.33, 1], [0.33, 1], [0.47, 0.88], [0.47, 0]], pos: number[] = [];
  for (let i = 1; i < 5; i++) for (const q of [c[0], c[i], c[i + 1]]) pos.push(q[0], 1, q[1]);
  for (let i = 0; i < 5; i++) { const [a, b] = [c[i], c[i + 1]]; pos.push(a[0], 1, a[1], a[0], 0, a[1], b[0], 1, b[1], b[0], 1, b[1], a[0], 0, a[1], b[0], 0, b[1]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return (geoTabuinha = g);
}

export interface AguaDeTelhado { /** o canto de cima, à esquerda de quem olha a água de frente */ alto: THREE.Vector3; /** o sentido da cumeeira (unitário) e o comprimento dela */ ao: THREE.Vector3; comprimento: number; /** o sentido em que a água desce (unitário) e quanto ela tem */ desce: THREE.Vector3; queda: number; cor: number; semente?: number; fiada?: number; largura?: number; /** a fração de tabuinhas com musgo */ musgo?: number }
/**
 * UMA ÁGUA DE TELHAS DE MADEIRA: a laje por baixo e as tabuinhas num lote, fiada por fiada, cada uma com o tom, a
 * largura e o torto dela, a de cima passando por cima da de baixo. O musgo aparece nas de baixo, em manchas.
 */
export function aguaDeTelhado(pai: THREE.Object3D, lote: Lote, o: AguaDeTelhado): void {
  const rnd = sorteio(Math.floor((o.semente ?? 1) * 991) + 17), fiada = o.fiada ?? 0.42, larg = o.largura ?? 0.36, fora = v3(0, 0, 0).crossVectors(o.desce, o.ao).normalize();
  if (fora.y < 0) fora.multiplyScalar(-1);
  const base = new THREE.Matrix4().makeBasis(o.ao.clone(), fora, o.desce.clone()), destro = base.determinant() > 0;
  const giro = new THREE.Quaternion().setFromRotationMatrix(destro ? base : new THREE.Matrix4().makeBasis(o.ao.clone().multiplyScalar(-1), fora, o.desce.clone()));
  // a laje
  const laje = por(pai, uvEmMetrosPorTriangulo(new THREE.BoxGeometry(o.comprimento, 0.1, o.queda)), madeira(P.chaleViga));
  laje.quaternion.copy(giro);
  laje.position.copy(o.alto).addScaledVector(o.ao, o.comprimento / 2).addScaledVector(o.desce, o.queda / 2).addScaledVector(fora, -0.05);
  const tom = new THREE.Color(), base2 = new THREE.Color(o.cor), claro = new THREE.Color(P.chaleTelhaClara).lerp(base2, 0.45), escuro = new THREE.Color(P.chaleTelhaEscura).lerp(base2, 0.55), musgo = new THREE.Color(P.musgo), eixo = v3(1, 0, 0), q = new THREE.Quaternion(), p = v3(0, 0, 0), fiadas = Math.ceil(o.queda / fiada);
  for (let j = 0; j < fiadas; j++) {
    const desce = o.queda - (fiadas - j) * fiada, comp = fiada * 1.32;
    let x = -(j % 2) * larg * 0.5;
    while (x < o.comprimento) {
      const w = larg * (0.78 + rnd() * 0.44), a = Math.max(0, x), b = Math.min(o.comprimento, x + w);
      x += w;
      if (b - a < 0.05) continue;
      const s = rnd();
      tom.copy(base2).lerp(s > 0.5 ? claro : escuro, Math.abs(s - 0.5) * 1.5);
      if ((o.musgo ?? 0) > 0 && Math.sin(a * 1.3 + j * 0.9 + (o.semente ?? 1) * 3) + rnd() * 0.9 > 1.9 - (o.musgo ?? 0) * 1.4) tom.lerp(musgo, 0.45 + rnd() * 0.35);
      // (a ponta de baixo levanta: é a sombra dela que desenha a fiada)
      q.setFromAxisAngle(eixo, -0.075 - rnd() * 0.03).premultiply(giro);
      p.copy(o.alto).addScaledVector(o.ao, (a + b) / 2).addScaledVector(o.desce, Math.max(-0.04, desce) + (rnd() - 0.5) * 0.02).addScaledVector(fora, 0.012);
      lote.por(null, p, q, v3(b - a, 0.05, comp + (rnd() - 0.5) * 0.05), tom.getHex());
    }
  }
}
export const loteDeTabuinhas = (): Lote => new Lote(tabuinha(), toon(0xffffff));
export { SEM_GIRO };
