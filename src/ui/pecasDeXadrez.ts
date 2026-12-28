/**
 * AS PEÇAS DE XADREZ DESENHADAS (`docs/REVISAO-DAS-TELAS.md`, §7): seis silhuetas em SVG no lugar dos símbolos do Unicode.
 *
 * Os símbolos dependiam da fonte de cada aparelho (no iPhone o peão preto era emoji e saía preto dos dois lados; já deu bug). Aqui o
 * desenho é nosso: cada peça é UM `<symbol>` guardado uma vez na mesa, e o tabuleiro só aponta para ele com `<use>`. A cor vem de
 * fora (`--claro`, `--traco`, `--luz`, no `xadrez.css`), então a mesma peça serve aos dois times. O estilo do miolo vai no próprio
 * traço, e não numa classe: dentro do `<use>` só o que é herdado chega igual em todo navegador.
 */

const PE = '<path d="M12.4 43.6h23.2c1.3 0 1.9-.7 1.9-1.9v-1.4c0-1.7-1-2.6-2.7-3-1.2-.3-1.7-1-2-2.3H15.2c-.3 1.3-.8 2-2 2.3-1.7.4-2.7 1.3-2.7 3v1.4c0 1.2.6 1.9 1.9 1.9z"/>';
const RISCO_DO_PE = '<path style="fill:none;stroke-width:1.5;opacity:.55" d="M13.4 40h21.2"/>';
const GOLA = (y: number, meia = 6.6): string => `<rect x="${24 - meia}" y="${y}" width="${meia * 2}" height="3" rx="1.5"/>`;

/** o miolo de cada peça, numa caixa de 48 × 48 com o pé em y = 43,6 */
const DESENHOS: Record<string, string> = {
  p: `${PE}<path d="M20.6 23.5c.1 5-2.6 7.6-4.6 11.6h16c-2-4-4.7-6.6-4.6-11.6z"/><circle cx="24" cy="16" r="6.9"/>${GOLA(21.8)}` +
    `<path style="fill:none;stroke:var(--luz)" d="M20.4 14.4a4.3 4.3 0 0 1 3-2.9"/>${RISCO_DO_PE}`,
  r: `${PE}<path d="M17.7 19.5h12.6L32 35.1H16z"/><path d="M12.8 7.6h5.4v3.7h3.2V7.6h5.2v3.7h3.2V7.6h5.4v8.6l-3.6 3.9H16.4l-3.6-3.9z"/>` +
    `<path style="fill:none;stroke-width:1.5;opacity:.55" d="M14.4 16h19.2M17.2 31.4h13.6"/><path style="fill:none;stroke:var(--luz)" d="M19.8 22.6l-.9 6"/>${RISCO_DO_PE}`,
  n: `${PE}<path d="M31.9 35.1c1.9-8.8 2.6-18.8-5.1-23.6l-.3-5-4.4 3.6c-5 1.2-7.6 5-8.9 9.1-.8 2.5-2.9 3.9-3.1 6.1-.2 2.7 2.4 4.1 4.6 3 1.9-1 3.5-2.4 6.2-2.8.5 3.3-4.7 5-5 9.6z"/>` +
    `<path style="fill:none;stroke-width:1.5;opacity:.55" d="M27.4 13.4c4.5 5.2 4.3 13 2.7 19.4M13.2 24.8l.1.1"/><circle style="fill:var(--traco);stroke:none" cx="19.8" cy="17.4" r="1.45"/><path style="fill:none;stroke:var(--luz)" d="M16.6 20.6c.7-2 1.7-3.6 3.1-4.9"/>${RISCO_DO_PE}`,
  b: `${PE}<path d="M20.4 27c.1 3.6-2.4 5-4.2 8.1h15.6c-1.8-3.1-4.3-4.5-4.2-8.1z"/><path d="M24 9.4c6.2 4.6 8.3 9 6.3 12.9-1 2-2.6 2.8-6.3 2.8s-5.3-.8-6.3-2.8c-2-3.9.1-8.3 6.3-12.9z"/>` +
    `<circle cx="24" cy="7.4" r="2.5"/>${GOLA(24.4)}<path style="fill:none;stroke-width:1.5;opacity:.55" d="M27.4 13.6l-4.2 5.6"/><path style="fill:none;stroke:var(--luz)" d="M19.5 20.4c-.2-2 .4-3.7 1.6-5.4"/>${RISCO_DO_PE}`,
  q: `${PE}<path d="M16.8 29h14.4l1.3 6.1h-17z"/><path d="M10 15.4L15.8 29h16.4L38 15.4l-6.3 5.9-.7-9.7-4.7 8.2L24 9.6l-2.3 10.2-4.7-8.2-.7 9.7z"/>` +
    '<circle cx="9.8" cy="14" r="2.1"/><circle cx="17" cy="10.2" r="2.1"/><circle cx="24" cy="8" r="2.3"/><circle cx="31" cy="10.2" r="2.1"/><circle cx="38.2" cy="14" r="2.1"/>' +
    `<path style="fill:none;stroke-width:1.5;opacity:.55" d="M16 29h16M15.8 32.1h16.4"/><path style="fill:none;stroke:var(--luz)" d="M17.4 25.8l-2-4.6"/>${RISCO_DO_PE}`,
  k: `${PE}<path d="M16.2 30h15.6l.9 5.1H15.3z"/><path d="M22.5 3.6h3v3h3v3h-3v5.2h-3V9.6h-3v-3h3z"/>` +
    '<path d="M24 13.6c-3.6 0-5.2 2.6-4.9 5.2-4.1-2.6-8.7-.5-8.7 3.8 0 3.6 3.6 4.4 5.4 7.4h16.4c1.8-3 5.4-3.8 5.4-7.4 0-4.3-4.6-6.4-8.7-3.8.3-2.6-1.3-5.2-4.9-5.2z"/>' +
    `<path style="fill:none;stroke-width:1.5;opacity:.55" d="M24 18.4v10.4M15.6 32.6h16.8"/><path style="fill:none;stroke:var(--luz)" d="M13.2 23.4c0-1.8 1.4-2.8 3.2-2.5"/>${RISCO_DO_PE}`,
};

/** os seis desenhos guardados uma vez, para o tabuleiro inteiro apontar para eles */
export const DEFINICOES_DAS_PECAS =
  `<svg class="definicoes" width="0" height="0" aria-hidden="true">${Object.entries(DESENHOS)
    .map(([t, d]) => `<symbol id="xadrez-${t}" viewBox="0 0 48 48">${d}</symbol>`).join('')}</svg>`;

/** uma peça pronta para pôr na casa ou na canaleta */
export function pecaDesenhada(tipo: string, brancas: boolean): string {
  return `<span class="peca ${brancas ? 'brancas' : 'pretas'}" data-tipo="${tipo}"><svg aria-hidden="true"><use href="#xadrez-${tipo}"/></svg></span>`;
}
