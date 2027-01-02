import type { GameAPI } from '../../../core/types';
import { Ofuro } from '../../../minigames/ofuro';
import { PREMIO_DA_MISSAO, missaoDoOfuro } from '../../../minigames/ofuro/missoes';
import { hoje } from '../../../minigames/rodaDagua';
import type { EstadoDoMenu } from '../../../ui/menuDoOfuro';

/** O que o Ofurô Lotado guarda: as contas no save, a tina deixada no meio no aparelho, e o resumo disso tudo para o menu dele. */
export const RECORDE = 'ofuro.recorde', PARTIDAS = 'ofuro.partidas', MISSAO_FEITA = 'ofuro.missao', CONHECE = 'ofuro.maior';
const ONDE = (): string => `aristory.ofuro-no-meio${/[?&]aeroporto/.test(location.search) ? '.teste' : ''}`;
export interface TinaGuardada { tina: string; pagas: number; recorde: number; dia: number }

export const diaDoOfuro = (): number => Number(hoje().replace(/-/g, ''));
export const missaoFeitaHoje = (g: GameAPI): boolean => g.stat(MISSAO_FEITA) === diaDoOfuro();
export function tinaGuardada(): TinaGuardada | null { try { const d = JSON.parse(localStorage.getItem(ONDE()) ?? 'null') as TinaGuardada | null; return d && typeof d.tina === 'string' && Number.isFinite(d.pagas) && Number.isFinite(d.recorde) ? d : null; } catch { return null; } }
export function guardarTina(d: TinaGuardada): void { try { localStorage.setItem(ONDE(), JSON.stringify(d)); } catch { /* sem lugar para guardar: a partida só não continua depois */ } }
export function esquecerTina(): void { try { localStorage.removeItem(ONDE()); } catch { /* nada a fazer */ } }

/** o que o menu mostra; `j` é a partida aberta (sem ela, vale a tina deixada no meio) */
export function paraOMenu(g: GameAPI, aberta: { j: Ofuro; recorde: number } | null): EstadoDoMenu {
  const guardada = aberta ? null : tinaGuardada(), j = aberta?.j ?? (guardada && Ofuro.abrir(guardada.tina)), recorde = aberta?.recorde ?? guardada?.recorde ?? g.stat(RECORDE), m = missaoDoOfuro(hoje()), feita = missaoFeitaHoje(g), p = j?.premio(recorde);
  return {
    jogando: !!aberta, pontos: j ? j.pontos : null, recorde: Math.max(g.stat(RECORDE), j?.pontos ?? 0), conhece: Math.max(4, g.stat(CONHECE) - 1, j?.maior ?? 0),
    missao: { texto: m.texto, quem: m.quem, meta: m.meta, tem: feita ? m.meta : j ? Math.min(m.meta, m.quanto(j)) : 0, feita, premio: PREMIO_DA_MISSAO },
    ganhou: { cabeca: p?.cabeca ?? 0, estreias: p?.estreias ?? 0, recorde: p?.recorde ?? 0, ursos: p?.ursos ?? 0 }, temRecorde: recorde > 0,
  };
}
