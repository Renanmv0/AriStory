/**
 * A COREOGRAFIA DA VALSA NO GELO, sem navegador (`src/eventos/natal/coreografiaNoGelo.ts`, docs/NATAL.md §5.11 parte 3).
 *
 * Empacota com o esbuild e roda no Node, como o `curling.mjs`. O que ele cobra (o pedido do Renan foi "animações muito
 * fluidas"): o relógio inteiro varrido de 5 em 5 milésimos, e NENHUM salto — nem na posição, nem no giro, nem em
 * ângulo nenhum da pose — de um passo para o outro; a velocidade da âncora sem degrau; os dois nunca um dentro do
 * outro; o salto subindo e descendo no tempo; e a dança começando e acabando parada.
 */
import { build } from 'esbuild';

const saida = await build({
  entryPoints: ['src/eventos/natal/coreografiaNoGelo.ts'],
  bundle: true, write: false, format: 'esm', platform: 'node',
});
const D = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);

let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas++; };

const valores = (p) => [
  p.tronco.frente, p.tronco.lado, p.tronco.torce, p.cabeca.frente, p.cabeca.lado, p.cabeca.torce,
  p.bracoE.frente, p.bracoE.abre, p.bracoE.torce, p.bracoD.frente, p.bracoD.abre, p.bracoD.torce,
  p.pernaE.frente, p.pernaE.abre, p.pernaE.torce, p.pernaD.frente, p.pernaD.abre, p.pernaD.torce,
  p.sobe, p.olhos, p.noAr,
];
const NOMES = ['tronco.frente', 'tronco.lado', 'tronco.torce', 'cabeca.frente', 'cabeca.lado', 'cabeca.torce',
  'bracoE.frente', 'bracoE.abre', 'bracoE.torce', 'bracoD.frente', 'bracoD.abre', 'bracoD.torce',
  'pernaE.frente', 'pernaE.abre', 'pernaE.torce', 'pernaD.frente', 'pernaD.abre', 'pernaD.torce', 'sobe', 'olhos', 'noAr'];

// ------------------------------------------------------------------------------------- 1. nenhum tranco
// Duas perguntas diferentes: (a) há SALTO (descontinuidade)? Num passo de 5 ms e num de 0,5 ms, um movimento contínuo
// anda dez vezes menos; um salto anda o mesmo. (b) a velocidade é de gente? (o teto de cada canal por passo)
const DT = 0.005;
const PLATEIA = 0.7;
const canais = (e) => {
  const v = [];
  for (const q of ['renan', 'ari']) v.push(e[q].x, e[q].y, e[q].z, e[q].giro, ...valores(e[q].pose));
  return v;
};
const NOME_DO_CANAL = [];
for (const q of ['renan', 'ari']) NOME_DO_CANAL.push(...[`${q} x`, `${q} y`, `${q} z`, `${q} giro`, ...NOMES.map((n) => `${q} ${n}`)]);
const TETO = (k) => { const c = k % 25; return c < 3 ? 0.03 : c === 3 ? 0.06 : 0.1; };
let piorSalto = [0, 0, ''];
let piorRapido = [0, 0, ''];
let antes = canais(D.estadoDaDanca(0, PLATEIA));
let velAntes = 0;
const pior = { vel: [0, 0] };
let menorDistancia = [9, 0];
let maiorAltura = [0, 0];
for (let C = DT; C <= D.FIM_DA_DANCA + 0.5; C += DT) {
  const e = D.estadoDaDanca(C, PLATEIA);
  const v = canais(e);
  let fino = null;
  for (let k = 0; k < v.length; k++) {
    const d = Math.abs(v[k] - antes[k]);
    const real = d * D.ritmoDaDanca(C); // na câmera lenta o relógio da dança anda mais devagar que o da tela
    if (real / TETO(k) > piorRapido[0]) piorRapido = [real / TETO(k), C, NOME_DO_CANAL[k]];
    if (d > 0.008) { // (perto de um pico o passo é miúdo e a conta engana)
      fino ??= canais(D.estadoDaDanca(C - DT / 10, PLATEIA));
      const r = Math.abs(v[k] - fino[k]) / d;
      if (r > piorSalto[0]) piorSalto = [r, C, NOME_DO_CANAL[k]];
    }
  }
  for (const q of ['renan', 'ari']) if (e[q].y > maiorAltura[0]) maiorAltura = [e[q].y, C];
  const dv = Math.abs(e.velocidade - velAntes);
  if (dv > pior.vel[0]) pior.vel = [dv, C];
  const dist = Math.hypot(e.renan.x - e.ari.x, e.renan.z - e.ari.z);
  if (dist < menorDistancia[0]) menorDistancia = [dist, C];
  antes = v;
  velAntes = e.velocidade;
}
const f = (v, n = 3) => v.toFixed(n);
ok(piorSalto[0] < 0.3, `nenhum salto: o pior canal anda ${f(piorSalto[0] * 100, 0)}% do passo em um décimo dele (contínuo ≈ 10%; em ${f(piorSalto[1], 2)} s, ${piorSalto[2]})`);
ok(piorRapido[0] <= 1, `velocidade de gente (o mais rápido usa ${f(piorRapido[0] * 100, 0)}% do teto, em ${f(piorRapido[1], 2)} s, ${piorRapido[2]})`);
ok(pior.vel[0] < 0.01, `velocidade da âncora sem degrau (o maior passo: ${f(pior.vel[0], 4)} m/s em ${f(pior.vel[1], 2)} s)`);
ok(menorDistancia[0] > 0.33, `os dois nunca um dentro do outro (o mais perto: ${f(menorDistancia[0])} m em ${f(menorDistancia[1], 2)} s)`);
ok(maiorAltura[0] > 1.0 && maiorAltura[0] < 1.3, `o salto lançado sobe ~1,15 m (${f(maiorAltura[0])} m em ${f(maiorAltura[1], 2)} s)`);

