import './menuDoOfuro.css';
import { HOSPEDES, NOMES } from '../minigames/ofuro';
import { retratoDaFicha } from './cartaoDaSorte';
import { retratoDoHospede } from './placarDoOfuro';

/**
 * O MENU DO OFURÔ LOTADO (pedido do Renan, 2026-12-29: "não ficou muito claro quais missões que tínhamos para fazer… ao clicar lá,
 * um menu"). O mesmo de antes de entrar e do meio do jogo: a missão do dia numa plaquinha de madeira, o que dá ficha, o recorde e quem
 * já entrou na tina. O pano do alto é um noren, a cortina da porta das casas de banho.
 */
export interface EstadoDoMenu {
  jogando: boolean;
  /** os pontos da tina aberta ou deixada no meio; `null` é tina vazia */
  pontos: number | null;
  recorde: number; temRecorde: boolean; conhece: number;
  missao: { texto: string; quem?: number; meta: number; tem: number; feita: boolean; premio: number };
  /** as fichas que ESTA tina já deu, por motivo */
  ganhou: { cabeca: number; estreias: number; recorde: number; ursos: number };
}
export type EscolhaDoMenu = 'jogar' | 'nova' | 'sair';

const el = (tag: string, classe = '', texto = ''): HTMLElement => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; return e; };
const foto = (src: string, classe = '', alt = ''): HTMLImageElement => { const g = new Image(); g.src = src; g.alt = alt; g.className = classe; g.draggable = false; return g; };
const conta = (n: number): string => n.toLocaleString('pt-BR');

/** "3 de 8": o mesmo texto no menu e no botão do jogo */
export const quantoDaMissao = (m: { tem: number; meta: number; feita: boolean }): string => (m.feita ? 'feita' : `${conta(m.tem)} de ${conta(m.meta)}`);

function plaquinha(m: EstadoDoMenu['missao']): HTMLElement {
  const fora = el('section', `plaquinha${m.feita ? ' feita' : ''}`), e = el('div', 'madeira'); fora.append(el('i', 'cordao'), e);
  e.append(el('h3', '', 'Missão do dia')); const meio = el('div', 'oque'); if (m.quem !== undefined) meio.append(foto(retratoDoHospede(m.quem))); meio.append(el('p', '', m.texto)); e.append(meio);
  const barra = el('div', 'barra'), cheio = el('i'); cheio.style.width = `${(m.tem / m.meta) * 100}%`; barra.append(cheio); const pe = el('div', 'pe'), premio = el('span', 'premio'); for (let i = 0; i < m.premio; i++) premio.append(foto(retratoDaFicha())); premio.append(el('span', '', `${m.premio} fichas`)); pe.append(el('b', '', m.feita ? 'Amanhã tem outra' : quantoDaMissao(m)), premio); e.append(barra, pe);
  if (m.feita) e.append(el('span', 'carimbo', 'FEITA')); return fora;
}

function oQueDaFicha(d: EstadoDoMenu): HTMLElement {
  const s = el('section', 'da-ficha'), ul = el('ul'); s.append(el('h3', '', 'O que dá ficha'), ul);
  const linha = (img: HTMLElement, texto: string, vale: string, ja: number): void => { const li = el('li', ja ? 'ja' : ''), v = el('span', 'vale'); v.append(foto(retratoDaFicha()), el('b', '', ja ? `+${ja}` : vale)); if (ja) v.title = 'Já ganharam nesta tina'; li.append(img, el('p', '', texto), v); ul.append(li); };
  const chapeu = el('span', 'com-ficha'); chapeu.append(foto(retratoDoHospede(1)), foto(retratoDaFicha(), 'na-cabeca'));
  linha(chapeu, 'Abraçar quem vier com uma ficha na cabeça', '1', d.ganhou.cabeca); linha(foto(retratoDoHospede(6)), 'Cada grandão que entrar na tina, do Gatito em diante', '1', d.ganhou.estreias);
  linha(el('span', 'trofeu', '★'), d.temRecorde ? `Passar do recorde: ${conta(d.recorde)}` : 'Bater o próprio recorde, da segunda vez em diante', '1', d.ganhou.recorde);
  linha(d.conhece >= 10 ? foto(retratoDoHospede(10)) : el('span', 'trofeu quem', '?'), d.conhece >= 10 ? 'Dois Seu Aquinos se abraçarem' : 'Os dois maiores de todos se abraçarem', '2', d.ganhou.ursos); return s;
}

