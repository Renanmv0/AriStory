import './placarDaCachoeira.css';
import './placarDoOfuro.css';
import { HOSPEDES, NOMES } from '../minigames/ofuro';
import { PINTADA } from '../world/chales/kit';
import { bichinhoSolto } from '../world/chales/ofuro/bichinhos';
import { retratoDe } from '../world/retrato';
import { retratoDaFicha } from './cartaoDaSorte';

/**
 * O PLACAR DO OFURÔ LOTADO: os pontos no meio do alto, quem vem depois de um lado e as fichas do outro; a RODA DA FAMÍLIA (quem
 * vira quem, com "?" em quem a dupla ainda não viu), o botão da rabada do Seu Toco, e o resultado.
 */
const el = (tag: string, classe: string, texto = ''): HTMLElement => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; return e; };
const foto = (src: string, classe = ''): HTMLImageElement => { const g = new Image(); g.alt = ''; g.src = src; g.className = classe; g.draggable = false; return g; };
export const retratoDoHospede = (n: number): string => retratoDe(`ofuro-${HOSPEDES[n]}`, () => bichinhoSolto(n, PINTADA(), 'normal', 0.15), 0.12);

export interface ResultadoDoOfuro { pontos: number; recorde: number; bateu: boolean; maior: number; estreou: boolean; fichas: ReadonlyArray<{ quantas: number; porque: string }>; naBolsa: number; missao: { texto: string; feita: boolean; agora: boolean; quanto: string }; quase: string }

export class PlacarDoOfuro {
  private readonly e = el('div', 'placar-do-ofuro');
  private readonly pontos = el('b', 'pontos', '0');
  private readonly sub = el('span', 'recorde');
  private readonly vem = foto('', 'vem');
  private readonly doProximo = el('span', 'proximo');
  private readonly fichas = el('span', 'fichas');
  private readonly conta = el('b', '', '0');
  private readonly familia = el('div', 'familia-do-ofuro');
  private readonly rostos: HTMLElement[] = [];
  private readonly rabo = el('button', 'rabada-do-ofuro') as HTMLButtonElement;
  /** o botão do menu, com a missão do dia andando nele */
  private readonly placa = el('button', 'placa-do-ofuro') as HTMLButtonElement;
  private readonly quanto = el('b', '');
  private readonly dica = el('div', 'dica-da-cachoeira dica-do-ofuro some');
  private readonly missao = el('div', 'missao-da-cachoeira missao-do-ofuro some');
  private readonly painel = el('div', 'fim-da-cachoeira fim-do-ofuro');
  private antes = { p: -1, f: -1, n: -1, temFicha: false, r: -1, maior: -2, naVez: -1 };
  private mostrados = 0;

  constructor(aoBater: () => void, aoAbrirOMenu: () => void, toque: boolean) {
    const meio = el('div', 'meio'); meio.append(this.pontos, this.sub); this.doProximo.append(el('small', '', 'Depois'), this.vem); this.fichas.append(foto(retratoDaFicha()), this.conta); this.e.append(this.doProximo, meio, this.fichas);
    HOSPEDES.forEach((_, i) => { const r = el('span', 'rosto desconhecido'); r.style.setProperty('--i', String(i)); this.rostos.push(r); this.familia.append(r); });
    this.rabo.type = 'button'; const cargas = el('span', 'cargas'); cargas.append(el('i', ''), el('i', '')); this.rabo.append(el('b', '', 'Rabada!'), cargas); if (!toque) this.rabo.append(el('kbd', '', 'F')); this.rabo.onclick = (e) => { e.stopPropagation(); this.rabo.blur(); aoBater(); };
    this.placa.type = 'button'; const quem = el('span', 'missao-dela'); quem.append(el('small', '', 'Missão'), this.quanto); this.placa.append(el('span', 'nome', 'Menu'), quem); this.placa.onclick = (e) => { e.stopPropagation(); this.placa.blur(); aoAbrirOMenu(); };
    document.body.append(this.e, this.familia, this.rabo, this.placa, this.dica, this.missao);
  }
  naPlaca(quanto: string, feita: boolean): void { if (this.quanto.textContent === quanto) return; const antes = this.quanto.textContent; this.quanto.textContent = quanto; this.placa.classList.toggle('feita', feita); this.placa.setAttribute('aria-label', `Menu. Missão do dia: ${quanto}`); if (antes) this.bate(this.placa); }
  alvo(texto: string): void { if (this.sub.textContent !== texto) this.sub.textContent = texto; }
  /** `conhece` é o maior que a dupla já viu, contando esta partida */
  mostrar(dt: number, d: { pontos: number; fichas: number; proximo: number; temFicha: boolean; rabadas: number; conhece: number; naVez: number }): void {
    const a = this.antes; this.mostrados += (d.pontos - this.mostrados) * (1 - Math.exp(-dt * 12)); if (d.pontos - this.mostrados < 0.6) this.mostrados = d.pontos; const p = Math.round(this.mostrados); if (a.p !== p) { this.pontos.textContent = p.toLocaleString('pt-BR'); a.p = p; }
    if (a.f !== d.fichas) { this.conta.textContent = String(d.fichas); this.fichas.classList.toggle('nenhuma', !d.fichas); if (d.fichas) this.bate(this.fichas); a.f = d.fichas; }
    if (a.n !== d.proximo || a.temFicha !== d.temFicha) { this.vem.src = retratoDoHospede(d.proximo); this.vem.alt = NOMES[HOSPEDES[d.proximo]]; this.doProximo.classList.toggle('com-ficha', d.temFicha); this.bate(this.vem); a.n = d.proximo; a.temFicha = d.temFicha; }
    if (a.r !== d.rabadas) { this.rabo.classList.toggle('sem', !d.rabadas); this.rabo.querySelectorAll('i').forEach((i, k) => i.classList.toggle('tem', k < d.rabadas)); this.rabo.setAttribute('aria-label', `Rabada do Seu Toco: ${d.rabadas}`); if (d.rabadas > a.r && a.r >= 0) this.bate(this.rabo); a.r = d.rabadas; }
    if (a.maior !== d.conhece) { this.rostos.forEach((r, i) => { const sabe = i <= d.conhece; if (sabe && !r.firstElementChild) { r.replaceChildren(foto(retratoDoHospede(i))); r.classList.remove('desconhecido'); r.title = NOMES[HOSPEDES[i]]; if (a.maior > -2) this.bate(r); } else if (!sabe) r.textContent = '?'; }); a.maior = d.conhece; }
    if (a.naVez !== d.naVez) { this.rostos.forEach((r, i) => { r.classList.toggle('na-vez', i === d.naVez); r.classList.toggle('vira', i === d.naVez + 1); }); a.naVez = d.naVez; }
  }
  zerar(): void { this.mostrados = 0; this.antes.p = -1; }
  bateNosPontos(): void { this.bate(this.pontos); }
  private bate(e: Element): void { e.classList.remove('bate'); void (e as HTMLElement).offsetWidth; e.classList.add('bate'); }
  dizer(texto: string | null): void { this.dica.classList.toggle('some', !texto); if (texto) this.dica.textContent = texto; }
  aMissao(texto: string | null, feita = false): void { this.missao.classList.toggle('some', !texto); if (texto) { this.missao.replaceChildren(el('small', '', feita ? 'Missão do dia, feita' : 'Missão do dia'), el('span', '', texto)); this.missao.classList.toggle('feita', feita); } }

