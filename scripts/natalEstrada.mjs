// A ESTRADA DO BEBITO NO NATAL (docs/NATAL.md §5.17): sem o Natal e acabado ele, a estrada de sempre (verde, sem floco); desde a
// primeira neve (?natal&ate=ceia) nevada — o chão, a pista só polvilhada, os canteiros enterrados, os flocos fora do
// carro —; nas noites de Natal, de noite (o céu, as poças dos postes, o farol na pista, os faróis acesos); e no dia 25
// ninguém da turma na estrada. E andando de verdade, com o piloto de teste, sem erro.
//   node scripts/natalEstrada.mjs /tmp/es     SO=sem|dia|noite|dia25   CEL=1 no celular em pé
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const OUT = process.argv[2] ?? '/tmp/natal-estrada';
mkdirSync(OUT, { recursive: true });
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const SO = process.env.SO?.split(',');
const quer = (p) => !SO || SO.includes(p);
const CEL = process.env.CEL === '1';
let falhas = 0;
const ok = (c, t) => { console.log(`${c ? '✓' : '✗'} ${t}`); if (!c) falhas++; };
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const erros = [];
async function abrir(query, viagem) {
  const p = await b.newPage(CEL ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 640, height: 400 } });
  p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
  await p.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await p.goto(`${BASE}/?semNatal&${query}&cena=viagem-de-carro&viagem=${viagem}`);
  await p.waitForFunction(() => window.jogo?.current?.world && !window.jogo.transitioning, null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  return p;
}
const ver = (p) => p.evaluate(() => {
  const g = window.jogo, r = g.current.world.root, v = window.aristoryBebitoMobile.viagem;
  const n = r.userData.neve; const fundo = g.scene.background;
  const novas = r.userData.novidadesDaViagem ?? {};
  return {
    neve: n ? { trocados: n.trocados, nevados: n.nevados, flocos: n.flocos.malha.visible } : null,
    noite: !!r.userData.noiteLaFora, claro: (fundo.r + fundo.g + fundo.b) / 3, clarao: !!r.getObjectByName('clarao-dos-farois'),
    pocas: r.getObjectByName('luz-dos-postes-na-neve')?.count ?? 0,
    encontro: novas.encontro?.personagem ?? null, cookie: !!novas.cookie, daRota: v.rota.encontro?.personagem ?? null,
    calls: g.renderer.info.render.calls, tris: g.renderer.info.render.triangles,
  };
});
const andar = (p, ate, seg = 60) => p.evaluate(() => { const v = window.aristoryBebitoMobile.viagem; v.piloto = 'bom'; v.vezes = 2.5; })
  .then(() => p.waitForFunction((s) => { document.querySelector('.dialogue.show')?.click(); return window.aristoryBebitoMobile.viagem.estado.s > s; }, ate, { timeout: seg * 1000, polling: 200 }))
  .then(() => true, () => false);

if (quer('sem')) {
  for (const [q, nome] of [['bebito', 'sem o Natal'], ['natal&ate=fim', 'acabado o Natal']]) {
    const p = await abrir(q, 'ida,renan,7');
    const e = await ver(p);
    ok(!e.neve && !e.noite && !e.clarao, `${nome}: a estrada de sempre, sem neve nem noite`);
    await p.screenshot({ path: `${OUT}/sem-${q === 'bebito' ? 'natal' : 'fim'}.png` });
    await p.close();
  }
}
if (quer('dia')) {
  const p = await abrir('natal&ate=ceia', 'ida,renan,7');
  const e = await ver(p);
  ok(e.neve && e.neve.trocados > 10 && e.neve.nevados > 20, `com neve: ${e.neve?.trocados} pedaços de chão trocados e ${e.neve?.nevados} malhas brancas por cima`);
  ok(!e.noite && !e.clarao && e.claro > 0.5, `e de dia (o céu em ${e.claro.toFixed(2)})`);
  await p.screenshot({ path: `${OUT}/dia-0.png` });
  ok(await andar(p, 130), 'o piloto de teste anda na neve');
  await p.screenshot({ path: `${OUT}/dia-1.png` });
  console.log(`  o peso: ${e.calls} desenhos, ${e.tris} triângulos`);
  await p.close();
}
if (quer('noite')) {
  const p = await abrir('natal&ate=noite25', 'volta,renan,4');
  const e = await ver(p);
  ok(e.neve && e.noite && e.claro < 0.25, `na última noite: nevada e de noite (o céu em ${e.claro.toFixed(2)})`);
  ok(e.clarao && e.pocas > 5, `o farol na pista e ${e.pocas} poças de poste na neve`);
  await p.screenshot({ path: `${OUT}/noite-0.png` });
  ok(await andar(p, 130), 'e o carro anda de noite');
  await p.screenshot({ path: `${OUT}/noite-1.png` });
  await p.close();
}
if (quer('dia25')) {
  const p = await abrir('natal&ate=dia', 'ida,renan,7');
  const e = await ver(p);
  ok(e.neve && !e.noite, 'no dia 25: nevada e de dia');
  ok(!!e.daRota && e.encontro === null && !e.cookie, `ninguém da turma na estrada (a rota sorteava ${e.daRota}): estão todos no parque`);
  await p.close();
}
ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await b.close();
console.log(falhas ? `${falhas} falha(s)` : 'tudo certo');
process.exit(falhas ? 1 : 0);
