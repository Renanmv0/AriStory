/**
 * A CACHOEIRA NO ESCURO, as REGRAS (sem navegador, `src/minigames/cachoeiraNoEscuro/`, `docs/O-AVESSO.md` §11). O que ele cobra: a
 * trilha nunca tem buraco (todo passo se alcança do anterior, e a que ri nunca mora nela), o guia nunca trava e volta quando a
 * trilha se apaga, ninguém cai sem ter pulado, ficar parado no descanso não gasta nada; e, em centenas de descidas de cinco
 * jeitos de gente, até onde se vai, quanto dura e quantas koisinhas rende.
 *
 * Uso: node scripts/noEscuro.mjs      (N=60 descidas por jeito)
 */
import { build } from 'esbuild';
const saida = await build({ stdin: { contents: `export * from './src/minigames/cachoeiraNoEscuro/index'; export * from './src/minigames/cachoeiraNoEscuro/piloto';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm' });
const M = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; }, N = Number(process.env.N) || 60, media = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), em = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(p * (a.length - 1))], DT = 1 / 60;
{ // ---- a trilha
  let buraco = 0, falsa = 0, perto = 0, passos = 0, anda = 0, falsas = 0, lumes = 0, kois = 0;
  for (let s = 1; s <= 150; s++) { const c = new M.Cavador(s); c.em(220); const T = c.trilha; for (const l of c.linhas) for (const p of l.pedras) { if (p.tipo === 'falsa') falsas++; if (p.coisa === 'lume') lumes++; if (p.coisa === 'koisinha') kois++; }
    for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i]; passos++; if (b.pedra?.tipo === 'falsa') falsa++; if (b.pedra?.tipo === 'anda') anda++; const X = (c.linhas, b.c), sai = a.sai; if (!(b.d === a.d ? Math.abs(b.c - a.c) === 1 : b.d === a.d + 1 && X === sai)) buraco++; for (const p of c.linhas[b.d].pedras) if (b.pedra && p !== b.pedra && p.tipo !== 'anda' && b.pedra.tipo !== 'anda' && Math.abs(p.x0 - b.pedra.x0) < 1) perto++; } }
  ok(!buraco && !falsa && !perto, `a trilha não tem buraco (${passos} passos em 150 sementes, ${anda} pedras que andam), a que ri nunca é dela, e não há duas pedras na mesma casa`); console.log(`   a cada 100 m: ${(falsas / 330).toFixed(1)} que riem, ${(lumes / 330).toFixed(1)} vaga-lumes, ${(kois / 330).toFixed(1)} koisinhas`);
}
{ // ---- parado, e o guia que volta
  const j = new M.NoEscuro(5); for (let i = 0; i < 60 * 60; i++) j.passo(DT); ok(j.luz === 1 && !j.acabou, 'antes do primeiro pulo, um minuto parado não gasta nada');
  let volta = 0, luz = 1; const q = new M.NoEscuro(9), p = new M.PilotoNoEscuro(q, M.JEITOS_NO_ESCURO.bom, 1); while (q.maior < 3) { p.passo(); q.passo(DT); } for (let i = 0; i < 60 * 200 && !q.acabou; i++) { q.passo(DT); volta += q.avisos.splice(0).filter((a) => a.tipo === 'voltou').length; if (i === 60 * 10) luz = q.luz; } ok(volta > 0, `parado numa pedra, o outro volta para acender de novo (${volta} vezes)`); ok(luz > 0.5 && q.acabou && q.eu.estado === 'sono', `parado numa pedra a luz míngua devagar (em 10 s sobrou ${(luz * 100).toFixed(0)}%) e no fim dá sono`);
}
// ---- as descidas
const R = {}, t0 = Date.now(); let travou = 0, solto = 0, guiaLonge = 0;
for (const nome of Object.keys(M.JEITOS_NO_ESCURO)) { const r = (R[nome] = { m: [], t: [], k: [], luz: [], molha: [], bolha: 0, ri: [] }); for (let s = 1; s <= N; s++) { const j = new M.NoEscuro(s * 7, 30), p = new M.PilotoNoEscuro(j, M.JEITOS_NO_ESCURO[nome], s); let parado = 0, d = 0; while (!j.acabou && j.t < 900) { p.passo(); j.passo(DT); j.avisos.length = 0; if (j.eu.em.d === d) parado += DT; else { parado = 0; d = j.eu.em.d; } if (parado > 20 && nome !== 'parado') { travou++; break; } const a = j.eu; if (a.estado === 'pe' && !a.em.pedra && !j.cava.em(a.em.d).patamar) solto++; if (j.dele - j.noPasso > 9) guiaLonge++; } r.m.push(j.metros); r.t.push(j.t); r.k.push(j.premio().total); r.molha.push(j.contas.molhadas); r.ri.push(j.contas.risadas); if (j.contas.andares) r.bolha++; } }
for (const [nome, r] of Object.entries(R)) console.log(`   ${nome.padEnd(10)} ${media(r.m).toFixed(0).padStart(4)} m (${em(r.m, 0.1)}–${em(r.m, 0.9)}), ${media(r.t).toFixed(0)} s (${em(r.t, 0.1).toFixed(0)}–${em(r.t, 0.9).toFixed(0)}), ${media(r.k).toFixed(1)} koisinhas = ${(media(r.k) / (media(r.t) / 60 + 0.12)).toFixed(1)}/min, molhou ${media(r.molha).toFixed(1)}, riu ${media(r.ri).toFixed(1)}, bolha em ${Math.round(r.bolha / N * 100)}%`);
ok(!travou, `ninguém trava (${travou})`); ok(!solto, 'ninguém fica em pé onde não há pedra'); ok(!guiaLonge, 'o guia nunca se perde de quem joga');
ok(media(R.bom.m) > media(R.normal.m) && media(R.normal.m) > media(R.comecando.m) && media(R.normal.m) > media(R.afobado.m) * 1.5, 'quem presta atenção desce mais'); ok(media(R.comecando.t) > 25 && media(R.normal.t) > 45 && media(R.normal.t) < 170, 'a descida dura o que uma descida deve durar');
console.log(`   (${((Date.now() - t0) / 1000).toFixed(0)} s)`); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