  /** o resultado: `true` é de novo */
  fim(r: ResultadoDoOfuro): Promise<boolean> {
    const c = el('div', 'cartao'), alto = el('div', 'ate-quem'), n = el('div', 'numero'); n.append(el('b', '', r.pontos.toLocaleString('pt-BR')), el('small', '', 'pontos')); alto.append(foto(retratoDoHospede(r.maior)), el('span', '', r.estreou ? `${NOMES[HOSPEDES[r.maior]]} entrou pela primeira vez!` : `Chegou até: ${NOMES[HOSPEDES[r.maior]]}`)); c.append(alto, n, el('p', r.bateu ? 'recorde novo' : 'recorde', r.bateu ? 'Recorde novo!' : r.quase || `O recorde é ${r.recorde.toLocaleString('pt-BR')}`));
    const f = el('ul', 'ganhos'); let i = 0; for (const x of r.fichas) { const li = el('li', ''); li.append(foto(retratoDaFicha()), el('span', '', x.porque)); if (x.quantas > 1) li.append(el('b', 'vezes', `×${x.quantas}`)); li.style.animationDelay = `${0.25 + i++ * 0.14}s`; f.append(li); } c.append(f, el('p', 'na-bolsa', `Na bolsa: ${r.naBolsa} ${r.naBolsa === 1 ? 'ficha' : 'fichas'}`));
    const m = el('p', `missao${r.missao.feita ? ' feita' : ''}`); m.append(el('small', '', r.missao.agora ? 'Missão do dia, feita agora' : r.missao.feita ? 'Missão do dia, feita' : 'Missão do dia'), el('span', '', r.missao.texto), el('i', '', r.missao.quanto)); c.append(m);
    const b = el('div', 'botoes'), sim = el('button', 'de-novo', 'De novo!') as HTMLButtonElement, nao = el('button', 'chega', 'Chega por hoje') as HTMLButtonElement; b.append(sim, nao); c.append(b); this.painel.replaceChildren(c); document.body.append(this.painel); this.dizer(null); this.aMissao(null); document.body.classList.add('fim-do-banho');
    return new Promise((pronto) => {
      const nasceu = performance.now(), sai = (v: boolean): void => { if (performance.now() - nasceu < 450) return; removeEventListener('keydown', tecla, true); document.body.classList.remove('fim-do-banho'); this.painel.remove(); pronto(v); };
      const tecla = (e: KeyboardEvent): void => { if (e.repeat) return; if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); sai(document.activeElement !== nao); } else if (e.code === 'Escape') { e.stopPropagation(); sai(false); } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code)) { e.preventDefault(); (document.activeElement === sim ? nao : sim).focus(); } };
      addEventListener('keydown', tecla, { capture: true }); sim.onclick = () => sai(true); nao.onclick = () => sai(false); sim.focus({ preventScroll: true });
    });
  }
  fechar(): void { document.body.classList.remove('fim-do-banho'); for (const e of [this.e, this.familia, this.rabo, this.placa, this.dica, this.missao, this.painel]) e.remove(); }
}
