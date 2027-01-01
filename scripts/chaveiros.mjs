/**
 * OS CHAVEIROS DA CINTURA (`docs/CHALES.md`), só no `?aeroporto`.
 *
 * - FORA: sem o `?aeroporto` não há mini slot, nem chaveiro no corpo, mesmo com um save que tem; e o save de verdade não
 *   muda com o que se faz no teste;
 * - SAVE: ganhar (novo e repetido), pendurar só o que se tem, cada um o seu, recarregar, e um save torto consertado;
 * - PAINEL: o mini slot da mochila abre a coleção; o que falta é sombra; um toque pendura e outro tira, no corpo de
 *   verdade e no boneco; o T troca de pessoa; o Escape fecha só ela; nada passa da largura da tela;
 * - CORPO: os 127 montados (triângulos, desenhos); andando, parando, sentado, de vestido, de banho: quanto a figura entra
 *   na perna (medido vértice por vértice), quanto ela balança e que ela sossega;
 * - FOTOS: na câmera do jogo e de perto;
 * - MURAL: o painel da chegada do condomínio: os que há pendurados, os que faltam em sombra com "???", a conta, o nome
 *   no mouse, ganhar um e ele aparecer, a tomada de perto (nenhum fora do quadro nem atrás das cabeças; no celular o
 *   passeio passa por todos), escolher um dali, a memória e tudo devolvido.
 *
 * O relógio é do teste: a página só desenha na foto.
 * Uso: node scripts/chaveiros.mjs /tmp/chv   (SO=fora|save|painel|corpo|fotos|mural|esquisitos; CEL=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/chv', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(',');
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
const DE_TESTE = 'aristory.save.v1.aeroporto', DE_VERDADE = 'aristory.save.v1';

const abrir = async (q = '/?aeroporto&chales&semChegada', cena = 'chales') => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await p.waitForTimeout(600);
  await p.addStyleTag({ content: '*{transition:none!important;animation-duration:0s!important}' });
  await p.evaluate(() => {
    const j = window.jogo; j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 1 / 30;
    j.renderer.render = (a, c) => { if (agora) desenha(a, c); else { a.updateMatrixWorld(); if (!c.parent) c.updateMatrixWorld(); } }; j.clock.getDelta = () => passo;
    window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); f?.(); if (i % 10 === 0) await 0; } };
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 1 / 30; agora = false; };
    window.rigDe = (q) => [j.player.rig, j.parceiro.rig].find((r) => r.spec.id === q);
    // quanto a figura entra nas pernas: cada vértice (um em cinco) no quadro de cada perna, uma cápsula
    window.entra = (q) => {
      const r = window.rigDe(q), ch = r.chaveiroNaCintura, m = r.medidas, V = j.player.position.constructor, v = new V(), w = new V(); let pior = 0; r.group.updateMatrixWorld(true);
      const raio = m.h * 0.042 * m.w, malhas = []; ch.grupo.getObjectByName('pingente').traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.name !== 'halo') malhas.push(o); });
      for (const perna of m.pernas) { const inv = perna.matrixWorld.clone().invert(); for (const malha of malhas) { const pos = malha.geometry.attributes.position; for (let i = 0; i < pos.count; i += 5) { v.fromBufferAttribute(pos, i).applyMatrix4(malha.matrixWorld); w.copy(v).applyMatrix4(inv); if (w.y < 0 && w.y > -m.legH * 0.8) pior = Math.max(pior, raio - Math.hypot(w.x, w.z)); } } }
      return pior;
    };
  });
};
const foto = async (n) => { await p.evaluate(() => { document.querySelectorAll('.cartao').forEach((e) => e.remove()); window.retratar(); }); await p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` }); };

if (faz('fora')) {
  await p.goto(new URL('/?semNatal&semViagem&cena=quarto', BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current);
  // um save de verdade que (um dia) já tenha chaveiros não mostra nada enquanto a viagem está desligada
  await p.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k) ?? window.jogo.save.emTexto()); s.chaveiros = { tem: { pelusa: 1 }, usa: { ari: 'pelusa', renan: 'pelusa' } }; window.jogo.save.substituirPor(JSON.stringify(s), false); }, DE_VERDADE);
  await abrir('/?semNatal&semViagem&cena=quarto', 'quarto'); await p.evaluate(() => window.andar(5));
  const r = await p.evaluate(() => { window.jogo.ui.toggleMochila(); return { corpo: ['ari', 'renan'].map((q) => window.rigDe(q).chaveiroNaCintura), slot: document.querySelector('.linha-do-chaveiro').hidden, vagas: document.querySelectorAll('.mochila .vestiveis .slot').length }; });
  ok(r.corpo.every((c) => c === null) && r.slot && r.vagas === 6, `sem o ?aeroporto: nenhum chaveiro no corpo, sem mini slot, as ${r.vagas} vagas de sempre`);
  await p.evaluate((k) => { localStorage.clear(); }, DE_VERDADE); await abrir('/?semNatal&semViagem&cena=quarto', 'quarto');
  const limpo = await p.evaluate(() => { window.jogo.save.setFlag('teste'); return window.jogo.save.emTexto(); }); ok(!limpo.includes('chaveiros'), 'o save do jogo oficial continua no formato de antes');
  await abrir(); const antes = await p.evaluate((k) => localStorage.getItem(k), DE_VERDADE);
  const depois = await p.evaluate((k) => { window.jogo.ganharChaveiro('walter'); window.jogo.save.pendurarChaveiro('ari', 'walter'); return localStorage.getItem(k); }, DE_VERDADE); ok(antes === depois, 'o que se ganha no teste não toca no save de verdade');
}

if (faz('save')) {
  await p.goto(new URL('/?aeroporto&chales&semChegada', BASE).href); await p.evaluate((k) => localStorage.removeItem(k), DE_TESTE); await abrir();
  const r = await p.evaluate(() => { const j = window.jogo, s = j.save; return { nada: s.pendurarChaveiro('ari', 'pelusa'), novo: j.ganharChaveiro('pelusa'), rep: j.ganharChaveiro('pelusa'), falso: j.ganharChaveiro('ouro-de-tolo'), pendura: s.pendurarChaveiro('ari', 'pelusa'), outro: j.ganharChaveiro('cookie-raro') && s.pendurarChaveiro('renan', 'cookie-raro'), semTer: s.pendurarChaveiro('ari', 'capy') }; });
  ok(!r.nada && r.novo === 1 && r.rep === 2 && r.falso === 0 && r.pendura && r.outro && !r.semTer, 'ganhar conta os repetidos; só se pendura o que se tem');
  await abrir(); await p.evaluate(() => window.andar(3));
  const c = await p.evaluate(() => ['ari', 'renan'].map((q) => window.rigDe(q).chaveiroNaCintura?.id)); ok(c[0] === 'pelusa' && c[1] === 'cookie-raro', `recarregar guarda o de cada um (${c.join(', ')})`);
  await p.evaluate(() => { window.jogo.swapCharacters(); return window.andar(3); }); const t = await p.evaluate(() => ['ari', 'renan'].map((q) => window.rigDe(q).chaveiroNaCintura?.id)); ok(t[0] === 'pelusa' && t[1] === 'cookie-raro', 'o T não troca os chaveiros de dono');
  await p.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); s.chaveiros = { tem: { pelusa: 'dois', walter: 2.7, inventado: 3 }, usa: { ari: 'pelusa', renan: 'walter' } }; window.jogo.save.substituirPor(JSON.stringify(s), false); }, DE_TESTE); await abrir();
  const v = await p.evaluate(() => ({ tem: { ...window.jogo.save.chaveiros }, a: window.jogo.save.chaveiroDe('ari'), r: window.jogo.save.chaveiroDe('renan') })); ok(JSON.stringify(v.tem) === '{"walter":2}' && v.a === null && v.r === 'walter', 'um save torto é consertado na leitura');
}

if (faz('painel')) {
  await p.goto(new URL('/?aeroporto&chales&semChegada', BASE).href); await p.evaluate((k) => localStorage.removeItem(k), DE_TESTE); await abrir();
  await p.evaluate(async () => { const j = window.jogo; j.ui.toggleMochila(); await window.andar(2); }); await foto('mochila-vazia');
  ok((await p.textContent('.linha-do-chaveiro')).includes('ainda não têm'), 'sem nenhum, o mini slot diz isso'); await p.click('.linha-do-chaveiro'); ok(await p.evaluate(() => window.jogo.ui.chaveiros.aberto), 'e mesmo assim abre a coleção');
  await p.evaluate(() => { for (const id of ['pelusa', 'pelusa', 'walter-raro', 'josefina-dourado', 'cogumelo-raro', 'bebito', 'meio-coracao-raro']) window.jogo.ganharChaveiro(id); window.jogo.ui.chaveiros.fechar(); }); await p.click('.linha-do-chaveiro');
  const c = await p.evaluate(() => { const b = [...document.querySelectorAll('.painel-de-chaveiros .nossos .ch')]; return { n: b.length, falta: b.filter((x) => x.classList.contains('falta')).length, conta: document.querySelector('.painel-de-chaveiros .conta').textContent, vezes: document.querySelector('.ch[data-id=pelusa] .vezes').textContent, segredo: document.querySelector('.ch[data-id=chave-do-chale] b').textContent }; });
  ok(c.n === 127 && c.falta === 121 && c.conta === '6 de 127' && c.vezes === '×2' && c.segredo === '???', `127 cartões, ${c.falta} em sombra, "${c.conta}", o repetido ${c.vezes}, e o secreto sem nome`);
  await p.click('.ch[data-id=walter]'); ok(await p.evaluate(() => window.jogo.save.chaveiroDe('ari') === null), 'tocar num que falta não faz nada');
  await p.click('.ch[data-id=josefina-dourado]'); await p.evaluate(() => window.andar(3));
  ok(await p.evaluate(() => window.rigDe('ari').chaveiroNaCintura?.id === 'josefina-dourado' && window.jogo.previaDaCintura.corpo.chaveiroNaCintura.id === 'josefina-dourado'), 'um toque pendura, no corpo e no boneco');
  await p.waitForFunction(() => [...document.querySelectorAll('.painel-de-chaveiros .nossos .ch img')].every((i) => i.src)); await p.evaluate(() => window.andar(30)); await foto('painel');
  const l = await p.evaluate(() => { const s = document.querySelector('.painel-de-chaveiros .sheet').getBoundingClientRect(), w = innerWidth, h = innerHeight; const fora = [...document.querySelectorAll('.painel-de-chaveiros .sheet *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < s.left - 1 || r.right > s.right + 1); }).length; const cv = document.querySelector('.moldura-ch').getBoundingClientRect(); return { fora, cabe: s.top >= -1 && s.bottom <= h + 1 && s.right <= w + 1, alto: Math.round(cv.height), larg: Math.round(cv.width), corta: [...document.querySelectorAll('.painel-de-chaveiros .ch b')].filter((e) => e.scrollWidth > e.clientWidth + 1).length }; });
  ok(l.fora === 0 && l.cabe && l.corta === 0 && l.alto > 150, `nada passa da folha, e o boneco tem ${l.larg}×${l.alto}`);
  await p.click('.painel-de-chaveiros [data-acao=trocar]'); await p.evaluate(() => window.andar(3)); ok(await p.evaluate(() => window.jogo.playerName() === 'Renan' && document.querySelector('.ch[data-id=josefina-dourado] small').textContent.startsWith('com ')), 'o nome do outro troca de pessoa, e o que o Ari usa aparece "com Ari"');
  await p.click('.ch[data-id=meio-coracao-raro]'); await p.evaluate(() => window.andar(20)); await foto('painel-renan');
  await p.click('.ch[data-id=meio-coracao-raro]'); await p.evaluate(() => window.andar(2)); ok(await p.evaluate(() => window.rigDe('renan').chaveiroNaCintura === null), 'outro toque tira');
  await p.click('.ch[data-id=bebito]'); await p.keyboard.press('Escape'); await p.evaluate(() => window.andar(2)); const e = await p.evaluate(() => ({ painel: window.jogo.ui.chaveiros.aberto, mochila: window.jogo.ui.mochilaOpen, nome: document.querySelector('.linha-do-chaveiro b').textContent })); ok(!e.painel && e.mochila && e.nome === 'Bebito Mobile', `o Escape fecha só a coleção, e o mini slot mostra "${e.nome}"`); await foto('mochila');
  await p.evaluate(() => { const j = window.jogo; j.ui.closeMochila(); j.abrirGuardaRoupa(); return window.andar(20); }); ok(await p.evaluate(() => window.jogo.previa.corpo.chaveiroNaCintura?.id === 'bebito'), 'o boneco do guarda-roupa leva o chaveiro também');
  // o gancho no pé do espelho: a coleção por cima do armário
  const gancho = () => p.evaluate(() => { const g = document.querySelector('.armario .gancho'), r = g.getBoundingClientRect(), m = g.parentElement.getBoundingClientRect(), de = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { nome: g.getAttribute('aria-label'), foto: g.querySelector('img')?.src.length ?? 0, alvo: g.contains(de), dentro: r.left >= m.left && r.bottom <= m.bottom + 1, lado: Math.min(r.width, r.height) }; });
  const h = await gancho(); ok(h.nome.includes('Bebito Mobile') && h.foto > 500 && h.alvo && h.dentro && h.lado >= 44, `o gancho no pé do espelho mostra o da cintura (${h.nome}; ${h.lado} px)`); await p.waitForTimeout(900); await foto('gancho');
  await p.click('.armario .gancho'); await p.evaluate(() => window.andar(2)); ok(await p.evaluate(() => { const j = window.jogo, s = document.querySelector('.painel-de-chaveiros .sheet').getBoundingClientRect(); return j.ui.chaveiros.aberto && j.ui.armarioOpen && !!document.elementFromPoint(s.x + s.width / 2, s.y + s.height / 2).closest('.painel-de-chaveiros'); }), 'um toque nele abre a coleção por cima do armário');
  await p.click('.ch[data-id=walter-raro]'); await p.keyboard.press('Escape'); await p.evaluate(() => window.andar(2)); const h2 = await gancho(); ok(h2.nome.includes('Walter') && await p.evaluate(() => window.jogo.ui.armarioOpen && !window.jogo.ui.chaveiros.aberto && window.jogo.previa.corpo.chaveiroNaCintura?.id === 'walter-raro'), `trocado ali, o Esc volta ao armário com o novo no espelho e no gancho (${h2.nome})`);
  await p.click('.armario .quem button:not(.ativo)'); await p.evaluate(() => window.andar(3)); ok((await gancho()).nome.includes('Josefina'), 'e o gancho troca junto com o nome no alto');
}

if (faz('corpo') || faz('fotos')) {
  await p.goto(new URL('/?aeroporto&chales&chaveiros&semChegada', BASE).href); await p.evaluate((k) => localStorage.removeItem(k), DE_TESTE); await abrir('/?aeroporto&chales&chaveiros&semChegada');
  await p.evaluate(() => { const j = window.jogo; j.save.pendurarChaveiro('ari', 'pelusa'); j.save.pendurarChaveiro('renan', 'jean-luc-raro'); j.releasePlayer(-8.6, -0.4, 0.78); j.releaseCompanion(-9.8, 0.4, 0.78); return window.andar(60); });
}
/** a câmera de cena, de frente para quem joga, na altura da cintura */
const dePerto = (dist = 2.1, alto = 0.62) => p.evaluate(([d, a]) => { const j = window.jogo, V = j.player.position.constructor, q = j.player.position, f = j.player.rig.facing + 0.1; j.setCameraOmbro(new V(q.x + Math.sin(f) * d, q.y + a + 0.42, q.z + Math.cos(f) * d), new V(q.x, q.y + a, q.z), 34); return window.andar(3); }, [dist, alto]);
const deLonge = () => p.evaluate(() => { window.jogo.setCameraOmbro(null); return window.andar(2); });

