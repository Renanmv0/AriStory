/**
 * A VILLA KOISA (`docs/O-AVESSO.md`), a etapa 1, com o relógio na mão do teste (a página só desenha na foto).
 *
 * - COGUMELOS: a conta (nenhum com 8 chaveiros, um com 9, catorze com 126, os quinze só com os 127; chaveiro esquisito não
 *   conta), de longe ninguém acende, perto acendem um por um com o som, recarregar guarda, a fala de cada faixa, e a brincadeira
 *   devolvendo os que já estavam;
 * - FORA: sem o `&avesso`, com os 127, ninguém espera no quadro e não há plaquinha;
 * - QUADRO: com ele, o Seu Aquino e o Nemésio esperando, a cena fala por fala com uma foto de cada, os sinos medidos, a plaquinha, a
 *   flag e a memória, a dupla solta fora dos colisores, ele indo embora a pé sem salto até a porta, e recarregar sem repetir;
 * - PESO: quanto a cena desenha com e sem eles.
 *
 * Uso: node scripts/villaKoisa.mjs /tmp/vk   (SO=cogumelos|fora|quadro|peso; CEL=1; QUEM=renan; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/vk', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), SEM = process.env.SEM_FOTOS === '1';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
const DE_TESTE = 'aristory.save.v1.aeroporto';
const abrir = async (q = '/?aeroporto&chales&semChegada&avesso', limpo = false) => {
  if (limpo) { await p.goto(new URL('/?aeroporto', BASE).href, { waitUntil: 'domcontentloaded' }); await p.evaluate((k) => localStorage.removeItem(k), DE_TESTE); }
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current?.def?.id === 'chales' && !window.jogo.transitioning);
  await p.addStyleTag({ content: '*{transition:none!important;animation-duration:0s!important}' });
  await p.evaluate(() => {
    const j = window.jogo; j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 1 / 30;
    j.renderer.render = (a, c) => { if (agora) desenha(a, c); else { a.updateMatrixWorld(); if (!c.parent) c.updateMatrixWorld(); } }; j.clock.getDelta = () => passo;
    window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); if (f?.() === false) return i; if (i % 4 === 0) await 0; } return n; };
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 1 / 30; agora = false; };
    j.ui.fade = async () => {}; // (a cortina é animação de CSS: no relógio do teste ela não anda)
  });
  if (process.env.QUEM === 'renan') await p.evaluate(() => { if (window.jogo.playerId() !== 'renan') window.jogo.swapCharacters(); });
};
const foto = async (n) => { if (SEM) return; await p.evaluate(() => { document.querySelectorAll('.cartao,.toast').forEach((e) => e.remove()); window.retratar(); }); await p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` }); };
/** anda até a próxima fala (ou o fim) */
const ateAFala = (max = 900) => p.evaluate(async (max) => { const n = await window.andar(max, () => (window.jogo.emDialogo() ? false : undefined)); return n < max; }, max);
const texto = async () => { for (let i = 0; i < 80; i++) { const t = await p.evaluate(() => (window.jogo.ui.typing == null ? `${window.jogo.ui.dialogueWho.textContent}: ${window.jogo.ui.dialogueText.textContent}` : null)); if (t !== null) return t; await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(1)); await p.waitForTimeout(40); } return ''; };
const passar = async () => { await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(2)); await p.waitForTimeout(30); };
const roda = () => p.evaluate(() => { const l = window.jogo.current.world.root.getObjectByName('luz-dos-cogumelos'); return { visivel: l.visible, brilho: window.aristoryAeroporto.chales.cogumelos.roda.acordados }; });
const ANEL = [-21.6, -23.6];