function quemJaEntrou(conhece: number): HTMLElement {
  const s = el('section', 'quem-entrou'), fila = el('div', 'fila'); s.append(el('h3', '', `Quem já entrou: ${conhece + 1} de ${HOSPEDES.length}`), fila);
  HOSPEDES.forEach((q, i) => fila.append(i <= conhece ? foto(retratoDoHospede(i), '', NOMES[q]) : el('span', '', '?'))); return s;
}

let aberto: HTMLElement | null = null;
export const menuDoOfuroAberto = (): boolean => !!aberto;

export function abrirMenuDoOfuro(d: EstadoDoMenu): Promise<EscolhaDoMenu> {
  const fundo = el('div', 'menu-do-ofuro'), c = el('div', 'casa'), noren = el('header', 'noren'), dentro = el('div', 'dentro'), um = el('div', 'coluna'), dois = el('div', 'coluna'), botoes = el('div', 'botoes'); fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-label', 'Ofurô Lotado'); aberto = fundo;
  noren.append(el('h2', '', 'Ofurô Lotado')); const X = el('button', 'fecha', '✕') as HTMLButtonElement; X.type = 'button'; X.setAttribute('aria-label', d.jogando ? 'Voltar pra tina' : 'Fechar');
  um.append(el('p', 'como', 'Solte um por vez. Dois iguais se abraçam e viram outro maior. Não deixe transbordar!'), plaquinha(d.missao)); dois.append(oQueDaFicha(d), quemJaEntrou(d.conhece)); dentro.append(um, dois);
  const botao = (texto: string, classe: string, quer: EscolhaDoMenu, sub = ''): HTMLButtonElement => { const b = el('button', classe, texto) as HTMLButtonElement; b.type = 'button'; if (sub) b.append(el('small', '', sub)); b.onclick = () => sair(quer); botoes.append(b); return b; };
  const principal = d.jogando ? botao('Voltar pra tina', 'principal', 'jogar') : d.pontos === null ? botao('Encher a tina', 'principal', 'jogar') : botao('Continuar a tina', 'principal', 'jogar', `${conta(d.pontos)} pontos`);
  if (!d.jogando && d.pontos !== null) botao('Começar outra', 'outra', 'nova'); if (d.jogando) botao('Sair do ofurô', 'outra', 'sair', 'a tina fica guardada'); um.append(botoes);
  c.append(noren, X, dentro); fundo.append(c); document.body.append(fundo); document.body.classList.add('com-menu-do-ofuro');
  // quem fecha sem escolher: no meio do jogo volta para a tina, na beira fica na beira
  const semEscolher: EscolhaDoMenu = d.jogando ? 'jogar' : 'sair', nasceu = performance.now(); let sair: (q: EscolhaDoMenu) => void = () => {};
  return new Promise((pronto) => {
    // (o mesmo toque que abriu não pode escolher)
    sair = (q) => { if (performance.now() - nasceu < 320) return; removeEventListener('keydown', tecla, true); document.body.classList.remove('com-menu-do-ofuro'); fundo.remove(); aberto = null; pronto(q); };
    const tecla = (e: KeyboardEvent): void => {
      e.stopPropagation(); const bs = [...botoes.querySelectorAll('button')], i = bs.indexOf(document.activeElement as HTMLButtonElement);
      if (e.code === 'Escape') { e.preventDefault(); sair(semEscolher); } else if (['Space', 'Enter', 'KeyE', 'NumpadEnter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) { if (document.activeElement === X) X.click(); else (bs[i] ?? principal).click(); } }
      else if (['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD'].includes(e.code)) { e.preventDefault(); bs[(i + 1) % bs.length].focus(); } else if (['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(e.code)) { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
    };
    addEventListener('keydown', tecla, { capture: true }); X.onclick = () => sair(semEscolher); fundo.onclick = (e) => { if (e.target === fundo) sair(semEscolher); }; principal.focus({ preventScroll: true });
  });
}
