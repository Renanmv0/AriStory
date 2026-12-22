import * as THREE from 'three';
import { letra } from './texturasDoAeroporto';

/**
 * ================================ AS TELAS DO PAINEL, VIVAS
 *
 * As cinco telas do cockpit num canvas só, redesenhadas enquanto alguma coisa muda (no máximo doze vezes por segundo):
 * os dois horizontes (com a velocidade e a altura correndo do lado), os dois mapas com o caminho até o coração e, no
 * meio, os motores e a lista da Clotilde. Nascem apagadas; cada uma liga por conta própria: o escuro, o coração batendo
 * e a imagem.
 */
export interface EstadoDasTelas {
  /** cada tela: 0 apagada, 0,5 o coração de quem está ligando, 1 acesa (da esquerda para a direita de quem pilota) */
  luz: [number, number, number, number, number];
  /** a força dos motores, de 0 a 1 */
  motor: [number, number];
  velocidade: number; altura: number; nariz: number; rola: number;
  lista: Array<{ texto: string; feito: boolean }>;
}
const W = 1536, H = 256, L = 230, A = H - 56;
let canvas: HTMLCanvasElement | null = null, textura: THREE.CanvasTexture | null = null;

export class TelasDoCockpit {
  readonly textura: THREE.CanvasTexture;
  readonly estado: EstadoDasTelas = { luz: [0, 0, 0, 0, 0], motor: [0, 0], velocidade: 0, altura: 0, nariz: 0, rola: 0, lista: [] };
  private antes = ''; private espera = 0; private t = 0;
  constructor() {
    if (!canvas) { canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; textura = new THREE.CanvasTexture(canvas); textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 8; }
    this.textura = textura!; this.pintar();
  }

  update(dt: number): void {
    this.t += dt; this.espera -= dt; if (this.espera > 0) return; this.espera = 1 / 12;
    const e = this.estado, ligando = e.luz.some((l) => l > 0.02 && l < 0.98);
    const agora = `${e.luz.map((l) => l.toFixed(2))}|${e.motor.map((m) => m.toFixed(2))}|${Math.round(e.velocidade)}|${Math.round(e.altura / 5)}|${e.nariz.toFixed(2)}|${e.rola.toFixed(2)}|${e.lista.map((i) => i.texto + i.feito)}|${ligando ? this.t : 0}`;
    if (agora === this.antes) return; this.antes = agora; this.pintar();
  }

