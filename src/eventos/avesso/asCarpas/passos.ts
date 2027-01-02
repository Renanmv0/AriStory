import type { GameAPI } from '../../../core/types';
import type { LembreteDoDiario } from '../../../ui/Ui';
import { NOME_DO_RESORT } from '../../../world/chales/nome';
import { JA_TOCOU } from '../../../minigames/ofuroVazio/marca';
import { avessoNestaPagina } from '../../Avesso';
import { rodaInteira } from '../fase';

/**
 * EM QUE PÉ ESTÁ O FINAL (`docs/O-AVESSO.md`, §9 e §10): a carpa que guarda o lugar da outra, a porta do último chalé, a Lurdes, a lua
 * cheia, a chave e quem fechou a conta. Tudo no save, passo por passo, e sempre crescendo: dá para sair e recarregar em qualquer ponto.
 *
 * O que o hóspede é, o jogo nunca diz. Aqui também não: está no documento.
 */
type Save = Pick<GameAPI, 'flag' | 'stat'>;
export const CENA_DO_CHALE = 'ultimo-chale', VILLA = 'villa-do-avesso', RESORT = 'chales';
export const LERAM = 'avesso:papel-molhado', VIRAM_A_LUA = 'avesso:guarda-o-lugar', /** quantas já subiram (0 a 3) */ PEROLAS = 'avesso:perolas',
  OUVIRAM = 'avesso:porta-clec', COLHERAM = 'avesso:xicara-colhida', DEIXARAM = 'avesso:xicara-no-degrau', PEGOU = 'avesso:xicara-pegou', FICARAM = 'avesso:porta-ficaram', /** sentaram na varanda e levantaram antes de ele sossegar */ SENTARAM = 'avesso:porta-sentaram',
  ACORDOU = 'avesso:lurdes-acordou', MERGULHOU = 'avesso:lurdes-mergulhou', LUA_CHEIA = 'avesso:lua-cheia', ENTRARAM = 'avesso:no-ultimo-chale', VIRAM_A_CHAVE = 'avesso:viram-a-chave', MOTIVO = 'avesso:motivo-da-saida',
  UM_A_MAIS = 'avesso:um-a-mais', CONTA_FECHADA = 'avesso:conta-fechada', FIM_DO_AVESSO = 'avesso:fim', DIA_DO_FIM = 'avesso:dia-do-fim', POSTAL = 'avesso:postal', XICARA_FRIA = 'avesso:xicara-fria';
/** a primeira vez que cada minigame de lá chegou ao fim, como quer que tenha sido */
export const FINS = [JA_TOCOU, 'avesso:fim-do-escuro', 'avesso:fim-da-danca'] as const;
const JOGOS = ['o Ofurô Vazio', 'a Cachoeira no Escuro', 'a Pescaria que Dança'] as const;

export type Passo = 'papel' | 'lua' | 'perola' | 'porta' | 'xicara' | 'degrau' | 'costas' | 'varanda' | 'fonte' | 'levar' | 'reencontro' | 'chale' | 'chave' | 'motivo' | 'voltar' | 'pegadas' | 'caramelo' | 'postal' | 'fim';
const terminou = (g: Save, i: number): boolean => g.flag(FINS[i]) || (i === 0 && (g.stat('vazio.recorde') > 0 || g.flag('avesso:ofuro-vazio')));
export const perolas = (g: Save): number => Math.min(3, g.stat(PEROLAS));
/** o que vem agora (`null`: a roda de cogumelos ainda nem fechou) */
export function passoDoFinal(g: Save): Passo | null {
  if (!rodaInteira(g)) return null; const n = perolas(g), f = (q: string): boolean => g.flag(q);
  if (f(FIM_DO_AVESSO)) return f(POSTAL) ? 'fim' : 'postal'; if (f(CONTA_FECHADA)) return 'caramelo'; if (f(UM_A_MAIS)) return 'pegadas'; if (f(MOTIVO)) return 'voltar'; if (f(VIRAM_A_CHAVE)) return 'motivo'; if (f(LUA_CHEIA)) return f(ENTRARAM) ? 'chave' : 'chale';
  if (f(MERGULHOU)) return 'reencontro'; if (f(ACORDOU)) return 'levar'; if (n >= 3) return 'fonte'; if (!f(LERAM)) return 'papel'; if (!f(VIRAM_A_LUA)) return 'lua'; if (n === 0) return 'perola';
  if (!f(PEGOU)) return f(DEIXARAM) ? 'costas' : f(COLHERAM) ? 'degrau' : f(OUVIRAM) ? 'xicara' : 'porta'; if (n === 1) return 'perola'; return f(FICARAM) ? 'perola' : 'varanda';
}
/** tem uma pérola esquentando no bolso de alguém */
export const temPerola = (g: Save): boolean => passoDoFinal(g) === 'perola' && FINS.filter((_q, i) => terminou(g, i)).length > perolas(g);
export const aLuaEncheu = (g: Save): boolean => g.flag(LUA_CHEIA);
export const acabouOAvesso = (g: Save): boolean => g.flag(FIM_DO_AVESSO);

