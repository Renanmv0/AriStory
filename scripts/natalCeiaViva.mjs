/**
 * A CEIA DE NATAL DE NOITE, CERCADA E VIVA (`docs/NATAL.md` §1.5), no save de teste do Natal
 * (`?natal&ate=presentes&cena=ceia-de-natal`, com a chegada do Capy já vista):
 *
 * - OLHAR: a noite medida (o fundo e a névoa escuros, o luar fraco e do lado da câmera, o céu com a lua e as
 *   estrelas, as poças de luz no chão debaixo das lanternas e dos varais), o peso da isométrica, e as fotos — a
 *   isométrica de sempre (a do print do Renan), girada, de longe, e as tomadas de câmera de cena (a turma, o céu por
 *   cima da roda, as lanternas do caminho de perto).
 *
 * Uso: node scripts/natalCeiaViva.mjs /tmp/cv   (CEL=1 no celular em pé; SO=olhar roda uma parte)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/cv';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO ?? '';
const parte = (n) => !SO || SO.split(',').includes(n);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(240000);
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const sufixo = CEL ? '-cel' : '';
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(600);
};
const quadros = (n = 2) => p.evaluate((n) => new Promise((r) => {
  let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
}), n);
const foto = async (nome) => { await quadros(3); await p.screenshot({ path: `${OUT}/${nome}${sufixo}.png` }); };
/** a câmera de cena olhando de `de` para `para` */
const camera = (de, para) => p.evaluate(([de, para]) => {
  const V = window.jogo.current.world.root.position.constructor;
  window.jogo.setCameraOmbro(de ? new V(...de) : null, para ? new V(...para) : undefined, 52);
}, [de, para]);
const CEIA = '?natal&ate=presentes&cena=ceia-de-natal';

