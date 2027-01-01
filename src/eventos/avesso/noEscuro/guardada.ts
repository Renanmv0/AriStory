import type { GameAPI } from '../../../core/types';
import { diaDoOfuro } from '../../chales/ofuro/guardada';

/** O QUE A CACHOEIRA NO ESCURO GUARDA no save: o recorde, quantas descidas, e o dia em que a missão saiu */
export const RECORDE_DO_ESCURO = 'escuro.recorde', DESCIDAS = 'escuro.descidas', MISSAO_DO_ESCURO = 'escuro.missao', /** já foi até o fim uma vez, como quer que tenha sido (a pérola da etapa 6) */ CHEGOU_AO_FIM = 'avesso:fim-do-escuro';
type Save = Pick<GameAPI, 'stat'>;
export const missaoDoEscuroFeita = (g: Save): boolean => g.stat(MISSAO_DO_ESCURO) === diaDoOfuro();
