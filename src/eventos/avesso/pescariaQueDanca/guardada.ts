import type { GameAPI } from '../../../core/types';
import { diaDoOfuro } from '../../chales/ofuro/guardada';

/** O QUE A PESCARIA QUE DANÇA GUARDA no save: o recorde (danças numa noite), quantas noites, e o dia em que a missão saiu */
export const RECORDE_DA_DANCA = 'danca.recorde', NOITES = 'danca.noites', MISSAO_DA_DANCA = 'danca.missao', JA_DANCOU = 'avesso:dancou', /** já foi até a última música uma vez, como quer que tenha sido (a pérola da etapa 6) */ FIM_DA_DANCA = 'avesso:fim-da-danca';
export const missaoDaDancaFeita = (g: Pick<GameAPI, 'stat'>): boolean => g.stat(MISSAO_DA_DANCA) === diaDoOfuro();
