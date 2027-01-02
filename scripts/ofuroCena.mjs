/**
 * O OFURÔ LOTADO NA TELA (`?aeroporto`, `eventos/chales/ofuro/`, `docs/CHALES.md`), com o relógio na mão do teste (só a foto
 * desenha). A física e o balanço são do `ofuro.mjs`; aqui é o que se vê e o que se aperta:
 *
 *  - `fora`: sem a viagem a cena não existe, e o save de verdade não muda;
 *  - `menu`: a missão do dia, o que dá ficha, continuar ou começar outra, o botão do canto com a missão andando, a tina parada, e as medidas;
 *  - `beira`: a tina na mata: o prompt, a primeira conversa, a ida;
 *  - `jogar`: o dedo (CEL=1) ou o mouse e as teclas de verdade: mirar, soltar, a rabada, o Esc que pausa, sair no meio e achar a
 *    tina do jeito que ficou, as fichas no save na hora, a conta, "De novo!", "Chega por hoje", a volta com a conversa e a memória;
 *  - `robo`: uma partida inteira do robô, medida a cada quadro: ninguém dá salto, ninguém fura a parede, nenhum lote estoura;
 *  - `fotos`: a tina em cada momento (a largada, cheia, o abraço, a rabada, o aperto, o transbordo, a conta) e o peso.
 *
 * Uso: node scripts/ofuroCena.mjs /tmp/of   (SO=…; CEL=1 no celular em pé, CEL=deitado; SEM_FOTOS=1; SEMENTE=5; QUEM=renan)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/of', URL_ = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL, SO = process.env.SO?.split(','), FOTOS = process.env.SEM_FOTOS !== '1', SEMENTE = Number(process.env.SEMENTE ?? 5), QUEM = process.env.QUEM;
await mkdir(OUT, { recursive: true });
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; }, roda = (p) => !SO || SO.includes(p);
const navegador = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const erros = [], TELA = CEL ? { viewport: CEL === '1' ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 } : { viewport: { width: 1280, height: 720 } }, W = TELA.viewport.width, H = TELA.viewport.height;
const nova = async () => { const c = await navegador.newContext(TELA), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => { if (!/cena desconhecida: ofuro-lotado/.test(e.message)) erros.push(e.message); }); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); }); return p; };
/** pega o relógio: `andar(n)` dá n passos de 1/30 s sem desenhar */
const segurar = (p) => p.evaluate(() => {
  const j = window.jogo; if (window.O) return; j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false; window.passo = 1 / 30; j.renderer.render = (a, c) => { if (agora) desenha(a, c); else a.updateMatrixWorld(); }; j.clock.getDelta = () => window.passo;
  window.retratar = () => { agora = true; const q = window.passo; window.passo = 0.0001; j.tick(); window.passo = q; agora = false; }; window.falas = []; window.para = 0; window.solta = () => {}; j.say = async (l, q) => { window.falas.push(`${q}: ${l.join(' / ')}`); if (window.para === window.falas.length) await new Promise((r) => { window.solta = () => { window.para = 0; r(); }; }); }; j.wait = async () => {};
  window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); for (let k = 0; k < 5; k++) await 0; if (f?.()) return i; } return n; }; window.O = window.aristoryAeroporto.ofuro;
});
const abrir = async (p, extra, cena) => { await p.goto(`${URL_}/?aeroporto${extra}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await segurar(p); };
const ate = async (p, f, arg, s = 20) => { const fim = Date.now() + s * 1000; while (Date.now() < fim) { if (await p.evaluate(f, arg)) return true; await p.evaluate(() => window.andar(3)); await p.waitForTimeout(25); } return false; };
const naCena = (p, c) => ate(p, (x) => window.jogo.current?.def?.id === x && !window.jogo.transitioning, c);
const foto = async (p, nome) => { if (!FOTOS) return; await p.evaluate(() => { document.querySelectorAll('.scene-card, .toast').forEach((x) => x.classList.remove('show')); window.retratar(); }); await p.screenshot({ path: `${OUT}/${nome}${CEL ? `-${CEL === '1' ? 'cel' : 'deitado'}` : ''}.png` }); };
const est = (p) => p.evaluate(() => { const j = window.O.jogo; return { fase: window.O.fase, soltos: j.soltos, quantos: j.hospedes.length, x: window.O.partida.hospedes.naNuvem.x, pontos: j.pontos, rabadas: j.rabadas, fichas: window.jogo.roda().fichas, ult: j.hospedes[j.hospedes.length - 1]?.x ?? 0 }; });
const dedo = async (p, de, para) => { const c = await p.context().newCDPSession(p), y = H * 0.5; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: de, y }] }); for (const k of [0.4, 0.8, 1]) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: de + (para - de) * k, y }] }); await p.evaluate(() => window.andar(12)); return () => c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
/** enche a tina até transbordar (tamanhos desencontrados, para não se abraçarem) e espera a conta */
const encher = (p) => p.evaluate(async () => { const O = window.O; for (let k = 0; k < 60 && O.fase === 'jogando'; k++) { const b = O.jogo.por([7, 5, 6, 4][k % 4], (k % 3) - 1, 5, false); b.encostou = true; await window.andar(14, () => O.fase !== 'jogando'); } return window.andar(400, () => O.fase === 'conta'); });
/** o menu do ofurô: esperar abrir, e escolher (o botão que tiver esse texto) */
const oMenu = async (p) => { const tem = await ate(p, () => !!document.querySelector('.menu-do-ofuro')); await p.waitForTimeout(420); return tem; };
const escolher = async (p, texto) => { await oMenu(p); const b = p.locator('.menu-do-ofuro .botoes button', { hasText: texto }); await (CEL ? b.tap() : b.click()); };
/** o que se lê no menu, e se ele cabe: nada fora da folha, letra de 13 px para cima, botão de 44 para cima */
const lerOMenu = (p) => p.evaluate(() => { const m = document.querySelector('.menu-do-ofuro'), c = m.querySelector('.casa').getBoundingClientRect(), d = m.querySelector('.dentro'), t = (q) => m.querySelector(q)?.innerText.trim() ?? '', fora = [...m.querySelectorAll('.dentro *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < c.left - 1 || r.right > c.right + 1); }).length, letra = Math.min(...[...m.querySelectorAll('p, h3, b, small, .premio span, button')].map((e) => parseFloat(getComputedStyle(e).fontSize))), botao = Math.min(...[...m.querySelectorAll('button')].map((e) => e.getBoundingClientRect().height)); return { missao: t('.oque p'), quanto: t('.pe b'), botoes: [...m.querySelectorAll('.botoes button')].map((b) => b.innerText.replace(/\n/g, ' ')), feita: !!m.querySelector('.carimbo'), linhas: m.querySelectorAll('li').length, rola: d.scrollHeight - d.clientHeight, dentroDaTela: c.top >= 0 && c.bottom <= innerHeight + 1 && c.left >= 0 && c.right <= innerWidth + 1, fora, letra, botao }; });
/** o ponto da tela em que a nuvem fica no `x` do mundo */
const naTela = (p, x) => p.evaluate((q) => innerWidth / 2 + (q / window.O.partida.largura) * innerWidth, x);

if (roda('fora')) {
  const p = await nova(); await p.goto(`${URL_}/?semNatal&semViagem&cena=ofuro-lotado`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  const r = await p.evaluate(() => ({ cena: window.jogo?.current?.def?.id ?? 'nenhuma', save: localStorage.getItem('aristory.save.v1') ?? '', guardada: localStorage.getItem('aristory.ofuro-no-meio') })); ok(r.cena !== 'ofuro-lotado' && !/ofuro\./.test(r.save) && !r.guardada, `sem a viagem a cena não existe e o save não ganha nada (${r.cena})`); await p.context().close();
}

if (roda('menu')) {
  const p = await nova(); await abrir(p, '&chales&semChegada', 'chales'); const abre = () => p.evaluate(() => { const i = window.jogo.current.world.interactables.find((x) => x.id === 'chales:ofuro-lotado'); void i.trigger(window.jogo); return window.andar(4); });
  await p.evaluate(() => { const j = window.jogo; j.setFlag('chales:ofuro-lotado-visto'); j.releasePlayer(-12.7, -9.6, 3.6); return window.andar(20); }); await abre(); await oMenu(p); let m = await lerOMenu(p);
  const certo = (q, onde) => ok(q.dentroDaTela && !q.fora && q.letra >= 13 && q.botao >= 44 && (CEL === '1' || q.rola <= 1), `${onde}: cabe na tela (letra ${q.letra} px, botão ${Math.round(q.botao)} px, ${q.rola > 1 ? `rola ${q.rola} px` : 'sem rolar'})`);
  ok(m.missao.length > 5 && /^0 de/.test(m.quanto) && m.linhas === 4 && m.botoes[0] === 'Encher a tina', `antes de encher: "${m.missao}", ${m.quanto}; ${m.botoes.join(' | ')}`); certo(m, 'o menu da beira'); await p.waitForTimeout(500); await foto(p, 'menu-1-beira');
  if (CEL) await p.tap('.menu-do-ofuro .fecha'); else await p.keyboard.press('Escape'); await p.evaluate(() => window.andar(10)); ok(await p.evaluate(() => !document.querySelector('.menu-do-ofuro') && window.jogo.current.def.id === 'chales' && !window.jogo.player.locked && !window.jogo.ui.menuOpen), 'fechar deixa a dupla solta na beira, e o Esc não abre outra coisa');
  await abre(); await escolher(p, 'Encher a tina'); await naCena(p, 'ofuro-lotado'); await ate(p, () => window.O.fase === 'jogando'); await p.evaluate(() => window.andar(200));
  // ---- a missão andando no botão, e o menu parando a tina
  /** a missão de hoje, seja qual for, a `falta` do fim */
  const missao = (falta) => p.evaluate((f) => { const q = window.O.partida, j = q.jogo ?? window.O.jogo, m = q.missao, n = Math.max(0, m.meta - f); if (m.id === 'pontos') j.pontos = n; else if (m.id === 'sequencia') j.contas.sequencia = n; else j.contas.porNivel[m.quem] = n; return window.andar(12).then(() => [m.quanto(j), m.meta]); }, falta);
  const M = await p.evaluate(() => { return document.querySelector('.placa-do-ofuro').innerText; }); ok(/Menu/.test(M) && /Missão/.test(M), `o botão do canto diz a missão ("${M.replace(/\n/g, ' ')}")`);
  await p.evaluate(() => { const j = window.O.jogo; for (const [n, x] of [[0, -1.4], [3, -0.6], [2, 0.4], [1, 1.3]]) { const b = j.por(n, x, 1.2, false); b.encostou = true; } j.soltos = 4; return window.andar(60); }); const [tem, meta] = await missao(1), andou = await p.evaluate(() => document.querySelector('.placa-do-ofuro b').textContent); ok(andou.replace(/\./g, '') === `${tem} de ${meta}`, `a missão anda nele (${andou})`); await p.waitForTimeout(500); await foto(p, 'menu-2-jogo');
  await (CEL ? p.tap('.placa-do-ofuro') : p.click('.placa-do-ofuro')); await oMenu(p); const antes = await p.evaluate(() => { const j = window.O.jogo, a = JSON.stringify(j.hospedes.map((b) => [b.x, b.y])); return window.andar(60).then(() => ({ igual: a === JSON.stringify(j.hospedes.map((b) => [b.x, b.y])), soltos: j.soltos, g: !!localStorage.getItem('aristory.ofuro-no-meio.teste') })); }); m = await lerOMenu(p); certo(m, 'o menu do jogo'); ok(antes.igual && m.botoes[0] === 'Voltar pra tina' && /Sair/.test(m.botoes[1]), `com ele aberto a tina fica parada (${m.botoes.join(' | ')})`); await p.waitForTimeout(400); await foto(p, 'menu-3-parado');
  await escolher(p, 'Voltar pra tina'); await p.evaluate(() => window.andar(3)); let e = await est(p); ok(e.fase === 'jogando' && e.soltos === antes.soltos, 'voltar continua de onde parou, sem soltar ninguém');
  // ---- a missão feita: paga na hora, e o carimbo
  const f0 = e.fichas; await missao(0); e = await est(p); const placa = await p.evaluate(() => { const b = document.querySelector('.placa-do-ofuro'); return [b.innerText.replace(/\n/g, ' '), b.classList.contains('feita')]; }); ok(e.fichas === f0 + 2 && placa[1], `missão feita: ${f0} → ${e.fichas} fichas na bolsa ("${placa[0]}")`);
  await (CEL ? p.tap('.placa-do-ofuro') : p.click('.placa-do-ofuro')); await oMenu(p); m = await lerOMenu(p); certo(m, 'com a missão feita'); ok(m.feita && /Amanhã/.test(m.quanto), `o carimbo na plaquinha ("${m.quanto}")`); await p.waitForTimeout(700); await foto(p, 'menu-4-feita'); await escolher(p, 'Sair do ofurô'); await naCena(p, 'chales'); await ate(p, () => window.falas.length >= 5); await p.evaluate(() => window.andar(80));
  await abre(); await oMenu(p); m = await lerOMenu(p); certo(m, 'com a tina no meio'); ok(m.botoes.length === 2 && /^Continuar a tina/.test(m.botoes[0]) && m.botoes[1] === 'Começar outra', `a tina deixada no meio: ${m.botoes.join(' | ')}`); await p.waitForTimeout(700); await foto(p, 'menu-5-continuar'); await escolher(p, 'Começar outra'); await naCena(p, 'ofuro-lotado'); await ate(p, () => window.O.fase === 'jogando'); e = await est(p); ok(e.quantos === 0 && e.pontos === 0 && e.fichas === f0 + 2, '"Começar outra" abre a tina vazia, com as fichas de antes na bolsa');
  await p.context().close();
}

if (roda('beira') || roda('jogar')) {
  const p = await nova(); await abrir(p, '&chales&semChegada', 'chales'); if (QUEM === 'renan') await p.evaluate(() => { if (window.jogo.player.name !== 'Renan') window.jogo.swapCharacters(); });
  await p.evaluate(() => { const j = window.jogo; j.save.data.roda = undefined; j.releasePlayer(-12.7, -9.6, 3.6); j.releaseCompanion(-11.6, -10.3, 4); return window.andar(30); });
  const prompt = await p.evaluate(() => [...document.querySelectorAll('.prompt')].map((x) => x.textContent.trim()).join(' ')); ok(/Encher o ofurô/.test(prompt), `o prompt na frente da tina ("${prompt.slice(0, 40)}")`); await foto(p, 'beira-1-prompt');
  await p.evaluate(() => { window.para = 3; const i = window.jogo.current.world.interactables.find((x) => x.id === 'chales:ofuro-lotado'); void i.trigger(window.jogo); return window.andar(90, () => window.falas.length === 3); }); await p.evaluate(() => window.andar(20)); await foto(p, 'beira-2-conversa');
  await p.evaluate((s) => { window.O.semente = s; window.solta(); }, SEMENTE); await oMenu(p); const f1 = await p.evaluate(() => window.falas.length); await (CEL ? p.tap('.menu-do-ofuro .fecha') : p.keyboard.press('Escape'));
  const solto = await ate(p, () => !window.jogo.player.locked); await p.evaluate(() => window.andar(30)); ok(solto && f1 === 9 && await p.evaluate(() => window.jogo.current.def.id === 'chales' && !document.querySelector('.menu-do-ofuro')), 'fechar o menu depois da primeira conversa solta a dupla e devolve a câmera'); await foto(p, 'beira-fechou');
  await p.evaluate(() => { const i = window.jogo.current.world.interactables.find((x) => x.id === 'chales:ofuro-lotado'); void i.trigger(window.jogo); }); await escolher(p, 'Encher a tina'); const foi = await naCena(p, 'ofuro-lotado'), falou = await p.evaluate(() => window.falas.length); ok(foi && falou === 9, `a primeira conversa (${falou} falas) leva para o ofurô`);
  if (roda('jogar') && foi) {
    await ate(p, () => window.O.fase === 'jogando'); await p.evaluate(() => window.andar(25)); const dica = await p.evaluate(() => document.querySelector('.dica-do-ofuro:not(.some)')?.textContent ?? ''); ok(dica.length > 5, `a dica da primeira vez ("${dica}")`);
    // ---- soltar com o dedo ou o mouse, onde ele está
    const alvo = await naTela(p, 1.1); if (CEL) { const solta = await dedo(p, W / 2, alvo), e = await est(p); ok(e.soltos === 0 && Math.abs(e.x - 1.1) < 0.06, `arrastar leva a nuvem para o dedo (${e.x.toFixed(2)}) sem soltar ninguém`); await solta(); } else { await p.mouse.move(alvo, H * 0.5); await p.evaluate(() => window.andar(12)); const e = await est(p); ok(e.soltos === 0 && Math.abs(e.x - 1.1) < 0.06, `a nuvem segue o mouse (${e.x.toFixed(2)})`); await p.mouse.down(); await p.mouse.up(); }
    await p.evaluate(() => window.andar(2)); let e = await est(p); ok(e.soltos === 1 && Math.abs(e.ult - 1.1) < 0.12, `soltou um, no lugar certo (${e.ult.toFixed(2)})`);
    // ---- soltar de novo na hora não solta dois; depois da pausa, solta
    if (!CEL) { await p.mouse.down(); await p.mouse.up(); await p.evaluate(() => window.andar(2)); ok((await est(p)).soltos === 1, 'dois cliques colados soltam um só'); await p.evaluate(() => window.andar(30)); await p.keyboard.down('ArrowLeft'); await p.evaluate(() => window.andar(24)); await p.keyboard.up('ArrowLeft'); const x0 = (await est(p)).x; ok(x0 < 0.2, `a seta leva a nuvem para o lado (${x0.toFixed(2)})`); for (const [k, n] of [['Space', 2], ['Enter', 3], ['KeyE', 4], ['ArrowDown', 5]]) { await p.keyboard.press(k); await p.evaluate(() => window.andar(30)); ok((await est(p)).soltos === n, `${k} solta`); } }
    else for (let i = 0; i < 4; i++) { await p.evaluate(() => window.andar(28)); const s = await dedo(p, W * 0.5, W * (0.3 + i * 0.12)); await s(); await p.evaluate(() => window.andar(2)); }
    // ---- a rabada
    await p.evaluate(() => window.andar(40)); const r0 = (await est(p)).rabadas; if (CEL) await p.tap('.rabada-do-ofuro'); else await p.keyboard.press('KeyF'); await p.evaluate(() => window.andar(14)); e = await est(p); ok(r0 === 1 && e.rabadas === 0 && e.soltos === 5, 'a rabada sacode a tina, gasta uma, e o toque no botão não solta ninguém');
    // ---- o Esc pausa
    if (!CEL) { await p.keyboard.press('Escape'); await p.evaluate(() => window.andar(3)); const t0 = await p.evaluate(() => window.O.jogo.t); await p.evaluate(() => window.andar(20)); const t1 = await p.evaluate(() => window.O.jogo.t); await p.keyboard.press('Escape'); await p.evaluate(() => window.andar(10)); const t2 = await p.evaluate(() => window.O.jogo.t); ok(t1 - t0 < 0.05 && t2 > t1, `o Esc pausa a tina e volta (${(t1 - t0).toFixed(2)} s andados na pausa)`); }
    // ---- a ficha entra no save na hora
    const f0 = (await est(p)).fichas; await p.evaluate(() => { const j = window.O.jogo; j.hospedes[0].ficha = true; const b = j.hospedes[0], c = j.por(b.n, b.x, b.y + b.r * 2.2, false); c.encostou = true; return window.andar(20); }); e = await est(p); const noSave = await p.evaluate(() => JSON.parse(localStorage.getItem('aristory.save.v1.aeroporto') ?? '{}').roda?.fichas ?? -1); ok(e.fichas === f0 + 1 && (noSave === -1 || noSave === e.fichas), `a ficha da cabeça entra na bolsa no abraço (${f0} → ${e.fichas}; no save: ${noSave})`);
    // ---- sair no meio e achar a tina do jeito que ficou
    const antes = await p.evaluate(() => ({ n: window.O.jogo.hospedes.length, p: window.O.jogo.pontos })); await p.evaluate(() => { window.falas = []; }); await (CEL ? p.tap('.placa-do-ofuro') : p.click('.placa-do-ofuro')); await escolher(p, 'Sair do ofurô'); ok(await naCena(p, 'chales'), 'o menu, "Sair do ofurô", devolve os dois ao resort'); await ate(p, () => window.falas.length >= 5); await p.evaluate(() => window.andar(60)); const mem = await p.evaluate(() => ({ f: window.falas.length, m: window.jogo.hasMemory?.('chales-ofuro-lotado') ?? JSON.stringify(window.jogo.save.data).includes('chales-ofuro-lotado'), cam: window.jogo.emCameraDeCena() })); ok(mem.f === 5 && mem.m && !mem.cam, `a conversa da volta (${mem.f} falas) e a memória`);
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current?.def?.id && !window.jogo.transitioning); await segurar(p); await p.evaluate(() => { window.falas = []; const i = window.jogo.current.world.interactables.find((x) => x.id === 'chales:ofuro-lotado'); void i.trigger(window.jogo); }); await escolher(p, 'Continuar a tina'); await naCena(p, 'ofuro-lotado'); await ate(p, () => window.O.fase === 'jogando'); e = await est(p); const calou = await p.evaluate(() => window.falas.length); ok(e.quantos === antes.n && e.pontos === antes.p && calou === 0, `depois de recarregar, a tina está do jeito que ficou (${e.quantos} hóspedes, ${e.pontos} pontos), sem repetir a conversa`);
    const f1 = e.fichas; await p.evaluate(() => window.andar(10)); ok((await est(p)).fichas === f1, 'e a ficha que já estava na bolsa não é paga de novo');
    // ---- encher até transbordar, a conta, "De novo!" e "Chega por hoje"
    await encher(p); await p.evaluate(() => window.andar(5)); const cartao = await p.evaluate(() => document.querySelector('.fim-do-ofuro .cartao')?.innerText ?? ''); ok(/pontos/.test(cartao) && /De novo/.test(cartao) && /Na bolsa/.test(cartao), `transbordou, todo mundo pulou para fora e a conta chegou (${cartao.split('\n').slice(0, 4).join(' · ')})`); await foto(p, 'jogar-9-conta');
    const cabe = await p.evaluate(() => { const c = document.querySelector('.fim-do-ofuro .cartao'), r = c.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && c.scrollHeight <= c.clientHeight + 2; }); ok(cabe, 'a conta cabe inteira na tela');
    await p.waitForTimeout(500); await (CEL ? p.tap('.de-novo') : p.keyboard.press('Space')); await p.evaluate(() => window.andar(5)); e = await est(p); ok(e.fase === 'jogando' && e.quantos === 0 && e.soltos === 0, '"De novo!" começa outra na hora, sem soltar ninguém');
    await encher(p); await p.evaluate(() => window.andar(5)); await p.waitForTimeout(500); await (CEL ? p.tap('.chega') : p.click('.chega')); ok(await naCena(p, 'chales'), '"Chega por hoje" devolve os dois'); const resto = await p.evaluate(() => ({ dom: document.querySelectorAll('.placar-do-ofuro, .familia-do-ofuro, .rabada-do-ofuro, .fim-do-ofuro, .placa-do-ofuro, .menu-do-ofuro').length, c: document.body.className, g: localStorage.getItem('aristory.ofuro-no-meio.teste') })); ok(resto.dom === 0 && !/ofuro|banho/.test(resto.c) && !resto.g, 'e não sobra nada do placar, nem a tina guardada');
  }
  await p.context().close();
}

if (roda('robo')) {
  const p = await nova(); await abrir(p, '&ofuro', 'ofuro-lotado'); await p.evaluate((s) => { window.O.semente = s; window.O.piloto = 'bom'; window.O.partida.preparar(null); }, SEMENTE);
  const r = await p.evaluate(async () => {
    const O = window.O, antes = new Map(), M = { salto: 0, fora: 0, estouro: '', quadros: 0, camera: 0 }, lotes = []; window.jogo.current.world.root.traverse((o) => { if (o.isInstancedMesh) lotes.push(o); });
    for (let i = 0; i < 5400 && O.fase === 'jogando'; i++) { await window.andar(1); const j = O.jogo; M.quadros++; for (const b of j.hospedes) { const q = antes.get(b.id); if (q) M.salto = Math.max(M.salto, Math.hypot(b.x - q[0], b.y - q[1])); antes.set(b.id, [b.x, b.y]); M.fora = Math.max(M.fora, Math.abs(b.x) + b.r - 2, b.r - b.y); } if (i % 40 === 0) for (const l of lotes) if (l.instanceMatrix.count > 6 && l.count >= l.instanceMatrix.count && !/anel/.test(l.name)) M.estouro = l.name; }
    return { ...M, fase: O.fase, pontos: O.jogo.pontos, maior: O.jogo.maior, soltos: O.jogo.soltos };
  });
  ok(r.salto < 0.55, `ninguém dá salto: o maior passo num quadro é ${r.salto.toFixed(2)} m`); ok(r.fora < 0.06, `ninguém fura a parede nem o fundo (${r.fora.toFixed(3)} m)`); ok(!r.estouro, `nenhum lote estoura ${r.estouro}`); ok(r.pontos > 200, `o robô bom fez ${r.pontos} pontos em ${(r.quadros / 30).toFixed(0)} s, soltando ${r.soltos} (maior: ${r.maior}, ${r.fase})`); await p.context().close();
}

if (roda('fotos') && FOTOS) {
  const p = await nova(); await abrir(p, '&ofuro', 'ofuro-lotado'); await p.evaluate(() => window.andar(45)); await foto(p, 'foto-1-largada'); await p.evaluate((s) => { window.O.semente = s; window.O.piloto = 'bom'; window.O.partida.preparar(null); return window.andar(3300, () => window.O.fase !== 'jogando'); }, SEMENTE + 6); await foto(p, 'foto-2-cheia');
  const peso = await p.evaluate(() => { const i = window.jogo.renderer.info.render; return { c: i.calls, t: i.triangles }; }); ok(peso.c < 330 && peso.t < 420000, `o peso com a tina cheia: ${peso.c} desenhos e ${Math.round(peso.t / 1000)} mil triângulos`);
  await p.evaluate(() => { window.O.piloto = null; window.O.partida.piloto = null; const j = window.O.jogo; window.antesDoAbraco = j.abracos; const n = 6, b = j.por(n, -0.6, 3.6, false), c = j.por(n, 0.75, 3.7, false); b.encostou = c.encostou = true; b.vx = 2; c.vx = -2; return window.andar(60, () => j.abracos > window.antesDoAbraco); }); await foto(p, 'foto-3-abraco-a'); await p.evaluate(() => window.andar(3)); await foto(p, 'foto-3-abraco-b'); await p.evaluate(() => window.andar(5)); await foto(p, 'foto-3-abraco-c');
  await p.evaluate(() => { window.O.jogo.rabadas = 1; window.O.partida.rabada(); return window.andar(5); }); await foto(p, 'foto-4-rabo'); await p.evaluate(() => window.andar(9)); await foto(p, 'foto-4-rabada');
  await p.evaluate(() => { const j = window.O.jogo; for (let i = 0; i < 9; i++) { const b = j.por([4, 5, 6][i % 3], ((i % 3) - 1) * 1.2, 3 + i * 0.5, false); b.encostou = true; } return window.andar(200, () => j.aperto > 0.5); }); await foto(p, 'foto-5-aperto'); await p.evaluate(() => window.andar(200, () => window.O.fase === 'transbordando')); await p.evaluate(() => window.andar(9)); await foto(p, 'foto-6-transbordou'); await p.evaluate(() => window.andar(26)); await foto(p, 'foto-7-pra-fora'); await p.context().close();
}

ok(!erros.length, `sem erro de console${erros.length ? `: ${[...new Set(erros)].slice(0, 4).join(' | ')}` : ''}`);
await navegador.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
