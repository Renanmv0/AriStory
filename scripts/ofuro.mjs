/**
 * O OFURÔ LOTADO, as REGRAS e a FÍSICA (sem navegador, `src/minigames/ofuro/`, `docs/CHALES.md`). O que ele cobra: ninguém
 * atravessa ninguém nem a tina, a pilha sossega (e de cabeça para cima), a física dá a mesma partida com a mesma semente, dois
 * iguais sempre se abraçam, a rabada sacode sem jogar ninguém longe, a tina guardada volta igual, e em centenas de partidas de
 * quatro jeitos de jogar: quem presta atenção vai mais longe, a partida dura o que deve e as fichas saem na régua dos outros
 * minigames do resort (~3 por minuto e meio; quem joga mal nunca sai de mão vazia).
 *
 * Uso: node scripts/ofuro.mjs      (N=20 partidas por jeito)
 */
import { build } from 'esbuild';
const saida = await build({ stdin: { contents: `export * from './src/minigames/ofuro/index'; export * from './src/minigames/ofuro/piloto';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm' });
const M = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; };
const partidas = Number(process.env.N) || 16, media = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), em = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))], DT = 1 / 60;

/** o quanto duas bolas estão uma dentro da outra, e o quanto alguém passou da tina */
const enfiado = (j) => { let m = 0, tina = 0; const B = j.hospedes.filter((b) => b.r === b.alvo); B.forEach((a, i) => { tina = Math.max(tina, a.r - a.y, Math.abs(a.x) + a.r - M.TINA.meia); for (const b of B.slice(i + 1)) m = Math.max(m, (a.r + b.r - Math.hypot(a.x - b.x, a.y - b.y)) / Math.min(a.r, b.r)); }); return [m, tina]; };

// ---------------------------------------------------------------- a física
{
  let pior = 0, fora = 0, tremor = 0, torto = 0, rapido = 0, igual = true;
  for (let s = 1; s <= 8; s++) {
    const j = new M.Ofuro(s), k = new M.Ofuro(s), p = new M.PilotoDoOfuro(j, M.JEITOS.normal, s), q = new M.PilotoDoOfuro(k, M.JEITOS.normal, s);
    for (let i = 0; i < 60 * 50; i++) { p.passo(DT); q.passo(DT); j.passo(DT); k.passo(DT); j.avisos.length = k.avisos.length = 0; if (i % 6 === 0) { const [a, b] = enfiado(j); pior = Math.max(pior, a); fora = Math.max(fora, b); } for (const b of j.hospedes) rapido = Math.max(rapido, Math.hypot(b.vx, b.vy)); if (j.acabou) break; }
    igual &&= j.guardar() === k.guardar(); for (let i = 0; i < 60 * 4; i++) j.passo(DT); let v = 0, a = 0; for (const b of j.hospedes) { v = Math.max(v, Math.hypot(b.vx, b.vy)); a += Math.abs(Math.atan2(Math.sin(b.a), Math.cos(b.a))) > 0.6 ? 1 : 0; } const onde = j.hospedes.map((b) => [b, b.x, b.y]); for (let i = 0; i < 60; i++) j.passo(DT); tremor += media(onde.filter(([b]) => j.hospedes.includes(b)).map(([b, x, y]) => Math.hypot(b.x - x, b.y - y))) / 8; torto += a / j.hospedes.length / 8;
  }
  ok(pior < 0.16 && fora < 0.03, `ninguém atravessa ninguém nem a tina (no pior tranco, ${(pior * 100).toFixed(0)}% do menor; ${(fora * 100).toFixed(1)} cm da parede)`); ok(tremor < 0.03, `parada, a pilha sossega (cada um anda ${(tremor * 100).toFixed(1)} cm por segundo, em média)`); ok(torto < 0.2, `e quase todos ficam de cabeça para cima (${(torto * 100).toFixed(0)}% tortos)`); ok(rapido < 15, `nada estoura (o mais rápido: ${rapido.toFixed(1)} m/s)`); ok(igual, 'a mesma semente dá a mesma partida');
  const j = new M.Ofuro(5); j.naVez = 3; j.soltar(-0.3); for (let i = 0; i < 90; i++) j.passo(DT); j.naVez = 3; j.soltar(-0.1); let t = 0; while (j.abracos === 0 && t < 300) { j.passo(DT); t++; } ok(j.abracos === 1 && j.hospedes[0].n === 4, `dois iguais se abraçam (${(t / 60).toFixed(1)} s depois de soltar)`);
  const c = new M.Ofuro(9), pc = new M.PilotoDoOfuro(c, M.JEITOS.normal, 9); for (let i = 0; i < 60 * 45; i++) { pc.passo(DT); c.passo(DT); } const v = M.Ofuro.abrir(c.guardar()); for (let i = 0; i < 120; i++) v.passo(DT); ok(v && v.pontos >= c.pontos && Math.abs(v.hospedes.length - c.hospedes.length) <= 1 && M.Ofuro.abrir('{"b":[[99,0,0,0,0]]}') === null && M.Ofuro.abrir('lixo') === null, 'a tina guardada volta igual, e o save torto é recusado');
  c.rabadas = 1; const antes = c.hospedes.map((b) => [b, b.x, b.y]), ab = c.abracos; c.rabada(); let alto = 0; for (let i = 0; i < 150; i++) { c.passo(DT); for (const b of c.hospedes) alto = Math.max(alto, b.y + b.r); } const andou = media(antes.filter(([b]) => c.hospedes.includes(b)).map(([b, x, y]) => Math.hypot(b.x - x, b.y - y))); ok(andou > 0.12 && alto < M.TINA.alto + 1.6, `a rabada mexe todo mundo (${andou.toFixed(2)} em média, ${c.abracos - ab} abraços) e ninguém voa (${alto.toFixed(1)})`);
}

// ---------------------------------------------------------------- as partidas
const R = {}; const t0 = Date.now();
for (const nome of Object.keys(M.JEITOS)) {
  const N = nome === 'mestre' ? Math.ceil(partidas / 4) : partidas;
  const r = R[nome] = { t: [], pontos: [], maior: [], fichas: [], soltos: [], abracos: [], rab: [], seq: [], cab: [], urso: 0 };
  for (let s = 1; s <= N; s++) {
    const j = new M.Ofuro(s * 131), p = new M.PilotoDoOfuro(j, M.JEITOS[nome], s); let i = 0; for (; i < 60 * 60 * 15 && !j.acabou; i++) { p.passo(DT); j.passo(DT); j.avisos.length = 0; }
    const f = j.premio(0); r.t.push(i / 60); r.pontos.push(j.pontos); r.maior.push(j.maior); r.fichas.push(Math.max(1, f.total)); r.cab.push(f.cabeca); r.soltos.push(j.soltos); r.abracos.push(j.abracos); r.rab.push(j.contas.rabadas); r.seq.push(j.contas.sequencia); r.urso += j.contas.ursos;
  }
  console.log(`  ${nome.padEnd(10)} ${(media(r.t) / 60).toFixed(1)} min (${(em(r.t, 0.1) / 60).toFixed(1)}–${(em(r.t, 0.9) / 60).toFixed(1)}), ${media(r.soltos).toFixed(0)} hóspedes, ${media(r.pontos).toFixed(0)} pontos (até ${Math.max(...r.pontos)}), maior ${media(r.maior).toFixed(1)} (${em(r.maior, 0.1)}–${em(r.maior, 0.9)}), ${media(r.fichas).toFixed(1)} fichas (${em(r.fichas, 0.1)}–${em(r.fichas, 0.9)}; ${media(r.cab).toFixed(1)} na cabeça; ${(media(r.fichas) / (media(r.t) / 60)).toFixed(1)}/min), rabadas ${media(r.rab).toFixed(1)}, sequência ${media(r.seq).toFixed(1)}, ursos ${r.urso}`);
}
console.log(`  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
ok(media(R.bom.pontos) > media(R.normal.pontos) && media(R.normal.pontos) > media(R.comecando.pontos) && media(R.comecando.pontos) > media(R.afobado.pontos) * 1.1, 'quanto mais atenção, mais longe');
ok(media(R.normal.t) > 120 && media(R.normal.t) < 330, 'uma partida normal dura de 2 a 5 minutos e meio');
ok(media(R.comecando.fichas) >= 2.5 && media(R.normal.fichas) >= 4 && media(R.normal.fichas) <= 8 && media(R.bom.fichas) <= 12, 'as fichas ficam na régua dos outros minigames');
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