const medir = async (nome, passos, prepara, teto = 0.03) => { if (prepara) await prepara(); const r = await p.evaluate(async (n) => { let pior = 0, vai = 0, k = 0; const c = () => window.rigDe('ari').chaveiroNaCintura; const V = window.jogo.player.position.constructor, a = new V(); await window.andar(n, () => { if (++k % 2) return; pior = Math.max(pior, window.entra('ari')); vai = Math.max(vai, Math.abs(c().medida(a).lado), c().medida(a).fora); }); return { pior, vai, fora: c().medida(a).fora, lado: c().medida(a).lado }; }, passos); ok(r.pior <= teto, `${nome}: a figura entra no máximo ${(r.pior * 100).toFixed(1)} cm na perna; abriu até ${(r.vai * 57.3).toFixed(0)}°`); return r; };

if (faz('corpo')) {
  const lista = await p.evaluate(() => { const j = window.jogo, ids = Object.keys(j.save.chaveiros), out = []; for (const id of ids) { const r = window.rigDe('ari'); r.setChaveiro(id); let t = 0, n = 0; r.chaveiroNaCintura.grupo.traverse((o) => { if (o.isMesh) { n++; const g = o.geometry; t += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } }); out.push([id, Math.round(t), n]); } return out; });
  const maior = lista.reduce((a, b) => (b[1] > a[1] ? b : a)); ok(lista.length === 127 && lista.every(([, t, n]) => t > 1500 && t < 24000 && n <= 5), `os 127 montam: o mais pesado é ${maior[0]} (${maior[1]} triângulos), no máximo ${Math.max(...lista.map((l) => l[2]))} desenhos cada`);
  for (const id of process.env.IDS?.split(',') ?? ['pelusa', 'bebito', 'josefina', 'capy-raro', 'chave-do-chale', 'cinnamoroll-raro', 'barraca', 'radinho-raro']) {
    await p.evaluate((i) => { window.jogo.save.pendurarChaveiro('ari', i); return window.andar(30); }, id);
    await p.keyboard.down('KeyS'); const anda = await medir(`${id}, andando`, 40); await p.keyboard.up('KeyS'); if (id === 'pelusa') ok(anda.vai > 0.12, 'andando ele balança');
    await p.keyboard.down('KeyW'); await p.evaluate(() => window.andar(40)); await p.keyboard.up('KeyW'); await p.evaluate(() => window.andar(90)); const parado = await p.evaluate(() => { const V = window.jogo.player.position.constructor; return window.rigDe('ari').chaveiroNaCintura.medida(new V()); }); if (id === 'pelusa') ok(Math.abs(parado.lado) < 0.03 && parado.fora < 0.35, `parado, três segundos depois, sossegou (${(parado.lado * 57.3).toFixed(1)}° de lado)`);
    await medir(`${id}, sentado`, 40, () => p.evaluate(() => { window.jogo.setSitting(true); return window.andar(60); }), 0.035); await p.evaluate(() => { window.jogo.setSitting(false); return window.andar(40); });
  }
  // nada salta: o quanto a corrente e a figura giram de um passo (1/30 s) para o outro, contra o que a própria perna girou
  // (sentar é um corte de pose do corpo, a perna sobe 80° num quadro só: esse quadro é do corpo, e vale o que vem depois)
  const salto = await p.evaluate(async () => {
    const j = window.jogo, out = {}; j.save.pendurarChaveiro('ari', 'pelusa'); await window.andar(60); const r = window.rigDe('ari'), c = r.chaveiroNaCintura; let antes = null, ap = 0;
    const olha = (nome) => () => { const agora = [c.a, c.b, c.a2, c.b2], perna = r.medidas.pernas[0].rotation.x; if (antes && Math.abs(perna - ap) < 0.6) { const d = Math.max(...agora.map((v, i) => Math.abs(v - antes[i]))); out[nome] = Math.max(out[nome] ?? 0, d - Math.abs(perna - ap)); } antes = agora; ap = perna; };
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS', key: 's' })); await window.andar(30, olha('arrancar')); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyS', key: 's' })); await window.andar(45, olha('parar'));
    j.setSitting(true); await window.andar(45, olha('sentar')); j.setSitting(false); await window.andar(45, olha('levantar')); return out;
  });
  ok(Object.values(salto).every((v) => v < 0.45), `nenhum estalo de um passo para o outro (${Object.entries(salto).map(([k, v]) => `${k} ${(v * 57.3).toFixed(0)}°`).join(', ')})`);
  const banho = await p.evaluate(() => { const r = window.rigDe('ari'); r.setOutfit('banho'); const a = r.chaveiroNaCintura.grupo.visible; r.setOutfit('normal'); return [a, r.chaveiroNaCintura.grupo.visible]; }); ok(!banho[0] && banho[1], 'no traje de banho ele some, e volta com a roupa');
  const pulo = await p.evaluate(async () => { const j = window.jogo, V = j.player.position.constructor; await window.andar(60); j.releasePlayer(6, 8, 0); let m = 0; await window.andar(20, () => { m = Math.max(m, Math.abs(window.rigDe('ari').chaveiroNaCintura.medida(new V()).lado)); }); j.releasePlayer(-8.6, -0.4, 0.78); j.releaseCompanion(-9.8, 0.4, 0.78); await window.andar(60); return m; }); ok(pulo < 0.6, `trocar de lugar de uma vez não é um tranco (${(pulo * 57.3).toFixed(0)}°)`);
}