// ------------------------------------------------------------------------------------- 2. os momentos
const em = (C) => D.estadoDaDanca(C, PLATEIA);
ok(em(0).velocidade === 0 && em(D.FIM_DA_DANCA).velocidade === 0, 'parados no começo e no fim');
ok(em(D.PAUSA_DO_TOMBO).velocidade === 0, 'parados na conversa do tombo');
ok(em(D.MARCOS_DA_DANCA.noAr).ari.y > 0.9, `o Ari no alto do salto (${f(em(D.MARCOS_DA_DANCA.noAr).ari.y)} m)`);
ok(em(D.MARCOS_DA_DANCA.pouso + 0.05).ari.y < 0.02, 'o Ari pousou');
ok(em(D.MARCOS_DA_DANCA.deslizando).renan.pose.pernaE.frente > 1.2, 'o Renan sentado no gelo, as pernas para o alto');
ok(em(D.MARCOS_DA_DANCA.tchan).renan.pose.bracoE.abre > 2.0 && em(D.MARCOS_DA_DANCA.tchan).renan.pose.bracoD.abre > 2.0, 'o tchan: os braços para cima, em V');
ok(em(D.MARCOS_DA_DANCA.aviao).ari.pose.noAr > 0.99 && em(D.MARCOS_DA_DANCA.aviao).ari.pose.sobe > 0.9, 'o avião: ela no colo, no ar');
ok(em(D.MARCOS_DA_DANCA.mergulho).ari.pose.tronco.frente < -0.8, 'o mergulho: ela deitada para trás');
ok(D.ritmoDaDanca(45.7) < 0.45 && D.ritmoDaDanca(44) === 1 && D.ritmoDaDanca(47) === 1, 'a câmera lenta só no voo do salto');
// a pirueta e as voltas da valsa e do avião fecham em volta inteira (quem gira volta a olhar para o mesmo lado)
const PI = Math.PI;
const giro = (C, q) => em(C)[q].giro;
const volta = (a) => Math.abs(Math.sin(a / 2)) < 2e-3;
ok(volta(giro(42.199, 'renan') + PI / 2), 'a pirueta fecha em voltas inteiras (ele termina olhando para dentro da volta, como começou)');
// a distância andada (a âncora nunca volta para trás)
let d0 = 0, recuou = false;
for (let C = 0; C < D.FIM_DA_DANCA; C += 0.05) { const d = D.distanciaNaDanca(C); if (d < d0 - 1e-9) recuou = true; d0 = d; }
ok(!recuou && D.distanciaNaDanca(D.FIM_DA_DANCA) > 40, `a âncora só anda para a frente (${f(D.distanciaNaDanca(D.FIM_DA_DANCA), 1)} m no total)`);

console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
