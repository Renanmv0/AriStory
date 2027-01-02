import './caderneta.css';
import type { SomNome } from '../audio/efeitos';
import { figurinhaDoJogo, type FiguraDoJogo } from '../world/chales/figurinhasDosJogos';
import { TINTA_FALHADA, carimbo, type NomeDoCarimbo } from './carimbos';
import { retratoDaFicha, retratoDaKoisinha } from './cartaoDaSorte';

/**
 * A CADERNETA DE CARIMBOS: o menu do que fazer de uma região (pedido do Renan, 2026-12-29; o conteúdo vem de `eventos/oQueFazer/`). É a
 * cadernetinha que se dá em estação e hospedaria para juntar carimbo: na página de HOJE, cada coisa do dia tem um lugar redondo, e quem
 * faz ganha o carimbo com a data; na outra, a figurinha e o resumo de cada minigame. No celular em pé, uma página de cada vez.
 *
 * Sem cobrança: nada de contagem regressiva nem do que se perdeu. O que ainda não descobriram aparece como "???", com a pista do lugar.
 */
export interface TarefaNaCaderneta { carimbo: NomeDoCarimbo; titulo: string; texto: string; nota?: string; onde: string | null; /** a interação que a câmera mostra */ ponto: string | null; feita: boolean; fichas: number; sabe: boolean }
export interface MinigameNaCaderneta { figura: FiguraDoJogo; nome: string; como: string; da: string | null; marca: string | null; onde: string; ponto: string; sabe: boolean }
export interface ConteudoDaCaderneta { nome: string; /** aaaa-mm-dd */ dia: string; tarefas: readonly TarefaNaCaderneta[]; /** os carimbos que batem agora */ novos: readonly boolean[]; minigames: readonly MinigameNaCaderneta[]; /** uma linha de "???" no pé da página (a Villa Koisa) */ segredo?: string; fichas: number; /** a do avesso (`docs/O-AVESSO.md`) fala ao contrário e conta koisinhas */ deLa?: { titulo: string; jogos: string; cheia: string; faltam(n: number, total: number): string }; mostra: boolean }

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const el = (tag: string, classe = '', texto = ''): HTMLElement => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; return e; };
let deLa = false;
const ficha = (): HTMLImageElement => { const g = new Image(); g.src = deLa ? retratoDaKoisinha() : retratoDaFicha(); g.alt = ''; g.draggable = false; return g; };
/** o que ainda não descobriram diz só onde procurar */
const pista = (onde: string | null): string => (onde ? `Pista: ${onde[0].toLowerCase()}${onde.slice(1)}.` : '');

export class Caderneta {
  som: ((nome: SomNome) => void) | null = null;
  /** ver com a câmera onde fica: a caderneta já fechou */
  aoMostrar: ((ponto: string, nome: string) => void) | null = null;
  private aoMudar: (() => void) | null = null;
  private vez = 0;

