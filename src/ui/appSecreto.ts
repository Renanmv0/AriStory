import type { SomNome } from '../audio/efeitos';
import { escapar } from './telaDeCartas';
import './appSecreto.css';

/**
 * O `nao_abra.exe` (pedido do Renan, 2026-12-28): o app dos códigos, na área de trabalho do computador do quarto do Ari. Uma
 * janela de computador antigo com um cadeado de coração que tem cara: ele olha para o que se digita, balança a cabeça quando
 * erra e se abre quando acerta. Só a tela: quem sabe dos códigos e do save é o `cofre` (`eventos/codigos/`).
 */
export interface EntregaDoCodigo { readonly icone: string; readonly texto: string }
export type RespostaDoCofre =
  | { readonly tipo: 'errado' }
  | { readonly tipo: 'usado'; readonly icone: string; readonly nome: string }
  | { readonly tipo: 'certo'; readonly icone: string; readonly nome: string; readonly frase: string; readonly entregas: readonly EntregaDoCodigo[]; usar(): boolean };
export interface CofreDeCodigos {
  tentar(texto: string): Promise<RespostaDoCofre>;
  /** o último código usado que ainda dá para desfazer */
  ultimo(): { readonly nome: string; readonly quando: number } | null;
  /** volta ao progresso de antes dele (o jogo recarrega) */
  desfazer(): boolean;
}

export const NOME_DO_APP = 'nao_abra.exe';
/** o cadeado: o arco, o coração e a carinha (cada pedaço com a sua classe, para a folha de estilo mexer) */
const cadeado = (classe: string): string => `<svg class="cadeado ${classe}" viewBox="0 0 120 132" aria-hidden="true">
  <path class="arco" d="M38 58 V38 a22 22 0 0 1 44 0 V58" />
  <path class="coracao" d="M60 122 C 22 97 8 78 12 60 C 15 46 32 41 45 48 C 52 51 57 56 60 61 C 63 56 68 51 75 48 C 88 41 105 46 108 60 C 112 78 98 97 60 122 Z" />
  <path class="lustro" d="M24 62 C 26 55 33 52 40 54" />
  <g class="cara"><g class="olhos"><ellipse class="olho" cx="45" cy="76" rx="4.6" ry="6.4" /><ellipse class="olho" cx="75" cy="76" rx="4.6" ry="6.4" /></g>
    <g class="feliz"><path d="M39 78 q6 -8 12 0" /><path d="M69 78 q6 -8 12 0" /></g><g class="brava"><path d="M40 72 l9 5 l-9 5" /><path d="M80 72 l-9 5 l9 5" /></g>
    <path class="boca" d="M55 88 q5 5 10 0" /></g>
</svg>`;
export const ICONE_DO_APP = `<span class="janelinha">${cadeado('mini')}</span>`;

const COMECO = ['Eu falei pra não abrir.', 'Mas já que abriu: qual é o código?'];
const ERROS = [
  'Não. Mas gostei da confiança.', 'Quase! Mentira, nem perto.', 'Esse abre a geladeira. Aqui, não.', 'Foi o Pelusa que digitou, né?',
  'Errado, mas com muito estilo.', 'Código recusado com carinho.', 'Hmm… não. E eu pensei bem.',
];
const PASSO = 430;

export class AppSecreto {
  private viva = true;
  private erros = 0;
  private vez = 0;
  private readonly janela: HTMLDivElement;
  /** no meio da conferência ou da entrega: nada fecha */
  ocupado = false;
  /** um código foi usado: ao sair, a cena se refaz */
  usou = false;

  constructor(
    tela: HTMLElement, private readonly cofre: CofreDeCodigos, private readonly som: (nome: SomNome) => void,
    private readonly sair: { fechar(): void; terminar(): void },
  ) {
    tela.innerHTML = `<div class="app-secreto" role="dialog" aria-label="${NOME_DO_APP}">
      <div class="faixa"><span class="nome">${NOME_DO_APP}</span><button type="button" class="x" aria-label="Fechar o programa">✕</button></div>
      <div class="visor"><div class="cena">${cadeado('grande')}<div class="conversa"></div></div></div></div>`;
    this.janela = tela.querySelector<HTMLDivElement>('.app-secreto')!;
    this.janela.querySelector('.x')!.addEventListener('click', (e) => { e.stopPropagation(); if (!this.ocupado) (this.usou ? this.sair.terminar : this.sair.fechar)(); });
    this.pedir(COMECO);
  }

  desmontar(): void { this.viva = false; }

