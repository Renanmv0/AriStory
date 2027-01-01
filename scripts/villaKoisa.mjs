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
 * E a etapa 2:
 * - PISTAS: o chaveiro de cogumelo respirando na cintura (mais perto da roda) e na coleção, a linha "???" da caderneta, a pergunta do
 *   Gravetinho só no dia seguinte, e nada disso sem a coleção ou sem o `&avesso`;
 * - TRAVESSIA: sem o chaveiro na cintura a roda é a de sempre; com ele, a cena marco por marco com foto, o salto do corpo medido, o
 *   lado de lá, a volta com a frase terminada, tudo devolvido; a curta; e o Pular em cada marco;
 * - LUGAR: a varredura de onde se anda do lado de lá (ninguém na água, tudo alcançável), cada canto pela tela com foto e falas, a
 *   dupla solta e fora dos colisores no fim, o rio correndo para trás, e o peso de cada vista;
 * - COGUMELINHOS: de costas eles vêm e a fila cresce, virar congela e planta, nenhum chega perto demais, nenhum na água.
 *
 * Uso: node scripts/villaKoisa.mjs /tmp/vk   (SO=cogumelos|fora|quadro|peso|vistas|pistas|travessia|pular|lugar|cogumelinhos; IDS=quadro,rede; CEL=1; QUEM=renan; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/vk', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = !!process.env.CEL, SO = process.env.SO?.split(','), SEM = process.env.SEM_FOTOS === '1';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: process.env.CEL === 'deitado' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
const DE_TESTE = 'aristory.save.v1.aeroporto';
/** o relógio na mão do teste: a página só desenha na foto */
const preparar = async () => {
  await p.addStyleTag({ content: '*{transition:none!important;animation-duration:0s!important}' });
  await p.evaluate(() => {
    const j = window.jogo; j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 1 / 30;
    j.renderer.render = (a, c) => { if (agora) desenha(a, c); else { a.updateMatrixWorld(); if (!c.parent) c.updateMatrixWorld(); } }; j.clock.getDelta = () => passo;
    window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); if (f?.() === false) return i; if (i % 4 === 0) await 0; } return n; };
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 1 / 30; agora = false; };
    window.livre = (x, z, r = 0.42) => { const w = j.current.world, b = w.bounds; if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return false; for (const c of w.colliders) { if (c.kind === 'circle') { if (Math.hypot(x - c.x, z - c.z) < r + c.r - 0.01) return false; } else { const co = Math.cos(-c.rot), s = Math.sin(-c.rot), rx = x - c.x, rz = z - c.z, lx = rx * co - rz * s, lz = rx * s + rz * co, dx = Math.max(0, Math.abs(lx) - (c.hw ?? c.hx)), dz = Math.max(0, Math.abs(lz) - (c.hd ?? c.hz)); if (Math.hypot(dx, dz) < r - 0.01) return false; } } return true; };
    window.varrer = (x0, z0) => { const P = 0.2, k = (a, b) => a * 10007 + b, ir = [[0, 0]], ja = new Map([[0, [x0, z0]]]); while (ir.length) { const [a, b] = ir.pop(); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = k(a + da, b + db); if (ja.has(q)) continue; const x = x0 + (a + da) * P, z = z0 + (b + db) * P; if (!window.livre(x, z)) continue; ja.set(q, [x, z]); ir.push([a + da, b + db]); } } return [...ja.values()]; };
    /** o caminho a pé passando pelos pontos (busca em largura na grade de 40 cm, só por onde se anda) */
    window.caminho = (pts) => { const P = 0.4, fim = [pts[0]]; for (const [tx, tz] of pts.slice(1)) { const [x0, z0] = fim.at(-1), k = (a, b) => `${a},${b}`, veio = new Map([[k(0, 0), null]]), fila = [[0, 0]]; let chega = null; for (let n = 0; n < fila.length && !chega; n++) { const [a, b] = fila[n]; if (Math.hypot(x0 + a * P - tx, z0 + b * P - tz) < 1.3) { chega = [a, b]; break; } for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = k(a + da, b + db); if (!veio.has(q) && window.livre(x0 + (a + da) * P, z0 + (b + db) * P, 0.5)) { veio.set(q, [a, b]); fila.push([a + da, b + db]); } } } if (!chega) throw new Error(`sem caminho até ${tx},${tz}`); const volta = []; for (let q = chega; q; q = veio.get(k(...q))) volta.push([x0 + q[0] * P, z0 + q[1] * P]); fim.push(...volta.reverse().slice(1)); } return fim; };
    j.ui.fade = async () => {}; // (a cortina é animação de CSS: no relógio do teste ela não anda)
  });
  if (process.env.QUEM === 'renan') await p.evaluate(() => { if (window.jogo.playerId() !== 'renan') window.jogo.swapCharacters(); });
};
const abrir = async (q = '/?aeroporto&chales&semChegada&avesso', limpo = false) => {
  if (limpo) { await p.goto(new URL('/?aeroporto', BASE).href, { waitUntil: 'domcontentloaded' }); await p.evaluate((k) => localStorage.removeItem(k), DE_TESTE); }
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current?.def?.id === 'chales' && !window.jogo.transitioning);
  await preparar();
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

