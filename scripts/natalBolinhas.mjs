/**
 * AS BOLINHAS DE NEVE DO DIA DE NATAL (`eventos/natal/bolinhasDeNeve.ts`, `docs/NATAL.md` §5.2), com ?natal&ate=dia:
 *
 * - ONDE: o botão só aparece na neve (num ponto de neve sim; no caminho varrido e na praça de pedrinha, não);
 * - FAZER: quem joga abaixa e levanta com a bolinha na mão; o botão vira "Jogar a bolinha no <par>" virado para ele;
 * - JOGAR NO PAR: a bolinha voa e acerta, o par devolve (abaixa, faz a dele, joga) e acerta quem joga; a memória
 *   "Guerra de neve" e a conta das trocas;
 * - NA TURMA: virado para alguém da turma, a bolinha acerta, ele pula e responde;
 * - NO VAZIO: virado para ninguém, ela cai uns passos adiante;
 * - fotos de cada momento, de perto.
 *
 * Uso: node scripts/natalBolinhas.mjs /tmp/nb   (CEL=1 no celular em pé)
 */
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = process.argv[2] ?? '/tmp/nb';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = !!process.env.CEL;
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const ctx = await browser.newContext(CEL ? { ...devices['iPhone 13'] } : { viewport: { width: 640, height: 640 } });
const p = await ctx.newPage();
p.setDefaultTimeout(180000);
p.on('pageerror', (e) => erros.push(e.message));

const ONDE = { x: -9, z: 26 };
await p.goto(`${BASE}/?natal&semNeveDoGalho&ate=dia&cena=villa-lobos&em=${ONDE.x},${ONDE.z}`);
await p.waitForFunction(() => window.jogo?.current?.world?.root?.userData?.bolinhasDeNeve && !window.jogo.transitioning);
await p.waitForTimeout(1500);

const B = 'window.jogo.current.world.root.userData.bolinhasDeNeve';
const estado = () => p.evaluate(`(() => { const b = ${B}; const pp = window.jogo.playerPosition(); return { naNeve: b.naNeve(pp.x, pp.z), en: b.botao.enabled, label: b.botao.label, mao: !!b.mao(), voos: b.voos.length }; })()`);
const cam = () => p.evaluate(() => {
  const a = window.jogo.playerPosition(), c = window.jogo.companionPosition(), V = a.constructor;
  const m = a.clone().add(c).multiplyScalar(0.5).setY(0.8);
  window.jogo.setCameraOmbro(new V(m.x + 3.2, 2.6, m.z + 3.2), m, 45);
});
/** vira quem joga para (x, z) e espera o botão dizer o alvo (o giro anda no relógio do jogo, lento no teste) */
const mirarAte = async (x, z, rotulo) => {
  await p.evaluate(([x, z]) => window.jogo.mirarJogador({ x, z }), [x, z]);
  await p.waitForFunction(`window.jogo.current.world.root.userData.bolinhasDeNeve.botao.label === ${JSON.stringify(rotulo)}`, null, { timeout: 30000 }).catch(() => {});
  await p.evaluate(() => window.jogo.mirarJogador(null));
};
const esperarB = (cond) => p.waitForFunction(`(() => { const b = ${B}; return ${cond}; })()`);
/** o botão só responde livre, e já eleito o prompt da vez (o jogo escolhe o prompt um quadro antes de ler a tecla;
 *  o arremesso e a bolinha do par andam no relógio do jogo, que no teste é lento) */
const apertar = async () => {
  await p.waitForFunction(`(() => { const b = ${B}; return !b.ocupado() && b.botao.enabled && window.jogo.hot === b.botao; })()`);
  await p.keyboard.press('KeyE');
};

// ------------------------------------------------- onde
const lugares = await p.evaluate(`(() => { const b = ${B}; return { neve: b.naNeve(${ONDE.x}, ${ONDE.z}), caminho: b.naNeve(1, 20), praca: b.naNeve(0, -16.5), lago: b.naNeve(-22, 12) }; })()`);
ok(lugares.neve && !lugares.caminho && !lugares.praca && !lugares.lago, `neve de pegar só na neve (neve ${lugares.neve}, caminho ${lugares.caminho}, praça ${lugares.praca}, lago ${lugares.lago})`);
let e = await estado();
ok(e.en && e.label === 'Fazer bolinha de neve', `na neve o botão é "${e.label}"`);

// ------------------------------------------------- fazer
await cam();
await apertar();
await p.waitForTimeout(250);
await p.screenshot({ path: `${OUT}/1-abaixando.png` });
await esperarB('b.mao()');
await p.waitForTimeout(900);
await p.screenshot({ path: `${OUT}/2-na-mao.png` });
e = await estado();
ok(e.mao, 'levantou com a bolinha na mão');
const par = await p.evaluate(() => window.jogo.companionName());
const cPar = await p.evaluate(() => { const c = window.jogo.companionPosition(); return { x: c.x, z: c.z }; });
await mirarAte(cPar.x, cPar.z, `Jogar a bolinha no ${par}`);
e = await estado();
ok(e.en && e.label === `Jogar a bolinha no ${par}`, `virado para o par, o botão é "${e.label}"`);

