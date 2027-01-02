/**
 * O FINAL DA VILLA KOISA (`docs/O-AVESSO.md`, a etapa 6), com o relógio na mão do teste (a página só desenha na foto). Cada pedaço abre pelo
 * atalho `&fim=` e é jogado pela tela: as falas na ordem com uma foto de cada, o que o save ganha, a dupla solta fora dos colisores no fim,
 * e recarregar sem repetir.
 *
 * Uso: node scripts/oFinal.mjs /tmp/of   (SO=papel|lua|perola1|porta|xicara|costas|perola2|varanda|perola3|fonte|levar|reencontro|chale|motivo|voltar|pegadas|caramelo|postal|depois|fora|inteira; CEL=1, CEL=deitado; QUEM=renan; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/of', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL, SO = process.env.SO?.split(','), SEM = process.env.SEM_FOTOS === '1', LINK = '/?aeroporto&chales&semChegada&avesso&chaveiros';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: CEL === 'deitado' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
const preparar = async () => {
  await p.addStyleTag({ content: '*{transition:none!important;animation-duration:0s!important}' });
  await p.evaluate(() => {
    const j = window.jogo; if (window.andar) return; j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 1 / 30;
    j.renderer.render = (a, c) => { if (agora) desenha(a, c); else { a.updateMatrixWorld(); if (!c.parent) c.updateMatrixWorld(); } }; j.clock.getDelta = () => passo;
    window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); if (f?.() === false) return i; if (i % 4 === 0) await 0; } return n; };
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 1 / 30; agora = false; };
    window.livre = (x, z, r = 0.42) => { const w = j.current.world, b = w.bounds; if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return false; for (const c of w.colliders) { if (c.kind === 'circle') { if (Math.hypot(x - c.x, z - c.z) < r + c.r - 0.01) return false; } else { const co = Math.cos(-c.rot), s = Math.sin(-c.rot), rx = x - c.x, rz = z - c.z, lx = rx * co - rz * s, lz = rx * s + rz * co, dx = Math.max(Math.abs(lx) - c.hw, 0), dz = Math.max(Math.abs(lz) - c.hd, 0); if (Math.hypot(dx, dz) < r - 0.01) return false; } } return true; };
    window.papelAberto = () => j.ui.memoriasOpen;
    window.pos = (x, z, f = 0) => { j.releasePlayer(x, z, f); j.releaseCompanion(x + 0.9, z + 0.3, f); };
    j.ui.fade = async () => {};
  });
  if (process.env.QUEM === 'renan') await p.evaluate(() => { if (window.jogo.playerId() !== 'renan') window.jogo.swapCharacters(); });
};
const naCena = (id) => p.waitForFunction((id) => window.jogo?.current?.def?.id === id && !window.jogo.transitioning, id);
const abrir = async (passo, cena) => { await p.goto(new URL(`${LINK}&fim=${passo}`, BASE).href, { waitUntil: 'domcontentloaded' }); await naCena(cena); await preparar(); await p.evaluate(() => window.andar(4)); };
const recarregar = async (cena) => { await p.goto(new URL(`/?aeroporto&avesso&cena=${cena}`, BASE).href, { waitUntil: 'domcontentloaded' }); await naCena(cena); await preparar(); await p.evaluate(() => window.andar(60)); };
let nFoto = 0; const foto = async (n) => { if (SEM) return; await p.evaluate(() => { document.querySelectorAll('.cartao,.toast').forEach((e) => e.remove()); window.retratar(); }); await p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` }); };
const estado = () => p.evaluate(() => { const j = window.jogo; return { fala: j.emDialogo(), solto: j.andandoLivre('jogador') && !j.emCameraDeCena() && !j.emDialogo(), passo: window.aristoryAeroporto.passoDoFinal(), cena: j.current.def.id }; });
const texto = async () => { for (let i = 0; i < 90; i++) { const t = await p.evaluate(() => (window.jogo.ui.typing == null ? `${window.jogo.ui.dialogueWho.textContent}: ${window.jogo.ui.dialogueText.textContent}` : null)); if (t !== null) return t; await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(1)); await p.waitForTimeout(15); } return ''; };
/** joga a cena até a dupla ficar solta: uma foto por fala (`so`: só das que casam), respondendo as perguntas com `respostas` em fila */
const jogar = async (nome, { max = 3600, respostas = [], marcos = [], so = null, sozinha = false } = {}) => {
  const falas = [], vistos = new Set(); let n = 0; if (sozinha) await p.evaluate(() => window.andar(240, () => (window.jogo.emCameraDeCena() || window.jogo.emDialogo() ? false : undefined))); // (a que começa por conta própria, no sossego)
  for (let giro = 0; giro < 140; giro++) {
    const r = await p.evaluate(async ({ max, vistos }) => { const j = window.jogo; let m = null; const k = await window.andar(max, () => { const ms = window.aristoryAeroporto.carpas.marcos; m = ms.find((q) => !vistos.includes(q)) ?? null; return m || j.emDialogo() || window.papelAberto() || j.transitioning || (j.andandoLivre('jogador') && !j.emCameraDeCena()) ? false : undefined; }); return { k, m, fala: j.emDialogo(), troca: j.transitioning, solto: j.andandoLivre('jogador') && !j.emCameraDeCena() && !j.emDialogo(), papel: window.papelAberto() }; }, { max, vistos: [...vistos] });
    if (r.m) { vistos.add(r.m); if (marcos === true || marcos.includes?.(r.m)) await foto(`${nome}-m-${r.m.replace(/[^a-z0-9]+/gi, '-')}`); continue; }
    if (r.fala) {
      const t = await texto(); falas.push(t); n++; if (!so || so.test(t)) await foto(`${nome}-${String(n).padStart(2, '0')}`);
      const ops = await p.evaluate(() => [...window.jogo.ui.escolhas.children].map((e) => e.textContent)); if (ops.length) { const i = respostas.length ? respostas.shift() : ops.length - 1; await p.evaluate((i) => window.jogo.ui.escolhas.children[i].click(), i); falas.push(`   [${ops[i]}]`); } else await p.keyboard.press('KeyE');
      await p.evaluate(() => window.andar(2)); await p.waitForTimeout(15); continue;
    }
    if (r.papel) { await p.waitForTimeout(300); await foto(`${nome}-papel`); await p.keyboard.press('Escape'); await p.waitForTimeout(80); await p.evaluate(() => window.andar(2)); falas.push('   (papel lido)'); continue; }
    if (r.troca) { await p.waitForFunction(() => !window.jogo.transitioning); await preparar(); await p.evaluate(() => window.andar(3)); falas.push(`   → ${(await estado()).cena}`); continue; }
    if (r.solto) return { falas, marcos: [...vistos] }; if (r.k >= max) { falas.push('   (parou)'); break; }
  } return { falas, marcos: [...vistos] };
};
const noPonto = async (id) => { const r = await p.evaluate(async (id) => { const j = window.jogo; await window.andar(2); const it = j.current.world.interactables.find((q) => q.id === id); if (!it) return 'não há'; if (!it.enabled || it.calado) return 'desligado'; let melhor = null; for (let d = 0; d < it.radius && !melhor; d += 0.2) for (let a = 0; a < 6.28; a += 0.3) { const x = it.x + Math.sin(a) * d, z = it.z + Math.cos(a) * d; if (window.livre(x, z)) { melhor = [x, z]; break; } } if (!melhor) return 'sem onde pisar'; window.pos(...melhor, 0); await window.andar(3); return j.hot?.id ?? 'nenhum'; }, id); return r; };
const apertar = async (id) => { const r = await noPonto(id); ok(r === id, `o prompt de ${id}: ${r}`); await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(2)); };
const conferir = async (nome, r, passo, minimo) => { console.log(r.falas.map((f) => `      ${f}`).join('\n')); const s = await estado(), livre = await p.evaluate(() => { const a = window.jogo.playerPosition(), b = window.jogo.companionPosition(); return window.livre(a.x, a.z, 0.4) && window.livre(b.x, b.z, 0.3); }); ok(s.solto && !r.falas.includes('   (parou)'), `${nome}: a dupla fica solta no fim`); ok(livre, `${nome}: fora dos colisores`); ok(s.passo === passo, `${nome}: o próximo passo é "${s.passo}" (esperado "${passo}")`); ok(r.falas.length >= minimo, `${nome}: ${r.falas.length} falas`); };
const V = 'villa-do-avesso';