if (faz('vistas')) {
  const V = [[-21, 20], [-14, 4.8], [-21, -19], [14, 8]], vista = async (q, cena) => { await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await preparar(); const r = []; for (const [x, z] of V) r.push(await p.evaluate(async ([x, z]) => { const j = window.jogo, i = j.renderer.info; j.releasePlayer(x, z, 0.78); j.releaseCompanion(x + 1, z, 0.78); await window.andar(50); i.autoReset = true; window.retratar(); return [i.render.calls, i.render.triangles]; }, [x, z])); return r; };
  const ca = await vista('/?aeroporto&chales&semChegada', 'chales'), la = await vista('/?aeroporto&chales&avesso&chaveiros&koisa&semChegada', 'villa-do-avesso'); V.forEach((v, i) => ok(la[i][0] < ca[i][0] * 1.15 && la[i][1] < ca[i][1] * 1.3, `a vista de ${v}: o resort ${ca[i]}, a Villa Koisa ${la[i]}`));
}

// ================================================================== a etapa 2
const LA = '/?aeroporto&chales&avesso&chaveiros&koisa&semChegada', CA = '/?aeroporto&chales&avesso&chaveiros&semChegada';
const abrirEm = async (q, cena) => { await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await preparar(); };
const estado = () => p.evaluate(() => { const j = window.jogo, a = j.playerPosition(), b = j.companionPosition(); return { preso: j.player.locked, cena: j.emCameraDeCena(), def: j.current.def.id, colisor: [a, b].map((q) => !window.livre(q.x, q.z, 0.36)), y: +a.y.toFixed(2), montado: j.player.riding || j.parceiro.riding, flutua: j.player.rig.chaveiroNaCintura?.flutua ?? 0, solta: !j.player.rig.poseLivre }; });
/** joga uma cena até a dupla ficar solta; devolve as falas */
const jogarAte = async (nome, max = 60, cada = 30) => { const falas = []; for (let i = 0; i < max; i++) { const r = await p.evaluate(async (n) => { await window.andar(n, () => (window.jogo.emDialogo() ? false : undefined)); return { f: window.jogo.emDialogo(), solta: !window.jogo.player.locked && !window.jogo.emCameraDeCena() }; }, cada); if (r.f) { falas.push(await texto()); await foto(`${nome}-${falas.length}`); await passar(); } else if (r.solta) break; } return falas; };

