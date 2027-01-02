/**
 * A RODA D'ÁGUA DOS CHAVEIROS (`docs/CHALES.md`), só no `?aeroporto`.
 *
 * - REGRAS (sem navegador, `src/minigames/rodaDagua/`): a sorte medida em milhares de giros (as chances, a rara garantida
 *   em 5 e a dourada em 10, a chave nunca antes do 25º e certa no 50º), o repetido virando moedinha, quanto demora para
 *   completar, os preços e o save torto consertado;
 * - GIRO: a primeira vez inteira (o Gravetinho explica, a ficha dele e a do dia, a roda), com o relógio na mão do teste: a
 *   ficha gasta e o chaveiro JÁ no save quando a roda começa a girar, os momentos na ordem, o suspense da cor certo para
 *   cada raridade, a bolota sem salto do copo ao ninho (medida a cada passo), a pressa, pendurar, tudo devolvido;
 * - TROCA: as moedinhas no painel (a sombra com o preço, faltando, trocar, a cor, a chave que não se compra) e no mural;
 * - VOVO: a SEGUNDA roda (a da vovó): a primeira vez, só sai a coleção dela, as contas separadas no save, a bolota sem
 *   salto, a festa de quem os dois conhecem e tudo devolvido;
 * - PULAR: o botão (e o P) em cada momento da animação, nas duas rodas e em cada raridade: o cartão chega em menos de um
 *   segundo, o prêmio inteiro na frente, a bolota no ninho com a cor certa, nada sobrando na tela, e o giro seguinte normal;
 * - PESO: os desenhos e os triângulos da máquina.
 *
 * Uso: node scripts/roda.mjs /tmp/ro   (SO=regras|giro|vovo|pular|troca|peso; SORTE=dourada fotografa só essa; CEL=1; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/ro', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), faz = (s) => !SO || SO.includes(s);
await mkdir(OUT, { recursive: true });
const falhas = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); };

if (faz('regras')) {
  const saida = await build({ stdin: { contents: `export * from './src/minigames/rodaDagua/index'; export { CHAVEIROS, CHAVE_DO_CHALE } from './src/world/chaveirosData';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral' });
  const M = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`), { SORTE } = M;
  const sorteio = (s) => { let z = s * 7919 + 13; return () => (z = (z * 16807) % 2147483647) / 2147483647; };
  let secaRara = 0, secaDourada = 0, chaveCedo = 0, chaveTarde = 0, errado = 0; const conta = { comum: 0, rara: 0, dourada: 0 }, completo = [], metade = [], chaves = []; let total = 0;
  for (let s = 1; s <= 400; s++) {
    const r = M.rodaNova(), tem = {}, acaso = sorteio(s), DO_VOVO = M.CHAVEIROS.filter((c) => c.roda === 'vovô'); let n = 0, rara = 0, dourada = 0, meio = 0, chave = 0;
    while (Object.keys(tem).length < DO_VOVO.length && n < 1500) {
      n++; const antes = r.moedinhas, q = M.girar(r, tem, acaso), ficha = M.CHAVEIROS.find((c) => c.id === q.id);
      if (!ficha || ficha.raridade !== q.raridade || q.novo !== !tem[q.id] || r.moedinhas - antes !== q.moedinhas || (q.novo ? q.moedinhas : q.moedinhas - M.MOEDINHAS_DO_REPETIDO[q.raridade])) errado++;
      tem[q.id] = (tem[q.id] ?? 0) + 1;
      if (q.raridade === 'secreta') { chave = n; if (n < SORTE.chaveDe) chaveCedo++; if (n > SORTE.chaveAte) chaveTarde++; } else { conta[q.raridade]++; total++; }
      rara = q.raridade === 'comum' ? rara + 1 : q.raridade === 'secreta' ? rara : 0; dourada = q.raridade === 'dourada' ? 0 : dourada + 1; secaRara = Math.max(secaRara, rara); secaDourada = Math.max(secaDourada, dourada);
      // quem joga troca as moedinhas assim que dá, pelo mais raro que falta e cabe no bolso
      for (const c of [...DO_VOVO].reverse()) { const p = M.precoDe(c.id, tem); if (p !== null && c.raridade === 'dourada' && r.moedinhas >= p) { r.moedinhas -= p; tem[c.id] = 1; break; } }
      if (!meio && Object.keys(tem).length * 2 >= DO_VOVO.length) meio = n;
    }
    completo.push(n); metade.push(meio); chaves.push(chave);
  }
  const m = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; }, pct = (k) => `${((conta[k] / total) * 100).toFixed(0)}%`;
  ok(errado === 0, 'cada giro bate com a ficha do chaveiro, com o novo e com as moedinhas');
  ok(conta.dourada / total > 0.1 && conta.dourada / total < 0.2 && conta.rara / total > 0.25 && conta.rara / total < 0.4, `as chances: ${pct('comum')} comum, ${pct('rara')} rara, ${pct('dourada')} dourada`);
  ok(secaRara < SORTE.garanteRara + 1 && secaDourada <= SORTE.garanteDourada + 1, `nunca mais de ${secaRara} giros sem rara, nem ${secaDourada} sem dourada`);
  ok(!chaveCedo && !chaveTarde, `a chave do chalé vem entre o ${SORTE.chaveDe}º e o ${SORTE.chaveAte}º giro (no meio, no ${m(chaves)}º)`);
  ok(m(metade) > 25 && m(metade) < 70, `metade da coleção com ${m(metade)} giros`); ok(m(completo) > 90 && m(completo) < 260, `a coleção inteira com ${m(completo)} giros (de ${Math.min(...completo)} a ${Math.max(...completo)})`);
  ok(M.precoDe(M.CHAVE_DO_CHALE, {}) === null && M.precoDe('pelusa', {}) === 15 && M.precoDe('pelusa', { pelusa: 1 }) === null && M.precoDe('pelusa-raro', {}) === 40 && M.precoDe('pelusa-dourado', {}) === 90 && M.precoDe('nada', {}) === null, 'os preços: 15, 40 e 90; a chave não se compra, e o que se tem também não');
  // ---- a da vovó: só a coleção dela, sem chave, com as contas dela
  { const c = [], maus = []; for (let s = 1; s <= 400; s++) { const r = M.rodaNova(), tem = {}, acaso = sorteio(s), dela = M.CHAVEIROS.filter((x) => x.roda === 'vovó'); let n = 0, seca = 0; while (Object.keys(tem).length < dela.length && n < 1500) { n++; const q = M.girar(r, tem, acaso, 'vovó'); if (!dela.some((x) => x.id === q.id) || r.giros !== 0 || r.vovo.giros !== n) maus.push(q.id); seca = q.raridade === 'dourada' ? 0 : seca + 1; if (seca > SORTE.garanteDourada) maus.push('seca'); tem[q.id] = (tem[q.id] ?? 0) + 1; for (const x of [...dela].reverse()) { const p = M.precoDe(x.id, tem); if (p !== null && x.raridade === 'dourada' && r.moedinhas >= p) { r.moedinhas -= p; tem[x.id] = 1; break; } } } c.push(n); }
    ok(!maus.length && m(c) > 60 && m(c) < 170, `a roda da vovó só dá a coleção dela (${M.CHAVEIROS.filter((x) => x.roda === 'vovó').length}, sem a chave), com as contas dela: inteira com ${m(c)} giros`);
    const v = M.normalizarRoda({ fichas: 2, vovo: { giros: 3, semRara: -1, semDourada: 'x' } }); ok(v.vovo.giros === 3 && v.vovo.semRara === 0 && v.vovo.semDourada === 0 && !('vovo' in M.normalizarRoda({ fichas: 2 })), 'as contas dela voltam do save, e o save de antes continua sem elas'); }
  const torto = M.normalizarRoda({ fichas: -3, moedinhas: 'oito', giros: 2.7, dia: '<b>' }); ok(torto.fichas === 0 && torto.moedinhas === 0 && torto.giros === 2 && torto.dia === '' && M.normalizarRoda(undefined) === undefined, 'o save torto volta para o lugar, e sem roda continua sem roda');
}
if (!['giro', 'vovo', 'pular', 'troca', 'peso'].some(faz)) { process.exit(falhas.length ? 1 : 0); }

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const erros = [], p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 960, height: 600 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 400)); });
const abrir = async (q = '/?aeroporto&chales&semChegada') => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current?.def?.id === 'chales' && !window.jogo.transitioning); await p.waitForTimeout(400);
  await p.evaluate(() => {
    const j = window.jogo; j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 0.05; j.renderer.render = (a, c) => { if (agora) desenha(a, c); }; j.clock.getDelta = () => passo;
    window.andar = async (n) => { for (let i = 0; i < n; i++) { j.tick(); window.aCadaPasso?.(); await 0; await 0; await 0; await 0; } };
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 0.05; agora = false; };
    window.falas = []; window.respostas = []; j.say = async (l, q) => { window.falas.push(`${q}: ${l.join(' ')}`); }; j.wait = async () => {};
    j.ask = async (q, op) => { const r = window.respostas.shift() ?? 'ultima', i = r === 'ultima' ? op.length - 1 : op.findIndex((o) => o.includes(r)); window.falas.push(`? ${q} [${op.join(' | ')}] → ${op[i]}`); if (i < 0) throw new Error(`sem a opção ${r} em ${op}`); return i; };
    window.tocar = (id) => { const i = j.current.world.interactables.find((x) => x.id === id); window.fim = false; j.releasePlayer(i.x, i.z, 3.4); j.releaseCompanion(i.x + 0.9, i.z + 0.5, 3.4); Promise.resolve(i.trigger(j)).then(() => { window.fim = true; }); };
  });
};
const foto = async (n) => { if (process.env.SEM_FOTOS) return; await p.evaluate(() => { document.querySelectorAll('.cartao').forEach((e) => e.remove()); window.retratar(); }); await p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` }); };
const ORDEM = ['ficha', 'rabo', 'dispara', 'pesca', 'alto', 'atira', 'funil', 'caracol', 'ninho', 'treme', 'abre', 'cartao'];
/** roda até o fim, fechando os cartões; fotografa a entrada de cada momento */
const ateOFim = async (nome, { fotos = true, segurar = false } = {}) => {
  let visto = '', t = 0; for (let i = 0; i < 1600; i++) {
    await p.evaluate(() => window.andar(5)); t += 0.25; const e = await p.evaluate(() => ({ marco: window.aristoryAeroporto.chales.roda.marco, fim: window.fim, cartao: !!document.querySelector('.cartao-da-sorte') }));
    if (e.marco !== visto) { visto = e.marco; if (segurar && visto === 'dispara') await p.keyboard.down('KeyE'); if (fotos) { if (!e.cartao) await p.evaluate(() => window.andar(5)); await foto(`${nome}-${String(ORDEM.indexOf(visto) + 1).padStart(2, '0')}-${visto}`); } }
    if (e.cartao) { if (segurar) await p.keyboard.up('KeyE'); await p.waitForTimeout(500); await p.keyboard.press('KeyE'); }
    if (e.fim) return t;
  }
  return null;
};
const devolvido = () => p.evaluate(async () => { await window.andar(10); const j = window.jogo; return !j.player.locked && !j.emCameraDeCena() && !document.querySelector('.bolsa-da-sorte, .cartao-da-sorte, .dica-da-pressa, .pular-a-bolota'); });

