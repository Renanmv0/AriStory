import { normalizarContasDoAvesso, type ContasDoAvesso } from '../cogumelao';
import { CHAVE_DO_CHALE, CHAVEIROS, chaveiroPorId, type RaridadeDoChaveiro, type RodaDagua } from '../../world/chaveirosData';

/**
 * AS CONTAS DA RODA D'ÁGUA (`docs/CHALES.md`), sem three: o que ela tira, as garantias, as fichas e as moedinhas.
 *
 * - a FICHA gira a roda uma vez. Vem dos minigames, e a primeira do dia é da casa;
 * - a roda PUXA para o que falta: sorteada a raridade, na maioria das vezes ela escolhe entre os que a dupla não tem;
 * - ninguém fica no azar: rara (ou melhor) a cada poucos giros, dourada a cada dez, e a chave do chalé até o quinquagésimo;
 * - o REPETIDO vira MOEDINHA (pedido do Renan: "ao pegar chaveiros repetidos, ganhamos uma outra moedinha que podemos
 *   trocar por chaveiros que ainda nao temos, mas tem que ser bastante moedinhas para trocar por um novo, ainda mais nos
 *   raros"). Junta-se bastante, e escolhe-se a sombra que se quer. A chave não se compra: é a roda que dá.
 *
 * Com estes números a primeira coleção inteira leva uns 190 giros (`scripts/roda.mjs` mede). Mudar a sorte é mudar aqui.
 *
 * SÃO DUAS RODAS (pedido do Renan, 2026-12-28: tudo na mesma "vai ficar muito difícil pegar tudo"): a do VOVÔ pesca a
 * primeira coleção e a chave do chalé; a da VOVÓ, a segunda (os do Noel, a Rubina, a Hello Kitty e o resto da turma). As
 * fichas e as moedinhas são as mesmas; as garantias são contadas em cada roda.
 */
export const SORTE = {
  /** a chance de cada raridade num giro qualquer */
  rara: 0.28, dourada: 0.1,
  /** no máximo tantos giros sem uma rara (ou melhor) e sem uma dourada */
  garanteRara: 5, garanteDourada: 10,
  /** de quantas em quantas vezes ela escolhe entre os que faltam */
  puxa: 0.6,
  /** a chave do chalé: a partir de que giro ela pode vir, com que chance, e até quando vem de certeza. Escolha do Renan
   *  (2026-12-27): era do 12º ao 30º, e dava para ganhar o prêmio mais raro numa tarde só */
  chaveDe: 25, chaveChance: 0.04, chaveAte: 50,
} as const;

/** quantas moedinhas um repetido vira, e quantas custa um que falta */
export const MOEDINHAS_DO_REPETIDO: Record<RaridadeDoChaveiro, number> = { comum: 1, rara: 3, dourada: 8, secreta: 20 };
export const PRECO_EM_MOEDINHAS: Record<RaridadeDoChaveiro, number | null> = { comum: 15, rara: 40, dourada: 90, secreta: null };

/** o que fica no save (só existe depois da primeira ficha) */
export interface RodaNoSave {
  fichas: number; moedinhas: number;
  /** quantas vezes a roda girou, e há quantos giros não vem rara nem dourada */
  giros: number; semRara: number; semDourada: number;
  /** o dia (AAAA-MM-DD) da última ficha da casa */
  dia: string;
  /** as contas da roda da vovó (só existem depois do primeiro giro nela) */
  vovo?: ContasDaRoda;
  /** as koisinhas e as cócegas do lado de lá (só existem depois da primeira) */
  avesso?: ContasDoAvesso;
}
/** o que cada roda conta por si */
export interface ContasDaRoda { giros: number; semRara: number; semDourada: number }
export const rodaNova = (): RodaNoSave => ({ fichas: 0, moedinhas: 0, giros: 0, semRara: 0, semDourada: 0, dia: '' });

