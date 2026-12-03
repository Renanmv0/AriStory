/**
 * OS ENFEITES DE NATAL DE PERTO (docs/NATAL.md §1.3): na casa enfeitada (?natal&ate=ceia&cena=casa), tocar num enfeite
 * — ou o E rente a ele — leva a câmera até ele, os dois comentam, e ela volta para a isométrica.
 *
 * O que este teste guarda:
 * - LUGARES: de pé em qualquer ponto de interação da casa, quem tapa o close de uma peça vai para um lugar livre (fora dos
 *   colisores, no mesmo cômodo) que não aparece no quadro;
 * - PRIORIDADE: o ponto de cada enfeite só ganha bem rente a ele — de pé no ponto de cada móvel de antes (a máquina,
 *   a pia, a TV, a mesa…), o prompt continua sendo o do móvel; e no ponto de cada enfeite, o dele;
 * - o E DE VERDADE: nas meias, o E abre o close, a câmera de cena entra, os dois falam, ela sai e a dupla anda de novo;
 * - o CLIQUE DE VERDADE: o mouse em cima da casinha (no lote juntado) mostra a dica DELA, e o clique de longe abre o
 *   close sem a dupla pular pela sala (só quem tapa a câmera muda de lugar);
 * - no CELULAR: o dedo na almofada abre o close, e o dedo que começa em cima da árvore continua sendo o manche;
 * - as FOTOS de cada close (chegando e no fim da deriva), no computador e no celular (CEL=1).
 *
 * Uso: node scripts/natalDePerto.mjs /tmp/dp   (SO=prioridade|lugares|e|clique|dedo|fotos; IDS=meias,arvore nas fotos; CEL=1; ATE=noite|dia em outro ponto da história)
 */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const OUT = process.argv[2] ?? '/tmp/dp';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium';
const SO = process.env.SO?.split(',');
const IDS = process.env.IDS?.split(',');
const cel = !!process.env.CEL;
const ATE = process.env.ATE ?? 'ceia';
const parte = (n) => !SO || SO.includes(n);

const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const ctx = await browser.newContext(cel
  ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  : { viewport: { width: 1200, height: 800 } });
const p = await ctx.newPage();
const erros = [];
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });

await p.goto(`${BASE}/?natal&ate=${ATE}&cena=casa`, { waitUntil: 'networkidle' });
await p.waitForFunction(() => !!window.jogo?.current?.world?.root?.userData?.enfeitesDePerto, null, { timeout: 90000 });
await p.waitForTimeout(2000);

const dp = (fn, arg) => p.evaluate(fn, arg);
const ids = await dp(() => window.jogo.current.world.root.userData.enfeitesDePerto.ids);
console.log('enfeites de perto:', ids.join(' '));
const estado = () => dp(() => ({
  cam: !!window.jogo.cameraDeCena(),
  olhando: window.jogo.current.world.root.userData.enfeitesDePerto.olhando,
  travado: window.jogo.player.locked,
  eu: window.jogo.playerPosition(),
  par: window.jogo.companionPosition(),
}));
/** a tela de um ponto do mundo, pela isométrica */
const naTela = (xyz) => dp((v) => {
  const j = window.jogo;
  const q = j.iso.camera.position.clone().set(...v).project(j.iso.camera);
  const r = j.renderer.domElement.getBoundingClientRect();
  return { x: r.left + ((q.x + 1) / 2) * r.width, y: r.top + ((1 - q.y) / 2) * r.height };
}, xyz);
/** o navegador do teste anda a poucos quadros: espera a isométrica parar de seguir a dupla */
const assentar = async () => {
  let antes = null;
  for (let i = 0; i < 40; i++) {
    const agora = await dp(() => window.jogo.iso.camera.position.toArray().map((v) => v.toFixed(3)).join());
    if (agora === antes) return;
    antes = agora;
    await p.waitForTimeout(400);
  }
};
const centro = (id) => dp((i) => window.jogo.current.world.root.userData.enfeitesDePerto.centro(i), id);
const por = (x, z) => dp(([a, b]) => { window.jogo.releasePlayer(a, b, Math.PI); window.jogo.releaseCompanion(a + 0.7, b, Math.PI); }, [x, z]);
/** passa as falas (e responde "Deixar para depois" na árvore) até o close acabar */
const ateOFim = async () => {
  for (let i = 0; i < 80; i++) {
    const e = await estado();
    if (!e.olhando && !e.cam) return;
    if (await p.locator('.escolhas.show button').count()) await p.getByRole('button', { name: 'Deixar para depois' }).click();
    else if (await p.locator('.dialogue.show').count()) {
      if (cel) await p.locator('.dialogue.show').tap(); else await p.keyboard.press('KeyE');
    }
    await p.waitForTimeout(450);
  }
  throw new Error('o close não acabou');
};
const esperarFala = () => p.waitForFunction(() => document.querySelector('.dialogue.show') || document.querySelector('.escolhas.show'), null, { timeout: 30000 });

