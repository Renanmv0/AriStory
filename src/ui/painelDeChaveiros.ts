import './painelDeChaveiros.css';
import type { SomNome } from '../audio/efeitos';
import { retratoDoChaveiro, sombraDoChaveiro } from '../world/chaveiros';
import { PRECO_EM_MOEDINHAS } from '../minigames/rodaDagua';
import { CHAVEIROS, COLECAO, DUAS_CARPAS, ESQUISITOS, O_DO_GANCHO, NOME_DA_RARIDADE, chaveiroPorId, grauDe } from '../world/chaveirosData';
import { retratoDaFicha, retratoDaKoisinha, retratoDaMoedinha } from './cartaoDaSorte';

/**
 * A COLEÇÃO DE CHAVEIROS: abre pelo mini slot da mochila. À esquerda o boneco, de perto na cintura, com o chaveiro
 * balançando; à direita as figuras, uma por linha, da comum à dourada. O que a dupla ainda não tem aparece como sombra.
 * Um toque pendura, outro tira. A coleção é dos dois, e cada um pendura o seu.
 *
 * Aberta pelo mural ou pela roda d'água para TROCAR (`trocando`), o toque é na sombra: cada uma diz quantas moedinhas
 * custa, e o botão embaixo do boneco troca. O que sai de lá continua surpresa até a sombra ganhar cor.
 */
export interface ConteudoDosChaveiros {
  /** os que respiram luz na coleção (os cogumelos, depois de completa: `docs/O-AVESSO.md`) */
  chama?: readonly string[];
  /** quem está se vestindo e quem é o outro */
  atual: string; outro: string;
  /** quantos a dupla tem de cada */
  tem: Readonly<Record<string, number>>;
  usa: string | null;
  usaOOutro: string | null;
  /** as moedinhas dos repetidos, e se a coleção foi aberta para gastá-las */
  moedinhas: number; trocando: boolean;
  /** as fichas da roda d'água */
  fichas: number;
  /** quantas koisinhas, ou `null` enquanto os ESQUISITOS não existem para os dois (a aba nem aparece) */
  koisinhas: number | null;
}

