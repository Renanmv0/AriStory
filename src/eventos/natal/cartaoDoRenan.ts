import type { MemoriaPintada } from '../../world/memoriasData';
import { CHAVE_DO_SAVE } from '../../core/SaveState';
import { FOTO_DOS_DOIS } from '../Natal';
import { pintarNossaFotoDeNatal } from './nossaFotoDeNatal';

/*
 * O CARTÃO DE NATAL DO RENAN (`docs/NATAL.md` §5.7): a surpresa da última noite, com a foto de verdade dos dois e a
 * mensagem dele. Ele abre na cena do sofá (`fimDoNatal.ts`, por `g.lerCarta`) e, desde então, mora no quadro de
 * memórias do quarto, do lado da foto pintada, para ler de novo quando quiser.
 *
 * A foto de verdade não cabe no save que vai para a nuvem: fica uma cópia pequena só neste aparelho
 * (`guardarNossaFoto`). Noutro aparelho, ou se o navegador apagar, a polaroid mostra o pedaço do meio da foto
 * PINTADA — o cartão nunca fica sem foto.
 */

/** a mensagem do cartão, escrita pelo Renan (2026-12-09) — vai LITERAL, quem quer que esteja jogando */
export const MENSAGEM_DO_RENAN = 'Feliz Natal bebito, nosso primeiro natal juntos e o primeiro de muitos, te amo princeso 💗';

/** os flocos que caem devagar no papel do cartão (sorteados uma vez) */
const FLOCOS = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 157.3) % 400, y: (i * 89.7) % 500, r: 1.4 + (i % 4) * 0.7, v: 9 + (i % 5) * 4, fase: i * 1.7,
}));

