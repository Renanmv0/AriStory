import { sorteio } from '../ofuro';
import type { OfuroVazio } from './index';

/** A MISSÃO DO DIA do Ofurô Vazio: uma por dia, a mesma para os dois, cumprida dentro de uma partida */
export interface MissaoDoVazio { id: string; texto: string; /** como a caderneta de lá escreve: "O que não fazer" */ nao: string; /** o hóspede dela, para o retrato */ quem?: number; meta: number; quanto: (j: OfuroVazio) => number }
const MISSOES: readonly MissaoDoVazio[] = [
  { id: 'duas', texto: 'Esvaziar duas tinas', nao: 'Não esvaziar duas tinas', meta: 2, quanto: (j) => j.tinas }, { id: 'tres', texto: 'Esvaziar três tinas', nao: 'Não esvaziar três tinas', meta: 3, quanto: (j) => j.tinas },
  { id: 'pof', texto: 'Mandar dez patinhos embora', nao: 'Não mandar dez patinhos embora', quem: 0, meta: 10, quanto: (j) => j.contas.pofs * 2 }, { id: 'seguidos', texto: 'Três abraços seguidos soltando um só', nao: 'Não conseguir três abraços soltando um só', meta: 3, quanto: (j) => j.contas.sequencia },
  { id: 'cabeca', texto: 'Pegar três koisinhas das testas', nao: 'Não pegar três koisinhas das testas', meta: 3, quanto: (j) => j.contas.koisinhas }, { id: 'grandes', texto: 'Encolher quatro dos grandes (do Noel em diante)', nao: 'Não encolher quatro dos grandes (do Noel em diante)', quem: 5, meta: 4, quanto: (j) => j.contas.grandes },
];
export const PREMIO_DA_MISSAO_DE_LA = 2;
export function missaoDoVazio(dia: string): MissaoDoVazio { let h = 53; for (const c of dia) h = (h * 33 + c.charCodeAt(0)) >>> 0; return MISSOES[Math.floor(sorteio(h)() * MISSOES.length)]; }
