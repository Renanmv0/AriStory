import * as THREE from 'three';
import { brilhoEmLote, pinturaAcesa, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { NOME_DO_RESORT, pintarOsPeixes } from '../chales/nome';
import { fundir, juntarCores } from '../fundir';
import { Lote } from '../lojaDeRoupas';
import { hex, por, serifa, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { tramaDeTecido } from '../texturasDeCasa';
import { caixa, comTextura, haste, pronta } from './kit';
import { geoNuvem } from './maqueteDoResort';
import { letra, ripado, silhuetaDeAviao } from './texturasDoAeroporto';

/**
 * =============================================== A SALA DOS DESTINOS
 *
 * A salinha azul-noite ao lado do painel de partidas do aeroporto grande (pedido do Renan, 2026-12-25: "um lugar no
 * aeroporto grande para ver os destinos possíveis […] também precisa ser bonito e detalhado"). É uma sala à parte, e não um
 * canto do saguão, para a luz poder ser baixa: quem brilha é o destino.
 *
 *   fundo (−Z) ..... um pedaço de avião com cinco janelas: uma por destino. A aberta tem a vista do resort; as outras estão com
 *                    a cortininha abaixada, esperando
 *   esquerda (−X) .. a rota em latão, com o aviãozinho que anda nela, e o sofá
 *   meio ........... a ilhinha do destino (`maqueteDoResort.ts`)
 *   frente (+Z) .... a saída para o saguão, a estante de folhetos
 *
 * DESTINO NOVO entra em `DESTINOS`: abre a janela seguinte sozinho.
 */
export const SALA = { x0: -6.4, x1: 6.4, z0: -5, z1: 5, alto: 4.3, porta: { x: -3.5, meia: 1.15 }, /** o painel de avião */ avioneta: { meia: 5.1, y0: 0.72, y1: 3.35 }, /** o meio da ilha */ ilha: { x: 1.15, z: 0.55 }, sofa: { x: -5.72, z: -0.35 }, folhetos: { x: -5.85, z: 2.9 } } as const;
export interface Destino { id: string; nome: string }
/** os destinos que já existem, na ordem em que as janelas se abrem (a do meio primeiro) */
export const DESTINOS: readonly Destino[] = [{ id: 'chales', nome: NOME_DO_RESORT }];
/** o meio, a meia largura e a meia altura de cada janela; a ordem é a de abrir */
export const JANELAS: ReadonlyArray<{ x: number; l: number; a: number }> = [{ x: 0, l: 0.78, a: 0.98 }, { x: 1.95, l: 0.6, a: 0.8 }, { x: -1.95, l: 0.6, a: 0.8 }, { x: 3.85, l: 0.6, a: 0.8 }, { x: -3.85, l: 0.6, a: 0.8 }];
export const JANELA_Y = 2.12;

const suave = THREE.MathUtils.smoothstep;
const DOURADO = hex(P.destinoLatao), CLARO = hex(P.destinoLataoClaro);
const redondo = (l: number, a: number, r = l * 0.86): THREE.Vector2[] => { const s = new THREE.Shape(), q = Math.min(r, l, a); s.moveTo(-l + q, -a); s.lineTo(l - q, -a); s.absarc(l - q, -a + q, q, -Math.PI / 2, 0, false); s.lineTo(l, a - q); s.absarc(l - q, a - q, q, 0, Math.PI / 2, false); s.lineTo(-l + q, a); s.absarc(-l + q, a - q, q, Math.PI / 2, Math.PI, false); s.lineTo(-l, -a + q); s.absarc(-l + q, -a + q, q, Math.PI, Math.PI * 1.5, false); return s.getPoints(9); };
const noLugar = (pontos: readonly THREE.Vector2[], x: number, y: number): THREE.Vector2[] => pontos.map((p) => new THREE.Vector2(p.x + x, p.y + y));

// ================================================================== a casca: a noite, o lambri e as muretas

/** a parede de noite: o azul que clareia embaixo, a poeira da Via Láctea, as estrelas e a constelação de Peixes em fio de ouro */
function noitePintada(l: number, a: number, semente: number, peixes: boolean): THREE.CanvasTexture {
  return texturaDePlaca(`destinos-noite-${semente}`, 2048, Math.round(2048 * a / l), (c, w, h) => {
    const u = w / l, rnd = sorteio(semente), f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#0f1b3b'); f.addColorStop(0.55, '#1b3160'); f.addColorStop(1, '#34598f'); c.fillStyle = f; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const k = rnd(), x = k * w, y = h * (0.62 - k * 0.42) + (rnd() - 0.5) * h * 0.34, r = (0.25 + rnd() * 0.6) * u, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, ['rgba(150,180,240,0.10)', 'rgba(200,170,230,0.08)', 'rgba(130,210,230,0.08)'][i % 3]); g.addColorStop(1, 'rgba(120,150,220,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 520; i++) { const x = rnd() * w, y = rnd() * h, r = (0.004 + rnd() * rnd() * 0.013) * u; c.fillStyle = `rgba(255,${240 + Math.floor(rnd() * 15)},${205 + Math.floor(rnd() * 50)},${0.35 + rnd() * 0.6})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    if (peixes) {
      // os dois peixes amarrados pelo rabo: a constelação de verdade, simplificada
      const pts: ReadonlyArray<readonly [number, number]> = [[0.62, 0.1], [0.66, 0.05], [0.7, 0.1], [0.67, 0.17], [0.62, 0.1], [0.58, 0.2], [0.53, 0.3], [0.48, 0.38], [0.55, 0.35], [0.63, 0.32], [0.72, 0.31], [0.8, 0.3], [0.85, 0.25], [0.91, 0.27], [0.91, 0.35], [0.85, 0.37], [0.8, 0.3]];
      c.strokeStyle = 'rgba(242,208,138,0.55)'; c.lineWidth = 0.012 * u; c.beginPath(); pts.forEach(([x, y], i) => { if (i) c.lineTo(x * w, y * h); else c.moveTo(x * w, y * h); }); c.stroke();
      for (const [x, y] of pts) { const g = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, 0.1 * u); g.addColorStop(0, 'rgba(255,240,200,0.9)'); g.addColorStop(0.25, 'rgba(255,230,170,0.35)'); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.fillRect(x * w - 0.1 * u, y * h - 0.1 * u, 0.2 * u, 0.2 * u); }
    }
  });
}

