import './painelDeChaveiros.css';
import type { SomNome } from '../audio/efeitos';
import { retratoDoChaveiro, sombraDoChaveiro } from '../world/chaveiros';
import { CHAVEIROS, COLECAO, NOME_DA_RARIDADE, chaveiroPorId } from '../world/chaveirosData';

/**
 * A COLEÇÃO DE CHAVEIROS: abre pelo mini slot da mochila. À esquerda o boneco, de perto na cintura, com o chaveiro
 * balançando; à direita as figuras, uma por linha, da comum à dourada. O que a dupla ainda não tem aparece como sombra.
 * Um toque pendura, outro tira. A coleção é dos dois, e cada um pendura o seu.
 */
export interface ConteudoDosChaveiros {
  /** quem está se vestindo e quem é o outro */
  atual: string; outro: string;
  /** quantos a dupla tem de cada */
  tem: Readonly<Record<string, number>>;
  usa: string | null;
  usaOOutro: string | null;
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export class PainelDeChaveiros {
  aoEscolher: ((id: string | null) => void) | null = null;
  aoTrocarPessoa: (() => void) | null = null;
  aoGirar: ((d: number) => void) | null = null;
  aoFechar: (() => void) | null = null;
  som: ((nome: SomNome) => void) | null = null;
  private conteudo: ConteudoDosChaveiros | null = null;
  private fila: HTMLImageElement[] = [];
  private fotografando = false;

  constructor(private readonly raiz: HTMLDivElement) {
    raiz.innerHTML = `
      <div class="sheet" role="dialog" aria-label="chaveiros">
        <header>
          <h2>Chaveiros</h2><span class="conta"></span>
          <div class="quem" role="group" aria-label="de quem é a cintura"></div>
          <button class="close" data-acao="fechar">fechar</button>
        </header>
        <div class="corpo-ch">
          <div class="palco-ch">
            <div class="moldura-ch"><canvas></canvas></div>
            <div class="na-cintura"><b></b><button data-acao="tirar">Tirar da cintura</button></div>
          </div>
          <div class="colecao">${COLECAO.map((bloco) => `<h3>${bloco.titulo}</h3>${bloco.figuras.map((c) => `<div class="figura${c.fichas.length === 1 ? ' unica' : ''}">${c.fichas.map((f) => `
            <button class="ch ${f.raridade}" data-id="${f.id}"><img alt="" draggable="false"><b></b><small></small><i class="vezes"></i></button>`).join('')}</div>`).join('')}`).join('')}</div>
        </div>
      </div>`;
    raiz.addEventListener('click', (e) => {
      const alvo = e.target as HTMLElement, acao = alvo.closest<HTMLElement>('[data-acao]')?.dataset.acao, id = alvo.closest<HTMLElement>('.ch')?.dataset.id;
      if (alvo === raiz || acao === 'fechar') { this.fechar(); return; }
      if (acao === 'tirar') { this.aoEscolher?.(null); return; }
      if (acao === 'trocar') { this.aoTrocarPessoa?.(); return; }
      if (!id || !this.conteudo) return;
      if (!this.conteudo.tem[id]) return;
      this.aoEscolher?.(this.conteudo.usa === id ? null : id);
    });
    // arrastar o boneco gira
    const moldura = raiz.querySelector<HTMLElement>('.moldura-ch')!; let x: number | null = null;
    moldura.addEventListener('pointerdown', (e) => { x = e.clientX; moldura.setPointerCapture(e.pointerId); });
    moldura.addEventListener('pointermove', (e) => { if (x === null) return; this.aoGirar?.((e.clientX - x) * 0.012); x = e.clientX; });
    for (const ev of ['pointerup', 'pointercancel'] as const) moldura.addEventListener(ev, () => { x = null; });
    for (const ev of ['pointerdown', 'touchstart', 'wheel'] as const) raiz.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  }

  get canvas(): HTMLCanvasElement { return this.raiz.querySelector('canvas')!; }
  get aberto(): boolean { return this.raiz.classList.contains('show'); }

  abrir(conteudo: ConteudoDosChaveiros): void {
    this.pintar(conteudo);
    if (this.aberto) return;
    this.som?.('menu');
    this.raiz.classList.add('show');
    this.raiz.querySelector('.colecao')!.scrollTop = 0;
    this.fila = [...this.raiz.querySelectorAll<HTMLImageElement>('.ch img')].filter((i) => i.dataset.como !== this.como(i));
    this.fotografar();
  }

  fechar(): void {
    if (!this.aberto) return;
    this.raiz.classList.remove('show');
    this.som?.('menu');
    this.aoFechar?.();
  }

  pintar(c: ConteudoDosChaveiros): void {
    this.conteudo = c;
    const q = <T extends HTMLElement>(s: string): T => this.raiz.querySelector<T>(s)!;
    const temos = CHAVEIROS.filter((f) => c.tem[f.id]).length;
    q('.conta').textContent = `${temos} de ${CHAVEIROS.length}`;
    q('.quem').innerHTML = `<button class="ativo" aria-pressed="true">${esc(c.atual)}</button><button data-acao="trocar" aria-pressed="false">${esc(c.outro)}</button>`;
    const usando = chaveiroPorId(c.usa);
    q('.na-cintura b').textContent = usando ? usando.nome : temos ? 'Toque num chaveiro para pendurar' : 'Vocês ainda não têm nenhum';
    q('.na-cintura button').hidden = !usando;
    for (const b of this.raiz.querySelectorAll<HTMLElement>('.ch')) {
      const f = chaveiroPorId(b.dataset.id)!, n = c.tem[f.id] ?? 0, usa = c.usa === f.id;
      b.classList.toggle('falta', !n); b.classList.toggle('usando', usa);
      b.setAttribute('aria-pressed', String(usa));
      b.querySelector('b')!.textContent = n ? f.nome : '???';
      b.querySelector('small')!.textContent = usa ? 'na cintura' : c.usaOOutro === f.id ? `com ${c.outro}` : NOME_DA_RARIDADE[f.raridade];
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
