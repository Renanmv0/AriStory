/**
 * JUNTAR DOIS PROGRESSOS que saíram do mesmo ponto (`docs/CONTA.md`): `base` é o save da última vez em que o aparelho e a conta
 * estavam iguais, `meu` é o deste aparelho e `dele` é o que outro aparelho guardou depois. O que cada um ganhou desde a base
 * entra: as fichas de um somam com as do outro, as memórias dos dois ficam.
 *
 * Nasceu de um defeito de verdade: o Ari pegava fichas na Cachoeira Acima e a conta, respondendo devagar, punha por cima o
 * progresso de antes.
 *
 * - parte que só um dos lados mudou: vale a dele;
 * - dinheiro, fichas, moedinhas, chaveiros: a base mais o que cada um ganhou (ou gastou);
 * - outros contadores: o maior (somar um recorde ou uma data daria um número que ninguém fez);
 * - listas de coisas ganhas (memórias, compras, prêmios): as dos dois;
 * - o resto que os dois mudaram: a do aparelho que está na mão.
 */
type Obj = Record<string, unknown>;
const ehObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const obj = (v: unknown): Obj => (ehObj(v) ? v : {});
const num = (v: unknown): number => (Number.isFinite(Number(v)) ? Number(v) : 0);
/** (a ordem das chaves não conta: um lado pode ter gravado as mesmas coisas noutra ordem) */
function igual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => igual(v, b[i]));
  if (!ehObj(a) || !ehObj(b)) return false;
  const ka = Object.keys(a).filter((k) => a[k] !== undefined), kb = Object.keys(b).filter((k) => b[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => igual(a[k], b[k]));
}

type Junta = (base: unknown, meu: unknown, dele: unknown) => unknown;

const somar: Junta = (b, m, d) => Math.max(0, num(d) + num(m) - num(b));
const maior: Junta = (_b, m, d) => (typeof m === 'number' && typeof d === 'number' ? Math.max(m, d) : m);
const daMao: Junta = (_b, m) => m;

/** a parte que só um lado mudou é a dele; a que os dois mudaram vai para `senao` */
const trio = (senao: Junta): Junta => (b, m, d) => (igual(d, b) ? m : igual(m, b) ? d : senao(b, m, d));
/** chave por chave; `como` diz o que fazer com cada uma */
const porChave = (como: (chave: string) => Junta): Junta => (b, m, d) => {
  const B = obj(b), M = obj(m), D = obj(d), fora: Obj = {};
  for (const k of new Set([...Object.keys(D), ...Object.keys(M)])) {
    const v = trio(como(k))(B[k], M[k], D[k]);
    if (v !== undefined) fora[k] = v;
  }
  return fora;
};
/** as coisas dos dois, sem repetir (`qual` diz quem é quem); a que os dois têm e só este mudou vem deste */
const uniao = (qual: (v: unknown) => unknown): Junta => (b, m, d) => {
  const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []), B = new Map(lista(b).map((v) => [qual(v), v])), M = new Map(lista(m).map((v) => [qual(v), v]));
  const fora: unknown[] = [], tem = new Set<unknown>();
  for (const v of lista(d)) {
    const id = qual(v), meu = M.get(id); tem.add(id);
    // (estava nos dois e este aparelho tirou)
    if (meu === undefined && B.has(id) && igual(B.get(id), v)) continue;
    fora.push(meu === undefined ? v : trio(daMao)(B.get(id), meu, v));
  }
  for (const v of lista(m)) { const id = qual(v); if (!tem.has(id) && !(B.has(id) && igual(B.get(id), v))) fora.push(v); }
  return fora;
};
const idDe = (v: unknown): unknown => (ehObj(v) ? v.id : v);

/** os contadores que são MOEDA: gastam e rendem, então somam (`turnosDoMania`, `jardim/premios`, `halloween/caca`) */
const MOEDAS = new Set(['mania:petiscos', 'jardim.girassois', 'halloween:balas']);

/** os enfeites: o `uid` é um número por aparelho, e os dois podem ter dado o mesmo a compras diferentes */
const enfeites: Junta = (b, m, d) => {
  const lista = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter(ehObj) : []), daBase = new Set(lista(b).map((v) => v.uid));
  let novo = Math.max(0, ...[...lista(m), ...lista(d)].map((v) => num(v.uid)));
  const dele = new Set(lista(d).map((v) => v.uid));
  const meus = lista(m).map((v) => (!daBase.has(v.uid) && dele.has(v.uid) ? { ...v, uid: ++novo } : v));
  return uniao((v) => obj(v).uid)(b, meus, d);
};

/** uma pessoa: o corpo e a mochila são os deste aparelho; o guarda-roupa tem a roupa dos dois */
const pessoa: Junta = (b, m, d) => {
  const M = obj(m), D = obj(d), fora = obj(porChave((k) => (k === 'acervo' ? uniao(idDe) : daMao))(b, m, d));
  const vestidas = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter(ehObj) : []), noCorpo = new Set(vestidas(fora.vestiveis).map(idDe));
  const acervo = vestidas(fora.acervo).filter((v) => !noCorpo.has(v.id)), guardadas = new Set(acervo.map(idDe));
  // a roupa que um dos dois estava vestindo, e que não ficou no corpo, volta para o cabide
  for (const v of [...vestidas(D.vestiveis), ...vestidas(M.vestiveis)]) if (!v.funcional && !noCorpo.has(v.id) && !guardadas.has(v.id)) { guardadas.add(v.id); acervo.push(v); }
  return { ...fora, acervo };
};

const contas = porChave((k) => (k === 'giros' ? somar : daMao));
const oMaisNovo: Junta = (_b, m, d) => (String(m ?? '') > String(d ?? '') ? m : d), deLa = porChave((k) => (k === 'koisinhas' || k === 'cocegas' ? somar : k === 'dia' ? oMaisNovo : daMao));
const COMO: Record<string, Junta> = {
  carteira: somar,
  stats: porChave((k) => (MOEDAS.has(k) ? somar : maior)),
  memories: uniao(idDe),
  compradas: uniao(idDe), premios: uniao(idDe), livro: uniao(idDe),
  decoracoes: enfeites,
  roda: porChave((k) => (k === 'fichas' || k === 'moedinhas' || k === 'giros' ? somar : k === 'vovo' ? contas : k === 'avesso' ? deLa : k === 'dia' ? oMaisNovo : daMao)),
  chaveiros: porChave((k) => porChave(() => (k === 'tem' ? somar : daMao))),
  apostila: porChave((k) => (k === 'abertas' ? uniao(idDe) : porChave(() => (k === 'estrelas' ? maior : daMao)))),
  inventarios: porChave(() => pessoa),
};
/** o que não tem regra própria: chave por chave até onde der, e no fim vale o deste aparelho */
const fundo: Junta = (b, m, d) => (ehObj(m) && ehObj(d) ? porChave(() => fundo)(b, m, d) : m);

/** os três em texto; `null` se algum não é um save (aí quem chama pergunta) */
export function juntarSaves(base: string, meu: string, dele: string): string | null {
  try {
    const [b, m, d] = [base, meu, dele].map((t) => JSON.parse(t) as unknown);
    if (!ehObj(b) || !ehObj(m) || !ehObj(d)) return null;
    return JSON.stringify(porChave((k) => COMO[k] ?? fundo)(b, m, d));
  } catch {
    return null;
  }
}
