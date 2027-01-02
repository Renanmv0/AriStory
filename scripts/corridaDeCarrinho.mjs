/**
 * A CORRIDA DE CARRINHO DO AEROPORTO — as regras, sem navegador (`src/minigames/corridaDeCarrinho/`,
 * `docs/VIAGEM-DOS-BEBITOS.md`). O que ele cobra: a pista é uma volta fechada, sem quina, com o globo dentro; cortar o
 * globo não conta volta, e andar para trás desconta; o carrinho do Bento e do Beto nunca entra em quem joga nem anda de
 * estalo; e o BALANÇO, em centenas de corridas com quatro jeitos de jogar (quem capricha quase sempre ganha, quem erra bastante
 * às vezes perde, parado perde), a corrida dura o bastante e a diferença no fim é apertada. A folga da pista contra os móveis de
 * verdade é do `scripts/aeroporto.mjs` (SO=corrida).
 *
 * Uso: node scripts/corridaDeCarrinho.mjs
 */
import { build } from 'esbuild';
const saida = await build({ stdin: { contents: `export * from './src/minigames/corridaDeCarrinho/index';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' });
const C = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
let falhas = 0; const ok = (c, m) => { console.log(`  ${c ? 'ok' : 'XX'}  ${m}`); if (!c) falhas++; };
const pista = new C.Pista(), T = pista.total, GLOBO = { x: -5.2, z: 3.2 };

// ---- a pista
let quina = 0, voltas = 0; for (let s = 0; s < T; s += 0.25) { const a = pista.em(s), b = pista.em(s + 0.25); quina = Math.max(quina, Math.abs(Math.atan2(Math.sin(b.giro - a.giro), Math.cos(b.giro - a.giro))) / 0.25); const f = Math.atan2(a.z - GLOBO.z, a.x - GLOBO.x), g = Math.atan2(b.z - GLOBO.z, b.x - GLOBO.x); voltas += Math.atan2(Math.sin(g - f), Math.cos(g - f)); }
ok(T > 50 && T < 75, `a volta tem ${T.toFixed(1)} m`); ok(quina < 1.0, `a curva mais fechada tem ${(1 / quina).toFixed(2)} m de raio`); ok(Math.abs(Math.abs(voltas) - Math.PI * 2) < 0.1, 'a pista dá uma volta inteira no globo');
{ // cortar caminho: ir reto sem dar a volta no globo
  const c = new C.Contador(pista, 0); for (let s = 0; s < 14; s += 0.1) { const a = pista.em(s); c.passo(a.x, a.z); } const antes = c.s; for (let k = 0; k <= 1; k += 0.02) c.passo(7 + k * 9, 4 + k * 2.4); ok(c.s < antes + 6 && c.s < T / 2, `voltando do meio do caminho sem o globo a conta não anda (${antes.toFixed(1)} m, depois ${c.s.toFixed(1)} m)`);
  const d = new C.Contador(pista, 0); for (let s = 0; s < 2 * T + 5; s += 0.1) { const a = pista.naPista(s, 0.8 * Math.sin(s)); d.passo(a.x, a.z); } ok(Math.abs(d.s - 2 * T - 5) < 0.6 && d.volta === 3, 'costurando na pista, duas voltas e cinco metros contam certo');
}

// ---- o balanço
const JEITOS = { capricha: { v: 5.0, erra: 0.03, cafe: 0.6 }, 'na média': { v: 4.8, erra: 0.13, cafe: 0.35 }, 'distraído': { v: 4.4, erra: 0.2, cafe: 0.15 }, parado: { v: 0, erra: 0, cafe: 0 } };
const correr = (jeito, semente, q = 60, folego = 1) => {
  let z = semente * 7919 + 13; const r = () => (z = (z * 16807) % 2147483647) / 2147483647, dt = 1 / q, j = JEITOS[jeito], eu = { s: -1.3, v: 0, l: -0.75, turbo: 0, cai: 0, x: 0, z: 0, giro: 0 }, m = new C.Rival(pista, -1.3, 0.9, folego, { espuma: 0.62 * T, troca: 0.45 * T, barriga: 6.2 });
  let t = 0, salto = 0, dentro = 0, trocas = 0, frente = 0; const F = C.VOLTAS * T, rel = r() * 0.12 - 0.06;
  while (t < 90 && eu.s < F && m.s < F) {
    t += dt; if (eu.cai > 0) eu.cai -= dt; else if (r() < j.erra * dt) eu.cai = 1.15; if (eu.turbo > 0) eu.turbo -= dt; else if (r() < j.cafe * dt * 0.25) eu.turbo = 1.3;
    const alvo = eu.cai > 0 ? 0 : (j.v + rel) * (eu.turbo > 0 ? 1.35 : 1); eu.v += Math.max(-15 * dt, Math.min(15 * dt, alvo - eu.v)); const s0 = eu.s, l0 = eu.l; eu.s += eu.v * dt / pista.esticado(eu.s, eu.l);
    // com os dois na frente, sai para o lado que tem mais espaço (como qualquer um faria)
    const perto = m.s - eu.s, d = pista.folga(m.s, 1) - m.l, e = pista.folga(m.s, -1) + m.l, quer = perto > -1.6 && perto < 4.5 ? m.l + (d > e ? 1.0 : -1.0) : Math.sin(eu.s * 0.17 + semente) * 0.8; eu.l += Math.max(-2 * dt, Math.min(2 * dt, quer - eu.l)); eu.l = pista.prender(eu.s, eu.l);
    let a = pista.naPista(eu.s, eu.l); const CORPO = C.CORPO, bate = () => CORPO.some((p) => CORPO.some((n) => Math.hypot(a.x + a.tx * p.d - m.x - Math.sin(m.giro) * n.d, a.z + a.tz * p.d - m.z - Math.cos(m.giro) * n.d) < p.r + n.r));
    if (bate()) { eu.s = s0; eu.v *= 0.8; const x = pista.naPista(eu.s, eu.l); a = x; if (bate()) { eu.l = pista.prender(eu.s, l0 + (l0 >= m.l ? 2 : -2) * dt); } a = pista.naPista(eu.s, eu.l); } Object.assign(eu, { x: a.x, z: a.z, giro: a.giro });
    const x = m.x, y = m.z; m.passo(dt, eu); salto = Math.max(salto, Math.hypot(m.x - x, m.z - y) / dt); if (bate()) dentro += dt; const f = Math.sign(eu.s - m.s); if (f && f !== frente) { if (frente) trocas++; frente = f; }
  }
  return { t, ganhou: eu.s >= F, dif: Math.abs(eu.s - m.s), salto, dentro, trocas };
};
const N = 200, soma = {}; for (const j of Object.keys(JEITOS)) { const c = Array.from({ length: j === 'parado' ? 10 : N }, (_, i) => correr(j, i + 1)), m = (f) => c.reduce((a, b) => a + f(b), 0) / c.length; soma[j] = { ganha: m((x) => +x.ganhou), t: m((x) => x.t), dif: m((x) => x.dif), trocas: m((x) => x.trocas), salto: Math.max(...c.map((x) => x.salto)), dentro: Math.max(...c.map((x) => x.dentro)) }; console.log(`      ${j}: ganha ${(soma[j].ganha * 100).toFixed(0)}%, ${soma[j].t.toFixed(1)} s, ${soma[j].dif.toFixed(1)} m de diferença no fim, ${soma[j].trocas.toFixed(1)} ultrapassagens (o maior tranco ${soma[j].salto.toFixed(1)} m/s, encostados ${soma[j].dentro.toFixed(2)} s)`); }
ok(soma.capricha.ganha > 0.88, 'quem capricha quase sempre ganha'); ok(soma['na média'].ganha > 0.6, 'quem joga na média ganha mais do que perde'); ok(soma['distraído'].ganha > 0.12 && soma['distraído'].ganha < 0.65, 'distraído, às vezes perde e às vezes ganha'); ok(soma.parado.ganha === 0, 'parado não ganha');
ok(soma.capricha.t > 28 && soma['distraído'].t < 65, 'a corrida dura meio minuto e pouco'); ok(soma['na média'].dif < 12, 'e acaba apertada'); ok(soma['na média'].trocas >= 1.5, 'com ultrapassagem'); ok(Math.max(...Object.values(soma).map((x) => x.salto)) < 9, 'o carrinho dos dois nunca anda de estalo'); ok(Math.max(...Object.entries(soma).map(([j, x]) => (j === 'parado' ? 0 : x.dentro))) < 0.3, 'e nunca atravessa quem joga');
{ const g = Array.from({ length: 150 }, (_, i) => correr('distraído', i + 1, 60, 0.92)).filter((x) => x.ganhou).length / 150; ok(g > soma['distraído'].ganha + 0.15, `depois de perder duas vezes eles vêm mais devagar, e o distraído ganha ${(g * 100).toFixed(0)}%`); }
{ const a = [20, 60].map((q) => Array.from({ length: 120 }, (_, i) => correr('na média', i + 1, q).ganhou).filter(Boolean).length / 120); ok(Math.abs(a[0] - a[1]) < 0.16, `a 20 e a 60 quadros a corrida é a mesma (${a.map((x) => (x * 100).toFixed(0) + '%').join(' e ')})`); }
console.log(falhas ? `\n${falhas} falha(s)` : '\nPASSOU'); process.exit(falhas ? 1 : 0);