/** uma parede: a noite em cima, o lambri azul de almofadas embaixo, os frisos de latão e o fio de luz; a face em `z = 0`, olhando para `+Z` */
function parede(l: number, semente: number, peixes: boolean, furo = 0): THREE.Group {
  const g = new THREE.Group(), a = SALA.alto, y0 = 0.98, noite = new THREE.Shape([[-l / 2, y0], [l / 2, y0], [l / 2, a], [-l / 2, a]].map(([x, y]) => new THREE.Vector2(x, y)));
  // (o `furo` é o vão atrás da janela aberta: a vista mora para lá da parede)
  if (furo) noite.holes.push(new THREE.Path([[-furo, y0 + 0.02], [-furo, 3.24], [furo, 3.24], [furo, y0 + 0.02]].map(([x, y]) => new THREE.Vector2(x, y))));
  const pano = new THREE.ShapeGeometry(noite), pp = pano.attributes.position, uv = pano.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, pp.getX(i) / l + 0.5, (pp.getY(i) - y0) / (a - y0)); por(g, pano, pinturaAcesa(noitePintada(l, a - y0, semente, peixes)), 0, 0, 0).userData.semSombra = true;
  por(g, new THREE.BoxGeometry(l, y0, 0.08), P.destinoNoite, 0, y0 / 2, 0.02); por(g, caixa(l - 0.014, 0.16, 0.11, 0.02), P.destinoNoiteFunda, 0, 0.08, 0.066);
  const n = Math.round(l / 0.92), q = l / n; for (let i = 0; i < n; i++) { const x = -l / 2 + q * (i + 0.5); por(g, caixa(q - 0.2, 0.56, 0.05, 0.022), P.destinoNoiteClara, x, 0.54, 0.06); por(g, caixa(q - 0.36, 0.4, 0.05, 0.02), P.destinoNoite, x, 0.54, 0.075); }
  por(g, caixa(l, 0.07, 0.15, 0.03), P.destinoLatao, 0, y0 + 0.01, 0.06); por(g, new THREE.BoxGeometry(l, 0.022, 0.09), P.destinoLatao, 0, 0.19, 0.06);
  por(g, new THREE.BoxGeometry(l, 0.2, 0.3), P.destinoNoiteFunda, 0, a - 0.02, 0.0); por(g, caixa(l, 0.09, 0.22, 0.03), P.destinoLatao, 0, a - 0.16, 0.05); por(g, new THREE.BoxGeometry(l - 0.1, 0.03, 0.05), toon(P.destinoEstrela, { glow: 1 }), 0, a - 0.225, 0.1).userData.semSombra = true;
  return g;
}
/** a mureta baixa do lado da câmera, com o corrimão de latão */
export function muretaDaNoite(l: number): THREE.Group {
  const g = new THREE.Group(); por(g, caixa(l, 0.42, 0.2, 0.03), P.destinoNoite, 0, 0.21, 0); por(g, new THREE.BoxGeometry(l + 0.004, 0.1, 0.23), P.destinoNoiteFunda, 0, 0.05, 0); const c = por(g, new THREE.CylinderGeometry(0.035, 0.035, l, 12), P.destinoLatao, 0, 0.5, 0); c.rotation.z = Math.PI / 2;
  const n = Math.max(1, Math.round(l / 1.3)); for (let i = 0; i <= n; i++) haste(g, P.destinoLatao, 0.022, 0.09, -l / 2 + 0.06 + i * (l - 0.12) / n, 0.41, 0, 8); return pronta(g, 'mureta-da-noite');
}
export function cascaDosDestinos(): THREE.Group {
  const g = new THREE.Group(), W = SALA.x1 - SALA.x0, D = SALA.z1 - SALA.z0; const f = parede(W, 812, false, 1.36); f.position.set(0, 0, SALA.z0); const e = parede(D, 1212, true); e.position.set(SALA.x0, 0, 0); e.rotation.y = Math.PI / 2; g.add(f, e);
  g.userData.peca = 'casca-dos-destinos'; return juntarCores(g);
}
/** a rosa dos ventos do chão, em volta da ilha: os anéis de latão, as horas do mundo e as pontas */
export function rosaDoChao(): THREE.CanvasTexture {
  const t = texturaDePlaca('destinos-rosa', 1024, 1024, (c, s) => {
    const m = s / 2; c.fillStyle = hex(P.destinoNoite); c.beginPath(); c.arc(m, m, m, 0, 7); c.fill(); c.fillStyle = hex(P.destinoNoiteFunda); c.beginPath(); c.arc(m, m, m * 0.9, 0, 7); c.fill();
    const anel = (r: number, l: number): void => { c.strokeStyle = DOURADO; c.lineWidth = l * m; c.beginPath(); c.arc(m, m, r * m, 0, 7); c.stroke(); }; anel(0.985, 0.012); anel(0.9, 0.008); anel(0.52, 0.008);
    c.save(); c.translate(m, m); for (let i = 0; i < 120; i++) { c.save(); c.rotate(i * Math.PI / 60); c.fillStyle = DOURADO; c.fillRect(-0.003 * m, -0.975 * m, 0.006 * m, (i % 5 ? 0.03 : 0.06) * m); c.restore(); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < (k ? 4 : 8); i++) { c.save(); c.rotate(k ? i * Math.PI / 2 : i * Math.PI / 4 + Math.PI / 8); const L = (k ? 0.88 : 0.7) * m, b = (k ? 0.085 : 0.045) * m; c.fillStyle = k ? CLARO : hex(P.destinoNoiteClara); c.beginPath(); c.moveTo(0, -L); c.lineTo(b, -b); c.lineTo(0, 0); c.fill(); c.fillStyle = k ? DOURADO : hex(P.destinoNoite); c.beginPath(); c.moveTo(0, -L); c.lineTo(-b, -b); c.lineTo(0, 0); c.fill(); c.restore(); }
    c.restore();
  });
  return t;
}
/** as estrelas que piscam nas duas paredes: um lote */
export class EstrelasDaSala {
  readonly malha: THREE.InstancedMesh; private readonly f: Array<readonly [number, number]> = []; private t = 0; private readonly c = new THREE.Color();
  constructor(n = 64) {
    const rnd = sorteio(51), m = new THREE.Matrix4(); this.malha = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.destinoEstrela, 0.9), n); this.malha.name = 'estrelas-da-sala'; this.malha.userData.semSombra = true; this.malha.frustumCulled = false;
    for (let i = 0; i < n; i++) { const fundo = rnd() < 0.5, k = 0.1 + rnd() * 0.2, y = fundo ? 3.5 + rnd() * 0.5 : 1.3 + rnd() * 2.6; m.makeScale(k, k, k); if (fundo) m.setPosition(SALA.x0 + 0.3 + rnd() * (SALA.x1 - SALA.x0 - 0.6), y, SALA.z0 + 0.16); else m.setPosition(SALA.x0 + 0.16, y, SALA.z0 + 0.3 + rnd() * (SALA.z1 - SALA.z0 - 0.6)); this.malha.setMatrixAt(i, m); this.malha.setColorAt(i, this.c.setScalar(0.5)); this.f.push([rnd() * 6.28, 0.6 + rnd() * 1.6]); }
  }
  update(dt: number): void { this.t += dt; this.f.forEach(([a, v], i) => this.malha.setColorAt(i, this.c.setScalar(0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(a + this.t * v), 3)))); if (this.malha.instanceColor) this.malha.instanceColor.needsUpdate = true; }
}

// ================================================================== a vista da janela

