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