// ---------------------------------------------- a prioridade dos pontos
if (parte('prioridade')) {
  const pontos = await dp(() => window.jogo.current.world.interactables
    .filter((i) => i.available && (i.id.startsWith('casa:') || i.id.startsWith('natal:de-perto:')))
    .map((i) => ({ id: i.id, x: i.x, z: i.z })));
  const errados = [];
  for (const pt of pontos) {
    await dp(([a, b]) => { window.jogo.releasePlayer(a, b, 0); window.jogo.releaseCompanion(a + 1.5, b + 1.5, 0); }, [pt.x, pt.z]);
    await p.waitForTimeout(300);
    const hot = await dp(() => window.jogo.hot?.id ?? null);
    if (hot !== pt.id) errados.push(`${pt.id} → ${hot}`);
  }
  console.log('pontos conferidos:', pontos.length);
  assert.deepEqual(errados, [], `de pé no ponto de cada um, o prompt é o dele: ${errados.join(', ')}`);
}

// ---------------------------------------------- quem tapa o close vai para um lugar livre fora do quadro
if (parte('lugares')) {
  const r = await dp(() => {
    const h = window.jogo.current.world.root.userData.enfeitesDePerto;
    const pts = window.jogo.current.world.interactables.filter((i) => i.available).map((i) => [i.x, i.z]);
    const ruins = [];
    let tapavam = 0;
    for (const id of h.ids) for (const [x, z] of pts) {
      const l = h.lugarPara(id, x, z);
      if (l.tapava) tapavam++;
      if (l.tapa) ruins.push(`${id} de (${x.toFixed(1)},${z.toFixed(1)}) → (${l.x.toFixed(2)},${l.z.toFixed(2)})`);
    }
    return { n: pts.length, tapavam, ruins };
  });
  console.log(`lugares: ${r.n} pontos de partida, ${r.tapavam} tapavam algum close`);
  assert.ok(r.tapavam > 5, 'o teste começa de lugares que tapam');
  assert.deepEqual(r.ruins, [], 'quem tapava foi para um lugar fora do quadro');
}

