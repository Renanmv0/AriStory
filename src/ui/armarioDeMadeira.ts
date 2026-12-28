import './guardaRoupa.css';
import { PALETTE as P } from '../palette';
import { veioDeMadeira } from '../world/texturasDeCasa';

/**
 * O GUARDA-ROUPA COM CARA DE GUARDA-ROUPA (`docs/REVISAO-DAS-TELAS.md`, §2): a tela imita o móvel do quarto do Ari — tábuas de
 * madeira com veio, a porta verde com o espelho, o fundo escuro com o varão e as prateleiras. Aqui moram as texturas (pintadas em
 * canvas, com o mesmo veio dos móveis do jogo, uma vez só) e os desenhos de cada parte do corpo, no lugar dos emojis. O estilo
 * está em `guardaRoupa.css`.
 */

const traco = (d: string): string =>
  `<svg class="desenho" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/** o desenho de cada parte do corpo, na ordem de `SLOTS_ROUPA` */
export const DESENHO_DA_PARTE: readonly string[] = [
  traco('<path d="M6 19c0-7 4-11 10-11s10 4 10 11"/><path d="M3 19.500c4 3.5 22 3.5 26 0"/><path d="M7 15.500c5 2 13 2 18 0"/>'),
  traco('<path d="M12 6 5 9.5 3.5 16l4.5 1.500V26h16v-8.500l4.5-1.500L27 9.5 20 6c-1 3-7 3-8 0Z"/>'),
  traco('<path d="M9 5h14l2.5 22h-6.500L16 13l-3 14H6.500L9 5Z"/><path d="M8.7 9h14.6"/>'),
  traco('<path d="M5 9v13h22c0-4-3-5.5-7-6.5-2.5-.7-4-3.5-4.5-6.500H5Z"/><path d="M5 25.500h22"/><path d="m17 13-3 1.300M19 15.500l-2.5 1.5"/>'),
  traco('<path d="M10 27V17c-3-2-5-5-5-6.500S8 9 10 13V8.500C10 5 13 4 16.5 4S24 6 24 11v7c0 3-2 4-2 6v3H10Z"/><path d="M10 23h12"/>'),
  traco('<path d="M6 5c0 11 5 15 10 15S26 16 26 5"/><path d="m16 20 4 3.5-4 5-4-5 4-3.500Z"/>'),
];
/** o cabide (tudo) e o conjunto inteiro */
export const DESENHO_DO_CABIDE = traco('<path d="M13 9a3 3 0 1 1 4 2.800c-.7.3-1 .900-1 1.700V15"/><path d="M16 15 3.5 22.500c-1 .7-.6 2.5.8 2.500h23.400c1.4 0 1.8-1.8.8-2.500L16 15Z"/>');
export const DESENHO_DO_CONJUNTO = traco('<path d="M12.5 4.5 8 7l1.5 5L7 24h18l-2.5-12L24 7l-4.5-2.500c-.7 2.5-6.3 2.5-7 0Z"/><path d="M9.5 12h13"/><path d="M12 24v4M20 24v4"/>');

const css = (cor: number): string => `#${cor.toString(16).padStart(6, '0')}`;

/** Tábuas em pé, com o veio correndo na altura, a junta escura e a quina clara. */
function tabuas(cor: number, quantas: number, largura: number, forca: number): string {
  const c = document.createElement('canvas'); c.width = largura * quantas; c.height = 512;
  const ctx = c.getContext('2d')!, veio = veioDeMadeira().image as HTMLCanvasElement;
  ctx.fillStyle = css(cor); ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < quantas; i++) {
    const x = i * largura;
    ctx.save(); ctx.beginPath(); ctx.rect(x, 0, largura, 512); ctx.clip();
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = forca;
    // cada tábua mostra um pedaço diferente do mesmo veio, de pé
    ctx.translate(x + largura / 2, 256); ctx.rotate(Math.PI / 2);
    ctx.drawImage(veio, -256, -largura / 2 - 40 - ((i * 97) % 120), 512, 512);
    ctx.restore();
    const tom = [0.05, -0.04, 0.02, -0.06, 0.03][i % 5];
    ctx.fillStyle = tom > 0 ? `rgba(255,236,200,${tom})` : `rgba(40,20,5,${-tom})`; ctx.fillRect(x, 0, largura, 512);
    ctx.fillStyle = 'rgba(38,18,4,.42)'; ctx.fillRect(x, 0, 2, 512);
    ctx.fillStyle = 'rgba(255,232,190,.2)'; ctx.fillRect(x + 2, 0, 1.5, 512);
  }
  return `url(${c.toDataURL('image/png')})`;
}

let pintado: Record<string, string> | null = null;
/** Põe as texturas no painel (na primeira vez que ele abre). */
export function vestirDeMadeira(painel: HTMLElement): void {
  if (painel.style.getPropertyValue('--tabuas')) return;
  pintado ??= {
    '--tabuas': tabuas(P.wood, 4, 118, 0.9),
    '--fundo': tabuas(P.armarioFundo, 4, 96, 0.55),
    '--porta': tabuas(P.portaDoGuardaRoupa, 3, 150, 0.4),
    '--prateleira': tabuas(P.woodDark, 2, 256, 0.9),
  };
  for (const [nome, valor] of Object.entries(pintado)) painel.style.setProperty(nome, valor);
}
