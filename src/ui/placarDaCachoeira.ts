import './placarDaCachoeira.css';
import * as THREE from 'three';
import { ESCAMAS_DA_CARPA, type Direcao } from '../minigames/cachoeira';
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

export interface Resultado { metros: number; recorde: number; bateu: boolean; fichas: ReadonlyArray<{ quantas: number; porque: string }>; missao: { texto: string; feita: boolean; agora: boolean; quanto: string }; quase: string }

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
  /** as quatro setas do celular: as de lado são grandes, uma para cada polegar */
  private readonly setas = el('div', 'manche-da-cachoeira');
  private readonly botoes = new Map<Direcao, HTMLButtonElement>();
  private readonly fila: Direcao[] = [];
  private segura: { d: Direcao; id: number; desde: number } | null = null;
  /** joga com o dedo: mostra as setas, e a ajuda fala em tocar */
  porToque = matchMedia('(pointer: coarse)').matches;
  private antes = { m: -1, e: -1, b: true, f: -1 };

  constructor() {
    const esq = el('div', 'lado esquerdo'), meio = el('div', 'meio'), dir = el('div', 'lado direito'), leque = el('span', 'escamas'); for (let i = 0; i < ESCAMAS_DA_CARPA; i++) { const g = foto(retratoDaEscama(), 'falta'); leque.appendChild(g); this.escamas.push(g); }
    esq.append(this.boia, leque); const m = el('span', 'numero'); m.append(this.metros, el('small', '', 'm')); meio.append(m, this.sub); this.fichas.append(foto(retratoDaFicha()), this.conta); dir.append(this.fichas); this.e.append(esq, meio, dir); document.body.append(this.e, this.dica, this.missao); this.montarAsSetas();
  }

  private montarAsSetas(): void {
    const giro: Record<Direcao, number> = { cima: 0, direita: 90, baixo: 180, esquerda: -90 }, nome: Record<Direcao, string> = { cima: 'Pular para cima', baixo: 'Voltar', esquerda: 'Pular para a esquerda', direita: 'Pular para a direita' };
    for (const d of ['esquerda', 'cima', 'baixo', 'direita'] as const) {
      const b = el('button', d) as HTMLButtonElement; b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', nome[d]); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${giro[d]}deg)"><path d="M12 5.2 19.6 15a1.9 1.9 0 0 1-1.5 3.1H5.9A1.9 1.9 0 0 1 4.4 15z" fill="currentColor"/></svg>`;
      // (vale ao encostar, e não ao soltar; e o Safari não pode virar isto em lupa nem em zoom)
      b.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); b.addEventListener('contextmenu', (e) => e.preventDefault());
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* (ponteiro de mentira, do teste) */ } if (this.fila.length < 2) this.fila.push(d); this.segura = { d, id: e.pointerId, desde: performance.now() }; b.classList.add('apertada'); });
      const solta = (e: PointerEvent): void => { b.classList.remove('apertada'); if (this.segura?.id === e.pointerId) this.segura = null; }; b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', solta);
      this.botoes.set(d, b); this.setas.append(b);
    }
    document.body.append(this.setas); this.comDedo(this.porToque); addEventListener('pointerdown', this.primeiroDedo, { capture: true });
  }
  private readonly primeiroDedo = (e: PointerEvent): void => { if (e.pointerType === 'touch' && !this.porToque) this.comDedo(true); };
  private comDedo(sim: boolean): void { this.porToque = sim; document.body.classList.toggle('subindo-com-o-dedo', sim); }
  /** as setas aparecem na partida e somem na conta */
  manche(sim: boolean): void { this.setas.classList.toggle('some', !sim); this.fila.length = 0; this.segura = null; for (const b of this.botoes.values()) b.classList.remove('apertada'); }
  /** a seta que alguém apertou (segurar continua pulando) */
  comando(): Direcao | null { return this.fila.shift() ?? (this.segura && performance.now() - this.segura.desde > 260 ? this.segura.d : null); }
  /** as setas que piscam: é por ali */
  chamar(quais: readonly Direcao[]): void { for (const [d, b] of this.botoes) b.classList.toggle('chama', quais.includes(d)); }
  /** o alvo que está escrito embaixo dos metros */
  alvo(texto: string): void { if (this.sub.textContent !== texto) this.sub.textContent = texto; }
  mostrar(metros: number, escamas: number, boia: boolean, fichas: number): void {
    const a = this.antes; if (a.m !== metros) { this.metros.textContent = String(metros); if (metros % 10 === 0 && metros) this.bate(this.metros); a.m = metros; }
    if (a.e !== escamas) { this.escamas.forEach((g, i) => { const tem = i < escamas; if (tem && g.classList.contains('falta')) this.bate(g); g.classList.toggle('falta', !tem); }); a.e = escamas; }
    if (a.b !== boia) { this.boia.classList.toggle('gasta', !boia); if (boia) this.bate(this.boia); a.b = boia; }
    if (a.f !== fichas) { this.conta.textContent = String(fichas); this.fichas.classList.toggle('nenhuma', !fichas); if (fichas) this.bate(this.fichas); a.f = fichas; }
  }
  private bate(e: Element): void { e.classList.remove('bate'); void (e as HTMLElement).offsetWidth; e.classList.add('bate'); }
  dizer(texto: string | null, aula = false): void { this.dica.classList.toggle('some', !texto); if (texto) { this.dica.textContent = texto; this.dica.classList.toggle('aula', aula); } }
  aMissao(texto: string | null, feita = false): void { this.missao.classList.toggle('some', !texto); if (texto) { this.missao.replaceChildren(el('small', '', feita ? 'Missão do dia, feita' : 'Missão do dia'), el('span', '', texto)); this.missao.classList.toggle('feita', feita); } }
  /** a onda branca que limpa a tela entre uma subida e outra: resolve quando ela cobre tudo */
  onda(): Promise<void> { const o = el('div', 'onda-da-cachoeira'); document.body.append(o); setTimeout(() => o.remove(), 900); return new Promise((p) => setTimeout(p, 330)); }

  /** o resultado: `true` é de novo */
  fim(r: Resultado): Promise<boolean> {
    const c = el('div', 'cartao'), n = el('div', 'numero'); n.append(el('b', '', String(r.metros)), el('small', '', 'metros')); c.append(n, el('p', r.bateu ? 'recorde novo' : 'recorde', r.bateu ? 'Recorde novo!' : r.quase || `O recorde é ${r.recorde} m`));
    const f = el('ul', 'ganhos'); let i = 0; for (const x of r.fichas) for (let k = 0; k < x.quantas; k++) { const li = el('li', ''); li.append(foto(retratoDaFicha()), el('span', '', x.porque)); li.style.animationDelay = `${0.25 + i++ * 0.14}s`; f.append(li); } if (!i) f.append(el('li', 'vazio', 'Nenhuma ficha desta vez')); c.append(f);
    const m = el('p', `missao${r.missao.feita ? ' feita' : ''}`); m.append(el('small', '', r.missao.agora ? 'Missão do dia, feita agora' : r.missao.feita ? 'Missão do dia, feita' : 'Missão do dia'), el('span', '', r.missao.texto), el('i', '', r.missao.quanto)); c.append(m);
    const b = el('div', 'botoes'), sim = el('button', 'de-novo', 'De novo!') as HTMLButtonElement, nao = el('button', 'chega', 'Chega por hoje') as HTMLButtonElement; b.append(sim, nao); c.append(b); this.painel.replaceChildren(c); document.body.append(this.painel); this.dizer(null); this.aMissao(null); this.manche(false);
    return new Promise((pronto) => {
      const nasceu = performance.now(), sai = (v: boolean): void => { if (performance.now() - nasceu < 350) return; removeEventListener('keydown', tecla); this.painel.remove(); pronto(v); };
      const tecla = (e: KeyboardEvent): void => { if (e.repeat) return; if (['Space', 'Enter', 'KeyE', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); sai(document.activeElement !== nao); } else if (e.code === 'Escape') { e.stopPropagation(); sai(false); } else if (['ArrowLeft', 'ArrowRight', 'Tab', 'KeyA', 'KeyD', 'ArrowDown'].includes(e.code)) { e.preventDefault(); (document.activeElement === nao ? sim : nao).focus(); } };
      addEventListener('keydown', tecla, { capture: true }); sim.onclick = () => sai(true); nao.onclick = () => sai(false); sim.focus({ preventScroll: true });
    });
  }
  fechar(): void { removeEventListener('pointerdown', this.primeiroDedo, { capture: true }); document.body.classList.remove('subindo-com-o-dedo'); this.setas.remove(); this.e.remove(); this.dica.remove(); this.missao.remove(); this.painel.remove(); }
}