const ESQUISITOS = ['pibble-cubo', 'casquinha-pra-cima', 'frisbee-quadrado', 'bebito-de-roda-quadrada', 'seven-six', 'drooling-capy', 'cogumelo-com-joelho', 'bunni', 'patinho-de-ponta-cabeca', 'xicara-quente', 'abobora-envergonhada', 'chave-de-nada', 'peixe-de-sapato', 'unicornio-de-capivara', 'cinnamoroll-de-costas', 'gina-sem-pescoco', 'raquete-de-boina', 'drooling-capy-bobo', 'bunni-rainha', 'orelhona', 'koisa', 'cadeira', 'nada', 'nos-dois-trocados'];
/** OS ESQUISITOS (a coleção do avesso, `docs/O-AVESSO.md` §11): os 24 na cintura. METADE=1|2 mede só metade deles */
if (SO?.includes('esquisitos')) {
  await p.goto(new URL('/?aeroporto&chales&avesso&chaveiros&semChegada', BASE).href); await p.evaluate((k) => localStorage.removeItem(k), DE_TESTE); await abrir('/?aeroporto&chales&avesso&chaveiros&semChegada');
  const todos = await p.evaluate((ids) => { const j = window.jogo; for (const i of ids) j.save.ganharChaveiro(i); j.releasePlayer(-8.6, -0.4, 0.78); j.releaseCompanion(-9.8, 0.4, 0.78); return ids.map((id) => { const r = window.rigDe('ari'); r.setChaveiro(id); let t = 0, n = 0; r.chaveiroNaCintura.grupo.traverse((o) => { if (o.isMesh) { n++; const g = o.geometry; t += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } }); return [id, Math.round(t), n]; }); }, ESQUISITOS), pesado = todos.reduce((a, b) => (b[1] > a[1] ? b : a));
  ok(todos.length === 24 && todos.every(([, t, n]) => t < 25000 && n <= 6), `os 24 montam: o mais pesado é ${pesado[0]} (${pesado[1]} triângulos), no máximo ${Math.max(...todos.map((l) => l[2]))} desenhos cada`);
  const meus = process.env.METADE ? todos.filter((_t, i) => i % 2 === Number(process.env.METADE) - 1) : todos;
  for (const [id] of meus) {
    await p.evaluate((i) => { window.jogo.save.pendurarChaveiro('ari', i); return window.andar(20); }, id); await p.keyboard.down('KeyS'); await medir(`${id}, andando`, 26, null, 0.042); await p.keyboard.up('KeyS'); await p.keyboard.down('KeyW'); await p.evaluate(() => window.andar(26)); await p.keyboard.up('KeyW'); if (!process.env.SEM_FOTOS) { await p.evaluate(() => window.andar(20)); await dePerto(1.7, 0.56); await foto(`esq-${id}`); await deLonge(); }
    await medir(`${id}, sentado`, 20, () => p.evaluate(() => { window.jogo.setSitting(true); return window.andar(40); }), 0.04); await p.evaluate(() => { window.jogo.setSitting(false); return window.andar(20); });
  }
}