export function normalizarRoda(cru: unknown): RodaNoSave | undefined {
  if (!cru || typeof cru !== 'object') return undefined;
  const c = cru as Partial<Record<keyof RodaNoSave, unknown>>, n = (v: unknown, teto: number): number => { const q = Math.floor(Number(v)); return Number.isFinite(q) ? Math.max(0, Math.min(teto, q)) : 0; };
  const v = c.vovo && typeof c.vovo === 'object' ? (c.vovo as Partial<Record<keyof ContasDaRoda, unknown>>) : null;
  const a = normalizarContasDoAvesso(c.avesso);
  return { ...(a ? { avesso: a } : {}), ...(v ? { vovo: { giros: n(v.giros, 99999), semRara: n(v.semRara, 999), semDourada: n(v.semDourada, 999) } } : {}), fichas: n(c.fichas, 999), moedinhas: n(c.moedinhas, 9999), giros: n(c.giros, 99999), semRara: n(c.semRara, 999), semDourada: n(c.semDourada, 999), dia: typeof c.dia === 'string' && /^\d{4}-\d\d-\d\d$/.test(c.dia) ? c.dia : '' };
}

/** o dia de hoje no relógio de quem joga */
export const hoje = (d = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export interface OQueSaiu { id: string; raridade: RaridadeDoChaveiro; novo: boolean; moedinhas: number }

/** quais ids de cada raridade em cada roda (a secreta fica de fora: tem a conta dela) */
const DE: Record<RodaDagua, Record<'comum' | 'rara' | 'dourada', string[]>> = { 'vovô': { comum: [], rara: [], dourada: [] }, 'vovó': { comum: [], rara: [], dourada: [] } };
for (const c of CHAVEIROS) if (c.raridade !== 'secreta' && c.roda !== 'avesso') DE[c.roda][c.raridade].push(c.id);

/**
 * UM GIRO: decide o que sai e atualiza as contas da roda (`r` muda; a ficha e a coleção são de quem chama). `tem` é a
 * coleção de agora, `acaso` devolve de 0 a 1, `qual` é a roda (a chave só sai da do vovô).
 */
export function girar(r: RodaNoSave, tem: Readonly<Record<string, number>>, acaso: () => number = Math.random, qual: RodaDagua = 'vovô'): OQueSaiu {
  const c: ContasDaRoda = qual === 'vovô' ? r : (r.vovo ??= { giros: 0, semRara: 0, semDourada: 0 });
  c.giros++; c.semRara++; c.semDourada++;
  if (qual === 'vovô' && !tem[CHAVE_DO_CHALE] && (r.giros >= SORTE.chaveAte || (r.giros >= SORTE.chaveDe && acaso() < SORTE.chaveChance))) return { id: CHAVE_DO_CHALE, raridade: 'secreta', novo: true, moedinhas: 0 };
  const sorte = acaso();
  let raridade: 'comum' | 'rara' | 'dourada' = sorte < SORTE.dourada ? 'dourada' : sorte < SORTE.dourada + SORTE.rara ? 'rara' : 'comum';
  if (c.semDourada >= SORTE.garanteDourada) raridade = 'dourada'; else if (raridade === 'comum' && c.semRara >= SORTE.garanteRara) raridade = 'rara';
  if (raridade !== 'comum') c.semRara = 0;
  if (raridade === 'dourada') c.semDourada = 0;
  const todos = DE[qual][raridade], faltam = todos.filter((id) => !tem[id]), de = faltam.length && acaso() < SORTE.puxa ? faltam : todos, id = de[Math.min(de.length - 1, Math.floor(acaso() * de.length))], novo = !tem[id];
  const moedinhas = novo ? 0 : MOEDINHAS_DO_REPETIDO[raridade];
  r.moedinhas = Math.min(9999, r.moedinhas + moedinhas);
  return { id, raridade, novo, moedinhas };
}

/** quanto custa este chaveiro em moedinhas (`null`: já é de vocês, ou não se compra) */
export function precoDe(id: string, tem: Readonly<Record<string, number>>): number | null {
  const f = chaveiroPorId(id);
  return !f || tem[id] ? null : PRECO_EM_MOEDINHAS[f.raridade];
}
