/**
 * AS TEXTURAS DA NEVE DO PARQUE NO DIA DE NATAL (`eventos/natal/neveNoParque.ts`,
 * material `NeveDoChao` em `core/shaders.ts`).
 *
 * Neve fresca se lê, nesta câmera, por três coisas — e nenhuma delas é "branco":
 *
 *  1. o RELEVO MACIO: dunas largas que o vento empurra (sombra azul de um lado,
 *     luz do outro) e as marolas finas que ele risca por cima delas;
 *  2. o GRÃO: montinhos de 2 a 6 cm, cada um com a sombrinha azul embaixo e a
 *     luz em cima — é o que tira a cara de chão pintado de branco;
 *  3. o CINTILAR, que é do shader (as faíscas acendem e apagam na cor do sol).
 *
 * O desenho é quase branco: o material MULTIPLICA, e o fundo fica um degrau
 * abaixo do branco para a crista da duna e o montinho poderem ser mais claros
 * que ele (a lição do gelo do rinque). Todo traço é desenhado nas 3 × 3 cópias,
 * para atravessar a emenda do azulejo, e o shader lê em coordenada de MUNDO —
 * o chão, as manchas e os largos todos com o mesmo desenho, sem costura.
 *
 * O POLVILHO (`polvilhoDeNeve`) é DADO, não cor: o vermelho é onde a neve
 * juntou grossa no asfalto e na pedrinha (os caminhos foram varridos, mas a
 * neve que continua caindo deixa uma película rala em tudo e junta em manchas),
 * e o verde é o passo de quem passeou cedo, que abre o caminho de novo.
 */
import * as THREE from 'three';
import { PALETTE as P } from '../palette';
import { novaTextura, sorteio } from './texturasDeChao';

type Desenho = (dx: number, dy: number) => void;
const emVolta = (s: number, desenhar: Desenho): void => {
  for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) desenhar(dx, dy);
};

/**
 * A NEVE FOFA: o chão inteiro do parque. `lado` é o azulejo em metros (o
 * shader lê em mundo, e lê de novo numa escala 3,7 vezes maior por cima, para
 * a repetição não aparecer de longe).
 */