/** a vista em três folhas, uma atrás da outra: a serra e o céu; o vale com o rio e a casa em cima dele; e, pertinho, a asa */
function vista(folha: 0 | 1): THREE.CanvasTexture {
  return texturaDePlaca(`destinos-vista-${folha}`, 768, 940, (c, w, h) => {
    const u = w / 100, H = h / u, rnd = sorteio(2024 + folha); c.save(); c.scale(u, u); c.lineCap = 'round';
    const morro = (y: number, alto: number, passo: number, cor: string, fase: number): void => { c.fillStyle = cor; c.beginPath(); c.moveTo(-2, H); for (let x = -2; x <= 102; x += 2) c.lineTo(x, y - (Math.sin(x * passo + fase) * 0.6 + Math.sin(x * passo * 2.3 + fase * 2) * 0.4) * alto); c.lineTo(102, H); c.fill(); };
    if (folha === 0) {
      const g = c.createLinearGradient(0, 0, 0, H * 0.62); g.addColorStop(0, '#6fb7dc'); g.addColorStop(0.55, '#bfe3e4'); g.addColorStop(1, '#ffe9bd'); c.fillStyle = g; c.fillRect(0, 0, 100, H);
      const s = c.createRadialGradient(70, 40, 0, 70, 40, 34); s.addColorStop(0, 'rgba(255,250,220,1)'); s.addColorStop(0.2, 'rgba(255,240,190,0.95)'); s.addColorStop(0.24, 'rgba(255,232,170,0.5)'); s.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = s; c.fillRect(0, 0, 100, H);
      morro(63, 7, 0.075, '#a9cdd6', 1.1); morro(70, 6, 0.1, '#86b8bd', 2.6); morro(77, 5, 0.13, '#64a098', 0.4);
    } else {
      // o vale: a mata em fileiras, a cachoeira ao fundo e o rio descendo em S até a beira de baixo
      const pinho = (x: number, y: number, t: number, cor: string): void => { c.fillStyle = cor; for (let k = 0; k < 4; k++) { const yy = y - t * (0.12 + k * 0.2), l = t * (0.27 - k * 0.055); c.beginPath(); c.moveTo(x - l, yy); c.lineTo(x, yy - t * 0.36); c.lineTo(x + l, yy); c.fill(); } };
      morro(84, 3, 0.12, '#4d8f6d', 1.7); for (let i = 0; i < 26; i++) pinho(i * 4.1 + rnd() * 2, 87 + rnd() * 3, 9 + rnd() * 5, ['#3f8262', '#4c926b', '#357357'][i % 3]); morro(91, 2, 0.1, '#79b65a', 0.6);
      c.fillStyle = '#93958c'; c.beginPath(); c.moveTo(40, 93); c.lineTo(43, 80); c.lineTo(57, 80); c.lineTo(61, 93); c.fill(); c.fillStyle = '#e3f7f6'; c.fillRect(45.5, 80, 9, 14); c.strokeStyle = '#a6dce4'; c.lineWidth = 0.7; for (const x of [47.6, 50, 52.4]) { c.beginPath(); c.moveTo(x, 81); c.lineTo(x, 93); c.stroke(); }
      const rio = (l: number, cor: string): void => { c.fillStyle = cor; c.beginPath(); c.moveTo(46 - l, 92); c.bezierCurveTo(37 - l, 100, 62 - l, 106, 30 - l * 2, H + 2); c.lineTo(80 + l * 2, H + 2); c.bezierCurveTo(78 + l, 106, 55 + l, 100, 55 + l, 92); c.fill(); }; rio(2.2, '#ead9a6'); rio(0, '#4fb7c4'); rio(-3.4, '#2f9aae');
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 0.6; for (let i = 0; i < 12; i++) { const y = 97 + i * 2.3, x = 50 + Math.sin(i * 1.3) * 7, l = 1.6 + i * 0.5; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 0.8, x + l, y); c.stroke(); }
      // a casa grande de um lado ao outro do rio, com a vidraça acesa
      c.fillStyle = '#a7a296'; c.fillRect(31, 97, 7, 8); c.fillRect(62, 97, 7, 8); c.fillStyle = '#b87b48'; c.fillRect(29, 95.6, 42, 2.2); c.fillStyle = '#c98d57'; c.beginPath(); c.moveTo(33, 96); c.lineTo(50, 79); c.lineTo(67, 96); c.fill(); c.fillStyle = '#ffe49a'; c.beginPath(); c.moveTo(39, 95); c.lineTo(50, 84); c.lineTo(61, 95); c.fill(); c.strokeStyle = '#6f4529'; c.lineWidth = 0.7; for (const x of [44.5, 50, 55.5]) { c.beginPath(); c.moveTo(x, 95); c.lineTo(x, 84 + Math.abs(x - 50)); c.stroke(); } c.strokeStyle = '#7d5a44'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(29, 97.4); c.lineTo(50, 76.6); c.lineTo(71, 97.4); c.stroke();
      for (const [x, y, t, cor] of [[14, 104, 12, '#8d4a45'], [84, 103, 11, '#567289'], [91, 113, 13, '#5f7f5c']] as const) { c.fillStyle = '#c98d57'; c.beginPath(); c.moveTo(x - t * 0.42, y); c.lineTo(x, y - t * 0.95); c.lineTo(x + t * 0.42, y); c.fill(); c.strokeStyle = cor; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - t * 0.52, y + 0.6); c.lineTo(x, y - t * 1.02); c.lineTo(x + t * 0.52, y + 0.6); c.stroke(); c.fillStyle = '#ffe49a'; c.fillRect(x - 0.2, y - 4.4, 2.6, 2.8); c.fillStyle = '#6f4529'; c.fillRect(x - 3, y - 4.2, 2, 4.2); }
      for (const [x, y, t] of [[4, 108, 17], [23, 112, 14], [75, 110, 13], [98, 104, 16], [8, 121, 19], [90, 124, 18]] as const) pinho(x, y, t, '#2f6b4c');
      // a carpa pulando no remanso
      c.save(); c.translate(56, 113); c.rotate(-0.55); c.fillStyle = hex(P.koiLaranja); c.beginPath(); c.ellipse(0, 0, 4.6, 1.9, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-4, 0); c.lineTo(-7.4, -2.4); c.lineTo(-6.6, 0); c.lineTo(-7.4, 2.4); c.fill(); c.fillStyle = hex(P.koiCreme); c.beginPath(); c.ellipse(-0.6, -0.6, 1.5, 0.9, 0, 0, 7); c.fill(); c.fillStyle = '#2f3440'; c.beginPath(); c.arc(3, -0.5, 0.4, 0, 7); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 0.6; for (const r of [2.4, 4]) { c.beginPath(); c.ellipse(51, 117.6, r, r * 0.34, 0, 0, 7); c.stroke(); }
    }
    c.restore();
  });
}
const luzDaCortina = (): THREE.CanvasTexture => texturaDePlaca('destinos-atras-da-cortina', 64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff6dc'); g.addColorStop(1, '#ffe2a0'); c.fillStyle = g; c.fillRect(0, 0, w, h); });

/** a parede de AVIÃO com as cinco janelas: a do destino que existe, aberta; as outras, com a cortininha abaixada */
export class ParedeDeAviao {
  readonly group = new THREE.Group();
  /** uma por janela, na ordem de `JANELAS`: 0 abaixada, 1 aberta */ readonly aberta: number[] = JANELAS.map((_, i) => (i < DESTINOS.length ? 1 : 0));
  private readonly cortinas: THREE.Group[] = []; private readonly nuvens: THREE.InstancedMesh; private readonly folhas: THREE.Mesh[] = []; private t = 0; private readonly M = new THREE.Matrix4();
  constructor() {
    const g = this.group, S = SALA.avioneta, fixo = new THREE.Group(); g.add(fixo); g.userData.peca = 'parede-de-aviao'; const cy = (S.y0 + S.y1) / 2, meia = (S.y1 - S.y0) / 2;
    // a chapa creme com os furos, a costura de rebites, a faixa azul e o bagageiro com a luz embaixo
    const f = new THREE.Shape(noLugar(redondo(S.meia, meia, 0.34), 0, cy)); for (const j of JANELAS) f.holes.push(new THREE.Path(noLugar(redondo(j.l, j.a), j.x, JANELA_Y)));
    por(fixo, new THREE.ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3 }).translate(0, 0, 0.04), P.destinoCreme);
    const rebite = new Lote(new THREE.SphereGeometry(0.016, 6, 4).scale(1, 1, 0.5), toon(P.destinoCremeSombra)), q0 = new THREE.Quaternion(); for (let x = -S.meia + 0.2; x <= S.meia - 0.19; x += 0.16) for (const y of [S.y0 + 0.1, S.y1 - 0.36]) rebite.por(null, new THREE.Vector3(x, y, 0.292), q0, 1, P.destinoCremeSombra);
    for (const x of [-4.82, -2.9, -0.98, 0.98, 2.9, 4.82]) for (let y = S.y0 + 0.24; y < S.y1 - 0.42; y += 0.16) rebite.por(null, new THREE.Vector3(x, y, 0.292), q0, 1, P.destinoCremeSombra); rebite.montar(g);
    por(fixo, new THREE.BoxGeometry(S.meia * 2 - 0.5, 0.055, 0.02), P.aeroCoral, 0, S.y0 + 0.2, 0.287); por(fixo, new THREE.BoxGeometry(S.meia * 2 - 0.5, 0.03, 0.02), P.destinoNoiteClara, 0, S.y0 + 0.265, 0.287);
    por(fixo, caixa(S.meia * 2 - 0.3, 0.26, 0.42, 0.11, 4), P.destinoCreme, 0, S.y1 - 0.1, 0.3); por(fixo, new THREE.BoxGeometry(S.meia * 2 - 0.8, 0.03, 0.06), toon(P.destinoEstrela, { glow: 1 }), 0, S.y1 - 0.24, 0.38); for (let i = 0; i < 5; i++) { const x = -4 + i * 2; por(fixo, caixa(0.34, 0.035, 0.03, 0.012), P.destinoLatao, x, S.y1 - 0.12, 0.52); }
    JANELAS.forEach((j, i) => {
      const y = JANELA_Y, anel = (fora: number, dentro: number, prof: number, bisel: number, cor: number, z: number): void => { const s = new THREE.Shape(noLugar(redondo(j.l + fora, j.a + fora, (j.l + fora) * 0.86), j.x, y)); s.holes.push(new THREE.Path(noLugar(redondo(j.l + dentro, j.a + dentro, (j.l + dentro) * 0.86), j.x, y))); por(fixo, new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3 }).translate(0, 0, z), cor); };
      anel(0.17, 0.045, 0.03, 0.04, P.lojaEsquadria, 0.27); anel(0.055, 0.012, 0.02, 0.012, P.destinoLatao, 0.34); anel(0.05, -0.05, 0.05, 0.012, P.destinoCremeSombra, 0.12);
      // a plaquinha de latão embaixo: o nome de quem já existe, ou "em breve"
      const nome = DESTINOS[i]?.nome; por(fixo, caixa(j.l * 1.5, 0.15, 0.03, 0.012), P.destinoLatao, j.x, y - j.a - 0.23, 0.3); const arte = texturaDePlaca(`destinos-janela-${nome ?? 'breve'}`, 512, 72, (c, w, h) => { const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0, CLARO); d.addColorStop(1, DOURADO); c.fillStyle = d; c.fillRect(0, 0, w, h); c.fillStyle = nome ? '#4a2f10' : 'rgba(74,47,16,0.6)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serifa(nome ? h * 0.66 : h * 0.5, !nome); c.fillText(nome ?? 'em breve', w / 2, h * 0.53); }); por(fixo, new THREE.PlaneGeometry(j.l * 1.44, 0.12), toon(0xffffff, { mapa: arte }), j.x, y - j.a - 0.23, 0.317);
      // atrás do vidro
      if (nome) { const l = j.l * 2.5, a = l * 940 / 768; [vista(0), vista(1)].forEach((m, k) => { const p = por(g, new THREE.PlaneGeometry(l * (1.34 - k * 0.1), a * (1.2 - k * 0.08)), k ? recorte(m) : pinturaAcesa(m), j.x, y + 0.14, -0.3 + k * 0.15); p.userData.semSombra = true; p.name = `vista-${k}`; this.folhas.push(p); }); }
      else { const p = por(g, new THREE.PlaneGeometry(j.l * 2.1, j.a * 2.1), pinturaAcesa(luzDaCortina()), j.x, y, 0.03); p.userData.semSombra = true; p.name = 'luz-da-cortina'; }
      const c = new THREE.Group(); c.name = `cortininha-${i}`; g.add(c); c.position.set(j.x, y, 0.13); const pano = new THREE.Shape(redondo(j.l + 0.03, j.a + 0.03)); por(c, new THREE.ExtrudeGeometry(pano, { depth: 0.025, bevelEnabled: false }), toon(P.destinoCreme, { glow: 0.3 })); for (let k = 0; k < 5; k++) por(c, new THREE.BoxGeometry(j.l * 1.7 * (k === 0 || k === 4 ? 0.82 : 1), 0.012, 0.012), P.destinoCremeSombra, 0, -j.a * 0.62 + k * j.a * 0.31, 0.03); por(c, caixa(0.26, 0.05, 0.05, 0.02), P.destinoLatao, 0, -j.a * 0.8, 0.04); fundir(juntarCores(c)); this.cortinas.push(c);
    });
    // a asa, na janela aberta: a ponta virada para cima com o vermelho da companhia
    const asa = new THREE.Group(), J = JANELAS[0]; asa.position.set(J.x + 0.98, JANELA_Y - 0.66, -0.02); asa.scale.setScalar(0.82); g.add(asa); asa.name = 'asa-na-janela'; const a = new THREE.Shape([[0.8, -0.42], [0.8, -0.1], [-0.42, 0.12], [-0.5, 0.06]].map(([x, y]) => new THREE.Vector2(x, y))); por(asa, new THREE.ExtrudeGeometry(a, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }), P.aeroAco); const w = new THREE.Shape([[-0.5, 0.06], [-0.42, 0.12], [-0.47, 0.42], [-0.57, 0.42]].map(([x, y]) => new THREE.Vector2(x, y))); por(asa, new THREE.ExtrudeGeometry(w, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }), P.aeroCoral); por(asa, new THREE.SphereGeometry(0.018, 8, 6), toon(P.aeroLuzVerde, { glow: 1 }), -0.53, 0.43, 0.02);
    fundir(juntarCores(asa)); fundir(juntarCores(fixo));
    this.nuvens = new THREE.InstancedMesh(geoNuvem(1), toon(0xffffff, { corPorVertice: true, glow: 0.3 }), 4); this.nuvens.name = 'nuvens-da-janela'; this.nuvens.userData.semSombra = true; this.nuvens.frustumCulled = false; g.add(this.nuvens); this.update(0);
  }
  update(dt: number): void {
    this.t += dt; const J = JANELAS[0];
    for (let i = 0; i < 4; i++) { const k = ((this.t * 0.022 * (1 + i * 0.2) + i * 0.29) % 1), e = 0.12 + i * 0.03; this.M.makeScale(e * 1.4, e, e * 0.6).setPosition(J.x + 1.15 - k * 2.3, JANELA_Y + 0.62 - i * 0.2 + Math.sin(this.t * 0.4 + i) * 0.02, -0.22 + (i % 2) * 0.05); this.nuvens.setMatrixAt(i, this.M); } this.nuvens.instanceMatrix.needsUpdate = true;
    JANELAS.forEach((j, i) => { const c = this.cortinas[i], k = this.aberta[i]; c.position.y = JANELA_Y + k * j.a * 2.05; c.visible = k < 0.98; });
  }
}
const recortes = new Map<string, THREE.MeshBasicMaterial>();
/** a folha recortada da vista (o céu dela é vazado), acesa como a de trás */
function recorte(mapa: THREE.Texture): THREE.MeshBasicMaterial { let m = recortes.get(mapa.uuid); if (!m) { m = pinturaAcesa(mapa).clone(); m.alphaTest = 0.5; recortes.set(mapa.uuid, m); } return m; }