  private cara(qual: 'calma' | 'pensa' | 'nega' | 'abre'): void { this.janela.dataset.cara = qual; }
  private el<T extends HTMLElement>(q: string): T { return this.janela.querySelector<T>(q)!; }
  private espera(ms: number): Promise<void> { return new Promise((r) => setTimeout(r, ms)); }

  /** escreve letra a letra (de uma vez, para quem pede menos movimento); a fala mais nova cala a anterior */
  private async dizer(alvo: HTMLElement, texto: string): Promise<void> {
    const minha = ++this.vez;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { alvo.textContent = texto; return; }
    // o texto inteiro já ocupa o lugar dele: a tela não pula enquanto ele aparece
    alvo.innerHTML = `<span class="dito"></span><span class="resto">${escapar(texto)}</span>`;
    const [dito, resto] = [alvo.children[0], alvo.children[1]];
    for (let i = 1; i <= texto.length; i++) {
      await this.espera(20);
      if (!this.viva || minha !== this.vez) return;
      dito.textContent = texto.slice(0, i); resto.textContent = texto.slice(i);
    }
  }

  // ------------------------------------------------------------------ digitar o código

  private pedir(falas: readonly string[], digitado = ''): void {
    const u = this.cofre.ultimo();
    this.el('.conversa').innerHTML = `
      <p class="fala" aria-live="polite"></p>
      <form class="linha"><span class="seta" aria-hidden="true">&gt;</span>
        <label class="campo"><input type="text" aria-label="Código" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="60"><span class="eco" aria-hidden="true"><span class="letras"><span></span><i class="cursor"></i><span></span></span></span></label>
        <button type="submit">entrar</button></form>
      ${u ? '<button type="button" class="desfazer">desfazer o último código</button>' : ''}`;
    this.cara('calma');
    const campo = this.el<HTMLInputElement>('.campo input'), eco = this.el('.eco'), [antes, , depois] = this.el('.letras').children;
    campo.value = digitado;
    // o eco repete o campo de verdade: o texto, o cursor no lugar dele e a rolagem
    const ecoar = (): void => {
      const onde = campo.selectionEnd ?? campo.value.length;
      antes.textContent = campo.value.slice(0, onde); depois.textContent = campo.value.slice(onde);
      eco.scrollLeft = campo.scrollLeft;
      // os olhos acompanham a ponta do que se digita
      this.janela.style.setProperty('--olhar', String(Math.min(1, onde / 26) * 2 - 1));
    };
    campo.addEventListener('input', () => { ecoar(); this.som('tecla'); if (this.janela.dataset.cara === 'nega') this.cara('calma'); });
    for (const ev of ['focus', 'click', 'keydown', 'keyup', 'select', 'scroll'] as const) campo.addEventListener(ev, () => requestAnimationFrame(ecoar));
    ecoar();
    this.el('.linha').addEventListener('submit', (e) => { e.preventDefault(); void this.conferir(campo); });
    this.janela.querySelector('.desfazer')?.addEventListener('click', (e) => { e.stopPropagation(); this.perguntarSeDesfaz(); });
    // no celular o teclado só abre quando se toca no campo: ele taparia o cadeado logo na chegada
    if (matchMedia('(hover: hover)').matches) campo.focus({ preventScroll: true });
    void (async () => {
      for (const [i, f] of falas.entries()) { if (i) await this.espera(620); if (!this.viva || !this.janela.contains(campo)) return; await this.dizer(this.el('.fala'), f); }
    })();
  }

  private async conferir(campo: HTMLInputElement): Promise<void> {
    const texto = campo.value.trim();
    if (this.ocupado || !texto) return;
    this.ocupado = true; campo.readOnly = true; this.cara('pensa'); this.som('radioLiga');
    void this.dizer(this.el('.fala'), 'Conferindo…');
    let r: RespostaDoCofre | null = null;
    try { [r] = await Promise.all([this.cofre.tentar(texto), this.espera(1000)]); } catch { /* o navegador não fez a conta */ }
    this.ocupado = false;
    if (!this.viva) return;
    if (r?.tipo === 'certo') { this.mostrar(r); return; }
    campo.readOnly = false; this.cara('nega'); this.som('errou');
    void this.dizer(this.el('.fala'), !r ? 'Este navegador não conseguiu conferir. Abra o jogo pelo link de sempre.' : r.tipo === 'usado' ? 'Esse já foi: não falta nada dele nesta conta.' : ERROS[this.erros++ % ERROS.length]);
    // o que se digitar agora entra no lugar do errado (o campo não perdeu o foco: no celular o teclado continua aberto)
    if (matchMedia('(hover: hover)').matches) campo.focus({ preventScroll: true });
    campo.setSelectionRange(0, campo.value.length);
  }