if (faz('fotos')) {
  await p.evaluate(() => { window.jogo.save.pendurarChaveiro('ari', 'pelusa'); return window.andar(40); }); await foto('jogo'); await dePerto(); await foto('perto-ari');
  await p.evaluate(() => { window.jogo.setSitting(true); return window.andar(60); }); await dePerto(2.3, 0.5); await foto('sentado'); await p.evaluate(() => { window.jogo.setSitting(false); return window.andar(40); }); await deLonge();
  await p.keyboard.down('KeyS'); for (const k of [1, 2, 3]) { await p.evaluate(() => window.andar(7)); await dePerto(); await foto(`andando-${k}`); await deLonge(); } await p.keyboard.up('KeyS');
  for (const [nome, slot] of [['vestido-rosa', 'tronco'], ['vestido-de-cetim', 'tronco'], ['saia-plissada', 'pernas']]) { await p.evaluate(([n, s]) => { const j = window.jogo; j.vestirNaCena('ari', s, window.aristoryItens[n]); return window.andar(40); }, [nome, slot]); await dePerto(); await foto(`com-${nome}`); await deLonge(); await p.evaluate((s) => window.jogo.vestirNaCena('ari', s, null), slot); }
  await p.evaluate(() => { const j = window.jogo; j.swapCharacters(); return window.andar(40); }); await dePerto(); await foto('perto-renan');
  await p.evaluate(() => { const j = window.jogo; j.setCameraOmbro(null); j.save.pendurarChaveiro('ari', 'meio-coracao-raro'); j.save.pendurarChaveiro('renan', 'meio-coracao-raro'); j.releasePlayer(-8.6, -0.4, 0.5); j.releaseCompanion(-7.9, -0.75, 0.5); const V = j.player.position.constructor; j.holdCompanion(-7.9 + 5 * Math.sin(0.5), -0.75 + 5 * Math.cos(0.5)); return window.andar(40).then(() => { j.setCameraOmbro(new V(-8.25 + 2.6 * Math.sin(0.5), 1.0, -0.55 + 2.6 * Math.cos(0.5)), new V(-8.25, 0.62, -0.55), 34); return window.andar(3); }); }); await foto('as-duas-metades');
}