// ================================================================== a rota

/** os pontos da rota no painel (0 a 1, com `y` para baixo) */
const PARADAS: ReadonlyArray<{ x: number; y: number; nome: string }> = [{ x: 0.085, y: 0.7, nome: 'casa' }, { x: 0.29, y: 0.62, nome: 'aqui!' }, { x: 0.645, y: 0.66, nome: 'pista de terra' }, { x: 0.89, y: 0.5, nome: NOME_DO_RESORT }];
const arcoDoVoo = (k: number): [number, number] => { const a = PARADAS[1], b = PARADAS[2]; return [a.x + (b.x - a.x) * k, a.y - 0.12 + (b.y - a.y) * k - Math.sin(k * Math.PI) * 0.34]; };
export const ROTA = { l: 5.4, a: 1.5, y: 2.42, z: -0.35 } as const;
/** o painel da rota (a face em `z = 0`, olhando para `+Z`): esmalte azul, fio de ouro, e o aviãozinho de latão que anda no arco */
export class PainelDaRota {
  readonly group = new THREE.Group(); private readonly aviao = new THREE.Group(); private t = 0;
  constructor() {
    const g = this.group, { l, a } = ROTA, fixo = new THREE.Group(); g.add(fixo); g.userData.peca = 'painel-da-rota';
    por(fixo, caixa(l + 0.2, a + 0.2, 0.08, 0.035, 3), P.destinoLatao, 0, 0, 0.05); por(fixo, caixa(l + 0.06, a + 0.06, 0.05, 0.02), P.destinoNoiteFunda, 0, 0, 0.075);
    const arte = texturaDePlaca(`destinos-rota-${NOME_DO_RESORT}`, 2048, Math.round(2048 * a / l), (c, w, h) => {
      const f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#16315e'); f.addColorStop(1, '#23608a'); c.fillStyle = f; c.fillRect(0, 0, w, h); const rnd = sorteio(64);
      c.strokeStyle = 'rgba(242,208,138,0.13)'; c.lineWidth = 2; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(i * w / 12, 0); c.quadraticCurveTo(i * w / 12 + (i - 6) * 14, h / 2, i * w / 12, h); c.stroke(); } for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(0, i * h / 5); c.quadraticCurveTo(w / 2, i * h / 5 + 26, w, i * h / 5); c.stroke(); }
      // as terras, em esmalte verde com a beira dourada
      const terra = (cx: number, cy: number, rx: number, ry: number, s: number): void => { c.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * Math.PI * 2, r = 1 + Math.sin(q * 3 + s) * 0.1 + Math.sin(q * 5 + s * 2) * 0.07 + Math.sin(q * 9 + s) * 0.03; const x = cx * w + Math.cos(q) * rx * w * r, y = cy * h + Math.sin(q) * ry * h * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); c.fillStyle = '#4e9c80'; c.fill(); c.strokeStyle = DOURADO; c.lineWidth = 6; c.stroke(); };
      terra(0.185, 0.76, 0.17, 0.2, 1.3); terra(0.775, 0.72, 0.2, 0.25, 2.9); for (let i = 0; i < 40; i++) { const x = 0.63 + rnd() * 0.31, y = 0.56 + rnd() * 0.32; if (Math.abs(x - 0.89) < 0.06 && y < 0.72) continue; const t = 13 + rnd() * 12; c.fillStyle = 'rgba(38,92,74,0.75)'; c.beginPath(); c.moveTo(x * w - t * 0.5, y * h); c.lineTo(x * w, y * h - t * 1.6); c.lineTo(x * w + t * 0.5, y * h); c.fill(); }
      const traco = (pts: ReadonlyArray<readonly [number, number]>, on: number, off: number, l2: number): void => { c.setLineDash([on, off]); c.lineCap = 'round'; c.strokeStyle = CLARO; c.lineWidth = l2; c.beginPath(); pts.forEach(([x, y], i) => { if (i) c.lineTo(x * w, y * h); else c.moveTo(x * w, y * h); }); c.stroke(); c.setLineDash([]); };
      const [casa, aqui, terraBatida, fim] = PARADAS, liga = (p: { x: number; y: number }, q: { x: number; y: number }, onda: number, voltas: number): Array<[number, number]> => Array.from({ length: 41 }, (_, i) => { const k = i / 40; return [p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k + Math.sin(k * Math.PI * voltas) * onda * Math.sin(k * Math.PI)]; });
      traco(liga(casa, aqui, 0.07, 2), 1, 17, 8); traco(Array.from({ length: 51 }, (_, i) => arcoDoVoo(i / 50)), 24, 18, 7); traco(liga(terraBatida, fim, 0.1, 4), 1, 17, 8);
      const bola = (p: { x: number; y: number }, r: number): void => { const x = p.x * w, y = p.y * h, g2 = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); g2.addColorStop(0, CLARO); g2.addColorStop(1, DOURADO); c.fillStyle = g2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#17315d'; c.beginPath(); c.arc(x, y, r * 0.86, 0, 7); c.fill(); };
      bola(casa, 62); bola(aqui, 68); bola(terraBatida, 58); bola(fim, 92); c.fillStyle = CLARO;
      { const x = casa.x * w, y = casa.y * h; c.beginPath(); c.moveTo(x - 38, y); c.lineTo(x, y - 36); c.lineTo(x + 38, y); c.fill(); c.fillRect(x - 27, y - 2, 54, 32); c.fillStyle = hex(P.aeroCoral); c.beginPath(); c.moveTo(x, y + 24); c.bezierCurveTo(x - 26, y + 4, x - 10, y - 10, x, y + 4); c.bezierCurveTo(x + 10, y - 10, x + 26, y + 4, x, y + 24); c.fill(); }
      { c.save(); c.translate(aqui.x * w, aqui.y * h); c.rotate(-0.5); c.scale(44, 44); c.fillStyle = CLARO; silhuetaDeAviao(c); c.restore(); }
      { const x = terraBatida.x * w, y = terraBatida.y * h; c.fillStyle = CLARO; c.fillRect(x - 3, y - 34, 5, 62); c.fillStyle = hex(P.aeroCoral); c.beginPath(); c.moveTo(x + 2, y - 34); c.lineTo(x + 40, y - 24); c.lineTo(x + 40, y - 13); c.lineTo(x + 2, y - 8); c.fill(); c.fillStyle = hex(P.koiCreme); c.beginPath(); c.moveTo(x + 15, y - 30.6); c.lineTo(x + 27, y - 27.4); c.lineTo(x + 27, y - 11.4); c.lineTo(x + 15, y - 9.6); c.fill(); c.fillStyle = CLARO; c.beginPath(); c.ellipse(x, y + 29, 30, 5, 0, 0, 7); c.fill(); }
      pintarOsPeixes(c, fim.x * w, fim.y * h + 4, 62);
      c.textAlign = 'center'; c.textBaseline = 'middle'; PARADAS.forEach((p, i) => { const y = p.y * h + (i === 3 ? 134 : 104), px = i === 3 ? 60 : 48; c.font = i === 3 ? serifa(px) : letra(px, 800); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,36,70,0.75)'; c.strokeText(p.nome, p.x * w, y); c.fillStyle = i === 1 ? hex(P.destinoEstrela) : CLARO; c.fillText(p.nome, p.x * w, y); });
    });
    por(fixo, new THREE.PlaneGeometry(l, a), toon(0xffffff, { mapa: arte }), 0, 0, 0.102); fundir(juntarCores(fixo));
    const v = this.aviao; v.name = 'aviaozinho-da-rota'; g.add(v); por(v, new THREE.CapsuleGeometry(0.036, 0.17, 6, 14).rotateZ(-Math.PI / 2), P.destinoLataoClaro); const asa = new THREE.Shape([[0.05, 0], [-0.03, 0.19], [-0.07, 0.19], [-0.045, 0], [-0.07, -0.19], [-0.03, -0.19]].map(([x, y]) => new THREE.Vector2(x, y))); por(v, new THREE.ExtrudeGeometry(asa, { depth: 0.012, bevelEnabled: false }).translate(0, 0, -0.006), P.destinoLatao); const cauda = new THREE.Shape([[-0.09, 0], [-0.13, 0.075], [-0.15, 0.075], [-0.135, 0], [-0.15, -0.075], [-0.13, -0.075]].map(([x, y]) => new THREE.Vector2(x, y))); por(v, new THREE.ExtrudeGeometry(cauda, { depth: 0.01, bevelEnabled: false }).translate(0, 0, -0.004), P.destinoLatao); fundir(juntarCores(v)); this.update(0);
  }
  update(dt: number): void { this.t += dt; const k = (this.t / 9) % 1.12, u = suave(Math.min(1, k), 0, 1), [x, y] = arcoDoVoo(u), [x2, y2] = arcoDoVoo(Math.min(1, u + 0.02)), [x0, y0] = arcoDoVoo(Math.max(0, u - 0.02)), { l, a } = ROTA; this.aviao.position.set((x - 0.5) * l, (0.5 - y) * a, 0.17); this.aviao.rotation.z = Math.atan2((y0 - y2) * a, (x2 - x0) * l); this.aviao.scale.setScalar(Math.max(0.001, Math.min(1, k * 14, (1.1 - k) * 12))); }
}

