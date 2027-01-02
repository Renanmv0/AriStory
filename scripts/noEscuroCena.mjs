/**
 * A CACHOEIRA NO ESCURO NA TELA (`docs/O-AVESSO.md`, §11), no link de teste (`?aeroporto&chales&avesso…`), com o relógio na mão do teste:
 *
 * - FORA: sem o `&avesso` a cena não existe e o save não ganha nada;
 * - BEIRA: o morrinho com a água subindo, o prompt, a primeira conversa fala por fala, a pedra, entrar;
 * - JOGAR: com as teclas ou o dedo de verdade (o toque DESCE, arrastar vai de lado), a luz que gasta e a que volta, cair e ser devolvido,
 *   a koisinha no save na hora, o sono, a conta, "De novo!", "Chega por hoje", a conversa da volta e recarregar;
 * - ROBO: uma descida inteira medindo salto do corpo e da câmera, pé fora da pedra e lote estourado;
 * - FOTOS: os quatro andares e cada momento, com o peso.
 *
 * As REGRAS estão no `scripts/noEscuro.mjs`. Uso: node scripts/noEscuroCena.mjs /tmp/ne   (SO=fora|beira|jogar|robo|fotos; CEL=1 em pé,
 * CEL=deitado; QUEM=renan; SEMENTE=7; SEM_FOTOS=1; QUAIS=inicio,raizes escolhe as fotos)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/ne', URL_ = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL, SO = process.env.SO?.split(','), FOTOS = process.env.SEM_FOTOS !== '1', SEMENTE = Number(process.env.SEMENTE) || 7, LA = '&chales&avesso&chaveiros&semChegada&fechada'; await mkdir(OUT, { recursive: true });
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; }, roda = (p) => !SO || SO.includes(p);
const navegador = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const erros = [], TELA = CEL ? { viewport: CEL === '1' ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 } : { viewport: { width: 1280, height: 720 } }, W = TELA.viewport.width, H = TELA.viewport.height;
const nova = async () => { const c = await navegador.newContext(TELA), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => { if (!/cena desconhecida: cachoeira-no-escuro/.test(e.message)) erros.push(e.message); }); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); }); return p; };
const segurar = (p) => p.evaluate(() => {
  const j = window.jogo; if (window.O) return; j.renderer.setAnimationLoop(null); if (window.aristoryAeroporto?.carpas) window.aristoryAeroporto.carpas.quieto = true; const desenha = j.renderer.render.bind(j.renderer); let agora = false; window.passo = 1 / 30; j.renderer.render = (a, c) => { if (agora) desenha(a, c); else a.updateMatrixWorld(); }; j.clock.getDelta = () => window.passo;
  window.retratar = () => { agora = true; const q = window.passo; window.passo = 0.0001; j.tick(); window.passo = q; agora = false; }; window.falas = []; window.para = 0; window.solta = () => {}; j.say = async (l, q) => { window.falas.push(`${q}: ${l.join(' / ')}`); if (window.para === window.falas.length) await new Promise((r) => { window.solta = () => { window.para = 0; r(); }; }); }; j.wait = async () => {};
  window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); for (let k = 0; k < 5; k++) await 0; if (f?.()) return i; } return n; }; window.O = window.aristoryAeroporto.escuro; window.tocar = (id) => { void j.current.world.interactables.find((x) => x.id === id).trigger(j); };
});
const abrir = async (p, extra, cena) => { await p.goto(`${URL_}/?aeroporto${extra}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await segurar(p); if (process.env.QUEM === 'renan') await p.evaluate(() => { if (window.jogo.playerId() !== 'renan') window.jogo.swapCharacters(); }); };
const ate = async (p, f, arg, s = 20) => { const fim = Date.now() + s * 1000; while (Date.now() < fim) { if (await p.evaluate(f, arg)) return true; await p.evaluate(() => window.andar(3)); await p.waitForTimeout(25); } return false; };
const naCena = (p, c) => ate(p, (x) => window.jogo.current?.def?.id === x && !window.jogo.transitioning, c), andar = (p, n) => p.evaluate((q) => window.andar(q), n);
const foto = async (p, nome) => { if (!FOTOS) return; await p.evaluate(() => { document.querySelectorAll('.scene-card, .toast').forEach((x) => x.classList.remove('show')); window.retratar(); }); await p.screenshot({ path: `${OUT}/${nome}${CEL ? `-${CEL === '1' ? 'cel' : 'deitado'}` : ''}.png` }); };
const est = (p) => p.evaluate(() => { const O = window.O, j = O.jogo; return { fase: O.fase, d: j.eu.em.d, pedra: !!j.eu.em.pedra, x: j.x(j.eu.em), estado: j.eu.estado, luz: j.luz, maior: j.maior, dele: j.dele, no: j.noPasso, k: window.jogo.avesso().koisinhas, comecou: j.comecou }; });
const comecar = (p, d, piloto = null, semente = SEMENTE) => p.evaluate(([a, b, c]) => { const O = window.O; O.comeca = a; O.piloto = b; O.semente = c; O.descida.preparar(); O.comeca = 0; }, [d, piloto, semente]);
const QUAIS = process.env.QUAIS?.split(',');

if (roda('fotos')) {
  const p = await nova(); await abrir(p, `${LA}&escuro`, 'cachoeira-no-escuro'); await ate(p, () => window.O.fase === 'descendo');
  const peso = () => p.evaluate(() => { const r = window.jogo.renderer.info.render; return `${r.calls} desenhos, ${Math.round(r.triangles / 1000)} mil triângulos`; });
  const cena = async (nome, f) => { if (QUAIS && !QUAIS.includes(nome)) return; await f(); await foto(p, nome); console.log(`  ${nome}: ${await peso()}`); };
  const ateQue = (f, n = 900) => p.evaluate(async ([t, k]) => { const g = eval(t); return window.andar(k, () => g(window.O.jogo, window.O)); }, [String(f), n]);
  await cena('inicio', async () => { await comecar(p, 0); await andar(p, 70); });
  for (const [nome, d] of [['raizes', 9], ['biblioteca', 52], ['nuvens', 93], ['ceu', 133]]) await cena(nome, async () => { await comecar(p, d, 'bom'); await ateQue(`(j) => j.eu.em.d >= ${d + 7} && j.eu.em.pedra && j.dele - j.noPasso >= 3 && j.eu.estado === 'pe'`); await andar(p, 5); });
  await cena('bolha', async () => { await comecar(p, 33, 'bom'); await ateQue('(j) => j.bolha && j.bolha.t > 1.7'); });
  await cena('patamar', async () => { await comecar(p, 33, 'bom'); await ateQue('(j) => j.cava.em(j.dele >= 0 ? j.cava.trilha[j.dele].d : 0).bolha'); await p.evaluate(() => { window.O.descida.piloto = null; }); await andar(p, 60); });
  await cena('agua', async () => { await comecar(p, 9, 'bom'); await ateQue('(j) => j.eu.em.pedra && j.eu.em.d > 13 && j.eu.estado === "pe"'); await p.evaluate(() => { window.O.descida.piloto = null; const j = window.O.jogo; for (const q of ['direita', 'esquerda', 'baixo']) { const a = j.alvoDoPulo(j.eu.em, q); if (a.molha) { j.pedir(q); break; } } }); await ateQue('(j) => j.eu.estado === "agua" && j.eu.k > 0.35', 60); });
  await cena('ri', async () => { await comecar(p, 52, 'bom'); await p.evaluate(async () => { const O = window.O, j = O.jogo; for (let k = 0; k < 2500; k++) { j.cava.em(j.eu.em.d + 20); const perto = ['direita', 'esquerda', 'baixo'].find((q) => j.eu.estado === 'pe' && j.alvoDoPulo(j.eu.em, q).em.pedra?.tipo === 'falsa'); if (perto) { O.descida.piloto = null; await window.andar(1); j.pedir(perto); await window.andar(14); return; } await window.andar(1); } }); });
  await cena('sono', async () => { await comecar(p, 52, 'bom'); await andar(p, 60); await p.evaluate(() => { window.O.descida.piloto = null; window.O.jogo.luz = 0.01; window.O.jogo.comecou = true; }); await p.evaluate(async () => { const j = window.O.jogo; for (let k = 0; k < 80 && !j.acabou; k++) { j.luz = 0; if (j.cava.em(j.eu.em.d).patamar) j.pedir('baixo'); await window.andar(3); } }); await andar(p, 84); });
  await cena('conta', async () => { await andar(p, 40); await p.waitForTimeout(900); });
  await p.context().close();
}
if (roda('fora')) {
  const p = await nova(); await p.goto(`${URL_}/?aeroporto&chales&semChegada&cena=cachoeira-no-escuro`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ cena: window.jogo?.current?.def?.id ?? 'nenhuma', save: localStorage.getItem('aristory.save.v1.aeroporto') ?? '' })); ok(r.cena !== 'cachoeira-no-escuro' && !/escuro\./.test(r.save), `sem o avesso a cena não existe e o save não ganha nada (${r.cena})`); await p.context().close();
}

if (roda('beira')) {
  const p = await nova(); await abrir(p, `${LA}&koisa`, 'villa-do-avesso'); const perto = (id, dx = 0, dz = 0) => p.evaluate(([q, a, b]) => { const j = window.jogo, i = j.current.world.interactables.find((x) => x.id === q); j.releasePlayer(i.x + a, i.z + b, 1.2); j.releaseCompanion(i.x + a - 0.9, i.z + b + 0.4, 1.2); return window.andar(50); }, [id, dx, dz]);
  await perto('avesso:cachoeira-no-escuro'); const prompt = await p.evaluate(() => [...document.querySelectorAll('.prompt')].map((x) => x.textContent.trim()).join(' ')); ok(/Descer no escuro/.test(prompt), `o prompt no morrinho ("${prompt.slice(0, 40)}")`); await foto(p, 'beira-1-prompt');
  await p.evaluate(() => { window.para = 1; window.tocar('avesso:cachoeira-no-escuro'); return window.andar(90, () => window.falas.length === 1); }); await andar(p, 12); await foto(p, 'beira-2-primeira'); await p.evaluate(() => { window.para = 0; window.solta(); });
  ok(await naCena(p, 'cachoeira-no-escuro'), 'a primeira conversa leva para a descida'); const f = await p.evaluate(() => window.falas); ok(f.length === 8, `as 8 falas (${f[0]} … ${f[7]})`);
  const q = await nova(); await abrir(q, `${LA}&koisa`, 'villa-do-avesso'); await q.evaluate(() => { window.para = 2; window.tocar('avesso:pedra-da-carpa'); return window.andar(90, () => window.falas.length === 2); }); await andar(q, 20); await foto(q, 'beira-3-pedra'); await q.evaluate(() => { window.para = 0; window.solta(); }); ok(await ate(q, () => !window.jogo.player.locked), 'a pedra de ponta-cabeça: a conversa acaba e a dupla fica solta');
  await q.context().close(); await p.context().close();
}

if (roda('jogar')) {
  const p = await nova(); await abrir(p, `${LA}&escuro`, 'cachoeira-no-escuro'); await ate(p, () => window.O.fase === 'descendo'); await comecar(p, 0); await andar(p, 30); let e = await est(p); ok(!e.comecou && e.luz === 1 && e.dele === 1, 'antes do primeiro pulo a luz não gasta, e o guia espera um passo à frente');
  const dar = async (q) => { if (CEL) { const c = await p.context().newCDPSession(p), x = W / 2, y = H * 0.6, v = { baixo: null, direita: [70, 0], esquerda: [-70, 0], cima: [0, -70] }[q]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); if (v) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + v[0], y: y + v[1] }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach(); } else await p.keyboard.press({ baixo: 'ArrowDown', direita: 'ArrowRight', esquerda: 'ArrowLeft', cima: 'ArrowUp' }[q]); await andar(p, 9); };
  const d0 = e.d; await dar('baixo'); e = await est(p); ok(e.d === d0 + 1, `${CEL ? 'o toque' : 'a seta'} desce uma pedra`); if (!CEL) { await dar('cima'); ok((await est(p)).d === d0, 'a seta de cima volta'); await p.keyboard.press('Space'); await andar(p, 9); ok((await est(p)).d === d0 + 1, 'o espaço também desce'); } else { await dar('cima'); ok((await est(p)).d === d0, 'arrastar para cima volta'); await dar('baixo'); }
  // vinte passos atrás do guia, com a tecla ou o dedo de verdade
  let fora = 0; for (let k = 0; k < 20; k++) { const q = await p.evaluate(async () => { const j = window.O.jogo; for (let i = 0; i < 90; i++) { if (j.eu.estado === 'pe' && j.dele > j.noPasso) { const T = j.cava.trilha, a = T[j.noPasso], b = T[j.noPasso + 1]; for (const q of b.d > a.d ? ['baixo'] : ['direita', 'esquerda']) { const o = j.alvoDoPulo(j.eu.em, q); if (!o.molha && !o.bate && (b.pedra ? o.em.pedra === b.pedra : o.em.d === b.d)) return q; } const x = j.x(j.eu.em), alvo = b.pedra ? j.x({ d: b.d, pedra: b.pedra, x: 0 }) : (b.c - 3) * 1.3; if (j.cava.em(j.eu.em.d).patamar && Math.abs(alvo - x) > 0.7) return alvo > x ? 'direita' : 'esquerda'; } await window.andar(1); } return null; }); if (!q) { fora++; continue; } await dar(q); }
  e = await est(p); ok(e.maior >= 10 && fora < 3, `seguindo as pegadas: ${e.maior} m em 20 passos (${fora} sem passo)`); ok(e.luz > 0.5 && e.luz < 1, `a luz gasta e volta (${e.luz.toFixed(2)})`);
  // a koisinha entra no save na hora
  const k0 = (await est(p)).k; await p.evaluate(() => { const j = window.O.jogo; j.koisinhas++; }); await andar(p, 3); const guardado = await p.evaluate(() => JSON.parse(localStorage.getItem('aristory.save.v1.aeroporto')).roda?.avesso?.koisinhas ?? -1); ok((await est(p)).k === k0 + 1 && guardado === k0 + 1, `a koisinha entra no save na hora (${k0} → ${guardado})`);
  // cair: a água que sobe devolve ao último descanso
  const queda = await p.evaluate(async () => { const j = window.O.jogo; for (let k = 0; k < 600; k++) { if (j.eu.estado === 'pe') { const q = ['direita', 'esquerda', 'baixo', 'cima'].find((x) => j.alvoDoPulo(j.eu.em, x).molha); if (q) { const luz = j.luz; j.pedir(q); await window.andar(12); const na = j.eu.estado; await window.andar(60, () => j.eu.estado === 'pe'); return { na, pat: j.cava.em(j.eu.em.d).patamar, luz, agora: j.luz, maior: j.maior }; } j.pedir('baixo'); } await window.andar(4); } return null; });
  ok(queda?.na === 'agua' && queda.pat && queda.agora < queda.luz && queda.maior >= e.maior, `cair: a água leva de volta ao descanso, gasta luz e não tira os metros (${JSON.stringify(queda)})`);
  // o sono e a conta
  const dorme = () => p.evaluate(async () => { const j = window.O.jogo; for (let k = 0; k < 80 && !j.acabou; k++) { j.luz = 0; if (j.cava.em(j.eu.em.d).patamar) j.pedir('baixo'); await window.andar(3); } return window.andar(200, () => window.O.fase === 'conta'); }); await dorme(); await p.waitForTimeout(500);
  const conta = await p.evaluate(() => { const c = document.querySelector('.fim-da-cachoeira.no-escuro .cartao'); if (!c) return null; const r = c.getBoundingClientRect(); return { t: c.innerText.replace(/\s+/g, ' '), cabe: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, botao: Math.min(...[...c.querySelectorAll('button')].map((b) => b.getBoundingClientRect().height)) }; }); ok(conta && /koisinha/.test(conta.t) && !/ficha/.test(conta.t) && conta.cabe && conta.botao >= 38, `a conta cabe na tela e fala de koisinha (${conta?.t.slice(0, 90)})`);
  const s1 = await p.evaluate(() => { const g = window.jogo; return { rec: g.stat('escuro.recorde'), fim: g.flag('avesso:fim-do-escuro'), maior: window.O.jogo.maior }; }); ok(s1.rec === s1.maior && s1.fim, `o recorde e o fim no save (${s1.rec} m)`);
  const apertar = (t) => { const b = p.locator('.fim-da-cachoeira button', { hasText: t }); return CEL ? b.tap() : b.click(); }; await apertar('De novo!'); ok(await ate(p, () => window.O.fase === 'descendo' && window.O.jogo.maior === 0), '"De novo!" começa outra'); await dorme(); await p.waitForTimeout(500); await apertar('Chega por hoje'); ok(await naCena(p, 'villa-do-avesso'), '"Chega por hoje" volta para o morrinho');
  const n0 = await p.evaluate(() => window.falas.length); await ate(p, () => window.jogo.flag('avesso:no-escuro') && !window.jogo.player.locked); const fala = await p.evaluate((n) => window.falas.slice(n), n0); ok(fala.length === 6 && /dormi/.test(fala[0]), `a conversa da volta (${fala.length} falas)`); const r = await p.evaluate(() => ({ mem: JSON.stringify(window.jogo.save.data ?? localStorage.getItem('aristory.save.v1.aeroporto')).includes('avesso-no-escuro'), x: document.body.className })); ok(r.mem && !/escuro|subindo/.test(r.x), 'a memória "Eu vou na frente", e a tela limpa');
  await p.context().close();
}

if (roda('robo')) {
  const p = await nova(); await abrir(p, `${LA}&escuro`, 'cachoeira-no-escuro'); await ate(p, () => window.O.fase === 'descendo'); await comecar(p, 0, 'bom');
  const r = await p.evaluate(async () => { const O = window.O, C = O.descida.corpos.onde, a = [C[0].clone(), C[1].clone()], cam = O.descida.mira.clone(), m = { eu: 0, par: 0, cam: 0, onde: '', cheios: new Set(), quadros: 0, estados: new Set() }; const lotes = []; O.palco.raiz.traverse((o) => { if (o.isInstancedMesh && /^(pedra|descanso|escuro|pegadas|halos|pocas|koisinhas|a-que-ri)/.test(o.name)) lotes.push(o); }); for (const o of lotes) o.userData.cabe = o.instanceMatrix.count;
    const fim = performance.now() + 55000; for (let i = 0; i < 9000 && O.fase === 'descendo' && performance.now() < fim; i++) { await window.andar(1); m.quadros++; m.estados.add(O.jogo.eu.estado); const d = [C[0].distanceTo(a[0]), C[1].distanceTo(a[1])], q = O.descida.mira.distanceTo(cam); if (d[0] > m.eu) { m.eu = d[0]; m.onde = `${O.jogo.eu.estado}@${O.jogo.eu.em.d}`; } m.par = Math.max(m.par, d[1]); m.cam = Math.max(m.cam, q); a[0].copy(C[0]); a[1].copy(C[1]); cam.copy(O.descida.mira); for (const o of lotes) if (o.count >= o.userData.cabe && !/terra|tapete|escuro-bolha/.test(o.name)) m.cheios.add(`${o.name} ${o.count}`); } return { ...m, cheios: [...m.cheios], estados: [...m.estados], maior: O.jogo.maior }; });
  ok(r.maior > 40, `o robô desceu ${r.maior} m em ${Math.round(r.quadros / 30)} s de jogo (${r.estados.join(', ')})`); ok(r.eu < 1.05 && r.par < 1.3, `nenhum salto do corpo (${r.eu.toFixed(2)} m em ${r.onde}; o guia ${r.par.toFixed(2)})`); ok(r.cam < 0.9, `a câmera não dá tranco (${r.cam.toFixed(2)} m por quadro)`); ok(!r.cheios.length, `nenhum lote estourado (${r.cheios.join(', ') || 'com folga'})`); await p.context().close();
}

await navegador.close(); ok(!erros.length, erros.length ? `erros: ${[...new Set(erros)].slice(0, 4).join(' | ')}` : 'sem erro de console'); console.log(falhas ? `${falhas} falha(s)` : 'tudo certo'); process.exit(falhas ? 1 : 0);