if (faz('pistas')) {
  await abrirEm(CA, 'chales'); const brilho = (x, z) => p.evaluate(async ([x, z]) => { const j = window.jogo; j.releasePlayer(x, z, 0.78); j.releaseCompanion(x + 1, z, 0.78); await window.andar(30); return j.player.rig.chaveiroNaCintura?.acende ?? -1; }, [x, z]);
  await p.evaluate(() => { window.jogo.setFlag('chales:quadro-completo'); window.jogo.setFlag('chales:cogumelos'); window.jogo.pendurarNaCintura('cogumelo'); }); const longe = await brilho(0, 8), perto = await brilho(-20.5, -21.5); ok(longe > 0.1 && perto > longe * 2, `o chaveiro de cogumelo respira: ${longe.toFixed(2)} longe, ${perto.toFixed(2)} perto da roda`); await p.evaluate(() => { window.jogo.setZoom(5); return window.andar(40); }); await foto('pistas-na-cintura');
  await p.evaluate(() => { void window.jogo.abrirColecaoDeChaveiros(); }); await p.waitForTimeout(500); ok(await p.evaluate(() => document.querySelectorAll('.painel-de-chaveiros .ch.chama').length) === 3, 'na coleção, os três cogumelos respiram'); await p.evaluate(() => document.querySelector('.painel-de-chaveiros .ch.chama').scrollIntoView({ block: 'center' })); await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/pistas-colecao${CEL ? '-cel' : ''}.png` }); await p.keyboard.press('Escape'); await p.evaluate(() => window.andar(5));
  await p.keyboard.press('KeyO'); await p.evaluate(() => window.andar(5)); await p.waitForTimeout(500); ok(await p.evaluate(() => /terminar a frase/.test(document.querySelector('.linha-do-segredo')?.textContent ?? '')), 'a caderneta tem a linha de "???"'); await p.evaluate(() => document.querySelector('.linha-do-segredo')?.scrollIntoView({ block: 'end' })); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/pistas-caderneta${CEL ? '-cel' : ''}.png` }); await p.keyboard.press('KeyO'); await p.evaluate(() => window.andar(5));
  const chamar = async (dia) => { await p.evaluate(async (dia) => { const j = window.jogo, k = 'chales:dia-do-quadro', h = Number(new Date().toISOString().slice(0, 10).replace(/-/g, '')); j.setFlag('avesso:o-gravetinho-perguntou', false); j.bump(k, h + dia - j.stat(k)); const it = j.current.world.interactables.find((i) => i.id === 'chales:gravetinho'); j.releasePlayer(it.x, it.z, 0); await window.andar(6); void it.trigger(j); }, dia); return jogarAte('pistas-gravetinho', 80); };
  const hojeMesmo = await chamar(1), depois = await chamar(-1); ok(!hojeMesmo.some((f) => /escutam/.test(f)) && depois.some((f) => /escutam os cogumelos/.test(f)), `o Gravetinho só pergunta no dia seguinte: "${depois[0]}"`);
  await abrir('/?aeroporto&chales&semChegada'); const nada = await p.evaluate(async () => { await window.andar(30); return window.jogo.player.rig.chaveiroNaCintura?.acende ?? 0; }); ok(nada === 0, 'sem o &avesso, nada respira');
}

