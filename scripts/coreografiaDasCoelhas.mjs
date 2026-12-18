/**
 * A COREOGRAFIA DE NATAL DAS COELHINHAS, sem navegador (`src/eventos/natal/coreografiaDasCoelhas.ts`, docs/NATAL.md
 * §5.15). Empacota com o esbuild e roda no Node, como o `dancaNoGelo.mjs`. O pedido do Renan foi "a animação da
 * coreografia bem fluida e bonita", então o que ele cobra é:
 *  - NENHUM salto: o relógio inteiro varrido de 5 em 5 ms, e em cada ponto o passo de meio milésimo — um movimento
 *    contínuo anda quase nada nele, um salto anda o mesmo tanto (em todo canal: posição, giro, cada junta, as orelhas);
 *  - velocidade de gente (a posição e o giro com teto);
 *  - as três e o Noel nunca um dentro do outro;
 *  - ninguém fora do tablado (o Noel só depois de subir) e ninguém abaixo dele;
 *  - começa e acaba na pose de sempre, e o ensaio do dia dá a volta sem emenda.
 */
import { build } from 'esbuild';

const saida = await build({ entryPoints: ['src/eventos/natal/coreografiaDasCoelhas.ts'], bundle: true, write: false, format: 'esm', platform: 'node' });
const D = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
const { poseDaCoelha, poseDoNoel, poseNoEnsaio, FIM_DA_COREOGRAFIA: FIM, PISO_DA_DANCA: PISO, TABLADO, PAPEIS, VOLTA_DO_ENSAIO, MARCOS_DAS_COELHAS: M } = D;

let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas++; };
const ang = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

const canaisC = (p) => ({
  x: p.x, z: p.z, y: p.y, agacha: p.agacha, frente: p.frente, lado: p.lado, rola: p.rola, quadril: p.quadril,
  bEa: p.bracos[0].abre, bEf: p.bracos[0].frente, bDa: p.bracos[1].abre, bDf: p.bracos[1].frente,
  pEa: p.pernas[0].abre, pEf: p.pernas[0].frente, pDa: p.pernas[1].abre, pDf: p.pernas[1].frente,
  cF: p.cabeca.frente, cL: p.cabeca.lado, cV: p.cabeca.vira, oT: p.orelhas.tras, oL: p.orelhas.lado, oA: p.orelhas.abre,
  sacode: p.sacode, estica: p.estica, olhos: p.olhos,
});
const canaisN = (p) => ({
  x: p.x, z: p.z, y: p.y, sentar: p.sentar, frente: p.frente, lado: p.lado,
  aEa: p.asas[0].abre, aEf: p.asas[0].frente, aDa: p.asas[1].abre, aDf: p.asas[1].frente, leque: p.leque, lequeInc: p.lequeInclina,
  pF: p.pescoco.frente, pV: p.pescoco.vira, pL: p.pescoco.lado, cF: p.cabeca.frente, cL: p.cabeca.lado, patE: p.patas[0], patD: p.patas[1], olhos: p.olhos,
});