export function neveFofa(lado = 7): THREE.CanvasTexture {
  return novaTextura(`neve-fofa:${lado}`, lado, (ctx, s) => {
    const rnd = sorteio(2512);
    const m = s / lado; // pixels por metro
    ctx.fillStyle = 'rgb(234,241,248)';
    ctx.fillRect(0, 0, s, s);
    // o vento sopra de um lado só: dunas e marolas todas inclinadas mais ou menos igual
    const vento = -0.55;

    // 1. as manchas frias e as claras, bem largas (o céu refletido na neve não é igual em todo lugar)
    for (let i = 0; i < 10; i++) {
      const x = rnd() * s;
      const y = rnd() * s;
      const r = m * (1.2 + rnd() * 1.8);
      const fria = rnd() < 0.5;
      emVolta(s, (dx, dy) => {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, fria ? 'rgba(196,214,234,0.32)' : 'rgba(255,255,255,0.55)');
        g.addColorStop(1, fria ? 'rgba(196,214,234,0)' : 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      });
    }

    // 2. as dunas: elipses compridas no rumo do vento, a sombra azul embaixo e a crista clara em cima
    for (let i = 0; i < 16; i++) {
      const x = rnd() * s;
      const y = rnd() * s;
      const comp = m * (0.9 + rnd() * 1.6);
      const larg = comp * (0.28 + rnd() * 0.16);
      const giro = vento + (rnd() - 0.5) * 0.5;
      emVolta(s, (dx, dy) => {
        ctx.save();
        ctx.translate(x + dx, y + dy);
        ctx.rotate(giro);
        ctx.scale(1, larg / comp);
        const sombra = ctx.createRadialGradient(0, comp * 0.22, 0, 0, comp * 0.22, comp);
        sombra.addColorStop(0, 'rgba(150,178,208,0.30)');
        sombra.addColorStop(0.6, 'rgba(150,178,208,0.12)');
        sombra.addColorStop(1, 'rgba(150,178,208,0)');
        ctx.fillStyle = sombra;
        ctx.fillRect(-comp, -comp * 0.8, comp * 2, comp * 2);
        const crista = ctx.createRadialGradient(0, -comp * 0.25, 0, 0, -comp * 0.25, comp * 0.8);
        crista.addColorStop(0, 'rgba(255,255,255,0.85)');
        crista.addColorStop(0.55, 'rgba(255,255,255,0.35)');
        crista.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = crista;
        ctx.fillRect(-comp, -comp * 1.05, comp * 2, comp * 1.6);
        ctx.restore();
      });
    }

    // 3. as marolas do vento: riscos finos e curvos, a sombra e a luz coladas
    ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = rnd() * s;
      const y = rnd() * s;
      const comp = m * (0.35 + rnd() * 0.9);
      const giro = vento + (rnd() - 0.5) * 0.7;
      const curva = (rnd() - 0.5) * comp * 0.35;
      const cx = Math.cos(giro);
      const cy = Math.sin(giro);
      const x0 = x - cx * comp * 0.5;
      const y0 = y - cy * comp * 0.5;
      const x1 = x + cx * comp * 0.5;
      const y1 = y + cy * comp * 0.5;
      const mx = x - cy * curva;
      const my = y + cx * curva;
      emVolta(s, (dx, dy) => {
        for (const [ox, oy, cor, lw] of [
          [1.2, 1.8, 'rgba(150,178,210,0.42)', 3.2],
          [-1, -1.4, 'rgba(255,255,255,0.8)', 2.4],
        ] as const) {
          ctx.strokeStyle = cor;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(x0 + dx + ox, y0 + dy + oy);
          ctx.quadraticCurveTo(mx + dx + ox, my + dy + oy, x1 + dx + ox, y1 + dy + oy);
          ctx.stroke();
        }
      });
    }

    // 4. o grão: montinhos com a sombrinha azul embaixo e a luz em cima
    for (let i = 0; i < 1400; i++) {
      const x = rnd() * s;
      const y = rnd() * s;
      const r = m * (0.012 + rnd() * rnd() * 0.05);
      const forte = 0.18 + rnd() * 0.22;
      emVolta(s, (dx, dy) => {
        if (x + dx < -r * 3 || x + dx > s + r * 3 || y + dy < -r * 3 || y + dy > s + r * 3) return;
        ctx.fillStyle = `rgba(150,180,212,${forte.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(x + dx + r * 0.35, y + dy + r * 0.45, r, r * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${(forte * 2.6).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(x + dx - r * 0.2, y + dy - r * 0.25, r * 0.75, r * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 5. os cristaizinhos parados (o cintilar que anda é do shader)
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(255,255,255,${(0.6 + rnd() * 0.4).toFixed(2)})`;
      ctx.fillRect(Math.floor(rnd() * s), Math.floor(rnd() * s), 2, 2);
    }
  }, 1024);
}

const polvilhos = new Map<string, THREE.CanvasTexture>();

/**
 * O POLVILHO: onde a neve juntou grossa no caminho varrido (o vermelho, 0 a
 * 1: manchas largas e montinhos), e duas trilhas de passos abertas no meio (o
 * verde: quem passeou de manhã cedo).
 */
export function polvilhoDeNeve(lado = 5): THREE.CanvasTexture {
  const chave = `${lado}`;
  const pronta = polvilhos.get(chave);
  if (pronta) return pronta;
  const tex = novaTextura(`polvilho-de-neve:${lado}`, lado, (ctx, s) => {
    const rnd = sorteio(1225);
    const m = s / lado;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, s, s);
    ctx.globalCompositeOperation = 'lighter';
    // as manchas ralas, largas
    for (let i = 0; i < 26; i++) {
      const x = rnd() * s;
      const y = rnd() * s;
      const r = m * (0.4 + rnd() * 0.9);
      const v = Math.round(60 + rnd() * 70);
      emVolta(s, (dx, dy) => {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, `rgba(${v},0,0,1)`);
        g.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      });
    }
    // os montinhos grossos
    for (let i = 0; i < 160; i++) {
      const x = rnd() * s;
      const y = rnd() * s;
      const r = m * (0.04 + rnd() * 0.16);
      const v = Math.round(90 + rnd() * 120);
      emVolta(s, (dx, dy) => {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, `rgba(${v},0,0,1)`);
        g.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      });
    }
    // a poeira fina por cima de tudo
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = `rgba(${Math.round(30 + rnd() * 60)},0,0,1)`;
      ctx.fillRect(rnd() * s, rnd() * s, 2 + rnd() * 2, 2 + rnd() * 2);
    }
    // as trilhas de passos, no verde (o shader abre a neve ali e o asfalto aparece)
    ctx.globalCompositeOperation = 'source-over';
    for (let t = 0; t < 2; t++) {
      const x0 = rnd() * s;
      const giro = (t ? 0.3 : -1.2) + (rnd() - 0.5) * 0.3;
      const cx = Math.cos(giro);
      const cy = Math.sin(giro);
      for (let p = -14; p < 14; p++) {
        const lado2 = p % 2 ? 1 : -1;
        const bx = x0 + cx * p * m * 0.34 - cy * lado2 * m * 0.06;
        const by = s * 0.5 + cy * p * m * 0.34 + cx * lado2 * m * 0.06;
        emVolta(s, (dx, dy) => {
          ctx.save();
          ctx.translate(bx + dx, by + dy);
          ctx.rotate(giro);
          ctx.fillStyle = 'rgb(0,200,0)';
          ctx.beginPath();
          ctx.ellipse(0, 0, m * 0.07, m * 0.035, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }
    }
  }, 512);
  tex.colorSpace = THREE.NoColorSpace;
  polvilhos.set(chave, tex);
  return tex;
}

