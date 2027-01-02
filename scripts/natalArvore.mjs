/**
 * A ÁRVORE GRANDE DE PERTO (`eventos/natal/noParque.ts`, `docs/NATAL.md` §5), no
 * save de teste do Natal (`?natal&ate=dia&cena=villa-lobos`): o "Olhar a árvore
 * de Natal" leva a câmera a passear em volta dela enquanto ela pisca.
 *
 * - a câmera desliza da isométrica até a árvore inteira, por cima dos ombros da
 *   dupla, e passa pelos planos de perto: os presentes do pé, o meio (as bolas e
 *   a espiral de luz) e de baixo até a estrela, dando a volta inteira;
 * - nos planos de perto ninguém da dupla aparece, e quem corre (o Flynn e o
 *   Rocco) nunca fica entre a câmera e a árvore;
 * - as luzinhas fazem o show (trocam mais que o pisca de sempre) e voltam ao de
 *   sempre no fim;
 * - as duas falas, a memória "Natal no Villa-Lobos", e a isométrica de volta,
 *   com quem joga solto.
 *
 * Uso: node scripts/natalArvore.mjs /tmp/na   (CEL=1 no celular em pé; VEZES=3 a pressa)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/na';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(300000);
p.on('pageerror', (e) => erros.push(e.message));
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(1500);
};
const foto = async (nome) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}.png` });
};

await abrir('?natal&cena=quarto');
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
await abrir('?natal&ate=dia&cena=villa-lobos');
ok(await p.evaluate(() => window.jogo.current.world.root.userData.arvoreDePerto?.plano() === null), 'antes de olhar, nada de passeio');

/** o pisca: quantas luzinhas dão um SALTO de brilho (mais de 40%) em 0,2 s de jogo — no pisca de sempre a onda
 * é mansa e quase nenhuma salta; no show elas acendem e apagam de uma vez */
const trocasDasLuzes = () => p.evaluate(async () => {
  const l = window.jogo.current.world.root.getObjectByName('luzes-da-arvore');
  const ler = () => { const a = l.instanceColor.array, r = []; for (let i = 0; i < a.length; i += 3) r.push(a[i] + a[i + 1] + a[i + 2]); return r; };
  let n = 0;
  for (let v = 0; v < 4; v++) {
    const a = ler();
    const t0 = window.jogo.elapsed;
    await new Promise((r) => { const f = () => (window.jogo.elapsed - t0 > 0.2 ? r() : requestAnimationFrame(f)); f(); });
    const b = ler();
    for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) / Math.max(a[i], b[i], 1e-3) > 0.4) n++;
  }
  return n;
});
const antesDoShow = await trocasDasLuzes();

// quem está no quadro da câmera de cena, e quem está ENTRE a câmera e a árvore
const noQuadro = () => p.evaluate(() => {
  const g = window.jogo, cam = g.cameraDeCena();
  if (!cam) return null;
  cam.updateMatrixWorld();
  const V = cam.position.constructor;
  const arv = g.current.world.root.getObjectByName('arvore-de-natal-do-parque').position;
  const ateArvore = new V(arv.x, 2, arv.z).applyMatrix4(cam.matrixWorldInverse).z * -1;
  const meia = Math.tan((cam.fov * Math.PI) / 360);
  const dentro = (x, y, z, raio) => {
    const v = new V(x, y, z).applyMatrix4(cam.matrixWorldInverse);
    const fundo = -v.z;
    if (fundo < 0.05) return null;
    const m = fundo * meia;
    return Math.abs(v.y) < m + raio && Math.abs(v.x) < m * cam.aspect + raio ? fundo : null;
  };
  // a árvore tapa? (os andares, como no natalDia.mjs): o raio da câmera até o ponto entra nos galhos
  const E = 1.15;
  const ANDARES = [[0.95, 1.78, 1.35], [1.62, 1.5, 1.25], [2.28, 1.24, 1.15], [2.9, 0.98, 1.05], [3.48, 0.74, 0.95], [4.02, 0.5, 0.92]].map(([y, r, h]) => [y * E, r * E, h * E]);
  const naArvore = (x, y, z) => {
    const r0 = Math.hypot(x - arv.x, z - arv.z);
    if (y < 0.45 * E && r0 < 1.95 * E) return true;
    return ANDARES.some(([y0, r, h]) => y >= y0 && y <= y0 + h && r0 < r * (1 - (y - y0) / h) * 0.85);
  };
  const tapado = (x, y, z) => {
    const o = cam.position;
    for (let k = 0.02; k < 0.98; k += 0.01) if (naArvore(o.x + (x - o.x) * k, o.y + (y - o.y) * k, o.z + (z - o.z) * k)) return true;
    return false;
  };
  const corpo = [[0.45, 0.22], [0.95, 0.26], [1.4, 0.4]];
  const visto = (x, z) => corpo.map(([y, r]) => (tapado(x, y, z) ? null : dentro(x, y, z, r))).filter((d) => d !== null);
  const eu = g.playerPosition(), par = g.companionPosition();
  // quem aparece ao fundo, pequeno e atrás da árvore, não atrapalha: atrapalha quem está entre a câmera e ela
  const frente = (q) => visto(q.x, q.z).some((f) => f < ateArvore + 1);
  const dupla = [eu, par].filter(frente).length;
  const correndo = [], corredores = [];
  g.current.world.root.traverse((o) => {
    if (o.userData?.bicho?.group === o && ['flynn', 'rocco'].includes(o.userData.peca)) {
      if (frente(o.position)) corredores.push(o.userData.peca);
      const d = visto(o.position.x, o.position.z);
      if (d.some((f) => f < ateArvore - 2.6)) correndo.push(`${o.userData.peca} a ${Math.min(...d).toFixed(1)} m (a árvore a ${ateArvore.toFixed(1)})`);
    }
  });
  return { dupla, correndo, corredores, plano: g.current.world.root.userData.arvoreDePerto.plano() };
});