if (faz('giro')) {
  await abrir();
  ok(!(await p.evaluate(() => localStorage.getItem('aristory.save.v1.aeroporto') ?? '')).includes('"roda"'), 'sem a primeira ficha, o save não tem roda nenhuma');
  // ---- a primeira vez, de verdade (a sorte é a do jogo)
  await p.evaluate(() => {
    const j = window.jogo, D = window.aristoryAeroporto.chales.roda; window.respostas = ['Dar uma ficha', 'Pendurar', 'ultima']; window.noSave = null; window.trilha = []; let antes = null;
    window.aCadaPasso = () => {
      if (D.marco === 'ficha' && !window.noSave) { const r = j.save.roda; window.noSave = { fichas: r.fichas, giros: r.giros, tem: j.save.quantosChaveiros?.(D.saiu.id) ?? j.quantosChaveiros(D.saiu.id) }; }
      const b = j.current.world.root.getObjectByName('bolota-da-vez'); if (b?.visible && D.girando) { const q = b.position; if (antes) window.trilha.push([D.marco, Math.hypot(q.x - antes[0], q.y - antes[1], q.z - antes[2])]); antes = [q.x, q.y, q.z]; } else antes = null;
    };
    window.tocar('chales:roda');
  });
  const t = await ateOFim('primeira', { fotos: false });
  const r = await p.evaluate(() => { const j = window.jogo, D = window.aristoryAeroporto.chales.roda, s = {}; for (const [m, d] of window.trilha) s[m] = Math.max(s[m] ?? 0, d); return { t: 0, falas: window.falas, marcos: D.marcos, noSave: window.noSave, saiu: D.saiu, roda: j.save.roda, usa: j.save.chaveiroDe?.(j.playerId()) ?? null, mem: j.save.memories.some((m) => m.id === 'chales-roda'), passos: s }; });
  ok(t !== null && r.falas.some((f) => /Gravetinho: Dá uma ficha/.test(f)), `a primeira vez: o Gravetinho explica e a roda gira (${t?.toFixed(0)} s de jogo, ${r.falas.length} falas)`);
  ok(r.noSave?.fichas === 1 && r.noSave.giros === 1 && r.noSave.tem === 1 && r.roda.fichas === 1, 'a ficha dele e a do dia; uma gasta, e o chaveiro já guardado antes de a roda girar');
  ok(ORDEM.every((m, i) => r.marcos.indexOf(m) >= 0 && (i === 0 || r.marcos.indexOf(m) > r.marcos.indexOf(ORDEM[i - 1]))), `os momentos na ordem: ${r.marcos.join(', ')}`);
  const pior = Object.entries(r.passos).sort((a, b) => b[1] - a[1])[0]; ok(pior && pior[1] < 0.34, `a bolota nunca salta (o maior passo: ${(pior?.[1] * 100).toFixed(0)} cm num passo de 0,05 s, em "${pior?.[0]}")`);
  ok(r.mem && await devolvido(), 'a memória "A roda que pesca bolotas" e tudo devolvido'); if (!r.mem) console.log(r);
  // ---- as quatro sortes, uma a uma, com o suspense certo
  for (const [sorte, id, cores] of [['comum', 'cogumelo', []], ['rara', 'vaga-lumes-raro', ['rosada']], ['dourada', 'cinnamoroll-dourado', ['rosada', 'dourou']], ['secreta', 'chave-do-chale', ['escurece']]]) {
    if (process.env.SORTE && process.env.SORTE !== sorte) continue;
    await p.evaluate(([raridade, id]) => { const j = window.jogo; window.aCadaPasso = null; window.falas = []; window.aristoryAeroporto.chales.roda.forcar = { id, raridade, novo: raridade !== 'comum', moedinhas: raridade === 'comum' ? 1 : 0 }; j.save.ganharFichas(1); window.respostas = ['Dar uma ficha', ...(raridade === 'comum' ? [] : ['Só guardar']), 'ultima']; window.tocar('chales:roda'); }, [sorte, id]);
    const s = await ateOFim(sorte, { segurar: sorte === 'comum' }), m = await p.evaluate(() => window.aristoryAeroporto.chales.roda.marcos), viradas = ['rosada', 'dourou', 'escurece'].filter((x) => m.includes(x));
    ok(s !== null && viradas.join() === cores.join() && await devolvido(), `${sorte}: ${s?.toFixed(1)} s${sorte === 'comum' ? ' segurando o E' : ''}, ${viradas.join(' e ') || 'azul até o fim'}, tudo devolvido`);
  }
}