if (faz('travessia') || faz('pular')) {
  const marcos = () => p.evaluate(() => window.aristoryAeroporto.travessia.marco), naRoda = () => p.evaluate(() => { const j = window.jogo; j.setFlag('chales:quadro-completo'); j.setFlag('chales:cogumelos'); j.releasePlayer(-21.6, -23.3, 0.78); j.releaseCompanion(-20.9, -23.9, 0.78); return window.andar(20); });
  let e;
  /** atravessa medindo o salto do corpo a cada quadro, e fotografa cada marco */
  const atravessar = async (nome, ate, pular = null) => { const falas = [], vistos = []; let pior = 0; for (let i = 0; i < 260; i++) {
    const r = await p.evaluate(async () => { const j = window.jogo, T = window.aristoryAeroporto.travessia, V = j.playerPosition().clone(), a = V.clone(); let pior = 0, def = j.current.def.id, m = T.marco; j.player.object.getWorldPosition(a); await window.andar(12, () => { j.player.object.getWorldPosition(V); if (j.current.def.id === def && T.marco === m) pior = Math.max(pior, V.distanceTo(a)); def = j.current.def.id; m = T.marco; a.copy(V); if (j.emDialogo()) return false; }); return { pior, m: T.marco, f: j.emDialogo(), def: j.current.def.id, solta: !j.player.locked && !j.emCameraDeCena() }; });
    pior = Math.max(pior, r.pior); if (r.m !== vistos.at(-1)) { vistos.push(r.m); await p.evaluate(() => window.andar(7)); await foto(`${nome}-${String(vistos.length).padStart(2, '0')}-${r.m}`); if (pular && r.m === pular) { await p.keyboard.press('KeyP'); await p.waitForTimeout(30); } }
    if (r.f) { falas.push(await texto()); await foto(`${nome}-fala-${falas.length}`); await passar(); } if (r.def === ate && r.solta) break; } return { falas, vistos, pior }; };
  const voltar = async (nome) => { await p.evaluate(() => { const j = window.jogo; j.releasePlayer(-21.6, -23.4, 0.78); return window.andar(12); }); await p.keyboard.press('KeyE'); return atravessar(nome, 'chales'); };
  if (faz('travessia')) {
  await abrirEm(CA, 'chales'); await p.evaluate(() => { const j = window.jogo; for (const f of ['avesso:fui', 'avesso:voltei']) j.setFlag(f, false); j.pendurarNaCintura(null); j.swapCharacters(); j.pendurarNaCintura(null); j.swapCharacters(); }); await naRoda(); await p.keyboard.press('KeyE'); const sem = await jogarAte('sem-chaveiro', 40); ok((await estado()).def === 'chales' && sem.length > 0, `sem o cogumelo na cintura, a roda é a de sempre: "${sem[0]}"`);
  await p.evaluate(() => window.jogo.pendurarNaCintura('cogumelo')); await naRoda(); await p.keyboard.press('KeyE'); const ida = await atravessar('ida', 'villa-do-avesso'); e = await estado();
  ok(ida.vistos.join() === 'entra,acesos,leve,agua,reflexo,frase,cai,no-ar,quica,sentados,vista,desce,livre', `a primeira vez, marco por marco: ${ida.vistos.length}`); ok(ida.pior < 0.75, `nenhum salto do corpo (o passo mais comprido, na queda: ${ida.pior.toFixed(2)} m por quadro)`); ok(ida.falas.length === 6, `as falas: ${ida.falas.join(' / ')}`);
  ok(e.def === 'villa-do-avesso' && !e.preso && !e.montado && e.y === 0 && !e.colisor.some(Boolean) && e.flutua < 0.01 && e.solta, `do lado de lá, soltos: ${JSON.stringify(e)}`); ok(await p.evaluate(() => window.jogo.flag('avesso:fui')), 'a marca no save');
  const volta = await voltar('volta'); e = await estado(); ok(volta.falas.some((f) => /Volta com fome/.test(f)) && e.def === 'chales' && !e.preso && !e.montado && !e.colisor.some(Boolean) && e.solta, `a volta, e a frase terminada: ${volta.falas.join(' / ')}`);
  await naRoda(); await p.keyboard.press('KeyE'); const curta = await atravessar('curta', 'villa-do-avesso'); ok(!curta.falas.length && !curta.vistos.includes('reflexo') && curta.vistos.at(-1) === 'livre', `a segunda vez é curta: ${curta.vistos.join()}`); const de2 = await voltar('volta2'); ok(!de2.falas.length, 'e a volta também');
  }
  if (faz('pular')) { await abrirEm(CA, 'chales'); await p.evaluate(() => window.jogo.pendurarNaCintura('cogumelo'));
  for (const m of ['leve', 'reflexo', 'frase', 'sentados']) { await p.evaluate(() => { for (const f of ['avesso:fui', 'avesso:voltei']) window.jogo.setFlag(f, false); }); await naRoda(); await p.keyboard.press('KeyE'); const r = await atravessar(`pular-${m}`, 'villa-do-avesso', m); e = await estado(); ok(e.def === 'villa-do-avesso' && !e.preso && !e.montado && e.solta && !r.falas.some((f) => m !== 'sentados' && /Dizem/.test(f) && m !== 'frase'), `pular em "${m}": ${r.vistos.join()}`); await voltar(`pulada-${m}`); } }
  void marcos;
}

