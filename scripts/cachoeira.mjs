/**
 * CACHOEIRA ACIMA, as REGRAS (sem navegador, `src/minigames/cachoeira/`, `docs/CHALES.md`). O que ele cobra, em centenas de
 * subidas com seis jeitos de jogar: nenhuma fileira sem saída (o robô perfeito passa de tudo), nenhum tronco demora demais,
 * quem presta atenção sobe mais que quem aperta sem olhar, a subida dura o que uma subida deve durar, ninguém anda de estalo,
 * o outro nunca faz perder, e as fichas saem na conta.
 *
 * Uso: node scripts/cachoeira.mjs      (N=80 menos subidas; VER=normal conta uma)
 */
import { build } from 'esbuild';
const saida = await build({ stdin: { contents: `export * from './src/minigames/cachoeira/index'; export * from './src/minigames/cachoeira/piloto';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral' });
const M = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; };
const N = Number(process.env.N) || 120, media = (a) => a.reduce((x, y) => x + y, 0) / a.length, em = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];

// ---------------------------------------------------------------- as fileiras
{
  let espera = 0, beco = 0, orfa = 0, lajes = 0, fila = 0, promessa = 0; const tipos = {};
  for (let s = 1; s <= 300; s++) {
    const g = new M.Gerador(s * 7919); g.em(170); let seguidas = 0;
    for (const f of g.fileiras.slice(0, 160)) {
      tipos[f.tipo] = (tipos[f.tipo] ?? 0) + 1; const ant = g.fileiras[f.r - 1];
      if (f.tipo === 'pedra') { lajes++; seguidas = 0; if (f.fechadas.every(Boolean)) beco++; if (f.cogumelo >= 0) { const l = g.fileiras[f.r + 4]; if (l.tipo !== 'pedra' || l.fechadas[f.cogumelo]) promessa++; } } else fila = Math.max(fila, ++seguidas);
      if (f.v) { const p = [...f.plats].sort((a, b) => a.x0 - b.x0); p.forEach((q, i) => { const w = p[(i + 1) % p.length], vao = (i === p.length - 1 ? w.x0 + q.volta : w.x0) - q.x0 - (q.casas + w.casas) * M.PASSO / 2; espera = Math.max(espera, vao / Math.abs(f.v)); }); }
      if (f.tipo === 'ninfeia' && ant.tipo === 'pedra' && !f.plats.some((p) => !ant.fechadas[M.colunaDe(p.x0)])) orfa++;
      if (f.tipo === 'pedra' && ant?.tipo === 'pedra' && !f.fechadas.some((x, c) => !x && !ant.fechadas[c])) beco++;
    }
  }
  console.log(`  tipos: ${Object.entries(tipos).map(([k, v]) => `${k} ${(100 * v / (300 * 160)).toFixed(0)}%`).join(', ')}; até ${fila} fileiras de água seguidas`);
  ok(beco === 0 && orfa === 0, `nenhuma laje sem saída e nenhuma ninfeia sem entrada (${beco}, ${orfa})`); ok(promessa === 0, `todo cogumelo joga numa casa livre de laje (${promessa})`); ok(espera <= M.ESPERA_MAXIMA + 0.01, `nenhum vão de tronco demora mais que ${M.ESPERA_MAXIMA} s (${espera.toFixed(2)})`);
}

// ---------------------------------------------------------------- dá para passar? De CADA casa livre de cada laje, até a laje seguinte
{
  let casos = 0, presas = 0, lentas = 0, qual = '';
  for (let s = 1; s <= 25; s++) {
    const j = new M.Cachoeira(s * 7919); j.gera.em(150);
    for (const f of j.gera.fileiras.slice(0, 118)) {
      if (f.tipo !== 'pedra') continue;
      for (let c = 0; c < M.COLUNAS; c++) { if (f.fechadas[c] || c === f.cogumelo) continue; casos++; j.t = casos * 0.37 % 60; let achou = null; for (const olha of [3, 7, 16]) { achou = M.planejar(j, { r: f.r, plat: null, u: M.xDaColuna(c) }, 0, olha); if (achou?.chega) { if (olha > 7) lentas++; break; } } if (!achou?.chega) { presas++; qual = `semente ${s} fileira ${f.r} casa ${c} t ${j.t.toFixed(2)}`; if (process.env.QUAL) console.log(qual, [0, 1, 2, 3, 4].map((d) => { const q = j.gera.em(f.r + d); return q.tipo + (q.v ? q.v.toFixed(1) : '') + (q.tipo === 'pedra' ? q.fechadas.map((x) => (x ? '#' : '.')).join('') + (q.patos ? `P${q.patos.x.toFixed(1)} ${q.patos.v.toFixed(1)}` : '') : ''); }).join(' | ')); } }
    }
  }
  ok(presas === 0 && lentas < casos / 1000, `de toda casa de laje se chega na laje de cima (${casos} casas, ${presas} presas ${qual}; ${lentas} pedem mais de 7 s)`);
}

// ---------------------------------------------------------------- as subidas
const subir = (jeito, s, recorde = 0, ver = false) => {
  const j = new M.Cachoeira(s * 104729 + 11, recorde), p = new M.Piloto(j, M.JEITOS[jeito], s), antes = new Map(), c = { salto: 0, pend: 0, puxou: 0, foi: 0, voltou: 0, boia: 0, porQue: '', ele: 0, dragoes: 0, bronca: 0 };
  while (!j.acabou && j.relogio < 260) {
    p.passo(); j.passo(1 / 60);
    for (const [n, q] of [['eu', j.eu], ['par', j.par]]) { if (q.estado === 'fora') { antes.delete(n); continue; } const l = j.lugar(q), a = antes.get(n); if (a) { const d = Math.hypot(l.x - a[0], (l.r - a[1]) * 0.9); if (d > c.salto) { c.salto = d; c.porQue = `${n} ${q.estado}`; } } antes.set(n, [l.x, l.r]); }
    for (const a of j.avisos.splice(0)) { if (ver && !['pulo', 'pousou'].includes(a.tipo)) console.log(`   ${j.relogio.toFixed(1)}s ${j.maior} m  ${a.tipo} ${a.quem ?? ''} ${a.motivo ?? a.coisa?.tipo ?? ''}`); if (a.tipo === 'pendurado') c.pend++; if (a.tipo === 'abraco') c.puxou++; if (a.tipo === 'parFoi') c.foi++; if (a.tipo === 'parVoltou') c.voltou++; if (a.tipo === 'boia') c.boia++; if (a.tipo === 'dragao') c.dragoes++; if (a.tipo === 'quack') c.bronca++; }
  }
  return { j, c };
};
if (process.env.VER) { subir(process.env.VER, Number(process.env.SEMENTE) || 1, 0, true); process.exit(0); }
const res = {};
for (const jeito of ['perfeito', 'bom', 'sozinho', 'normal', 'comecando', 'afobado']) {
  const m = [], t = [], fichas = [], por = {}, soma = {}, contas = {}; let salto = 0, onde = '', presa = 0; const n = jeito === 'perfeito' ? 16 : N;
  for (let s = 1; s <= n; s++) {
    const { j, c } = subir(jeito, s, 30); if (!j.acabou) presa++; m.push(j.metros); t.push(j.relogio); fichas.push(j.premio().total); por[j.motivo] = (por[j.motivo] ?? 0) + 1; if (c.salto > salto) { salto = c.salto; onde = c.porQue; }
    for (const [k, v] of Object.entries(c)) if (typeof v === 'number') soma[k] = (soma[k] ?? 0) + v; for (const [k, v] of Object.entries(j.contas)) contas[k] = (contas[k] ?? 0) + v;
  }
  res[jeito] = { m, t, fichas, salto, onde, presa, soma, contas, n };
  console.log(`  ${jeito}: ${em(m, 0.5)} m (de ${em(m, 0.1)} a ${em(m, 0.9)}, o maior ${Math.max(...m)}), ${em(t, 0.5).toFixed(0)} s, ${media(fichas).toFixed(1)} fichas; cai por ${Object.entries(por).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  console.log(`      por subida: boia ${(soma.boia / n).toFixed(1)}, pendurado ${(soma.pend / n).toFixed(2)}, puxou ${(soma.puxou / n).toFixed(2)}, foi ${(soma.foi / n).toFixed(2)}, voltou ${(soma.voltou / n).toFixed(2)}, carpa ${(contas.carpas / n).toFixed(1)}, dragão ${(soma.dragoes / n).toFixed(2)}, cogumelo ${(contas.cogumelos / n).toFixed(1)}, lontra ${(contas.lontras / n).toFixed(1)}, patos ${(contas.patos / n).toFixed(1)}`);
}
const porMinuto = (r) => media(r.fichas) / ((media(r.t) + 5) / 60); // (com os 5 s de cair, ver o resultado e recomeçar)
const P = res.perfeito, B = res.bom, O = res.normal, C = res.comecando, A = res.afobado;
ok(em(P.m, 0.1) > 90, `sempre dá para passar: o robô perfeito passa dos 90 m em nove de cada dez (${em(P.m, 0.1)})`);
ok(em(B.m, 0.5) > em(O.m, 0.5) && em(O.m, 0.5) > em(C.m, 0.5) && em(C.m, 0.5) > em(A.m, 0.5), 'quem presta mais atenção sobe mais, e apertar sem olhar é o pior jeito');
ok(em(C.m, 0.5) >= 12, `quem está começando já sobe uns bons metros (${em(C.m, 0.5)})`); ok(em(O.m, 0.9) >= 48, `chegar no portão é raro mas acontece para quem joga normal (uma em dez passa de ${em(O.m, 0.9)} m)`);
ok(em(O.t, 0.5) > 25 && em(O.t, 0.5) < 95, `a subida normal dura ${em(O.t, 0.5).toFixed(0)} s: dá vontade de ir de novo`);
ok(media(O.fichas) > 1.6 && media(O.fichas) < 4.5 && media(B.fichas) < 9 && Math.min(...C.fichas.filter((_, i) => C.t[i] > 18)) >= 1, `as fichas: ${media(C.fichas).toFixed(1)} começando, ${media(O.fichas).toFixed(1)} normal, ${media(B.fichas).toFixed(1)} bom, e quem tentou não sai sem`);
ok(porMinuto(A) < porMinuto(O) * 1.35, `apertar sem olhar não é jeito de juntar ficha (${porMinuto(A).toFixed(1)} por minuto, contra ${porMinuto(O).toFixed(1)}`+')');
ok([O, C, A].every((r) => r.presa === 0), 'a subida acaba');
ok(Math.max(...Object.values(res).map((r) => r.salto)) < 0.7, `ninguém anda de estalo (o maior passo: ${Math.max(...Object.values(res).map((r) => r.salto)).toFixed(2)} m, ${Object.values(res).sort((a, b) => b.salto - a.salto)[0].onde})`);
ok(B.soma.pend / B.n > 0.25 && B.soma.puxou > 0 && res.sozinho.soma.foi > 0 && res.sozinho.soma.voltou > 0, 'o outro fica pendurado de vez em quando, dá para puxar, e quem não puxa o vê voltar mais adiante');
console.log(falhas ? `\n${falhas} FALHA(S)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