/** a aba dos de lá (`docs/O-AVESSO.md`, §11): três punhados, do esquisito ao que ninguém sabe o que é */
const PUNHADOS = [['Esquisitos', 'comum'], ['Esquisitíssimos', 'rara'], ['O que é isso?', 'secreta']] as const;
const botaoDo = (id: string, classe: string): string => `
            <button class="ch ${classe}" data-id="${id}"><img alt="" draggable="false"><b></b><small></small><i class="vezes"></i></button>`;

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export class PainelDeChaveiros {
  aoEscolher: ((id: string | null) => void) | null = null;
  /** trocar moedinhas por este; `false` se não deu */
  aoTrocar: ((id: string) => boolean) | null = null;
  aoTrocarPessoa: (() => void) | null = null;
  aoGirar: ((d: number) => void) | null = null;
  aoFechar: (() => void) | null = null;
  som: ((nome: SomNome) => void) | null = null;
  private conteudo: ConteudoDosChaveiros | null = null;
  private fila: HTMLImageElement[] = [];
  private fotografando = false;
  /** a sombra escolhida na troca, e o que acabou de ganhar cor */
  private querendo: string | null = null;
  private ganhou: string | null = null;

  constructor(private readonly raiz: HTMLDivElement) {
    raiz.innerHTML = `
      <div class="sheet" role="dialog" aria-label="chaveiros">
        <header>
          <h2>Chaveiros</h2><span class="conta"></span><span class="moedas das-fichas"><img alt="" draggable="false"><b></b><i>fichas</i></span><span class="moedas das-moedinhas"><img alt="" draggable="false"><b></b><i>moedinhas</i></span>
          <span class="moedas das-koisinhas"><img alt="" draggable="false"><b></b><i>koisinhas</i></span>
          <div class="quem" role="group" aria-label="de quem é a cintura"></div>
          <button class="close fechar-x" title="Fechar (Esc)" data-acao="fechar" aria-label="fechar"><span>Fechar</span>✕</button>
        </header>
        <div class="corpo-ch">
          <div class="palco-ch">
            <div class="moldura-ch"><canvas></canvas></div>
            <div class="na-cintura"><b></b><button data-acao="tirar">Tirar da cintura</button><button data-acao="comprar" class="compra"></button></div>
          </div>
          <div class="prateleiras"><nav class="abas-ch" role="group" aria-label="qual coleção"><button data-aba="nossos">Das rodas</button><button data-aba="esquisitos">Esquisitos</button></nav>
          <div class="colecao nossos">${COLECAO.map((bloco) => `<h3>${bloco.titulo}${bloco.roda ? `<small>na roda ${bloco.roda === 'vovó' ? 'da vovó' : 'do vovô'}</small>` : ''}</h3>${bloco.figuras.map((c) => `<div class="figura${c.fichas.length === 1 ? ' unica' : ''}">${c.fichas.map((f) => botaoDo(f.id, f.raridade)).join('')}</div>`).join('')}`).join('')}</div>
          <div class="colecao esquisitos">${PUNHADOS.map(([titulo, r]) => `<h3>${titulo}</h3><div class="figura">${ESQUISITOS.filter((e) => e.raridade === r).map((e) => botaoDo(e.id, e.raridade)).join('')}</div>`).join('')}<h3 class="do-gancho">O do gancho vazio</h3><div class="figura unica do-gancho">${botaoDo(O_DO_GANCHO.id, O_DO_GANCHO.raridade)}</div></div></div>
        </div>
      </div>`;
    raiz.addEventListener('click', (e) => {
      const alvo = e.target as HTMLElement, acao = alvo.closest<HTMLElement>('[data-acao]')?.dataset.acao, id = alvo.closest<HTMLElement>('.ch')?.dataset.id;
      if (alvo === raiz || acao === 'fechar') { this.fechar(); return; }
      if (acao === 'tirar') { this.aoEscolher?.(null); return; }
      if (acao === 'trocar') { this.aoTrocarPessoa?.(); return; }
      const aba = alvo.closest<HTMLElement>('[data-aba]')?.dataset.aba as 'nossos' | 'esquisitos' | undefined; if (aba && this.conteudo) { if (aba !== this.aba) { this.aba = aba; this.querendo = this.ganhou = null; this.som?.('folhear'); this.pintar(this.conteudo); this.revelar(); } return; }
      if (acao === 'comprar') { this.trocar(); return; }
      if (!id || !this.conteudo) return;
      if (!this.conteudo.tem[id]) { this.querendo = this.querendo === id ? null : id; this.ganhou = null; this.som?.('escolha'); this.pintar(this.conteudo); return; }
      this.querendo = this.ganhou = null;
      this.aoEscolher?.(this.conteudo.usa === id ? null : id);
    });
    // arrastar o boneco gira
    const moldura = raiz.querySelector<HTMLElement>('.moldura-ch')!; let x: number | null = null;
    moldura.addEventListener('pointerdown', (e) => { x = e.clientX; moldura.setPointerCapture(e.pointerId); });
    moldura.addEventListener('pointermove', (e) => { if (x === null) return; this.aoGirar?.((e.clientX - x) * 0.012); x = e.clientX; });
    for (const ev of ['pointerup', 'pointercancel'] as const) moldura.addEventListener(ev, () => { x = null; });
    for (const ev of ['pointerdown', 'touchstart', 'wheel'] as const) raiz.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  }

  private aba: 'nossos' | 'esquisitos' = 'nossos';
  /** por qual aba ele abre da próxima vez */
  comecarNos(aba: 'nossos' | 'esquisitos'): void { this.aba = aba; }

  get canvas(): HTMLCanvasElement { return this.raiz.querySelector('canvas')!; }
  get aberto(): boolean { return this.raiz.classList.contains('show'); }

  abrir(conteudo: ConteudoDosChaveiros): void {
    this.pintar(conteudo);
    if (this.aberto) { this.revelar(); return; }
    this.som?.('menu');
    this.raiz.classList.add('show');
    for (const c of this.raiz.querySelectorAll('.colecao')) c.scrollTop = 0;
    this.revelar();
  }

  /** os retratos que mudaram de sombra para cor (ou nunca foram tirados) */
  private revelar(): void {
    this.fila = [...this.raiz.querySelectorAll<HTMLImageElement>(`.colecao.${this.aba} .ch img`)].filter((i) => i.dataset.como !== this.como(i));
    this.fotografar();
  }

  private trocar(): void {
    const id = this.querendo; if (!id) return;
    this.querendo = null; this.ganhou = id;
    if (!this.aoTrocar?.(id)) { this.ganhou = null; return; }
    this.som?.('sorteRara');
  }

  fechar(): void {
    if (!this.aberto) return;
    this.raiz.classList.remove('show'); this.querendo = this.ganhou = null;
    this.som?.('menu');
    this.aoFechar?.();
  }

  pintar(c: ConteudoDosChaveiros): void {
    this.conteudo = c;
    const q = <T extends HTMLElement>(s: string): T => this.raiz.querySelector<T>(s)!;
    if (c.koisinhas === null) this.aba = 'nossos'; const deLa = this.aba === 'esquisitos', todos = deLa ? ESQUISITOS : CHAVEIROS, temos = todos.filter((f) => c.tem[f.id]).length;
    this.raiz.classList.toggle('com-esquisitos', c.koisinhas !== null); this.raiz.classList.toggle('nos-esquisitos', deLa); for (const e of this.raiz.querySelectorAll<HTMLElement>('.do-gancho')) e.hidden = !c.tem[DUAS_CARPAS]; for (const b of this.raiz.querySelectorAll<HTMLElement>('[data-aba]')) b.setAttribute('aria-pressed', String(b.dataset.aba === this.aba));
    q('.conta').textContent = `${temos} de ${todos.length}`;
    q('.quem').innerHTML = `<button class="ativo" aria-pressed="true">${esc(c.atual)}</button><button data-acao="trocar" aria-pressed="false">${esc(c.outro)}</button>`;
    for (const [onde, n, um, retrato] of [['.das-fichas', c.fichas, 'ficha', retratoDaFicha], ['.das-moedinhas', c.moedinhas, 'moedinha', retratoDaMoedinha], ['.das-koisinhas', c.koisinhas ?? 0, 'koisinha', retratoDaKoisinha]] as const) {
      q(`${onde} b`).textContent = String(n); q(`${onde} i`).textContent = n === 1 ? um : `${um}s`; q(onde).title = n === 1 ? um : `${um}s`; const img = q<HTMLImageElement>(`${onde} img`); if (!img.src && (onde !== '.das-koisinhas' || deLa)) img.src = retrato();
    }
    this.raiz.classList.toggle('trocando', c.trocando);
    const usando = chaveiroPorId(c.usa), quer = chaveiroPorId(this.querendo), veio = chaveiroPorId(this.ganhou), preco = quer && quer.roda !== 'avesso' ? PRECO_EM_MOEDINHAS[quer.raridade] : null, compra = q<HTMLButtonElement>('.compra');
    // a linha de baixo do boneco: o que acabou de vir, a sombra escolhida, ou o que está na cintura
    q('.na-cintura b').textContent = veio ? `${veio.nome} é de vocês!`
      : quer?.roda === 'avesso' ? `??? (${grauDe(quer)}). Esse só vem num espirro.` : quer ? (preco === null ? 'Esse só a roda d’água dá.' : c.trocando ? `??? (${NOME_DA_RARIDADE[quer.raridade]})` : `??? A troca é no mural e na roda d’água, por ${preco} moedinhas.`)
        : c.trocando ? 'Escolha uma sombra para trocar' : usando ? usando.nome : temos || deLa ? 'Toque num chaveiro para pendurar' : 'Vocês ainda não têm nenhum';
    q('[data-acao="tirar"]').hidden = !usando || !!quer || !!veio || c.trocando;
    compra.hidden = !c.trocando || !quer || preco === null;
    if (preco !== null) { compra.disabled = c.moedinhas < preco; compra.textContent = c.moedinhas < preco ? `Faltam ${preco - c.moedinhas}` : `Trocar por ${preco}`; }
    for (const b of this.raiz.querySelectorAll<HTMLElement>('.ch')) {
      const f = chaveiroPorId(b.dataset.id)!, n = c.tem[f.id] ?? 0, usa = c.usa === f.id;
      const custa = PRECO_EM_MOEDINHAS[f.raridade];
      b.classList.toggle('falta', !n); b.classList.toggle('usando', usa); b.classList.toggle('chama', !!c.chama?.includes(f.id)); b.classList.toggle('querendo', this.querendo === f.id); b.classList.toggle('ganhou', this.ganhou === f.id); b.classList.toggle('da', c.trocando && !n && custa !== null && c.moedinhas >= custa);
      b.setAttribute('aria-pressed', String(usa));
      b.querySelector('b')!.textContent = n ? f.nome : '???';
      b.querySelector('small')!.textContent = c.trocando && !n ? (custa === null ? 'só na roda' : `${custa} moedinhas`) : usa ? 'na cintura' : c.usaOOutro === f.id ? `com ${c.outro}` : grauDe(f);
      b.querySelector('.vezes')!.textContent = n > 1 ? `×${n}` : '';
    }
  }

  /** o que os dois têm sai colorido; o que falta, só o contorno */
  private como(img: HTMLImageElement): 'tem' | 'sombra' { return this.conteudo?.tem[img.closest<HTMLElement>('.ch')!.dataset.id!] ? 'tem' : 'sombra'; }

  /** um retrato por quadro, para o painel abrir na hora também no celular */
  private fotografar(): void {
    if (this.fotografando) return;
    this.fotografando = true;
    const passo = (): void => {
      const img = this.aberto ? this.fila.shift() : undefined;
      if (!img) { this.fotografando = false; return; }
      const como = this.como(img), id = img.closest<HTMLElement>('.ch')!.dataset.id!; img.dataset.como = como; img.src = como === 'tem' ? retratoDoChaveiro(id) : sombraDoChaveiro(id);
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
}
