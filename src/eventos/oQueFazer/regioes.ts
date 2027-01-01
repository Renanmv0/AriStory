import type { GameAPI } from '../../core/types';
import { hoje } from '../../minigames/rodaDagua';
import type { ConteudoDaCaderneta, MinigameNaCaderneta, TarefaNaCaderneta } from '../../ui/caderneta';
import { VILLA_DO_AVESSO } from './villaDoAvesso';
import { VILLA_KOI } from './villaKoi';

/**
 * O MENU DO QUE FAZER (pedido do Renan, 2026-12-29): uma caderneta por REGIÃO, com as coisas de hoje (que dão um carimbo cada) e o
 * resumo dos minigames de lá. Hoje só existe a do resort. O plano dele é escolher a região antes de abrir ("um menu onde a gente
 * selecionará a região, ou área, ou cenário"): região nova é uma ficha nova nesta lista, e a escolha entra quando houver a segunda.
 */
export interface Regiao {
  id: string; nome: string;
  /** as cenas em que o botão dela fica à vista */
  cenas: readonly string[];
  /** a cena onde dá para MOSTRAR cada lugar com a câmera */
  cenaDoMapa: string;
  aberta(g: GameAPI): boolean;
  /** quais das coisas de hoje já foram feitas (é lido o tempo todo: só contas do save) */
  feitas(g: GameAPI): readonly boolean[];
  hoje(g: GameAPI): readonly TarefaNaCaderneta[];
  minigames(g: GameAPI): readonly MinigameNaCaderneta[];
  /** a linha de "???", enquanto ela existir */
  segredo?(g: GameAPI): string | undefined;
  /** a do avesso: outras palavras, outra tinta, e a bolsa é de koisinhas */
  deLa?: { titulo: string; jogos: string; cheia: string; faltam(n: number, total: number): string; bolsa(g: GameAPI): number };
}
export const REGIOES: readonly Regiao[] = [VILLA_KOI, VILLA_DO_AVESSO];

const daCena = (g: GameAPI, cena: string): Regiao | null => REGIOES.find((r) => r.cenas.includes(cena) && r.aberta(g)) ?? null;
/** o botão do canto: quantas de quantas, só dentro da região */
export function resumoDoQueFazer(g: GameAPI, cena: string): { feitas: number; total: number } | null {
  const r = daCena(g, cena); if (!r) return null; const f = r.feitas(g); return { feitas: f.filter(Boolean).length, total: f.length };
}
export const temOQueFazer = (g: GameAPI): boolean => REGIOES.some((r) => r.aberta(g));

/** a caderneta pronta para abrir; os carimbos que ela ainda não tinha mostrado batem na hora (a conta cresce sempre, com o dia na frente) */
export function abrirOQueFazer(g: GameAPI, cena: string): ConteudoDaCaderneta | null {
  const r = daCena(g, cena) ?? REGIOES.find((q) => q.aberta(g)); if (!r) return null;
  const dia = hoje(), n = Number(dia.replace(/-/g, '')) * 100, chave = `caderneta:${r.id}`, visto = g.stat(chave), antes = visto >= n ? visto - n : 0, tarefas = r.hoje(g), agora = tarefas.reduce((m, t, i) => m | (t.feita ? 1 << i : 0), 0);
  if (n + (antes | agora) > visto) g.bump(chave, n + (antes | agora) - visto); const s = g.roda();
  return { nome: r.nome, dia, tarefas, novos: tarefas.map((_t, i) => !!(agora & ~antes & (1 << i))), minigames: r.minigames(g), segredo: r.segredo?.(g), fichas: r.deLa?.bolsa(g) ?? s.fichas, deLa: r.deLa, mostra: cena === r.cenaDoMapa };
}
