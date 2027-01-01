import './placarDaCachoeira.css';
import * as THREE from 'three';
import { ESCAMAS_DA_CARPA } from '../minigames/cachoeira';
import { geoBoia, geoEscama } from '../world/chales/cachoeiraAcima/pecas';
import { PINTADA } from '../world/chales/kit';
import { retratoDe } from '../world/retrato';
import { retratoDaFicha } from './cartaoDaSorte';

/**
 * O PLACAR DA CACHOEIRA ACIMA: os metros grandes no meio do alto; as escamas que chamam a carpa e a boia (que diz se a rede
 * está inteira) de um lado, as fichas do outro. E o resultado, que chega em cima da cena sem trocar de tela.
 */
const el = (tag: string, classe: string, texto = ''): HTMLElement => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; return e; };
const foto = (src: string, classe = ''): HTMLImageElement => { const g = new Image(); g.alt = ''; g.src = src; g.className = classe; return g; };
const retratoDaEscama = (): string => retratoDe('escama-dourada', () => new THREE.Mesh(geoEscama(), PINTADA()), -0.35);
const retratoDaBoia = (): string => retratoDe('boia-da-subida', () => { const m = new THREE.Mesh(geoBoia(), PINTADA()); m.rotation.x = 0.9; const g = new THREE.Group(); g.add(m); return g; }, -0.3);

export interface Resultado { metros: number; recorde: number; bateu: boolean; fichas: ReadonlyArray<{ quantas: number; porque: string }>; /** quantas a dupla tem agora, com estas */ naBolsa: number; missao: { texto: string; feita: boolean; agora: boolean; quanto: string }; quase: string }

/** o que muda quando o placar é o da Cachoeira no Escuro: a roupa, a moeda, e a LUZ do chaveiro no lugar da boia e das escamas */
export interface OutroPlacar { classe: string; moeda: () => string; um: string; dois: string; luz: () => string }

export class PlacarDaCachoeira {
  private readonly e = el('div', 'placar-da-cachoeira');
  private readonly metros = el('b', 'metros', '0');
  private readonly sub = el('span', 'recorde');
  private readonly escamas: HTMLImageElement[] = [];
  private readonly boia = foto(retratoDaBoia(), 'boia');
  private readonly fichas = el('span', 'fichas');
  private readonly conta = el('b', '', '0');
  private readonly dica = el('div', 'dica-da-cachoeira');
  private readonly missao = el('div', 'missao-da-cachoeira');
  private readonly painel = el('div', 'fim-da-cachoeira');
  private antes = { m: -1, e: -1, b: true, f: -1 };

  private readonly claro = el('i', ''); private readonly luzes = el('span', 'luz');
  /** uma moeda, no retrato e no nome dela */
  private readonly moeda: () => string; private readonly nome: (n: number) => string;