if (faz('mural')) {
  await p.goto(new URL('/?aeroporto&chales&semChegada', BASE).href); await p.evaluate((k) => localStorage.removeItem(k), DE_TESTE); await abrir();
  const TEM = ['pelusa', 'walter-raro', 'cookie-dourado', 'cinnamoroll', 'frisbee', 'six-seven', 'barraca-raro', 'aviao'];
  const pintar = () => p.evaluate(async () => { const m = window.aristoryAeroporto.chales.mural; for (let i = 0; i < 4000 && !m.pronto; i++) { m.update(0.05, false); await new Promise((r) => setTimeout(r, 1)); } return m.pronto; });
  await p.evaluate((ids) => { for (const id of ids) window.jogo.ganharChaveiro(id); return window.andar(30); }, TEM); ok(await pintar(), 'o mural pinta todos os retratos');
  const m = await p.evaluate(() => { const m = window.aristoryAeroporto.chales.mural, g = m.group, V = window.jogo.player.position.constructor; g.updateMatrixWorld(true); const nomes = []; for (let y = 0.5; y < 3.7; y += 0.02) for (let x = -2; x < 2; x += 0.02) { const v = m.vagaEm(x, y); if (v) nomes[v.i] = v.nome; }
    let tri = 0, n = 0; g.traverse((o) => { if (o.isMesh) { n++; const q = o.geometry; tri += (q.index ? q.index.count : q.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } }); return { nomes, temos: m.temos, tri: Math.round(tri), n, como: [...m.t.como] }; });
  ok(m.nomes.length === 127 && m.nomes.every(Boolean) && m.temos === TEM.length && m.nomes.filter((x) => x !== '???').length === TEM.length, `127 pinos: ${m.temos} com nome e ${m.nomes.filter((x) => x === '???').length} com "???"`);
  ok(m.como.filter((x) => x === 2).length === TEM.length && m.como.filter((x) => x === 1).length === 127 - TEM.length, 'os que temos estão coloridos, os que faltam são sombra');
  ok(m.tri < 40000 && m.n < 28, `o peso dele: ${m.tri} triângulos em ${m.n} desenhos`);
  // chegar pela trilha e, no computador, o nome no mouse
  await p.evaluate(() => { const j = window.jogo; j.releasePlayer(-22.4, 17.9, 0.74 + Math.PI); j.releaseCompanion(-23.6, 19, 0.74 + Math.PI); return window.andar(40); }); await pintar(); await foto('mural');
  ok((await p.evaluate(() => document.querySelector('.prompt')?.textContent ?? '')).includes('Ver os chaveiros'), 'na frente dele, "Ver os chaveiros"');
  if (!CEL) for (const [qual, espera] of [['Cinnamoroll', 'Cinnamoroll'], ['???', '???']]) {
    const q = await p.evaluate((nome) => { const j = window.jogo, m = window.aristoryAeroporto.chales.mural; for (let y = 3.4; y > 0.6; y -= 0.05) for (let x = -1.6; x < 1.9; x += 0.05) { const v = m.vagaEm(x, y); if (v?.nome === nome) { const o = v.onde.clone(); o.y -= 0.15; m.group.localToWorld(o).project(j.iso.camera); return [((o.x + 1) / 2) * innerWidth, ((1 - o.y) / 2) * innerHeight]; } } }, qual);
    await p.mouse.move(q[0] - 3, q[1]); await p.mouse.move(q[0], q[1]); await p.evaluate(() => window.andar(3)); const d = await p.textContent('.dica-3d'); ok(d === espera, `o mouse em cima diz "${d}"`); if (qual !== '???') { await p.mouse.down(); await p.mouse.up(); ok(await p.evaluate(() => window.aristoryAeroporto.chales.mural.rapidez.some((v) => Math.abs(v) > 2)), 'e o clique faz ele balançar'); }
  }
  // de perto
  const projeta = () => p.evaluate(() => { const j = window.jogo, m = window.aristoryAeroporto.chales.mural, c = j.camOmbro, V = j.player.position.constructor, dentro = []; let baixo = 1; for (let y = 0.55; y < 3.6; y += 0.05) for (let x = -1.7; x < 1.95; x += 0.05) { const v = m.vagaEm(x, y); if (!v) continue; const o = m.group.localToWorld(new V(x, y, 0.05)).project(c); if (Math.abs(o.x) < 1 && Math.abs(o.y) < 1) dentro[v.i] = 1; baixo = Math.min(baixo, o.y); } const cab = [j.player, j.parceiro].map((r) => { const q = r.position; return new V(q.x, 2.02, q.z).project(c).y; }); return { n: dentro.filter(Boolean).length, baixo, cabeca: Math.max(...cab), vistos: dentro.map((v) => !!v) }; });
  await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(80)); const c = await projeta(); if (!CEL) ok(c.n === 127, `na tomada de perto cabem os ${c.n}`); ok(c.cabeca < c.baixo, `e as cabeças ficam abaixo deles (${c.cabeca.toFixed(2)} contra ${c.baixo.toFixed(2)})`); await foto('mural-perto');
  if (CEL) { const vistos = new Set(); for (let i = 0; i < 9; i++) { (await projeta()).vistos.forEach((v, k) => v && vistos.add(k)); await p.evaluate(() => window.andar(30)); } ok(vistos.size === 127, `no celular em pé o passeio passa por ${vistos.size} dos 127`); await foto('mural-perto-2'); }
  const pular = async () => { for (let i = 0; i < 30; i++) { if (await p.evaluate(() => document.querySelectorAll('.escolhas button').length > 0)) return true; await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(4)); await p.waitForTimeout(120); } return false; };
  ok(await pular() && (await p.textContent('.escolhas')).includes('Escolher um'), 'no fim da conversa, escolher um ou voltar'); await p.waitForTimeout(900); await foto('mural-pergunta');
  await p.click('.escolhas button >> nth=0'); await p.evaluate(() => window.andar(3)); ok(await p.evaluate(() => window.jogo.ui.chaveiros.aberto), '"Escolher" abre a coleção'); await p.click('.ch[data-id=cinnamoroll]'); await p.evaluate(() => window.andar(5));
  const nome = () => p.evaluate(() => window.jogo.playerName()), eu = await nome(); await p.click('.painel-de-chaveiros [data-acao=trocar]'); await p.evaluate(() => window.andar(3)); const ela = await nome(); await p.click('.ch[data-id=aviao]'); await p.evaluate(() => window.andar(3));
  ok(ela !== eu && await p.evaluate(() => window.jogo.player.locked && window.rigDe('renan').chaveiroNaCintura?.id === 'aviao' && window.rigDe('ari').chaveiroNaCintura?.id === 'cinnamoroll'), `no meio da cena do quadro, o nome do outro troca de pessoa (${eu} → ${ela}), e cada um pendura o seu`); await p.evaluate(() => window.jogo.ui.chaveiros.fechar()); await p.evaluate(() => window.andar(12)); await foto('mural-trocado'); await pular(); await p.click('.escolhas button >> nth=0'); await p.evaluate(() => window.andar(3)); await p.keyboard.press('KeyT'); await p.evaluate(() => window.andar(3)); ok(await nome() === eu, 'e o T volta');
  await p.evaluate(() => { window.jogo.ganharChaveiro('orelhao-dourado'); window.jogo.ui.chaveiros.fechar(); return window.andar(30); }); await pintar(); ok(await pular(), 'fechar volta ao mural');
  ok(await p.evaluate(() => { const m = window.aristoryAeroporto.chales.mural; return m.temos === 9 && m.t.como.filter((x) => x === 2).length === 9 && window.rigDe('ari').chaveiroNaCintura?.id === 'cinnamoroll'; }), 'o que se ganhou apareceu no pino dele, e o escolhido está na cintura');
  await p.click('.escolhas button >> nth=1'); await p.evaluate(() => window.andar(60)); await p.waitForTimeout(100); await p.evaluate(() => window.andar(10));
  ok(await p.evaluate(() => { const j = window.jogo; return !j.player.locked && !j.camOmbro && j.flag('chales:mural') && j.save.emTexto().includes('chales-mural'); }), 'voltar devolve a câmera e os controles, e fica a memória');
}

ok(erros.length === 0, erros.length ? `erros no console: ${[...new Set(erros)].slice(0, 4).join(' | ')}` : 'sem erros no console');
await browser.close(); console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
