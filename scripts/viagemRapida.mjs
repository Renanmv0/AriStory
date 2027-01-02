/**
 * A VIAGEM RÁPIDA (`eventos/viagemRapida.ts`, `scenes/viagemRapida.ts`), no preview e nos saves de teste:
 *
 *   FORA      antes de a dupla ser recebida na Villa Koi o mapa não tem a segunda placa nem o postal
 *   MAPA      com ela: as duas falas da primeira vez, as duas placas, o postal (só com a rápida), o aviãozinho no tracejado, o R,
 *             e a viagem de sempre continuando igual pela placa verde
 *   CORTES    os três cortes nos dois sentidos, parados em três momentos cada um (as fotos), os dois dentro do veículo e na tela,
 *             a duração e o peso
 *   CARAMELO  nos chalés: a pergunta com a viagem rápida, o mapa aberto de lá (o aviãozinho no postal), e a volta até o clube
 *   LUGARES   uma foto do corte do Bebito a caminho de cada lugar
 *   CHEGADAS  de cada lugar a cada lugar: por onde passa, onde a dupla desce, onde o carro fica, a dupla solta, e recarregar no meio
 *   TELAS     a legenda com as duas placas em dez tamanhos de tela: nada fora da folha, letra de 13 para cima, dedo de 44
 *
 * Uso: node scripts/viagemRapida.mjs /tmp/vr   (SO=fora|mapa|cortes|caramelo|lugares|chegadas|telas; CEL=1 no celular em pé; TRECHO=taxi)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', OUT = process.argv[2] ?? '/tmp/vr', CEL = process.env.CEL === '1';
if (new URL(BASE).hostname.endsWith('github.io')) throw Error('Use o preview isolado: o save do site oficial não é de teste.');
const SO = process.env.SO?.split(','), faz = (s) => !SO || SO.includes(s), falhas = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); };
await mkdir(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const p = await (await b.newContext(CEL ? { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 760 } })).newPage(), erros = [];
p.setDefaultTimeout(60000); p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) erros.push(m.text()); }); 
if (process.env.LETRAS) await (await import(process.env.LETRAS)).letras(p); else await p.route(/fonts\.g/, (r) => r.abort());
const naCena = (c) => p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, c), foto = (n) => p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` });
/** sem desenhar: aqui o que se confere é a conta, e desenhar no Chromium sem placa custa caro */
const semDesenhar = () => p.evaluate(() => { const r = window.jogo.renderer; window.desenhar ??= r.render; r.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; });
const abrir = async (q, cena, flags = {}) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await naCena(cena); await semDesenhar();
  if (!Object.keys(flags).length) return; await p.evaluate((fs) => { for (const [f, v] of Object.entries(fs)) window.jogo.setFlag(f, v); }, flags); await p.waitForTimeout(400); await p.reload({ waitUntil: 'domcontentloaded' }); await naCena(cena); await semDesenhar();
};
const falas = async (ate) => { const ditas = []; for (let i = 0; i < 300; i++) { const r = await p.evaluate((ate) => { if (document.querySelector(ate)) return 'fim'; const d = document.querySelector('.dialogue.show'); if (!d) return null; if (window.jogo.ui.typing != null) { d.click(); return null; } const t = d.querySelector('.text').textContent; d.click(); return t; }, ate); if (r === 'fim') break; if (r) ditas.push(r); await p.waitForTimeout(60); } return ditas; };
const noMapa = async (qual = 'frente:sair-de-carro') => { await p.evaluate((q) => { window.fim = null; void Promise.resolve(window.jogo.current.world.interactables.find((i) => i.id === q).trigger(window.jogo)).then((v) => { window.fim = [v]; }); }, qual); const d = await falas('.mapa-do-bebito'); await p.waitForSelector('.mapa-do-bebito.pronto'); return d; };
const ler = () => p.evaluate(() => { const q = (s) => document.querySelector(`.mapa-do-bebito ${s}`), t = (s) => { const e = q(s); return e?.offsetWidth ? e.textContent.trim() : null; }; return { lugares: [...document.querySelectorAll('.mb-lugar')].map((e) => e.dataset.lugar), pode: [...document.querySelectorAll('.mb-lugar:not(:disabled)')].map((e) => e.dataset.lugar), placa: t('.mb-placa span'), rapida: t('.mb-rapida span'), travada: q('.mb-rapida')?.disabled }; });
const aperta = (s) => CEL ? p.tap(`.mapa-do-bebito ${s}`) : p.click(`.mapa-do-bebito ${s}`);
const GARAGEM = '/?aeroporto&rapida&semCarroPorDentro';

