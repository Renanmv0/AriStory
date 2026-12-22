import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { hex, texturaDePlaca } from '../moveisDaBoutique';
import { letra, silhuetaDeAviao } from './texturasDoAeroporto';

/**
 * ============================================ OS ADESIVOS DAS MALAS
 *
 * Um ATLAS só (um canvas, um material) com tudo o que os dois já viveram no jogo: cada
 * adesivo é pintado num quadradinho e recortado como adesivo de verdade, com a beirada
 * branca de vinil e uma sombrinha. Adesivo novo = uma linha em `DESENHOS`.
 */

type Pintor = (c: CanvasRenderingContext2D) => void;
type C = CanvasRenderingContext2D;

const cor = (n: number): string => hex(n);
const bola = (c: C, x: number, y: number, rx: number, ry = rx, giro = 0): void => { c.beginPath(); c.ellipse(x, y, rx, ry, giro, 0, 7); c.fill(); };
const cheio = (c: C, f: string, desenho: () => void): void => { c.fillStyle = f; c.beginPath(); desenho(); c.fill(); };
const risco = (c: C, f: string, l: number, desenho: () => void): void => { c.strokeStyle = f; c.lineWidth = l; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); desenho(); c.stroke(); };
const estrelaDe = (c: C, x: number, y: number, r: number, pontas = 5, miolo = 0.5, giro = -Math.PI / 2): void => {
  for (let i = 0; i < pontas * 2; i++) {
    const a = giro + i * Math.PI / pontas, q = i % 2 ? r * miolo : r;
    if (i) c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
};
const carinha = (c: C, x: number, y: number, t: number, f = '#3a2a24'): void => {
  c.fillStyle = f; bola(c, x - t * 0.34, y, t * 0.1, t * 0.13); bola(c, x + t * 0.34, y, t * 0.1, t * 0.13);
  risco(c, f, t * 0.07, () => c.arc(x, y + t * 0.05, t * 0.17, 0.35, Math.PI - 0.35));
  c.fillStyle = 'rgba(255,120,140,0.55)'; bola(c, x - t * 0.55, y + t * 0.2, t * 0.13, t * 0.08); bola(c, x + t * 0.55, y + t * 0.2, t * 0.13, t * 0.08);
};
const coracao = (c: C, x: number, y: number, t: number): void => {
  c.moveTo(x, y + t * 0.8); c.bezierCurveTo(x - t * 1.5, y - t * 0.1, x - t * 0.8, y - t * 1.15, x, y - t * 0.38);
  c.bezierCurveTo(x + t * 0.8, y - t * 1.15, x + t * 1.5, y - t * 0.1, x, y + t * 0.8);
};
const texto = (c: C, t: string, x: number, y: number, px: number, f: string, peso = 900): void => {
  c.save(); c.scale(0.01, 0.01); c.font = letra(px * 100, peso); c.fillStyle = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x * 100, y * 100); c.restore();
};
const faixa = (c: C, x: number, y: number, w: number, h: number, r: number): void => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

