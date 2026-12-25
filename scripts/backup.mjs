/**
 * O BACKUP DO PROGRESSO (menu → "💾 Backup do progresso", `core/codigoDoSave.ts`).
 *
 * O que este teste guarda:
 * - COPIAR: com progresso no save (dinheiro, uma flag, um contador), o
 *   "Copiar o meu progresso" põe na área de transferência um código que
 *   começa com ARISTORY e volta, decodificado, IGUAL ao save;
 * - O NAVEGADOR APAGOU (o caso do Safari depois de 7 dias): sem o save, o
 *   jogo abre do zero;
 * - RESTAURAR: colar o código pede um segundo toque, troca o save, recarrega,
 *   e o progresso volta inteiro; o save de antes da troca fica na cópia
 *   (`…antes`);
 * - CÓDIGO RUIM: um código cortado ou de outra coisa é recusado com aviso, e o
 *   save NÃO muda;
 * - o painel no computador e no celular em pé (fotos).
 *
 * Uso: node scripts/backup.mjs /tmp/bk
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? './backup';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium';
const CHAVE = 'aristory.save.v1';

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];

const contexto = await browser.newContext({ viewport: { width: 1150, height: 860 }, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await contexto.newPage();
page.on('pageerror', (e) => erros.push(e.message));
const espera = (ms) => page.waitForTimeout(ms);
const abrir = async () => {
  await page.goto(`${BASE}/?semNatal&cena=casa`, { waitUntil: 'networkidle' });
  await espera(3000);
};
const abrirBackup = async () => {
  await page.click('.menu-btn');
  await espera(300);
  await page.click('.menu .backup-btn');
  await espera(200);
};

// ------------------------------------------------------------ o progresso e o código
await abrir();
await page.evaluate(() => {
  window.jogo.ganhar(123);
  window.jogo.setFlag('teste:backup', true);
  window.jogo.bump('teste:backup:vezes', 7);
});
const saveDeAntes = await page.evaluate((k) => localStorage.getItem(k), CHAVE);
await abrirBackup();
await page.screenshot({ path: `${OUT}-painel.png` });
await page.click('.menu .backup .copiar');
await espera(500);
const codigo = await page.evaluate(() => navigator.clipboard.readText());
ok(/^ARISTORY-1Z?:/.test(codigo), `o código copiado começa com ARISTORY (${codigo.slice(0, 14)}…, ${codigo.length} letras para um save de ${saveDeAntes.length})`);
// (decodificado aqui mesmo, do jeito do `saveDoCodigo`: base64 e gzip)
const devolta = await page.evaluate(async (c) => {
  const compacto = c.startsWith('ARISTORY-1Z:');
  const bin = atob(c.slice(c.indexOf(':') + 1));
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  if (!compacto) return new TextDecoder().decode(bytes);
  const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new TextDecoder().decode(await new Response(fluxo).arrayBuffer());
}, codigo);
ok(devolta === saveDeAntes, 'o código decodificado é o save, igualzinho');
ok(/Copiado/.test(await page.textContent('.menu .backup .estado')), 'o aviso de copiado aparece');

// ------------------------------------------------------------ o navegador apagou
await page.evaluate((k) => localStorage.removeItem(k), CHAVE);
await abrir();
ok(await page.evaluate(() => window.jogo.carteira()) === 0, 'sem o save, o jogo abre do zero (carteira vazia)');
const saveApagado = await page.evaluate((k) => localStorage.getItem(k), CHAVE);

// ------------------------------------------------------------ código ruim
await abrirBackup();
await page.fill('.menu .backup .codigo', 'ARISTORY-1Z:isso-nao-e-um-save');
await page.click('.menu .backup .restaurar');
ok(/Toque de novo/.test(await page.textContent('.menu .backup .restaurar')), 'restaurar pede um segundo toque');
await page.click('.menu .backup .restaurar');
await espera(600);
ok(/não é um backup/.test(await page.textContent('.menu .backup .estado')), 'o código ruim é recusado com aviso');
ok(await page.evaluate((k) => localStorage.getItem(k), CHAVE) === saveApagado, 'com o código ruim, o save não muda');
// um JSON que não é save também não passa
await page.fill('.menu .backup .codigo', '{"version":2,"flags":{}}');
await page.click('.menu .backup .restaurar');
await page.click('.menu .backup .restaurar');
await espera(600);
ok(/não é um backup/.test(await page.textContent('.menu .backup .estado')), 'um JSON que não é save do AriStory é recusado');

// ------------------------------------------------------------ restaurar
await page.fill('.menu .backup .codigo', codigo);
await page.click('.menu .backup .restaurar');
await page.click('.menu .backup .restaurar');
await espera(400);
ok(/restaurado/.test(await page.textContent('.menu .backup .estado')), 'o aviso de restaurado aparece');
await page.waitForEvent('load', { timeout: 15000 }).catch(() => null);
await espera(3500);
const depois = await page.evaluate(() => ({
  carteira: window.jogo.carteira(),
  flag: window.jogo.flag('teste:backup'),
  vezes: window.jogo.stat('teste:backup:vezes'),
}));
ok(depois.carteira === 123 && depois.flag && depois.vezes === 7, `o progresso voltou inteiro (${JSON.stringify(depois)})`);
const copia = await page.evaluate((k) => localStorage.getItem(`${k}.antes`), CHAVE);
ok(copia === saveApagado, 'o save de antes da troca ficou guardado na cópia');

// ------------------------------------------------------------ no celular
const cel = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
await cel.goto(`${BASE}/?semNatal&cena=casa`, { waitUntil: 'networkidle' });
await cel.waitForTimeout(3000);
// (no celular de um save do zero o jogo abre numa fala; o menu se abre pelo próprio botão, por código)
await cel.evaluate(() => document.querySelector('.menu-btn').click());
await cel.waitForTimeout(300);
await cel.evaluate(() => document.querySelector('.menu .backup-btn').click());
await cel.waitForTimeout(300);
await cel.screenshot({ path: `${OUT}-celular.png` });
const cabe = await cel.evaluate(() => {
  const s = document.querySelector('.menu .sheet').getBoundingClientRect();
  return s.left >= 0 && s.right <= innerWidth;
});
ok(cabe, 'o painel cabe na largura do celular');

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) {
  console.log(`\n${falhas.length} falha(s)`);
  process.exit(1);
}
console.log('\ntudo certo');