if (faz('fora')) {
  await abrir('/?aeroporto&semCarroPorDentro&cena=frente-da-casa', 'frente-da-casa', { 'chales:recebidos': false, 'bebito:acharam-o-mapa': true }); const d = await noMapa(), r = await ler();
  ok(!d.length && !r.rapida && !r.lugares.includes('koi') && r.placa, `antes da Villa Koi: ${r.lugares.length} lugares, sem a viagem rápida e sem o postal`); await aperta('.mb-fechar');
}
if (faz('mapa')) {
  await abrir(GARAGEM, 'frente-da-casa', { 'bebito:acharam-o-mapa': true, 'viagem:sabem-da-rapida': false }); const d = await noMapa(); let r = await ler(); ok(d.length === 2, `na primeira vez: ${d.join(' / ')}`);
  ok(r.lugares.length === 6 && r.pode.join() === 'parque,clube,escola,aeroporto,koi' && r.rapida === 'Viagem rápida' && r.travada, `o mapa com o postal: dá para ir a ${r.pode.join(', ')}; a rápida espera a escolha`); await foto('mapa');
  await aperta('.mb-lugar[data-lugar=clube]'); await p.waitForTimeout(900); r = await ler(); ok(r.placa === 'Vamos pro clube' && r.rapida && !r.travada, `no clube, as duas placas: "${r.placa}" e "${r.rapida}"`); await foto('mapa-clube');
  await aperta('.mb-lugar[data-lugar=koi]'); await p.waitForTimeout(900); r = await ler(); ok(!r.placa && r.rapida && !r.travada, 'na Villa Koi, só a rápida'); await foto('mapa-koi');
  await p.evaluate(() => { window.voou = 0; const c = document.querySelector('.mb-carro'), f = () => { if (c.classList.contains('voando')) window.voou++; if (c.isConnected) requestAnimationFrame(f); }; f(); }); if (CEL) await aperta('.mb-rapida'); else await p.keyboard.press('KeyR'); await p.waitForFunction(() => window.fim); await naCena('viagem-rapida');
  const v = await p.evaluate(() => ({ voou: window.voou, trechos: window.aristoryViagemRapida.trechos.join() })); ok(v.voou > 0 && v.trechos === 'bebito,aviao,taxi', `o carrinho vira avião no tracejado, e a cena passa por ${v.trechos}`); await naCena('chales');
  // a de sempre
  await abrir(GARAGEM, 'frente-da-casa'); const d2 = await noMapa(); ok(!d2.length, 'da outra vez vai direto ao mapa'); await aperta('.mb-lugar[data-lugar=parque]'); await aperta('.mb-placa'); const d3 = []; for (let i = 0; i < 200 && await p.evaluate(() => window.jogo.idDaCena !== 'viagem-de-carro'); i++) { d3.push(...await p.evaluate(() => { const e = document.querySelector('.dialogue.show'); e?.click(); return []; })); await p.waitForTimeout(80); } await naCena('viagem-de-carro'); ok(true, 'e a placa verde continua levando à estrada de sempre');
}
if (faz('cortes')) {
  for (const [nome, de, para] of [['ida', 'casa', 'koi'], ['volta', 'koi', 'parque']]) {
    if (process.env.SENTIDO && process.env.SENTIDO !== nome) continue;
    await p.goto(new URL('/?aeroporto&rapida&semCarroPorDentro', BASE).href, { waitUntil: 'domcontentloaded' }); await naCena('frente-da-casa'); await semDesenhar();
    const trechos = nome === 'ida' ? ['bebito', 'aviao', 'taxi'] : ['taxi', 'aviao', 'bebito'], KS = (process.env.KS ?? '0.15,0.5,0.9').split(',').map(Number);
    await p.evaluate(([de, para, t, k]) => { const D = window.aristoryViagemRapida; D.parar = { trecho: t, k }; D.partir(window.jogo, { de, para, motorista: 'renan' }); }, [de, para, trechos[0], KS[0]]); await naCena('viagem-rapida');
    await p.evaluate(() => { window.jogo.renderer.render = window.desenhar; });
    for (const t of trechos) for (const k of KS) {
      await p.evaluate(([t, k]) => { window.aristoryViagemRapida.parar = { trecho: t, k }; if (window.aristoryViagemRapida.agora !== t) return; }, [t, k]); await p.waitForFunction(([t, k]) => { const D = window.aristoryViagemRapida; return D.agora === t && D.k >= k && !document.querySelector('.veil.pisca'); }, [t, k]); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const j = window.jogo, cam = j.cameraDeCena(), i = j.renderer.info.render, ve = (o) => { const v = o.getWorldPosition(o.position.clone()); v.y += 1.0; v.project(cam); return [v.x, v.y]; }; return { k: window.aristoryViagemRapida.k, desenhos: i.calls, mil: Math.round(i.triangles / 1000), a: ve(j.player.object), b: ve(j.parceiro.object), vis: j.player.object.visible }; });
      const dentro = (q) => Math.abs(q[0]) < 0.95 && Math.abs(q[1]) < 0.95; if (t !== 'aviao') ok(dentro(r.a) && dentro(r.b), `${nome}, ${t} em ${r.k.toFixed(2)}: os dois na tela; ${r.desenhos} desenhos, ${r.mil} mil triângulos`); else ok(true, `${nome}, ${t} em ${r.k.toFixed(2)}: ${r.desenhos} desenhos, ${r.mil} mil triângulos`); if (process.env.TRECHO === undefined || process.env.TRECHO === t) await foto(`${nome}-${t}-${String(k).replace('.', '')}`);
    }
    await semDesenhar(); await p.evaluate(() => { window.aristoryViagemRapida.parar = null; }); await naCena(nome === 'ida' ? 'chales' : 'villa-lobos'); const seg = await p.evaluate(() => window.aristoryViagemRapida.seg); ok(seg < 7, `a ${nome} inteira dura ${seg.toFixed(1)} s`);
  }
}
if (faz('caramelo')) {
  await abrir('/?aeroporto&chales&semChegada', 'chales', { 'escola-aberta': true, 'viagem:sabem-da-rapida': true, 'bebito:acharam-o-mapa': true }); await p.evaluate(() => { void window.jogo.current.world.interactables.find((i) => i.id === 'chales:taxi').trigger(window.jogo); });
  await falas('.escolhas.show'); await p.waitForFunction(() => window.jogo.ui.typing == null); const op = await p.evaluate(() => [...document.querySelectorAll('.escolhas.show button')].map((b) => b.textContent)); ok(op.join() === 'Voltar,Viagem rápida,Ficar mais um pouco', `o Caramelo oferece: ${op.join(' / ')}`);
  await p.evaluate(() => [...document.querySelectorAll('.escolhas.show button')][1].click()); const d = await falas('.mapa-do-bebito'); await p.waitForSelector('.mapa-do-bebito.pronto'); let r = await ler(); const aqui = await p.evaluate(() => [document.querySelector('.mb-lugar.aqui').dataset.lugar, document.querySelector('.mb-carro').classList.contains('voando')].join()); await foto('mapa-do-koi');
  ok(aqui === 'koi,true' && !r.placa && r.rapida && r.pode.join() === 'casa,parque,clube,escola,aeroporto', `"${d.join(' / ')}"; o mapa aberto da Villa Koi, só com a rápida, para ${r.pode.join(', ')}`);
  await aperta('.mb-fechar'); await p.waitForFunction(() => !document.querySelector('.mapa-do-bebito') && !window.jogo.player.locked); ok(true, 'guardar o mapa devolve a dupla');
  await p.evaluate(() => { void window.jogo.current.world.interactables.find((i) => i.id === 'chales:taxi').trigger(window.jogo); }); await falas('.escolhas.show'); await p.waitForFunction(() => window.jogo.ui.typing == null); await p.evaluate(() => [...document.querySelectorAll('.escolhas.show button')][1].click()); await falas('.mapa-do-bebito'); await p.waitForSelector('.mapa-do-bebito.pronto'); await aperta('.mb-lugar[data-lugar=clube]'); await p.waitForTimeout(900); await foto('mapa-do-koi-clube'); await aperta('.mb-rapida'); await naCena('viagem-rapida'); ok(await p.evaluate(() => window.aristoryViagemRapida.trechos.join()) === 'taxi,aviao,bebito', 'táxi, avião e Bebito'); await naCena('clube');
}
if (faz('lugares')) {
  for (const [de, para] of [['parque', 'casa'], ['casa', 'clube'], ['casa', 'escola'], ['casa', 'parque'], ['casa', 'aeroporto']]) {
    await p.goto(new URL(GARAGEM, BASE).href, { waitUntil: 'domcontentloaded' }); await naCena('frente-da-casa'); await semDesenhar(); const t0 = Date.now(); await p.evaluate(([de, para]) => { const D = window.aristoryViagemRapida; D.parar = { trecho: 'bebito', k: 0.4 }; D.partir(window.jogo, { de, para, motorista: 'ari' }); }, [de, para]); await naCena('viagem-rapida'); const ms = Date.now() - t0;
    await p.evaluate(() => { window.jogo.renderer.render = window.desenhar; }); await p.waitForFunction(() => window.aristoryViagemRapida.k >= 0.4 && !document.querySelector('.veil.pisca')); await p.waitForTimeout(700); await foto(`lugar-${para}`); ok(true, `${de} → ${para}: a cena pronta em ${(ms / 1000).toFixed(1)} s`);
  }
}
if (faz('chegadas')) {
  const CENA = { casa: 'frente-da-casa', parque: 'villa-lobos', clube: 'clube', escola: 'escola-patio', aeroporto: 'estacionamento-do-aeroporto', koi: 'chales' }, ORDEM = ['casa', 'koi', 'parque', 'koi', 'clube', 'escola', 'koi', 'aeroporto', 'koi', 'casa', 'parque', 'aeroporto', 'clube', 'casa'];
  await abrir(GARAGEM, 'frente-da-casa'); await p.evaluate(() => { const j = window.jogo; j.goTo && (window.bip = 1); });
  for (let i = 1; i < ORDEM.length; i++) {
    const [de, para] = [ORDEM[i - 1], ORDEM[i]]; await p.evaluate(([de, para, q]) => window.aristoryViagemRapida.partir(window.jogo, { de, para, motorista: q }), [de, para, i % 2 ? 'ari' : 'renan']); await naCena('viagem-rapida');
    if (i === 3) { await p.goto(new URL('/?aeroporto&cena=viagem-rapida', BASE).href, { waitUntil: 'domcontentloaded' }); await naCena(CENA[para]); await semDesenhar(); ok(true, `recarregar no meio (${de} → ${para}): a página abre já no destino`); }
    else await naCena(CENA[para]); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const j = window.jogo, f = (k) => j.flag(k), q = j.playerPosition(), c = j.companionPosition(), w = j.current.world; return { trechos: window.aristoryViagemRapida.trechos.join(' → '), carro: ['aeroporto', 'clube', 'parque'].find((l) => f(`bebito:carro-no-${l}`)) ?? (f('bebito:carro-na-escola') ? 'escola' : 'casa'), la: f('viagem:la'), solto: !j.player.locked && !j.player.riding && !j.cameraDeCena(), perto: Math.hypot(q.x - c.x, q.z - c.z), visivel: j.player.object.visible && j.parceiro.object.visible, tem: w.interactables.some((i) => /(viajar|sair-de|voltar|bebito|taxi)/.test(i.id ?? '') && i.enabled), veu: !!document.querySelector('.veil.on, .veil.pisca') }; });
    ok(r.carro === (para === 'koi' ? 'aeroporto' : para) && r.la === (para === 'koi') && r.solto && r.perto < 4 && r.visivel && r.tem && !r.veu, `${de} → ${para} (${i === 3 ? 'recarregado' : r.trechos}): o carro em ${r.carro}, a dupla solta`);
  }
}
if (faz('telas')) {
  await abrir(GARAGEM, 'frente-da-casa', { 'bebito:acharam-o-mapa': true, 'viagem:sabem-da-rapida': true }); await noMapa();
  for (const [w, h] of [[360, 600], [375, 553], [390, 760], [430, 932], [667, 331], [844, 390], [820, 1100], [1024, 640], [1280, 760], [1920, 1000]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(700);
    for (const l of ['parque', 'koi']) {
      if (l === 'parque' || (await ler()).placa) await p.evaluate((l) => document.querySelector(`.mb-lugar[data-lugar=${l}]`).getAttribute('aria-pressed') === 'true' || document.querySelector(`.mb-lugar[data-lugar=${l}]`).click(), l); await p.waitForTimeout(150);
      const ruim = await p.evaluate(() => { const R = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, f = R(document.querySelector('.mb-folha')), ruim = [], q = (s) => [...document.querySelectorAll(`.mapa-do-bebito ${s}`)].filter((e) => e.offsetWidth), nome = (e) => `${e.className || e.tagName} "${e.textContent.trim().slice(0, 18)}"`, cruza = (a, c) => Math.min(a[2], c[2]) - Math.max(a[0], c[0]) > 1 && Math.min(a[3], c[3]) - Math.max(a[1], c[1]) > 1;
        for (const e of q('.mb-placa, .mb-rapida, .mb-quem, .mb-quem b, .mb-lugar canvas, .mb-lugar em')) { const a = R(e); if (a[0] < f[0] - 1 || a[1] < f[1] - 1 || a[2] > f[2] + 1 || a[3] > f[3] + 1) ruim.push(`${nome(e)} sai da folha`); } for (const e of q('.mb-placa span, .mb-rapida span, .mb-lugar em')) if (parseFloat(getComputedStyle(e).fontSize) < 13) ruim.push(`${nome(e)} letra miúda`);
        for (const e of q('.mb-placa, .mb-rapida')) { const a = R(e); if (a[2] - a[0] < 44 || a[3] - a[1] < 44) ruim.push(`${nome(e)} pequena`); if (e.scrollWidth > e.clientWidth + 1) ruim.push(`${nome(e)} vaza`); } const c = [...q('.mb-placa'), ...q('.mb-rapida'), ...q('.mb-quem')]; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (cruza(R(c[i]), R(c[j]))) ruim.push(`${nome(c[i])} em cima de ${nome(c[j])}`);
        const s = q('.mb-lugar canvas').map(R); for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { const [a, d] = [s[i], s[j]], l = Math.min(a[2], d[2]) - Math.max(a[0], d[0]), v = Math.min(a[3], d[3]) - Math.max(a[1], d[1]); if (l > 0 && v > 0 && l * v > 0.07 * (a[2] - a[0]) * (a[3] - a[1])) ruim.push(`figurinhas ${i} e ${j} se cobrem`); }
        const n = q('.mb-lugar b').filter((e) => getComputedStyle(e).visibility === 'visible').concat(q('.mb-lugar em')); for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) if (cruza(R(n[i]), R(n[j]))) ruim.push(`${nome(n[i])} em cima de ${nome(n[j])}`); return ruim; });
      ok(!ruim.length, `${w}×${h}, ${l}${ruim.length ? `: ${[...new Set(ruim)].join('; ')}` : ''}`); if (process.env.TODAS) await foto(`tela-${w}x${h}-${l}`);
    }
  }
}
ok(!erros.length, `nenhum erro na página${erros.length ? `: ${[...new Set(erros)].slice(0, 4).join(' | ')}` : ''}`); await b.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
