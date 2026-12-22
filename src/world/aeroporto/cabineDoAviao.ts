import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundirComoFundo } from '../fundir';
import { extrudar } from '../lojaDeRoupas';
import { geoCortina, hex, por, texturaDePlaca } from '../moveisDaBoutique';
import { inoxEscovado } from '../texturasDeCasa';
import { novaTextura, sorteio } from '../texturasDeChao';
import { logoBebitoAir } from './checkin';
import { caixa, comTextura, haste, impressa, juntas, pronta, rolo, tela } from './kit';
import { escrever, letra, pictograma } from './texturasDoAeroporto';

/**
 * =============================================== O AVIÃO DA BEBITO AIR, POR DENTRO
 *
 * Uma CASINHA DE BONECA: o tubo corre em X com o nariz em `+X`; o lado de lá (`−Z`, o esquerdo do avião, onde ficam a
 * porta e a janela da dupla) é a parede inteira, curva, com os furos das janelas; o lado da câmera é cortado baixo, com
 * a espessura à mostra, e a lataria pintada desce até a barriga.
 *
 * Tudo sai de uma conta só: `secao(x)` dá o raio e o meio do tubo naquele ponto, e `lateral(x, y)` onde a parede está
 * naquela altura (o piso é `y = 0`). A cabine dos pilotos mora em `cockpit.ts`.
 */
export const CABINE = {
  fundo: -6.2, anteparo: 7.9, nariz: 13.4, painel: 10.55,
  raio: 2.8, meio: 1.15, corte: 0.42, alto: 2.78,
  /** as fileiras (da 10 à 14, da frente para trás), o corredor (meia largura) e os dois lugares de cada lado */
  fileiras: [4.3, 2.7, 1.1, -0.5, -2.1] as readonly number[], corredor: 0.64, lugares: [1.12, 1.97] as const, assento: 0.5,
  /** a fileira 12, a da dupla */
  nossa: 1.1,
  porta: { x: 6.6, meia: 0.56, alto: 2.05 },
  banheiro: { x: -5.2, z: -1.62 }, janela: { y: 1.26, l: 0.46, a: 0.62 },
} as const;
const C = CABINE;

export function secao(x: number): { r: number; y: number } {
  if (x <= 8.4) return { r: C.raio, y: C.meio };
  const k = Math.min(0.9995, (x - 8.4) / (C.nariz - 8.4)); return { r: C.raio * Math.pow(1 - Math.pow(k, 2.1), 0.6), y: C.meio - 0.55 * Math.pow(k, 1.8) };
}
/** a meia largura de dentro na altura `y` */
export function lateral(x: number, y: number, fora = 0): number { const s = secao(x), d = y - s.y, r = s.r + fora; return Math.sqrt(Math.max(0, r * r - d * d)); }

/** uma FITA da parede: a grade em (x, y) assentada na curva; `lado` −1 é a parede de lá */
export function fita(x0: number, x1: number, y0: number, y1: number, lado: -1 | 1, fora = 0, nx = Math.max(1, Math.round((x1 - x0) / 0.8)), ny = 8): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], id: number[] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, y = y0 + (y1 - y0) * j / ny; pos.push(x, y, lado * lateral(x, y, fora)); uv.push(x, y); if (i < nx && j < ny) { const a = j * (nx + 1) + i, b = a + nx + 1; if (lado < 0) id.push(a, a + 1, b, b, a + 1, b + 1); else id.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}

