/**
 * O VOLUME DO JOGO no menu (pedido do Renan, 2026-12-28): aumentar e abaixar, e não só ligar e desligar.
 *
 * - de fábrica 70%, que soa como o jogo sempre soou; arrastar muda o som na hora, e o zero é mudo;
 * - o alto-falante desliga e, ligando, volta ao volume de antes; ← → e o E no teclado; tudo fica guardado ao recarregar;
 * - o ganho de verdade acompanha, e o som sai igual da proteção do volume alto (nada estala);
 * - as fotos no computador, no celular em pé, no estreito e no deitado, com o dedo arrastando.
 *
 * Uso: node scripts/volume.mjs /tmp/vo
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? './volume';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
let falhas = 0;
const ok = (sim, o, mais) => { console.log(`${sim ? '✓' : '✗'} ${o}${sim || mais === undefined ? '' : ` (${JSON.stringify(mais)})`}`); if (!sim) falhas += 1; };
const navegador = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--autoplay-policy=user-gesture-required'] });

async function pagina(largura, altura, dedo = false) {
  const c = await navegador.newContext({ viewport: { width: largura, height: altura }, hasTouch: dedo, isMobile: dedo, deviceScaleFactor: 2 });
  const p = await c.newPage(); p.setDefaultTimeout(30000);
  p.on('pageerror', (e) => ok(false, `erro na página: ${e.message}`));
  await abrir(p); return p;
}
async function abrir(p) {
  await p.goto(`${BASE}/?semNatal&cena=quarto`);
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning && !document.querySelector('.boot:not(.gone)'));
  await p.evaluate(() => { const r = window.jogo.renderer; r.render = () => {}; });
}
const le = (p) => p.evaluate(() => { const l = document.querySelector('.menu .volume'), a = window.jogo.audio; return { tela: l.querySelector('output').textContent, valor: l.querySelector('input').valueAsNumber, volume: a.volume, ligado: a.ligado, ganho: a.mestre ? +a.mestre.gain.value.toFixed(3) : null, aberto: window.jogo.ui.menuOpen }; });
const assentar = (p) => p.waitForTimeout(350);

{
  const p = await pagina(1280, 720);
  await p.click('.menu-btn'); await p.waitForTimeout(700);
  let e = await le(p); ok(e.tela === '70%' && e.valor === 70 && e.ganho === 0.9, 'de fábrica 70%, com o ganho de sempre (0,9)', e);
  await p.screenshot({ path: `${OUT}-computador.png` });
  const c = await p.locator('.menu .volume input').boundingBox(), em = (k) => [c.x + 14 + (c.width - 28) * k, c.y + c.height / 2];
  const som = () => p.evaluate(() => window.jogo.audio.contagem.get('menu') ?? 0), antes = await som();
  await p.mouse.move(...em(0.7)); await p.mouse.down(); await p.mouse.move(...em(0.3), { steps: 6 }); await assentar(p);
  e = await le(p); ok(e.volume === 30 && e.ganho > 0.2 && e.ganho < 0.35, 'arrastando para 30%, o som abaixa na hora', e);
  await p.mouse.up(); ok(await som() === antes + 1, 'e, ao soltar, toca uma amostra só');
  await p.screenshot({ path: `${OUT}-baixo.png`, clip: { x: 400, y: 0, width: 480, height: 720 } });
  await p.click('.menu .som-btn'); await assentar(p); e = await le(p);
  ok(!e.ligado && e.tela === 'mudo' && e.valor === 0 && e.ganho === 0, 'o alto-falante desliga', e);
  await p.screenshot({ path: `${OUT}-mudo.png`, clip: { x: 400, y: 0, width: 480, height: 720 } });
  await p.click('.menu .som-btn'); await assentar(p); e = await le(p); ok(e.volume === 30, 'e liga de novo no volume de antes', e);
  await p.mouse.move(...em(0.3)); await p.mouse.down(); await p.mouse.move(...em(0), { steps: 4 }); await p.mouse.up(); await assentar(p);
  e = await le(p); ok(!e.ligado && e.ganho === 0, 'arrastar até o zero é o mudo', e);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.keyboard.press('ArrowDown'); for (let i = 0; i < 9; i += 1) await p.keyboard.press(i % 2 ? 'ArrowRight' : 'd'); await assentar(p);
  e = await le(p); ok(e.volume === 90 && e.aberto, 'no teclado, ↓ chega nele e → aumenta de 10 em 10', e);
  await p.keyboard.press('ArrowLeft'); await p.keyboard.press('e'); e = await le(p); ok(!e.ligado, 'o E desliga', e);
  await p.keyboard.press('Enter'); await assentar(p); e = await le(p); ok(e.volume === 80 && e.aberto, 'e o Enter liga de novo', e);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
  const pico = await p.evaluate(async () => {
    // a proteção: o mesmo sinal, medido na entrada e na saída da curva
    const a = window.jogo.audio, an = a.ctx.createAnalyser(); an.fftSize = 32768; a.mestre.connect(an);
    const v = new Float32Array(an.fftSize); let m = 0; for (let i = 0; i < 12; i += 1) { if (i % 3 === 0) for (const s of ['tibum', 'memoria', 'buzina']) a.play(s); await new Promise((r) => setTimeout(r, 500)); an.getFloatTimeDomainData(v); for (const x of v) m = Math.max(m, Math.abs(x)); } return +m.toFixed(2);
  });
  e = await le(p); ok(e.volume === 100 && e.ganho > 1.4, 'no máximo, 1,6 vez o de sempre', e);
  ok(pico < 1, `no máximo, a música com três efeitos juntos chega a ${pico}, sem estourar`);
  await p.keyboard.press('ArrowUp'); ok(await p.evaluate(() => document.activeElement.classList.contains('close')), 'e ↑ sai do volume');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(!(await le(p)).aberto, 'o Esc fecha');
  await p.evaluate(() => window.jogo.audio.setVolume(45)); await abrir(p); await p.click('.menu-btn'); await p.waitForTimeout(400);
  e = await le(p); ok(e.volume === 45 && e.tela === '45%', 'recarregar guarda o volume', e);
  await p.close();
}
for (const [nome, l, a] of [['em-pe', 390, 844], ['estreito', 320, 568], ['deitado', 740, 360]]) {
  const p = await pagina(l, a, true);
  // com o menu FECHADO nada invisível pode pegar o dedo (o trilho já ficou vivo no meio da tela, mudando o volume e engolindo o manche)
  const vivos = await p.evaluate(() => [...document.querySelectorAll('#ui *')].filter((e) => { const t = getComputedStyle(e), r = e.getBoundingClientRect(); if (t.pointerEvents === 'none' || t.visibility === 'hidden' || r.width < 2 || r.bottom < 0 || r.top > innerHeight) return false; let o = 1; for (let q = e; q; q = q.parentElement) o *= +getComputedStyle(q).opacity; return o < 0.05; }).map((e) => `${e.tagName}.${e.className}`));
  ok(!vivos.length, `${nome}: com o menu fechado, nada invisível pega o dedo`, vivos);
  await p.tap('.menu-btn'); await p.waitForTimeout(700);
  const c = await p.locator('.menu .volume input').boundingBox(), x = (k) => c.x + 14 + (c.width - 28) * k, y = c.y + c.height / 2;
  const cdp = await p.context().newCDPSession(p), toque = (type, k) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x(k), y }] });
  await toque('touchStart', 0.7); for (const k of [0.75, 0.8, 0.9, 1]) await toque('touchMove', k); await toque('touchEnd'); await assentar(p);
  const e = await le(p), m = await p.evaluate(() => { const q = document.querySelector('.menu .volume'), r = q.getBoundingClientRect(), f = [...q.children].map((x) => x.getBoundingClientRect()).filter((b) => b.width); return { trilho: Math.round(q.querySelector('.trilho').getBoundingClientRect().width), dentro: r.left >= 0 && r.right <= innerWidth && f.every((b) => b.left >= r.left - 1 && b.right <= r.right + 1), rola: document.querySelector('.menu .rola').scrollHeight - document.querySelector('.menu .rola').clientHeight }; });
  ok(e.volume === 100 && m.dentro && m.trilho > 85, `${nome}: o dedo arrasta até o máximo, com um trilho de ${m.trilho} px${m.rola > 0 ? ` (o menu rola ${m.rola} px)` : ''}`, { e, m });
  await p.screenshot({ path: `${OUT}-${nome}.png` }); await p.close();
}
await navegador.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