// ------------------------------------------------------------------------------------------ 1. nenhum salto
const DT = 0.005, d = 0.0005;
const TETO = 0.012;          // por meio milésimo: 24 unidades por segundo (nenhum movimento daqui chega perto)
const TETO_GIRO = 0.012;     // 24 rad/s (a pirueta mais rápida tem ~15)
const saltos = new Map();
const anota = (quem, canal, t, v) => { const k = `${quem}.${canal}`; const a = saltos.get(k); if (!a || v > a.v) saltos.set(k, { t, v }); };
let maxVel = { v: 0 }, maxGiro = { v: 0 };
for (let t = 0; t <= FIM + 0.5; t += DT) {
  for (const quem of PAPEIS) {
    const a = poseDaCoelha(quem, t), b = poseDaCoelha(quem, t + d);
    const ca = canaisC(a), cb = canaisC(b);
    for (const k of Object.keys(ca)) { const v = k === 'rola' ? ang(cb[k], ca[k]) : Math.abs(cb[k] - ca[k]); if (v > TETO) anota(quem, k, t, v); }
    const g = ang(a.giro, b.giro); if (g > TETO_GIRO) anota(quem, 'giro', t, g);
    const vel = Math.hypot(b.x - a.x, b.z - a.z) / d; if (vel > maxVel.v) maxVel = { v: vel, quem, t };
    if (g / d > maxGiro.v) maxGiro = { v: g / d, quem, t };
  }
  const a = poseDoNoel(t), b = poseDoNoel(t + d);
  const ca = canaisN(a), cb = canaisN(b);
  for (const k of Object.keys(ca)) { const v = Math.abs(cb[k] - ca[k]); if (v > TETO) anota('noel', k, t, v); }
  const g = ang(a.giro, b.giro); if (g > TETO_GIRO) anota('noel', 'giro', t, g);
}
ok(saltos.size === 0, `nenhum salto em canal nenhum, de 5 em 5 ms${saltos.size ? ': ' + [...saltos].map(([k, s]) => `${k} em ${s.t.toFixed(3)} (${s.v.toFixed(3)})`).slice(0, 12).join('; ') : ''}`);
ok(maxVel.v < 3.2, `andando no máximo a ${maxVel.v.toFixed(2)} m/s (${maxVel.quem} em ${maxVel.t?.toFixed(2)})`);
ok(maxGiro.v < 20, `girando no máximo a ${maxGiro.v.toFixed(1)} rad/s (${maxGiro.quem} em ${maxGiro.t?.toFixed(2)})`);

// ------------------------------------------------------------------------------------------ 2. ninguém dentro de ninguém
const RAIO = { luna: 0.22, sol: 0.21, estrella: 0.23, noel: 0.36 };
let perto = { d: 9 };
for (let t = 0; t <= FIM; t += 0.01) {
  const corpos = PAPEIS.map((q) => ({ q, ...poseDaCoelha(q, t) }));
  const n = poseDoNoel(t);
  if (n.y > -TABLADO.altura + 0.02 || Math.hypot(n.x, n.z) < 3) corpos.push({ q: 'noel', ...n });
  for (let i = 0; i < corpos.length; i++) for (let j = i + 1; j < corpos.length; j++) {
    const a = corpos[i], b = corpos[j];
    const folga = Math.hypot(a.x - b.x, a.z - b.z) - RAIO[a.q] - RAIO[b.q];
    if (folga < perto.d) perto = { d: folga, t, par: `${a.q}×${b.q}` };
  }
}
ok(perto.d > 0.05, `ninguém encosta em ninguém (a menor folga: ${perto.d.toFixed(2)} m, ${perto.par} em ${perto.t.toFixed(2)})`);

// ------------------------------------------------------------------------------------------ 3. no tablado, e nunca abaixo
let fora = null, abaixo = null, noelFora = null;
for (let t = 0; t <= FIM; t += 0.01) {
  for (const q of PAPEIS) {
    const p = poseDaCoelha(q, t);
    if (Math.abs(p.x) > PISO.x || Math.abs(p.z) > PISO.z) fora ??= `${q} em ${t.toFixed(2)} (${p.x.toFixed(2)}, ${p.z.toFixed(2)})`;
    if (p.y < -0.001) abaixo ??= `${q} em ${t.toFixed(2)} (${p.y.toFixed(3)})`;
  }
  const n = poseDoNoel(t);
  if (t > M.noelSobe + 0.3 && (Math.abs(n.x) > PISO.x || Math.abs(n.z) > PISO.z)) noelFora ??= `em ${t.toFixed(2)} (${n.x.toFixed(2)}, ${n.z.toFixed(2)})`;
  if (n.y < -TABLADO.altura - 0.04) abaixo ??= `noel em ${t.toFixed(2)} (${n.y.toFixed(3)})`;
}
ok(!fora, `as três sempre dentro do tablado${fora ? ': ' + fora : ''}`);
ok(!noelFora, `o Noel dentro do tablado depois de subir${noelFora ? ': ' + noelFora : ''}`);
ok(!abaixo, `ninguém abaixo do chão${abaixo ? ': ' + abaixo : ''}`);
const naPlateia = poseDoNoel(10);
ok(Math.abs(naPlateia.y + TABLADO.altura) < 1e-6 && naPlateia.z > TABLADO.fundo / 2 + 0.4, 'o Noel assiste do chão, na frente do tablado');
ok(Math.abs(poseDoNoel(M.noelSobe + 0.5).y) < 0.05, 'e sobe no tablado');

