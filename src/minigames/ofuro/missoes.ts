import { sorteio, type Ofuro } from './index';

/** A MISSÃO DO DIA do Ofurô Lotado: uma por dia, a mesma para os dois, cumprida DENTRO de uma partida */
export interface MissaoDoOfuro { id: string; texto: string; meta: number; quanto: (j: Ofuro) => number }
const fez = (n: number) => (j: Ofuro): number => j.contas.porNivel[n];
const MISSOES: readonly MissaoDoOfuro[] = [
  { id: 'josefinas', texto: 'Juntar oito Josefinas numa partida', meta: 8, quanto: fez(3) },
  { id: 'pibbles', texto: 'Lavar cinco Pibbles numa partida', meta: 5, quanto: fez(4) },
  { id: 'noeis', texto: 'Chamar três Noéis numa partida', meta: 3, quanto: fez(5) },
  { id: 'gatitos', texto: 'Dar banho em dois Gatitos', meta: 2, quanto: fez(6) },
  { id: 'walter', texto: 'Convidar o Walter pro ofurô', meta: 1, quanto: fez(7) },
  { id: 'sequencia', texto: 'Quatro abraços seguidos soltando um só', meta: 4, quanto: (j) => j.contas.sequencia },
  { id: 'pontos', texto: 'Passar de 500 pontos', meta: 500, quanto: (j) => j.pontos },
];
export const PREMIO_DA_MISSAO = 2;
export function missaoDoOfuro(dia: string): MissaoDoOfuro { let h = 19; for (const c of dia) h = (h * 33 + c.charCodeAt(0)) >>> 0; return MISSOES[Math.floor(sorteio(h)() * MISSOES.length)]; }
