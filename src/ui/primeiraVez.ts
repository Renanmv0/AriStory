/**
 * A FRASE DE AJUDA SÓ APARECE NA PRIMEIRA VISITA (`docs/REVISAO-DAS-TELAS.md`): cada tela pergunta `jaSabe` e avisa `aprendeu`
 * quando a pessoa fez a coisa. É do APARELHO, e não do progresso: fica fora do save.
 */
const CHAVE = 'aristory.dicas';
const ler = (): string[] => { try { return JSON.parse(localStorage.getItem(CHAVE) ?? '[]') as string[]; } catch { return []; } };
export const jaSabe = (tela: string): boolean => ler().includes(tela);
export function aprendeu(tela: string): void {
  const sabe = ler(); if (sabe.includes(tela)) return;
  try { localStorage.setItem(CHAVE, JSON.stringify([...sabe, tela])); } catch { /* navegador sem lugar: a frase continua aparecendo */ }
}

/** as explicações abertas ou fechadas nesta visita ao jogo (o painel se redesenha a cada compra, e ela não pode abrir sozinha) */
const abertas = new Map<string, boolean>();
/**
 * A EXPLICAÇÃO DE UMA TELA (como se paga, onde chega): aberta na primeira visita e, dali em diante, dobrada num "Como funciona" que
 * se abre com um toque. O HTML já vem pronto para entrar no painel.
 */
export function ajudaDaTela(tela: string, html: string): string {
  const aberta = abertas.get(tela) ?? !jaSabe(tela);
  abertas.set(tela, aberta);
  aprendeu(tela);
  return `<details class="ajuda-da-tela" data-ajuda="${tela}"${aberta ? ' open' : ''}><summary>Como funciona</summary><p>${html}</p></details>`;
}
// (o `toggle` não sobe: escuta-se na descida)
if (typeof document !== 'undefined') document.addEventListener('toggle', (e) => {
  const d = e.target as HTMLDetailsElement; if (d.dataset?.ajuda) abertas.set(d.dataset.ajuda, d.open);
}, true);
