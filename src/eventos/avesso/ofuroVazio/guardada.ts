import type { GameAPI } from '../../../core/types';
import { OfuroVazio, VALE } from '../../../minigames/ofuroVazio';
import { PREMIO_DA_MISSAO_DE_LA, missaoDoVazio } from '../../../minigames/ofuroVazio/missoes';
import { HOSPEDES, NOMES } from '../../../minigames/ofuro';
import { hoje } from '../../../minigames/rodaDagua';
import { retratoDaKoisinha } from '../../../ui/cartaoDaSorte';
import { comMoedaNaCabeca, retratinho, trofeu, type MenuDaTina } from '../../../ui/menuDoOfuro';
import { retratoDoAvesso } from '../../../world/avesso/ofuroVazio';
import { diaDoOfuro } from '../../chales/ofuro/guardada';

/** O que o Ofurô Vazio guarda: as contas no save, a tina deixada no meio no aparelho, e o menu dele. */
export const RECORDE = 'vazio.recorde', PARTIDAS = 'vazio.partidas', MISSAO_FEITA = 'vazio.missao';
const ONDE = 'aristory.vazio-no-meio';
export interface VazioGuardado { tina: string; pagas: number; recorde: number; dia: number }
export const missaoFeitaHoje = (g: GameAPI): boolean => g.stat(MISSAO_FEITA) === diaDoOfuro();
export function vazioGuardado(): VazioGuardado | null { try { const d = JSON.parse(localStorage.getItem(ONDE) ?? 'null') as VazioGuardado | null; return d && typeof d.tina === 'string' && Number.isFinite(d.pagas) && Number.isFinite(d.recorde) ? d : null; } catch { return null; } }
export function guardarVazio(d: VazioGuardado): void { try { localStorage.setItem(ONDE, JSON.stringify(d)); } catch { /* sem lugar para guardar: a partida só não continua depois */ } }
export function esquecerVazio(): void { try { localStorage.removeItem(ONDE); } catch { /* nada a fazer */ } }

export const tinas = (n: number): string => `${n} ${n === 1 ? 'tina vazia' : 'tinas vazias'}`;
/** do maior ao menor: quem vira quem */
function escadinha(): HTMLElement {
  const s = document.createElement('section'), t = document.createElement('h3'), f = document.createElement('div'); s.className = 'quem-entrou'; f.className = 'fila'; t.textContent = 'Cada abraço desce um'; for (let n = 7; n >= 0; n--) { const r = retratinho(retratoDoAvesso(n)) as HTMLImageElement; r.alt = NOMES[HOSPEDES[n]]; f.append(r); } s.append(t, f); return s;
}
/** o menu; `aberta` é a partida da tela (sem ela, vale a tina deixada no meio) */
export function menuDoVazio(g: GameAPI, aberta: { j: OfuroVazio; recorde: number } | null): MenuDaTina {
  const guardada = aberta ? null : vazioGuardado(), j = aberta?.j ?? (guardada && OfuroVazio.abrir(guardada.tina)), recorde = aberta?.recorde ?? guardada?.recorde ?? g.stat(RECORDE), m = missaoDoVazio(hoje()), feita = missaoFeitaHoje(g), p = j?.premio(recorde), K = retratoDaKoisinha(), H = retratoDoAvesso;
  return {
    classe: 'do-avesso', titulo: 'Ofurô Vazio', como: 'A tina já vem cheia. Dois iguais se abraçam e viram um MENOR. Dois patinhos somem. Esvaziem, e vem outra.', jogando: !!aberta, moeda: K, voltar: 'Voltar pra tina',
    missao: { texto: m.texto, retrato: m.quem === undefined ? undefined : H(m.quem), meta: m.meta, tem: feita ? m.meta : j ? Math.min(m.meta, m.quanto(j)) : 0, feita, premio: `${PREMIO_DA_MISSAO_DE_LA} koisinhas`, quantas: PREMIO_DA_MISSAO_DE_LA },
    daMoeda: { titulo: 'O que dá koisinha', linhas: [
      { img: retratinho(H(0)), texto: 'Cada tina que ficar vazia', vale: String(VALE.tina), ja: p?.tinas ?? 0 }, { img: comMoedaNaCabeca(H(4), K), texto: 'Abraçar quem está com uma koisinha na testa', vale: String(VALE.naCabeca), ja: p?.cabeca ?? 0 },
      { img: trofeu(), texto: recorde ? `Passar do recorde: ${tinas(recorde)}` : 'Bater o próprio recorde, da segunda vez em diante', vale: String(VALE.recorde), ja: p?.recorde ?? 0 } ] },
    pe: escadinha(),
    botoes: [aberta ? { texto: 'Voltar pra tina', quer: 'jogar' } : j ? { texto: 'Continuar a tina', quer: 'jogar', sub: tinas(j.tinas) } : { texto: 'Esvaziar a tina', quer: 'jogar' }, ...(!aberta && j ? [{ texto: 'Começar outra', quer: 'nova' as const }] : []), ...(aberta ? [{ texto: 'Sair do ofurô', quer: 'sair' as const, sub: 'a tina fica guardada' }] : [])],
  };
}
