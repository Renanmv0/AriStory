import './tecladoDoOrelhao.css';

/**
 * O TECLADO DO ORELHÃO: a frente do telefone na tela. Digita-se qualquer número (até `MAXIMO` teclas), conserta-se no
 * "Apagar", e só o "Ligar" confirma. `Desligar` (ou Escape) põe o fone no gancho. As letras das teclas são as de telefone de
 * verdade, porque há número que se descobre por palavra. Do lado, os rabiscos da parede: SÓ o que já foi achado,
 * e nem o papel existe antes do primeiro acerto (o Renan: "mais misterioso") — nada na tela diz que há segredo, nem quantos.
 *
 * Quem sabe o que cada número faz é `eventos/aeroporto/orelhao.ts`; aqui só se digita.
 */
const TECLAS: ReadonlyArray<readonly [string, string]> = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', ''], ['#', '']];
const MAXIMO = 11;
export const ORDEM_DAS_TECLAS = '0123456789*#';

export interface Rabisco { numero: string; texto: string; /** acabou de ser achado: aparece sendo escrito */ novo?: boolean; /** alguém passou um risco por cima */ riscado?: boolean }
export interface Orelhao { rabiscos: readonly Rabisco[]; /** o som de cada tecla */ aoTeclar(tecla: string): void; aoApagar(): void }

/** abre o teclado; resolve com o número confirmado, ou `null` se desligaram */
export function discarNoOrelhao(o: Orelhao): Promise<string | null> {
  return new Promise((pronto) => {
    const antes = document.activeElement, raiz = document.createElement('section');
    raiz.className = 'orelhao-tela'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', 'O teclado do orelhão');
    raiz.innerHTML = `<div class="ot-fone">
      <div class="ot-visor"><span class="ot-numero" aria-live="polite"></span><small></small></div>
      <div class="ot-teclas">${TECLAS.map(([n, l]) => `<button type="button" data-n="${n}" aria-label="${n}${l ? ` ${l}` : ''}"><b>${n}</b><i>${l}</i></button>`).join('')}</div>
      <div class="ot-acoes"><button type="button" data-a="desligar">Desligar</button><button type="button" data-a="apagar">⌫ Apagar</button><button type="button" data-a="ligar">📞 Ligar</button></div>
    </div><aside class="ot-parede"><h3>Rabiscos na parede</h3><ul></ul></aside>`;
    if (!o.rabiscos.length) raiz.querySelector('.ot-parede')!.remove(); const lista = raiz.querySelector('ul') ?? document.createElement('ul');
    for (const r of o.rabiscos) { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = r.numero; s.textContent = r.texto; if (r.novo) li.className = 'novo'; else if (r.riscado) li.className = 'riscado'; li.append(b, s); lista.append(li); }
    const visor = raiz.querySelector('.ot-numero')!, dica = raiz.querySelector('small')!, ligar = raiz.querySelector<HTMLButtonElement>('[data-a="ligar"]')!, apagar = raiz.querySelector<HTMLButtonElement>('[data-a="apagar"]')!;
    let numero = '', fechado = false;
    const pintar = (): void => { visor.textContent = numero; dica.textContent = numero ? '' : 'Disque um número'; ligar.disabled = apagar.disabled = !numero; };
    const teclar = (n: string): void => {
      const b = raiz.querySelector(`[data-n="${n === '*' ? '\\*' : n === '#' ? '\\#' : n}"]`); b?.classList.remove('bateu'); void (b as HTMLElement | null)?.offsetWidth; b?.classList.add('bateu');
      o.aoTeclar(n); if (numero.length < MAXIMO) numero += n; pintar();
    };
    const tirar = (): void => { if (!numero) return; numero = numero.slice(0, -1); o.aoApagar(); pintar(); };
    const fechar = (v: string | null): void => {
      if (fechado) return; fechado = true; window.removeEventListener('keydown', tecla, true); raiz.remove(); document.body.classList.remove('no-orelhao');
      if (antes instanceof HTMLElement && antes.isConnected) antes.focus({ preventScroll: true }); pronto(v);
    };
    // na CAPTURA da janela: com o telefone na mão, nenhuma tecla do jogo anda, abre o diário nem troca de personagem
    const tecla = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; e.stopImmediatePropagation(); if (e.key === 'Tab') return;
      const noBotao = (document.activeElement as HTMLElement | null)?.closest?.('.orelhao-tela button[data-a]');
      if ((e.key === 'Enter' || e.key === ' ') && noBotao) return;
      e.preventDefault(); if (/^[0-9*#]$/.test(e.key)) teclar(e.key); else if (e.key === 'Backspace') tirar(); else if (e.key === 'Enter' && numero && !e.repeat) fechar(numero); else if (e.key === 'Escape') fechar(null);
    };
    raiz.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.n) teclar(b.dataset.n); else if (b.dataset.a === 'apagar') tirar(); else if (b.dataset.a === 'ligar') { if (numero) fechar(numero); } else fechar(null);
    });
    window.addEventListener('keydown', tecla, true); document.body.append(raiz); document.body.classList.add('no-orelhao'); pintar();
  });
}