// ================================================================== a estante de folhetos, as malas e a palmeira

/** a capa do folheto (a vista, com o nome em cima) */
const capaDoFolheto = (): THREE.CanvasTexture => texturaDePlaca(`destinos-capa-${NOME_DO_RESORT}`, 256, 360, (c, w, h) => { c.fillStyle = hex(P.destinoCreme); c.fillRect(0, 0, w, h); for (const k of [0, 1] as const) { const v = vista(k).image as HTMLCanvasElement; c.drawImage(v, v.width * 0.06, v.height * 0.25, v.width * 0.88, v.height * 0.72, 12, 70, w - 24, h - 118); } c.fillStyle = '#26605c'; c.textAlign = 'center'; c.textBaseline = 'middle'; let px = 40; c.font = serifa(px); while (c.measureText(NOME_DO_RESORT).width > w - 30) { px -= 2; c.font = serifa(px); } c.fillText(NOME_DO_RESORT, w / 2, 40); c.font = letra(18, 700); c.fillText('leve um · leve dois', w / 2, h - 24); });
/** a ESTANTE giratória de folhetos: o pé de latão e três andares com os folhetos em leque; olha para `+Z` */
export function estanteDeFolhetos(): THREE.Group {
  const g = new THREE.Group(); por(g, torneado([[0.0001, 0], [0.24, 0], [0.25, 0.03], [0.1, 0.07], [0.035, 0.12], [0.03, 1.62], [0.0001, 1.64]], 24), P.destinoLatao); por(g, new THREE.SphereGeometry(0.06, 14, 10), P.destinoLataoClaro, 0, 1.68, 0);
  const folhas = new Lote(new THREE.BoxGeometry(0.2, 0.281, 0.012), toon(0xffffff, { mapa: capaDoFolheto() })), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let j = 0; j < 3; j++) { const y = 0.52 + j * 0.4; por(g, new THREE.TorusGeometry(0.2, 0.011, 7, 30).rotateX(Math.PI / 2), P.destinoLatao, 0, y, 0); por(g, new THREE.TorusGeometry(0.245, 0.009, 7, 30).rotateX(Math.PI / 2), P.destinoLatao, 0, y + 0.13, 0); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + (j % 2) * 0.26; por(g, new THREE.CylinderGeometry(0.006, 0.006, 0.24, 5).rotateZ(Math.PI / 2).translate(0.1, 0, 0).rotateY(-a), P.destinoLatao, 0, y, 0); for (let k = 0; k < 2; k++) { q.setFromEuler(e.set(-0.2, Math.PI / 2 - a, 0, 'YXZ')); folhas.por(null, new THREE.Vector3(Math.cos(a) * (0.2 + k * 0.018), y + 0.15 + (k ? -0.004 : 0.012), Math.sin(a) * (0.2 + k * 0.018)), q.clone(), 1); } } }
  folhas.montar(g); return pronta(g, 'estante-de-folhetos');
}