/** cada pintor desenha num quadrado de −1 a 1 (o `y` para baixo) */
const DESENHOS = {
  // ------------------------------------------------ do Ari
  'estrela-do-ari': (c) => {
    c.lineJoin = 'round'; c.lineWidth = 0.22; c.strokeStyle = '#ffc93c';
    cheio(c, '#ffd84f', () => estrelaDe(c, 0, 0.04, 0.74, 5, 0.56)); c.stroke();
    carinha(c, 0, 0.02, 0.6);
    c.fillStyle = 'rgba(255,255,255,0.7)'; bola(c, -0.2, -0.38, 0.09, 0.05, -0.6);
  },
  'laco-preto': (c) => {
    for (const s of [-1, 1]) {
      cheio(c, '#24242b', () => { c.moveTo(0, 0); c.bezierCurveTo(s * 0.35, -0.75, s * 0.98, -0.62, s * 0.86, 0); c.bezierCurveTo(s * 0.98, 0.45, s * 0.35, 0.42, 0, 0); });
      cheio(c, '#24242b', () => { c.moveTo(0, 0.05); c.lineTo(s * 0.52, 0.84); c.lineTo(s * 0.26, 0.76); c.lineTo(s * 0.08, 0.88); });
      risco(c, 'rgba(255,255,255,0.35)', 0.05, () => { c.moveTo(s * 0.24, -0.14); c.quadraticCurveTo(s * 0.5, -0.36, s * 0.7, -0.26); });
    }
    c.fillStyle = '#3b3b46'; faixa(c, -0.15, -0.18, 0.3, 0.36, 0.1);
  },
  venezuela: (c) => {
    c.save(); c.beginPath(); c.roundRect(-0.92, -0.62, 1.84, 1.24, 0.1); c.clip();
    ['#ffcf2e', '#2458a8', '#d6303c'].forEach((f, i) => { c.fillStyle = f; c.fillRect(-1, -0.62 + i * 0.4134, 2, 0.42); });
    for (let i = 0; i < 8; i++) { const a = Math.PI * (1.14 + (i / 7) * 0.72); cheio(c, '#ffffff', () => estrelaDe(c, Math.cos(a) * 0.62, 0.5 + Math.sin(a) * 0.58, 0.085)); }
    c.restore();
  },
  arepa: (c) => {
    c.fillStyle = '#d99a3f'; bola(c, 0, 0.18, 0.84, 0.58);
    c.fillStyle = '#ffe9a6'; bola(c, 0, 0.1, 0.8, 0.46);
    c.fillStyle = '#ffd34d'; for (const [x, y, r] of [[-0.5, 0.22, 0.2], [-0.12, 0.34, 0.24], [0.34, 0.3, 0.22], [0.62, 0.12, 0.15]]) bola(c, x, y, r, r * 0.7);
    c.fillStyle = '#f3c26b'; bola(c, 0, -0.16, 0.82, 0.5);
    c.fillStyle = '#fbdc97'; bola(c, -0.05, -0.24, 0.66, 0.34);
    c.fillStyle = 'rgba(150,88,30,0.5)'; for (const [x, y, r] of [[-0.42, -0.36, 0.09], [0.1, -0.46, 0.12], [0.44, -0.3, 0.08]]) bola(c, x, y, r, r * 0.5);
    carinha(c, 0, -0.12, 0.44);
  },
  pelusa: (c) => {
    for (const s of [-1, 1]) {
      cheio(c, cor(P.pelusaCinza), () => { c.moveTo(s * 0.72, -0.86); c.lineTo(s * 0.12, -0.5); c.lineTo(s * 0.76, -0.06); });
      cheio(c, cor(P.pelusaOrelha), () => { c.moveTo(s * 0.62, -0.66); c.lineTo(s * 0.34, -0.46); c.lineTo(s * 0.64, -0.26); });
    }
    c.fillStyle = cor(P.pelusaBranco); bola(c, 0, 0.12, 0.82, 0.68);
    c.save(); c.beginPath(); c.ellipse(0, 0.12, 0.82, 0.68, 0, 0, 7); c.clip();
    cheio(c, cor(P.pelusaCinza), () => { c.moveTo(-1, -0.7); c.lineTo(1, -0.7); c.lineTo(0.9, 0.06); c.quadraticCurveTo(0.4, 0.02, 0, -0.3); c.quadraticCurveTo(-0.4, 0.02, -0.9, 0.06); });
    c.restore();
    c.fillStyle = '#2b2721'; bola(c, -0.32, 0.14, 0.12, 0.15); bola(c, 0.32, 0.14, 0.12, 0.15);
    c.fillStyle = '#ffffff'; bola(c, -0.28, 0.08, 0.045); bola(c, 0.36, 0.08, 0.045);
    cheio(c, cor(P.pelusaFocinho), () => { c.moveTo(-0.09, 0.32); c.lineTo(0.09, 0.32); c.lineTo(0, 0.42); });
    risco(c, '#6b5d54', 0.035, () => { c.moveTo(0, 0.42); c.quadraticCurveTo(-0.04, 0.54, -0.16, 0.5); c.moveTo(0, 0.42); c.quadraticCurveTo(0.04, 0.54, 0.16, 0.5); });
    risco(c, 'rgba(107,93,84,0.7)', 0.025, () => { for (const s of [-1, 1]) for (const d of [-0.06, 0.06]) { c.moveTo(s * 0.44, 0.38 + d); c.lineTo(s * 0.8, 0.36 + d * 2.4); } });
  },
  morango: (c) => {
    cheio(c, '#ef4a5c', () => { c.moveTo(0, 0.86); c.bezierCurveTo(-1, 0.3, -0.86, -0.52, 0, -0.4); c.bezierCurveTo(0.86, -0.52, 1, 0.3, 0, 0.86); });
    c.fillStyle = '#ffe08a'; for (const [x, y] of [[-0.4, -0.08], [0.02, -0.14], [0.42, -0.06], [-0.24, 0.42], [0.22, 0.42], [0, 0.66], [-0.54, 0.18], [0.54, 0.18]]) bola(c, x, y, 0.035, 0.06);
    cheio(c, '#5cb04f', () => estrelaDe(c, 0, -0.44, 0.44, 6, 0.42)); risco(c, '#3a8138', 0.09, () => { c.moveTo(0, -0.46); c.quadraticCurveTo(0.04, -0.72, 0.18, -0.84); });
    carinha(c, 0, 0.16, 0.42);
  },
  'roda-gigante': (c) => {
    risco(c, '#d2483c', 0.09, () => { c.moveTo(0, -0.08); c.lineTo(-0.52, 0.88); c.moveTo(0, -0.08); c.lineTo(0.52, 0.88); c.moveTo(-0.66, 0.88); c.lineTo(0.66, 0.88); });
    risco(c, '#c9d3dd', 0.045, () => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.moveTo(0, -0.1); c.lineTo(Math.cos(a) * 0.68, -0.1 + Math.sin(a) * 0.68); } });
    risco(c, '#e25548', 0.08, () => c.arc(0, -0.1, 0.68, 0, 7));
    const g = ['#ffcf4a', '#5cc3e6', '#ff8fb1', '#7ed07a'];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; c.fillStyle = g[i % 4]; bola(c, Math.cos(a) * 0.68, -0.05 + Math.sin(a) * 0.68, 0.135, 0.15); }
    cheio(c, '#ffd84f', () => estrelaDe(c, 0, -0.1, 0.16));
  },
  girassol: (c) => {
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; c.fillStyle = i % 2 ? '#ffc52e' : '#ffb01f'; bola(c, Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.3, 0.14, a); }
    c.fillStyle = '#7a4a26'; bola(c, 0, 0, 0.44); c.fillStyle = '#9a6233'; bola(c, 0, 0, 0.35); carinha(c, 0, -0.02, 0.44, '#2e1a0c');
  },
  arara: (c) => {
    // a guacamaya de Caracas
    cheio(c, '#2f7fd0', () => { c.moveTo(-0.1, 0.1); c.lineTo(-0.62, 0.95); c.lineTo(-0.36, 0.9); c.lineTo(-0.2, 0.98); c.lineTo(0.22, 0.36); });
    c.fillStyle = '#ffc52e'; bola(c, 0.06, 0.06, 0.44, 0.58, 0.35);
    c.fillStyle = '#2f7fd0'; bola(c, -0.18, 0.12, 0.28, 0.56, 0.42); c.fillStyle = '#1f5fa8'; bola(c, -0.26, 0.3, 0.16, 0.38, 0.42);
    c.fillStyle = '#2f7fd0'; bola(c, 0.22, -0.5, 0.36, 0.32); c.fillStyle = '#ffffff'; bola(c, 0.36, -0.44, 0.2, 0.19); c.fillStyle = '#22252b'; bola(c, 0.34, -0.48, 0.055);
    cheio(c, '#33363c', () => { c.moveTo(0.5, -0.62); c.quadraticCurveTo(0.92, -0.52, 0.66, -0.14); c.quadraticCurveTo(0.62, -0.32, 0.48, -0.32); });
  },
  'nome-ari': (c) => { c.save(); c.rotate(-0.06); c.fillStyle = '#ff8fb1'; faixa(c, -0.94, -0.36, 1.88, 0.72, 0.14); c.fillStyle = '#ffffff'; faixa(c, -0.82, -0.12, 1.64, 0.4, 0.08); texto(c, 'OI, EU SOU', 0, -0.235, 0.15, '#ffffff'); texto(c, 'ARI', 0, 0.09, 0.42, '#c2436c'); c.restore(); },
  // ------------------------------------------------ do Renan
  'bebito-mobile': (c) => {
    cheio(c, cor(P.bebitoAzulCeu), () => { c.moveTo(-0.94, 0.34); c.quadraticCurveTo(-0.98, -0.06, -0.62, -0.1); c.lineTo(0.56, -0.1); c.quadraticCurveTo(0.96, -0.06, 0.94, 0.34); });
    cheio(c, cor(P.bebitoCreme), () => { c.moveTo(-0.6, -0.08); c.quadraticCurveTo(-0.5, -0.64, -0.06, -0.64); c.quadraticCurveTo(0.42, -0.64, 0.54, -0.08); });
    c.fillStyle = '#bfe6f2'; faixa(c, -0.42, -0.5, 0.36, 0.36, 0.08); faixa(c, 0.02, -0.5, 0.34, 0.36, 0.08);
    risco(c, '#ffffff', 0.05, () => { c.moveTo(-0.88, 0.1); c.lineTo(0.88, 0.1); });
    c.fillStyle = cor(P.bebitoFarol); bola(c, 0.86, 0.02, 0.1); c.fillStyle = cor(P.bebitoLanterna); bola(c, -0.9, 0.06, 0.06, 0.09);
    for (const x of [-0.52, 0.52]) { c.fillStyle = '#2d3037'; bola(c, x, 0.36, 0.25); c.fillStyle = '#f6f3ea'; bola(c, x, 0.36, 0.15); c.fillStyle = '#c3cbd2'; bola(c, x, 0.36, 0.08); }
    cheio(c, '#ff7a8f', () => coracao(c, -0.05, 0.03, 0.12));
  },
  walter: (c) => {
    c.fillStyle = cor(P.cachorroPelo); bola(c, 0, 0.02, 0.62, 0.66);
    c.fillStyle = cor(P.cachorroOrelha); bola(c, -0.62, 0.02, 0.24, 0.54, 0.25); bola(c, 0.62, 0.02, 0.24, 0.54, -0.25);
    c.fillStyle = cor(P.cachorroPeito); bola(c, 0, 0.3, 0.42, 0.36);
    c.fillStyle = '#2f2420'; bola(c, -0.26, -0.08, 0.1, 0.12); bola(c, 0.26, -0.08, 0.1, 0.12); c.fillStyle = '#fff'; bola(c, -0.23, -0.12, 0.035); bola(c, 0.29, -0.12, 0.035);
    c.fillStyle = cor(P.cachorroFocinho); bola(c, 0, 0.14, 0.14, 0.1); c.fillStyle = '#f27d8a'; bola(c, 0.03, 0.5, 0.12, 0.15);
    risco(c, cor(P.cachorroFocinho), 0.04, () => { c.moveTo(0, 0.22); c.lineTo(0, 0.34); c.arc(-0.12, 0.34, 0.12, 0, 2.6); c.moveTo(0, 0.34); c.arc(0.12, 0.34, 0.12, Math.PI, 0.5, true); });
    for (const s of [-1, 1]) cheio(c, '#d6303c', () => { c.moveTo(0, 0.8); c.lineTo(s * 0.36, 0.64); c.lineTo(s * 0.36, 0.96); });
    c.fillStyle = '#a81f2b'; bola(c, 0, 0.8, 0.09);
  },
  'ping-pong': (c) => {
    for (const [s, f] of [[-1, '#2f7fd0'], [1, '#e2434b']] as const) {
      c.save(); c.rotate(s * 0.62); c.fillStyle = '#c98b4b'; faixa(c, -0.09, 0.2, 0.18, 0.66, 0.06); c.fillStyle = f; bola(c, 0, -0.16, 0.42, 0.48);
      risco(c, 'rgba(255,255,255,0.4)', 0.05, () => c.arc(0, -0.16, 0.32, 3.5, 4.5)); c.restore();
    }
    c.fillStyle = '#ffffff'; bola(c, 0, -0.72, 0.14); risco(c, '#d5d9de', 0.03, () => c.arc(0, -0.72, 0.13, 0.4, 2.2));
  },
  'pao-de-queijo': (c) => {
    for (const [x, y, r] of [[-0.42, 0.26, 0.42], [0.42, 0.28, 0.42], [0, -0.28, 0.48]]) {
      c.fillStyle = '#e8b04e'; bola(c, x, y, r, r * 0.92); c.fillStyle = '#ffd77c'; bola(c, x - r * 0.1, y - r * 0.14, r * 0.8, r * 0.7);
      c.fillStyle = 'rgba(190,120,40,0.45)'; bola(c, x + r * 0.3, y - r * 0.3, r * 0.12, r * 0.08); bola(c, x - r * 0.42, y - r * 0.1, r * 0.09, r * 0.06);
    }
    carinha(c, 0, -0.22, 0.42);
  },
  brasil: (c) => {
    c.fillStyle = '#2f9d55'; faixa(c, -0.92, -0.62, 1.84, 1.24, 0.1); cheio(c, '#ffd83d', () => { c.moveTo(-0.78, 0); c.lineTo(0, -0.5); c.lineTo(0.78, 0); c.lineTo(0, 0.5); });
    c.fillStyle = '#28509e'; bola(c, 0, 0, 0.29); risco(c, '#ffffff', 0.06, () => { c.arc(-0.1, 0.5, 0.56, -1.78, -0.98); });
    c.fillStyle = '#ffffff'; for (const [x, y] of [[-0.1, 0.1], [0.05, 0.16], [0.14, 0.08], [-0.02, 0.2]]) bola(c, x, y, 0.02);
  },
  'sao-paulo': (c) => {
    // o vão do MASP e o horizonte da Paulista
    c.save(); c.beginPath(); c.arc(0, 0, 0.88, 0, 7); c.clip(); const g = c.createLinearGradient(0, -0.9, 0, 0.9); g.addColorStop(0, '#ff9d6b'); g.addColorStop(0.6, '#ffd98a'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    c.fillStyle = '#fff3c4'; bola(c, 0.34, -0.3, 0.2);
    c.fillStyle = '#8a7a96'; for (const [x, w, h] of [[-0.86, 0.22, 0.7], [-0.6, 0.18, 1.0], [-0.38, 0.2, 0.62], [0.3, 0.18, 0.8], [0.52, 0.24, 1.06], [0.76, 0.2, 0.66]]) c.fillRect(x, 0.42 - h, w, h);
    risco(c, '#8a7a96', 0.03, () => { c.moveTo(-0.51, -0.58); c.lineTo(-0.51, -0.8); });
    c.fillStyle = '#5b5568'; c.fillRect(-1, 0.42, 2, 0.6); c.fillStyle = '#d6303c'; c.fillRect(-0.62, -0.08, 0.1, 0.52); c.fillRect(0.5, -0.08, 0.1, 0.52); c.fillRect(-0.68, -0.14, 1.34, 0.08); c.fillRect(-0.68, 0.16, 1.34, 0.06);
    c.fillStyle = '#cfe0ea'; c.fillRect(-0.52, -0.06, 1.02, 0.22); c.restore(); texto(c, 'SAMPA', 0, 0.64, 0.24, '#ffffff');
  },
  kuduro: (c) => {
    c.fillStyle = '#23262e'; bola(c, 0, 0, 0.86); risco(c, 'rgba(255,255,255,0.16)', 0.025, () => { for (const r of [0.5, 0.62, 0.74]) { c.moveTo(r, 0); c.arc(0, 0, r, 0, 7); } });
    c.fillStyle = '#ff7a3d'; bola(c, 0, 0, 0.36); c.fillStyle = '#ffffff'; bola(c, 0, 0, 0.06); texto(c, 'KUDURO', 0, -0.17, 0.14, '#ffffff');
    cheio(c, 'rgba(255,255,255,0.14)', () => { c.moveTo(0, 0); c.arc(0, 0, 0.84, -1.1, -0.6); });
  },
  patins: (c) => {
    cheio(c, '#ffffff', () => { c.moveTo(-0.5, -0.78); c.lineTo(0.02, -0.78); c.lineTo(0.06, -0.16); c.quadraticCurveTo(0.66, -0.12, 0.72, 0.3); c.lineTo(-0.56, 0.3); });
    c.fillStyle = '#ff8fb1'; c.fillRect(-0.52, -0.78, 0.55, 0.13); c.fillStyle = '#5c6670'; faixa(c, -0.6, 0.3, 1.36, 0.12, 0.05);
    risco(c, '#5cc3e6', 0.05, () => { for (const y of [-0.5, -0.32, -0.14]) { c.moveTo(-0.16, y); c.lineTo(0.06, y - 0.05); } });
    for (const x of [-0.4, -0.02, 0.5]) { c.fillStyle = '#ffcf4a'; bola(c, x, 0.6, 0.18); c.fillStyle = '#ffffff'; bola(c, x, 0.6, 0.07); }
  },
  'nome-renan': (c) => { c.save(); c.rotate(0.05); c.fillStyle = '#2f9d73'; faixa(c, -0.94, -0.36, 1.88, 0.72, 0.14); c.fillStyle = '#ffffff'; faixa(c, -0.82, -0.12, 1.64, 0.4, 0.08); texto(c, 'OI, EU SOU', 0, -0.235, 0.15, '#ffffff'); texto(c, 'RENAN', 0, 0.09, 0.4, '#1f6b4e'); c.restore(); },
  // ------------------------------------------------ dos dois
  'a-mais-r': (c) => { cheio(c, '#ff5f76', () => coracao(c, 0, 0.06, 0.78)); c.fillStyle = 'rgba(255,255,255,0.45)'; bola(c, -0.42, -0.36, 0.14, 0.08, -0.6); texto(c, 'A + R', 0, 0.02, 0.4, '#ffffff'); },
  'bebito-air': (c) => { c.fillStyle = cor(P.aeroMarca); bola(c, 0, 0, 0.88); risco(c, '#ffffff', 0.04, () => c.arc(0, 0, 0.76, 0, 7)); c.save(); c.translate(0.02, -0.14); c.rotate(-0.6); c.scale(0.96, 0.96); c.fillStyle = '#ffffff'; silhuetaDeAviao(c); c.restore(); texto(c, 'BEBITO AIR', 0, 0.46, 0.2, '#ffd98a'); },
  fragil: (c) => { c.fillStyle = '#ffffff'; faixa(c, -0.9, -0.58, 1.8, 1.16, 0.08); c.strokeStyle = '#d6303c'; c.lineWidth = 0.07; c.strokeRect(-0.8, -0.48, 1.6, 0.96); texto(c, 'FRÁGIL', 0.2, -0.12, 0.36, '#d6303c'); texto(c, 'tem saudade dentro', 0.2, 0.2, 0.13, '#d6303c', 800); cheio(c, '#d6303c', () => { c.moveTo(-0.7, -0.34); c.lineTo(-0.38, -0.34); c.quadraticCurveTo(-0.36, -0.02, -0.51, 0); c.lineTo(-0.51, 0.22); c.lineTo(-0.4, 0.28); c.lineTo(-0.68, 0.28); c.lineTo(-0.57, 0.22); c.lineTo(-0.57, 0); c.quadraticCurveTo(-0.72, -0.02, -0.7, -0.34); }); },
} satisfies Record<string, Pintor>;