if (faz('papel')) { await abrir('papel', V); const r = await jogar('papel', { marcos: true, sozinha: true }); await conferir('papel', r, 'lua', 4); }
if (faz('lua')) { await abrir('lua', V); await apertar('carpas:lua'); const r = await jogar('lua', { marcos: true }); await conferir('lua', r, 'perola', 9); }
for (const [n, prox] of [[1, 'porta'], [2, 'varanda'], [3, 'fonte']]) if (faz(`perola${n}`)) { await abrir(`perola${n}`, V); await p.evaluate(() => { window.pos(-12, 8, 0.6); }); const r = await jogar(`perola${n}`, { marcos: true, sozinha: true, max: 5000 }); await conferir(`pérola ${n}`, r, prox, 8); }
if (faz('porta')) { await abrir('porta', V); await apertar('carpas:porta'); const r = await jogar('porta', { marcos: true }); await conferir('porta', r, 'xicara', 15); }
if (faz('xicara')) { await abrir('xicara', V); await apertar('carpas:xicara'); const r = await jogar('xicara', { marcos: true }); await conferir('colher a xícara', r, 'degrau', 5); await foto('xicara-na-mao'); await apertar('carpas:porta'); const q = await jogar('degrau', { marcos: true }); await conferir('deixar a xícara', q, 'costas', 4); }
if (faz('costas')) {
  await abrir('costas', V); const r = await p.evaluate(async () => { const c = window.aristoryAeroporto.carpas.porta.group, v = (x, z) => { const q = c.position.clone().set(x, 0, z).applyAxisAngle({ x: 0, y: 1, z: 0 }, c.rotation.y).add(c.position); return [q.x, q.z]; }; const [x, z] = v(-0.8, 5.2); window.pos(x, z, c.rotation.y + Math.PI); await window.andar(150); return window.aristoryAeroporto.carpas.marcos.length; });
  ok(r === 0, 'olhando para a porta, ela não abre'); await p.evaluate(async () => { const c = window.aristoryAeroporto.carpas.porta.group, q = c.position.clone().set(-0.8, 0, 6.4).applyAxisAngle({ x: 0, y: 1, z: 0 }, c.rotation.y).add(c.position); window.pos(q.x, q.z, c.rotation.y); await window.andar(3); }); const q = await jogar('costas', { marcos: true }).then(async (a) => (a.falas.length ? a : (await p.evaluate(() => window.andar(50)), jogar('costas', { marcos: true })))); await conferir('dar as costas', q, 'perola', 9);
}
if (faz('varanda')) { await abrir('varanda', V); await apertar('carpas:porta'); const r = await jogar('varanda', { marcos: true, respostas: [0, 0, 0, 1] }); await conferir('varanda', r, 'perola', 26); await abrir('varanda', V); await apertar('carpas:porta'); const q = await jogar('varanda-cedo', { respostas: [1], so: /volta/ }); await conferir('levantar cedo', q, 'varanda', 10); }

