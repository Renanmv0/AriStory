/**
 * A PESCARIA QUE DANÇA, as REGRAS (sem navegador, `src/minigames/pescariaQueDanca/`, `docs/O-AVESSO.md` §11). O que ele cobra: ninguém
 * salta nem nada por dentro de ninguém, a roda sempre cabe no poço, a estrela espera quem fica para trás (e o peixe boceja e dorme, sem
 * castigo), o teclado sozinho dança bem, três danças bonitas chamam o baile e a noite sempre acaba; e, em centenas de noites de cinco
 * jeitos de gente, quantas danças, quanto dura e quantas koisinhas rende.
 *
 * Uso: node scripts/danca.mjs      (N=40 noites por jeito)
 */
import { build } from 'esbuild';
const saida = await build({ stdin: { contents: `export * from './src/minigames/pescariaQueDanca/index'; export { POCO, POCO_EM_PE, PEIXES, apertoEntre } from './src/minigames/pescaria';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', write: false });
const M = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; }, N = Number(process.env.N) || 40, DT = 1 / 60, media = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), em = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
const dado = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
{ // ---- parado: a estrela espera, ele boceja, dorme, e volta a querer
  const j = new M.PescariaQueDanca(dado(3)), v = []; const p = j.peixes.find((x) => x.especie === 'carpa'); j.cesta.u = p.u + 0.64; j.cesta.v = p.v; for (let i = 0; i < 60 * 30; i++) { j.passo(DT, 0, 0); for (const a of j.avisos.splice(0)) if (a.peixe === p) v.push(a.tipo); } ok(v[0] === 'comecou' && v.includes('bocejo') && v.includes('dormiu') && v.filter((x) => x === 'comecou').length > 1 && j.musicas === 5, `parado, a estrela espera, ele boceja, cochila e acorda querendo dançar (${v.slice(0, 6).join(', ')})`);
}
const R = {}, t0 = Date.now(); let salto = 0, ondeSalto = '', dentro = 0, maiorAperto = 0, forada = 0, semFim = 0, cestaFora = 0;
for (const nome of Object.keys(M.JEITOS_DE_DANCAR)) { const r = (R[nome] = { d: [], t: [], k: [], est: [0, 0, 0, 0], baile: 0, trem: 0, ach: [], por: [] });
  for (let s = 1; s <= N; s++) { const poco = s % 2 ? M.POCO : M.POCO_EM_PE, sorte = dado(s * 91 + 5), j = new M.PescariaQueDanca(sorte, poco), p = new M.PilotoDaDanca(j, M.JEITOS_DE_DANCAR[nome], dado(s * 17)), antes = new Map(); let c0 = 0;
    for (let i = 0; i < 60 * (nome === 'parado' ? 60 : 420) && !j.acabou; i++) { const [a, b] = p.manche(DT); j.passo(DT, a, b); for (const q of j.avisos.splice(0)) { if (q.tipo === 'comecou') c0 = j.t; if (q.tipo === 'dancou') { r.est[q.estrelas]++; r.por.push(j.t - c0); } }
      for (const q of j.peixes) { const o = antes.get(q.n); if (o) { const d = Math.hypot(q.u - o[0], q.v - o[1]); if (d > salto) { salto = d; ondeSalto = `${q.especie} ${q.estado}`; } } antes.set(q.n, [q.u, q.v]); if (i % 6 === 0 && i > 120) for (const w of j.peixes) if (w.n > q.n && q.vagao < 0 && w.vagao < 0) { const e = M.apertoEntre(q, w).quanto; maiorAperto = Math.max(maiorAperto, e); if (e > 0.12) dentro++; } }
      if (j.par && j.par.t > 1.6) { const q = j.daEstrela(j.par); if (Math.hypot(q.u / poco.ru, q.v / poco.rv) > 1.12) forada++; } if (Math.hypot(j.cesta.u / poco.ru, j.cesta.v / poco.rv) > 1.05) cestaFora++; }
    if (nome !== 'parado' && !j.acabou) semFim++; r.d.push(j.dancas); r.t.push(j.t); r.k.push(j.koisinhas + j.dosAchados); r.baile += j.contas.bailes; r.trem += j.contas.trens; r.ach.push(j.achados.length); } }
for (const [nome, r] of Object.entries(R)) console.log(`   ${nome.padEnd(10)} ${media(r.d).toFixed(1)} danças (${em(r.d, 0.1)}–${em(r.d, 0.9)}), ${media(r.t).toFixed(0)} s (${em(r.t, 0.1).toFixed(0)}–${em(r.t, 0.9).toFixed(0)}), ${media(r.k).toFixed(1)} koisinhas = ${((media(r.k) / (media(r.t) + 12)) * 60).toFixed(1)}/min; cada dança ${media(r.por).toFixed(1)} s, estrelas ${r.est.slice(1).join('/')}, ${(r.baile / N).toFixed(2)} baile, ${(r.trem / N).toFixed(2)} trem, ${media(r.ach).toFixed(1)} achados`);
ok(salto < 0.045, `ninguém salta (${(salto * 100).toFixed(1)} cm num quadro, ${ondeSalto})`); ok(dentro / (N * 5) < 2, `quase nunca um peixe passa por baixo do outro (${(dentro / (N * 5) / 10).toFixed(2)} s por noite)`); ok(!forada && !cestaFora, `a roda cabe no poço (${forada}) e a cestinha não sai dele (${cestaFora})`); ok(!semFim, `toda noite acaba (${semFim} sem fim)`);
ok(R.bom.est[3] > R.normal.est[3] && R.normal.est[3] > R.comecando.est[3], 'quem acompanha melhor dança mais bonito'); ok(R.teclado.est[3] / Math.max(1, R.teclado.d.reduce((a, b) => a + b, 0)) > 0.4, 'só com as setas dá para dançar bonito'); ok(media(R.comecando.d) >= 5, 'quem está começando dança as cinco');
const kpm = (n) => (media(R[n].k) / (media(R[n].t) + 12)) * 60; ok(kpm('normal') > 1.7 && kpm('normal') < 3.3 && kpm('bom') < 4, `o ganho de quem joga normal: ${kpm('normal').toFixed(1)} por minuto (com a prosa do fim)`); ok(em(R.bom.t, 0.9) < 400 && media(R.normal.t) > 50, 'a noite dura o que tem que durar');
console.log(`   (${((Date.now() - t0) / 1000).toFixed(0)} s)`); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
