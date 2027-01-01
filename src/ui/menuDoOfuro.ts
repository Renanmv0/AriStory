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
/** o menu de uma tina, pronto para desenhar (o Lotado e o Vazio usam o mesmo móvel) */
export interface MenuDaTina {
  classe: string; titulo: string; como: string; jogando: boolean;
  moeda: string; missao: { texto: string; retrato?: string; meta: number; tem: number; feita: boolean; premio: string; quantas: number };
  daMoeda: { titulo: string; linhas: ReadonlyArray<{ img: HTMLElement; texto: string; vale: string; ja: number }> };
  pe: HTMLElement | null; botoes: ReadonlyArray<{ texto: string; quer: EscolhaDoMenu; sub?: string }>; voltar: string;
}

const el = (tag: string, classe = '', texto = ''): HTMLElement => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; return e; };
const foto = (src: string, classe = '', alt = ''): HTMLImageElement => { const g = new Image(); g.src = src; g.alt = alt; g.className = classe; g.draggable = false; return g; };
const conta = (n: number): string => n.toLocaleString('pt-BR');

/** "3 de 8": o mesmo texto no menu e no botão do jogo */
export const quantoDaMissao = (m: { tem: number; meta: number; feita: boolean }): string => (m.feita ? 'feita' : `${conta(m.tem)} de ${conta(m.meta)}`);

function plaquinha(m: MenuDaTina['missao'], moeda: string): HTMLElement {
  const fora = el('section', `plaquinha${m.feita ? ' feita' : ''}`), e = el('div', 'madeira'); fora.append(el('i', 'cordao'), e);
  e.append(el('h3', '', 'Missão do dia')); const meio = el('div', 'oque'); if (m.retrato) meio.append(foto(m.retrato)); meio.append(el('p', '', m.texto)); e.append(meio);
  const barra = el('div', 'barra'), cheio = el('i'); cheio.style.width = `${(m.tem / m.meta) * 100}%`; barra.append(cheio); const pe = el('div', 'pe'), premio = el('span', 'premio'); for (let i = 0; i < m.quantas; i++) premio.append(foto(moeda)); premio.append(el('span', '', m.premio)); pe.append(el('b', '', m.feita ? 'Amanhã tem outra' : quantoDaMissao(m)), premio); e.append(barra, pe);
  if (m.feita) e.append(el('span', 'carimbo', 'FEITA')); return fora;
}

function oQueDaMoeda({ daMoeda, moeda }: MenuDaTina): HTMLElement {
  const s = el('section', 'da-ficha'), ul = el('ul'); s.append(el('h3', '', daMoeda.titulo), ul);
  for (const { img, texto, vale, ja } of daMoeda.linhas) { const li = el('li', ja ? 'ja' : ''), v = el('span', 'vale'); v.append(foto(moeda), el('b', '', ja ? `+${ja}` : vale)); if (ja) v.title = 'Já ganharam nesta tina'; li.append(img, el('p', '', texto), v); ul.append(li); } return s;
}
/** um hóspede com a moeda na cabeça; e a estrelinha do recorde */
export const comMoedaNaCabeca = (retrato: string, moeda: string): HTMLElement => { const c = el('span', 'com-ficha'); c.append(foto(retrato), foto(moeda, 'na-cabeca')); return c; };
export const trofeu = (texto = '★', classe = 'trofeu'): HTMLElement => el('span', classe, texto);
export const retratinho = (src: string): HTMLElement => foto(src);

function quemJaEntrou(conhece: number): HTMLElement {
  const s = el('section', 'quem-entrou'), fila = el('div', 'fila'); s.append(el('h3', '', `Quem já entrou: ${conhece + 1} de ${HOSPEDES.length}`), fila);
  HOSPEDES.forEach((q, i) => fila.append(i <= conhece ? foto(retratoDoHospede(i), '', NOMES[q]) : el('span', '', '?'))); return s;
}

let aberto: HTMLElement | null = null;
export const menuDoOfuroAberto = (): boolean => !!aberto;

export function abrirMenuDoOfuro(d: EstadoDoMenu): Promise<EscolhaDoMenu> {
  const H = retratoDoHospede, m = d.missao, guardada = !d.jogando && d.pontos !== null;
  return abrirMenuDaTina({
    classe: '', titulo: 'Ofurô Lotado', como: 'Solte um por vez. Dois iguais se abraçam e viram outro maior. Não deixe transbordar!', jogando: d.jogando, moeda: retratoDaFicha(), voltar: 'Voltar pra tina',
    missao: { texto: m.texto, retrato: m.quem === undefined ? undefined : H(m.quem), meta: m.meta, tem: m.tem, feita: m.feita, premio: `${m.premio} fichas`, quantas: m.premio },
    daMoeda: { titulo: 'O que dá ficha', linhas: [
      { img: comMoedaNaCabeca(H(1), retratoDaFicha()), texto: 'Abraçar quem vier com uma ficha na cabeça', vale: '1', ja: d.ganhou.cabeca }, { img: foto(H(6)), texto: 'Cada grandão que entrar na tina, do Gatito em diante', vale: '1', ja: d.ganhou.estreias },
      { img: trofeu(), texto: d.temRecorde ? `Passar do recorde: ${conta(d.recorde)}` : 'Bater o próprio recorde, da segunda vez em diante', vale: '1', ja: d.ganhou.recorde },
      { img: d.conhece >= 10 ? foto(H(10)) : trofeu('?', 'trofeu quem'), texto: d.conhece >= 10 ? 'Dois Seu Aquinos se abraçarem' : 'Os dois maiores de todos se abraçarem', vale: '2', ja: d.ganhou.ursos } ] },
    pe: quemJaEntrou(d.conhece),
    botoes: [d.jogando ? { texto: 'Voltar pra tina', quer: 'jogar' } : guardada ? { texto: 'Continuar a tina', quer: 'jogar', sub: `${conta(d.pontos!)} pontos` } : { texto: 'Encher a tina', quer: 'jogar' }, ...(guardada ? [{ texto: 'Começar outra', quer: 'nova' as const }] : []), ...(d.jogando ? [{ texto: 'Sair do ofurô', quer: 'sair' as const, sub: 'a tina fica guardada' }] : [])],
  });
}

export function abrirMenuDaTina(d: MenuDaTina): Promise<EscolhaDoMenu> {
  const fundo = el('div', `menu-do-ofuro${d.classe ? ` ${d.classe}` : ''}`), c = el('div', 'casa'), noren = el('header', 'noren'), dentro = el('div', 'dentro'), um = el('div', 'coluna'), dois = el('div', 'coluna'), botoes = el('div', 'botoes'); fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-label', d.titulo); aberto = fundo;
  noren.append(el('h2', '', d.titulo)); const X = el('button', 'fecha', '✕') as HTMLButtonElement; X.type = 'button'; X.setAttribute('aria-label', d.jogando ? d.voltar : 'Fechar');
  um.append(el('p', 'como', d.como), plaquinha(d.missao, d.moeda)); dois.append(oQueDaMoeda(d)); if (d.pe) dois.append(d.pe); dentro.append(um, dois);
  const feitos = d.botoes.map(({ texto, quer, sub }, i) => { const b = el('button', i ? 'outra' : 'principal', texto) as HTMLButtonElement; b.type = 'button'; if (sub) b.append(el('small', '', sub)); b.onclick = () => sair(quer); botoes.append(b); return b; }), principal = feitos[0]; um.append(botoes);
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
