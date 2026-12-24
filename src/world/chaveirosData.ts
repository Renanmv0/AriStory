/**
 * O CATÁLOGO DOS CHAVEIROS (pedido do Renan, 2026-12-24: "chaveiros que andem na nossa cintura […] teriam variações e
 * raridades que ele teria que colecionar"). Só dados, sem three: o save, o painel e o sorteio da roda d'água leem daqui;
 * o modelo de cada um mora em `world/chaveiros.ts`.
 *
 * Cada FIGURA existe em três raridades: a comum (como ela é), a rara (com um detalhe só dela) e a dourada. Fora disso há
 * UM secreto, a chave do chalé especial. Figura nova = uma linha aqui e uma função de modelo lá.
 *
 * Os nomes são provisórios: quem decide é o Renan.
 */
export type RaridadeDoChaveiro = 'comum' | 'rara' | 'dourada' | 'secreta';
export type FiguraDoChaveiro =
  | 'pelusa' | 'walter' | 'cookie' | 'jean-luc' | 'josefina' | 'capy' | 'gravetinho' | 'pibble'
  | 'casquinha' | 'bebito' | 'meio-coracao' | 'cogumelo' | 'chave-do-chale';

export interface FichaDeChaveiro {
  readonly id: string;
  readonly figura: FiguraDoChaveiro;
  readonly nome: string;
  readonly raridade: RaridadeDoChaveiro;
}

/** figura, nome da comum, nome da rara, nome da dourada */
const FIGURAS: ReadonlyArray<readonly [FiguraDoChaveiro, string, string, string]> = [
  ['pelusa', 'Pelusa', 'Pelusa de gravatinha', 'Pelusa de ouro'],
  ['walter', 'Walter', 'Walter cozinheiro', 'Walter de ouro'],
  ['cookie', 'Cookie', 'Cookie com o bilhete', 'Cookie de ouro'],
  ['jean-luc', 'Jean-Luc', 'Jean-Luc campeão', 'Jean-Luc de ouro'],
  ['josefina', 'Josefina', 'Josefina com o regador', 'Josefina de ouro'],
  ['capy', 'Capy', 'Capy na boia', 'Capy de ouro'],
  ['gravetinho', 'Gravetinho', 'Gravetinho no serviço', 'Gravetinho de ouro'],
  ['pibble', 'Pibble', 'Pibble no banho', 'Pibble de ouro'],
  ['casquinha', 'Casquinha', 'Casquinha de três bolas', 'Casquinha de ouro'],
  ['bebito', 'Bebito Mobile', 'Bebito Mobile com laço', 'Bebito Mobile de ouro'],
  ['meio-coracao', 'Metade do coração', 'Metade com a inicial', 'Metade de ouro'],
  ['cogumelo', 'Cogumelo', 'Cogumelo que acende', 'Cogumelo de ouro'],
];

export const CHAVEIROS: readonly FichaDeChaveiro[] = [
  ...FIGURAS.flatMap(([figura, comum, rara, dourada]): FichaDeChaveiro[] => [
    { id: figura, figura, nome: comum, raridade: 'comum' },
    { id: `${figura}-raro`, figura, nome: rara, raridade: 'rara' },
    { id: `${figura}-dourado`, figura, nome: dourada, raridade: 'dourada' },
  ]),
  { id: 'chave-do-chale', figura: 'chave-do-chale', nome: 'A chave do chalé', raridade: 'secreta' },
];

export const CHAVE_DO_CHALE = 'chave-do-chale';

const POR_ID = new Map(CHAVEIROS.map((c) => [c.id, c]));
export function chaveiroPorId(id: string | null | undefined): FichaDeChaveiro | null {
  return (id && POR_ID.get(id)) || null;
}

/** as figuras na ordem do painel, cada uma com as suas fichas */
export const COLECAO: ReadonlyArray<{ figura: FiguraDoChaveiro; fichas: readonly FichaDeChaveiro[] }> = [
  ...FIGURAS.map(([figura]) => ({ figura, fichas: CHAVEIROS.filter((c) => c.figura === figura) })),
  { figura: 'chave-do-chale', fichas: CHAVEIROS.filter((c) => c.figura === 'chave-do-chale') },
];

export const NOME_DA_RARIDADE: Record<RaridadeDoChaveiro, string> = {
  comum: 'comum', rara: 'rara', dourada: 'dourada', secreta: 'secreta',
};

// ------------------------------------------------------------------ no save

/** a coleção é do CASAL (quantos de cada); o que está pendurado é de cada um */
export interface ChaveirosNoSave {
  tem: Record<string, number>;
  usa: Record<string, string>;
}

/** save de antes dos chaveiros, ou mexido à mão: só id que existe e número inteiro; vazio vira `undefined` */
export function normalizarChaveiros(cru: unknown): ChaveirosNoSave | undefined {
  if (!cru || typeof cru !== 'object') return undefined;
  const { tem, usa } = cru as Partial<ChaveirosNoSave>;
  const fora: ChaveirosNoSave = { tem: {}, usa: {} };
  if (tem && typeof tem === 'object') {
    for (const [id, n] of Object.entries(tem)) {
      const v = Math.floor(Number(n));
      if (POR_ID.has(id) && v >= 1) fora.tem[id] = Math.min(v, 999);
    }
  }
  if (usa && typeof usa === 'object') {
    for (const [quem, id] of Object.entries(usa)) if (typeof id === 'string' && fora.tem[id]) fora.usa[quem] = id;
  }
  return Object.keys(fora.tem).length ? fora : undefined;
}