if (faz('cogumelos')) {
  await abrir(undefined, true);
  const conta = await p.evaluate(async () => {
    const j = window.jogo, { ids, conta } = window.aristoryAeroporto.chales.cogumelos, r = {}; let n = 0; r[0] = conta(j);
    for (const id of ids) { j.save.ganharChaveiro(id); n++; r[n] = conta(j); } j.save.ganharChaveiro('bunni'); j.save.ganharChaveiro('drooling-capy'); r.esquisito = conta(j); return r;
  });
  ok(conta[0] === 0 && conta[8] === 0 && conta[9] === 1 && conta[126] === 14 && conta[127] === 15 && conta.esquisito === 15, `a conta: 8 → ${conta[8]}, 9 → ${conta[9]}, 64 → ${conta[64]}, 126 → ${conta[126]}, 127 → ${conta[127]}`);
  const FAIXAS = [[43, 5, 'tavam acesos'], [85, 10, 'Você contou'], [126, 14, 'Falta um'], [127, 15, 'Tão todos']]; let primeira = true;
  for (const [tem, acesos, diz] of FAIXAS) {
    await abrir(undefined, true); await p.evaluate((tem) => { const j = window.jogo; for (const id of window.aristoryAeroporto.chales.cogumelos.ids.slice(0, tem)) j.save.ganharChaveiro(id); j.setFlag('chales:cogumelos'); }, tem);
    await p.evaluate(() => window.andar(60)); const longe = await roda(); if (primeira) ok(longe.brilho === 0 && !longe.visivel, 'de longe, nada acende sozinho');
    await p.evaluate(([x, z]) => { const j = window.jogo; j.releasePlayer(x + 2.2, z + 2.6, Math.PI * 1.2); j.releaseCompanion(x + 3.2, z + 2.0, Math.PI * 1.2); }, ANEL);
    const antes = await p.evaluate(() => window.jogo.audio.contagem.get('vagaLume') ?? 0); await p.evaluate((n) => window.andar(60 + n * 16), acesos); const perto = await roda();
    ok(perto.brilho === acesos, `${tem} chaveiros: ${perto.brilho} acesos com os dois perto`); await p.evaluate(() => window.andar(70)); await foto(`cogumelos-${acesos}`);
    if (primeira) { void antes; await abrir(); await p.evaluate(() => window.andar(30)); ok((await roda()).brilho === acesos, 'recarregar: já nascem acesos'); await p.evaluate(([x, z]) => { const j = window.jogo; j.releasePlayer(x + 2.2, z + 2.6, 0); j.releaseCompanion(x + 3.2, z + 2.0, 0); }, ANEL); primeira = false; }
    await p.evaluate(([x, z]) => { window.jogo.releasePlayer(x, z + 0.3, 0); return window.andar(12); }, ANEL); await p.keyboard.press('KeyE'); const falas = [];
    for (let i = 0; i < 12 && await ateAFala(400); i++) { falas.push(await texto()); if (i === 0) await foto(`cogumelos-${acesos}-cena`); await passar(); }
    ok(falas.some((f) => f.includes(diz)), `a fala dos ${acesos}: ${falas.length} falas, "${falas[0]}"`); await p.evaluate(() => window.andar(120)); const fim = await p.evaluate(() => ({ preso: window.jogo.player.locked, cena: window.jogo.emCameraDeCena() })); ok(!fim.preso && !fim.cena && (await roda()).brilho === acesos, 'e no fim a dupla solta, com os mesmos acesos');
  }
}

const noQuadro = () => p.evaluate(() => { const r = window.jogo.current.world.root, j = []; r.traverse((o) => { if (o.userData?.peca === 'carrinho-de-cha' || o.userData?.peca === 'seu-aquino' || o.name === 'plaquinha-dos-primeiros') j.push(o.userData.peca ?? o.name); }); return j; });
const completar = () => p.evaluate(() => { const j = window.jogo; for (const id of window.aristoryAeroporto.chales.cogumelos.ids) if (!j.quantosChaveiros(id)) j.save.ganharChaveiro(id); j.setFlag('chales:dono'); });