/** o carpete: a mescla petróleo com os coraçõezinhos espaçados e a passadeira do corredor */
function carpete(): THREE.CanvasTexture {
  return novaTextura('aero-carpete-do-aviao', 1.6, (c, s) => {
    const r = sorteio(12); c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); for (let i = 0; i < 5200; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(6,30,44,0.1)'; c.fillRect(r() * s, r() * s, 3, 3); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + (j % 2) * 0.5 + 0.25) * s / 4, y = (j + 0.5) * s / 4, t = s * 0.016; c.fillStyle = 'rgba(255,220,196,0.75)'; c.beginPath(); c.moveTo(x, y + t); c.bezierCurveTo(x - t * 1.9, y - t * 0.3, x - t, y - t * 1.5, x, y - t * 0.5); c.bezierCurveTo(x + t, y - t * 1.5, x + t * 1.9, y - t * 0.3, x, y + t); c.fill(); }
  }, 512);
}
/** o plástico branco da parede: as emendas dos painéis a cada 1,6 m */
function forro(): THREE.CanvasTexture {
  return novaTextura('aero-forro-do-aviao', 1.6, (c, s) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); const g = c.createLinearGradient(0, 0, s, 0); g.addColorStop(0, 'rgba(70,90,105,0.10)'); g.addColorStop(0.08, 'rgba(70,90,105,0)'); g.addColorStop(0.92, 'rgba(70,90,105,0)'); g.addColorStop(1, 'rgba(70,90,105,0.10)'); c.fillStyle = g; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(70,90,105,0.4)'; c.fillRect(0, 0, 3, s); }, 256);
}
/** o tecido das poltronas: a mescla com o risquinho em diagonal */
function tecido(): THREE.CanvasTexture {
  return novaTextura('aero-tecido-da-poltrona', 0.4, (c, s) => { const r = sorteio(5); c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); for (let i = 0; i < 1500; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(8,30,44,0.09)'; c.fillRect(r() * s, r() * s, 3, 3); } c.strokeStyle = 'rgba(255,214,190,0.55)'; c.lineWidth = s * 0.02; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + 0.3 + (j % 2) * 0.5) * s / 4, y = (j + 0.4) * s / 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.07, y - s * 0.07); c.stroke(); } }, 256);
}
/** a lataria de fora: branca em cima, a barriga petróleo, os filetes e os rebites (o `u` é o comprimento, o `v` a volta) */
function lataria(): THREE.CanvasTexture {
  return texturaDePlaca('aero-lataria-da-cabine', 2048, 512, (c, w, h) => {
    const X = (x: number): number => (x - C.fundo) / (C.nariz - C.fundo) * w, r = sorteio(3); c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    const onda = (f: number, cor: string): void => { c.fillStyle = cor; c.beginPath(); c.moveTo(0, h * 0.2 + f); c.bezierCurveTo(w * 0.4, h * 0.24 + f, w * 0.7, h * 0.3 + f, w, h * 0.42 + f); c.lineTo(w, h); c.lineTo(0, h); c.fill(); }; onda(-26, hex(P.aeroCoral)); onda(-13, hex(P.aeroMarcaClara)); onda(0, hex(P.aeroMarca));
    c.fillStyle = 'rgba(40,60,75,0.2)'; for (let x = -5.4; x < 13; x += 1.6) { c.fillRect(X(x), 0, 2.5, h); for (let y = 5; y < h; y += 11) c.fillRect(X(x) - 7, y, 2.6, 2.6); } for (const y of [0.12, 0.5, 0.78]) c.fillRect(0, h * y, w, 2);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; c.fillRect(r() * w, h * 0.3 + r() * h * 0.6, 40 + r() * 120, 3); }
    // a porta do porão, com o trinco
    c.strokeStyle = 'rgba(230,245,250,0.6)'; c.lineWidth = 4; c.beginPath(); c.roundRect(X(4.4), h * 0.34, X(6.2) - X(4.4), h * 0.34, 14); c.stroke(); c.fillStyle = 'rgba(230,245,250,0.7)'; c.fillRect(X(5.1), h * 0.4, 34, 9); c.font = letra(30, 900); c.textAlign = 'center'; c.fillText('malas e saudades', X(5.3), h * 0.56);
    c.save(); c.translate(X(-3.6), h * 0.36); c.scale(0.92, 1); logoBebitoAir(c, 0, 0, 96, '#ffffff', hex(P.aeroPlaca)); c.restore();
  });
}

/** A CASCA: o piso, a parede de lá com as janelas, o corte do lado da câmera, a lataria e o anteparo do fundo */
export function cascaDoAviao(): THREE.Group {
  const g = new THREE.Group(), E = 0.13, W = C.janela, branco = toon(P.aeroAco, { mapa: forro(), doubleSide: true });
  // ---- o piso, acompanhando o tubo
  const xs = [C.fundo, 8.4, 9, 9.6, 10.2, C.painel + 0.1], sh = new THREE.Shape(); sh.moveTo(xs[0], lateral(xs[0], 0)); for (const x of xs.slice(1)) sh.lineTo(x, lateral(x, 0)); for (const x of [...xs].reverse()) sh.lineTo(x, -lateral(x, 0)); sh.closePath();
  const piso = por(g, new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), toon(0x2f7288, { mapa: carpete() }), 0, -0.004, 0); piso.userData.semSombra = true;
  por(g, new THREE.PlaneGeometry(C.anteparo - C.fundo - 0.2, C.corredor * 2 - 0.1).rotateX(-Math.PI / 2), toon(0x245869, { mapa: carpete() }), (C.anteparo + C.fundo) / 2, 0.002, 0); for (const s of [-1, 1]) por(g, new THREE.BoxGeometry(8.4, 0.012, 0.022), toon(0xffe2ae, { glow: 0.8 }), 1.1, 0.006, s * (C.corredor - 0.05));
  // ---- a parede de lá, em dois trechos (a porta fica entre eles)
  const trechos: ReadonlyArray<readonly [number, number]> = [[C.fundo, C.porta.x - C.porta.meia], [C.porta.x + C.porta.meia, 8.3]], Y0 = 0.86, Y1 = 1.66, JZ = -(C.raio - 0.022);
  const janelas: number[] = []; for (let x = C.fileiras[4] - 1.3; x < 5.7; x += 0.8) janelas.push(x);
  for (const [a, b] of trechos) {
    por(g, fita(a, b, 0, 0.66, -1), toon(P.aeroMarca, { mapa: tecido(), doubleSide: true })); por(g, fita(a, b, 0.64, Y0, -1, -0.006), branco); por(g, fita(a, b, 0.645, 0.685, -1, -0.018, undefined, 1), P.aeroCoral); por(g, fita(a, b, Y1, C.alto, -1), branco);
    const f = new THREE.Shape(); f.moveTo(a, Y0); f.lineTo(b, Y0); f.lineTo(b, Y1); f.lineTo(a, Y1); f.closePath();
    const furo = (x: number, m: number): THREE.Path => { const p = new THREE.Path(), l = W.l / 2 + m, h = W.a / 2 + m, r = 0.17 + m, y = W.y; p.moveTo(x - l + r, y - h); p.lineTo(x + l - r, y - h); p.absarc(x + l - r, y - h + r, r, -Math.PI / 2, 0, false); p.lineTo(x + l, y + h - r); p.absarc(x + l - r, y + h - r, r, 0, Math.PI / 2, false); p.lineTo(x - l + r, y + h); p.absarc(x - l + r, y + h - r, r, Math.PI / 2, Math.PI, false); p.lineTo(x - l, y - h + r); p.absarc(x - l + r, y - h + r, r, Math.PI, Math.PI * 1.5, false); return p; };
    const minhas = janelas.filter((x) => x > a + 0.4 && x < b - 0.4); for (const x of minhas) f.holes.push(furo(x, 0));
    por(g, new THREE.ExtrudeGeometry(f, { depth: E, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, JZ - E), branco);
    minhas.forEach((x, i) => {
      const aro = new THREE.Shape(furo(x, 0.052).getPoints(5)); aro.holes.push(furo(x, -0.012)); por(g, extrudar(aro, 0.022, 0.006, 5), 0xffffff, 0, 0, JZ - 0.004);
      const v = por(g, new THREE.PlaneGeometry(W.l + 0.02, W.a + 0.02), toon(P.aeroVidro, { opacity: 0.13, doubleSide: true }), x, W.y, JZ - E + 0.03); v.userData.semSombra = true;
      // a persiana: umas abaixadas até a metade
      const desce = [0.0, 0, 0.42, 0, 0.18, 0, 0.6, 0, 0.0, 0.3, 0][i % 11]; if (Math.abs(x - C.nossa) > 0.9 && desce) { por(g, caixa(W.l - 0.03, W.a * desce, 0.014, 0.006, 1), P.aeroSeda, x, W.y + W.a / 2 - W.a * desce / 2 - 0.01, JZ - 0.045); por(g, caixa(0.12, 0.018, 0.022, 0.006, 1), 0xffffff, x, W.y + W.a / 2 - W.a * desce + 0.01, JZ - 0.042); }
    });
  }
  const P0 = C.porta.x - C.porta.meia, P1 = C.porta.x + C.porta.meia; por(g, fita(P0, P1, C.porta.alto, C.alto, -1, 0, 2, 4), branco);
  // a moldura da porta e o aviso de saída
  for (const x of [P0, P1]) por(g, fita(x - 0.05, x + 0.05, 0, C.porta.alto + 0.06, -1, -0.03, 1, 12), toon(P.aeroAluminio, { doubleSide: true })); por(g, caixa(1.24, 0.09, 0.2, 0.03, 2), P.aeroAluminio, C.porta.x, C.porta.alto + 0.04, -lateral(0, C.porta.alto) + 0.04);
  const sa = new THREE.Group(); sa.position.set(C.porta.x, 2.33, -lateral(0, 2.33) + 0.05); sa.rotation.x = 0.38; g.add(sa); por(sa, caixa(0.66, 0.22, 0.05, 0.02, 2), P.aeroGrafite); tela(sa, texturaDePlaca('aero-saida', 256, 80, (c, w, h) => { c.fillStyle = '#1f8a56'; c.fillRect(0, 0, w, h); c.fillStyle = '#eafff2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(54, 900); c.fillText('SAÍDA', w / 2, h / 2 + 4); }), 0.6, 0.18, 0, 0, 0.028);
  // ---- a lataria de fora: do corte do lado da câmera, por baixo, até o alto da parede de lá
  const aneis: Array<{ x: number; perto: number; longe: number }> = []; const M = C.painel + 0.12; for (const [x, longe] of [[C.fundo, Y0], [-3, Y0], [0, Y0], [3, Y0], [P0 - 0.05, Y0], [P0 - 0.048, -0.03], [P1 + 0.048, -0.03], [P1 + 0.05, Y0], [8.3, Y0]]) aneis.push({ x, perto: C.corte, longe }); // (o lado de lá para embaixo das janelas, e no piso no vão da porta)
  por(g, fita(C.fundo, P0, Y1 - 0.01, C.alto, -1, E), toon(P.aeroAco, { doubleSide: true })); por(g, fita(P1, 8.3, Y1 - 0.01, C.alto, -1, E), toon(P.aeroAco, { doubleSide: true })); por(g, fita(P0, P1, C.porta.alto + 0.06, C.alto, -1, E, 2, 4), toon(P.aeroAco, { doubleSide: true }));
  aneis.push({ x: 8.302, perto: C.corte, longe: 1.02 }); for (const x of [9, 9.6, 10.2, M]) aneis.push({ x, perto: C.corte, longe: 1.02 }); aneis.push({ x: M + 0.002, perto: 1.02, longe: 1.02 }); for (let i = 1; i <= 14; i++) aneis.push({ x: M + (C.nariz - M) * (1 - Math.pow(1 - i / 14, 1.7)), perto: 1.02, longe: 1.02 });
  const V = 34, pos: number[] = [], uv: number[] = [], id: number[] = [];
  aneis.forEach(({ x, perto, longe }, i) => { const s = secao(x), r = s.r + E, ang = (y: number): number => Math.asin(THREE.MathUtils.clamp((y - s.y) / r, -1, 1)), a0 = ang(perto), a1 = -Math.PI - ang(longe); for (let j = 0; j <= V; j++) { const a = a0 + (a1 - a0) * j / V; pos.push(x, s.y + Math.sin(a) * r, Math.cos(a) * r); uv.push((x - C.fundo) / (C.nariz - C.fundo), 1 - (Math.max(0, -a) / 2.6)); if (i < aneis.length - 1 && j < V) { const q = i * (V + 1) + j, b = q + V + 1; id.push(q, q + 1, b, b, q + 1, b + 1); } } });
  const pele = new THREE.BufferGeometry(); pele.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pele.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); pele.setIndex(id); pele.computeVertexNormals(); por(g, pele, toon(0xffffff, { mapa: lataria(), doubleSide: true }));
  // ---- o corte à mostra: o forro de dentro, a espuma no meio e a beira de alumínio
  por(g, fita(C.fundo, M, -0.01, C.corte, 1, 0, 14, 3), toon(P.aeroMarca, { mapa: tecido(), doubleSide: true }));
  const beira = (lado: -1 | 1, y: number, x0: number, x1: number, a: number, b: number, cor: number, dy = 0): void => { const n = 14, p: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; for (const f of [a, b]) p.push(x, y + dy, lado * lateral(x, y, f)); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); m.setIndex(ix); m.computeVertexNormals(); por(g, m, toon(cor, { doubleSide: true })); };
  beira(1, C.corte, C.fundo, M, -0.005, E + 0.012, P.aeroAluminio, 0.012); beira(1, C.corte, C.fundo + 0.05, M - 0.05, 0.03, E - 0.03, P.aeroCoral, 0.016); beira(-1, C.alto, C.fundo, 8.3, -0.005, E + 0.012, P.aeroAluminio, 0.01); beira(-1, C.alto, C.fundo + 0.05, 8.25, 0.03, E - 0.03, P.aeroCoral, 0.014);
  for (const lado of [1, -1] as const) { const l = por(g, fita(C.fundo, lado > 0 ? M : 8.3, lado > 0 ? C.corte - 0.02 : C.alto - 0.03, lado > 0 ? C.corte + 0.012 : C.alto + 0.01, lado, lado > 0 ? -0.006 : -0.006, 14, 1), toon(P.aeroAluminio, { doubleSide: true })); void l; }
  // ---- o anteparo do fundo: o disco cortado no corte da casa de boneca
  const fu = new THREE.Shape(); fu.moveTo(-lateral(0, 0), 0); for (let i = 1; i <= 12; i++) { const y = C.alto * i / 12; fu.lineTo(-lateral(0, y), y); } for (let i = 12; i >= 0; i--) { const y = C.alto * i / 12; fu.lineTo(lateral(0, y), y); } fu.closePath();
  por(g, new THREE.ExtrudeGeometry(fu, { depth: 0.12, bevelEnabled: false }).rotateY(-Math.PI / 2).scale(1, 1, 1), toon(P.aeroSeda), C.fundo + 0.02, 0, 0); por(g, new THREE.BoxGeometry(0.13, 0.05, lateral(0, C.alto) * 2 + 0.04), P.aeroAluminio, C.fundo - 0.04, C.alto + 0.012, 0);
  return pronta(g, 'casca-do-aviao');
}

/** A PORTA do avião (a folha): fechada é no vão; aberta, encosta na lataria do lado de fora, para a frente */
export function portaDoAviao(): THREE.Group {
  const g = new THREE.Group(), p = C.porta, m = p.meia - 0.03, bege = toon(P.aeroAco, { doubleSide: true });
  const folha = fita(-m, m, 0.02, p.alto - 0.03, -1, 0.02, 3, 12); por(g, folha, bege); por(g, fita(-m, m, 0.02, p.alto - 0.03, -1, 0.11, 3, 12), bege); for (const s of [-1, 1]) { const b = fita(s * m - 0.005, s * m + 0.005, 0.02, p.alto - 0.03, -1, 0.06, 1, 12); por(g, b, P.aeroAluminio); }
  por(g, caixa(0.34, 0.42, 0.05, 0.1, 3), P.aeroAluminio, 0, 1.38, -C.raio + 0.0); por(g, caixa(0.25, 0.33, 0.075, 0.08, 3), P.aeroTela, 0, 1.38, -C.raio + 0.004); rolo(g, P.aeroCoral, 0.028, 0.46, 'x', 0.04, 0.86, -C.raio + 0.08, 10); por(g, caixa(0.09, 0.14, 0.09, 0.03, 2), P.aeroGrafite, -0.2, 0.86, -C.raio + 0.05); por(g, fita(-m, m, 0.3, 0.36, -1, 0.0, 3, 1), P.aeroCoral);
  g.name = 'porta-do-aviao'; return pronta(g, 'porta-do-aviao');
}

/** UM PAR DE POLTRONAS olhando para `+X`, com o meio do par em `z = 0` (a do lado do corredor é a de `z` menor em módulo) */
function parDePoltronas(): THREE.Group {
  const g = new THREE.Group(), pano = toon(P.aeroMarcaClara, { mapa: tecido() }), y = C.assento, d = (C.lugares[1] - C.lugares[0]) / 2;
  rolo(g, P.aeroAluminio, 0.03, 1.56, 'z', 0.12, 0.24, 0, 10); rolo(g, P.aeroAluminio, 0.03, 1.56, 'z', -0.2, 0.24, 0, 10); for (const s of [-1, 1]) { const p = por(g, caixa(0.44, 0.24, 0.05, 0.02, 1), P.aeroGrafite, -0.04, 0.12, s * 0.5); void p; }
  for (const s of [-1, 1]) {
    const z = s * d, L = 0.72; por(g, caixa(0.58, 0.16, L, 0.07, 3), pano, 0.05, y - 0.08, z); por(g, caixa(0.6, 0.05, L + 0.02, 0.022, 1), P.aeroGrafite, 0.04, y - 0.17, z);
    const e = new THREE.Group(); e.position.set(-0.22, y - 0.06, z); e.rotation.z = 0.14; g.add(e);
    por(e, caixa(0.15, 0.74, L, 0.07, 3), pano, 0, 0.35, 0); por(e, caixa(0.06, 0.8, L + 0.02, 0.028, 2), P.aeroAco, -0.085, 0.36, 0); for (const q of [-1, 1]) por(e, caixa(0.09, 0.62, 0.09, 0.04, 2), P.aeroMarca, 0.062, 0.34, q * (L / 2 - 0.05));
    // a almofada da cabeça, com o paninho e o coração
    por(e, caixa(0.17, 0.24, 0.5, 0.075, 3), P.aeroMarca, 0.012, 0.72, 0); por(e, caixa(0.182, 0.15, 0.36, 0.07, 2), P.aeroSeda, 0.012, 0.765, 0); const co = new THREE.Shape(); co.moveTo(0, -0.03); co.bezierCurveTo(-0.05, 0.005, -0.03, 0.042, 0, 0.018); co.bezierCurveTo(0.03, 0.042, 0.05, 0.005, 0, -0.03); por(e, extrudar(co, 0.004, 0.003, 4), P.aeroCoral, 0.103, 0.735, 0).rotation.y = Math.PI / 2;
    // as costas (o que vê quem senta atrás): a mesinha fechada, o bolso com a revista e a telinha
    por(e, caixa(0.03, 0.27, L - 0.16, 0.012, 1), P.aeroSeda, -0.125, 0.36, 0); por(e, caixa(0.02, 0.03, 0.07, 0.008, 1), P.aeroGrafite, -0.143, 0.485, 0); por(e, caixa(0.035, 0.2, L - 0.18, 0.012, 1), P.aeroMarca, -0.122, 0.12, 0); por(e, caixa(0.012, 0.2, 0.2, 0.004, 1), s > 0 ? P.aeroCoral : P.aeroPlaca, -0.13, 0.2, 0.08); por(e, caixa(0.03, 0.2, 0.34, 0.015, 1), P.aeroPreto, -0.118, 0.63, 0);
    // o cinto cruzado no assento
    for (const q of [-1, 1]) { const f = por(g, caixa(0.05, 0.012, 0.3, 0.005, 1), P.aeroGrafite, -0.02 + q * 0.015, y + 0.012, z + q * 0.15); f.rotation.y = q * 0.18; } por(g, caixa(0.07, 0.022, 0.08, 0.008, 1), P.inox, -0.01, y + 0.018, z);
  }
  for (const z of [-0.79, 0, 0.79]) { por(g, caixa(0.46, 0.055, 0.085, 0.025, 2), P.aeroGrafite, -0.02, y + 0.21, z); por(g, caixa(0.1, 0.2, 0.05, 0.02, 1), P.aeroAluminio, -0.14, y + 0.09, z); }
  return g;
}

/** as dez duplas de poltronas, juntas por lado */
export function poltronasDoAviao(): THREE.Group[] {
  const z = (C.lugares[0] + C.lugares[1]) / 2; return ([-1, 1] as const).map((s) => { const l = new THREE.Group(); for (const x of C.fileiras) { const p = parDePoltronas(); p.position.set(x, 0, s * z); l.add(p); } fundirComoFundo(l); l.userData.peca = 'poltronas-do-aviao'; return l; });
}

/** OS BAGAGEIROS em cima das janelas: cada tampa com o trinco, o número da fileira e a luz de leitura; a da 13 não fecha */
export function bagageiros(): THREE.Group {
  const g = new THREE.Group(), Y = 2.27, zP = -lateral(0, 2.45) + 0.02; const f = new THREE.Shape(); f.moveTo(0, 0.03); f.quadraticCurveTo(0, 0, 0.05, 0.0); f.lineTo(0.42, 0.03); f.quadraticCurveTo(0.58, 0.09, 0.57, 0.26); f.quadraticCurveTo(0.54, 0.45, 0.36, 0.46); f.lineTo(0, 0.46); f.closePath();
  const perfil = (l: number): THREE.BufferGeometry => new THREE.ExtrudeGeometry(f, { depth: l, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -l / 2).rotateY(-Math.PI / 2);
  C.fileiras.forEach((x, i) => {
    por(g, perfil(1.57), P.aeroAco, x, Y, zP); por(g, perfil(0.03).scale(1.01, 1.02, 1.02), P.aeroAluminio, x + 0.8, Y - 0.004, zP); por(g, caixa(0.2, 0.05, 0.03, 0.012, 1), P.aeroGrafite, x, Y + 0.13, zP + 0.575);
    const pl = new THREE.Group(); pl.position.set(x - 0.45, Y + 0.1, zP + 0.552); pl.rotation.x = 0.32; g.add(pl); impressa(pl, texturaDePlaca(`aero-fileira:${i}`, 192, 72, (c, w, h) => { c.fillStyle = hex(P.aeroMarca); c.beginPath(); c.roundRect(0, 0, w, h, 14); c.fill(); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(50, 900); c.fillText(i === 2 ? '12 A B' : `${10 + i} A B`, w / 2 - (i === 2 ? 18 : 0), h / 2 + 3); if (i === 2) pictograma(c, 'coracao', w - 52, 16, 40, hex(P.aeroCoral), hex(P.aeroMarca)); }), 0.32, 0.12, 0, 0, 0.012);
    for (const q of [-0.14, 0.14]) { const l = por(g, new THREE.CylinderGeometry(0.036, 0.042, 0.03, 14), toon(0xfff3d6, { glow: i === 2 ? 0.95 : 0.4 }), x + q, Y - 0.008, zP + 0.3); l.userData.semSombra = true; }
  });
  por(g, new THREE.BoxGeometry(8, 0.03, 0.05), toon(0xfff3d6, { glow: 0.9 }), 1.1, Y - 0.0, zP + 0.06);
  // a tampa da 13 subiu com a mala do Beto de fora
  const t = por(g, caixa(1.5, 0.04, 0.42, 0.018, 1), P.aeroAco, C.fileiras[3], Y + 0.56, zP + 0.42); t.rotation.x = -0.5; por(g, caixa(0.62, 0.3, 0.42, 0.09, 3), P.ramonVermelho, C.fileiras[3] + 0.1, Y + 0.44, zP + 0.42).rotation.y = 0.2; por(g, caixa(0.1, 0.05, 0.3, 0.02, 1), P.aeroPlaca, C.fileiras[3] + 0.36, Y + 0.6, zP + 0.4).rotation.set(0.5, 0.4, 0.3);
  g.traverse((o) => { o.userData.semSombra = true; }); // (a sombra deles apagava a parede das janelas inteira)
  return pronta(g, 'bagageiros-do-aviao');
}

/** A COZINHA DE BORDO da entrada (do lado da câmera, baixa): os carrinhos embaixo, o tampo, a cafeteira e a cesta de rebuçados */
export function cozinhaDeBordo(): THREE.Group {
  const g = new THREE.Group(), inox = inoxEscovado(), L = 1.9, H = 0.92, D = 0.72; const cx = comTextura(caixa(L, H - 0.05, D, 0.03, 2), inox, P.inox); cx.position.set(0, (H - 0.05) / 2, 0); g.add(cx); por(g, caixa(L + 0.08, 0.055, D + 0.08, 0.022, 2), P.aeroAco, 0, H - 0.02, 0); por(g, new THREE.BoxGeometry(L + 0.01, 0.06, D + 0.01), P.aeroCoral, 0, 0.12, 0);
  for (let i = 0; i < 3; i++) { const x = -0.62 + i * 0.62; por(g, caixa(0.54, 0.66, 0.04, 0.02, 1), i === 1 ? P.aeroMarca : P.aeroAluminio, x, 0.48, -D / 2 - 0.005); por(g, caixa(0.2, 0.05, 0.05, 0.015, 1), P.aeroCoral, x, 0.74, -D / 2 - 0.035); for (let k = 0; k < 3; k++) por(g, new THREE.BoxGeometry(0.44, 0.012, 0.05), P.aeroGrafite, x, 0.3 + k * 0.13, -D / 2 - 0.007); }
  const cf = new THREE.Group(); cf.position.set(-0.62, H + 0.005, 0.08); g.add(cf); por(cf, caixa(0.36, 0.4, 0.34, 0.04, 2), P.aeroGrafite, 0, 0.2, 0.04); por(cf, caixa(0.3, 0.05, 0.4, 0.015, 1), P.inox, 0, 0.025, -0.02); por(cf, new THREE.LatheGeometry([[0, 0], [0.085, 0], [0.095, 0.03], [0.09, 0.12], [0.06, 0.16], [0.064, 0.17]].map(([x, y]) => new THREE.Vector2(x, y)), 22), P.filoCafe, 0, 0.055, -0.14); por(cf, new THREE.SphereGeometry(0.014, 8, 6), toon(0x7be8b4, { glow: 0.9 }), 0.12, 0.34, -0.135);
  for (let i = 0; i < 6; i++) por(g, new THREE.CylinderGeometry(0.042, 0.034, 0.075, 16), i % 2 ? P.aeroCoral : 0xffffff, -0.2 + (i % 3) * 0.1, H + 0.045, -0.12 + Math.floor(i / 3) * 0.11); const ce = new THREE.Group(); ce.position.set(0.32, H + 0.005, -0.04); g.add(ce); por(ce, new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.17, 0.1], [0.176, 0.105], [0.16, 0.1], [0.11, 0.015], [0, 0.015]].map(([x, y]) => new THREE.Vector2(x, y)), 24), toon(P.aeroRipado, { doubleSide: true })); const r = sorteio(9); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.13 * Math.sqrt(i / 26); por(ce, new THREE.SphereGeometry(0.026, 9, 7).scale(1.2, 0.85, 0.9), [P.aeroCoral, P.aeroPlaca, P.aeroMarcaClara, P.ramonPena, P.amaliaManta][i % 5], Math.cos(a) * q, 0.085 + r() * 0.03, Math.sin(a) * q).rotation.y = a; }
  // a pilha de mantinhas
  for (let i = 0; i < 4; i++) por(g, new THREE.CapsuleGeometry(0.032, 0.26, 5, 10).rotateZ(Math.PI / 2).scale(1, 1, 4), i % 2 ? P.aeroMarcaClara : P.amaliaManta, 0.72, H + 0.04 + i * 0.056, 0.02);
  return pronta(g, 'cozinha-de-bordo');
}

