import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { novaTextura, sorteio } from '../texturasDeChao';

/**
 * O BARQUINHO DE PAPEL do Gravetinho, dobrado do mapa do condomínio: é o chapéu dele e são os que ele deixa em cima do
 * balcão da recepção (`recepcao.ts`). O casco abre em duas pontas, o bico do meio sobe, e o mapa atravessa as dobras.
 */
export const LARGURA_DO_BARQUINHO = 0.54;

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** o MAPA à mão: o rio, as trilhas de tracinho, os chalés, as árvores e o coração onde é o chalé dos dois */
function mapaDoCondominio(): THREE.CanvasTexture {
  return novaTextura('chales-mapa-de-papel', 0.6, (c, s) => {
    const rnd = sorteio(4711); c.fillStyle = css(P.papelDoMapa); c.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(176,140,92,${0.03 + rnd() * 0.05})`; c.beginPath(); c.arc(rnd() * s, rnd() * s, 6 + rnd() * 26, 0, 7); c.fill(); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    // (o chapéu mostra o terço de baixo do desenho: é ali que mora o que se lê)
    for (const [cor, l] of [[P.mapaRioBeira, 0.072], [P.mapaRio, 0.05]] as const) { c.strokeStyle = css(cor); c.lineWidth = s * l; c.beginPath(); c.moveTo(s * 0.6, s * 0.42); c.bezierCurveTo(s * 0.74, s * 0.6, s * 0.42, s * 0.68, s * 0.55, s * 0.82); c.bezierCurveTo(s * 0.62, s * 0.9, s * 0.8, s * 0.88, s * 0.86, s * 1.02); c.stroke(); }
    c.strokeStyle = css(P.mapaTrilha); c.lineWidth = s * 0.012; c.setLineDash([s * 0.024, s * 0.024]); c.beginPath(); c.moveTo(s * 0.06, s * 0.9); c.bezierCurveTo(s * 0.2, s * 0.76, s * 0.3, s * 0.94, s * 0.44, s * 0.8); c.moveTo(s * 0.62, s * 0.76); c.bezierCurveTo(s * 0.74, s * 0.72, s * 0.8, s * 0.8, s * 0.94, s * 0.78); c.stroke(); c.setLineDash([]);
    const casinha = (x: number, y: number, cor: number): void => { c.fillStyle = css(cor); c.beginPath(); c.moveTo(x - s * 0.036, y); c.lineTo(x, y - s * 0.062); c.lineTo(x + s * 0.036, y); c.closePath(); c.fill(); };
    casinha(s * 0.18, s * 0.92, P.mapaChale); casinha(s * 0.76, s * 0.72, P.mapaChale); casinha(s * 0.42, s * 0.62, P.mapaChale); casinha(s * 0.9, s * 0.9, P.mapaChale);
    c.strokeStyle = css(P.mapaMata); c.lineWidth = s * 0.014; for (const [x, y] of [[0.1, 0.82], [0.38, 0.93], [0.68, 0.94], [0.88, 0.7], [0.5, 0.54], [0.32, 0.68]] as const) { c.beginPath(); for (const k of [0, 1]) { c.moveTo((x - 0.024) * s, (y - k * 0.03) * s); c.lineTo(x * s, (y - 0.03 - k * 0.03) * s); c.lineTo((x + 0.024) * s, (y - k * 0.03) * s); } c.stroke(); }
    // o coração, à esquerda do bico
    const hx = s * 0.29, hy = s * 0.845, r = s * 0.036; c.fillStyle = css(P.chalePortaVermelha); c.beginPath(); c.moveTo(hx, hy + r); c.bezierCurveTo(hx - r * 2, hy - r * 0.2, hx - r, hy - r * 1.5, hx, hy - r * 0.4); c.bezierCurveTo(hx + r, hy - r * 1.5, hx + r * 2, hy - r * 0.2, hx, hy + r); c.fill();
  }, 512);
}
export const papelDoMapa = (): THREE.MeshToonMaterial => toon(0xffffff, { mapa: mapaDoCondominio(), doubleSide: true });

/** o barquinho, com a boca de baixo em `y = 0` (é por ali que ele veste a cabeça) e as pontas no `x`; `largo` é de ponta a ponta */
export function geoBarquinho(largo = LARGURA_DO_BARQUINHO, gomos = 24): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], k = largo / LARGURA_DO_BARQUINHO, frente = 0.6;
  const tri = (...v: ReadonlyArray<readonly [number, number, number]>): void => { for (const [x, y, z] of v) { pos.push(x * k, y * k, z * k); uv.push(x + (z >= 0 ? 0 : 0.3) + frente / 2, y + 0.02); } };
  /** o casco: a boca, a beira (que afina e sobe nas duas pontas) e a dobra para dentro */
  const anel = (i: number, qual: 0 | 1 | 2): readonly [number, number, number] => {
    const a = (i / gomos) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), ponta = Math.pow(Math.abs(c), 3);
    if (qual === 0) return [c * 0.142, 0, n * 0.128];
    const z = Math.sign(n) * Math.pow(Math.abs(n), 1.35) * 0.182, y = 0.088 + ponta * 0.062;
    return qual === 1 ? [c * 0.27, y, z] : [c * 0.225, y - 0.034, z * 0.74];
  };
  for (let i = 0; i < gomos; i++) for (const q of [0, 1] as const) { const a = anel(i, q), b = anel(i + 1, q), c = anel(i, (q + 1) as 1 | 2), d = anel(i + 1, (q + 1) as 1 | 2); tri(a, c, b); tri(b, c, d); }
  // o bico do meio: quatro panos de papel, com a dobra na frente
  const e = [-0.178, 0.05, 0] as const, d = [0.178, 0.05, 0] as const, f = [0, 0.035, 0.115] as const, t = [0, 0.035, -0.115] as const, alto = [0, 0.262, 0] as const;
  tri(e, f, alto); tri(f, d, alto); tri(d, t, alto); tri(t, e, alto);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