if (faz('fora')) {
  await abrir('/?aeroporto&chales&semChegada', true); ok(await p.evaluate(() => { const { ids, conta } = window.aristoryAeroporto.chales.cogumelos; for (const id of ids) window.jogo.save.ganharChaveiro(id); return conta(window.jogo) === 0; }), 'sem o &avesso, com os 127: nenhum cogumelo acorda');
  await abrir(undefined, true); await completar(); await abrir('/?aeroporto&chales&semChegada'); await p.evaluate(() => { const j = window.jogo; j.releasePlayer(-22.6, 17.6, 3.9); return window.andar(120); });
  ok((await noQuadro()).length === 0 && !(await p.evaluate(() => window.jogo.emCameraDeCena())), 'sem o &avesso, com os 127: ninguém no quadro, nenhuma cena, nenhuma plaquinha');
}

if (faz('quadro')) {
  const Q = '/?aeroporto&chales&semChegada&avesso'; await abrir(Q, true); await p.evaluate(() => window.andar(60)); ok((await noQuadro()).length === 0, 'com o &avesso e sem os 127: ninguém');
  await completar(); await abrir(Q); await p.evaluate(async () => { const j = window.jogo; j.releasePlayer(-19.0, 22.0, 3.9); j.releaseCompanion(-18.0, 22.4, 3.9); await window.andar(50); });
  const la = await noQuadro(); ok(la.includes('carrinho-de-cha') && la.includes('seu-aquino') && !la.includes('plaquinha-dos-primeiros'), `com os 127: ${la.join(', ')}`);
  await p.evaluate(async () => { const m = window.aristoryAeroporto.chales.mural; for (let i = 0; i < 4000 && !m.pronto; i++) { m.update(0.05, false); await new Promise((r) => setTimeout(r, 1)); } }); await foto('espera');
  await p.evaluate(() => { const j = window.jogo; j.releasePlayer(-21.2, 20.2, 3.9); j.releaseCompanion(-20.2, 20.8, 3.9); return window.andar(8); });
  const falas = []; let sinos = 0;
  for (let i = 0; i < 14; i++) {
    const veio = await p.evaluate(async () => { const m = window.aristoryAeroporto.chales.mural; let pior = 0; const n = await window.andar(1200, () => { for (const g of m.giro) pior = Math.max(pior, Math.abs(g)); return window.jogo.emDialogo() ? false : undefined; }); window.sinos = Math.max(window.sinos ?? 0, pior); return n < 1200; });
    if (!veio) break; falas.push(await texto()); await foto(`quadro-${String(falas.length).padStart(2, '0')}`); await passar();
    if (falas.length === 1) { await p.evaluate(() => window.andar(50)); await foto('quadro-sinos'); } if (falas.length === 4) { await p.evaluate(() => window.andar(48)); await foto('quadro-plaquinha'); }
    if (falas.length === 5) { await p.evaluate(() => window.andar(62)); await foto('quadro-olhar'); } if (falas.length === 12) { for (const k of [1, 2, 3]) { await p.evaluate(() => window.andar(32)); await foto(`quadro-saida-${k}`); } }
  }
  sinos = await p.evaluate(() => window.sinos); await p.evaluate(() => window.andar(62)); console.log(falas.map((f) => '   ' + f).join('\n')); ok(falas.length === 14, `${falas.length} falas`); ok(sinos > 0.25 && sinos < 1.3, `os sinos balançam até ${sinos.toFixed(2)} rad`);
  const f = await p.evaluate(() => { const j = window.jogo, w = j.current.world; const bate = (q) => w.colliders.some((c) => c.r ? Math.hypot(q.x - c.x, q.z - c.z) < c.r : false); return { solto: !j.player.locked && !j.emCameraDeCena(), flag: j.flag('chales:quadro-completo'), memoria: j.save.emTexto().includes('chales-primeiros'), bate: bate(j.playerPosition()) }; });
  ok(f.solto && f.flag && f.memoria && !f.bate, 'no fim: a dupla solta, a flag e a memória');
  const ida = await p.evaluate(async () => {
    const r = window.jogo.current.world.root; let urso, carro; r.traverse((o) => { if (o.userData?.peca === 'seu-aquino') urso = o; if (o.userData?.peca === 'carrinho-de-cha') carro = o; });
    let pior = 0, piorC = 0, gira = 0, a = urso.position.clone(), b = carro.position.clone(), g = carro.rotation.y, longe = 0; const n = await window.andar(1800, () => { if (!urso.visible) return false; pior = Math.max(pior, a.distanceTo(urso.position)); piorC = Math.max(piorC, b.distanceTo(carro.position)); const d = Math.abs(Math.atan2(Math.sin(carro.rotation.y - g), Math.cos(carro.rotation.y - g))); gira = Math.max(gira, d); longe = Math.max(longe, Math.hypot(urso.position.x - carro.position.x, urso.position.z - carro.position.z)); a = urso.position.clone(); b = carro.position.clone(); g = carro.rotation.y; });
    return { n, pior, piorC, gira, longe, some: !urso.visible && !carro.visible };
  });
  ok(ida.some && ida.pior < 0.09 && ida.piorC < 0.12 && ida.gira < 0.2 && ida.longe < 1.5, `ele vai a pé até a casa grande (${(ida.n / 30).toFixed(0)} s), sem salto: ${(ida.pior * 100).toFixed(1)} cm e ${(ida.piorC * 100).toFixed(1)} cm por quadro, o carrinho vira até ${ida.gira.toFixed(2)} rad`);
  await abrir(Q); await p.evaluate(() => { window.jogo.releasePlayer(-22.4, 18.2, 3.9); return window.andar(90); }); const de = await noQuadro(); ok(de.length === 1 && de[0] === 'plaquinha-dos-primeiros' && !(await p.evaluate(() => window.jogo.emCameraDeCena())), 'recarregar: só a plaquinha, sem repetir'); await p.evaluate(async () => { const m = window.aristoryAeroporto.chales.mural; for (let i = 0; i < 4000 && !m.pronto; i++) { m.update(0.05, false); await new Promise((r) => setTimeout(r, 1)); } }); await foto('depois');
}