// ---------------------------------------------- o E de verdade, nas meias
if (parte('e')) {
  await por(-1.85, -3.0);
  await p.waitForFunction(() => window.jogo.hot?.id === 'natal:de-perto:meias', null, { timeout: 8000 });
  await p.locator('.prompt.show').filter({ hasText: /Ver as meias/ }).waitFor();
  if (cel) await p.locator('.action-btn').tap(); else await p.keyboard.press('KeyE');
  await esperarFala();
  let e = await estado();
  assert.ok(e.cam && e.olhando && e.travado, `o E abre o close (${JSON.stringify(e)})`);
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${OUT}-e-meias.png` });
  await ateOFim();
  await p.waitForTimeout(400);
  e = await estado();
  assert.ok(!e.cam && !e.olhando && !e.travado, `a isométrica volta e a dupla anda (${JSON.stringify(e)})`);
  // e quem estava na frente das meias saiu do lugar, para um que a câmera não vê
  const tapa = await dp((v) => window.jogo.current.world.root.userData.enfeitesDePerto.lugarPara('meias', v.x, v.z).tapava, e.eu);
  assert.ok(!tapa && Math.hypot(e.eu.x + 1.85, e.eu.z + 3.0) > 0.3, `quem tapava a câmera foi para fora do quadro (${JSON.stringify(e.eu)})`);
}

// ---------------------------------------------- o clique de verdade, de longe, no lote juntado
if (parte('clique') && !cel) {
  await por(-3.4, 0.2);
  await assentar();
  const antes = await estado();
  const alvo = await naTela(await centro('casinha'));
  await p.mouse.move(alvo.x - 3, alvo.y);
  await p.mouse.move(alvo.x, alvo.y);
  await p.waitForTimeout(400);
  const dica = await dp(() => { const d = document.querySelector('.dica-3d'); return d?.classList.contains('show') ? d.textContent : null; });
  await p.screenshot({ path: `${OUT}-dica-casinha.png` });
  assert.match(dica ?? '', /casinha/i, `a dica é a da casinha (${dica}; ${JSON.stringify(alvo)}; sobre: ${await dp(() => window.jogo.apontador?.sobre?.obj?.name ?? '-')})`);
  await p.mouse.down();
  await p.mouse.up();
  await esperarFala();
  const durante = await estado();
  assert.ok(durante.olhando && durante.cam, 'o clique abre o close');
  const andou = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  assert.ok(andou(antes.eu, durante.eu) < 0.05 && andou(antes.par, durante.par) < 0.05,
    `de longe, a dupla não pula pela sala (${JSON.stringify({ antes, durante })})`);
  await ateOFim();
  // o festão inteiro é dele: a ponta da direita não vira "meias"
  await assentar();
  const ponta = await naTela([-2.3, 2.25, -3.98]);
  await p.mouse.move(ponta.x, ponta.y + 1);
  await p.mouse.move(ponta.x, ponta.y);
  await p.waitForTimeout(400);
  const dicaDaPonta = await dp(() => { const d = document.querySelector('.dica-3d'); return d?.classList.contains('show') ? d.textContent : null; });
  console.log('a ponta do festão:', dicaDaPonta);
  if (dicaDaPonta) assert.match(dicaDaPonta, /festão/, 'a ponta direita do festão é do festão');
  await p.mouse.move(5, 5);
}

// ---------------------------------------------- o dedo no celular
if (parte('dedo') && cel) {
  const cdp = await ctx.newCDPSession(p);
  const toque = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  // o dedo que começa em cima da árvore anda (ela é só do mouse)
  await por(1.4, 1.2);
  await assentar();
  const arv = await naTela([2.55, 1.0, 2.52]);
  const a0 = (await estado()).eu;
  await toque('touchStart', arv.x, arv.y);
  for (let i = 1; i <= 6; i++) { await toque('touchMove', arv.x - i * 12, arv.y - i * 12); await p.waitForTimeout(60); }
  await p.waitForTimeout(700);
  await toque('touchEnd', 0, 0);
  const a1 = (await estado()).eu;
  assert.ok(Math.hypot(a1.x - a0.x, a1.z - a0.z) > 0.3 && !(await estado()).olhando, 'o dedo em cima da árvore continua sendo o manche');
  // e o dedo na almofada abre o close dela (a dupla atrás do sofá, a almofada no meio da tela)
  await por(-1.5, 0.0);
  await assentar();
  const alm = await naTela(await centro('almofada'));
  await p.screenshot({ path: `${OUT}-dedo-antes.png` });
  await toque('touchStart', alm.x, alm.y);
  await p.waitForTimeout(120);
  await toque('touchEnd', 0, 0);
  await esperarFala();
  assert.ok((await estado()).olhando, 'tocar na almofada abre o close');
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}-dedo-almofada.png` });
  await ateOFim();
}

// ---------------------------------------------- as fotos de cada close
if (parte('fotos')) {
  for (const id of ids) {
    if (IDS && !IDS.includes(id)) continue;
    await dp((i) => { window.jogo.current.world.root.userData.enfeitesDePerto.ver(i); }, id);
    if (!(await estado()).olhando) { console.log(id, 'indisponível agora'); continue; }
    await esperarFala();
    // no relógio do JOGO (o navegador do teste anda a poucos quadros): logo depois de chegar, e no fim da deriva
    const t0 = await dp(() => window.jogo.elapsed);
    const ate = (s) => p.waitForFunction((t) => window.jogo.elapsed > t, t0 + s, { timeout: 300000 });
    await ate(0.4);
    await p.screenshot({ path: `${OUT}-${id}-a.png` });
    await ate(6.8);
    await p.screenshot({ path: `${OUT}-${id}-b.png` });
    // ninguém grande no quadro: a cabeça e o peito de cada um fora da tela, ou bem atrás da peça
    const noQuadro = await dp((i) => {
      const j = window.jogo, cam = j.cameraDeCena();
      if (!cam) return ['sem câmera de cena'];
      const c = j.current.world.root.userData.enfeitesDePerto.centro(i);
      const V = cam.position.constructor;
      const ate = cam.position.distanceTo(new V(...c));
      const fora = [];
      for (const [quem, pos] of [['eu', j.playerPosition()], ['par', j.companionPosition()]]) {
        for (const y of [0.95, 1.4]) {
          const v = new V(pos.x, y, pos.z).applyMatrix4(cam.matrixWorldInverse);
          const fundo = -v.z;
          if (fundo < 0.05 || fundo > ate + 1.2) continue;
          const meia = fundo * Math.tan((cam.fov * Math.PI) / 360);
          if (Math.abs(v.y) < meia && Math.abs(v.x) < meia * cam.aspect) fora.push(`${quem} y${y}`);
        }
      }
      return fora;
    }, id);
    assert.deepEqual(noQuadro, [], `${id}: ninguém da dupla no quadro do close`);
    await ateOFim();
    await p.waitForTimeout(300);
  }
}

assert.deepEqual(erros, [], 'sem erro no console');
console.log('ok — enfeites de perto');
await browser.close();