/** um raminho de azevinho (duas folhas e três frutinhas) num canto do cartão */
function azevinho(ctx: CanvasRenderingContext2D, x: number, y: number, giro: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  for (const lado of [-1, 1]) {
    ctx.save();
    ctx.rotate(lado * 0.55);
    ctx.fillStyle = '#2f6b4f';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const bico = i % 2 ? 7 : 3;
      ctx.lineTo(t * 34, -bico * Math.sin(t * Math.PI) - 2);
    }
    for (let i = 6; i >= 0; i--) {
      const t = i / 6;
      const bico = i % 2 ? 7 : 3;
      ctx.lineTo(t * 34, bico * Math.sin(t * Math.PI) + 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1f4a36';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(32, 0);
    ctx.stroke();
    ctx.restore();
  }
  for (const [bx, by] of [[0, -4], [-5, 3], [5, 3]] as const) {
    ctx.fillStyle = '#c0283a';
    ctx.beginPath();
    ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(bx - 1.3, by - 1.4, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** quebra o texto em linhas que caibam em `largura` */
function linhas(ctx: CanvasRenderingContext2D, texto: string, largura: number): string[] {
  const saida: string[] = [];
  let atual = '';
  for (const palavra of texto.split(' ')) {
    const tenta = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(tenta).width > largura && atual) {
      saida.push(atual);
      atual = palavra;
    } else atual = tenta;
  }
  if (atual) saida.push(atual);
  return saida;
}

/** a cópia da foto neste aparelho (uma por save: o teste não mexe na de verdade) */
const CHAVE_DA_FOTO = `${CHAVE_DO_SAVE}.nossa-foto`;
const LADO_DA_FOTO = 640;

/** guarda neste aparelho a foto do cartão: o recorte 4 por 3 do meio da tela, com 640 de largura */
export function guardarNossaFoto(foto: string): void {
  if (!foto) return;
  const img = new Image();
  img.onload = () => {
    try {
      const lw = Math.min(img.naturalWidth, img.naturalHeight * (4 / 3));
      const lh = lw * 0.75;
      const tela = document.createElement('canvas');
      tela.width = LADO_DA_FOTO;
      tela.height = LADO_DA_FOTO * 0.75;
      tela.getContext('2d')?.drawImage(img, (img.naturalWidth - lw) / 2, (img.naturalHeight - lh) / 2, lw, lh, 0, 0, tela.width, tela.height);
      localStorage.setItem(CHAVE_DA_FOTO, tela.toDataURL('image/jpeg', 0.86));
      doQuadro = null;
    } catch { /* sem espaço (ou sem permissão): o cartão do quadro usa a foto pintada */ }
  };
  img.src = foto;
}

/** o meio da foto pintada (os dois e o Pelusa), no lugar da foto de verdade */
function fotoPintada(ctx: CanvasRenderingContext2D, L: number, A: number, t: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(-L / 2, -A / 2, L, A);
  ctx.clip();
  // o quadro dela é de 300 por 400; os rostos moram perto de y = 175
  const k = L / 270;
  ctx.translate(-L / 2 - 15 * k, -A / 2 - 96 * k);
  pintarNossaFotoDeNatal(ctx, 300 * k, 400 * k, t + 1);
  ctx.restore();
}

function pintarOCartao(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, img: HTMLImageElement | null, semFoto: boolean): void {
    ctx.save();
    ctx.scale(w / 400, h / 500);
    // o papel
    const papel = ctx.createLinearGradient(0, 0, 0, 500);
    papel.addColorStop(0, '#fff8ea');
    papel.addColorStop(1, '#fbeed6');
    ctx.fillStyle = papel;
    ctx.fillRect(0, 0, 400, 500);
    ctx.strokeStyle = '#b8323f';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 376, 476);
    ctx.strokeStyle = '#2f6b4f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 20, 360, 460);
    azevinho(ctx, 30, 30, 0.75);
    azevinho(ctx, 370, 30, Math.PI - 0.75);
    azevinho(ctx, 30, 470, -0.75);
    azevinho(ctx, 370, 470, Math.PI + 0.75);

    // a polaroid, um tiquinho torta, com a sombra no papel
    ctx.save();
    ctx.translate(200, 160);
    ctx.rotate(-0.035);
    // a foto é deitada (4 por 3): o recorte do meio da tela, que no celular em pé é a largura inteira
    const L = 272, A = 204;
    ctx.fillStyle = 'rgba(80,50,30,0.18)';
    ctx.fillRect(-L / 2 - 12 + 4, -A / 2 - 12 + 6, L + 24, A + 58);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-L / 2 - 12, -A / 2 - 12, L + 24, A + 58);
    ctx.fillStyle = '#1d2433';
    ctx.fillRect(-L / 2, -A / 2, L, A);
    if (img?.complete && img.naturalWidth > 0) {
      const lw = Math.min(img.naturalWidth, img.naturalHeight * (4 / 3));
      const lh = lw * 0.75;
      ctx.drawImage(img, (img.naturalWidth - lw) / 2, (img.naturalHeight - lh) / 2, lw, lh, -L / 2, -A / 2, L, A);
    } else if (semFoto) fotoPintada(ctx, L, A, t);
    // a data na barra branca da polaroid, à mão
    ctx.fillStyle = '#7a6a5c';
    ctx.textAlign = 'center';
    ctx.font = '17px Kalam, "Segoe Print", cursive';
    ctx.fillText('25/12/2026', 0, A / 2 + 32);
    // a fita que prende a polaroid no cartão
    ctx.save();
    ctx.translate(0, -A / 2 - 12);
    ctx.rotate(0.05);
    ctx.fillStyle = 'rgba(232,214,170,0.82)';
    ctx.fillRect(-34, -10, 68, 20);
    ctx.restore();
    ctx.restore();

    // a mensagem, na letra do Renan
    ctx.fillStyle = '#8c2638';
    ctx.textAlign = 'center';
    ctx.font = '23px Kalam, "Segoe Print", cursive';
    const ls = linhas(ctx, MENSAGEM_DO_RENAN, 330);
    const y0 = 372 + Math.max(0, 3 - ls.length) * 15;
    ls.forEach((l, i) => ctx.fillText(l, 200, y0 + i * 29));

    // a neve caindo devagar por cima do cartão
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.strokeStyle = 'rgba(150,170,195,0.5)';
    ctx.lineWidth = 0.6;
    for (const f of FLOCOS) {
      const y = (f.y + t * f.v) % 520 - 10;
      const x = f.x + Math.sin(t * 0.8 + f.fase) * 6;
      ctx.beginPath();
      ctx.arc(x, y, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
}

/**
 * O CARTÃO DE NATAL: o papel creme com o filete vermelho e verde, o azevinho nos cantos, a FOTO DOS DOIS numa
 * polaroid presa com fita (o recorte quadrado do meio da tela, para servir à tela deitada e à do celular em pé) e a
 * mensagem do Renan na letra dele (a Kalam, a mesma do Bebito book), com a neve caindo devagar por cima.
 */
export function cartaoDeNatal(foto: string): MemoriaPintada {
  const img = new Image();
  if (foto) img.src = foto;
  return {
    id: 'cartao-de-natal-2026', titulo: 'Feliz Natal', lugar: 'Sala da casa do Ari',
    legenda: 'O nosso primeiro Natal juntos.', proporcao: 0.8,
    pintar: (ctx, w, h, t) => pintarOCartao(ctx, w, h, t, img, !foto),
  };
}

/** a foto deste aparelho, lida uma vez por abertura do jogo (e de novo quando ela é tirada) */
let doQuadro: { img: HTMLImageElement | null; falhou: boolean } | null = null;
function fotoDoAparelho(): { img: HTMLImageElement | null; falhou: boolean } {
  if (doQuadro) return doQuadro;
  let guardada: string | null = null;
  try { guardada = localStorage.getItem(CHAVE_DA_FOTO); } catch { /* sem acesso ao aparelho */ }
  const pronta = { img: guardada ? new Image() : null, falhou: !guardada };
  if (pronta.img && guardada) {
    pronta.img.onerror = () => { pronta.falhou = true; };
    pronta.img.src = guardada;
  }
  // a letra do Renan só baixa quando alguém pede: a primeira abertura do quadro pede aqui
  void document.fonts?.load('23px Kalam').catch(() => undefined);
  doQuadro = pronta;
  return pronta;
}

/** o cartão no quadro de memórias, destravado junto com a foto dos dois */
export const cartaoNoQuadro: MemoriaPintada = {
  id: 'cartao-do-renan', titulo: 'O cartão do Renan', lugar: 'Sala da casa do Ari, na noite do dia 25',
  legenda: 'A surpresa que não era a roupa.', proporcao: 0.8, trava: FOTO_DOS_DOIS,
  pintar(ctx, w, h, t) {
    const { img, falhou } = fotoDoAparelho();
    pintarOCartao(ctx, w, h, t, img, falhou);
  },
};
