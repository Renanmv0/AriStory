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
/** a segunda coleção (2026-12-28): os do Noel, a Hello Kitty, a Rubina e o resto da turma, na roda da vovó */
export type FiguraDaTurma =
  | 'noel' | 'noel-natal' | 'noel-prova' | 'hello-kitty' | 'rubina' | 'mano' | 'estella' | 'gina' | 'gatito' | 'flynn' | 'valentina'
  | 'tia-liz' | 'luna' | 'sol' | 'estrella' | 'aquino';
/** os ESQUISITOS, a coleção do avesso (`docs/O-AVESSO.md`): os primeiros, pedido do Renan (2027-01-01) */
export type FiguraEsquisita = 'drooling-capy' | 'bunni' | 'bunni-rainha' | 'drooling-capy-bobo'
  | 'pibble-cubo' | 'casquinha-pra-cima' | 'frisbee-quadrado' | 'bebito-de-roda-quadrada' | 'seven-six' | 'cogumelo-com-joelho' | 'patinho-de-ponta-cabeca' | 'xicara-quente' | 'abobora-envergonhada' | 'chave-de-nada'
  | 'peixe-de-sapato' | 'unicornio-de-capivara' | 'cinnamoroll-de-costas' | 'gina-sem-pescoco' | 'raquete-de-boina' | 'orelhona'
  | 'koisa' | 'cadeira' | 'nada' | 'nos-dois-trocados';
export type FiguraDoChaveiro = FiguraDaPrimeiraLeva | CoisaDoJogo | FiguraDaTurma | FiguraEsquisita | 'duas-carpas';
/** quem dá a figura: a roda do vovô (a primeira coleção e a chave), a da vovó (a segunda) ou o Cogumelão do avesso, que ainda não existe */
export type RodaDoChaveiro = RodaDagua | 'avesso';
export type RodaDagua = 'vovô' | 'vovó';