  private pintar(): void {
    const c = canvas!.getContext('2d')!, e = this.estado; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#39434d'; c.fillRect(0, 0, W, H); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const coracao = (x: number, y: number, t: number, cor: string): void => { c.fillStyle = cor; c.beginPath(); c.moveTo(x, y + t); c.bezierCurveTo(x - t * 1.9, y - t * 0.3, x - t, y - t * 1.5, x, y - t * 0.5); c.bezierCurveTo(x + t, y - t * 1.5, x + t * 1.9, y - t * 0.3, x, y + t); c.fill(); };
    const q = (x: number, l: number, luz: number, f: (l: number) => void): void => {
      const li = l - 20; c.save(); c.fillStyle = '#12161b'; c.beginPath(); c.roundRect(x, 18, l, H - 36, 16); c.fill(); c.beginPath(); c.roundRect(x + 10, 28, li, A, 10); c.clip(); c.translate(x + 10, 28); c.fillStyle = '#080b0f'; c.fillRect(0, 0, li, A);
      if (luz >= 0.98) f(li); else if (luz > 0.02) { const k = Math.min(1, luz * 2.2); c.globalAlpha = k; coracao(li / 2, A * 0.42, 20 + Math.sin(this.t * 9) * 3, '#ff7a66'); c.fillStyle = '#24303a'; c.fillRect(li * 0.22, A * 0.76, li * 0.56, 9); c.fillStyle = '#7be8b4'; c.fillRect(li * 0.22, A * 0.76, li * 0.56 * luz, 9); c.globalAlpha = 1; }
      c.fillStyle = 'rgba(255,255,255,0.05)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(li * 0.5, 0); c.lineTo(li * 0.2, A); c.lineTo(0, A); c.fill(); c.restore();
    };
    // ---- os horizontes: o céu e a terra inclinam com o avião; a velocidade corre na esquerda e a altura na direita
    const horizonte = (l: number): void => {
      const y0 = A / 2 + e.nariz * 190; c.save(); c.translate(l / 2, A / 2); c.rotate(-e.rola); c.translate(-l / 2, -A / 2); c.fillStyle = '#4aa9e0'; c.fillRect(-90, -200, l + 180, y0 + 200); c.fillStyle = '#a8713f'; c.fillRect(-90, y0, l + 180, 400); c.fillStyle = '#ffffff'; c.fillRect(-90, y0 - 2, l + 180, 4); for (let i = -5; i <= 5; i++) if (i) c.fillRect(l / 2 - (i % 2 ? 14 : 26), y0 + i * 22, i % 2 ? 28 : 52, 3); c.restore();
      c.fillStyle = '#ffd23f'; c.fillRect(l / 2 - 62, A / 2 - 4, 38, 8); c.fillRect(l / 2 + 24, A / 2 - 4, 38, 8); c.beginPath(); c.arc(l / 2, A / 2, 5, 0, 7); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, 46, A); c.fillRect(l - 58, 0, 58, A); c.font = letra(17, 800); c.fillStyle = '#d6fbe8';
      const fita = (x: number, v: number, passo: number, vao: number): void => { const b = Math.floor(v / passo); for (let i = -4; i <= 4; i++) { const n = (b + i) * passo; if (n < 0) continue; c.fillText(String(n), x, A / 2 + 6 - (n - v) / passo * vao); } }; fita(6, e.velocidade, 20, 34); fita(l - 54, e.altura, 100, 34);
      for (const [x, larg, v] of [[0, 50, e.velocidade], [l - 60, 60, e.altura]] as const) { c.fillStyle = '#0c1a16'; c.fillRect(x, A / 2 - 14, larg, 28); c.strokeStyle = '#7be8b4'; c.lineWidth = 2.5; c.strokeRect(x + 1, A / 2 - 13, larg - 2, 26); c.fillStyle = '#7be8b4'; c.font = letra(20, 900); c.fillText(String(Math.round(v)), x + 6, A / 2 + 7); }
    };
    q(60, L, e.luz[0], horizonte); q(W - 60 - L, L, e.luz[4], horizonte);
    // ---- os mapas: o tracejado até o coração
    for (const [x, qual, k] of [[330, 0, 1], [W - 330 - L, 1, 3]] as const) q(x, L, e.luz[k], (l) => {
      c.fillStyle = '#0e2438'; c.fillRect(0, 0, l, A); c.strokeStyle = '#2f6f8a'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(l / 2, A, i * 58, Math.PI, 0); c.stroke(); } const cx = l / 2 + (qual ? -20 : 24);
      c.strokeStyle = '#ff7a66'; c.lineWidth = 6; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(l / 2, A - 8); c.quadraticCurveTo(qual ? 40 : l - 40, A * 0.6, cx, 40); c.stroke(); c.setLineDash([]); coracao(cx, 32, 13, '#ff7a66'); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(l / 2, A - 26); c.lineTo(l / 2 - 12, A - 4); c.lineTo(l / 2 + 12, A - 4); c.fill();
    });
    // ---- os motores e a lista
    q(W / 2 - 150, 300, e.luz[2], () => {
      c.fillStyle = '#0c1a16'; c.fillRect(0, 0, 280, A);
      for (let i = 0; i < 4; i++) { const x = 46 + i * 62, m = e.motor[i % 2] * (i < 2 ? 1 : 0.82), a = 2.4 + m * 3.9; c.lineWidth = 6; c.strokeStyle = '#24463a'; c.beginPath(); c.arc(x, 44, 22, 2.4, 6.4); c.stroke(); if (m > 0.01) { c.strokeStyle = m > 0.9 ? '#ffd23f' : '#7be8b4'; c.beginPath(); c.arc(x, 44, 22, 2.4, a); c.stroke(); } c.strokeStyle = '#ffffff'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, 44); c.lineTo(x + Math.cos(a) * 19, 44 + Math.sin(a) * 19); c.stroke(); c.fillStyle = '#d6fbe8'; c.font = letra(16, 800); c.textAlign = 'center'; c.fillText(String(Math.round(m * 100)), x, 84); c.textAlign = 'left'; }
      c.font = letra(21, 800); e.lista.slice(-3).forEach((it, i) => { c.fillStyle = it.feito ? '#7be8b4' : '#ffd23f'; c.fillText(`${it.feito ? '✓' : '•'} ${it.texto}`, 18, 118 + i * 32, 250); });
    });
    this.textura.needsUpdate = true;
  }
}