if (faz('vovo')) {
  await abrir();
  await p.evaluate(() => { const j = window.jogo, D = window.aristoryAeroporto.chales.roda; window.respostas = ['para a vovó', 'Pendurar', 'ultima']; window.trilha = []; let antes = null;
    window.aCadaPasso = () => { let b = null; j.current.world.root.getObjectByName('palco-da-roda-vovó').traverse((o) => { if (o.name === 'bolota-da-vez') b = o; }); if (b?.visible && D.girando) { const q = b.position; if (antes) window.trilha.push([D.marco, Math.hypot(q.x - antes[0], q.y - antes[1], q.z - antes[2])]); antes = [q.x, q.y, q.z]; } else antes = null; }; D.forcar = null; const g = j.save.girarARoda.bind(j.save); window.pedidas = []; j.save.girarARoda = (q) => { window.pedidas.push(q); return g(q); }; window.tocar('chales:roda-da-vovo'); });
  const t = await ateOFim('vovo-primeira', { fotos: true }), r = await p.evaluate(() => { const j = window.jogo, D = window.aristoryAeroporto.chales.roda, s = {}; for (const [m, d] of window.trilha) s[m] = Math.max(s[m] ?? 0, d); return { falas: window.falas, marcos: D.marcos, saiu: D.saiu, roda: j.save.roda, pedidas: window.pedidas, mem: j.save.memories.some((m) => m.id === 'chales-roda-da-vovo'), passos: s }; });
  ok(t !== null && r.falas.some((f) => /Essa é a vovó/.test(f)) && r.mem, `a primeira vez na da vovó: o Gravetinho apresenta e ela gira (${t?.toFixed(0)} s, ${r.falas.length} falas)`);
  ok(r.pedidas.join() === 'vovó' && r.roda.giros === 0 && r.roda.vovo?.giros === 1, `um giro na conta dela, nenhum na do vovô; saiu ${r.saiu?.id}`);
  ok(ORDEM.every((m, i) => r.marcos.indexOf(m) >= 0 && (i === 0 || r.marcos.indexOf(m) > r.marcos.indexOf(ORDEM[i - 1]))), 'os mesmos momentos, na ordem'); const pior = Object.entries(r.passos).sort((a, b) => b[1] - a[1])[0]; ok(pior && pior[1] < 0.34, `a bolota nunca salta (${(pior?.[1] * 100).toFixed(0)} cm em "${pior?.[0]}")`); ok(await devolvido(), 'e tudo devolvido');
  for (const [id, frase] of [['noel', 'É o NOEL'], ['rubina', 'RUBINA'], ['hello-kitty', 'HELLO KITTY'], ['noel-natal-raro', 'Papai Noel'], ['noel-prova', 'prova de roupa']]) {
    await p.evaluate(([id]) => { const j = window.jogo; window.aCadaPasso = null; window.falas = []; for (const f of ['noel', 'noel-natal', 'noel-prova', 'rubina', 'hello-kitty']) delete j.save.data.flags[`chales:festa:${f}`]; window.aristoryAeroporto.chales.roda.forcar = { id, raridade: id.endsWith('raro') ? 'rara' : 'comum', novo: true, moedinhas: 0 }; j.save.ganharFichas(1); window.respostas = ['para a vovó', 'Só guardar', 'ultima']; window.tocar('chales:roda-da-vovo'); }, [id]);
    for (let i = 0; i < 400; i++) { await p.evaluate(() => window.andar(5)); const e = await p.evaluate(() => ({ b: !!document.querySelector('.pular-a-bolota'), c: !!document.querySelector('.cartao-da-sorte'), f: window.fim })); if (e.b) await p.keyboard.press('KeyP'); if (e.c) { await p.evaluate(() => window.andar(12)); await foto(`vovo-premio-${id}`); await p.waitForTimeout(480); await p.keyboard.press('KeyE'); } if (e.f) break; }
    const f = await p.evaluate(() => window.falas); ok(f.some((x) => x.includes(frase)), `${id}: a festa dele ("${frase}")`);
  }
}