const C = 'chales', andarAte = (pts, parar = '') => p.evaluate(async ({ pts, parar }) => { const j = window.jogo, pos = () => j.playerPosition(); let maior = 0, antes = null; for (const [x, z] of pts) for (let n = 0; n < 900; n++) { const q = pos(), d = Math.hypot(x - q.x, z - q.z); if (d < 0.25) break; const f = Math.atan2(x - q.x, z - q.z), s = Math.min(0.13, d), nx = q.x + Math.sin(f) * s, nz = q.z + Math.cos(f) * s; j.releasePlayer(nx, nz, f); await window.andar(1); const l = window.aristoryAeroporto.carpas.lurdes?.group.position; if (l && antes) maior = Math.max(maior, l.distanceTo(antes)); antes = l?.clone() ?? null; if (j.emCameraDeCena() || j.emDialogo() || (parar && window.aristoryAeroporto.carpas.marcos.includes(parar))) return { maior, parou: [pos().x, pos().z] }; } return { maior, parou: null }; }, { pts, parar });
if (faz('fonte')) { await abrir('fonte', C); await apertar('carpas:fonte'); const r = await jogar('fonte', { marcos: true, max: 5000 }); await conferir('fonte', r, 'levar', 20); }
if (faz('levar')) {
  await abrir('levar', C); await p.evaluate(() => { window.pos(12.4, 1.2, -1.2); }); await p.evaluate(() => window.andar(40)); await foto('levar-00-comeco');
  const a = await andarAte([[6, 3.6], [-0.5, 6.0], [-5.4, 4.6]]); ok(!a.parou, `até a ponte sem parar; o maior passo dela num quadro: ${(a.maior * 100).toFixed(0)} cm`); await p.evaluate(() => window.andar(45)); await foto('levar-01-ponte'); await p.evaluate(() => window.andar(60)); const a2 = await andarAte([[-10.2, 5.4]]); await p.evaluate(() => window.andar(70)); await foto('levar-02-pano'); void a2;
  const b = await andarAte([[-13.4, 4.4], [-15.2, 2.4], [-16.2, 2.0]]); ok(!!b.parou, 'o Seu Aquino a vê no caminho'); const r = await jogar('levar-urso', { marcos: true }); await conferir('o Seu Aquino', r, 'levar', 7); const c = await andarAte([[-20.8, -1], [-20.6, -12], [-20.2, -19.6], [-20.4, -21.4]]); ok(c.maior < 0.4, `até a roda; o maior passo dela: ${(c.maior * 100).toFixed(0)} cm`); const q = await jogar('levar-roda', { marcos: true, sozinha: true, respostas: [1, 2] }); await conferir('na roda', q, 'reencontro', 9);
}
if (faz('voltar')) { await abrir('voltar', C); await p.evaluate(() => window.pos(-20.6, -22.2, 2.5)); const r = await jogar('voltar', { marcos: true, sozinha: true }); await conferir('um a mais', r, 'pegadas', 7); }
if (faz('pegadas')) { await abrir('pegadas', C); await p.evaluate(() => window.pos(-20.4, -19.8, 0.2)); await andarAte([[-21.2, -12], [-21.2, -4], [-18.4, -0.2], [-13.6, 0.4]]); await foto('pegadas-00'); await apertar('carpas:aquino'); const r = await jogar('pegadas', { marcos: true }); await conferir('a conta', r, 'caramelo', 13); }
if (faz('caramelo')) { await abrir('caramelo', C); await apertar('chales:taxi'); const r = await jogar('caramelo', { marcos: true }); const q = r.falas.some((f) => /mesmo\.|É o meu/.test(f)) ? r : await jogar('caramelo-b', { marcos: true, sozinha: true }); await conferir('o Caramelo', { falas: r === q ? r.falas : [...r.falas, ...q.falas], marcos: [] }, 'postal', 20); }
if (faz('postal')) { await abrir('postal', C); await p.evaluate(() => window.jogo.bump('avesso:dia-do-fim', 20310501)); await p.evaluate(() => { window.aristoryAeroporto.pedido.dep.dia = '2031-05-01'; }); const antes = await noPonto('carpas:postal'); ok(antes !== 'carpas:postal', `no mesmo dia não há postal (${antes})`); await p.evaluate(() => { window.aristoryAeroporto.pedido.dep.dia = '2031-05-02'; }); await p.evaluate(() => window.andar(4)); await apertar('carpas:postal'); const r = await jogar('postal', { marcos: true }); await conferir('o postal', r, 'fim', 10); }
// @mais
ok(erros.length === 0, erros.length ? `erros na página: ${[...new Set(erros)].slice(0, 4).join(' | ')}` : 'nenhum erro na página'); void nFoto; void recarregar;
await browser.close(); if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