/** as MALAS antigas empilhadas, cheias de adesivo de lugar nenhum (ainda) */
export function malasDeViajante(): THREE.Group {
  const g = new THREE.Group(), couro = tramaDeTecido(); const mala = (l: number, a: number, p: number, cor: number, x: number, y: number, z: number, r: number): void => {
    const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = r; g.add(q); const c = comTextura(caixa(l, a, p, 0.05, 3), couro, cor); c.position.y = a / 2; q.add(c); for (const s of [-1, 1]) { por(q, caixa(0.06, a + 0.016, p + 0.016, 0.012), P.chaleToraEscura, s * l * 0.27, a / 2, 0); por(q, caixa(0.05, 0.06, 0.02, 0.008), P.destinoLatao, s * l * 0.27, a * 0.62, p / 2 + 0.014); } por(q, new THREE.BoxGeometry(l + 0.004, 0.014, p + 0.004), P.chaleToraEscura, 0, a * 0.62, 0);
    por(q, new THREE.TorusGeometry(0.07, 0.013, 7, 16, Math.PI), P.chaleToraEscura, 0, a * 0.66, p / 2 + 0.012); for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const sy of [0.05, a - 0.05]) por(q, new THREE.SphereGeometry(0.038, 8, 6), P.destinoLatao, sx * (l / 2 - 0.03), sy, sz * (p / 2 - 0.03));
    const adesivo = (ax: number, ay: number, t: number, rot: number, qual: number): void => { const m = por(q, new THREE.CircleGeometry(t, 20), toon(0xffffff, { mapa: adesivos(), decal: true }), ax, ay, p / 2 + 0.004); m.rotation.z = rot; m.renderOrder = 2; const u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (qual + u.getX(i)) / 3, u.getY(i)); }; adesivo(-l * 0.09, a * 0.32, a * 0.2, 0.2, 0); adesivo(l * 0.13, a * 0.36, a * 0.19, -0.25, 1); if (l > 0.9) adesivo(l * 0.4, a * 0.34, a * 0.17, 0.1, 2);
  };
  mala(1.12, 0.36, 0.62, P.capyMala, 0, 0, 0, 0.06); mala(0.92, 0.32, 0.52, P.aeroMarca, 0.04, 0.36, 0, -0.1); mala(0.62, 0.26, 0.4, P.chalePortaAmarela, -0.05, 0.68, 0.01, 0.16);
  return pronta(g, 'malas-de-viajante');
}
const adesivos = (): THREE.CanvasTexture => texturaDePlaca('destinos-adesivos', 384, 128, (c, w, h) => { const s = w / 3, disco = (i: number, f: string, b: string): void => { c.fillStyle = b; c.fillRect(i * s, 0, s, h); c.fillStyle = f; c.beginPath(); c.arc(i * s + s / 2, h / 2, s * 0.42, 0, 7); c.fill(); }; disco(0, hex(P.koiCreme), hex(P.aeroCoral)); pintarOsPeixes(c, s / 2, h / 2, s * 0.32); disco(1, hex(P.destinoNoite), hex(P.koiCreme)); c.save(); c.translate(s * 1.5, h / 2); c.rotate(-0.6); c.scale(s * 0.3, s * 0.3); c.fillStyle = CLARO; silhuetaDeAviao(c); c.restore(); disco(2, hex(P.unicornioRosa), hex(P.koiCreme)); c.fillStyle = '#ffffff'; const x = s * 2.5, y = h * 0.42; c.beginPath(); c.moveTo(x, y + 34); c.bezierCurveTo(x - 46, y + 4, x - 20, y - 24, x, y + 2); c.bezierCurveTo(x + 20, y - 24, x + 46, y + 4, x, y + 34); c.fill(); });

