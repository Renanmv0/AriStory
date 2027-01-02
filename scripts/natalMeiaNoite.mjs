/**
 * A NOITE DE NATAL DOS DOIS (`eventos/natal/meiaNoite.ts`, `docs/NATAL.md` §4),
 * no save de teste do Natal (`?natal&ate=noite`):
 *
 * - a CEIA: depois da noite dos presentes, o "Ir para casa esperar a meia-noite"
 *   (antes dela, nada); ir leva à sala com a flag da noite;
 * - a SALA DE NOITE: o relógio em cima da TV (23:52 e andando), o sofá
 *   oferecendo "Esperar a meia-noite", o céu de noite;
 * - a CENA: o sofá, a conversa, o relógio correndo, os dez tiques medidos até
 *   a meia-noite em ponto, os fogos pela janela (fagulhas no ar, medido), a
 *   dança na frente da árvore, a memória e a flag — uma foto em cada momento;
 * - o SONO: os dois cochilam no sofá e amanhece o dia 25 (a flag do dia de Natal);
 * - o DEPOIS: o sofá volta a ser sofá, e recarregando a sala é a de sempre
 *   (sem relógio, de dia).
 *
 * Uso: node scripts/natalMeiaNoite.mjs /tmp/mn   (CEL=1 no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/mn';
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
p.setDefaultTimeout(180000);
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
const clima = () => p.evaluate(() => window.jogo.climaDaMusica);
const rotulos = () => p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.enabled !== false).map((i) => i.label));
async function usar(label) {
  await p.evaluate((label) => {
    const it = window.jogo.current.world.interactables.find((i) => i.label === label && i.enabled !== false);
    if (!it) throw Error(label);
    window.jogo.debugPlace(it.x, it.z);
  }, label);
  await p.waitForFunction((label) => window.jogo.hot?.label === label && !window.jogo.transitioning, label);
  await p.keyboard.press('KeyE');
}
async function escolher(nome) {
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  await p.getByRole('button', { name: nome }).click();
}
const hora = () => p.evaluate(() => {
  const r = window.jogo.current.world.root.getObjectByName('relogio-da-sala');
  if (!r) return null;
  const min = r.children[r.children.length - 3].rotation.z;   // o ponteiro dos minutos
  const seg = r.children[r.children.length - 2].rotation.z;   // o dos segundos
  const m = Math.floor(((-min / (Math.PI * 2)) * 60 + 60.001) % 60);
  const s = Math.round(((-seg / (Math.PI * 2)) * 60 + 60) % 60);
  return { m, s };
});

// ------------------------------------------------------------ a ceia
await abrir('?natal&cena=quarto');
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
await abrir('?natal&ate=presentes&cena=ceia-de-natal');
ok(!(await rotulos()).includes('Ir para casa esperar a meia-noite'), 'antes da noite dos presentes, a ceia não manda para casa');
ok((await clima()) === 'ceia-de-natal', `a ceia toca a música dela (${await clima()})`);
await p.evaluate(() => { window.jogo.setFlag('natal:2026:presentes-da-escola'); });
const apareceu = await p.waitForFunction(() => window.jogo.current.world.interactables.some((i) => i.label === 'Ir para casa esperar a meia-noite' && i.enabled !== false), null, { timeout: 20000 }).then(() => true, () => false);
ok(apareceu, 'depois dela, o "Ir para casa esperar a meia-noite"');
await usar('Ir para casa esperar a meia-noite');
await escolher('🏠 Ir para casa');
await p.waitForFunction(() => window.jogo.current?.def.id === 'casa' && !window.jogo.transitioning);
await p.waitForTimeout(1500);
ok(await p.evaluate(() => window.jogo.flag('natal:2026:noite-em-casa')), 'chegou em casa com a flag da noite');
ok((await clima()) === 'noite-de-natal', `a sala de noite toca a canção de ninar de sininhos (${await clima()})`);

// ------------------------------------------------------------ a sala de noite
const h0 = await hora();
ok(!!h0 && h0.m >= 52 && h0.m <= 58, `o relógio em cima da TV, perto da meia-noite (23:${h0?.m})`);
ok((await rotulos()).includes('Esperar a meia-noite'), 'o sofá oferece "Esperar a meia-noite"');
await p.evaluate(() => window.jogo.debugPlace(1.4, 2.6));
await p.waitForTimeout(900);
await foto('00-sala-de-noite');

// ------------------------------------------------------------ a cena
await usar('Esperar a meia-noite');
await escolher('🕛 Esperar a meia-noite');
let n = 0;
const falas = [];
let viuDez = false, viuFogos = 0, viuDanca = false;
for (;;) {
  const r = await p.waitForFunction(() => {
    const d = document.querySelector('.dialogue.show');
    if (d && d.textContent !== window.__ultima) return { fala: d.querySelector('.text')?.textContent ?? '', quem: d.querySelector('.who')?.textContent ?? '' };
    if (!d && !window.jogo.player.locked) return { fim: true };
    return false;
  }, null, { polling: 250 }).then((h) => h.jsonValue());
  if (r.fim) break;
  await p.waitForTimeout(900);
  // (a fala vem letra a letra: lê só com ela inteira)
  await p.waitForFunction(() => window.jogo.ui.typing == null, null, { timeout: 60000 }).catch(() => {});
  const texto = await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent ?? '');
  falas.push(`${r.quem}: ${texto}`);
  n++;
  await foto(`cena-${String(n).padStart(2, '0')}`);
  if (texto.startsWith('Dez segundos')) {
    viuDez = true;
    const h = await hora();
    ok(h && h.m === 59 && h.s === 50, `o relógio correu até 23:59:50 (${h?.m}:${h?.s})`);
  }
  if (texto.startsWith('Meia-noite')) {
    const h = await hora();
    ok(h && h.m === 0 && h.s === 0, `meia-noite em ponto (${h?.m}:${h?.s})`);
    viuFogos = await p.evaluate(() => {
      let vivas = 0;
      window.jogo.current.world.root.getObjectByName('fogos-na-rua')?.traverse((o) => { if (o.isInstancedMesh) { const m = new o.matrixWorld.constructor(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); if (m.elements[0] > 0.001) vivas++; } } });
      return vivas;
    });
  }
  if (texto.startsWith('O nosso primeiro')) viuDanca = true;
  await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); window.__ultima = d?.textContent; d?.click(); });
  await p.waitForTimeout(250);
}
falas.forEach((f) => console.log('   ' + f));
ok(viuDez, 'a contagem começa no "Dez segundos!"');
ok(viuFogos > 20, `fogos no ar na meia-noite (${viuFogos} fagulhas)`);
ok(viuDanca, 'a dança na frente da árvore');
ok(await p.evaluate(() => window.jogo.flag('natal:2026:meia-noite')), 'a flag da meia-noite');
ok(await p.evaluate(() => window.jogo.temMemoria('natal-2026-meia-noite')), 'a memória "Meia-noite na sala"');
ok(falas.some((f) => f.includes('Bora deitar')) && falas.some((f) => f.includes('dormiu no sofá')), 'depois da dança, o cochilo no sofá e o bom dia de Natal');
ok(await p.evaluate(() => window.jogo.flag('natal:2026:dia-de-natal')), 'amanheceu o dia de Natal (a flag do dia 25)');
ok(await p.evaluate(() => !window.jogo.current.world.root.getObjectByName('relogio-da-sala')?.visible), 'de manhã o relógio da noite sumiu');
ok((await rotulos()).includes('Sentar no sofá'), 'o sofá volta a ser sofá');
ok(await p.evaluate(() => !window.jogo.player.locked), 'a dupla anda de novo');
ok((await clima()) === 'casa', `de manhã, a música de sempre da casa (${await clima()})`);
await foto('90-depois');
await abrir('?natal&cena=casa');
ok(await p.evaluate(() => !window.jogo.current.world.root.getObjectByName('relogio-da-sala')), 'recarregando, a sala é a de sempre');
ok(!(await rotulos()).includes('Esperar a meia-noite'), 'e o sofá não espera de novo');

// ------------------------------------------------------------ recarregou no meio: entre a dança e o amanhecer
// (a meia-noite marcada e o dia 25 não): a casa abre já no dia 25, com o aviso, e o parque é o do Natal
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
await abrir('?natal&ate=noite&cena=casa');
await p.evaluate(() => window.jogo.setFlag('natal:2026:meia-noite'));
ok(!(await p.evaluate(() => window.jogo.flag('natal:2026:dia-de-natal'))), 'a meia-noite marcada sem o dia 25 (a página caiu antes do amanhecer)');
await abrir('?natal&cena=casa');
ok(await p.evaluate(() => window.jogo.flag('natal:2026:dia-de-natal')), 'recarregando, o dia 25 chega sozinho');
const avisou = await p.waitForFunction(() => [...document.querySelectorAll('.toasts .toast')].some((t) => t.textContent.includes('cochilaram no sofá')), null, { timeout: 15000 }).then(() => true, () => false);
ok(avisou, '  com o aviso de que eles cochilaram no sofá');
ok(!(await p.evaluate(() => window.jogo.current.world.root.getObjectByName('relogio-da-sala'))), '  e a sala já de manhã');
ok((await clima()) === 'casa', `  com a música de sempre da casa (${await clima()})`);
await abrir('?natal&cena=villa-lobos');
ok((await clima()) === 'natal-na-neve', `o Villa-Lobos nevado toca a música de Natal (${await clima()})`);
await abrir('?natal&cena=clube');
ok((await clima()) === 'natal-na-neve', `e o clube nevado também (${await clima()})`);
await abrir('?semNatal&cena=villa-lobos');
ok((await clima()) === 'villa-lobos', `sem o ?natal, o parque de sempre (${await clima()})`);

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