if (faz('lugar')) {
  await abrirEm(LA, 'villa-do-avesso'); const ids = process.env.IDS?.split(',');
  const mapa = await p.evaluate(async () => { await window.andar(5); const j = window.jogo, d = window.aristoryAeroporto.chales, a = j.playerPosition(), pts = window.varrer(a.x, a.z), its = j.current.world.interactables.map((i) => ({ id: i.id, x: i.x, z: i.z, r: i.radius })); let molhado = null; for (const [x, z] of pts) if (d.doRio(x, z).fora < -0.55 && d.piso(x, z) < -0.2) molhado ??= [x, z]; return { n: pts.length, molhado, falta: its.filter((i) => !pts.some(([x, z]) => Math.hypot(x - i.x, z - i.z) < i.r)).map((i) => i.id), its }; });
  ok(mapa.n > 20000 && !mapa.molhado && !mapa.falta.length, `onde se anda: ${mapa.n} pontos, ninguém na água (${mapa.molhado ?? 'nenhum'}), todo prompt alcançável (${mapa.falta.join() || 'nenhum falta'})`);
  const rio = await p.evaluate(async () => { const u = window.jogo.current.world.root.getObjectByName('agua-do-rio').material; const t = window.aristoryAeroporto.avesso.tempoDoRio(); await window.andar(30); void u; return window.aristoryAeroporto.avesso.tempoDoRio() - t; }); ok(rio < -0.9, `o rio corre para trás (${rio.toFixed(2)} s num segundo)`);
  for (const { id, x, z } of mapa.its.filter((i) => i.id?.startsWith('avesso:') && i.id !== 'avesso:voltar' && i.id !== 'avesso:cogumelinho')) { const n = id.slice(7); if (ids && !ids.includes(n)) continue; for (const vez of [1, 2]) { await p.evaluate(async ([x, z]) => { const j = window.jogo; j.releasePlayer(x, z, 0.78); j.releaseCompanion(x + 0.9, z + 0.4, 0.78); await window.andar(14); }, [x, z]); const label = await p.evaluate(() => document.querySelector('.prompt .label')?.textContent); await p.keyboard.press('KeyE'); const falas = await jogarAte(`lugar-${n}-${vez}`, 70), e = await estado(); ok(falas.length > 0 && !e.preso && !e.montado && !e.colisor.some(Boolean), `${n} (${vez}ª, "${label}"): ${falas.length} falas${e.colisor.some(Boolean) ? ` — colisor ${e.colisor}` : ''}`); } }
}

