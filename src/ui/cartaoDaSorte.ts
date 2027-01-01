import './cartaoDaSorte.css';
import { fichaDeMadeira, moedinhaDoRio } from '../world/chales/bolotas';
import { NOME_DA_RARIDADE, type RaridadeDoChaveiro } from '../world/chaveirosData';
import { koisinha } from '../world/avesso/koisinha';
import { retratoDe } from '../world/retrato';

/**
 * AS TELINHAS DA RODA D'ÁGUA: o CARTÃO de quem saiu da bolota (o chaveiro mesmo está no mundo, girando na frente da
 * câmera; aqui é só a etiqueta dele), a BOLSA com as fichas e as moedinhas, e a PRESSA de quem já viu a animação.
 */
export const retratoDaFicha = (): string => retratoDe('ficha-de-madeira', () => fichaDeMadeira(1), -0.35);
export const retratoDaMoedinha = (): string => retratoDe('moedinha-do-rio', () => moedinhaDoRio(1), -0.35);

export const retratoDaKoisinha = (): string => retratoDe('koisinha', () => koisinha(1), -0.35);

const novo = (classe: string, html: string): HTMLElement => { const e = document.createElement('div'); e.className = classe; e.innerHTML = html; document.body.appendChild(e); return e; };

export interface DadosDoCartao { nome: string; raridade: RaridadeDoChaveiro; novo: boolean; /** quantos deste agora, e as moedinhas que o repetido virou */ vezes: number; moedinhas: number; /** (do lado de lá) o nome do grau, e o que dizer do repetido no lugar das moedinhas */ grau?: string; repetido?: string }
/** mostra o cartão; resolve no toque (ou no E), depois que deu tempo de ler */
export function cartaoDaSorte(d: DadosDoCartao): Promise<void> {
  const e = novo(`cartao-da-sorte ${d.raridade}${d.grau ? ' de-la' : ''}`, `<b></b><span class="raridade">${d.grau ?? NOME_DA_RARIDADE[d.raridade]}</span><span class="nota"></span><i>toque para continuar</i>`);
  e.setAttribute('role', 'status');
  e.querySelector('b')!.textContent = d.nome;
  const nota = e.querySelector<HTMLElement>('.nota')!;
  if (d.novo) nota.textContent = 'novo na coleção';
  else if (d.repetido) { nota.classList.add('repetido'); nota.innerHTML = `<img alt="" src="${retratoDaKoisinha()}">`; nota.append(d.repetido); }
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

/** a bolsa do lado de lá: só as koisinhas (uma não compra a outra) */
let deLa: HTMLElement | null = null, guardaDeLa = 0;
export function mostrarKoisinhas(n: number | null, segundos = 0): void {
  clearTimeout(guardaDeLa); if (n === null) { deLa?.remove(); deLa = null; return; } deLa ??= novo('bolsa-da-sorte de-la', `<span title="koisinhas"><img alt="koisinhas" src="${retratoDaKoisinha()}"><b></b></span>`); deLa.classList.toggle('de-passagem', segundos > 0);
  const b = deLa.querySelector('b')!, s = String(n); if (b.textContent !== s) { const mudou = b.textContent !== ''; b.textContent = s; if (mudou) { const q = b.parentElement!; q.classList.remove('mudou'); void q.offsetWidth; q.classList.add('mudou'); } } if (segundos) guardaDeLa = window.setTimeout(() => mostrarKoisinhas(null), segundos * 1000);
}

/** um clarão creme que some sozinho: esconde o pulo da animação */
export function clarao(): void { const e = novo('clarao-da-sorte', ''); e.addEventListener('animationend', () => e.remove()); window.setTimeout(() => e.remove(), 900); }

/**
 * A mão de quem assiste: segurar o E, o espaço ou o dedo na tela APRESSA a animação (`dica` avisa que dá), e o botão PULAR
 * (ou o P) vai direto para o prêmio.
 */
export class Pressa {
  private segura = false;
  /** o pulo em andamento: o que ainda corre termina de uma vez, e sem som */
  pulando = false;
  aoPular: (() => void) | null = null;
  private readonly dica: HTMLElement | null;
  private readonly botao: HTMLElement;
  private readonly ouve = (ev: Event): void => {
    if (ev instanceof KeyboardEvent && ev.code === 'KeyP' && ev.type === 'keydown' && !ev.repeat) { this.pular(); return; }
    if (ev instanceof KeyboardEvent && !['KeyE', 'Space', 'Enter'].includes(ev.code)) return;
    this.segura = ev.type === 'keydown' || ev.type === 'pointerdown';
  };
  /** `noAlto`: o botão vai para baixo do menu, longe da caixa da fala */
  constructor(dica: boolean, noAlto = false) {
    this.dica = dica ? novo('dica-da-pressa', 'segure para apressar') : null;
    this.botao = novo('pular-a-bolota', '<button type="button" aria-label="Pular a animação">Pular<kbd>P</kbd><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5v13a1 1 0 0 0 1.55.83L14 13.6v4.9a1 1 0 0 0 2 0v-13a1 1 0 0 0-2 0v4.9L5.55 4.67A1 1 0 0 0 4 5.5Z"/></svg></button>');
    this.botao.classList.toggle('no-alto', noAlto);
    // (o dedo no botão não conta como o dedo que apressa)
    for (const n of ['pointerdown', 'pointerup'] as const) this.botao.addEventListener(n, (ev) => ev.stopPropagation());
    this.botao.addEventListener('click', (ev) => { ev.stopPropagation(); this.pular(); });
    for (const n of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointercancel'] as const) addEventListener(n, this.ouve);
  }
  private pular(): void { if (!this.aoPular || !this.botao.isConnected) return; const f = this.aoPular; this.aoPular = null; this.pulando = true; this.semBotao(); this.dica?.remove(); f(); }
  /** a bolota abriu: não há mais o que pular */
  semBotao(): void { this.botao.remove(); }
  get vezes(): number { return this.pulando ? 400 : this.segura ? 3.4 : 1; }
  soltar(): void { this.dica?.remove(); this.botao.remove(); for (const n of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointercancel'] as const) removeEventListener(n, this.ouve); }
}