/** a palmeira do canto, no vaso de latão canelado: catorze folhas de folíolos caindo dos dois lados da nervura */
export function palmeiraDaSala(alto = 2.3): THREE.Group {
  const g = new THREE.Group(), rnd = sorteio(17); por(g, torneado([[0.0001, 0], [0.24, 0], [0.33, 0.28], [0.36, 0.46], [0.34, 0.5], [0.31, 0.48], [0.0001, 0.42]], 26), P.destinoLatao); por(g, new THREE.TorusGeometry(0.345, 0.018, 7, 28).rotateX(Math.PI / 2), P.destinoLataoClaro, 0, 0.36, 0);
  const pos: number[] = [], cor: number[] = [], c = new THREE.Color(), A = new THREE.Vector3(), T = new THREE.Vector3(), L = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4 + rnd() * 0.3, cai = 0.25 + (i / 15) * 0.95, comp = alto * (0.62 + rnd() * 0.16) * (1.05 - cai * 0.2), dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), base = new THREE.Vector3(dir.x * 0.06, 0.44, dir.z * 0.06);
    const curva = new THREE.QuadraticBezierCurve3(base, base.clone().addScaledVector(dir, comp * 0.2 * cai).add(new THREE.Vector3(0, comp * (1 - cai * 0.32), 0)), base.clone().addScaledVector(dir, comp * (0.3 + cai * 0.5)).add(new THREE.Vector3(0, comp * (0.95 - cai * 0.72), 0)));
    por(g, new THREE.TubeGeometry(curva, 12, 0.009, 5), P.leafMid);
    for (let k = 0; k < 17; k++) { const u = 0.22 + k / 17 * 0.78, t = comp * 0.24 * Math.sin(Math.PI * Math.min(1, 0.22 + u * 0.72)); curva.getPoint(u, A); curva.getTangent(u, T); L.set(-T.z, 0, T.x).normalize(); for (const s of [-1, 1]) { const ponta = p.copy(A).addScaledVector(L, s * t * 0.86).addScaledVector(T, t * 0.55).add(new THREE.Vector3(0, -t * 0.34, 0)), lar = 0.017, q1 = A.clone().addScaledVector(T, -lar), q2 = A.clone().addScaledVector(T, lar), m = A.clone().lerp(ponta, 0.45).add(new THREE.Vector3(0, t * 0.1, 0)); const m1 = m.clone().addScaledVector(T, -lar * 1.5), m2 = m.clone().addScaledVector(T, lar * 1.5); c.set(k % 3 ? P.leafMid : P.leafLight).offsetHSL(0, 0, (rnd() - 0.5) * 0.06); for (const v of [q1, m1, q2, q2, m1, m2, m1, ponta, m2]) { pos.push(v.x, v.y, v.z); cor.push(c.r, c.g, c.b); } } }
  }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); f.computeVertexNormals(); por(g, f, toon(0xffffff, { corPorVertice: true, doubleSide: true })); return pronta(g, 'palmeira-da-sala');
}

// ================================================================== o portal, no saguão