// ------------------------------------------------------------------------------------------ 4. começa e acaba em pé
const repouso = (p) => Math.abs(p.bracos[0].abre - 0.45) < 0.02 && Math.abs(p.bracos[1].frente + 0.3) < 0.02 && Math.abs(p.y) < 0.01 && p.agacha < 0.01 && Math.abs(p.frente) < 0.01;
for (const q of PAPEIS) {
  ok(repouso(poseDaCoelha(q, 0)) && repouso(poseDaCoelha(q, 0.5)), `${q}: começa na pose de sempre`);
  ok(repouso(poseDaCoelha(q, FIM)) && ang(poseDaCoelha(q, FIM).giro, 0) < 0.05, `${q}: acaba na pose de sempre, de frente`);
}
const nFim = poseDoNoel(FIM);
ok(nFim.sentar < 0.01 && Math.abs(nFim.leque - 0.55) < 0.02, 'o Noel acaba de pé, com o leque de sempre');

// ------------------------------------------------------------------------------------------ 5. os momentos
const sol = poseDaCoelha('sol', M.saltoDaSol);
ok(sol.y > 0.5 && sol.pernas[0].abre > 1.1, `o salto da Sol: ${sol.y.toFixed(2)} m, as pernas abertas (${sol.pernas[0].abre.toFixed(2)})`);
let giroLuna = 0, prev = poseDaCoelha('luna', 22.4).giro;
for (let t = 22.4; t < 24.0; t += 0.005) { const g = poseDaCoelha('luna', t).giro; giroLuna += Math.atan2(Math.sin(g - prev), Math.cos(g - prev)); prev = g; }
ok(Math.abs(giroLuna) > 4 * Math.PI - 0.2, `a pirueta da Luna dá duas voltas (${(giroLuna / Math.PI / 2).toFixed(2)})`);
let rolou = 0;
for (let t = 23.3; t < 25.3; t += 0.01) rolou += ang(poseDaCoelha('estrella', t + 0.01).rola, poseDaCoelha('estrella', t).rola);
ok(rolou > 2 * Math.PI - 0.1, `a estrelinha da Estrella dá a volta (${rolou.toFixed(2)} rad)`);
const estrela = poseDaCoelha('luna', M.estrela);
ok(estrela.y > 0.5 && estrela.pernas[0].abre > 0.7 && estrela.bracos[0].abre > 2.2, 'a Luna é a estrela da ponta (no alto, em X)');
let giroNoel = 0; prev = poseDoNoel(41.3).giro;
for (let t = 41.3; t < 43.0; t += 0.005) { const g = poseDoNoel(t).giro; giroNoel += Math.atan2(Math.sin(g - prev), Math.cos(g - prev)); prev = g; }
ok(Math.abs(giroNoel) > 4 * Math.PI - 0.3, `o Noel gira duas voltas (${(giroNoel / Math.PI / 2).toFixed(2)})`);
ok(poseDoNoel(M.tombo + 0.3).sentar > 0.95, 'e senta de tonto');
ok(poseDoNoel(40).leque > 1.05, 'a árvore: o leque inteiro aberto');

// ------------------------------------------------------------------------------------------ 6. o ensaio do dia
let emenda = 0;
for (const q of PAPEIS) {
  const a = canaisC(poseNoEnsaio(q, VOLTA_DO_ENSAIO - 0.0005)), b = canaisC(poseNoEnsaio(q, VOLTA_DO_ENSAIO + 0.0005));
  for (const k of Object.keys(a)) emenda = Math.max(emenda, Math.abs(a[k] - b[k]));
  let pior = 0;
  for (let t = 0; t < VOLTA_DO_ENSAIO * 2; t += DT) {
    const p = canaisC(poseNoEnsaio(q, t)), r = canaisC(poseNoEnsaio(q, t + d));
    for (const k of Object.keys(p)) pior = Math.max(pior, Math.abs(p[k] - r[k]));
  }
  ok(pior < TETO, `${q}: o ensaio sem salto (${pior.toFixed(4)})`);
}
ok(emenda < 0.01, `o ensaio dá a volta sem emenda (${emenda.toFixed(4)})`);

console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