  constructor(private readonly raiz: HTMLElement) {
    raiz.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-acao]'); if (e.target === raiz || b?.dataset.acao === 'fechar') { this.fechar(); return; } if (!b) return;
      if (b.dataset.acao === 'pagina') { this.virar(b.dataset.pagina as 'hoje' | 'jogos'); this.som?.('folhear'); }
      if (b.dataset.acao === 'mostrar') { this.fechar(); this.aoMostrar?.(b.dataset.ponto!, b.dataset.nome!); }
    });
  }
  get aberta(): boolean { return this.raiz.classList.contains('show'); }

  abrir(c: ConteudoDaCaderneta, aoMudar: () => void): void {
    deLa = !!c.deLa; this.raiz.classList.toggle('do-avesso', deLa); const dizer = c.deLa?.titulo ?? 'O que fazer em'; this.aoMudar = aoMudar; this.vez++; const [, mes, dia] = c.dia.split('-'), feitas = c.tarefas.filter((t) => t.feita).length, capa = el('div', 'capa-da-caderneta'); capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-label', `${dizer} ${c.nome}`);
    capa.innerHTML = `${TINTA_FALHADA}<header><h2><span>${dizer}</span><b></b></h2><button class="close fechar-x" title="Fechar (Esc)" data-acao="fechar" aria-label="fechar"><span>Fechar</span>✕</button></header><nav><button data-acao="pagina" data-pagina="hoje">Hoje</button><button data-acao="pagina" data-pagina="jogos">${c.deLa?.jogos ?? 'Minigames'}</button></nav><div class="paginas-da-caderneta"><section class="pagina hoje"></section><section class="pagina jogos"></section></div>`;
    capa.querySelector('h2 b')!.textContent = c.nome; const H = capa.querySelector('.hoje')!, J = capa.querySelector('.jogos')!;
    const alto = el('div', 'alto'), bolsa = el('span', 'bolsa'); bolsa.append(ficha(), el('b', '', String(c.fichas))); bolsa.title = deLa ? 'Koisinhas na bolsa' : 'Fichas na bolsa'; const t = el('h3', '', 'Hoje'); t.append(el('small', '', `${Number(dia)} de ${MESES[Number(mes) - 1]}`)); alto.append(t, bolsa); H.append(alto);
    const lista = el('ul'); let novos = 0; c.tarefas.forEach((q, i) => lista.append(this.tarefa(q, `${dia}/${mes}`, c.novos[i] ? novos++ : -1, c.mostra))); H.append(lista);
    H.append(el('p', 'rodape', feitas === c.tarefas.length ? c.deLa?.cheia ?? 'Caderneta cheia! Amanhã tem página nova.' : c.deLa?.faltam(feitas, c.tarefas.length) ?? `${feitas} de ${c.tarefas.length} carimbos. Sem pressa nenhuma.`));
    const a2 = el('div', 'alto'); a2.append(el('h3', '', c.deLa?.jogos ?? 'Minigames')); J.append(a2); const l2 = el('ul'), espera: Array<() => void> = []; for (const m of c.minigames) l2.append(this.minigame(m, c.mostra, espera)); J.append(l2); if (c.segredo) { const q = el('p', 'linha-do-segredo'); q.append(el('b', '', '???'), el('span', '', c.segredo)); J.append(q); }
    this.raiz.replaceChildren(capa); this.virar('hoje'); this.raiz.classList.add('show'); this.som?.('folhear'); addEventListener('keydown', this.tecla, { capture: true }); aoMudar();
    // as figurinhas são fotografadas uma por quadro, com a caderneta já na tela
    const vez = this.vez, cola = (): void => { if (vez !== this.vez) return; espera.shift()?.(); if (espera.length) requestAnimationFrame(cola); }; requestAnimationFrame(() => requestAnimationFrame(cola));
    for (let i = 0; i < novos; i++) window.setTimeout(() => { if (vez === this.vez) this.som?.('carimbo'); }, 430 + i * 380);
  }
  fechar(): void { if (!this.aberta) return; this.vez++; removeEventListener('keydown', this.tecla, true); this.raiz.classList.remove('show'); this.raiz.replaceChildren(); this.som?.('clique'); this.aoMudar?.(); }

  private virar(p: 'hoje' | 'jogos'): void { this.raiz.dataset.pagina = p; this.raiz.querySelectorAll<HTMLElement>('nav button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pagina === p))); }
  private lugar(onde: string | null, ponto: string | null, nome: string, mostra: boolean): HTMLElement | null {
    if (!onde) return null; const p = el('div', 'onde'); p.append(el('span', '', onde)); if (mostra && ponto) { const b = el('button', '', 'Mostrar') as HTMLButtonElement; b.type = 'button'; b.dataset.acao = 'mostrar'; b.dataset.ponto = ponto; b.dataset.nome = nome; b.setAttribute('aria-label', `Mostrar onde fica: ${nome}`); p.append(b); } return p;
  }
  private tarefa(q: TarefaNaCaderneta, data: string, bate: number, mostra: boolean): HTMLElement {
    const li = el('li', q.feita ? 'feita' : q.sabe ? '' : 'segredo'), c = el('div', 'carimbo'), corpo = el('div', 'corpo'), premio = el('span', 'premio'); c.innerHTML = q.sabe ? carimbo(q.carimbo, data) : '<b>?</b>'; if (bate >= 0) { c.classList.add('bate'); c.style.animationDelay = `${0.3 + bate * 0.38}s`; }
    corpo.append(el('h4', '', q.sabe ? q.titulo : '???'), el('p', '', q.sabe ? q.texto : pista(q.onde))); if (q.nota) corpo.append(el('p', 'nota', q.nota));
    if (!q.feita && q.sabe) { const l = this.lugar(q.onde, q.ponto, q.titulo, mostra); if (l) corpo.append(l); }
    premio.append(ficha(), el('b', '', q.feita ? `+${q.fichas}` : String(q.fichas))); premio.title = q.feita ? 'Já está na bolsa' : 'O prêmio'; corpo.append(premio); li.append(c, corpo); return li;
  }
  private minigame(m: MinigameNaCaderneta, mostra: boolean, espera: Array<() => void>): HTMLElement {
    const li = el('li', m.sabe ? '' : 'segredo'), f = el('div', 'figurinha'), corpo = el('div', 'corpo'); espera.push(() => { const molde = figurinhaDoJogo(m.figura, !m.sabe), c = document.createElement('canvas'); c.width = molde.width; c.height = molde.height; c.getContext('2d')!.drawImage(molde, 0, 0); f.replaceChildren(c); });
    corpo.append(el('h4', '', m.sabe ? m.nome : '???'), el('p', '', m.sabe ? m.como : pista(m.onde)));
    if (m.sabe) { const d = el('div', 'dados'); if (m.marca) d.append(el('b', '', m.marca)); if (m.da) { const g = el('span', 'da'); g.append(ficha(), el('span', '', m.da)); d.append(g); } corpo.append(d); }
    const l = m.sabe && this.lugar(m.onde, m.ponto, m.nome, mostra); if (l) corpo.append(l); li.append(f, corpo); return li;
  }
  /** as setas andam pelos botões (e, no celular, viram a página), o E e o Enter apertam; o Esc e o O são do jogo */
  private readonly tecla = (e: KeyboardEvent): void => {
    if (e.code === 'Escape' || e.code === 'KeyO') return; const bs = [...this.raiz.querySelectorAll<HTMLButtonElement>('button')].filter((b) => b.offsetParent), i = bs.indexOf(document.activeElement as HTMLButtonElement), passo = ['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD'].includes(e.code) ? 1 : ['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(e.code) ? -1 : 0;
    if (passo) { e.preventDefault(); e.stopPropagation(); const b = bs[i < 0 ? (passo > 0 ? 0 : bs.length - 1) : (i + passo + bs.length) % bs.length]; b?.focus(); b?.scrollIntoView({ block: 'nearest' }); } else if (['Enter', 'NumpadEnter', 'Space', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat && i >= 0) bs[i].click(); }
  };
}
