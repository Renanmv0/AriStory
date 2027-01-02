/**
 * O MAPA DE DESTINOS DO BEBITO MOBILE (`ui/mapaDoBebito.ts`), no preview e nos saves de teste:
 *
 *   FORA    com o `?semMapa` o carro pergunta com a lista de botões de antes, e nada do mapa entra no save
 *   MAPA    na garagem, com o `?aeroporto`: a conversa da primeira vez, a folha abrindo, o aeroporto (com o convite, sem a ida)
 *           só em vulto e "???", cada tecla (as setas chegam em todo lugar, o T passa o volante, o Esc guarda e devolve o jogo, o E parte), a dupla
 *           parada enquanto o mapa está aberto, o carrinho andando na estrada sem salto, e a viagem certa com quem foi escolhido
 *   DENTRO  o mapa aberto pelo "Escolher destino" de dentro do carro, guardado e usado
 *   ONDE    de cada estacionamento: o carrinho do lado do lugar certo, e aonde dá para ir
 *   VULTO   antes do convite do Capy e da escola aberta: os dois vultos com "???", sem estrada, sem toque, e nenhum nome entregue;
 *           e, depois da primeira ida, a figurinha colada por cima do vulto, uma vez só
 *   MEDIDAS em sete tamanhos de tela: tudo dentro da folha e da tela, letra de 13 para cima, botão de dedo de 44, e nenhum nome
 *           em cima de outro
 *
 * Uso: node scripts/mapaDoBebito.mjs /tmp/mp   (SO=fora|mapa|dentro|onde|vulto|atalho|medidas; CEL=1 com o dedo, no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', OUT = process.argv[2] ?? '/tmp/mp', CEL = process.env.CEL === '1';
if (new URL(BASE).hostname.endsWith('github.io')) throw Error('Use o preview isolado: o save do site oficial não é de teste.');
const SO = process.env.SO?.split(','), faz = (s) => !SO || SO.includes(s), falhas = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); };
await mkdir(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const p = await (await b.newContext(CEL ? { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 760 } })).newPage(), erros = [];
p.setDefaultTimeout(30000); p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) erros.push(m.text()); });
if (process.env.LETRAS) await (await import(process.env.LETRAS)).letras(p); else await p.route(/fonts\.g/, (r) => r.abort());
const naCena = (c) => p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning && window.jogo.current.world, c);
/** abre a cena com o carro já ganho e parado onde se pede; desenhar o mundo custa caro aqui, e o que se olha é a folha */
const abrir = async (q, cena, flags = {}) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await naCena(cena);
  await p.evaluate((fs) => { for (const f of ['bebito:surpresa', 'bebito:renan-saiu', 'bebito:ganhou']) window.jogo.setFlag(f); for (const [f, v] of Object.entries(fs)) window.jogo.setFlag(f, v); }, flags); await p.waitForTimeout(500);
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await naCena(cena);
  await p.evaluate(() => { const r = window.jogo.renderer; r.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; });
};
/** toca na interação do carro e passa as falas até o mapa (ou a lista) aparecer; devolve o que foi dito */
const irAoCarro = async (qual) => { await p.evaluate((q) => { const w = window.jogo.current.world, i = w.interactables.find((i) => i.id === q || new RegExp(q).test(i.id)); if (!i) throw Error(`sem ${q}: ${w.interactables.map((i) => i.id)}`); window.fim = false; void Promise.resolve(i.trigger(window.jogo)).then(() => { window.fim = true; }); }, qual); return falas(); };
const falas = async (ate = '.mapa-do-bebito, .escolhas.show') => { const ditas = []; for (let i = 0; i < 200; i++) { const r = await p.evaluate((ate) => { if (document.querySelector(ate)) return 'fim'; const d = document.querySelector('.dialogue.show'); if (!d || window.jogo.ui.typing != null) { d?.click(); return null; } const t = d.querySelector('.text').textContent; d.click(); return t; }, ate); if (r === 'fim') break; if (r && ditas.at(-1) !== r) ditas.push(r); await p.waitForTimeout(80); } return ditas; };
const pronto = () => p.waitForSelector('.mapa-do-bebito.pronto'), ler = () => p.evaluate(() => { const r = document.querySelector('.mapa-do-bebito'), q = (s) => [...r.querySelectorAll(s)], C = (e) => { const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width }; }, k = C(document.querySelector('.mb-carro')); return {
  lugares: q('.mb-lugar').map((b) => b.dataset.lugar), pode: q('.mb-lugar:not(:disabled)').map((b) => b.dataset.lugar), aqui: document.querySelector('.mb-lugar.aqui')?.dataset.lugar, escolhido: document.querySelector('.mb-lugar.escolhido')?.dataset.lugar ?? null, dirige: r.querySelector('[data-quem][aria-checked=true]').dataset.quem, placa: document.querySelector('.mb-placa').textContent.replace(/E$/, ''), travada: document.querySelector('.mb-placa').disabled,
  perto: q('.mb-lugar').map((b) => [b.dataset.lugar, Math.hypot(C(b).x - k.x, C(b).y - k.y) / C(b).w]).sort((a, b) => a[1] - b[1])[0], vultos: q('.mb-lugar.vulto').map((b) => b.dataset.lugar), canvas: q('.mb-lugar canvas').length, interroga: q('.mb-lugar u').map((u) => u.textContent).join(), marca: q('.marca').length, volta: q('.volta').length, texto: r.textContent, hud: getComputedStyle(document.querySelector('#ui')).visibility }; });