const AGORA: ReadonlySet<Passo> = new Set(['fonte', 'levar', 'reencontro', 'pegadas', 'caramelo']);
const ou = (l: readonly string[]): string => (l.length > 1 ? `${l.slice(0, -1).join(', ')} ou ${l[l.length - 1]}` : l[0] ?? 'Mais uma');
/** o lembrete do diário e do cartãozinho, sem entregar nada antes da hora */
/** (`soAgora`: só o que está acontecendo do lado de cá, que passa na frente do pedido do dia) */
export function proximoPassoDoFinal(g: Save, cena: string, soAgora = false): LembreteDoDiario | null {
  if (!avessoNestaPagina()) return null; const p = passoDoFinal(g), la = cena === VILLA || cena === 'escritorio-do-avesso' || cena === CENA_DO_CHALE, ca = cena === RESORT; if (!p || p === 'papel' || p === 'fim' || (!la && !ca) || (soAgora && (!ca || !AGORA.has(p)))) return null;
  const passo = (titulo: string, icone: string, texto: string, curto: string): LembreteDoDiario => ({ titulo, icone, texto, curto }), T = 'Quem guarda o lugar';
  const DE_LA: Partial<Record<Passo, LembreteDoDiario>> = {
    lua: passo(T, '🌙', 'O papel molhado manda subir na ponte e olhar pra cima.', 'Olhar pra cima, na ponte'),
    perola: temPerola(g) ? passo(T, '🫧', 'Tem alguma coisa quente num bolso de vocês.', 'Ver o que esquentou no bolso') : passo(T, '🫧', `Joguem um minigame daqui sem sair no meio: ${ou(JOGOS.filter((_q, i) => !terminou(g, i)))}. Cada um deixa uma coisa no bolso de vocês.`, `Jogar os minigames: ${perolas(g)} de 3`),
    porta: passo(T, '🚪', 'Alguém está mexendo na fechadura do último chalé.', 'Ouvir a porta do último chalé'),
    xicara: passo(T, '🫖', 'O pé de xícara tem uma que vem cheia, e quente.', 'Colher a xícara quente'),
    degrau: passo(T, '🫖', 'Levem a xícara quente até o degrau do último chalé.', 'Deixar a xícara no degrau'),
    costas: passo(T, '🫖', 'Ele só sai se ninguém olhar. Deem as costas e vão andando.', 'Dar as costas e ir andando'),
    varanda: g.flag(SENTARAM) ? passo(T, '🚪', 'Ele ainda está andando lá dentro. Sentem de novo no degrau e fiquem até ele sossegar.', 'Sentar e ficar mais um pouco') : passo(T, '🚪', 'A xícara voltou pro degrau do último chalé.', 'Voltar ao último chalé'),
    chale: passo('O último chalé', '💡', 'A luz do último chalé acendeu. A porta está aberta.', 'Entrar no último chalé'),
    chave: passo('O último chalé', '🗝️', 'Tem uma chave no gancho, do lado da porta.', 'Olhar a chave do gancho'),
    motivo: passo('O último chalé', '💼', 'Tem alguém com uma prancheta no pé da varanda.', 'Sair do chalé'),
  };
  const DE_CA: Partial<Record<Passo, LembreteDoDiario>> = {
    fonte: passo('A dona carpa', '⛲', 'A fonte fica do outro lado do rio. Contem pra ela o que vocês viram.', 'Contar pra carpa da fonte'),
    levar: passo('A dona carpa', '🎏', 'Ela não lembra o caminho. Levem a Lurdes até a roda de cogumelos da mata.', 'Levar a Lurdes até a roda'),
    pegadas: passo('Um a mais', '👣', 'Tem pegadas molhadas saindo da roda. De uma pessoa só.', 'Seguir as pegadas'),
    caramelo: passo('Um a mais', '🚕', 'As pegadas continuam até o estacionamento.', 'Falar com o Caramelo do táxi'),
    postal: passo('Um a mais', '📬', 'O carteiro daqui só passa amanhã.', 'Olhar a caixinha amanhã'),
  };
  if (la) return DE_LA[p] ?? (p === 'fonte' ? passo('A dona carpa', '⛲', `Vocês conhecem aquela carpa. Ela mora numa fonte, na ${NOME_DO_RESORT}. Voltem pela roda.`, 'Voltar pela roda') : p === 'voltar' || p === 'pegadas' ? passo('O último chalé', '🍄', 'Não falta mais ninguém. Dá pra voltar pela roda.', 'Voltar pela roda') : p === 'reencontro' ? passo('A dona carpa', '🎏', 'A Lurdes já subiu. Olhem pra cima.', 'Olhar pra cima') : null);
  return DE_CA[p] ?? (p === 'reencontro' ? passo('A dona carpa', '🍄', 'A Lurdes já mergulhou. Agora são vocês.', 'Entrar na roda de cogumelos') : p === 'voltar' ? passo('Um a mais', '🍄', 'Contem os cogumelos da roda.', 'Contar os cogumelos da roda') : passo(T, '🍄', 'Do outro lado da roda de cogumelos ficou uma coisa pela metade.', 'Voltar pela roda de cogumelos'));
}
