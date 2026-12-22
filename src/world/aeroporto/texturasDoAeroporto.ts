import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { novaTextura, sorteio } from '../texturasDeChao';
import { hex, texturaDePlaca } from '../moveisDaBoutique';

/**
 * ================================================ AS TEXTURAS DO AEROPORTO
 *
 * Tudo em canvas. As de MATÉRIA (granito, ripado, alumínio, borracha) são quase
 * brancas e azulejam em metros: a cor é da paleta e o material multiplica. As
 * IMPRESSAS (placa, tela, painel) são coloridas e pousam num material branco.
 */

/**
 * GRANITO POLIDO do saguão: placas de 1,2 m com a junta fina e o salpicado da pedra
 * em três tamanhos (o grão de 1 px some no mipmap; quem lê de longe é o de 3 px).
 */
export function granitoDoSaguao(lado = 2.4): THREE.CanvasTexture {
  return novaTextura(`aero-granito:${lado}`, lado, (ctx, s) => {
    const rnd = sorteio(4401);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, s, s);
    // cada placa num tom um fio diferente: é o que diz que são placas, e não um tapete
    const tons = ['rgba(120,112,100,0.035)', 'rgba(120,112,100,0)', 'rgba(120,112,100,0.012)', 'rgba(120,112,100,0.05)'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = tons[i];
      ctx.fillRect((i % 2) * s / 2, Math.floor(i / 2) * s / 2, s / 2, s / 2);
    }
    const graos: ReadonlyArray<readonly [number, number, string]> = [
      [2600, 1.1, 'rgba(110,104,96,0.13)'], [900, 1.9, 'rgba(92,86,80,0.13)'], [420, 1.7, 'rgba(178,140,108,0.16)'], [700, 1.8, 'rgba(255,255,255,0.9)'],
    ];
    for (const [n, r, cor] of graos) {
      ctx.fillStyle = cor;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.ellipse(rnd() * s, rnd() * s, r * (0.6 + rnd() * 0.8), r * (0.5 + rnd() * 0.6), rnd() * 3, 0, 7);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(96,90,84,0.30)';
    const j = Math.max(1.5, s * 0.0045);
    for (const c of [0, s / 2]) { ctx.fillRect(0, c, s, j); ctx.fillRect(c, 0, j, s); }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const c of [0, s / 2]) { ctx.fillRect(0, c + j, s, j); ctx.fillRect(c + j, 0, j, s); }
  }, 512);
}

/** RIPADO de madeira em pé: ripa de 7 cm com o veio, a sombra do vão e o filete de luz na quina */
export function ripado(lado = 0.6): THREE.CanvasTexture {
  return novaTextura(`aero-ripado:${lado}`, lado, (ctx, s) => {
    const rnd = sorteio(77);
    const n = 6;
    const passo = s / n;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < n; i++) {
      const x = i * passo;
      ctx.fillStyle = `rgba(90,50,20,${0.02 + rnd() * 0.1})`;
      ctx.fillRect(x, 0, passo, s);
      ctx.strokeStyle = 'rgba(96,54,24,0.16)';
      for (let k = 0; k < 4; k++) {
        const vx = x + passo * (0.12 + rnd() * 0.5);
        const onda = (rnd() - 0.5) * passo * 0.25;
        ctx.lineWidth = 0.8 + rnd() * 1.2;
        ctx.beginPath();
        ctx.moveTo(vx, 0);
        ctx.bezierCurveTo(vx + onda, s * 0.3, vx - onda, s * 0.7, vx, s);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(38,20,8,0.62)';
      ctx.fillRect(x + passo * 0.74, 0, passo * 0.26, s);
      ctx.fillStyle = 'rgba(255,240,214,0.55)';
      ctx.fillRect(x, 0, passo * 0.07, s);
    }
  });
}