export type Adesivo = keyof typeof DESENHOS;
export const ADESIVOS = Object.keys(DESENHOS) as Adesivo[];

const COLUNAS = 5;
const CASA = 256;
const LINHAS = Math.ceil(ADESIVOS.length / COLUNAS);

/** o atlas inteiro: cada desenho com o recorte branco de vinil em volta */
export function atlasDosAdesivos(): THREE.CanvasTexture {
  return texturaDePlaca('aero-adesivos', COLUNAS * CASA, LINHAS * CASA, (ctx) => {
    ADESIVOS.forEach((id, i) => {
      const arte = document.createElement('canvas');
      arte.width = arte.height = CASA;
      const a = arte.getContext('2d');
      const forma = document.createElement('canvas');
      forma.width = forma.height = CASA;
      const f = forma.getContext('2d');
      if (!a || !f) return;
      a.translate(CASA / 2, CASA / 2);
      a.scale(CASA * 0.415, CASA * 0.415);
      (DESENHOS[id] as Pintor)(a);
      // a beirada: a silhueta do desenho carimbada em roda e pintada de branco
      const beira = CASA * 0.032;
      for (let k = 0; k < 28; k++) f.drawImage(arte, Math.cos(k * 0.2244) * beira, Math.sin(k * 0.2244) * beira);
      f.globalCompositeOperation = 'source-in';
      f.fillStyle = '#ffffff';
      f.fillRect(0, 0, CASA, CASA);
      // o alfa do contorno fecha (senão a beira some no `alphaTest`)
      f.globalCompositeOperation = 'source-over';
      f.drawImage(forma, 0, 0);
      const x = (i % COLUNAS) * CASA, y = Math.floor(i / COLUNAS) * CASA;
      ctx.drawImage(forma, x, y);
      ctx.drawImage(arte, x, y);
    });
  });
}

/** o pedaço do atlas de um adesivo, em UV (`v` para cima) */
export function casaDoAdesivo(id: Adesivo): { u0: number; v0: number; du: number; dv: number } {
  const i = ADESIVOS.indexOf(id);
  return { u0: (i % COLUNAS) / COLUNAS, v0: 1 - (Math.floor(i / COLUNAS) + 1) / LINHAS, du: 1 / COLUNAS, dv: 1 / LINHAS };
}