  constructor(o: OutroPlacar | null = null) {
    this.moeda = o?.moeda ?? retratoDaFicha; this.nome = (n) => (n === 1 ? o?.um ?? 'ficha' : o?.dois ?? 'fichas'); if (o) for (const q of [this.e, this.dica, this.missao, this.painel]) q.classList.add(o.classe);
    const esq = el('div', 'lado esquerdo'), meio = el('div', 'meio'), dir = el('div', 'lado direito'), leque = el('span', 'escamas'); for (let i = 0; i < ESCAMAS_DA_CARPA; i++) { const g = foto(retratoDaEscama(), 'falta'); leque.appendChild(g); this.escamas.push(g); }
    if (o) { const b = el('b', ''); b.append(this.claro); this.luzes.append(foto(o.luz()), b); esq.append(this.luzes); } else esq.append(this.boia, leque); const m = el('span', 'numero'); m.append(this.metros, el('small', '', 'm')); meio.append(m, this.sub); this.fichas.append(foto(this.moeda()), this.conta); dir.append(this.fichas); this.e.append(esq, meio, dir); document.body.append(this.e, this.dica, this.missao);
  }
  /** o alvo que está escrito embaixo dos metros */
  alvo(texto: string): void { if (this.sub.textContent !== texto) this.sub.textContent = texto; }
  mostrar(metros: number, escamas: number, boia: boolean, fichas: number): void {
    const a = this.antes; if (a.m !== metros) { this.metros.textContent = String(metros); if (metros % 10 === 0 && metros) this.bate(this.metros); a.m = metros; }
    if (a.e !== escamas) { this.escamas.forEach((g, i) => { const tem = i < escamas; if (tem && g.classList.contains('falta')) this.bate(g); g.classList.toggle('falta', !tem); }); a.e = escamas; }
    if (a.b !== boia) { this.boia.classList.toggle('gasta', !boia); if (boia) this.bate(this.boia); a.b = boia; }
    if (a.f !== fichas) { this.conta.textContent = String(fichas); this.fichas.classList.toggle('nenhuma', !fichas); if (fichas) this.bate(this.fichas); a.f = fichas; }
  }
  /** quanto de luz resta (0 a 1), e se ela acabou de crescer */
  luz(k: number, cresceu: boolean): void { this.claro.style.transform = `scaleX(${Math.max(0, k).toFixed(3)})`; this.luzes.classList.toggle('pouca', k < 0.28); if (cresceu) this.bate(this.luzes); }
  private bate(e: Element): void { e.classList.remove('bate'); void (e as HTMLElement).offsetWidth; e.classList.add('bate'); }
  dizer(texto: string | null): void { this.dica.classList.toggle('some', !texto); if (texto) this.dica.textContent = texto; }
  aMissao(texto: string | null, feita = false): void { this.missao.classList.toggle('some', !texto); if (texto) { this.missao.replaceChildren(el('small', '', feita ? 'Missão do dia, feita' : 'Missão do dia'), el('span', '', texto)); this.missao.classList.toggle('feita', feita); } }
  /** a onda branca que limpa a tela entre uma subida e outra: resolve quando ela cobre tudo */
  onda(): Promise<void> { const o = el('div', 'onda-da-cachoeira'); document.body.append(o); setTimeout(() => o.remove(), 900); return new Promise((p) => setTimeout(p, 330)); }

  /** o resultado: `true` é de novo */
  fim(r: Resultado): Promise<boolean> {
    const c = el('div', 'cartao'), n = el('div', 'numero'); n.append(el('b', '', String(r.metros)), el('small', '', 'metros')); c.append(n, el('p', r.bateu ? 'recorde novo' : 'recorde', r.bateu ? 'Recorde novo!' : r.quase || `O recorde é ${r.recorde} m`));
    const f = el('ul', 'ganhos'); let i = 0; for (const x of r.fichas) for (let k = 0; k < x.quantas; k++) { const li = el('li', ''); li.append(foto(this.moeda()), el('span', '', x.porque)); li.style.animationDelay = `${0.25 + i++ * 0.14}s`; f.append(li); } if (!i) f.append(el('li', 'vazio', `Nenhuma ${this.nome(1)} desta vez`)); c.append(f, el('p', 'na-bolsa', `Na bolsa: ${r.naBolsa} ${this.nome(r.naBolsa)}`));
    const m = el('p', `missao${r.missao.feita ? ' feita' : ''}`); m.append(el('small', '', r.missao.agora ? 'Missão do dia, feita agora' : r.missao.feita ? 'Missão do dia, feita' : 'Missão do dia'), el('span', '', r.missao.texto), el('i', '', r.missao.quanto)); c.append(m);
    const b = el('div', 'botoes'), sim = el('button', 'de-novo', 'De novo!') as HTMLButtonElement, nao = el('button', 'chega', 'Chega por hoje') as HTMLButtonElement; b.append(sim, nao); c.append(b); this.painel.replaceChildren(c); document.body.append(this.painel); this.dizer(null); this.aMissao(null);
    return new Promise((pronto) => {
      const nasceu = performance.now(), sai = (v: boolean): void => { if (performance.now() - nasceu < 350) return; removeEventListener('keydown', tecla); this.painel.remove(); pronto(v); };
      const tecla = (e: KeyboardEvent): void => { if (e.repeat) return; if (['Space', 'Enter', 'KeyE', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); sai(document.activeElement !== nao); } else if (e.code === 'Escape') { e.stopPropagation(); sai(false); } else if (['ArrowLeft', 'ArrowRight', 'Tab', 'KeyA', 'KeyD', 'ArrowDown'].includes(e.code)) { e.preventDefault(); (document.activeElement === nao ? sim : nao).focus(); } };
      addEventListener('keydown', tecla, { capture: true }); sim.onclick = () => sai(true); nao.onclick = () => sai(false); sim.focus({ preventScroll: true });
    });
  }
  fechar(): void { this.e.remove(); this.dica.remove(); this.missao.remove(); this.painel.remove(); }
}
