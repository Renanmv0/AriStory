/**
 * O SHOW DO JEAN-LUC NO LAGO CONGELADO (`docs/NATAL.md` §5.11, pedido do Renan, 2026-12-14): no dia 25, o
 * camarote na ponta do trapiche, os oito holofotes em volta do lago e o show inteiro (`eventos/natal/showNoGelo.ts`).
 *
 *  - SEM: sem o `?natal` e antes do dia 25 (`ate=ceia`), nada do show (nem camarote, nem holofote, nem prompt);
 *  - PALCO (`?natal&ate=dia`): o camarote no trapiche, os holofotes fora do gelo e longe de colisor e interação, o
 *    prompt "Sentar no camarote" e o peso na vista de sempre;
 *  - SHOW: sentar (a fala de antes e a pergunta), e o relógio do show parado em cada momento (`MARCOS_DO_SHOW`) com
 *    uma foto de cada; as falas na ordem; a memória; e TUDO DE VOLTA (o Jean-Luc, os patos, a turma, os holofotes
 *    apagados, a luz, a música, a dupla de pé no trapiche) e o "Ver o show no gelo de novo?";
 *  - KITS: um kit por show — com o quebra-nozes já ganho, o show seguinte dá o cisne de inverno, o próximo o inverno
 *    em Paris, e o quarto não dá mais nada.
 *
 * Uso: node scripts/natalShow.mjs /tmp/ns   (SO=sem|palco|show|kits; CEL=1 no celular em pé; VEZES=3 acelera)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/ns';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO ?? '';
const VEZES = Number(process.env.VEZES ?? 2);
const parte = (n) => !SO || SO.split(',').includes(n);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(300000);
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const sufixo = CEL ? '-cel' : '';
const SAVE = 'aristory.save.v1.natal-2026';
const abrir = async (q) => {
  if (p.url().startsWith(BASE)) await p.evaluate((k) => localStorage.removeItem(k), SAVE);
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(900);
};
const quadros = (n = 3) => p.evaluate((n) => new Promise((r) => {
  let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
}), n);
const foto = async (nome) => { await quadros(3); await p.screenshot({ path: `${OUT}/${nome}${sufixo}.png` }); };
const estado = () => p.evaluate(() => {
  const w = window.jogo.current.world;
  const sh = w.root.userData.showNoGelo;
  return {
    tem: !!sh,
    prompt: w.interactables.some((i) => i.id === 'natal:dia:show-no-gelo'),
    camarote: !!w.root.getObjectByName('namoradeira-do-camarote'),
    holofotes: sh ? sh.holofotes() : [],
    calls: window.jogo.renderer.info.render.calls,
    tris: window.jogo.renderer.info.render.triangles,
  };
});
/** fecha a fala aberta (clicando), devolvendo "quem: texto" */
const passarFala = async () => {
  // espera a fala terminar de ser escrita (o texto parar de crescer)
  let antes = '', iguais = 0;
  for (let i = 0; i < 40 && iguais < 2; i++) {
    await p.waitForTimeout(300);
    const agora = await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent ?? '');
    iguais = agora && agora === antes ? iguais + 1 : 0;
    antes = agora;
  }
  const f = await p.evaluate(() => {
    const d = document.querySelector('.dialogue.show');
    if (!d || document.querySelector('.escolhas.show button')) return null;
    const r = `${d.querySelector('.who')?.textContent ?? ''}: ${d.querySelector('.text')?.textContent ?? ''}`;
    d.click();
    return r;
  });
  await p.waitForTimeout(200);
  await p.evaluate((f) => {
    const d = document.querySelector('.dialogue.show');
    // um segundo clique só se a MESMA fala ainda está aberta (e nunca numa pergunta)
    if (d && f && f.endsWith(d.querySelector('.text')?.textContent ?? '\u0000') && !document.querySelector('.escolhas.show button')) d.click();
  }, f);
  await p.waitForTimeout(250);
  return f;
};

