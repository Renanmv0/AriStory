/**
 * A folga da diagonal no teclado (src/core/Input.ts, `soltarSetaComFolga`).
 *
 * Para parar olhando na diagonal (cima + esquerda, por exemplo) era preciso
 * soltar as duas setas no mesmo quadro; soltando uma um tiquinho antes, o
 * corpo parava olhando reto. Agora a seta solta com a do outro eixo apertada
 * vale mais ~0,15 s. Este teste guarda:
 * - soltar as duas setas com um intervalo pequeno para na diagonal (setas e WASD);
 * - soltar uma e SEGURAR a outra continua virando reto depois da folga;
 * - trocar de lado no mesmo eixo (esquerda → direita) não fica preso na folga.
 *
 * Uso: node scripts/diagonal.mjs
 */
import { chromium } from 'playwright';

const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
const erros = [];
page.on('pageerror', (e) => erros.push('PAGEERROR: ' + e.message));

let falhas = 0;
const conferir = (nome, ok, detalhe = '') => {
  console.log(`${ok ? 'ok  ' : 'FALHOU'} ${nome}${detalhe ? ` — ${detalhe}` : ''}`);
  if (!ok) falhas++;
};

await page.goto(`${BASE}/?semNatal&cena=villa-lobos&entrada=portao`);
await page.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning, null, { timeout: 120000 });
await page.waitForTimeout(1500);
await page.mouse.click(550, 350);

const giro = () => page.evaluate(() => window.jogo.playerFacing());
const onde = () => page.evaluate(() => { const p = window.jogo.playerPosition(); return { x: p.x, z: p.z }; });
const diferenca = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** anda segurando as teclas até sair do lugar */
async function andar(teclas) {
  const p0 = await onde();
  for (const t of teclas) await page.keyboard.down(t);
  for (let i = 0; i < 60; i++) {
    const p = await onde();
    if (Math.hypot(p.x - p0.x, p.z - p0.z) > 0.6) break;
    await page.waitForTimeout(100);
  }
}
/** espera o corpo parar e assentar o giro */
async function assentar() {
  let antes = await onde();
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(250);
    const p = await onde();
    if (Math.hypot(p.x - antes.x, p.z - antes.z) < 0.005) break;
    antes = p;
  }
  await page.waitForTimeout(600);
  return giro();
}

// as referências: reto para cima e na diagonal, cada um segurado e solto junto
await andar(['ArrowUp']);
await page.keyboard.up('ArrowUp');
const cima = await assentar();
await andar(['ArrowUp', 'ArrowLeft']);
await page.evaluate(() => {
  // as duas no mesmo evento de quadro: o jeito que sempre funcionou
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft' }));
});
await page.keyboard.up('ArrowUp');
await page.keyboard.up('ArrowLeft');
const diagonal = await assentar();
conferir('a diagonal é outra direção que o reto', diferenca(cima, diagonal) > 0.6, `${cima.toFixed(2)} × ${diagonal.toFixed(2)}`);

// 1) soltar a esquerda e, 80 ms depois, a de cima: para na diagonal
for (const [a, b, nome] of [['ArrowLeft', 'ArrowUp', 'setas'], ['KeyA', 'KeyW', 'WASD']]) {
  await andar(['ArrowDown']);
  await page.keyboard.up('ArrowDown');
  await assentar();
  await andar([b, a]);
  await page.keyboard.up(a);
  await page.waitForTimeout(80);
  await page.keyboard.up(b);
  const g = await assentar();
  conferir(`soltar com 80 ms de intervalo para na diagonal (${nome})`, diferenca(g, diagonal) < 0.15, `${g.toFixed(2)}, diagonal ${diagonal.toFixed(2)}`);
}

// 2) soltar a esquerda e seguir segurando a de cima: vira reto depois da folga
await andar(['ArrowUp', 'ArrowLeft']);
await page.keyboard.up('ArrowLeft');
await page.waitForTimeout(900);
const p0 = await onde();
await page.waitForTimeout(500);
await page.keyboard.up('ArrowUp');
const g2 = await assentar();
conferir('soltar uma e segurar a outra segue reto', diferenca(g2, cima) < 0.15, `${g2.toFixed(2)}, reto ${cima.toFixed(2)}`);
const p1 = await onde();
conferir('e continua andando reto', Math.hypot(p1.x - p0.x, p1.z - p0.z) > 0.2);

// 3) esquerda → direita no mesmo eixo, com a de cima apertada: a esquerda não fica presa
await andar(['ArrowUp', 'ArrowLeft']);
await page.keyboard.up('ArrowLeft');
await page.keyboard.down('ArrowRight');
await page.waitForTimeout(700);
await page.evaluate(() => {
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' }));
});
await page.keyboard.up('ArrowUp');
await page.keyboard.up('ArrowRight');
const g3 = await assentar();
const espelho = 2 * cima - diagonal;
conferir('trocar de lado vira para a outra diagonal', diferenca(g3, espelho) < 0.15, `${g3.toFixed(2)}, esperado ${espelho.toFixed(2)}`);

conferir('sem erro na página', erros.length === 0, erros.join(' | '));
await browser.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