if (faz('pular')) {
  await abrir(); await p.evaluate(() => { const j = window.jogo; for (const f of ['chales:roda', 'chales:roda-da-vovo', 'chales:primeiro-repetido']) j.setFlag(f); j.save.data.roda = { fichas: 40, moedinhas: 0, giros: 9, semRara: 0, semDourada: 0, dia: '2999-01-01' }; });
  const PONTOS = ['ficha', 'rabo', 'dispara', 'pesca', 'alto', 'atira', 'funil', 'caracol', 'ninho', 'treme'], SORTES = [['comum', 'cogumelo'], ['rara', 'vaga-lumes-raro'], ['dourada', 'noel-dourado'], ['secreta', 'chave-do-chale']]; let k = 0;
  for (const ponto of PONTOS) for (const qual of ['chales:roda', 'chales:roda-da-vovo']) {
    const [raridade, id] = SORTES[k++ % 4]; await p.evaluate(([raridade, id, qual]) => { const D = window.aristoryAeroporto.chales.roda; D.forcar = { id, raridade, novo: raridade !== 'comum', moedinhas: 0 }; D.marco = ''; window.respostas = ['Dar uma ficha', ...(raridade === 'comum' ? [] : ['Só guardar']), 'ultima']; window.tocar(qual); }, [raridade, id, qual]);
    let r = null, passos = 0; for (let i = 0; i < 1500 && !r; i++) { await p.evaluate(() => window.andar(1)); if (await p.evaluate((m) => window.aristoryAeroporto.chales.roda.marco === m, ponto)) { await p.evaluate((n) => window.andar(n), k % 3 * 2); if (k === 6) await foto('pular-botao'); if (k % 2) await p.click('.pular-a-bolota button'); else await p.keyboard.press('KeyP');
      for (; passos < 60; passos++) { await p.evaluate(() => window.andar(1)); if (passos === 2 && k === 6) await foto('pular-clarao'); if (await p.evaluate(() => !!document.querySelector('.cartao-da-sorte'))) break; }
      await p.evaluate(() => window.andar(6)); r = await p.evaluate(() => { const j = window.jogo, q = (n) => { let a = null; j.current.world.root.traverse((o) => { if (o.name === n && o.visible && o.parent) a = o; }); return a; }, premio = q('premio'), b = q('bolota-da-vez'); return { cartao: !!document.querySelector('.cartao-da-sorte'), botao: !!document.querySelector('.pular-a-bolota, .dica-da-pressa'), tam: premio?.scale.x, id: premio?.userData.chaveiro, bolota: b ? b.position.toArray() : null, ficha: !!q('ficha-na-mao'), marcos: window.aristoryAeroporto.chales.roda.marcos }; }); if (k <= 4 || k === 6) await foto(`pular-${k}-${raridade}`); } }
    await p.waitForTimeout(460); await p.keyboard.press('KeyE'); let fim = false; for (let i = 0; i < 200 && !fim; i++) { await p.evaluate(() => window.andar(5)); fim = await p.evaluate(() => window.fim); }
    ok(r?.cartao && !r.botao && r.id === id && r.tam > 0.2 && r.bolota && passos <= 26 && r.marcos.at(-1) === 'cartao' && fim && await devolvido(), `pular em "${ponto}" (${qual === 'chales:roda' ? 'vovô' : 'vovó'}, ${raridade}): o prêmio em ${(passos * 0.05).toFixed(1)} s de jogo, tudo devolvido`); if (!r?.cartao) console.log(r);
  }
  await p.evaluate(() => { window.aristoryAeroporto.chales.roda.forcar = { id: 'cogumelo', raridade: 'comum', novo: false, moedinhas: 1 }; window.respostas = ['Dar uma ficha', 'ultima']; window.tocar('chales:roda'); }); const s = await ateOFim('depois', { fotos: false }), m = await p.evaluate(() => window.aristoryAeroporto.chales.roda.marcos); ok(s > 8 && ORDEM.every((x) => m.includes(x)) && await devolvido(), `e o giro seguinte, sem pular, é inteiro (${s?.toFixed(1)} s)`);
}

