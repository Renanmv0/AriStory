import { A_CADEIRA, ESQUISITOS, type FichaDeChaveiro, type RaridadeDoChaveiro } from '../../world/chaveirosData';

/**
 * AS CONTAS DO COGUMELÃO (`docs/O-AVESSO.md`, §11), sem three: a KOISINHA, a ficha do lado de lá, e o que um espirro dá.
 *
 * - uma koisinha vale uma cócega. Não se mistura com a ficha de madeira, e uma não compra a outra;
 * - ele PUXA para o que falta: na maioria das vezes o que voa é um que a dupla não tem;
 * - três REPETIDOS fazem ele devolver uma koisinha;
 * - os quatro do fim são os mais difíceis, e a CADEIRA é a mais difícil de todas.
 *
 * Com estes números a coleção inteira pede umas 32 koisinhas (`scripts/cogumelao.mjs` mede). Mais leve que a de cá, de propósito:
 * quem chegou até lá já juntou 127.
 */
export const ESPIRRO = { puxa: 0.56, repetidosPorKoisinha: 3, peso: { comum: 3, rara: 2, dourada: 2, secreta: 0.9 } as Record<RaridadeDoChaveiro, number>, cadeira: 0.35 } as const;
/** quantas koisinhas cada coisa dá */
export interface ContasDoAvesso { koisinhas: number; /** quantas cócegas já foram */ cocegas: number; /** os repetidos guardados para a próxima devolução (0 a 2) */ repetidos: number; /** o dia (AAAA-MM-DD) da última koisinha da casa */ dia: string }
export const contasNovas = (): ContasDoAvesso => ({ koisinhas: 0, cocegas: 0, repetidos: 0, dia: '' });
export interface OQueEspirrou { id: string; raridade: RaridadeDoChaveiro; novo: boolean; /** quantos repetidos ele já guarda (0 quando acabou de devolver) */ repetidos: number; /** devolveu uma koisinha agora */ devolveu: boolean }

const pesoDe = (c: FichaDeChaveiro): number => (c.id === A_CADEIRA ? ESPIRRO.cadeira : ESPIRRO.peso[c.raridade]);
function sortear(de: readonly FichaDeChaveiro[], acaso: () => number): FichaDeChaveiro { let q = acaso() * de.reduce((s, c) => s + pesoDe(c), 0); for (const c of de) { q -= pesoDe(c); if (q < 0) return c; } return de[de.length - 1]; }

/** UMA CÓCEGA: decide o que voa e acerta as contas (`c` muda; a koisinha gasta e a coleção são de quem chama) */
export function espirrar(c: ContasDoAvesso, tem: Readonly<Record<string, number>>, acaso: () => number = Math.random): OQueEspirrou {
  const faltam = ESQUISITOS.filter((e) => !tem[e.id]), veio = sortear(faltam.length && acaso() < ESPIRRO.puxa ? faltam : ESQUISITOS, acaso), novo = !tem[veio.id]; c.cocegas++; let devolveu = false;
  if (!novo && ++c.repetidos >= ESPIRRO.repetidosPorKoisinha) { c.repetidos = 0; c.koisinhas = Math.min(999, c.koisinhas + 1); devolveu = true; } return { id: veio.id, raridade: veio.raridade, novo, repetidos: c.repetidos, devolveu };
}
export const esquisitosQueTem = (tem: (id: string) => number): number => ESQUISITOS.filter((e) => tem(e.id) > 0).length;

export function normalizarContasDoAvesso(cru: unknown): ContasDoAvesso | undefined {
  if (!cru || typeof cru !== 'object') return undefined; const c = cru as Partial<Record<keyof ContasDoAvesso, unknown>>, n = (v: unknown, teto: number): number => { const q = Math.floor(Number(v)); return Number.isFinite(q) ? Math.max(0, Math.min(teto, q)) : 0; };
  return { koisinhas: n(c.koisinhas, 999), cocegas: n(c.cocegas, 99999), repetidos: n(c.repetidos, ESPIRRO.repetidosPorKoisinha - 1), dia: typeof c.dia === 'string' && /^\d{4}-\d\d-\d\d$/.test(c.dia) ? c.dia : '' };
}