// ------------------------------------------------------------ olhar a árvore
await p.evaluate(() => { const it = window.jogo.current.world.interactables.find((i) => i.id === 'natal:dia:arvore'); window.jogo.debugPlace(it.x, it.z); });
await p.waitForFunction(() => window.jogo.hot?.id === 'natal:dia:arvore' && !window.jogo.transitioning);
await foto('00-antes');
if (CEL) await p.locator('.action-btn').tap(); else await p.keyboard.press('KeyE');
await p.evaluate((v) => { window.jogo.current.world.root.userData.arvoreDePerto.ritmo.vezes = v; }, Number(process.env.VEZES || 3));
const PLANOS = ['inteira', 'presentes', 'presentes', 'meio', 'meio', 'estrela'];
const chegou = (n) => p.waitForFunction((n) => window.jogo.current.world.root.userData.arvoreDePerto.chegou() >= n, n);
let show = 0;
for (const [i, nome] of PLANOS.entries()) {
  await chegou(i + 1);
  const q = await noQuadro();
  ok(q?.plano === nome, `plano ${i + 1}: ${nome} (${q?.plano})`);
  // no plano aberto a dupla e quem veio assistir aparecem embaixo, de costas, de propósito
  if (nome !== 'inteira') {
    ok(q.dupla === 0, `  ninguém da dupla na frente da árvore (${q.dupla})`);
    ok(q.corredores.length === 0, `  nem o Flynn nem o Rocco na frente da árvore (${q.corredores.join(', ')})`);
  }
  await foto(`${String(i + 1).padStart(2, '0')}-${nome}`);
  if (i === 3) show = await trocasDasLuzes();
}
ok(show > antesDoShow * 2 + 20, `as luzinhas fazem o show (${show} saltos; no pisca de sempre, ${antesDoShow})`);
// a primeira fala, olhando a estrela
await p.locator('.dialogue.show').waitFor();
// a fala termina de escrever antes de ser lida (num navegador lento, a leitura pegava "Olha" pela metade)
await p.waitForFunction(() => window.jogo.ui?.typing == null, null, { timeout: 30000 }).catch(() => {});
ok(/tamanho dela/.test(await p.locator('.dialogue.show').innerText()), 'a fala da estrela');
await chegou(7);
await foto('07-estrela-no-alto');
await p.locator('.dialogue.show').click();
// a volta inteira: a árvore outra vez, e a segunda fala
await chegou(8);
await p.locator('.dialogue.show').filter({ hasText: /turma inteira/ }).waitFor();
const q8 = await noQuadro();
ok(q8?.plano === 'inteira', `a volta termina na árvore inteira (${q8?.plano})`);
await p.waitForTimeout(500);
await foto('08-inteira-de-novo');
// (sob carga, o primeiro clique só completa a máquina de escrever: espera ela terminar antes de fechar)
await p.waitForFunction(() => window.jogo.ui?.typing == null, null, { timeout: 30000 }).catch(() => {});
await p.locator('.dialogue.show').click();
// de volta à isométrica
await p.waitForFunction(() => !window.jogo.player.locked && !window.jogo.cameraDeCena());
ok(await p.evaluate(() => window.jogo.current.world.root.userData.arvoreDePerto.plano() === null), 'o passeio acabou');
ok(await p.evaluate(() => window.jogo.temMemoria('natal-2026-arvore-do-parque')), 'a memória "Natal no Villa-Lobos"');
await p.evaluate(() => new Promise((r) => { const t0 = window.jogo.elapsed; const f = () => (window.jogo.elapsed - t0 > 1.2 ? r() : requestAnimationFrame(f)); f(); }));
const depois = await trocasDasLuzes();
ok(depois < show / 2, `o pisca de sempre de volta (${depois} saltos)`);
await foto('09-de-volta');
const peso = await p.evaluate(() => window.jogo.renderer.info.render);
console.log(`   peso na isométrica, ao lado da árvore: ${peso.calls} desenhos, ${peso.triangles} triângulos`);
ok(erros.length === 0, `sem erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\nA árvore de perto OK');
