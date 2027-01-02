/**
 * O COGUMELÃO, as REGRAS (sem navegador, `src/minigames/cogumelao/`, `docs/O-AVESSO.md` §11): os 24 esquisitos e os graus deles, em 4 mil
 * coleções quantas koisinhas a coleção inteira pede (com as devoluções dos repetidos), quando sai a metade, a cadeira sempre por último
 * em média, e as contas do save (a koisinha do dia, o save torto).
 *
 * Uso: node scripts/cogumelao.mjs      (N=4000 coleções)
 */
import { build } from 'esbuild';
const saida = await build({ stdin: { contents: `export * from './src/minigames/cogumelao/index'; export * from './src/world/chaveirosData';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm' });
const M = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; }, N = Number(process.env.N) || 4000, em = (a, p) => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)], media = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const E = M.ESQUISITOS, grau = (r) => E.filter((c) => c.raridade === r).length;
ok(E.length === 24 && new Set(E.map((c) => c.id)).size === 24 && grau('comum') === 12 && grau('rara') === 8 && grau('secreta') === 4, `24 esquisitos: ${grau('comum')} esquisitos, ${grau('rara')} esquisitíssimos, ${grau('secreta')} "o que é isso?"`);
ok(E.every((c) => !M.CHAVEIROS.some((q) => q.id === c.id)) && M.CHAVEIROS.length === 127, 'fora da conta dos 127 de cá');
const todas = [], metade = [], quando = Object.fromEntries(E.map((c) => [c.id, []]));
for (let i = 0; i < N; i++) { const c = M.contasNovas(), tem = {}; let gastas = 0, pediu = 0, n = 0; while (n < 24) { if (c.koisinhas > 0) c.koisinhas--; else pediu++; gastas++; const v = M.espirrar(c, tem); if (v.novo) { n++; quando[v.id].push(gastas); } tem[v.id] = (tem[v.id] ?? 0) + 1; if (n === 12 && v.novo) metade.push(pediu); } todas.push(pediu); }
ok(media(todas) > 29 && media(todas) < 35, `a coleção inteira pede ${media(todas).toFixed(1)} koisinhas (de ${em(todas, 0.05)} a ${em(todas, 0.95)}; a pior em ${N}: ${Math.max(...todas)})`);
ok(em(metade, 0.5) >= 11 && em(metade, 0.5) <= 15, `a metade sai com ${em(metade, 0.5)}`);
const ordem = Object.entries(quando).map(([id, a]) => [id, media(a)]).sort((a, b) => b[1] - a[1]); ok(ordem[0][0] === M.A_CADEIRA && ordem.slice(0, 4).every(([id]) => M.chaveiroPorId(id).raridade === 'secreta'), `os últimos, em média: ${ordem.slice(0, 4).map(([id, q]) => `${id} (${q.toFixed(0)}ª)`).join(', ')}`);
{ const c = M.contasNovas(), tem = Object.fromEntries(E.map((q) => [q.id, 1])); let d = 0; for (let i = 0; i < 9; i++) d += M.espirrar(c, tem).devolveu ? 1 : 0; ok(d === 3 && c.koisinhas === 3 && c.repetidos === 0, 'com a coleção cheia, nove repetidos devolvem três koisinhas'); }
ok(M.normalizarContasDoAvesso(null) === undefined && JSON.stringify(M.normalizarContasDoAvesso({ koisinhas: -3, cocegas: 'x', repetidos: 9, dia: 'ontem' })) === JSON.stringify({ koisinhas: 0, cocegas: 0, repetidos: 2, dia: '' }), 'o save torto é consertado');
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