/** O BANHEIRO do fundo: a cabininha com a porta sanfonada (que abre), o aviso de ocupado e o que se vê lá dentro */
export function banheiroDoAviao(): THREE.Group {
  const g = new THREE.Group(), L = 1.7, D = 1.5, H = 2.2; for (const [x, z, l, p] of [[-L / 2 + 0.03, 0, 0.06, D], [L / 2 - 0.03, 0, 0.06, D]] as const) por(g, caixa(l, H, p, 0.02, 1), P.aeroAco, x, H / 2, z); por(g, caixa(L + 0.04, 0.09, D + 0.04, 0.03, 2), P.aeroAluminio, 0, H, 0); por(g, caixa(0.42, H, 0.06, 0.02, 1), P.aeroAco, -L / 2 + 0.21, H / 2, D / 2 - 0.03); por(g, caixa(0.36, H, 0.06, 0.02, 1), P.aeroAco, L / 2 - 0.18, H / 2, D / 2 - 0.03); por(g, caixa(1.0, 0.16, 0.06, 0.02, 1), P.aeroAco, 0.02, H - 0.09, D / 2 - 0.03); por(g, new THREE.BoxGeometry(L - 0.1, 0.02, D - 0.1), P.aeroGrafite, 0, 0.01, 0); por(g, new THREE.BoxGeometry(L - 0.1, H - 0.1, 0.02), P.aeroMarcaClara, 0, H / 2, -D / 2 + 0.05);
  // lá dentro: a pia minúscula, o espelho e o vasinho
  por(g, caixa(0.5, 0.1, 0.34, 0.04, 2), P.inox, 0.3, 0.86, -D / 2 + 0.24); tela(g, texturaDePlaca('aero-espelhinho', 96, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#eaf7fb'); q.addColorStop(1, '#a9ccd8'); c.fillStyle = q; c.fillRect(0, 0, w, h); }), 0.4, 0.5, 0.3, 1.4, -D / 2 + 0.065); por(g, caixa(0.44, 0.4, 0.46, 0.09, 3), P.aeroSeda, -0.34, 0.22, -D / 2 + 0.32); por(g, caixa(0.42, 0.44, 0.07, 0.03, 2), P.aeroAco, -0.34, 0.6, -D / 2 + 0.1);
  const pt = new THREE.Group(); pt.name = 'porta-do-banheiro'; pt.position.set(-0.42, 0.04, D / 2 - 0.03); g.add(pt); for (const k of [0, 1]) { const m = por(pt, caixa(0.46, H - 0.24, 0.035, 0.014, 1), k ? P.aeroSeda : tomClaro(P.aeroSeda), 0.225 + k * 0.45, (H - 0.24) / 2, 0); void m; } rolo(pt, P.inox, 0.016, 0.16, 'x', 0.78, 1.0, 0.045, 8);
  impressa(g, texturaDePlaca('aero-banheiro', 256, 128, (c, w, h) => { c.fillStyle = hex(P.aeroPlaca); c.beginPath(); c.roundRect(0, 0, w, h, 20); c.fill(); c.fillStyle = '#191b1f'; c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, 'casa de banho', w / 2, 46, 34, w - 24, 900); c.font = letra(22, 700); c.fillText('(banheiro)', w / 2, 88); }), 0.44, 0.22, L / 2 - 0.27 + 0.02, 1.72, D / 2 + 0.003);
  return pronta(g, 'banheiro-do-aviao');
}
function tomClaro(c: number): number { return new THREE.Color(c).multiplyScalar(0.94).getHex(); }

/** A COPA DO FUNDO: os fornos, a cafeteira grande e o cartaz, encostados no anteparo */
export function copaDoFundo(): THREE.Group {
  const g = new THREE.Group(), inox = inoxEscovado(), L = 3.0; const b = comTextura(caixa(L, 0.95, 0.62, 0.03, 2), inox, P.inox); b.position.set(0, 0.475, 0); g.add(b); por(g, caixa(L + 0.06, 0.05, 0.68, 0.02, 1), P.aeroAco, 0, 0.97, 0); const c2 = comTextura(caixa(L, 0.9, 0.42, 0.03, 2), inox, P.inox); c2.position.set(0, 1.92, -0.1); g.add(c2);
  for (let i = 0; i < 4; i++) { const x = -1.1 + i * 0.73; por(g, caixa(0.64, 0.72, 0.04, 0.02, 1), i === 2 ? P.aeroMarca : P.aeroAluminio, x, 0.52, 0.305); por(g, caixa(0.22, 0.045, 0.05, 0.015, 1), P.aeroCoral, x, 0.8, 0.335); por(g, caixa(0.62, 0.36, 0.04, 0.02, 1), P.aeroGrafite, x, 2.08, 0.105); por(g, new THREE.BoxGeometry(0.44, 0.2, 0.05), toon(P.aeroPlaca, { glow: i === 1 ? 0.75 : 0.05 }), x - 0.04, 2.08, 0.108); por(g, caixa(0.6, 0.3, 0.04, 0.02, 1), P.aeroAluminio, x, 1.68, 0.105); por(g, caixa(0.16, 0.035, 0.04, 0.012, 1), P.aeroGrafite, x, 1.68, 0.135); }
  for (let i = 0; i < 3; i++) { por(g, new THREE.CylinderGeometry(0.09, 0.09, 0.3, 18), i === 1 ? P.aeroCoral : P.inox, -1.05 + i * 0.26, 1.14, 0.02); por(g, new THREE.CylinderGeometry(0.095, 0.095, 0.04, 18), P.aeroGrafite, -1.05 + i * 0.26, 1.3, 0.02); } for (let i = 0; i < 4; i++) por(g, caixa(0.42, 0.02, 0.32, 0.008, 1), i % 2 ? P.aeroSeda : P.aeroMarcaClara, 0.7, 1.005 + i * 0.024, 0.02);
  por(g, new THREE.LatheGeometry([[0, 0], [0.14, 0], [0.16, 0.02], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 26), 0xffffff, 0.12, 1.0, 0.06); for (let i = 0; i < 5; i++) { const a = i * 1.257, n = new THREE.Group(); n.position.set(0.12 + Math.cos(a) * 0.08, 1.02, 0.06 + Math.sin(a) * 0.08); g.add(n); por(n, new THREE.CylinderGeometry(0.044, 0.034, 0.03, 14), 0xe8b36a, 0, 0.015, 0); por(n, new THREE.CylinderGeometry(0.036, 0.036, 0.006, 14), 0xffd873, 0, 0.032, 0); por(n, new THREE.SphereGeometry(0.012, 7, 5).scale(1, 0.3, 1), 0x9a5a2a, 0.01, 0.036, 0.006); }
  void juntas; void haste; return pronta(g, 'copa-do-fundo');
}

/** O CARRINHO de servir, com a toalhinha, as garrafas e os pastéis de nata */
export function carrinhoDeBordo(): THREE.Group {
  const g = new THREE.Group(), inox = inoxEscovado(); const b = comTextura(caixa(0.82, 0.78, 0.42, 0.03, 2), inox, P.inox); b.position.y = 0.5; g.add(b); por(g, caixa(0.88, 0.04, 0.48, 0.018, 1), P.aeroAco, 0, 0.91, 0); por(g, caixa(0.5, 0.014, 0.5, 0.005, 1), P.aeroCoral, 0, 0.934, 0); for (const s of [-1, 1]) por(g, caixa(0.5, 0.18, 0.012, 0.005, 1), P.aeroCoral, 0, 0.85, s * 0.248); for (const x of [-0.33, 0.33]) for (const z of [-0.15, 0.15]) rolo(g, P.aeroBorracha, 0.055, 0.04, 'z', x, 0.055, z, 14); por(g, caixa(0.64, 0.34, 0.02, 0.01, 1), P.aeroMarca, 0, 0.45, 0.215); pictogramaNaChapa(g);
  for (let i = 0; i < 4; i++) { const cor = [0xf0803c, 0x7d2240, 0xffffff, 0x4b2a18][i]; por(g, new THREE.LatheGeometry([[0, 0], [0.042, 0], [0.044, 0.13], [0.018, 0.18], [0.018, 0.22], [0, 0.22]].map(([x, y]) => new THREE.Vector2(x, y)), 16), cor, -0.34 + (i % 2) * 0.1, 0.94, -0.12 + Math.floor(i / 2) * 0.12); } for (let i = 0; i < 4; i++) por(g, new THREE.CylinderGeometry(0.036, 0.03, 0.06, 14), P.aeroCoral, 0.34, 0.965 + i * 0.022, 0.1);
  for (let i = 0; i < 6; i++) { const n = new THREE.Group(); n.position.set(-0.09 + (i % 3) * 0.1, 0.945, -0.06 + Math.floor(i / 3) * 0.11); g.add(n); por(n, new THREE.CylinderGeometry(0.044, 0.034, 0.03, 14), 0xe8b36a, 0, 0.015, 0); por(n, new THREE.CylinderGeometry(0.036, 0.036, 0.006, 14), 0xffd873, 0, 0.032, 0); por(n, new THREE.SphereGeometry(0.012, 7, 5).scale(1, 0.3, 1), 0x9a5a2a, 0.01, 0.036, 0.006); }
  return pronta(g, 'carrinho-de-bordo');
}
function pictogramaNaChapa(g: THREE.Group): void { impressa(g, texturaDePlaca('aero-carrinho-logo', 128, 128, (c, w, h) => { c.fillStyle = hex(P.aeroMarca); c.fillRect(0, 0, w, h); pictograma(c, 'coracao', 18, 18, 92, hex(P.aeroCoral), hex(P.aeroMarca)); }), 0.24, 0.24, 0, 0.45, 0.227); }

/** a divisória baixa da entrada para as poltronas, com o arco e a cortina presa dos dois lados */
export function divisoria(cortina = true): THREE.Group {
  const g = new THREE.Group(), H = 0.98, z1 = lateral(0, 0.3) - 0.04; for (const s of [-1, 1]) { const l = z1 - 0.66; por(g, caixa(0.09, H, l, 0.035, 2), P.aeroSeda, 0, H / 2, s * (0.66 + l / 2)); por(g, caixa(0.13, 0.05, l + 0.03, 0.02, 1), P.aeroAluminio, 0, H, s * (0.66 + l / 2)); por(g, new THREE.BoxGeometry(0.1, 0.07, l - 0.03), P.aeroCoral, 0, 0.3, s * (0.66 + l / 2)); haste(g, P.aeroAluminio, 0.028, 2.26 - H, 0, H, s * 0.68, 10); }
  rolo(g, P.aeroAluminio, 0.028, 1.4, 'z', 0, 2.25, 0, 10); if (cortina) for (const s of [-1, 1]) { const c = por(g, geoCortina(1.0, 2.16, true), toon(P.aeroMarca, { doubleSide: true }), 0, 0.06, s * 0.58); c.rotation.y = Math.PI / 2; }
  return pronta(g, 'divisoria-do-aviao');
}