// ------------------------------------------------- jogar no par, e a devolução
const trocas0 = await p.evaluate(() => window.jogo.stat('natal.bolinhas.trocas'));
await apertar();
await esperarB('b.voos.length > 0');
await p.screenshot({ path: `${OUT}/3-voando.png` });
await esperarB('b.voos.length === 0');
await p.screenshot({ path: `${OUT}/4-acertou.png` });
await esperarB('b.voos.length > 0');
await p.screenshot({ path: `${OUT}/5-devolvendo.png` });
await esperarB('b.voos.length === 0');
await p.waitForTimeout(250);
await p.screenshot({ path: `${OUT}/6-levei.png` });
const depois = await p.evaluate(() => ({ trocas: window.jogo.stat('natal.bolinhas.trocas'), memoria: window.jogo.flag('natal-2026-guerra-de-neve') }));
ok(depois.trocas === trocas0 + 1, `o par devolveu (trocas ${trocas0} → ${depois.trocas})`);
ok(depois.memoria, 'a memória "Guerra de neve"');

// ------------------------------------------------- na turma
await p.waitForFunction(() => !window.jogo.transitioning);
const alvo = await p.evaluate(() => {
  const r = window.jogo.current.world.root;
  let liz = null;
  r.traverse((o) => { if (o.userData?.peca === 'tia-liz' && o.userData?.bicho) liz = o; });
  return liz ? { x: liz.position.x, z: liz.position.z } : null;
});
if (alvo) {
  // na neve, a 3 m da Tia Liz
  const lugar = await p.evaluate(([x, z]) => {
    const b = window.jogo.current.world.root.userData.bolinhasDeNeve;
    for (let r = 2.5; r < 5; r += 0.5) for (let a = 0; a < Math.PI * 2; a += 0.3) {
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (b.naNeve(px, pz)) return { x: px, z: pz };
    }
    return null;
  }, [alvo.x, alvo.z]);
  if (lugar) {
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z), [lugar.x, lugar.z]);
    await p.waitForTimeout(600);
    await apertar();
    await esperarB('b.mao()');
    await p.waitForTimeout(900);
    await mirarAte(alvo.x, alvo.z, 'Jogar a bolinha na Tia Liz');
    e = await estado();
    ok(e.label === 'Jogar a bolinha na Tia Liz', `virado para a Tia Liz, o botão é "${e.label}"`);
    const acertos0 = await p.evaluate(() => window.jogo.stat('natal.bolinhas.acertos'));
    await p.evaluate(([x, z]) => {
      const a = window.jogo.playerPosition(), V = a.constructor;
      window.jogo.setCameraOmbro(new V((a.x + x) / 2 + 3, 2.4, (a.z + z) / 2 + 3), new V((a.x + x) / 2, 0.8, (a.z + z) / 2), 45);
    }, [alvo.x, alvo.z]);
    await apertar();
    await esperarB('b.voos.length > 0');
    await esperarB('b.voos.length === 0');
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${OUT}/7-tia-liz.png` });
    const acertos = await p.evaluate(() => window.jogo.stat('natal.bolinhas.acertos'));
    ok(acertos === acertos0 + 1, `a bolinha acertou a Tia Liz (acertos ${acertos0} → ${acertos})`);
  } else ok(false, 'sem neve perto da Tia Liz');
} else ok(false, 'a Tia Liz no parque');

// ------------------------------------------------- no vazio
await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z), [ONDE.x, ONDE.z + 4]);
await p.waitForTimeout(500);
await apertar();
await esperarB('b.mao()');
await p.waitForTimeout(900);
// virado para longe do par
const longe = await p.evaluate(() => { const a = window.jogo.playerPosition(), c = window.jogo.companionPosition(); return { x: 2 * a.x - c.x, z: 2 * a.z - c.z }; });
await mirarAte(longe.x, longe.z, 'Jogar a bolinha de neve');
e = await estado();
ok(e.label === 'Jogar a bolinha de neve', `virado para ninguém, o botão é "${e.label}"`);
const sem0 = await p.evaluate(() => window.jogo.stat('natal.bolinhas'));
await apertar();
await esperarB('b.voos.length > 0');
await esperarB('b.voos.length === 0 && !b.mao()');
await p.waitForTimeout(300);
const sem = await p.evaluate(() => window.jogo.stat('natal.bolinhas'));
ok(sem === sem0 + 1, 'no vazio, ela cai uns passos adiante');

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros[0] : ''}`);
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
if (falhas.length) process.exit(1);
