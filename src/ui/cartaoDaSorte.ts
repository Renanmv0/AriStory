import './cartaoDaSorte.css';
import { fichaDeMadeira, moedinhaDoRio } from '../world/chales/bolotas';
import { NOME_DA_RARIDADE, type RaridadeDoChaveiro } from '../world/chaveirosData';
import { retratoDe } from '../world/retrato';

/**
 * AS TELINHAS DA RODA D'ÁGUA: o CARTÃO de quem saiu da bolota (o chaveiro mesmo está no mundo, girando na frente da
 * câmera; aqui é só a etiqueta dele), a BOLSA com as fichas e as moedinhas, e a PRESSA de quem já viu a animação.
 */
export const retratoDaFicha = (): string => retratoDe('ficha-de-madeira', () => fichaDeMadeira(1), -0.35);
export const retratoDaMoedinha = (): string => retratoDe('moedinha-do-rio', () => moedinhaDoRio(1), -0.35);

const novo = (classe: string, html: string): HTMLElement => { const e = document.createElement('div'); e.className = classe; e.innerHTML = html; document.body.appendChild(e); return e; };

export interface DadosDoCartao { nome: string; raridade: RaridadeDoChaveiro; novo: boolean; /** quantos deste agora, e as moedinhas que o repetido virou */ vezes: number; moedinhas: number }
/** mostra o cartão; resolve no toque (ou no E), depois que deu tempo de ler */
export function cartaoDaSorte(d: DadosDoCartao): Promise<void> {
  const e = novo(`cartao-da-sorte ${d.raridade}`, `<b></b><span class="raridade">${NOME_DA_RARIDADE[d.raridade]}</span><span class="nota"></span><i>toque para continuar</i>`);
  e.setAttribute('role', 'status');
  e.querySelector('b')!.textContent = d.nome;
  const nota = e.querySelector<HTMLElement>('.nota')!;
  if (d.novo) nota.textContent = 'novo na coleção';
  else { nota.classList.add('repetido'); nota.innerHTML = `<img alt="" src="${retratoDaMoedinha()}">`; nota.append(`+${d.moedinhas} ${d.moedinhas === 1 ? 'moedinha' : 'moedinhas'} (repetido, já são ${d.vezes})`); }
  return new Promise((pronto) => {
    const desde = performance.now(), fim = (ev: Event): void => {
      if (ev instanceof KeyboardEvent && !['KeyE', 'Space', 'Enter', 'Escape'].includes(ev.code)) return;
      ev.preventDefault(); ev.stopPropagation();
      if (performance.now() - desde < 450 || (ev instanceof KeyboardEvent && ev.repeat)) return;
      removeEventListener('keydown', fim, true); removeEventListener('pointerdown', fim, true); e.remove(); pronto();
    };
    addEventListener('keydown', fim, true); addEventListener('pointerdown', fim, true);
  });
}

let bolsa: HTMLElement | null = null, guardaSozinha = 0;
/** a bolsa por uns segundos (quem mostrar de novo, ou guardar, toma conta dela) */
export function mostrarBolsaUmPouco(d: { fichas: number; moedinhas: number }, segundos = 6): void {
  mostrarBolsa(d); bolsa!.classList.add('de-passagem'); guardaSozinha = window.setTimeout(() => mostrarBolsa(null), segundos * 1000);
}
/** a BOLSA no alto da tela: as fichas e as moedinhas; `null` guarda */
export function mostrarBolsa(d: { fichas: number; moedinhas: number } | null): void {
  clearTimeout(guardaSozinha); if (!d) { bolsa?.remove(); bolsa = null; return; }
  bolsa ??= novo('bolsa-da-sorte', `<span title="fichas"><img alt="fichas" src="${retratoDaFicha()}"><b></b></span><span title="moedinhas"><img alt="moedinhas" src="${retratoDaMoedinha()}"><b></b></span>`);
  bolsa.classList.remove('de-passagem');
  [d.fichas, d.moedinhas].forEach((n, i) => { const b = bolsa!.querySelectorAll('b')[i], s = String(n); if (b.textContent !== s) { const mudou = b.textContent !== ''; b.textContent = s; if (mudou) { const q = b.parentElement!; q.classList.remove('mudou'); void q.offsetWidth; q.classList.add('mudou'); } } });
}

/** quem segura o E, o espaço ou o dedo na tela APRESSA a animação; `dica` avisa que dá */
export class Pressa {
  private segura = false;
  private readonly dica: HTMLElement | null;
  private readonly ouve = (ev: Event): void => {
    if (ev instanceof KeyboardEvent && !['KeyE', 'Space', 'Enter'].includes(ev.code)) return;
    this.segura = ev.type === 'keydown' || ev.type === 'pointerdown';
  };
  constructor(dica: boolean) {
    this.dica = dica ? novo('dica-da-pressa', 'segure para apressar') : null;
    for (const n of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointercancel'] as const) addEventListener(n, this.ouve);
  }
  get vezes(): number { return this.segura ? 3.4 : 1; }
  soltar(): void { this.dica?.remove(); for (const n of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointercancel'] as const) removeEventListener(n, this.ouve); }
}
