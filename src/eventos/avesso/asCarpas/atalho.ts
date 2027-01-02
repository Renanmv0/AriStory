import type { GameAPI } from '../../../core/types';
import { DUAS_CARPAS } from '../../../world/chaveirosData';
import { FOI_AO_AVESSO, QUADRO_COMPLETO } from '../../Avesso';
import { CENA_DO_AVESSO, RODA_FECHADA, RODA_FUGIU } from '../fase';
import { ACORDOU, CENA_DO_CHALE, COLHERAM, CONTA_FECHADA, DEIXARAM, DIA_DO_FIM, ENTRARAM, FICARAM, FIM_DO_AVESSO, FINS, LERAM, LUA_CHEIA, MERGULHOU, MOTIVO, OUVIRAM, PEGOU, SENTARAM, PEROLAS, POSTAL, RESORT, UM_A_MAIS, VIRAM_A_CHAVE, VIRAM_A_LUA, XICARA_FRIA } from './passos';

/**
 * `?aeroporto&chales&avesso&chaveiros&semChegada&fim=<passo>`: o final da Villa Koisa a partir de um ponto (o que vem antes já feito, o que
 * vem depois por fazer), para testar sem jogar tudo de novo. Devolve a cena em que aquele passo acontece.
 */
type Marca = readonly [flags: readonly string[], perolas: number, jogos: number];
const FILA: ReadonlyArray<readonly [string, string, Marca]> = [
  ['papel', CENA_DO_AVESSO, [[], 0, 0]], ['lua', CENA_DO_AVESSO, [[LERAM], 0, 0]], ['perola1', CENA_DO_AVESSO, [[VIRAM_A_LUA], 0, 1]], ['porta', CENA_DO_AVESSO, [[], 1, 1]], ['xicara', CENA_DO_AVESSO, [[OUVIRAM], 1, 1]], ['degrau', CENA_DO_AVESSO, [[COLHERAM], 1, 1]], ['costas', CENA_DO_AVESSO, [[DEIXARAM], 1, 1]],
  ['perola2', CENA_DO_AVESSO, [[PEGOU], 1, 2]], ['varanda', CENA_DO_AVESSO, [[], 2, 2]], ['perola3', CENA_DO_AVESSO, [[FICARAM], 2, 3]], ['fonte', RESORT, [[], 3, 3]], ['levar', RESORT, [[ACORDOU], 3, 3]], ['reencontro', CENA_DO_AVESSO, [[MERGULHOU], 3, 3]],
  ['chale', CENA_DO_AVESSO, [[LUA_CHEIA], 3, 3]], ['chave', CENA_DO_CHALE, [[ENTRARAM], 3, 3]], ['motivo', CENA_DO_AVESSO, [[VIRAM_A_CHAVE], 3, 3]], ['voltar', RESORT, [[MOTIVO], 3, 3]], ['pegadas', RESORT, [[UM_A_MAIS], 3, 3]], ['caramelo', RESORT, [[CONTA_FECHADA], 3, 3]], ['postal', RESORT, [[FIM_DO_AVESSO], 3, 3]], ['depois', CENA_DO_AVESSO, [[POSTAL], 3, 3]],
];
export function irAoPasso(g: GameAPI, passo: string): string | null {
  const i = FILA.findIndex(([q]) => q === passo); if (i < 0) return null; g.setFlag(RODA_FUGIU); g.setFlag(RODA_FECHADA); g.setFlag(FOI_AO_AVESSO); g.setFlag(QUADRO_COMPLETO); for (const f of [XICARA_FRIA, SENTARAM]) g.setFlag(f, false);
  FILA.forEach(([, , [flags]], n) => { for (const f of flags) g.setFlag(f, n <= i); }); const [, cena, [, perolas, jogos]] = FILA[i]; if (i >= FILA.findIndex(([q]) => q === 'chale') && !g.quantosChaveiros(DUAS_CARPAS)) { g.ganharChaveiro(DUAS_CARPAS); g.ganharChaveiro(DUAS_CARPAS); } g.bump(PEROLAS, perolas - g.stat(PEROLAS)); FINS.forEach((f, n) => g.setFlag(f, n < jogos)); if (i < 20) g.bump(DIA_DO_FIM, -g.stat(DIA_DO_FIM)); return cena;
}
