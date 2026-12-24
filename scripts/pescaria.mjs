/**
 * A PESCARIA SEM ANZOL, as REGRAS (sem navegador, `src/minigames/pescaria/`, `docs/CHALES.md`). O que ele cobra, em centenas
 * de rodadas com quatro jeitos de jogar: ninguém anda de estalo nem passa por dentro da cestinha, a rodada sempre acaba,
 * quem é delicado e escolhe volta com mais fichas que o apressado, quem só fica parado não sai de mão vazia, e a rodada
 * dura de um a dois minutos e meio.
 *
 * Uso: node scripts/pescaria.mjs
 */
import { build } from 'esbuild';
const saida = await build({ stdin: { contents: `export * from './src/minigames/pescaria/index';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral' });
const M = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; };
const JEITOS = {
  delicado: M.pilotoDelicado, // escolhe o peixe com ficha, chega manso, e foge dos enxeridos
  'de tecla': (j, m) => { // teclado: ou anda ou não anda; dá toquinhos quando chega perto
    const alvo = j.peixes.filter((p) => p.carga.tipo === 'ficha' && !['feliz', 'assustado'].includes(p.estado)).sort((a, b) => Math.hypot(a.u - j.cesta.u, a.v - j.cesta.v) - Math.hypot(b.u - j.cesta.u, b.v - j.cesta.v))[0]; if (!alvo) return [0, 0];
    const du = alvo.u - j.cesta.u, dv = alvo.v - j.cesta.v, d = Math.hypot(du, dv); if (d < 0.8) return [0, 0]; const toca = d > 1.8 ? 1 : (m.t = (m.t ?? 0) + 1) % 36 < 12 ? 1 : 0; return [Math.abs(du) > 0.25 ? Math.sign(du) * toca : 0, Math.abs(dv) > 0.25 ? Math.sign(dv) * toca : 0];
  },
  apressado: (j) => { const alvo = j.peixes.filter((p) => p.estado !== 'feliz').sort((a, b) => Math.hypot(a.u - j.cesta.u, a.v - j.cesta.v) - Math.hypot(b.u - j.cesta.u, b.v - j.cesta.v))[0]; if (!alvo) return [0, 0]; const du = alvo.u - j.cesta.u, dv = alvo.v - j.cesta.v, d = Math.hypot(du, dv); return d < 0.4 ? [0, 0] : [du / d, dv / d]; },
  parado: () => [0, 0],
};
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; }, media = (a) => a.reduce((x, y) => x + y, 0) / a.length, res = {};
let salto = 0, dentro = 0, n = 0, pares = 0, juntos = 0, presa = 0;
// (o quinto jeito é o delicado no poço do celular em pé, mais alto e mais estreito)
for (const [nome, f] of Object.entries({ ...JEITOS, 'delicado em pé': JEITOS.delicado })) {
  const fichas = [], tempo = [], sustos = [], tralha = []; let bigodes = 0;
  for (let s = 1; s <= 300; s++) {
    let z = s * 7919 + 13; const j = new M.Pescaria(() => (z = (z * 16807) % 2147483647) / 2147483647, nome.endsWith('em pé') ? M.POCO_EM_PE : M.POCO), m = {}, antes = new Map();
    while (!j.acabou && j.t < 400) {
      const [a, b] = f(j, m); j.passo(1 / 60, a, b);
      if (++n % 6 === 0 && j.t > 2) for (let a = 0; a < j.peixes.length; a++) for (let b = a + 1; b < j.peixes.length; b++) { pares++; if (M.apertoEntre(j.peixes[a], j.peixes[b]).quanto > (M.PEIXES[j.peixes[a].especie].tam + M.PEIXES[j.peixes[b].especie].tam) * 0.155) juntos++; }
      for (const p of j.peixes) { const q = antes.get(p.n); if (q) salto = Math.max(salto, Math.hypot(p.u - q[0], p.v - q[1])); antes.set(p.n, [p.u, p.v]); if (j.vazia <= 0 && Math.hypot(p.u - j.cesta.u, p.v - j.cesta.v) < M.PEIXES[p.especie].tam * 0.45) dentro++; /* (com ela lá em cima, a água é deles) */ }
      for (const a of j.avisos.splice(0)) if (a.tipo === 'trocou' && a.peixe.especie === 'bigode') bigodes++;
    }
    if (j.t >= 400) presa++; fichas.push(j.fichas + j.fichasDaTralha); tempo.push(j.t); sustos.push(j.sustos); tralha.push(j.tralhas.length);
  }
  res[nome] = { fichas: media(fichas), tempo: med(tempo) }; console.log(`  ${nome}: ${media(fichas).toFixed(1)} fichas (de ${Math.min(...fichas)} a ${Math.max(...fichas)}), ${med(tempo).toFixed(0)} s (até ${Math.max(...tempo).toFixed(0)}), ${media(sustos).toFixed(1)} sustos, ${media(tralha).toFixed(1)} tralhas, bigodudo em ${((bigodes / 300) * 100).toFixed(0)}%`);
}
ok(juntos / pares < 0.002, `ninguém nada por dentro de ninguém (${((100 * juntos) / pares).toFixed(2)}% dos pares, mais de um quarto do corpo)`); ok(salto < 0.05, `ninguém anda de estalo (o maior passo: ${(salto * 100).toFixed(1)} cm em 1/60 s)`); ok(dentro < 200, `ninguém nada por dentro da cestinha (${dentro} quadros)`);
ok(presa === 0, 'toda rodada acaba'); ok(res.delicado.fichas > res.apressado.fichas + 1 && res['de tecla'].fichas > res.apressado.fichas, 'a delicadeza rende mais que a pressa, no manche e no teclado'); ok(Math.abs(res['delicado em pé'].fichas - res.delicado.fichas) < 0.5, 'o poço do celular em pé rende o mesmo');
ok(res.parado.fichas >= 1, 'nem quem só espera volta de mão vazia'); ok(res.delicado.fichas > 3 && res.delicado.fichas < 5.6, 'a rodada boa rende de 3 a 5 fichas'); ok(res['de tecla'].tempo > 40 && res['de tecla'].tempo < 150, 'a rodada dura de um a dois minutos e meio');
console.log(falhas ? `\n${falhas} FALHA(S)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
