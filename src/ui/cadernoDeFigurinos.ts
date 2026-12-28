import type { SomNome } from '../audio/efeitos';

/*
 * O CADERNO DE FIGURINOS (`docs/NATAL.md`, §3): o caderno de croquis que a
 * Estella deu na ceia de Natal. Abre pela tecla C, pelo 📒 no celular e pelo
 * menu. NÃO PAUSA o jogo e não tapa a cena: é uma folha de lado (no celular,
 * embaixo), para ver o personagem trocar de roupa ali mesmo.
 *
 * Primeiro "Aqui agora" (quem está nesta cena, e troca na hora), depois "A
 * turma" (a escolha fica guardada e vale quando a dupla encontrar a pessoa).
 */

export interface LookNoCaderno { id: string; nome: string; icone: string }
export interface LinhaDoCaderno {
  etiqueta: string;
  nome: string;
  icone: string;
  /** está nesta cena (e a cena deixa trocar) */
  aqui: boolean;
  atual: string;
  looks: LookNoCaderno[];
}
export interface ConteudoDoCaderno {
  /** esta cena é um lugar onde a roupa vale (senão, só guarda) */
  valeAqui: boolean;
  linhas: LinhaDoCaderno[];
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export class CadernoDeFigurinos {
  private readonly raiz: HTMLDivElement;
  private conteudo: ConteudoDoCaderno | null = null;
  private escolher: ((etiqueta: string, look: string) => ConteudoDoCaderno) | null = null;
  private aoFechar: (() => void) | null = null;
  som: ((nome: SomNome) => void) | null = null;

  constructor(raiz: HTMLDivElement) {
    this.raiz = raiz;
    raiz.addEventListener('click', (e) => {
      const alvo = (e.target as HTMLElement).closest<HTMLElement>('[data-acao]');
      if (!alvo) return;
      e.stopPropagation();
      if (alvo.dataset.acao === 'fechar') this.fechar();
      else if (alvo.dataset.acao === 'look' && this.escolher) {
        const linha = this.conteudo?.linhas.find((l) => l.etiqueta === alvo.dataset.quem);
        if (!linha || linha.atual === alvo.dataset.look) return;
        this.conteudo = this.escolher(alvo.dataset.quem!, alvo.dataset.look!);
        this.pintar(alvo.dataset.quem);
      }
    });
    // o toque na folha não vira passo nem toque no mundo
    for (const ev of ['pointerdown', 'touchstart', 'wheel'] as const) raiz.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  }

  get aberto(): boolean {
    return this.raiz.classList.contains('show');
  }

  abrir(conteudo: ConteudoDoCaderno, escolher: (etiqueta: string, look: string) => ConteudoDoCaderno, aoFechar: () => void): void {
    this.conteudo = conteudo;
    this.escolher = escolher;
    this.aoFechar = aoFechar;
    this.som?.('folhear');
    this.pintar();
    this.raiz.classList.add('show');
    this.raiz.querySelector<HTMLElement>('.folhas')?.scrollTo({ top: 0 });
  }

  fechar(): void {
    if (!this.aberto) return;
    this.raiz.classList.remove('show');
    this.som?.('menu');
    const f = this.aoFechar;
    this.aoFechar = null;
    f?.();
  }

  private linha(l: LinhaDoCaderno): string {
    const looks = [{ id: 'de-sempre', nome: 'De sempre', icone: '👕' }, ...l.looks];
    return `<li class="pessoa${l.aqui ? ' aqui' : ''}" data-pessoa="${esc(l.etiqueta)}">
      <span class="rosto">${l.icone}</span>
      <div class="dados">
        <b>${esc(l.nome)}</b>
        <div class="looks">${looks.map((k) => `<button class="look${k.id === l.atual ? ' vestido' : ''}" data-acao="look" data-quem="${esc(l.etiqueta)}" data-look="${esc(k.id)}" aria-pressed="${k.id === l.atual}">
          <span class="ic">${k.icone}</span>${esc(k.nome)}</button>`).join('')}</div>
      </div>
    </li>`;
  }

  private pintar(destaque?: string): void {
    const c = this.conteudo;
    if (!c) return;
    const aqui = c.linhas.filter((l) => l.aqui);
    const resto = c.linhas.filter((l) => !l.aqui);
    const rolagem = this.raiz.querySelector<HTMLElement>('.folhas')?.scrollTop ?? 0;
    this.raiz.innerHTML = `<div class="caderno" role="dialog" aria-label="Caderno de Figurinos">
      <div class="espiral" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
      <header>
        <div><h2>Caderno de Figurinos</h2><p class="assinatura">com carinho, Estella ✂️</p></div>
        <button class="fechar fechar-x" title="Fechar (Esc)" data-acao="fechar" aria-label="fechar o caderno"><span>Fechar</span>✕</button>
      </header>
      <div class="amostras" aria-hidden="true"><i class="a1"></i><i class="a2"></i><i class="a3"></i><i class="a4"></i></div>
      <div class="folhas">
        ${aqui.length ? `<h3>Aqui agora <small>troca na hora</small></h3><ul>${aqui.map((l) => this.linha(l)).join('')}</ul>` : ''}
        ${!c.valeAqui ? `<p class="nota">Aqui a turma não troca de roupa, mas o caderno guarda a escolha para o próximo encontro.</p>` : ''}
        <h3>A turma <small>vale no próximo encontro</small></h3>
        <ul>${resto.map((l) => this.linha(l)).join('')}</ul>
      </div>
    </div>`;
    const folhas = this.raiz.querySelector<HTMLElement>('.folhas');
    if (folhas) folhas.scrollTop = rolagem;
    if (destaque) {
      const li = this.raiz.querySelector<HTMLElement>(`[data-pessoa="${CSS.escape(destaque)}"]`);
      li?.classList.add('trocou');
    }
  }
}
