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
export type FiguraDaPrimeiraLeva =
  | 'pelusa' | 'walter' | 'cookie' | 'jean-luc' | 'josefina' | 'capy' | 'gravetinho' | 'pibble'
  | 'casquinha' | 'bebito' | 'meio-coracao' | 'cogumelo' | 'chave-do-chale';
/** a segunda leva, pedida por ele: "um do cinnamorol, um de frisbee e vários outros que façam referências a outras coisas do jogo" */
export type CoisaDoJogo =
  | 'cinnamoroll' | 'frisbee' | 'roda-gigante' | 'patim' | 'xadrez' | 'barraca' | 'vaga-lumes' | 'radinho' | 'abobora'
  | 'arepita' | 'brigadeiro' | 'aviao' | 'orelhao' | 'six-seven';
export type FiguraDoChaveiro = FiguraDaPrimeiraLeva | CoisaDoJogo;

export interface FichaDeChaveiro {
  readonly id: string;
  readonly figura: FiguraDoChaveiro;
  readonly nome: string;
  readonly raridade: RaridadeDoChaveiro;
}

type Linha = readonly [figura: FiguraDoChaveiro, comum: string, rara: string, dourada: string];
const PERSONAGENS: readonly Linha[] = [
  ['pelusa', 'Pelusa', 'Pelusa de gravatinha', 'Pelusa de ouro'],
  ['walter', 'Walter', 'Walter cozinheiro', 'Walter de ouro'],
  ['cookie', 'Cookie', 'Cookie com o bilhete', 'Cookie de ouro'],
  ['jean-luc', 'Jean-Luc', 'Jean-Luc campeão', 'Jean-Luc de ouro'],
  ['josefina', 'Josefina', 'Josefina com o regador', 'Josefina de ouro'],
  ['capy', 'Capy', 'Capy de unicórnio', 'Capy de ouro'],
  ['gravetinho', 'Gravetinho', 'Gravetinho no serviço', 'Gravetinho de ouro'],
  ['pibble', 'Pibble', 'Pibble no banho', 'Pibble de ouro'],
  ['cinnamoroll', 'Cinnamoroll', 'Cinnamoroll na nuvem', 'Cinnamoroll de ouro'],
];
const COISAS_NOSSAS: readonly Linha[] = [
  ['casquinha', 'Casquinha', 'Casquinha de três bolas', 'Casquinha de ouro'],
  ['bebito', 'Bebito Mobile', 'Bebito Mobile com laço', 'Bebito Mobile de ouro'],
  ['meio-coracao', 'Metade do coração', 'Metade com a inicial', 'Metade de ouro'],
  ['cogumelo', 'Cogumelo', 'Cogumelo que acende', 'Cogumelo de ouro'],
  ['frisbee', 'Frisbee', 'Frisbee de asas', 'Frisbee de ouro'],
  ['roda-gigante', 'Roda gigante', 'Roda gigante acesa', 'Roda gigante de ouro'],
  ['patim', 'Patim', 'Patim de gelo', 'Patim de ouro'],
  ['xadrez', 'Peão', 'Cavalo da Estella', 'Cavalo de ouro'],
  ['barraca', 'Barraca', 'Barraca de noite', 'Barraca de ouro'],
  ['vaga-lumes', 'Pote de vaga-lumes', 'Pote com coração', 'Pote de ouro'],
  ['radinho', 'Radinho', 'Radinho tocando', 'Radinho de ouro'],
  ['abobora', 'Abóbora', 'Abóbora de chapéu', 'Abóbora de ouro'],
  ['arepita', 'Arepita', 'Arepita com bandeirinha', 'Arepita de ouro'],
  ['brigadeiro', 'Brigadeiro', 'Beijinho', 'Brigadeiro de ouro'],
  ['aviao', 'Avião da WMB', 'Avião nas nuvens', 'Avião de ouro'],
  ['orelhao', 'Orelhão', 'Orelhão tocando', 'Orelhão de ouro'],
  ['six-seven', 'Six seven', 'Six seven do Gatito', 'Six seven de ouro'],
];
const FIGURAS: readonly Linha[] = [...PERSONAGENS, ...COISAS_NOSSAS];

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

export interface FiguraDaColecao { figura: FiguraDoChaveiro; fichas: readonly FichaDeChaveiro[] }
const daColecao = (figura: FiguraDoChaveiro): FiguraDaColecao => ({ figura, fichas: CHAVEIROS.filter((c) => c.figura === figura) });
/** as figuras na ordem do painel e do mural, por assunto; a secreta fecha a conta */
export const COLECAO: ReadonlyArray<{ titulo: string; figuras: readonly FiguraDaColecao[] }> = [
  { titulo: 'A turma', figuras: PERSONAGENS.map(([f]) => daColecao(f)) },
  { titulo: 'As nossas coisas', figuras: COISAS_NOSSAS.map(([f]) => daColecao(f)) },
  { titulo: 'O segredo', figuras: [daColecao('chave-do-chale')] },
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