if (parte('sem')) {
  for (const q of ['?semNatal&cena=villa-lobos', '?natal&ate=ceia&cena=villa-lobos']) {
    await abrir(q);
    const e = await estado();
    ok(!e.tem && !e.prompt && !e.camarote, `${q}: nada do show (gancho ${e.tem}, prompt ${e.prompt}, camarote ${e.camarote})`);
  }
}

if (parte('palco') || parte('show')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  const e = await estado();
  ok(e.tem && e.prompt, 'no dia 25: o gancho do show e o prompt do camarote');
  ok(e.holofotes.length === 8, `oito holofotes (${e.holofotes.length})`);
  const medida = await p.evaluate(() => {
    const w = window.jogo.current.world;
    const sh = w.root.userData.showNoGelo;
    const gelo = w.root.getObjectByName('agua-do-lago').userData.geloDoLago;
    return sh.holofotes().map((h) => ({
      noGelo: gelo.fundura(h.x, h.z) > 0,
      perto: Math.min(...w.interactables.filter((i) => i.id !== 'natal:dia:show-no-gelo').map((i) => Math.hypot(i.x - h.x, i.z - h.z))),
    }));
  });
  ok(medida.every((m) => !m.noGelo), 'nenhum holofote em cima do gelo');
  ok(medida.every((m) => m.perto > 1.0), `nenhum holofote em cima de uma interação (mais perto: ${Math.min(...medida.map((m) => m.perto)).toFixed(2)} m)`);
  console.log(`  peso na vista do lago: ${e.calls} desenhos, ${e.tris} triângulos`);
  // a vista do lago, de longe (com o camarote e os holofotes)
  await p.evaluate(() => { const sh = window.jogo.current.world.root.userData.showNoGelo; window.jogo.debugPlace(sh.camarote.x + 1.5, sh.camarote.z + 1.5); });
  await p.waitForTimeout(800);
  await foto('00-palco');
  const peso = await estado();
  // o peso de antes: as mesmas peças escondidas, a mesma vista
  const sem = await p.evaluate(async () => {
    const sh = window.jogo.current.world.root.userData.showNoGelo;
    for (const o of sh.paradas) o.visible = false;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
    const r = { calls: window.jogo.renderer.info.render.calls, tris: window.jogo.renderer.info.render.triangles };
    for (const o of sh.paradas) o.visible = true;
    return r;
  });
  console.log(`  peso na isométrica do camarote: ${peso.calls} desenhos, ${peso.tris} triângulos (sem o palco: ${sem.calls} desenhos, ${sem.tris} triângulos)`);
}

