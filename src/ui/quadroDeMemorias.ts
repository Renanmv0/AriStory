import './quadroDeMemorias.css';
import { PALETTE as P } from '../palette';
import type { MemoriaPintada } from '../world/memoriasData';

/**
 * O QUADRO DE MEMÓRIAS na tela é o da parede do quarto: a cortiça na moldura de madeira, a foto grande presa com tachinha, o
 * bilhete com o que ela conta e a fileira das outras embaixo (`docs/REVISAO-DAS-TELAS.md`, §3). Uma peça sozinha (carta, convite,
 * folheto: `g.lerCarta`) abre sem o quadro, como papel na mão. Quem pinta e folheia continua sendo o `Ui`.
 */
const css = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

/** a cortiça: grãos claros e escuros espalhados por conta fixa, num azulejo que emenda nas quatro beiras */
function cortica(): string {
  const L = 360, c = document.createElement('canvas'); c.width = c.height = L;
  const x = c.getContext('2d')!; x.fillStyle = css(P.cortica); x.fillRect(0, 0, L, L);
  let s = 71; const sorte = (): number => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const tons = [css(P.corticaEscura), '#e2bd8c', '#a9773f', '#f0d3a6'];
  for (let i = 0; i < 1500; i++) {
    const r = i < 90 ? 5 + sorte() * 7 : 1 + sorte() * 2.6, px = sorte() * L, py = sorte() * L, giro = sorte() * 3.14, achata = 0.45 + sorte() * 0.5;
    x.globalAlpha = i < 90 ? 0.13 : 0.2 + sorte() * 0.3; x.fillStyle = tons[Math.floor(sorte() * tons.length)];
    for (const dx of [-L, 0, L]) for (const dy of [-L, 0, L]) {
      if (px + dx < -12 || px + dx > L + 12 || py + dy < -12 || py + dy > L + 12) continue;
      x.beginPath(); x.ellipse(px + dx, py + dy, r, r * achata, giro, 0, 7); x.fill();
    }
  }
  return `url(${c.toDataURL('image/webp', 0.86)})`;
}

const tachinhas = [P.tachinhaVermelha, P.tachinhaAzul, P.tachinhaAmarela, P.tachinhaVerde].map(css);
/** a miniatura de cada memória, pintada uma vez (a pintura é a de verdade, parada no quinto segundo) */
const miniaturas = new Map<string, string>();
function miniatura(m: MemoriaPintada): string {
  let url = miniaturas.get(m.id);
  if (url === undefined) {
    const c = document.createElement('canvas'), h = 150; c.height = h; c.width = Math.round(h * m.proporcao);
    try { m.pintar(c.getContext('2d')!, c.width, c.height, 5); url = c.toDataURL('image/webp', 0.86); } catch { url = ''; }
    miniaturas.set(m.id, url);
  }
  return url;
}

let forrado = false;
/** prepara a tela para o acervo que vai abrir: o quadro inteiro, ou só o papel */
export function montarOQuadro(raiz: HTMLElement, acervo: readonly MemoriaPintada[], aoEscolher: (indice: number) => void): void {
  const varias = acervo.length > 1;
  raiz.classList.toggle('tem-mais', varias); raiz.classList.toggle('so-papel', !varias);
  if (varias && !forrado) { forrado = true; raiz.style.setProperty('--cortica', cortica()); }
  const fileira = raiz.querySelector('.pontos')!; fileira.replaceChildren(); if (!varias) return;
  const prontas = acervo.map((m, i) => {
    const b = document.createElement('button'); b.className = 'ponto'; b.title = m.titulo; b.setAttribute('aria-label', m.titulo);
    b.style.setProperty('--tachinha', tachinhas[i % tachinhas.length]); b.style.setProperty('--giro', `${[-2.4, 1.8, -1, 2.6, -1.7][i % 5]}deg`); b.style.aspectRatio = String(m.proporcao);
    b.addEventListener('click', () => aoEscolher(i)); fileira.append(b); return { b, m };
  });
  // uma por quadro: cada miniatura é uma pintura inteira
  const proxima = (): void => { const v = prontas.shift(); if (!v || !v.b.isConnected) return; const url = miniatura(v.m); if (url) v.b.style.backgroundImage = `url(${url})`; requestAnimationFrame(proxima); };
  requestAnimationFrame(proxima);
}

/** a memória que está na moldura: acende a miniatura dela e traz para o meio da fileira */
export function marcarNoQuadro(raiz: HTMLElement, indice: number): void {
  const fileira = raiz.querySelector<HTMLElement>('.pontos')!;
  [...fileira.children].forEach((b, i) => {
    b.classList.toggle('agora', i === indice);
    if (i === indice) { b.setAttribute('aria-current', 'true'); const e = b as HTMLElement; fileira.scrollTo({ left: e.offsetLeft - fileira.clientWidth / 2 + e.offsetWidth / 2, behavior: 'smooth' }); } else b.removeAttribute('aria-current');
  });
  raiz.style.setProperty('--tachinha', tachinhas[indice % tachinhas.length]);
  raiz.style.setProperty('--giro', `${[-0.9, 0.7, -0.5, 1][indice % 4]}deg`);
}