if (faz('cogumelinhos')) {
  await abrirEm(LA, 'villa-do-avesso'); const r = await p.evaluate(async () => {
    const j = window.jogo, T = window.aristoryAeroporto.avesso.turma, { doRio } = window.aristoryAeroporto.chales, pts = window.caminho([[-21.5, -19], [-22, -1], [-14, 4.8], [-22, 3], [-21, 12], [-14, 15], [-17.5, 18.5]]); let [x, z] = pts[0], f = 0, passo = 0, perto = 9, molhado = 0, salto = 0, juntos = 9; const fila = [], antes = T.todos.map((u) => [u.x, u.z]);
    for (const [a, b] of pts.slice(1)) { const d = Math.hypot(a - x, b - z), n = Math.ceil(d / 0.09), x0 = x, z0 = z; f = Math.atan2(a - x, b - z); for (let k = 1; k <= n; k++) { x = x0 + ((a - x0) * k) / n; z = z0 + ((b - z0) * k) / n; j.player.teleport(x, z, f); await window.andar(1); T.todos.forEach((u, i) => { if (u.fila >= 0) { perto = Math.min(perto, Math.hypot(u.x - x, u.z - z)); } if (u.fila >= 0 && doRio(u.x, u.z).fora < -1.2 && u.y < -0.1) molhado++; salto = Math.max(salto, Math.hypot(u.x - antes[i][0], u.z - antes[i][1])); antes[i] = [u.x, u.z]; }); for (const a of T.todos) for (const c of T.todos) if (a !== c && a.fila >= 0 && c.fila >= 0) juntos = Math.min(juntos, Math.hypot(a.x - c.x, a.z - c.z)); } if (++passo % 12 === 0) fila.push(T.naFila); }
    const dePe = T.todos.filter((u) => u.pe > 0.8).length; window.__f = [x, z, f]; return { fila, perto, molhado, salto, dePe, juntos };
  }); ok(r.fila.at(-1) >= 5 && r.fila.every((n, i) => !i || n >= r.fila[i - 1]), `de costas, a fila só cresce: ${r.fila.join(' → ')}, ${r.dePe} em pé`); ok(r.perto > 0.9 && !r.molhado && r.salto < 0.14 && r.juntos > 0.26, `nenhum dentro do outro (${r.juntos.toFixed(2)} m), ninguém chega perto demais (${r.perto.toFixed(2)} m), ninguém na água, nenhum salto (${r.salto.toFixed(3)} m por quadro)`);
  await p.evaluate(async () => { const j = window.jogo; j.setZoom(5.5); window.aristoryAeroporto.avesso.filmar = true; let [x, z, f] = window.__f; for (let i = 0; i < 45; i++) { x += Math.sin(f) * 0.07; z += Math.cos(f) * 0.07; j.player.teleport(x, z, f); await window.andar(1); } window.__f = [x, z, f]; const u = window.aristoryAeroporto.avesso.turma.todos.filter((q) => q.fila >= 0).sort((a, b) => a.fila - b.fila)[1], V = j.playerPosition().constructor; j.setPlayerVisible(false); j.setCompanionVisible(false); const dx = x - u.x, dz = z - u.z, d = Math.hypot(dx, dz); j.setCameraOmbro(new V(u.x + dx / d * 2.3 + dz / d * 0.7, 1.05, u.z + dz / d * 2.3 - dx / d * 0.7), new V(u.x - dx / d * 0.5, 0.3, u.z - dz / d * 0.5), 48); for (let i = 0; i < 6; i++) { x += Math.sin(f) * 0.07; z += Math.cos(f) * 0.07; j.player.teleport(x, z, f); await window.andar(1); } window.__f = [x, z, f]; }); await foto('cogumelinhos-andando');
  /** a câmera acompanha o segundo da fila; os gestos de parado, com ele plantado */
  for (const q of ['tropeca', 'espirra', 'espia', 'cochicha']) for (const k of [1, 2]) { await p.evaluate(async ([q, k]) => { const j = window.jogo, T = window.aristoryAeroporto.avesso.turma, u = T.todos.filter((c) => c.fila >= 0).sort((a, b) => a.fila - b.fila)[1]; const V = j.playerPosition().constructor, mira = () => { const a = u.giro; j.setCameraOmbro(new V(u.x + Math.sin(a - 0.7) * 1.5, u.y + 0.95, u.z + Math.cos(a - 0.7) * 1.5), new V(u.x, u.y + 0.2, u.z), 48); }, seguir = async (n) => { for (let i = 0; i < n; i++) { mira(); await window.andar(1); } }; let [x, z, f] = window.__f; if (k === 1) { if (q === 'espirra') { f += Math.PI; for (let i = 0; i < 60; i++) { j.player.teleport(x, z, f); await window.andar(1); } } T.gesto(u, q); } for (let i = 0; i < (k === 1 ? 10 : 12); i++) { if (q === 'tropeca') { x += Math.sin(f) * 0.03; z += Math.cos(f) * 0.03; } j.player.teleport(x, z, f); await seguir(1); } window.__f = [x, z, f]; }, [q, k]); await foto(`gesto-${q}-${k}`); }
  await p.evaluate(async () => { const [x, z, f] = window.__f; window.jogo.player.teleport(x, z, f); await window.andar(5); }); await foto('cogumelinhos-gelam');
  const plantou = await p.evaluate(async () => { await window.andar(70); return window.aristoryAeroporto.avesso.turma.todos.filter((u) => u.fila >= 0).map((u) => +u.pe.toFixed(2)); }); ok(plantou.every((q) => q < 0.1), `virou, e são só cogumelos: ${plantou.join()}`); await foto('cogumelinhos-plantados');
}

ok(erros.length === 0, erros.length ? `erros no console: ${[...new Set(erros)].slice(0, 3).join(' | ')}` : 'sem erros no console'); await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s):\n- ${falhas.join('\n- ')}` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
