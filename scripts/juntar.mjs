/**
 * JUNTAR DOIS PROGRESSOS (`src/core/nuvem/juntar.ts`, `docs/CONTA.md`), sem navegador: dois aparelhos saem do mesmo save, cada
 * um joga um pouco, e o que se junta tem o que os dois ganharam. E a conversa inteira do motor (`Nuvem.ts`) com um banco de
 * mentira que demora: o que se ganha enquanto a conta responde não some.
 *
 * Uso: node scripts/juntar.mjs
 */
import { build } from 'esbuild';
const saida = await build({ stdin: { contents: `export * from './src/core/nuvem/juntar'; export * from './src/core/nuvem/Nuvem';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm' });
const M = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; };
const J = JSON.stringify, peca = (id, slot) => ({ id, tipo: 'vestivel', slot });
const pessoa = () => ({ mao: [null, null], ativo: 0, vestiveis: [null, peca('camisa', 'tronco')], acervo: [peca('gorro', 'cabeca')] });
const BASE = {
  version: 1, scene: 'casa', flags: { a: true }, memories: [{ id: 'm1', at: 1 }], stats: { 'cachoeira.recorde': 40, 'cachoeira.missao': 20261228, 'mania:petiscos': 6 }, carteira: 100, compradas: ['x'], premios: [], livro: [],
  decoracoes: [{ uid: 1, id: 'vaso', posta: null }], apostila: { estrelas: { l1: 2 }, abertas: ['l1'], anotacoes: {} }, inventarios: { ari: pessoa() },
  roda: { fichas: 3, moedinhas: 2, giros: 4, semRara: 1, semDourada: 4, dia: '2026-12-28' }, chaveiros: { tem: { pato: 1 }, usa: { ari: 'pato' } },
};
const de = (f) => { const s = structuredClone(BASE); f(s); return s; };

{
  const meu = de((s) => { s.roda.fichas = 8; s.memories.push({ id: 'm2', at: 2 }); s.stats['cachoeira.recorde'] = 60; s.stats['cachoeira.missao'] = 20261229; s.stats['mania:petiscos'] = 4; s.carteira = 70; s.compradas.push('y'); s.decoracoes.push({ uid: 2, id: 'banco', posta: null }); s.chaveiros.tem.noel = 1; s.scene = 'chales'; s.apostila.estrelas.l1 = 3; s.inventarios.ari.vestiveis[1] = peca('vestido', 'tronco'); s.inventarios.ari.acervo.push(peca('camisa', 'tronco')); });
  const dele = de((s) => { s.roda.fichas = 1; s.roda.giros = 6; s.memories.push({ id: 'm3', at: 3 }); s.stats['cachoeira.recorde'] = 80; s.stats['cachoeira.missao'] = 20261229; s.stats['mania:petiscos'] = 9; s.carteira = 250; s.decoracoes.push({ uid: 2, id: 'fonte', posta: null }); s.chaveiros.tem.pato = 2; s.chaveiros.tem.capy = 1; s.flags.b = true; s.apostila.abertas.push('l2'); s.inventarios.ari.acervo.push(peca('bota', 'pes')); });
  const r = JSON.parse(M.juntarSaves(J(BASE), J(meu), J(dele)));
  ok(r.roda.fichas === 6 && r.roda.giros === 6, `as fichas: 3 de antes, +5 daqui, −2 gastas lá (${r.roda.fichas}); os giros de lá (${r.roda.giros})`);
  ok(r.carteira === 220 && r.stats['mania:petiscos'] === 7, `o dinheiro e os petiscos somam o que cada um ganhou e gastou (${r.carteira}, ${r.stats['mania:petiscos']})`);
  ok(r.stats['cachoeira.recorde'] === 80 && r.stats['cachoeira.missao'] === 20261229, `recorde e data não somam (${r.stats['cachoeira.recorde']}, ${r.stats['cachoeira.missao']})`);
  ok(r.memories.map((m) => m.id).sort().join() === 'm1,m2,m3' && r.flags.a && r.flags.b, 'as memórias e as marcas dos dois');
  ok(J(r.chaveiros.tem) === J({ pato: 2, noel: 1, capy: 1 }) || (r.chaveiros.tem.pato === 2 && r.chaveiros.tem.noel === 1 && r.chaveiros.tem.capy === 1), `os chaveiros dos dois (${J(r.chaveiros.tem)})`);
  ok(r.decoracoes.length === 3 && new Set(r.decoracoes.map((d) => d.uid)).size === 3, `duas compras com o mesmo número continuam duas (${r.decoracoes.map((d) => `${d.uid}:${d.id}`)})`);
  ok(r.compradas.join() === 'x,y' && r.apostila.estrelas.l1 === 3 && r.apostila.abertas.join() === 'l1,l2', 'as compras e as lições dos dois');
  const a = r.inventarios.ari, ids = a.acervo.map((v) => v.id).sort().join(); ok(a.vestiveis[1].id === 'vestido' && ids === 'bota,camisa,gorro', `no corpo a roupa deste aparelho, e o cabide com a dos dois (${ids})`);
  ok(M.juntarSaves(J(BASE), J(BASE), J(dele)) && J(JSON.parse(M.juntarSaves(J(BASE), J(BASE), J(dele))).roda) === J(dele.roda) && JSON.parse(M.juntarSaves(J(BASE), J(meu), J(BASE))).roda.fichas === 8, 'se só um jogou, é o dele');
  ok(M.juntarSaves('{ruim', J(meu), J(dele)) === null, 'save estragado não se junta');
}

// ---------------------------------------------------------------- o motor, com um banco que demora
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const mundo = () => ({ doc: null, demora: 5, perdeResposta: false });
const aparelho = (mundo, disco = {}) => {
  let abertura = disco['s'] ?? null; const eu = { disco, recarregou: 0, calmo: true };
  globalThis.localStorage = { getItem: (k) => disco[k] ?? null, setItem: (k, v) => { disco[k] = String(v); }, removeItem: (k) => { delete disco[k]; } };
  const banco = { pronto: async () => ({ uid: 'u', nome: 'u', email: '' }), entrar: async () => ({ uid: 'u' }), sair: async () => {}, ler: async () => { const d = mundo.doc && { ...mundo.doc }; await espera(mundo.demora); return d; }, transacao: async (_u, f) => { await espera(mundo.demora); const atual = mundo.doc && { ...mundo.doc }, novo = f(atual); if (novo) mundo.doc = novo; if (mundo.perdeResposta) await new Promise(() => {}); return { atual, gravou: !!novo }; } };
  eu.n = new M.Nuvem({ chave: 's', textoNaAbertura: abertura, trocarSave: (t) => { disco['s'] = t; return true; }, saveDoZero: () => J({ version: 1 }), recarregar: () => { eu.recarregou++; }, calmo: () => eu.calmo }, async () => banco); eu.n.aberto = abertura;
  eu.usar = () => { globalThis.localStorage = { getItem: (k) => disco[k] ?? null, setItem: (k, v) => { disco[k] = String(v); }, removeItem: (k) => { delete disco[k]; } }; };
  eu.joga = (f) => { const s = JSON.parse(disco['s']); f(s); disco['s'] = J(s); }; eu.tem = () => JSON.parse(disco['s']).roda.fichas; return eu;
};
const naConta = (m) => JSON.parse(m.doc.save).roda.fichas;
/** dois aparelhos em dia com a conta (3 fichas) */
const dois = async () => { const m = mundo(), a = aparelho(m, { s: J(BASE) }); await a.n.iniciar(); const b = aparelho(m, { s: J(BASE) }); await b.n.iniciar(); return { m, a, b }; };
const mais = (n) => (s) => { s.roda.fichas += n; };

{
  // abre o jogo com internet lenta, depois de outro aparelho ter jogado
  const { m, a, b } = await dois(); b.usar(); b.joga(mais(2)); await b.n.enviar(); m.demora = 120;
  const a2 = aparelho(m, a.disco), vai = a2.n.iniciar(); await espera(40); a2.joga(mais(5)); await vai;
  ok(a2.tem() === 10 && a2.n.estado.tipo === 'trazendo', `as fichas ganhas enquanto a conta carrega ficam: 3, +2 lá, +5 aqui = ${a2.tem()} (${a2.n.estado.tipo})`);
  m.demora = 5; const a3 = aparelho(m, a2.disco); await a3.n.iniciar(); ok(naConta(m) === 10 && a3.n.estado.tipo === 'em-dia', `e ao recarregar vão para a conta (${naConta(m)})`);
}
{
  // a volta para a aba, no meio da subida: espera a hora calma
  const { m, a, b } = await dois(); b.usar(); b.joga(mais(1)); await b.n.enviar(); a.usar(); a.calmo = false; await a.n.conferir(); a.joga(mais(4));
  ok(a.n.estado.tipo === 'esperando' && a.tem() === 7 && !a.recarregou, `no meio do minigame nada troca nem recarrega (${a.n.estado.tipo})`);
  a.joga(mais(1)); a.calmo = true; await espera(1700); ok(a.tem() === 9 && a.n.estado.tipo === 'trazendo', `e na hora calma junta: 3 +1 lá +5 aqui = ${a.tem()}`);
}
{
  // o envio que chegou sem o jogo saber (o iPhone fechou a aba), e outro aparelho jogou por cima: nada conta duas vezes
  const { m, a, b } = await dois(); a.usar(); a.joga(mais(5)); m.perdeResposta = true; void a.n.enviar(); await espera(20); m.perdeResposta = false;
  b.usar(); await b.n.conferir(); const b2 = aparelho(m, b.disco); await b2.n.iniciar(); b2.joga(mais(2)); await b2.n.enviar(); const meio = naConta(m);
  const a2 = aparelho(m, a.disco); a2.joga(mais(1)); await a2.n.iniciar(); ok(meio === 10 && a2.tem() === 11, `um envio sem resposta não conta duas vezes: 3 +5 +2 +1 = ${a2.tem()}`);
}
{
  // sem a base (aparelho de antes desta versão, com os dois mexidos) e com menos memórias: pergunta, como sempre
  const { m, a, b } = await dois(); b.usar(); b.joga(mais(1)); await b.n.enviar(); a.usar(); delete a.disco['s.nuvem.base']; a.joga(mais(1)); const a2 = aparelho(m, a.disco); await a2.n.iniciar();
  ok(a2.n.estado.tipo === 'perguntando' && a2.n.estado.pergunta.aqui.fichas === 4, `sem saber de onde os dois saíram, pergunta (e mostra as fichas: ${a2.n.estado.pergunta?.aqui.fichas})`);
  const x = await dois(); x.b.usar(); x.b.joga(mais(1)); await x.b.n.enviar(); x.a.usar(); x.a.joga((s) => { s.memories = []; s.roda.fichas = 0; }); await x.a.n.conferir(); ok(x.a.n.estado.tipo === 'perguntando', 'recomeçado do zero não se junta: pergunta');
  ok(!/#/.test(a2.n.estado.pergunta.conta.aparelho) && m.doc.aparelho.length < 100, `a trilha não aparece para ninguém e cabe nas regras (${m.doc.aparelho.length} letras)`);
}
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