if (faz('peso')) {
  const medir = () => p.evaluate(() => { const i = window.jogo.renderer.info; i.autoReset = true; window.retratar(); return [i.render.calls, i.render.triangles]; });
  await abrir('/?aeroporto&chales&semChegada', true); const em = (x, z) => p.evaluate(([x, z]) => { const j = window.jogo; j.releasePlayer(x, z, 0); j.releaseCompanion(x + 1, z, 0); return window.andar(60); }, [x, z]);
  await em(ANEL[0] + 2.2, ANEL[1] + 2.6); const a0 = await medir(); await completar(); await p.evaluate(() => window.andar(360)); const a1 = await medir(); console.log(`  a roda apagada ${a0} → toda acesa ${a1}`); ok(a1[0] - a0[0] <= 9, `a luz dos quinze custa ${a1[0] - a0[0]} desenhos`);
  await em(-19, 22); const b0 = await medir(); await abrir('/?aeroporto&chales&semChegada&avesso'); await em(-19, 22); const b1 = await medir(); console.log(`  o quadro sozinho ${b0} → com os dois esperando ${b1}`); ok(b1[0] - b0[0] < 110, `o Seu Aquino, o aquário e o carrinho custam ${b1[0] - b0[0]} desenhos e ${Math.round((b1[1] - b0[1]) / 1000)} mil triângulos`);
}

ok(erros.length === 0, erros.length ? `erros no console: ${[...new Set(erros)].slice(0, 3).join(' | ')}` : 'sem erros no console'); await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s):\n- ${falhas.join('\n- ')}` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