const foto = (n) => p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` }), aperta = (s) => CEL ? p.tap(`.mapa-do-bebito ${s}`) : p.click(`.mapa-do-bebito ${s}`), garagem = (extra = '') => `/?aeroporto&semCarroPorDentro&cena=frente-da-casa${extra}`;

if (faz('fora')) {
  await abrir('/?bebito&semMapa&semCarroPorDentro&semHalloween&cena=frente-da-casa', 'frente-da-casa', { 'escola-aberta': true }); await irAoCarro('frente:sair-de-carro');
  const r = await p.evaluate(() => ({ mapa: !!document.querySelector('.mapa-do-bebito'), botoes: [...document.querySelectorAll('.escolhas.show button')].map((b) => b.textContent), save: Object.entries(localStorage).join() }));
  ok(!r.mapa && r.botoes.join() === 'Parque Villa Lobos,Clube,Escola do Gatito,Agora não' && !/do-mapa|o-mapa/.test(r.save), `com o ?semMapa, a lista de antes: ${r.botoes.join(' / ')}`);
}

if (faz('mapa')) {
  await abrir(garagem(), 'frente-da-casa', { 'escola-aberta': true, 'viagem:capy-convidou': true }); const ditas = await irAoCarro('frente:sair-de-carro'); ok(ditas.length === 2, `a conversa da primeira vez: ${ditas.join(' / ')}`);
  const t0 = Date.now(); await pronto(); let r = await ler(); console.log(`  a folha pronta em ${((Date.now() - t0) / 1000).toFixed(1)} s`); await foto('aberto');
  ok(r.lugares.length === 5 && r.pode.length === 4 && r.aqui === 'casa' && r.perto[0] === 'casa' && r.vultos.join() === 'aeroporto' && r.interroga === '???' && !/aeroporto/i.test(r.texto), `os cinco lugares, o carrinho na casa (a ${r.perto[1].toFixed(2)} de figurinha), e o aeroporto só em vulto`);
  ok(r.travada && r.placa === 'Pra onde vamos?' && r.hud === 'hidden' && !r.marca, 'nada escolhido: a placa pergunta, e o resto da tela do jogo some');
  const onde = () => p.evaluate(() => { const q = window.jogo.playerPosition(); return [q.x, q.z]; }), antes = await onde();
  if (!CEL) {
    const vistos = new Set(); for (const k of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft']) { await p.keyboard.down(k); await p.waitForTimeout(90); await p.keyboard.up(k); vistos.add((await ler()).escolhido); }
    ok(['parque', 'clube', 'escola', 'aeroporto'].every((l) => vistos.has(l)), `as setas chegam em todos: ${[...vistos].join(', ')}`);
    const q = (await ler()).dirige; await p.keyboard.press('KeyT'); ok((await ler()).dirige !== q, 'o T passa o volante'); await p.keyboard.press('KeyT');
    await p.keyboard.press('KeyJ'); await p.keyboard.press('Tab'); ok(await p.evaluate(() => !!document.activeElement.closest('.mapa-do-bebito') && !document.querySelector('.journal.show')), 'o Tab fica no mapa, e o J não abre o diário');
    await p.keyboard.press('Escape'); await p.waitForFunction(() => window.fim && !document.querySelector('.mapa-do-bebito'));
  } else { await aperta('.mb-lugar[data-lugar=clube]'); await aperta('.mb-fechar'); await p.waitForFunction(() => window.fim && !document.querySelector('.mapa-do-bebito')); }
  const depois = await onde(); ok(Math.hypot(depois[0] - antes[0], depois[1] - antes[1]) < 0.02 && await p.evaluate(() => !window.jogo.player.locked && window.jogo.idDaCena === 'frente-da-casa' && getComputedStyle(document.querySelector('#ui')).visibility === 'visible'), 'guardar o mapa: a dupla nem saiu do lugar, está solta, e a tela do jogo voltou');
  const ditas2 = await irAoCarro('frente:sair-de-carro'), t1 = Date.now(); await pronto(); r = await ler(); ok(!ditas2.length && !r.escolhido, `a segunda vez vai direto ao mapa (${((Date.now() - t1) / 1000).toFixed(1)} s)`);
  await aperta('.mb-lugar[data-lugar=parque]'); await p.waitForTimeout(150); await aperta('.mb-lugar[data-lugar=escola]'); await p.waitForTimeout(1000); r = await ler(); ok(r.escolhido === 'escola' && r.placa === 'Vamos pra escola' && !r.travada && r.marca === 1 && r.volta === 1, 'trocar de ideia apaga o risco de antes: um caminho só, um lugar circulado'); await foto('escolhido');
  await aperta('[data-quem=renan]'); await p.waitForTimeout(300); ok((await ler()).dirige === 'renan', 'o Renan pega o volante');
  // o carrinho andando: anotado quadro a quadro
  await p.evaluate(() => { window.passos = []; const c = document.querySelector('.mb-carro'), f = () => { if (!c.isConnected) return; const m = new DOMMatrix(getComputedStyle(c).transform); window.passos.push([performance.now(), m.e, m.f]); requestAnimationFrame(f); }; f(); });
  if (CEL) await aperta('.mb-placa'); else await p.keyboard.press('KeyE'); await p.waitForTimeout(700); await foto('andando');
  const anda = await p.evaluate(async () => { await new Promise((r) => { const t = setInterval(() => { if (!document.querySelector('.mapa-do-bebito')) { clearInterval(t); r(); } }, 40); }); const q = window.passos, F = parseFloat(getComputedStyle(document.documentElement).fontSize); let v = 0, total = 0; for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][1] - q[i - 1][1], q[i][2] - q[i - 1][2]); total += d; v = Math.max(v, d / Math.max(12, q[i][0] - q[i - 1][0])); } return { v, total, n: q.length, F }; });
  ok(anda.total > 120 && anda.v < 1.4, `o carrinho anda ${anda.total.toFixed(0)} px pela estrada, no máximo ${anda.v.toFixed(2)} px por milésimo (sem salto)`);
  // as duas falas da partida, e a estrada
  for (let i = 0; i < 150 && await p.evaluate(() => { document.querySelector('.dialogue.show')?.click(); return window.jogo.idDaCena !== 'viagem-de-carro'; }); i++) await p.waitForTimeout(100);
  await naCena('viagem-de-carro'); await p.waitForFunction(() => window.jogo.scene.getObjectByName('bebito-mobile')?.userData.carro && window.aristoryBebitoMobile.viagem.rota); await p.waitForTimeout(1500);
  const v = await p.evaluate(() => { const j = window.jogo, carro = j.scene.getObjectByName('bebito-mobile').userData.carro, no = (c, a) => { for (let q = c; q; q = q.parent) if (q === a) return true; return false; }; return { cena: j.idDaCena, sentido: window.aristoryBebitoMobile.viagem.rota.sentido, quem: no(j.player.object, carro.assentos.motorista) ? j.playerId() : no(j.parceiro.object, carro.assentos.motorista) ? (j.playerId() === 'ari' ? 'renan' : 'ari') : 'ninguém' }; });
  ok(v.cena === 'viagem-de-carro' && v.sentido === 'casa-escola' && v.quem === 'renan', `e a viagem é a do mapa: ${v.sentido}, com ${v.quem} no volante`);
}

if (faz('dentro')) {
  await abrir(garagem().replace('&semCarroPorDentro', ''), 'frente-da-casa', { 'escola-aberta': true, 'viagem:capy-convidou': true, 'bebito:acharam-o-mapa': true, 'bebito:entrou-no-carro': true });
  await p.evaluate(() => { window.aristoryBebitoMobile.ritmoDoPresente.vezes = 6; }); const botao = async (t) => { await falas('.escolhas.show'); await p.waitForFunction((t) => [...document.querySelectorAll('.escolhas.show button')].some((b) => b.textContent === t), t); await p.evaluate((t) => [...document.querySelectorAll('.escolhas.show button')].find((b) => b.textContent === t).click(), t); };
  await irAoCarro('frente:sair-de-carro'); await botao('Escolher destino'); await pronto(); ok((await ler()).aqui === 'casa', 'de dentro do carro, "Escolher destino" abre o mapa'); await foto('dentro'); await aperta('.mb-fechar');
  await botao('Escolher destino'); await pronto(); ok(true, 'guardar o mapa devolve o menu de dentro do carro'); await aperta('.mb-lugar[data-lugar=clube]'); await p.waitForTimeout(300); await aperta('.mb-lugar[data-lugar=clube]');
  for (let i = 0; i < 200 && await p.evaluate(() => { document.querySelector('.dialogue.show')?.click(); return window.jogo.idDaCena !== 'viagem-de-carro'; }); i++) await p.waitForTimeout(100);
  await naCena('viagem-de-carro'); ok(await p.evaluate(() => window.aristoryBebitoMobile.viagem.rota.sentido) === 'casa-clube', 'e tocar de novo no lugar circulado também parte');
}

if (faz('onde')) {
  const CASOS = [['parque', 'villa-lobos', ['casa', 'clube', 'escola']], ['clube', 'clube', ['casa', 'parque', 'escola']], ['escola', 'escola-patio', ['casa', 'parque', 'clube']], ['aeroporto', 'estacionamento-do-aeroporto', ['casa']]];
  for (const [l, cena, pode] of CASOS) {
    const carro = Object.fromEntries(CASOS.map(([k]) => [k === 'escola' ? 'bebito:carro-na-escola' : `bebito:carro-no-${k}`, k === l])); await abrir(`/?aeroporto&semHalloween&cena=${cena}`, cena, { ...carro, 'escola-aberta': true, 'viagem:capy-convidou': true, 'viagem:foram-ao-aeroporto': true, 'bebito:acharam-o-mapa': true });
    await irAoCarro(process.env.ID ?? '(viajar|sair|voltar|entrar|bebito).*'); await pronto(); const r = await ler(); await foto(`onde-${l}`);
    ok(r.aqui === l && r.perto[0] === l && [...r.pode].sort().join() === [...pode].sort().join(), `${l}: o carrinho do lado dele, e dá para ir a ${r.pode.join(', ')}`);
    await aperta(`.mb-lugar[data-lugar=${pode.at(-1)}]`); await p.waitForTimeout(900); await foto(`onde-${l}-escolhido`); await aperta('.mb-fechar');
  }
}

if (faz('vulto')) {
  const casa = { 'bebito:acharam-o-mapa': true, 'bebito:figurinha-casa': true, 'bebito:figurinha-parque': true, 'bebito:figurinha-clube': true };
  await abrir(garagem(), 'frente-da-casa', { ...casa, 'escola-aberta': false, 'viagem:capy-convidou': false }); await irAoCarro('frente:sair-de-carro'); await pronto(); let r = await ler(); await foto('vultos');
  ok(r.pode.join() === 'parque,clube' && r.vultos.join() === 'escola,aeroporto' && r.interroga === '???,???' && !/aeroporto|escola|gatito|férias|lição/i.test(r.texto + await p.evaluate(() => [...document.querySelectorAll('.mapa-do-bebito [aria-label]')].map((e) => e.getAttribute('aria-label')).join())), `antes do convite e da escola: ${r.vultos.join(' e ')} em vulto, ${r.interroga}, sem toque e sem nome`); await aperta('.mb-fechar');
  await abrir(garagem(), 'frente-da-casa', { 'escola-aberta': true, 'viagem:capy-convidou': true }); await irAoCarro('frente:sair-de-carro'); await pronto(); r = await ler(); ok(r.vultos.join() === 'aeroporto' && r.pode.includes('aeroporto') && r.pode.includes('escola'), 'com o convite, dá para ir ao vulto; e a escola, aberta, ganhou a figurinha');
  await aperta('.mb-lugar[data-lugar=aeroporto]'); await p.waitForTimeout(1000); ok((await ler()).placa === 'Vamos pro aeroporto', 'escolhido o vulto, a placa diz aonde vai'); await foto('vulto-escolhido'); await aperta('.mb-fechar');
  await abrir(garagem(), 'frente-da-casa', { 'viagem:foram-ao-aeroporto': true }); await irAoCarro('frente:sair-de-carro'); await p.waitForSelector('.mapa-do-bebito.aberto'); const antes = await ler(); await pronto(); r = await ler(); await foto('figurinha-nova');
  ok(antes.vultos.join() === 'aeroporto' && !r.vultos.length && !r.interroga && r.canvas === 5 && /Aeroporto/.test(r.texto), 'depois da primeira ida: abre em vulto, e a figurinha é colada por cima'); await aperta('.mb-fechar'); await p.waitForFunction(() => !document.querySelector('.mapa-do-bebito'));
  await irAoCarro('frente:sair-de-carro'); await p.waitForSelector('.mapa-do-bebito.aberto'); r = await ler(); ok(!r.vultos.length && r.canvas === 5, 'e da outra vez já está colada'); await aperta('.mb-fechar');
}

if (faz('atalho')) {
  await p.goto(new URL('/?aeroporto&mapa', BASE).href, { waitUntil: 'domcontentloaded' }); await naCena('frente-da-casa'); await p.waitForTimeout(800);
  const q = await p.evaluate(() => { const j = window.jogo, i = j.current.world.interactables.find((i) => i.id === 'frente:sair-de-carro'), a = j.playerPosition(); return { longe: Math.hypot(a.x - i.x, a.z - i.z), solto: !j.player.locked }; }); ok(q.longe < 5 && q.solto, `o atalho &mapa abre na garagem, a ${q.longe.toFixed(1)} m da porta do carro`);
}

if (faz('medidas')) {
  await abrir(garagem(), 'frente-da-casa', { 'escola-aberta': true, 'viagem:capy-convidou': true, 'viagem:foram-ao-aeroporto': true, 'bebito:acharam-o-mapa': true }); await irAoCarro('frente:sair-de-carro'); await pronto(); await aperta('.mb-lugar[data-lugar=aeroporto]');
  for (const [w, h] of [[360, 600], [375, 553], [390, 760], [430, 932], [667, 331], [844, 390], [820, 1100], [1024, 640], [1280, 760], [1920, 1000]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForFunction(([w, h]) => { const f = document.querySelector('.mb-folha').getBoundingClientRect(); return innerWidth === w && f.width <= w && f.height <= h && (f.width > w - 30 || f.height > h - 30 || f.width > 1300 || f.width > 600); }, [w, h], { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(260);
    const r = await p.evaluate(() => { const R = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, f = R(document.querySelector('.mb-folha')), ruim = [], q = (s) => [...document.querySelectorAll(`.mapa-do-bebito ${s}`)], fora = (a, m) => a[0] < m[0] - 1 || a[1] < m[1] - 1 || a[2] > m[2] + 1 || a[3] > m[3] + 1, cruza = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1, nome = (e) => e.textContent.trim().slice(0, 18) || e.className;
      for (const e of q('.mb-lugar canvas, .mb-lugar b, .mb-lugar em, .mb-placa, .mb-quem, .mb-quem b, .mb-quem > span')) if (fora(R(e), f)) ruim.push(`${nome(e)} sai da folha`); if (fora(f, [0, 0, innerWidth, innerHeight])) ruim.push('a folha sai da tela');
      for (const e of q('.mb-lugar b, .mb-lugar em, .mb-quem b, .mb-quem > span, .mb-placa span')) if (parseFloat(getComputedStyle(e).fontSize) < 13) ruim.push(`${nome(e)}: letra ${getComputedStyle(e).fontSize}`);
      for (const e of q('button')) { const a = R(e); if (a[2] - a[0] < 44 || a[3] - a[1] < 44) ruim.push(`${nome(e)}: alvo ${Math.round(a[2] - a[0])}×${Math.round(a[3] - a[1])}`); if (fora(a, [0, 0, innerWidth, innerHeight])) ruim.push(`${nome(e)} sai da tela`); }
      const n = q('.mb-lugar b, .mb-lugar em'), x = R(document.querySelector('.mb-fechar')); for (let i = 0; i < n.length; i++) { if (cruza(R(n[i]), x)) ruim.push(`${nome(n[i])} debaixo do X`); for (let j = i + 1; j < n.length; j++) if (cruza(R(n[i]), R(n[j]))) ruim.push(`${nome(n[i])} em cima de ${nome(n[j])}`); }
      const s = q('.mb-lugar canvas').map(R), F = f[2] - f[0]; void F; for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { const a = s[i], c = s[j], l = Math.min(a[2], c[2]) - Math.max(a[0], c[0]), v = Math.min(a[3], c[3]) - Math.max(a[1], c[1]); if (l > 0 && v > 0 && l * v > 0.06 * (a[2] - a[0]) * (a[3] - a[1])) ruim.push(`figurinhas ${i} e ${j} se cobrem`); }
      return { ruim, folha: `${Math.round(f[2] - f[0])}×${Math.round(f[3] - f[1])}`, jeito: document.querySelector('.mapa-do-bebito').dataset.jeito, figura: Math.round(s[0][2] - s[0][0]) }; });
    ok(!r.ruim.length, `${w}×${h} (${r.jeito}): folha ${r.folha}, figurinha de ${r.figura} px${r.ruim.length ? ` — ${r.ruim.join('; ')}` : ''}`); if (process.env.TODAS) await foto(`tela-${w}x${h}`);
  }
}
ok(!erros.length, `nenhum erro na página${erros.length ? `: ${[...new Set(erros)].slice(0, 4).join(' | ')}` : ''}`); await b.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