/** PAINEL DE ALUMÍNIO composto: placas de 1,2 × 0,8 com a junta funda e o escovado bem de leve */
export function painelDeAluminio(lado = 2.4): THREE.CanvasTexture {
  return novaTextura(`aero-aluminio:${lado}`, lado, (ctx, s) => {
    const rnd = sorteio(912);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(110,124,136,${0.015 + rnd() * 0.025})`;
      ctx.fillRect(0, rnd() * s, s, 1 + rnd() * 3);
    }
    const linhas = 3, colunas = 2, j = s * 0.008;
    for (let l = 0; l < linhas; l++) for (let c = 0; c < colunas; c++) {
      ctx.fillStyle = `rgba(90,104,116,${rnd() * 0.05})`;
      ctx.fillRect(c * s / colunas, l * s / linhas, s / colunas, s / linhas);
    }
    ctx.fillStyle = 'rgba(66,76,86,0.55)';
    for (let l = 0; l < linhas; l++) ctx.fillRect(0, l * s / linhas, s, j);
    for (let c = 0; c < colunas; c++) ctx.fillRect(c * s / colunas, 0, j, s);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (let l = 0; l < linhas; l++) ctx.fillRect(0, l * s / linhas + j, s, j * 0.7);
  });
}

/** A BORRACHA da esteira: as nervuras atravessadas (o `offset` dela anda, e a esteira roda) */
export function borrachaDaEsteira(lado = 0.5): THREE.CanvasTexture {
  return novaTextura(`aero-borracha:${lado}`, lado, (ctx, s) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(0, i * s / 4, s, s * 0.045);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(0, i * s / 4 + s * 0.045, s, s * 0.03);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, 0, s * 0.03, s);
  }, 128);
}

/** PISO TÁTIL: `guia` são as barras compridas do caminho, `alerta` são as bolinhas da parada (placa de 25 cm) */
export function pisoTatil(tipo: 'guia' | 'alerta', lado = 0.5): THREE.CanvasTexture {
  return novaTextura(`aero-tatil:${tipo}:${lado}`, lado, (ctx, s) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, s, s);
    const meia = s / 2;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      const x = a * meia, y = b * meia;
      if (tipo === 'guia') {
        for (let i = 0; i < 4; i++) {
          const cx = x + meia * (0.14 + i * 0.24);
          ctx.fillStyle = 'rgba(110,70,0,0.38)';
          ctx.fillRect(cx + 3, y + meia * 0.08, meia * 0.12, meia * 0.86);
          ctx.fillStyle = 'rgba(255,248,214,1)';
          ctx.fillRect(cx, y + meia * 0.06, meia * 0.12, meia * 0.86);
        }
      } else {
        for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
          const cx = x + meia * (0.14 + i * 0.24), cy = y + meia * (0.14 + k * 0.24);
          ctx.fillStyle = 'rgba(110,70,0,0.42)';
          ctx.beginPath(); ctx.arc(cx + 3, cy + 3, meia * 0.075, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,248,214,1)';
          ctx.beginPath(); ctx.arc(cx, cy, meia * 0.075, 0, 7); ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(110,70,0,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, meia, meia);
    }
  });
}

/** VIDRO SERIGRAFADO: não; o vidro do terminal é liso. Aqui, o CÉU pintado que se vê por ele (degradê e nuvens) */
export function ceuDoAeroporto(): THREE.CanvasTexture {
  return texturaDePlaca('aero-ceu', 1024, 256, (ctx, w, h) => {
    const rnd = sorteio(31);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#8fc9ec');
    g.addColorStop(0.7, '#cfe9f6');
    g.addColorStop(1, '#eef7fa');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 11; i++) {
      const x = rnd() * w, y = h * (0.12 + rnd() * 0.5), r = 14 + rnd() * 22;
      ctx.fillStyle = `rgba(255,255,255,${0.55 + rnd() * 0.35})`;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.ellipse(x + k * r * 0.9, y + Math.abs(k) * r * 0.16, r * (1.1 - Math.abs(k) * 0.24), r * (0.62 - Math.abs(k) * 0.13), 0, 0, 7);
        ctx.fill();
      }
    }
  });
}

// ================================================================ os pictogramas

export type Pictograma = 'decolagem' | 'chegada' | 'mala' | 'info' | 'cafe' | 'banheiro' | 'raio-x' | 'foto' | 'carrinho'
  | 'taxi' | 'elevador' | 'dinheiro' | 'achados' | 'coracao' | 'seta' | 'telefone';

/** o avião visto de cima, apontando para a direita, no quadrado de lado 1 centrado em 0 */
export function silhuetaDeAviao(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(0.5, 0);
  ctx.bezierCurveTo(0.46, -0.06, 0.38, -0.065, 0.3, -0.065);
  ctx.lineTo(0.1, -0.065);
  ctx.lineTo(-0.14, -0.46);
  ctx.lineTo(-0.25, -0.46);
  ctx.lineTo(-0.11, -0.065);
  ctx.lineTo(-0.31, -0.055);
  ctx.lineTo(-0.41, -0.18);
  ctx.lineTo(-0.49, -0.18);
  ctx.lineTo(-0.43, 0);
  ctx.lineTo(-0.49, 0.18);
  ctx.lineTo(-0.41, 0.18);
  ctx.lineTo(-0.31, 0.055);
  ctx.lineTo(-0.11, 0.065);
  ctx.lineTo(-0.25, 0.46);
  ctx.lineTo(-0.14, 0.46);
  ctx.lineTo(0.1, 0.065);
  ctx.lineTo(0.3, 0.065);
  ctx.bezierCurveTo(0.38, 0.065, 0.46, 0.06, 0.5, 0);
  ctx.closePath();
  ctx.fill();
}

const rr = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

/** desenha o pictograma num quadrado de lado `t` com o canto em (x, y); `fundo` é a cor dos vazados */
export function pictograma(ctx: CanvasRenderingContext2D, qual: Pictograma, x: number, y: number, t: number, cor: string, fundo: string): void {
  ctx.save();
  ctx.translate(x + t / 2, y + t / 2);
  ctx.scale(t, t);
  ctx.fillStyle = cor;
  ctx.strokeStyle = cor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.075;
  switch (qual) {
    case 'decolagem': case 'chegada':
      ctx.fillRect(-0.42, 0.34, 0.84, 0.07);
      ctx.translate(0, -0.05);
      ctx.rotate(qual === 'decolagem' ? -0.42 : 0.42);
      ctx.scale(0.82, 0.82);
      // de lado: a fuselagem, a cauda e a asa
      ctx.beginPath();
      ctx.moveTo(0.5, 0.0);
      ctx.bezierCurveTo(0.46, -0.1, 0.34, -0.1, 0.24, -0.1);
      ctx.lineTo(-0.34, -0.1);
      ctx.lineTo(-0.46, -0.3);
      ctx.lineTo(-0.54, -0.3);
      ctx.lineTo(-0.48, 0.02);
      ctx.bezierCurveTo(-0.3, 0.09, 0.4, 0.1, 0.5, 0.0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0.14, 0.0); ctx.lineTo(-0.12, 0.34); ctx.lineTo(-0.24, 0.34); ctx.lineTo(-0.12, 0.0);
      ctx.fill();
      break;
    case 'mala':
      rr(ctx, -0.36, -0.2, 0.72, 0.56, 0.07); ctx.fill();
      rr(ctx, -0.15, -0.36, 0.3, 0.2, 0.05); ctx.stroke();
      ctx.fillStyle = fundo;
      ctx.fillRect(-0.22, -0.2, 0.045, 0.56); ctx.fillRect(0.175, -0.2, 0.045, 0.56);
      break;
    case 'info':
      ctx.beginPath(); ctx.arc(0, -0.28, 0.095, 0, 7); ctx.fill();
      ctx.fillRect(-0.075, -0.12, 0.15, 0.48); ctx.fillRect(-0.15, -0.12, 0.16, 0.09); ctx.fillRect(-0.17, 0.29, 0.34, 0.09);
      break;
    case 'cafe':
      rr(ctx, -0.32, -0.08, 0.5, 0.38, 0.1); ctx.fill();
      ctx.beginPath(); ctx.arc(0.2, 0.08, 0.11, -1.4, 1.4); ctx.stroke();
      ctx.fillRect(-0.4, 0.35, 0.68, 0.06);
      ctx.lineWidth = 0.055;
      for (const d of [-0.2, -0.04, 0.1]) { ctx.beginPath(); ctx.moveTo(d, -0.16); ctx.bezierCurveTo(d - 0.08, -0.24, d + 0.08, -0.3, d, -0.4); ctx.stroke(); }
      break;
    case 'banheiro':
      for (const [cx, saia] of [[-0.22, false], [0.22, true]] as const) {
        ctx.beginPath(); ctx.arc(cx, -0.32, 0.085, 0, 7); ctx.fill();
        if (saia) { ctx.beginPath(); ctx.moveTo(cx - 0.07, -0.2); ctx.lineTo(cx + 0.07, -0.2); ctx.lineTo(cx + 0.18, 0.14); ctx.lineTo(cx - 0.18, 0.14); ctx.fill(); } else { rr(ctx, cx - 0.12, -0.2, 0.24, 0.34, 0.05); ctx.fill(); }
        ctx.fillRect(cx - 0.085, 0.1, 0.07, 0.3); ctx.fillRect(cx + 0.015, 0.1, 0.07, 0.3);
      }
      ctx.fillRect(-0.012, -0.4, 0.024, 0.8);
      break;
    case 'raio-x':
      rr(ctx, -0.42, -0.3, 0.84, 0.46, 0.06); ctx.fill();
      ctx.fillStyle = fundo; rr(ctx, -0.25, -0.16, 0.5, 0.32, 0.03); ctx.fill();
      ctx.fillStyle = cor; ctx.fillRect(-0.48, 0.2, 0.96, 0.08);
      rr(ctx, -0.13, -0.02, 0.26, 0.2, 0.03); ctx.fill();
      ctx.fillRect(-0.36, 0.28, 0.07, 0.14); ctx.fillRect(0.29, 0.28, 0.07, 0.14);
      break;
    case 'foto':
      rr(ctx, -0.4, -0.2, 0.8, 0.52, 0.08); ctx.fill(); ctx.fillRect(-0.14, -0.3, 0.28, 0.14);
      ctx.fillStyle = fundo; ctx.beginPath(); ctx.arc(0, 0.06, 0.17, 0, 7); ctx.fill();
      ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(0, 0.06, 0.1, 0, 7); ctx.fill();
      break;
    case 'carrinho':
      ctx.beginPath(); ctx.moveTo(-0.4, -0.34); ctx.lineTo(-0.28, -0.34); ctx.lineTo(-0.16, 0.2); ctx.lineTo(0.38, 0.2); ctx.stroke();
      rr(ctx, -0.14, -0.2, 0.42, 0.32, 0.04); ctx.fill();
      for (const cx of [-0.1, 0.3]) { ctx.beginPath(); ctx.arc(cx, 0.33, 0.075, 0, 7); ctx.fill(); }
      break;
    case 'taxi':
      ctx.beginPath(); ctx.moveTo(-0.42, 0.16); ctx.lineTo(-0.36, -0.06); ctx.lineTo(-0.24, -0.1); ctx.lineTo(-0.14, -0.28); ctx.lineTo(0.16, -0.28);
      ctx.lineTo(0.27, -0.1); ctx.lineTo(0.42, -0.04); ctx.lineTo(0.42, 0.16); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.1, -0.4, 0.2, 0.09);
      ctx.fillStyle = fundo; for (const cx of [-0.23, 0.23]) { ctx.beginPath(); ctx.arc(cx, 0.17, 0.13, 0, 7); ctx.fill(); }
      ctx.fillStyle = cor; for (const cx of [-0.23, 0.23]) { ctx.beginPath(); ctx.arc(cx, 0.17, 0.085, 0, 7); ctx.fill(); }
      break;
    case 'elevador':
      rr(ctx, -0.34, -0.38, 0.68, 0.78, 0.05); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.16, -0.06); ctx.lineTo(0, -0.26); ctx.lineTo(0.16, -0.06); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.16, 0.08); ctx.lineTo(0, 0.28); ctx.lineTo(0.16, 0.08); ctx.fill();
      break;
    case 'dinheiro':
      rr(ctx, -0.42, -0.25, 0.84, 0.5, 0.05); ctx.fill();
      ctx.fillStyle = fundo; ctx.beginPath(); ctx.arc(0, 0, 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = cor; ctx.font = '800 0.24px "Nunito", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.015);
      break;
    case 'achados':
      rr(ctx, -0.36, -0.02, 0.72, 0.4, 0.05); ctx.fill();
      ctx.font = '900 0.48px "Nunito", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, -0.24);
      break;
    case 'coracao':
      ctx.beginPath(); ctx.moveTo(0, 0.36); ctx.bezierCurveTo(-0.62, -0.04, -0.34, -0.48, 0, -0.18); ctx.bezierCurveTo(0.34, -0.48, 0.62, -0.04, 0, 0.36); ctx.fill();
      break;
    case 'telefone':
      ctx.rotate(-0.75); rr(ctx, -0.4, -0.12, 0.8, 0.13, 0.06); ctx.fill(); rr(ctx, -0.42, -0.1, 0.22, 0.26, 0.06); ctx.fill(); rr(ctx, 0.2, -0.1, 0.22, 0.26, 0.06); ctx.fill();
      break;
    case 'seta':
      ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(-0.34, 0); ctx.lineTo(0.3, 0); ctx.moveTo(0.04, -0.27); ctx.lineTo(0.32, 0); ctx.lineTo(0.04, 0.27); ctx.stroke();
      break;
  }
  ctx.restore();
}

export const letra = (px: number, peso = 800): string => `${peso} ${Math.round(px)}px "Nunito", "Segoe UI", system-ui, sans-serif`;

/** escreve encolhendo até caber */
export function escrever(ctx: CanvasRenderingContext2D, texto: string, x: number, y: number, px: number, largura: number, peso = 800): void {
  let t = px;
  ctx.font = letra(t, peso);
  while (ctx.measureText(texto).width > largura && t > 6) ctx.font = letra(t -= 1, peso);
  ctx.fillText(texto, x, y);
}

export interface DizeresDaPlaca {
  pt: string;
  en?: string;
  picto?: readonly Pictograma[];
  /** para onde a seta aponta, em graus (0 é a direita, 90 é para cima); sem o campo, sem seta */
  seta?: number;
  /** a letra ou o número grande na ponta (o balcão "B", o portão "12") */
  numero?: string;
}

/** A PLACA AMARELA de orientação, em português e em inglês, com os pictogramas pretos */
export function placaAmarela(d: DizeresDaPlaca, proporcao: number): THREE.CanvasTexture {
  const h = 192, w = Math.round(h * proporcao);
  return texturaDePlaca(`aero-placa:${JSON.stringify(d)}:${proporcao.toFixed(2)}`, w, h, (ctx) => {
    const tinta = hex(P.aeroPlacaTinta), amarelo = hex(P.aeroPlaca);
    ctx.fillStyle = amarelo;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, 0, w, h * 0.05);
    let x = h * 0.18;
    if (d.numero) {
      ctx.fillStyle = tinta;
      rr(ctx, x, h * 0.14, h * 0.72, h * 0.72, h * 0.1); ctx.fill();
      ctx.fillStyle = amarelo; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      escrever(ctx, d.numero, x + h * 0.36, h * 0.53, h * 0.58, h * 0.62, 900);
      x += h * 0.9;
    }
    if (d.seta !== undefined) {
      ctx.save(); ctx.translate(x + h * 0.32, h / 2); ctx.rotate(-d.seta * Math.PI / 180);
      pictograma(ctx, 'seta', -h * 0.32, -h * 0.32, h * 0.64, tinta, amarelo);
      ctx.restore(); x += h * 0.78;
    }
    for (const p of d.picto ?? []) { pictograma(ctx, p, x, h * 0.19, h * 0.62, tinta, amarelo); x += h * 0.76; }
    ctx.fillStyle = tinta; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const cabe = w - x - h * 0.2;
    escrever(ctx, d.pt, x + h * 0.04, d.en ? h * 0.37 : h * 0.52, h * 0.4, cabe, 900);
    if (d.en) { ctx.globalAlpha = 0.8; escrever(ctx, d.en, x + h * 0.04, h * 0.74, h * 0.25, cabe, 700); }
  });
}