  // ------------------------------------------------------------------ o código certo

  private mostrar(r: Extract<RespostaDoCofre, { tipo: 'certo' }>): void {
    this.cara('abre'); this.som('luzesAcendendo');
    this.el('.conversa').innerHTML = `
      <h3><span>${r.icone}</span> ${escapar(r.nome)}</h3>
      <p class="fala">${escapar(r.frase)}</p>
      <ul>${r.entregas.map((e, i) => `<li style="--i:${i}"><span class="icone-da-entrega">${e.icone}</span><span>${escapar(e.texto)}</span><b aria-hidden="true">✓</b></li>`).join('')}</ul>
      <div class="barra" aria-hidden="true"><i></i></div>
      <div class="botoes"><button type="button" class="sim">Pode fazer</button><button type="button" class="nao">Agora não</button></div>`;
    this.el('.nao').addEventListener('click', (e) => { e.stopPropagation(); this.som('menu'); this.pedir(['Tudo bem. Ninguém viu nada.']); });
    this.el('.sim').addEventListener('click', (e) => { e.stopPropagation(); void this.entregar(r); });
    this.el<HTMLButtonElement>('.sim').focus({ preventScroll: true });
  }

  private async entregar(r: Extract<RespostaDoCofre, { tipo: 'certo' }>): Promise<void> {
    if (this.ocupado) return;
    this.ocupado = true;
    const botoes = this.el('.botoes'), fala = this.el('.fala');
    botoes.classList.add('sumiu');
    // o save muda antes da animação: fechar a página no meio não perde nada
    if (!r.usar()) {
      this.ocupado = false; botoes.classList.remove('sumiu'); this.cara('nega'); this.som('errou');
      void this.dizer(fala, 'Sem espaço no navegador para guardar uma cópia antes. Não mexi em nada.');
      return;
    }
    this.usou = true;
    const linhas = [...this.janela.querySelectorAll<HTMLElement>('li')], barra = this.el('.barra i');
    this.el('.barra').classList.add('anda');
    for (const [i, li] of linhas.entries()) {
      await this.espera(PASSO);
      if (!this.viva) return;
      li.classList.add('foi'); barra.style.transform = `scaleX(${(i + 1) / linhas.length})`; this.som('escolha');
      if (li.offsetTop + li.offsetHeight > li.parentElement!.scrollTop + li.parentElement!.clientHeight) li.parentElement!.scrollTop = li.offsetTop;
    }
    await this.espera(PASSO);
    this.ocupado = false;
    if (!this.viva) return;
    this.som('memoria'); this.janela.classList.add('pronto');
    void this.dizer(fala, 'Pronto! E você não viu nada aqui.');
    botoes.innerHTML = '<button type="button" class="sim">Voltar pro quarto</button>'; botoes.classList.remove('sumiu');
    this.el('.sim').addEventListener('click', (e) => { e.stopPropagation(); this.sair.terminar(); });
    this.el<HTMLButtonElement>('.sim').focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ voltar atrás

  private perguntarSeDesfaz(): void {
    const u = this.cofre.ultimo();
    if (!u) { this.pedir(COMECO); return; }
    const d = new Date(u.quando), dia = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    this.cara('calma'); this.som('menu');
    this.el('.conversa').innerHTML = `
      <h3>Desfazer “${escapar(u.nome)}”?</h3>
      <p class="fala">O jogo volta a ser como era em ${dia}, às ${hora}. O que foi jogado depois disso também some. Se a conta perguntar, escolha o progresso deste aparelho.</p>
      <div class="botoes"><button type="button" class="nao">Deixar como está</button><button type="button" class="sim perigo">Desfazer</button></div>`;
    this.el('.nao').addEventListener('click', (e) => { e.stopPropagation(); this.som('menu'); this.pedir(['Melhor assim. Quer tentar outro código?']); });
    this.el('.perigo').addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.ocupado) return;
      if (!this.cofre.desfazer()) { this.cara('nega'); this.som('errou'); void this.dizer(this.el('.fala'), 'Não consegui voltar. O jogo continua como está.'); return; }
      this.ocupado = true; this.cara('pensa'); this.som('confirma'); this.el('.botoes').classList.add('sumiu'); void this.dizer(this.el('.fala'), 'Voltando no tempo…');
    });
    this.el<HTMLButtonElement>('.nao').focus({ preventScroll: true });
  }
}