// ================================================================ as pegadas

/** o jeito da pegada: a sola da bota da dupla, ou a patinha da turma */
export type JeitoDePegada = 'sapato' | 'patinha';

const pegadas = new Map<JeitoDePegada, THREE.CanvasTexture>();
const css = (cor: number, alfa = 1): string =>
  `rgba(${(cor >> 16) & 255},${(cor >> 8) & 255},${cor & 255},${alfa})`;

/**
 * A PEGADA NA NEVE (`PegadasNaNeve`, `eventos/natal/vidaNaNeve.ts`): o desenho
 * de UMA pisada, com transparência em volta. O topo do canvas é a frente do pé.
 *
 * Pegada em neve fofa se lê por duas coisas: o FUNDO azulado (a sombra dentro
 * do buraco) e a BORDA mais clara que o chão (a neve que o pé empurrou para
 * os lados). Tudo de borda macia — neve não corta reto. A sola da bota ganha
 * os frisos do solado; a patinha é a almofada e os quatro dedinhos.
 *
 * O canvas começa coberto pela cor da borda num alfa quase zero: sem isso a
 * borda filtrada puxaria o preto do transparente e a pegada ganharia contorno.
 */
export function pegadaNaNeve(jeito: JeitoDePegada): THREE.CanvasTexture {
  const pronta = pegadas.get(jeito);
  if (pronta) return pronta;
  const larg = jeito === 'sapato' ? 64 : 128;
  const alto = 128;
  const canvas = document.createElement('canvas');
  canvas.width = larg;
  canvas.height = alto;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = css(P.pegadaBorda, 1 / 255);
    ctx.fillRect(0, 0, larg, alto);
    // as formas da pisada, em [cx, cy, rx, ry]: a sola é a frente, o arco estreito e o salto, emendados
    const formas: [number, number, number, number][] = jeito === 'sapato'
      ? [[32, 42, 20, 30], [32, 72, 12, 20], [32, 100, 15, 18]]
      : [[64, 84, 27, 22], [30, 50, 11, 13], [52, 33, 11, 13], [76, 33, 11, 13], [98, 50, 11, 13]];
    const pintar = (cor: string, cresce: number, desce: number, macio: number): void => {
      ctx.save();
      ctx.fillStyle = cor;
      ctx.shadowColor = cor;
      ctx.shadowBlur = macio;
      for (const [cx, cy, rx, ry] of formas) {
        ctx.beginPath();
        ctx.ellipse(cx, cy + desce, Math.max(1, rx + cresce), Math.max(1, ry + cresce), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    // a borda empurrada (mais larga, clara), as paredes do buraco (azuladas, na sombra) e o fundo (mais claro:
    // a luz bate no chão do buraco) — é o degradê de fora para dentro que dá a fundura
    pintar(css(P.pegadaBorda, 0.7), 4, -1, 6);
    pintar(css(P.pegadaFundo, 0.88), 0, 0, 4);
    pintar(css(P.neveDoChao, 0.28), -6, 2, 6);
    if (jeito === 'sapato') {
      // os frisos do solado: riscos claros atravessados na frente e no salto
      ctx.strokeStyle = css(P.pegadaFundo, 0.5);
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      for (const y of [24, 36, 48, 60, 96, 106]) {
        const meia = y > 80 ? 9 : 13;
        ctx.beginPath();
        ctx.moveTo(32 - meia, y + 3);
        ctx.lineTo(32, y - 2);
        ctx.lineTo(32 + meia, y + 3);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  pegadas.set(jeito, tex);
  return tex;
}