if (parte('olhar')) {
  await abrir(CEIA);
  // a dupla parada no lugar de entrada, a câmera isométrica de sempre
  await p.waitForTimeout(800);
  const noite = await p.evaluate(() => {
    const g = window.jogo, cena = g.scene ?? g.current.world.root.parent;
    let sol = null, amb = null;
    cena.traverse((o) => {
      if (o.isDirectionalLight && !sol) sol = o;
      if ((o.isAmbientLight || o.isHemisphereLight) && !amb) amb = o;
    });
    const fundo = cena.background?.getHex?.() ?? null;
    const lum = (h) => { if (h == null) return null; const r = (h >> 16) & 255, gg = (h >> 8) & 255, b = h & 255; return (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255; };
    const raiz = g.current.world.root;
    const lua = raiz.getObjectByName('ceu-da-ceia');
    const pocas = raiz.getObjectByName('pocas-de-luz-da-ceia');
    return {
      fundo, luzDoFundo: lum(fundo), nevoa: lum(cena.fog?.color?.getHex?.() ?? null),
      sol: sol ? { forca: sol.intensity, dir: sol.position.clone().sub(sol.target.position).normalize().toArray() } : null,
      ambiente: amb ? amb.intensity : null,
      lua: !!lua && lua.visible, escuro: !!raiz.getObjectByName('escuro-da-noite'), pocas: pocas ? (pocas.count ?? pocas.children?.length ?? 1) : 0,
    };
  });
  console.log('a noite:', JSON.stringify(noite));
  ok(noite.luzDoFundo !== null && noite.luzDoFundo < 0.25, `o fundo é de noite (luminância ${noite.luzDoFundo?.toFixed(3)})`);
  ok(noite.nevoa !== null && noite.nevoa < 0.3, `a névoa é de noite (luminância ${noite.nevoa?.toFixed(3)})`);
  ok(noite.sol && noite.sol.dir[2] > 0, 'a luz da festa vem do lado da câmera (de +z), para a frente das mesas não ficar na sombra');
  ok(noite.escuro, 'o escuro da noite em volta da festa (`escuro-da-noite`)');
  ok(!noite.lua, 'na isométrica o céu de cúpula fica escondido (a lua e as estrelas não caem no chão)');
  ok(noite.pocas >= 8, `as poças de luz no chão (${noite.pocas})`);
  // o peso da isométrica: a média de alguns quadros
  const peso = await p.evaluate(async () => {
    const info = window.jogo.renderer.info.render; let c = 0, t = 0;
    for (let i = 0; i < 10; i++) { await new Promise((r) => requestAnimationFrame(r)); c += info.calls; t += info.triangles; }
    return { calls: Math.round(c / 10), triangulos: Math.round(t / 10) };
  });
  console.log('peso da isométrica da ceia:', JSON.stringify(peso));
  await foto('01-iso');
  // A FESTA CLARA E O ESCURO EM VOLTA, medidos na foto (o Renan, 2026-12-04: "a mesa e tudo ficou escuro no geral").
  // A luminância média de um recorte em volta da mesa principal tem que ficar perto da do entardecer de antes
  // (0,632 medido no commit 1bbf42e, no computador): a noite se lê pelo que está em volta, e não por escurecer a festa.
  const brilho = await p.evaluate(async (src) => {
    const cam = window.jogo.iso.camera, V = window.jogo.current.world.root.position.constructor;
    const v = new V(0, 0.8, -1).project(cam);
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const k = img.width / innerWidth;
    // o recorte sempre dentro da foto (no celular em pé a mesa encosta na borda)
    const lum = (x0, y0, w, h) => { x0 = Math.min(Math.max(0, x0), img.width - w); y0 = Math.min(Math.max(0, y0), img.height - h); const d = x.getImageData(x0, y0, w, h).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (d.length / 4) / 255; };
    const mx = (v.x + 1) / 2 * img.width, my = (1 - v.y) / 2 * img.height;
    return { mesa: lum(Math.round(mx - 90 * k), Math.round(my - 60 * k), Math.round(180 * k), Math.round(120 * k)), canto: Math.min(lum(0, 0, Math.round(160 * k), Math.round(120 * k)), lum(0, img.height - Math.round(120 * k), Math.round(120 * k), Math.round(120 * k))) };
  }, 'data:image/png;base64,' + (await p.screenshot()).toString('base64'));
  console.log('a luz na foto:', JSON.stringify(brilho));
  ok(brilho.mesa >= 0.44, `a mesa está clara (luminância ${brilho.mesa.toFixed(3)}; o entardecer de antes dava 0,632)`);
  // no celular em pé o quadro é estreito e quase todo dentro da festa: o escuro em volta só se mede no computador
  if (!CEL) ok(brilho.canto <= 0.4 && brilho.canto < brilho.mesa * 0.8, `em volta está de noite (a neve nos cantos da esquerda, ${brilho.canto.toFixed(3)})`);
  // girada e de longe (as teclas de giro e zoom da câmera isométrica)
  const tamanho = await p.evaluate(() => window.jogo.iso.currentViewSize);
  await p.evaluate((t) => window.jogo.iso.setViewSize(t * 1.7), tamanho); await p.waitForTimeout(1800);
  await foto('02-iso-longe');
  await p.evaluate((t) => { window.jogo.iso.setViewSize(t); window.jogo.iso.rotate(1); window.jogo.iso.rotate(1); }, tamanho); await p.waitForTimeout(1800);
  await foto('03-iso-girada');
  await p.evaluate(() => { window.jogo.iso.rotate(-1); window.jogo.iso.rotate(-1); }); await p.waitForTimeout(1500);
  // as tomadas de câmera de cena: a turma, o céu por cima da roda, o caminho de lanternas
  await camera([0.38, 3.75, 9.33], [0, 1.03, -1.12]); await foto('04-turma');
  await camera([2, 1.6, 6], [-4, 6, -22]); await foto('05-ceu-e-roda');
  ok(await p.evaluate(() => window.jogo.current.world.root.getObjectByName('ceu-da-ceia')?.visible === true), 'na câmera de cena o céu da ceia aparece (a lua e as estrelas)');
  await camera([2.6, 0.9, 7.6], [0, 0.3, 4]); await foto('06-lanternas');
  await camera([-2.2, 1.5, 2.4], [-0.6, 0.9, -1]); await foto('07-mesa-de-perto');
  await camera(null); await quadros(3);
  ok(await p.evaluate(() => window.jogo.current.world.root.getObjectByName('ceu-da-ceia')?.visible === false), 'de volta à isométrica, o céu se esconde de novo');
}

console.log(erros.length ? `erros no console:\n  ${erros.join('\n  ')}` : 'sem erros no console');
if (erros.length) falhas.push('erros no console');
await browser.close();
if (falhas.length) { console.log(`\nFALHOU (${falhas.length}):\n  ${falhas.join('\n  ')}`); process.exit(1); }
console.log('\nA ceia viva OK');