if (faz('troca')) {
  await abrir('/?aeroporto&chales&semChegada'); await p.evaluate(() => { const j = window.jogo; j.save.ganharFichas(1); j.save.data.roda.moedinhas = 57; j.save.data.roda.dia = '2000-01-01'; j.setFlag('chales:roda'); j.setFlag('chales:mural'); window.respostas = ['Trocar moedinhas', 'ultima']; window.tocar('chales:mural'); });
  for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.querySelector('.painel-de-chaveiros.show'))); i++) await p.evaluate(() => window.andar(5));
  await p.waitForTimeout(1200); const ver = () => p.evaluate(() => { const q = (s) => document.querySelector(`.painel-de-chaveiros ${s}`), b = q('.compra'); return { frase: q('.na-cintura b').textContent, compra: b.hidden ? null : b.textContent, da: !b.disabled, moedas: q('.das-moedinhas b').textContent, sombra: q('.ch[data-id="cogumelo"] small')?.textContent, chave: q('.ch[data-id="chave-do-chale"] small')?.textContent }; });
  const toca = async (id) => { await p.evaluate((i) => document.querySelector(`.painel-de-chaveiros .ch[data-id="${i}"]`).scrollIntoView({ block: 'center' }), id); await p.click(`.painel-de-chaveiros .ch[data-id="${id}"]`); };
  const a = await ver(); ok(a.moedas === '57' && a.sombra === '15 moedinhas' && a.chave === 'só na roda', 'no mural, "Trocar moedinhas" abre a coleção com o preço em cada sombra'); await p.screenshot({ path: `${OUT}/troca-1${CEL ? '-cel' : ''}.png` });
  await toca('cogumelo-dourado'); const b = await ver(); ok(b.compra === 'Faltam 33' && !b.da && !/ogumelo/.test(b.frase), 'a dourada custa 90: faltam 33, e o nome continua segredo');
  await toca('cogumelo'); const c = await ver(); ok(c.compra === 'Trocar por 15' && c.da, 'a comum cabe no bolso'); await p.screenshot({ path: `${OUT}/troca-2${CEL ? '-cel' : ''}.png` });
  await p.click('.painel-de-chaveiros .compra'); await p.waitForTimeout(900); const d = await ver(), s = await p.evaluate(() => ({ tem: window.jogo.quantosChaveiros('cogumelo'), m: window.jogo.save.roda.moedinhas })); ok(d.moedas === '42' && s.tem === 1 && s.m === 42 && /Cogumelo é de vocês/.test(d.frase), 'trocado: 42 moedinhas, a sombra ganha cor e nome, e está no save'); await p.screenshot({ path: `${OUT}/troca-3${CEL ? '-cel' : ''}.png` });
  await toca('chave-do-chale'); const e = await ver(); ok(e.compra === null, 'a chave do chalé não se compra'); await p.keyboard.press('Escape'); for (let i = 0; i < 40 && !(await p.evaluate(() => window.fim)); i++) await p.evaluate(() => window.andar(5)); ok(await p.evaluate(() => window.fim), 'e o mural devolve os dois');
}

if (faz('peso')) {
  await abrir(); const r = await p.evaluate(async () => { const j = window.jogo; j.releasePlayer(5.9, -3.2, 3); j.releaseCompanion(6.8, -3, 3); await window.andar(20); window.retratar(); const com = { ...j.renderer.info.render }; const m = j.current.world.root.getObjectByProperty('name', 'roda')?.parent?.parent; if (m) m.visible = false; window.retratar(); const sem = { ...j.renderer.info.render }; return { com: [com.calls, com.triangles], sem: [sem.calls, sem.triangles], achou: !!m }; });
  ok(r.achou && r.com[0] - r.sem[0] < 130, `a máquina: ${r.com[0] - r.sem[0]} desenhos e ${((r.com[1] - r.sem[1]) / 1000).toFixed(0)} mil triângulos (a vista: ${r.com[0]} e ${(r.com[1] / 1000).toFixed(0)} mil)`);
}
ok(erros.length === 0, `nenhum erro de console${erros.length ? `: ${erros[0]}` : ''}`); await browser.close();
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