export interface FichaDeChaveiro {
  readonly id: string;
  readonly figura: FiguraDoChaveiro;
  readonly nome: string;
  readonly raridade: RaridadeDoChaveiro;
  readonly roda: RodaDoChaveiro;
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
const OS_DO_NOEL: readonly Linha[] = [
  ['noel', 'Noel', 'Noel de férias', 'Noel de ouro'],
  ['noel-natal', 'Noel Papai Noel', 'Noel entalado na árvore', 'Papai Noel de ouro'],
  ['noel-prova', 'Noel de rena', 'Noel de presente', 'Rena de ouro'],
];
const AS_AMIGAS: readonly Linha[] = [
  ['rubina', 'Rubina', 'Rubina palhacinha', 'Rubina de ouro'],
  ['hello-kitty', 'Hello Kitty', 'Hello Kitty moranguinho', 'Hello Kitty de ouro'],
];
const MAIS_GENTE: readonly Linha[] = [
  ['mano', 'Mano', 'Mano patinador', 'Mano de ouro'],
  ['estella', 'Estella', 'Estella de lambreta', 'Estella de ouro'],
  ['gina', 'Gina', 'Gina do carimbo', 'Gina de ouro'],
  ['gatito', 'Gatito', 'Gatito professor', 'Gatito de ouro'],
  ['flynn', 'Flynn', 'Flynn com a bola', 'Flynn de ouro'],
  ['valentina', 'Valentina', 'Valentina na foto', 'Valentina de ouro'],
  ['tia-liz', 'Tia Liz', 'Tia Liz com a sopita', 'Tia Liz de ouro'],
  ['luna', 'Luna', 'Luna na lua', 'Luna de ouro'],
  ['sol', 'Sol', 'Sol no sol', 'Sol de ouro'],
  ['estrella', 'Estrella', 'Estrella na estrela', 'Estrella de ouro'],
  ['aquino', 'Seu Aquino', 'Seu Aquino e o Nemésio', 'Seu Aquino de ouro'],
];
const DA_VOVO_A: ReadonlySet<FiguraDoChaveiro> = new Set([...OS_DO_NOEL, ...AS_AMIGAS, ...MAIS_GENTE].map(([f]) => f));
export const rodaDaFigura = (f: FiguraDoChaveiro): RodaDoChaveiro => (DA_VOVO_A.has(f) ? 'vovó' : 'vovô');
const FIGURAS: readonly Linha[] = [...PERSONAGENS, ...COISAS_NOSSAS, ...OS_DO_NOEL, ...AS_AMIGAS, ...MAIS_GENTE];

export const CHAVEIROS: readonly FichaDeChaveiro[] = [
  ...FIGURAS.flatMap(([figura, comum, rara, dourada]): FichaDeChaveiro[] => [
    { id: figura, figura, nome: comum, raridade: 'comum', roda: rodaDaFigura(figura) },
    { id: `${figura}-raro`, figura, nome: rara, raridade: 'rara', roda: rodaDaFigura(figura) },
    { id: `${figura}-dourado`, figura, nome: dourada, raridade: 'dourada', roda: rodaDaFigura(figura) },
  ]),
  { id: 'chave-do-chale', figura: 'chave-do-chale', nome: 'A chave do chalé', raridade: 'secreta', roda: 'vovô' },
];

export const CHAVE_DO_CHALE = 'chave-do-chale';

/**
 * OS ESQUISITOS, a coleção do avesso (`docs/O-AVESSO.md`, §11), ficam FORA de `CHAVEIROS` e de `COLECAO`: nenhuma roda os dá, e o
 * quadro e a conta dos 127 não sabem deles. Cada um é uma figura só. Quem os dá é o Cogumelão. Os três graus usam as raridades
 * que já existem: `comum` é esquisito, `rara` é esquisitíssimo, e `secreta` é "o que é isso?".
 */
const DE_LA: ReadonlyArray<readonly [RaridadeDoChaveiro, ReadonlyArray<readonly [FiguraEsquisita, string]>]> = [
  ['comum', [['pibble-cubo', 'Pibble em cubo'], ['casquinha-pra-cima', 'Casquinha derretendo pra cima'], ['frisbee-quadrado', 'Frisbee quadrado'], ['bebito-de-roda-quadrada', 'Bebito de roda quadrada'], ['seven-six', 'Seven six'], ['drooling-capy', 'Drooling Capy'], ['cogumelo-com-joelho', 'Cogumelo com joelho'], ['bunni', 'Bunni'], ['patinho-de-ponta-cabeca', 'Patinho de ponta-cabeça'], ['xicara-quente', 'Xícara quente'], ['abobora-envergonhada', 'Abóbora envergonhada'], ['chave-de-nada', 'Chave que não abre nada']]],
  ['rara', [['peixe-de-sapato', 'Peixe de sapato social'], ['unicornio-de-capivara', 'Unicórnio com boia de capivara'], ['cinnamoroll-de-costas', 'Cinnamoroll de costas'], ['gina-sem-pescoco', 'Gina sem pescoço'], ['raquete-de-boina', 'Raquete de boina'], ['drooling-capy-bobo', 'Drooling Capy bobo da corte'], ['bunni-rainha', 'Bunni rainha'], ['orelhona', 'Orelhão']]],
  ['secreta', [['koisa', 'Koisa'], ['cadeira', 'Cadeira'], ['nada', 'Nada'], ['nos-dois-trocados', 'Nós dois, trocados']]],
];
export const ESQUISITOS: readonly FichaDeChaveiro[] = DE_LA.flatMap(([raridade, l]) => l.map(([figura, nome]): FichaDeChaveiro => ({ id: figura, figura, nome, raridade, roda: 'avesso' })));
/** a CADEIRA, a mais rara de todas */
export const A_CADEIRA = 'cadeira';
export const NOME_DO_ESQUISITO: Record<RaridadeDoChaveiro, string> = { comum: 'esquisito', rara: 'esquisitíssimo', dourada: 'esquisitíssimo', secreta: 'o que é isso?' };

/**
 * O DO GANCHO 128 (pedido do Renan: "um chaveiro especial que sao duas carpas que rodam em si"): cai do céu quando a lua enche, um para cada
 * um. Fora das duas coleções: não há conta que chegue nele.
 */
export const DUAS_CARPAS = 'duas-carpas';
export const O_DO_GANCHO: FichaDeChaveiro = { id: DUAS_CARPAS, figura: DUAS_CARPAS, nome: 'Duas carpas', raridade: 'secreta', roda: 'avesso' };

const POR_ID = new Map([...CHAVEIROS, ...ESQUISITOS, O_DO_GANCHO].map((c) => [c.id, c]));
export function chaveiroPorId(id: string | null | undefined): FichaDeChaveiro | null {
  return (id && POR_ID.get(id)) || null;
}

export interface FiguraDaColecao { figura: FiguraDoChaveiro; fichas: readonly FichaDeChaveiro[] }
const daColecao = (figura: FiguraDoChaveiro): FiguraDaColecao => ({ figura, fichas: CHAVEIROS.filter((c) => c.figura === figura) });
/** as figuras na ordem do painel e do mural, por assunto; a secreta fecha a conta */
export const COLECAO: ReadonlyArray<{ titulo: string; /** de que roda d'água vem (o segredo não diz) */ roda?: RodaDoChaveiro; figuras: readonly FiguraDaColecao[] }> = [
  { titulo: 'A turma', roda: 'vovô', figuras: PERSONAGENS.map(([f]) => daColecao(f)) },
  { titulo: 'As nossas coisas', roda: 'vovô', figuras: COISAS_NOSSAS.map(([f]) => daColecao(f)) },
  { titulo: 'Os do Noel', roda: 'vovó', figuras: OS_DO_NOEL.map(([f]) => daColecao(f)) },
  { titulo: 'As amigas', roda: 'vovó', figuras: AS_AMIGAS.map(([f]) => daColecao(f)) },
  { titulo: 'Mais gente da turma', roda: 'vovó', figuras: MAIS_GENTE.map(([f]) => daColecao(f)) },
  { titulo: 'O segredo', figuras: [daColecao('chave-do-chale')] },
];

/** como se chama o grau de um chaveiro na tela: os de lá têm os nomes deles */
export const grauDe = (f: FichaDeChaveiro): string => (f.id === DUAS_CARPAS ? 'o que faltava' : (f.roda === 'avesso' ? NOME_DO_ESQUISITO : NOME_DA_RARIDADE)[f.raridade]);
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