if (parte('show')) {
  await p.evaluate((v) => { window.jogo.current.world.root.userData.showNoGelo.ritmo.vezes = v; }, VEZES);
  await p.evaluate(() => {
    const g = window.jogo;
    const it = g.current.world.interactables.find((i) => i.id === 'natal:dia:show-no-gelo');
    g.debugPlace(it.x, it.z);
  });
  await p.waitForFunction(() => window.jogo.hot?.id === 'natal:dia:show-no-gelo' && !window.jogo.transitioning);
  await p.keyboard.press('KeyE');
  const antes = [];
  for (let i = 0; i < 10; i++) {
    const temEscolha = await p.evaluate(() => !!document.querySelector('.escolhas.show button'));
    if (temEscolha) break;
    const f = await passarFala();
    if (f) antes.push(f);
  }
  console.log('  antes:', antes.join(' | '));
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  await p.getByRole('button', { name: 'Sentar no camarote' }).click();

  const SO_MARCOS = process.env.MARCOS ? process.env.MARCOS.split(',') : null;
  const marcos = (await p.evaluate(() => Object.entries(window.jogo.current.world.root.userData.showNoGelo.marcos).sort((a, b) => a[1] - b[1])))
    .filter(([nome]) => !SO_MARCOS || SO_MARCOS.includes(nome));
  // o show começa depois do escuro da tela
  await p.waitForFunction(() => window.jogo.current.world.root.userData.showNoGelo.tocando());
  const falas = [];
  const todos = await p.evaluate(() => Object.keys(window.jogo.current.world.root.userData.showNoGelo.marcos));
  for (const [nome, t] of marcos) {
    const n = todos.indexOf(nome) + 1;
    await p.evaluate((t) => window.jogo.current.world.root.userData.showNoGelo.parar(t), t);
    for (;;) {
      const r = await p.evaluate((t) => {
        const sh = window.jogo.current.world.root.userData.showNoGelo;
        if (document.querySelector('.dialogue.show')) return 'fala';
        if (!sh.tocando()) return 'fim';
        return sh.relogio() >= t - 1e-4 ? 'chegou' : 'andando';
      }, t);
      if (r === 'fala') { const f = await passarFala(); if (f) falas.push(f); continue; }
      if (r === 'andando') { await p.waitForTimeout(150); continue; }
      break;
    }
    const info = await p.evaluate(() => {
      const sh = window.jogo.current.world.root.userData.showNoGelo;
      return { C: sh.relogio(), plano: sh.plano(), jl: sh.jeanLuc(), acesos: sh.holofotes().filter((h) => h.aceso > 0.5).length };
    });
    console.log(`  ${String(n).padStart(2, '0')} ${nome} C=${info.C.toFixed(2)} plano=${info.plano} JL=(${info.jl.x.toFixed(1)},${info.jl.y.toFixed(2)},${info.jl.z.toFixed(1)}) ${info.jl.visivel ? '' : '(escondido) '}acesos=${info.acesos}`);
    await foto(`${String(n).padStart(2, '0')}-${nome}`);
  }
  await p.evaluate(() => window.jogo.current.world.root.userData.showNoGelo.parar(null));
  // as falas do fim, até a cena acabar
  for (;;) {
    const r = await p.evaluate(() => (document.querySelector('.dialogue.show') ? 'fala' : window.jogo.player.locked ? 'espera' : 'fim'));
    if (r === 'fala') { const f = await passarFala(); if (f) falas.push(f); continue; }
    if (r === 'espera') { await p.waitForTimeout(200); continue; }
    break;
  }
  console.log('  falas:\n   ' + falas.join('\n   '));
  ok(falas.some((f) => f.includes('bonsoir')) && falas.some((f) => f.includes('prévu')) && falas.some((f) => f.includes('camarote')), 'as falas do show, do bonsoir ao camarote');
  const ordem = ['bonsoir', 'MORANDO', 'lado errado', 'corps de ballet', 'quadruple', 'prévu', 'Nota dez', 'camarote'].map((t) => falas.findIndex((f) => f.includes(t)));
  ok(ordem.every((i, k) => i >= 0 && (k === 0 || i > ordem[k - 1])), `as falas na ordem (${ordem.join(',')})`);
  await p.waitForTimeout(800);
  const depois = await p.evaluate(() => {
    const g = window.jogo;
    const w = g.current.world;
    const sh = w.root.userData.showNoGelo;
    const eu = g.playerPosition();
    return {
      memoria: g.temMemoria('natal-2026-show-no-gelo'),
      tocando: sh.tocando(),
      acesos: sh.holofotes().filter((h) => h.aceso > 0.01).length,
      jl: sh.jeanLuc(),
      solto: !g.player.locked,
      eu: { x: eu.x, z: eu.z },
      camarote: sh.camarote,
      buraco: w.root.getObjectByName('buraco-no-gelo')?.visible ?? false,
    };
  });
  ok(depois.memoria, 'a memória "O show no gelo"');
  // o PRÊMIO do primeiro show: o kit quebra-nozes (as duas versões) no guarda-roupa dos dois, depois da última fala
  const KIT_QN = ['barretina-quebra-nozes-vermelha', 'barretina-quebra-nozes-azul', 'jaqueta-quebra-nozes-vermelha', 'jaqueta-quebra-nozes-azul', 'calca-quebra-nozes-vermelha', 'calca-quebra-nozes-azul', 'botas-quebra-nozes', 'luvas-quebra-nozes'];
  const kitQN = await p.evaluate((ids) => { const j = window.jogo; const de = (q) => ids.filter((id) => j.wardrobeItems(q).some((i) => i.id === id)).length;
    return { flag: !!j.flag('natal:2026:kit-quebra-nozes'), ari: de('ari'), renan: de('renan'), premios: ids.filter((id) => (j.save.premios ?? []).includes(id)).length }; }, KIT_QN);
  ok(kitQN.flag && kitQN.ari === 8 && kitQN.renan === 8 && kitQN.premios === 8, `o kit quebra-nozes no guarda-roupa dos dois (Ari ${kitQN.ari}/8, Renan ${kitQN.renan}/8, anotado ${kitQN.premios}/8)`);
  const iAtt = falas.findIndex((f) => f.includes('Attendez'));
  ok(iAtt > falas.findIndex((f) => f.includes('camarote')), `o Jean-Luc entrega o kit depois do "camarote" (${iAtt})`);
  ok(!depois.tocando && depois.acesos === 0, `os holofotes apagados no fim (${depois.acesos})`);
  ok(depois.solto, 'a dupla solta no fim');
  ok(Math.hypot(depois.eu.x - depois.camarote.x, depois.eu.z - depois.camarote.z) < 2, 'quem joga de pé na frente do camarote');
  ok(!depois.buraco, 'o buraco do gelo fechado');
  await foto('99-depois');
  await p.waitForTimeout(400);
  // de novo: a pergunta muda
  await p.evaluate(() => {
    const g = window.jogo;
    const it = g.current.world.interactables.find((i) => i.id === 'natal:dia:show-no-gelo');
    g.debugPlace(it.x, it.z);
  });
  await p.waitForFunction(() => window.jogo.hot?.id === 'natal:dia:show-no-gelo' && !window.jogo.transitioning);
  await p.keyboard.press('KeyE');
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  // (a máquina de escrever da fala: com a máquina ocupada por outros testes, 15 s não bastavam)
  await p.waitForFunction(() => (document.querySelector('.dialogue.show .text')?.textContent ?? '').endsWith('?'), null, { timeout: 60000 }).catch(() => {});
  const pergunta = await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent ?? '');
  ok(pergunta.includes('de novo'), `a segunda vez pergunta "de novo" (${pergunta})`);
  await p.getByRole('button', { name: 'Daqui a pouco' }).click();
}

