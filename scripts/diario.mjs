/**
 * O DIÁRIO EM FORMA DE ÁLBUM (`src/ui/diario.ts`, `docs/REVISAO-DAS-TELAS.md` §3): a folha de rosto com o bilhete do próximo passo,
 * um capítulo por lugar, virar a folha (seta, tecla, divisória e arrastar), a foto de verdade do momento em que a memória nasce,
 * a foto na mão (e o Escape que fecha ela antes do diário), a estrelinha de "nova!", o álbum vazio, e as medidas em cada tela
 * (nada para fora, letra de 13 px para cima, botão alto o bastante, o ☰ fora da frente do fechar).
 *
 * Uso: SMOKE_URL=http://127.0.0.1:4173 node scripts/diario.mjs /tmp/di     SO=livro|medidas; SEM_FOTOS=1
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL_ = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', OUT = process.argv[2] ?? '/tmp/diario', SO = process.env.SO ?? '';
const TELAS = { pc: { width: 1366, height: 768 }, notebook: { width: 1024, height: 640 }, pe: { width: 390, height: 780 }, iphone: { width: 390, height: 664 }, pequeno: { width: 360, height: 600 }, deitado: { width: 780, height: 360 } };
let falhas = 0; const ok = (c, t, x) => { console.log(`  ${c ? 'ok    ' : 'FALHOU'} ${t}${c || x === undefined ? '' : ' ' + JSON.stringify(x)}`); if (!c) falhas++; };
const LUGARES = [['a1', 'Primeiro passeio', 'Parque Villa Lobos'], ['a2', 'O sorvete do Mano', 'Sorveteria do Mano'], ['a3', 'A janela', 'Sala do Ari'], ['a4', 'O Capy da piscina', 'Clube'], ['a5', 'Seis sete', 'Escola do Gatito'], ['a6', 'Zona escolar', 'Zona escolar'], ['a7', 'O embarque', 'Aeroporto'], ['a8', 'O rio', 'Villa Koi'], ['a9', 'Num canto', 'Lugar nenhum']];
const memorias = [...LUGARES, ...Array.from({ length: 7 }, (_, i) => [`p${i}`, `O passeio da turma inteira ${i}`, 'Parque Villa Lobos'])].map(([id, title, place], i) => ({ id, title, place, note: 'Uma nota de umas duas linhas, para ver o texto atrás da foto quando ela vem para a mão.', icon: '🌳', at: 1760000000000 + i * 864e5 }));
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const erros = [];
async function abrir(tela, lista) {
  const cel = tela.width < 800, c = await b.newContext({ viewport: tela, hasTouch: cel, isMobile: cel });
  const p = await c.newPage(); p.on('pageerror', (e) => erros.push(e.message));
  await p.goto(`${URL_}/?cena=quarto&semNatal`); await p.waitForFunction(() => window.jogo?.current, null, { timeout: 60000 });
  await p.evaluate((m) => { const s = window.jogo.save; for (const k of [...s.memories]) void k; window.__lista = m; window.jogo.ui.setMemories(m); }, lista);
  return p;
}
const paginas = (p) => p.evaluate(() => [...document.querySelectorAll('.paginas > .pagina:not(.por-baixo)')].map((x) => x.querySelector('h3,h2')?.textContent ?? [...x.querySelectorAll('.memory b')].map((n) => n.textContent)[0] ?? 'vazia'));
// o jogo lê as teclas uma vez por quadro, e aqui os quadros são poucos: espera fechar, com teto
const fechou = (p) => p.waitForFunction(() => !window.jogo.ui.journalOpen, null, { timeout: 8000 }).then(() => true, () => false);
const parou = (p) => p.waitForFunction(() => !document.querySelector('.paginas .folha'), null, { timeout: 15000 });
const foto = async (p, n) => { if (!process.env.SEM_FOTOS) { await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}-${n}.png` }); } };

if (!SO || SO === 'livro') {
  console.log('1. o livro');
  let p = await abrir(TELAS.pc, memorias);
  await p.keyboard.press('KeyJ'); await p.waitForFunction(() => window.jogo.ui.journalOpen);
  ok((await paginas(p))[0] === 'Diário de memórias', 'abre na folha de rosto', await paginas(p));
  const abas = await p.evaluate(() => [...document.querySelectorAll('.abas-do-diario button')].map((x) => x.textContent));
  ok(JSON.stringify(abas) === JSON.stringify(['Início', 'Casa', 'Parque', 'Clube', 'Escola', 'Estrada', 'Viagens', 'Villa Koi', 'Por aí']), 'um capítulo por lugar, na ordem', abas);
  ok((await p.locator('.folha-de-rosto .desde').textContent()).startsWith('16 momentos'), 'a conta dos momentos');
  await p.waitForFunction(() => document.querySelectorAll('.nos-dois .rosto img').length === 2, null, { timeout: 15000 }).then(() => ok(true, 'o retrato dos dois'), () => ok(false, 'o retrato dos dois'));
  await foto(p, 'rosto');
  await p.keyboard.press('ArrowRight'); ok(await p.locator('.paginas .folha').count() === 1, 'a folha vira'); await parou(p);
  const vistas = [...await paginas(p)];
  for (let i = 0; i < 12 && !(await p.locator('.journal .folhear.depois').isDisabled()); i++) { await p.locator('.journal .folhear.depois').click(); await parou(p); vistas.push(...await paginas(p)); }
  ok(['No Villa Lobos', 'No clube', 'Na Escola do Gatito', 'De Bebito Mobile', 'Viajando', 'No Villa Koi', 'Por aí'].every((t) => vistas.includes(t)), 'folheando, passa por todos os capítulos', vistas);
  await p.keyboard.press('Home'); await p.locator('.abas-do-diario button', { hasText: 'Clube' }).click(); await parou(p); ok((await paginas(p)).includes('No clube'), 'a divisória leva ao capítulo', await paginas(p));
  await foto(p, 'clube');
  await p.locator('.memory', { hasText: 'O Capy da piscina' }).click(); ok(await p.locator('.ampliada.show h3').textContent() === 'O Capy da piscina', 'a foto vem para a mão'); await foto(p, 'na-mao');
  await p.keyboard.press('ArrowRight'); ok(await p.locator('.ampliada.show h3').textContent() === 'Seis sete', 'a seta passa para a foto seguinte');
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => window.jogo.ui.journalOpen && !document.querySelector('.ampliada.show')), 'o Escape devolve a foto, com o diário aberto');
  await p.keyboard.press('Escape'); ok(await fechou(p), 'o segundo Escape fecha o diário');
  // a foto de verdade
  await p.evaluate(() => window.jogo.unlock({ id: 'teste-da-foto', title: 'Agora mesmo', place: 'Clube', note: 'x', icon: '📷' }));
  // (só olha o banco depois de o JOGO tê-lo criado: aberto antes, o teste o criaria vazio)
  let guardou = false;
  for (let i = 0; i < 40 && !guardou; i++) {
    guardou = await p.evaluate(async () => {
      if (!(await indexedDB.databases()).some((d) => d.name === 'aristory-fotos')) return false;
      const d = await new Promise((r) => { const q = indexedDB.open('aristory-fotos'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); if (!d?.objectStoreNames.contains('fotos')) return false;
      const ks = await new Promise((r) => { const t = d.transaction('fotos').objectStore('fotos').getAllKeys(); t.onsuccess = () => r(t.result); t.onerror = () => r([]); }); d.close(); return ks.some((k) => String(k).startsWith('teste-da-foto@'));
    });
    if (!guardou) await p.waitForTimeout(400);
  }
  ok(guardou, 'a memória nova guarda a foto do momento');
  await p.evaluate(() => { localStorage.setItem('aristory.diario', '1760000000000'); }); await p.keyboard.press('KeyJ'); await p.waitForFunction(() => window.jogo.ui.journalOpen);
  await p.waitForFunction(() => document.querySelector('.memory[data-id="teste-da-foto"] .foto.revelada img'), null, { timeout: 15000 }).then(() => ok(true, 'e o diário abre nela, com a foto colada'), () => ok(false, 'e o diário abre nela, com a foto colada'));
  ok(await p.locator('.memory[data-id="teste-da-foto"] em').count() === 1, 'com o "nova!"'); await foto(p, 'nova');
  await p.keyboard.press('KeyJ'); ok(await fechou(p), 'o J também fecha');
  // o bilhete do próximo passo
  await p.evaluate(() => { window.jogo.ui.definirLembrete(() => ({ icone: '🎄', titulo: 'Próximo passo', texto: 'Ir até o parque.' })); window.jogo.ui.toggleJournal(); });
  ok(await p.evaluate(() => { const l = document.querySelector('.folha-de-rosto .lembrete'); return !!l && l.getBoundingClientRect().height > 40; }), 'com um próximo passo, abre no bilhete colado na folha de rosto'); await foto(p, 'bilhete');
  await p.locator('.journal .close').click(); ok(!(await p.evaluate(() => window.jogo.ui.journalOpen)), 'o botão fecha');
  await p.context().close();
  p = await abrir(TELAS.pe, []); await p.locator('.journal-btn').tap(); await p.waitForFunction(() => window.jogo.ui.journalOpen);
  ok(await p.locator('.journal .memory').count() === 0 && /começa aqui/.test(await p.locator('.folha-de-rosto').textContent()), 'o álbum vazio convida a começar'); await foto(p, 'vazio');
  await p.context().close();
}

if (!SO || SO === 'medidas') {
  console.log('2. as medidas');
  for (const [nome, tela] of Object.entries(TELAS)) {
    const p = await abrir(tela, memorias);
    await p.evaluate(() => { window.jogo.ui.toggleJournal(); });
    await p.waitForTimeout(900); // o livro acaba de chegar
    const medir = () => p.evaluate(() => {
      const V = { w: innerWidth, h: innerHeight }, ruim = [], raiz = document.querySelector('.journal');
      const visivel = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
      for (const e of raiz.querySelectorAll('.capa, .folhear, .close, .dica, .memory, .cantoneira, header h3, .folha-de-rosto > *')) { if (!visivel(e)) continue; const r = e.getBoundingClientRect(); if (r.left < -2 || r.right > V.w + 2 || r.top < -2 || r.bottom > V.h + 2) ruim.push(`fora: ${e.className || e.tagName}`); }
      for (const e of raiz.querySelectorAll('h2, h3, b, p, small, button')) if (visivel(e) && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13) ruim.push(`letra: ${e.textContent.slice(0, 20)}`);
      for (const e of raiz.querySelectorAll('.close, .folhear')) if (e.getBoundingClientRect().height < 40) ruim.push(`baixo: ${e.className}`);
      for (const e of raiz.querySelectorAll('.memory b')) if (e.scrollHeight > e.clientHeight + 3) ruim.push(`nome cortado: ${e.textContent}`);
      const f = raiz.querySelector('.close'), r = f.getBoundingClientRect(); if (!f.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) ruim.push('o fechar está tapado');
      return ruim;
    });
    const ruins = await medir();
    const aba = p.locator('.abas-do-diario button', { hasText: 'Parque' }); await aba.evaluate((e) => e.click()); await parou(p); ruins.push(...await medir()); await foto(p, `tela-${nome}`);
    if (tela.width < 800) { const antes = await paginas(p); await p.evaluate(() => { const e = document.querySelector('.paginas'), r = e.getBoundingClientRect(), y = r.top + 40, d = (t, x) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: y })); d('pointerdown', r.right - 30); d('pointerup', r.left + 60); }); await parou(p); if (JSON.stringify(antes) === JSON.stringify(await paginas(p))) ruins.push('arrastar não virou'); }
    ok(!ruins.length, `${nome} (${tela.width}×${tela.height})`, [...new Set(ruins)]);
    await p.context().close();
  }
}
ok(!erros.length, 'sem erros', erros);
await b.close(); console.log(falhas ? `${falhas} FALHA(S)` : 'tudo certo'); process.exit(falhas ? 1 : 0);