export const PORTAL = { /** o vão */ meia: 0.93, topo: 2.72, /** até onde vai a moldura */ fora: 1.22 } as const;
/** o PORTAL da sala, na parede do saguão (a face em `z = 0`, olhando para `+Z`): uma janela de avião do tamanho de uma porta, com a noite lá dentro */
export function portalDosDestinos(xNaParede = 0): THREE.Group {
  const g = new THREE.Group(), { meia, topo, fora } = PORTAL; const arco = (m: number, t: number, y0: number): THREE.Vector2[] => { const s = new THREE.Shape(); s.moveTo(-m, y0); s.lineTo(m, y0); s.lineTo(m, t - m); s.absarc(0, t - m, m, 0, Math.PI, false); s.lineTo(-m, y0); return s.getPoints(22); };
  const moldura = (fo: number, de: number, prof: number, bisel: number, cor: number, z: number): void => { const s = new THREE.Shape(); s.moveTo(-meia - fo, 0); s.lineTo(-meia - de, 0); s.lineTo(-meia - de, topo - meia); s.absarc(0, topo - meia, meia + de, Math.PI, 0, true); s.lineTo(meia + de, 0); s.lineTo(meia + fo, 0); s.lineTo(meia + fo, topo - meia); s.absarc(0, topo - meia, meia + fo, 0, Math.PI, false); s.lineTo(-meia - fo, 0); por(g, new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3, curveSegments: 22 }).translate(0, 0, z), cor); };
  moldura(fora - meia - 0.06, 0.05, 0.12, 0.06, P.destinoCreme, 0.06); moldura(0.075, 0.03, 0.03, 0.012, P.destinoLatao, 0.24); moldura(0.05, -0.02, 0.16, 0, P.destinoCremeSombra, 0.0);
  // (o canto do vão retangular da parede, por cima do arco)
  // (é um contorno só, em ferradura: arco que encosta no chão não é furo). A ripa continua na linha da da parede ao lado
  const quina = new THREE.Shape(), m0 = meia + 0.04; quina.moveTo(-1.2, 0); quina.lineTo(-m0, 0); quina.lineTo(-m0, topo - meia); quina.absarc(0, topo - meia, m0, Math.PI, 0, true); quina.lineTo(m0, 0); quina.lineTo(1.2, 0); quina.lineTo(1.2, 3.1); quina.lineTo(-1.2, 3.1); quina.closePath();
  const pano = new THREE.ShapeGeometry(quina, 22), uvq = pano.attributes.uv; for (let i = 0; i < uvq.count; i++) uvq.setX(i, uvq.getX(i) + xNaParede); por(g, pano, toon(P.aeroRipado, { mapa: ripado() }), 0, 0, 0);
  // o túnel: o arco de estrelas para dentro, e a noite acesa no fim com a nuvem em cima da ilha
  const casca: number[] = [], uv: number[] = [], idx: number[] = [], linha = arco(meia + 0.02, topo + 0.02, 0).slice(1), F = 1.5; let anda = 0; linha.forEach((p, i) => { if (i) anda += p.distanceTo(linha[i - 1]); for (const z of [0.05, -F]) { casca.push(p.x, p.y, z); uv.push(anda / 6, z === 0.05 ? 0 : 0.3); } if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }); const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(casca, 3)); t.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); t.setIndex(idx); t.computeVertexNormals(); const dentro = pinturaAcesa(noitePintada(10, 3.3, 1212, true)).clone(); dentro.side = THREE.DoubleSide; por(g, t, dentro).userData.semSombra = true;
  const fundo = texturaDePlaca('destinos-portal', 512, 760, (c, w, h) => { const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#0f1b3b'); d.addColorStop(0.6, '#2a4c86'); d.addColorStop(1, '#6fb6d6'); c.fillStyle = d; c.fillRect(0, 0, w, h); const rnd = sorteio(9); for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(255,244,214,${0.3 + rnd() * 0.7})`; c.beginPath(); c.arc(rnd() * w, rnd() * h * 0.62, 0.8 + rnd() * 2.4, 0, 7); c.fill(); } const l = c.createRadialGradient(w / 2, h * 0.72, 0, w / 2, h * 0.72, w * 0.7); l.addColorStop(0, 'rgba(255,236,180,0.95)'); l.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = l; c.fillRect(0, 0, w, h); const tufo = (x: number, y: number, r: number, cor: string): void => { c.fillStyle = cor; for (const [dx, dy, k] of [[0, 0, 1], [-0.95, 0.24, 0.72], [0.95, 0.22, 0.76], [-0.42, -0.42, 0.72], [0.45, -0.36, 0.7]] as const) { c.beginPath(); c.arc(x + dx * r, y + dy * r, r * k, 0, 7); c.fill(); } }; tufo(w * 0.5, h * 0.71, 78, '#dfe9fb'); tufo(w * 0.5, h * 0.7, 72, '#ffffff'); tufo(w * 0.2, h * 0.84, 60, '#eaf1fd'); tufo(w * 0.82, h * 0.85, 64, '#f4f8ff'); c.fillStyle = '#17315d'; c.beginPath(); c.moveTo(w * 0.34, h * 0.93); c.lineTo(w * 0.66, h * 0.93); c.lineTo(w * 0.72, h); c.lineTo(w * 0.28, h); c.fill(); });
  por(g, new THREE.PlaneGeometry(meia * 2 + 0.06, topo + 0.06), pinturaAcesa(fundo), 0, topo / 2, -F).userData.semSombra = true; por(g, new THREE.PlaneGeometry(meia * 2, F).rotateX(-Math.PI / 2), P.destinoNoite, 0, 0.004, -F / 2);
  // a plaquinha em cima, e a luz na soleira
  por(g, caixa(1.66, 0.32, 0.08, 0.03), P.destinoLatao, 0, topo + 0.36, 0.13); por(g, new THREE.PlaneGeometry(1.58, 0.25), pinturaAcesa(texturaDePlaca('destinos-letreiro', 1024, 162, (c, w, h) => { c.fillStyle = '#17294f'; c.fillRect(0, 0, w, h); c.fillStyle = CLARO; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serifa(h * 0.68); c.save(); c.translate(w * 0.5, h * 0.55); 'DESTINOS'.split('').forEach((x, i, l) => c.fillText(x, (i - (l.length - 1) / 2) * w * 0.105, 0)); c.restore(); for (const x of [0.055, 0.945]) { c.save(); c.translate(w * x, h * 0.5); c.rotate(x < 0.5 ? 0.4 : -0.4); c.scale(h * 0.3, h * 0.3); silhuetaDeAviao(c); c.restore(); } })), 0, topo + 0.36, 0.172).userData.semSombra = true;
  // as nuvenzinhas que escaparam
  const n = new Lote(geoNuvem(1), toon(0xffffff, { corPorVertice: true, glow: 0.2 })), q = new THREE.Quaternion(); for (const [x, y, z, e] of [[-0.86, 0.14, 0.34, 0.26], [0.92, 0.12, 0.3, 0.22], [1.1, 0.36, 0.2, 0.14], [-0.6, 0.08, 0.5, 0.13]] as const) n.por(null, new THREE.Vector3(x, y, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), x * 3).clone(), new THREE.Vector3(e * 1.15, e, e)); n.montar(g);
  return pronta(g, 'portal-dos-destinos');
}