// OS OUTROS DOIS KITS (pedido do Renan, 2026-12-18: "cada kit vem de uma coisa diferente"): com o quebra-nozes já
// ganho, o show não dá kit nenhum — o cisne é da dança no gelo (o `natalDanca.mjs` confere) e o de Paris é do
// CHOCOLATE com o Jean-Luc no BANCO DO PING PONG: o convite no fim do show, ele descansando no banco (um Jean-Luc só
// na tela, e o "Sentar no banco" de sempre dando lugar ao dele), o chamado quando a dupla passa perto, o E, o Walter
// trazendo as três canecas, a história, o bigode de chantilly, o kit, a memória e tudo de volta; e o show seguinte
// sem convite
if (parte('kits')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  const PARIS = ['boina-de-paris-vermelha', 'boina-de-paris-marinho', 'trench-de-paris', 'cachecol-de-paris', 'luvas-sem-dedos-vermelhas', 'luvas-sem-dedos-marinho'];
  await p.evaluate(() => window.jogo.setFlag('natal:2026:kit-quebra-nozes'));
  const choco = () => p.evaluate(() => {
    const c = window.jogo.current.world.root.userData.chocolateComOJeanLuc;
    return { esperando: c.esperando(), prompt: c.prompt(), banco: c.banco(), jl: c.jeanLuc(), chamou: c.chamou(), walter: c.walter() };
  });
  const antesDoShow = await choco();
  ok(!antesDoShow.esperando && !antesDoShow.prompt.enabled && !antesDoShow.jl.copia && antesDoShow.banco.deSempre === true, 'antes do show, ninguém no banco e o "Sentar no banco" de sempre');
  const assistir = async () => {
    await p.evaluate(() => {
      const g = window.jogo;
      const it = g.current.world.interactables.find((i) => i.id === 'natal:dia:show-no-gelo');
      g.debugPlace(it.x, it.z);
    });
    await p.waitForFunction(() => window.jogo.hot?.id === 'natal:dia:show-no-gelo' && !window.jogo.transitioning);
    await p.keyboard.press('KeyE');
    for (let i = 0; i < 10; i++) {
      if (await p.evaluate(() => !!document.querySelector('.escolhas.show button'))) break;
      await passarFala();
    }
    await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
    await p.getByRole('button', { name: 'Sentar no camarote' }).click();
    await p.waitForFunction(() => window.jogo.current.world.root.userData.showNoGelo.tocando());
    await p.evaluate(() => { window.jogo.current.world.root.userData.showNoGelo.ritmo.vezes = 8; });
    const falas = [];
    for (;;) {
      const r = await p.evaluate(() => (document.querySelector('.dialogue.show') ? 'fala' : window.jogo.player.locked || window.jogo.current.world.root.userData.showNoGelo.tocando() ? 'espera' : 'fim'));
      if (r === 'fala') { const f = await passarFala(); if (f) { falas.push(f); if (process.env.VERBOSO) console.log('   ·', f.slice(0, 90)); } continue; }
      if (r === 'espera') { await p.waitForTimeout(250); continue; }
      break;
    }
    await p.waitForTimeout(600);
    return falas;
  };
  const f1 = await assistir();
  ok(!f1.some((f) => f.includes('Attendez') || f.includes('cisne branco') || f.includes('estilo de inverno')), 'com o quebra-nozes ganho, o show não dá kit nenhum');
  ok(f1.some((f) => f.includes('banco do ping pong') && f.includes('Chocolat chaud')), 'o convite para o chocolate no banco do ping pong no fim do show');
  ok(f1.some((f) => f.includes('Amanhã tem de novo')), 'e o show acaba do jeito de sempre');
  await p.waitForTimeout(500);
  const esperando = await choco();
  ok(esperando.esperando && esperando.jl.copia && Math.hypot(esperando.jl.x - esperando.banco.x, esperando.jl.z - esperando.banco.z) < 0.2 && esperando.jl.y > 0.5,
    `o Jean-Luc descansando no banco do ping pong (${esperando.jl.x.toFixed(2)}, ${esperando.jl.y.toFixed(2)}, ${esperando.jl.z.toFixed(2)})`);
  ok(!esperando.jl.morador && esperando.jl.conversa !== true, 'um Jean-Luc só: o morador escondido e a conversa dele desligada');
  ok(esperando.banco.deSempre === false, 'o "Sentar no banco" de sempre dá lugar ao dele');
  // ELE CHAMA: a dupla a uns 5 m
  await p.evaluate(({ x, z }) => window.jogo.debugPlace(x + 3.5, z + 3.6, 2.4), esperando.banco);
  let chamou = false;
  for (let i = 0; i < 30 && !chamou; i++) { await p.waitForTimeout(150); chamou = (await choco()).chamou; }
  ok(chamou, 'passando perto, ele chama ("Mes amis! Ici!")');
  await foto('k1-chamando');
  await p.evaluate(({ x, z }) => window.jogo.debugPlace(x, z + 1.0, Math.PI), esperando.banco);
  await p.waitForFunction(() => window.jogo.hot?.id === 'natal:dia:chocolate-com-o-jean-luc' && !window.jogo.transitioning);
  ok((await p.evaluate(() => window.jogo.hot?.label)) === 'Sentar com o Jean-Luc', 'o prompt "Sentar com o Jean-Luc", na frente do banco');
  await foto('k2-no-banco');
  await p.keyboard.press('KeyE');
  await p.waitForFunction(() => window.jogo.player.locked);
  await p.evaluate(() => { window.jogo.current.world.root.userData.chocolateComOJeanLuc.ritmo.vezes = 3; });
  const fc = [];
  const tomadas = [];
  let walterServiu = false, maosComCaneca = false, bigodeNaHora = false;
  for (;;) {
    const r = await p.evaluate(() => (document.querySelector('.dialogue.show') ? 'fala' : window.jogo.player.locked ? 'espera' : 'fim'));
    const t = await p.evaluate(() => window.jogo.current.world.root.userData.chocolateComOJeanLuc.tomada());
    if (t && !tomadas.includes(t)) {
      tomadas.push(t);
      await p.waitForTimeout(t === 'walter' ? 1500 : 1100);
      await foto(`k${3 + tomadas.length}-${t}`);
    }
    if (r === 'fala') {
      const estado = await p.evaluate(() => {
        const c = window.jogo.current.world.root.userData.chocolateComOJeanLuc;
        const t = document.querySelector('.dialogue.show .text')?.textContent ?? '';
        return { t, w: c.walter(), bigode: c.bigode(), banco: c.banco(), maos: c.maos() };
      });
      const f = await passarFala();
      if (f) {
        fc.push(f);
        if (f.includes('Au!') && estado.w && Math.hypot(estado.w.x - estado.banco.x, estado.w.z - (estado.banco.z + 1.2)) < 0.4 && estado.w.bandeja) walterServiu = true;
        if (f.includes('chantilly no seu bico') && estado.bigode) bigodeNaHora = true;
        if (f.includes('cuidado, tá quente') && estado.maos.every(Boolean)) maosComCaneca = true;
      }
      continue;
    }
    if (r === 'espera') { await p.waitForTimeout(200); continue; }
    break;
  }
  console.log(`  tomadas: ${tomadas.join(' → ')}`);
  ok(['banco', 'chama', 'walter', 'servindo', 'paris', 'bigode', 'kit'].every((t) => tomadas.includes(t)), 'as sete tomadas da cena');
  ok(walterServiu, 'o Walter chega na frente do banco com as três canecas na bandeja e oferece (o "Au! Au!")');
  ok(maosComCaneca, 'as canecas passam para as mãos');
  ok(bigodeNaHora, 'o bigode de chantilly na hora do "tem chantilly no seu bico"');
  const iWalter = fc.findIndex((f) => f.includes('WALTEEER')), iParis = fc.findIndex((f) => f.includes('Hôtel de Ville')), iTenez = fc.findIndex((f) => f.includes('Tenez')), iMerci = fc.findIndex((f) => f.includes('Merci beaucoup'));
  ok(iWalter > 0 && iParis > iWalter && iTenez > iParis && iMerci > iTenez && fc.filter((f) => /^\W*Walter:/.test(f)).length > 0 && fc.filter((f) => /^\W*Walter:/.test(f)).every((f) => /Walter: (Au[!,. ]*)+$/.test(f.trim())), `as falas do chocolate na ordem, e o Walter só late (${fc.length})`);
  await p.waitForTimeout(800);
  const kit = await p.evaluate((ids) => { const j = window.jogo; const de = (q) => ids.filter((id) => j.wardrobeItems(q).some((i) => i.id === id)).length;
    return { flag: !!j.flag('natal:2026:kit-inverno-em-paris'), ari: de('ari'), renan: de('renan'), anotado: ids.filter((id) => (j.save.premios ?? []).includes(id)).length,
      memoria: !!j.flag('natal-2026-chocolate-com-o-jean-luc'), solto: !j.player.locked }; }, PARIS);
  ok(kit.flag && kit.ari === 6 && kit.renan === 6 && kit.anotado === 6, `o chocolate dá o inverno em Paris (Ari ${kit.ari}/6, Renan ${kit.renan}/6, anotado ${kit.anotado}/6)`);
  ok(kit.memoria, 'a memória "Chocolate à la parisienne"');
  ok(kit.solto, 'a dupla solta no fim');
  const depois = await choco();
  ok(!depois.esperando && !depois.prompt.enabled && !depois.jl.copia && depois.banco.deSempre === true,
    'depois: sem o Jean-Luc da cópia, sem prompt, e o "Sentar no banco" de volta');
  const maos = await p.evaluate(() => window.jogo.current.world.root.userData.chocolateComOJeanLuc.walter());
  ok(maos && !maos.bandeja, 'as canecas da bandeja guardadas');
  await foto('k11-depois');
  const f2 = await assistir();
  ok(!f2.some((f) => f.includes('Chocolat chaud') || f.includes('Attendez')), 'o show seguinte sem kit e sem convite');
}

ok(erros.length === 0, `sem erro de console (${erros.slice(0, 3).join(' | ')})`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
