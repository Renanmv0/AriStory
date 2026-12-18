/**
 * A DANÇA DOS DOIS NO GELO (`docs/NATAL.md` §5.11, parte 3; `eventos/natal/dancaNoGelo.ts`), no dia 25 (?natal&ate=dia):
 *
 *  - TRAVA: antes do show do Jean-Luc o "Dançar no gelo" não aparece; com a memória do show, aparece no meio do lago;
 *  - VOLTA: a volta da dança inteira em cima do gelo (com um metro de folga para cada lado) e longe do camarote;
 *  - DANCA: dançar (a pergunta), e o relógio parado em cada momento (`MARCOS_DA_DANCA`) com uma foto de cada; em cada
 *    um, os pés dos dois no gelo (nada abaixo dele) e, onde eles se dão as mãos, as mãos juntas (medidas); os
 *    holofotes acesos; as falas na ordem; o brilho acertado pelo E; as plaquinhas dos jurados; a memória; e TUDO DE
 *    VOLTA (a pose de sempre, sem patins, de pé no gelo, a luz, os holofotes apagados, a turma, o "de novo");
 *  - RENAN: a mesma dança jogando com o Renan (os papéis vão pelo nome: ele conduz e cai, ela voa), medida igual.
 *
 * Uso: node scripts/natalDanca.mjs /tmp/nd   (SO=trava|volta|danca|renan; CEL=1 no celular em pé; VEZES=3 acelera;
 *      MARCOS=pirueta,tombo fotografa só esses)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/nd';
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
const MEMORIA_DO_SHOW = 'natal-2026-show-no-gelo';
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
const passarFala = async () => {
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
    if (d && f && f.endsWith(d.querySelector('.text')?.textContent ?? '\u0000') && !document.querySelector('.escolhas.show button')) d.click();
  }, f);
  await p.waitForTimeout(250);
  return f;
};
const prompt = () => p.evaluate(() => {
  const it = window.jogo.current.world.interactables.find((i) => i.id === 'natal:dia:danca-no-gelo');
  return it ? { x: it.x, z: it.z, ligado: it.enabled !== false } : null;
});

/** medidas de um momento: os pés, as mãos de cada um (a ponta do braço), e os holofotes acesos */
const medir = () => p.evaluate(() => {
  const g = window.jogo;
  const w = g.current.world;
  const d = w.root.userData.dancaNoGelo;
  const papeis = d.papeis();
  const corpo = (quem) => (quem === 'jogador' ? g.player : g.parceiro);
  const mao = (rig, braco) => {
    // a mão é a peça mais baixa do braço (a ponta)
    let menor = null;
    for (const c of braco.children) if (!menor || c.position.y < menor.position.y) menor = c;
    const v = (menor ?? braco).getWorldPosition(new (braco.position.constructor)());
    return { x: v.x, y: v.y, z: v.z };
  };
  const de = (quem) => {
    const c = corpo(quem);
    let minY = Infinity;
    c.rig.group.updateMatrixWorld(true);
    c.rig.group.traverse((o) => {
      // (o lote instanciado guarda as cópias na matriz de cada uma, e não nos vértices: fica de fora)
      if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.geometry?.attributes?.position) return;
      let vis = true;
      o.traverseAncestors((a) => { if (!a.visible) vis = false; });
      if (!vis || o.userData.semSombra || o.name === 'sombra' || o.material?.transparent) return;
      const pos = o.geometry.attributes.position;
      const v = new (o.position.constructor)();
      for (let i = 0; i < pos.count; i += 3) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        if (v.y < minY) minY = v.y;
      }
    });
    return { E: mao(c.rig, c.rig.armL), D: mao(c.rig, c.rig.armR), pe: minY };
  };
  const r = de(papeis.renan), a = de(papeis.ari);
  const dist = (u, v) => Math.hypot(u.x - v.x, u.y - v.y, u.z - v.z);
  const sh = w.root.userData.showNoGelo;
  return {
    C: d.relogio(), plano: d.plano(),
    peR: r.pe, peA: a.pe,
    // as mãos de dentro (a esquerda dele na direita dela), e as de fora
    maosDentro: dist(r.E, a.D), maosFora: dist(r.D, a.E),
    acesos: sh.holofotes().filter((h) => h.aceso > 0.5).length,
    rostos: (() => {
      // os dois rostos na câmera de cena: o centro da cabeça na tela, o raio da cabeça com o cabelo (em pixels), e o
      // quanto o rosto olha para a câmera (1 de frente, 0 de perfil, negativo de costas)
      const cam = g.cameraDeCena();
      if (!cam) return null;
      cam.updateMatrixWorld();
      const W = innerWidth, H = innerHeight;
      const um = (quem, cabelo) => {
        const rig = corpo(quem).rig;
        const c = rig.head.getWorldPosition(new (cam.position.constructor)());
        const frente = rig.head.getWorldDirection(new (cam.position.constructor)());
        const praCamera = cam.position.clone().sub(c).normalize();
        const direita = new (cam.position.constructor)(1, 0, 0).applyQuaternion(cam.quaternion);
        const borda = c.clone().addScaledVector(direita, rig.medidas.headR * cabelo).project(cam);
        const s = c.clone().project(cam);
        const px = { x: (s.x + 1) / 2 * W, y: (1 - s.y) / 2 * H };
        const r = Math.abs((borda.x - s.x) / 2 * W);
        return { x: px.x, y: px.y, r, olha: frente.dot(praCamera), naTela: Math.abs(s.x) < 0.92 && Math.abs(s.y) < 0.92 && s.z < 1 };
      };
      const R = um(papeis.renan, 1.3), A = um(papeis.ari, 1.5);
      return { R, A, dist: Math.hypot(R.x - A.x, R.y - A.y), soma: R.r + A.r };
    })(),
  };
});


/** dança inteira: para em cada marco, mede e fotografa; devolve as falas e as medidas */
const dancar = async (rotulo, soMarcos) => {
  const it = await prompt();
  await p.evaluate((it) => window.jogo.debugPlace(it.x, it.z), it);
  await p.waitForFunction(() => window.jogo.hot?.id === 'natal:dia:danca-no-gelo' && !window.jogo.transitioning);
  await p.keyboard.press('KeyE');
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  await p.getByRole('button', { name: 'Dançar' }).click();
  await p.waitForFunction(() => window.jogo.current.world.root.userData.dancaNoGelo.dancando());
  await p.evaluate((v) => { window.jogo.current.world.root.userData.dancaNoGelo.ritmo.vezes = v; }, VEZES);
  const marcos = (await p.evaluate(() => Object.entries(window.jogo.current.world.root.userData.dancaNoGelo.marcos).sort((a, b) => a[1] - b[1])))
    .filter(([nome]) => !soMarcos || soMarcos.includes(nome));
  const todos = await p.evaluate(() => Object.keys(window.jogo.current.world.root.userData.dancaNoGelo.marcos));
  const falas = [];
  const medidas = {};
  // o brilho da pirueta: o relógio parado um tico antes da marquinha e o E ali (no navegador do teste a tecla chega
  // atrasada demais para acertar andando)
  const brilho = await p.evaluate(() => window.jogo.current.world.root.userData.dancaNoGelo.brilhos[0]);
  let fezOBrilho = false;
  const fazerOBrilho = async () => {
    fezOBrilho = true;
    await p.evaluate((t) => window.jogo.current.world.root.userData.dancaNoGelo.parar(t), brilho - 0.04);
    for (;;) {
      const r = await p.evaluate((t) => {
        const d = window.jogo.current.world.root.userData.dancaNoGelo;
        if (document.querySelector('.dialogue.show')) return 'fala';
        return d.relogio() >= t - 1e-4 ? 'chegou' : 'andando';
      }, brilho - 0.04);
      if (r === 'fala') { const f = await passarFala(); if (f) falas.push(f); continue; }
      if (r === 'andando') { await p.waitForTimeout(60); continue; }
      break;
    }
    // no celular, o toque no botão de ação do HUD (o ✨), o mesmo que o Ari usa: o E do teclado passaria mesmo sem botão
    if (CEL) await p.locator('.action-btn').tap();
    else await p.keyboard.press('KeyE');
    await quadros(3);
  };
  for (const [nome, t] of marcos) {
    const n = todos.indexOf(nome) + 1;
    if (!fezOBrilho && t > brilho) await fazerOBrilho();
    await p.evaluate((t) => window.jogo.current.world.root.userData.dancaNoGelo.parar(t), t);
    for (;;) {
      const r = await p.evaluate((t) => {
        const d = window.jogo.current.world.root.userData.dancaNoGelo;
        if (document.querySelector('.dialogue.show')) return 'fala';
        if (!d.dancando()) return 'fim';
        return d.relogio() >= t - 1e-4 ? 'chegou' : 'andando';
      }, t);
      if (r === 'fala') { const f = await passarFala(); if (f) falas.push(f); continue; }
      if (r === 'andando') { await p.waitForTimeout(60); continue; }
      break;
    }
    const m = await medir();
    medidas[nome] = m;
    console.log(`  ${String(n).padStart(2, '0')} ${nome} C=${m.C.toFixed(2)} plano=${m.plano} pés ${m.peR.toFixed(3)}/${m.peA.toFixed(3)} mãos dentro ${m.maosDentro.toFixed(2)} fora ${m.maosFora.toFixed(2)} acesos=${m.acesos}${m.rostos ? ` rostos ${m.rostos.R.olha.toFixed(2)}/${m.rostos.A.olha.toFixed(2)} ${Math.round(m.rostos.dist)}/${Math.round(m.rostos.soma)}px` : ''}`);
    await foto(`${rotulo}${String(n).padStart(2, '0')}-${nome}`);
  }
  await p.evaluate(() => window.jogo.current.world.root.userData.dancaNoGelo.parar(null));
  let fotoDosJurados = false;
  for (;;) {
    const r = await p.evaluate(() => {
      const d = window.jogo.current.world.root.userData.dancaNoGelo;
      if (document.querySelector('.dialogue.show')) return d.plaquinhas().length ? 'jurados' : 'fala';
      return window.jogo.player.locked ? 'espera' : 'fim';
    });
    if (r === 'jurados' && !fotoDosJurados) {
      fotoDosJurados = true;
      const info = await p.evaluate(() => {
        const d = window.jogo.current.world.root.userData.dancaNoGelo;
        return { plaquinhas: d.plaquinhas(), notas: d.notas(), acertos: d.acertos(), plano: d.plano() };
      });
      console.log(`  jurados: ${info.plaquinhas.join(', ')} notas ${info.notas.join(' / ')} acertos ${info.acertos.map((a) => (a ?? -1).toFixed(2)).join(' ')} plano=${info.plano}`);
      medidas.jurados = info;
      await p.waitForTimeout(1200);
      await foto(`${rotulo}30-jurados`);
      continue;
    }
    if (r === 'fala' || r === 'jurados') { const f = await passarFala(); if (f) falas.push(f); continue; }
    if (r === 'espera') { await p.waitForTimeout(200); continue; }
    break;
  }
  return { falas, medidas };
};

const conferirDanca = (rotulo, { falas, medidas }, soMarcos) => {
  console.log('  falas:\n   ' + falas.join('\n   '));
  const ordem = ['concede', 'derrubar', 'tá bem', 'propósito', 'Pouso de bunda', 'Técnica|Bonito', 'Capa de revista', 'Pelo tombo', 'mais linda'].map((t) => falas.findIndex((f) => new RegExp(t).test(f)));
  ok(ordem.every((i, k) => i >= 0 && (k === 0 || i > ordem[k - 1])), `${rotulo}: as falas na ordem (${ordem.join(',')})`);
  const nomes = Object.keys(medidas).filter((k) => k !== 'jurados');
  const piorPe = Math.min(...nomes.map((k) => Math.min(medidas[k].peR, medidas[k].peA)));
  ok(piorPe > -0.04, `${rotulo}: nada dos dois abaixo do gelo em nenhum momento (o mais baixo: ${piorPe.toFixed(3)} m)`);
  // os momentos de mãos dadas (as de dentro)
  const deMaos = ['olhar', 'remada', 'portDeBras', 'espiral', 'espiralADois', 'reverencia'].filter((k) => medidas[k]);
  // os rostos na câmera: onde a tomada é dos DOIS, os dois no quadro, de frente ou de três quartos, e um sem tapar o
  // outro (os centros a mais de 3/4 da soma dos raios); onde é de UM, aquele de frente
  // (de frente um para o outro — a voltinha e o mergulho — o certo é de perfil: os dois sem a nuca para a câmera)
  // [o mínimo de cada rosto para a câmera, o mínimo de distância entre eles na tela em somas de raio]: de rosto colado (o
  // avião e a voltinha, ela girando junto dele) eles sempre se encostam na tela; o que não pode é um tapar o outro (no
  // avião, 0,3: no celular em pé a câmera recua para caber a largura, e o recuo achata a distância entre as cabeças)
  const dosDois = {
    olhar: [0.05, 0.75], remada: [0.05, 0.75], portDeBras: [0.05, 0.75], espiral: [0.05, 0.75], espiralADois: [0.05, 0.75],
    retoma: [0.05, 0.75], aviao: [0.0, 0.3], voltinha: [0.05, 0.6], mergulho: [0.05, 0.75],
  };
  const deUm = { noAr: 'A', tombo: 'R', susto: 'R', tchan: 'R' };
  for (const [k, [min, longe]] of Object.entries(dosDois)) {
    const r = medidas[k]?.rostos;
    if (!r) continue;
    ok(r.R.naTela && r.A.naTela && r.R.olha > min && r.A.olha > min && r.dist > longe * r.soma,
      `${rotulo}: ${k}, os dois rostos na câmera (olham ${r.R.olha.toFixed(2)}/${r.A.olha.toFixed(2)}, ${Math.round(r.dist)} px entre eles, soma ${Math.round(r.soma)})`);
  }
  for (const [k, q] of Object.entries(deUm)) {
    const r = medidas[k]?.rostos;
    if (!r) continue;
    const o = q === 'R' ? 'A' : 'R';
    // e o outro não tapa: ou fica atrás (com a nuca para cá, mais longe) ou de lado
    const tapa = r.dist < 0.75 * r.soma && r[o].olha < 0;
    ok(r[q].naTela && r[q].olha > 0.05 && !tapa, `${rotulo}: ${k}, o rosto ${q === 'R' ? 'dele' : 'dela'} na câmera (olha ${r[q].olha.toFixed(2)}, ${Math.round(r.dist)}/${Math.round(r.soma)} px)`);
  }
  for (const k of deMaos) ok(medidas[k].maosDentro < 0.2, `${rotulo}: ${k}, as mãos de dentro juntas (${medidas[k].maosDentro.toFixed(2)} m)`);
  if (medidas.pirueta) ok(medidas.pirueta.maosDentro < 0.22 && medidas.pirueta.maosFora < 0.22, `${rotulo}: pirueta, as quatro mãos dadas (${medidas.pirueta.maosDentro.toFixed(2)} e ${medidas.pirueta.maosFora.toFixed(2)} m)`);
  if (!soMarcos) {
    ok(nomes.every((k) => k === 'luzes' || medidas[k].acesos >= 6), `${rotulo}: os holofotes acesos a dança inteira`);
    ok(medidas.jurados?.plaquinhas.length === 3, `${rotulo}: as três plaquinhas dos jurados (${medidas.jurados?.plaquinhas.join(', ')})`);
    ok(medidas.jurados && medidas.jurados.acertos[0] > 0.6, `${rotulo}: o brilho da pirueta acertado pelo E (${medidas.jurados?.acertos[0]})`);
    ok(medidas.jurados && medidas.jurados.notas[2] === 6, `${rotulo}: o Rocco dá 6 pelo tombo`);
  }
};

const depois = () => p.evaluate(() => {
  const g = window.jogo;
  const w = g.current.world;
  const d = w.root.userData.dancaNoGelo;
  const sh = w.root.userData.showNoGelo;
  const eu = g.playerPosition();
  return {
    memoria: g.temMemoria('natal-2026-valsa-no-gelo'),
    dancando: d.dancando(),
    acesos: sh.holofotes().filter((h) => h.aceso > 0.01).length,
    solto: !g.player.locked && !g.player.riding && !g.parceiro.riding,
    poseLivre: g.player.rig.emPoseLivre || g.parceiro.rig.emPoseLivre,
    patins: g.player.rig.patinando || g.parceiro.rig.patinando,
    eu: { x: eu.x, z: eu.z },
    plaquinhas: d.plaquinhas().length,
    assistem: d.quemAssiste(),
    pausaDosPatos: d.pausaDosPatos(),
    ocupado: false,
  };
});

if (parte('trava') || parte('volta') || parte('danca') || parte('renan')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  const d0 = await p.evaluate(() => !!window.jogo.current.world.root.userData.dancaNoGelo);
  ok(d0, 'no dia 25: a dança está montada no lago');
}

if (parte('trava')) {
  await p.waitForTimeout(300);
  const antes = await prompt();
  ok(antes && !antes.ligado, `antes do show: o "Dançar no gelo" desligado (${JSON.stringify(antes)})`);
  await p.evaluate((m) => window.jogo.setFlag(m), MEMORIA_DO_SHOW);
  await quadros(4);
  const depoisDoShow = await prompt();
  ok(depoisDoShow?.ligado, 'depois do show: o "Dançar no gelo" no meio do lago');
  for (const q of ['?cena=villa-lobos', '?natal&ate=ceia&cena=villa-lobos']) {
    await abrir(q);
    const tem = await p.evaluate(() => !!window.jogo.current.world.root.userData.dancaNoGelo || window.jogo.current.world.interactables.some((i) => i.id === 'natal:dia:danca-no-gelo'));
    ok(!tem, `${q}: nada da dança`);
  }
  await abrir('?natal&ate=dia&cena=villa-lobos');
}

if (parte('volta')) {
  const fc = await p.evaluate(() => window.jogo.current.world.root.userData.dancaNoGelo.folgaDosCorpos());
  ok(fc.gelo > 0.5 && fc.colisor >= 0.55, `os dois corpos, na dança inteira, em cima do gelo e longe do tronco, da pedra e do taboal (fundura ${fc.gelo.toFixed(2)}, folga ${fc.colisor.toFixed(2)} m)`);
  const v = await p.evaluate(() => {
    const w = window.jogo.current.world;
    const d = w.root.userData.dancaNoGelo;
    const gelo = w.root.getObjectByName('agua-do-lago').userData.geloDoLago;
    const cam = w.root.userData.showNoGelo.camarote;
    const pts = d.volta();
    const c = d.centro;
    let piorGelo = Infinity, piorCamarote = Infinity;
    for (const p of pts) {
      const dx = p.x - c.x, dz = p.z - c.z, l = Math.hypot(dx, dz);
      for (const folga of [-1, 1]) {
        const q = { x: p.x + (dx / l) * folga, z: p.z + (dz / l) * folga };
        piorGelo = Math.min(piorGelo, gelo.fundura(q.x, q.z));
      }
      piorCamarote = Math.min(piorCamarote, Math.hypot(p.x - cam.x, p.z - cam.z));
    }
    return { raio: d.raio, piorGelo, piorCamarote };
  });
  ok(v.piorGelo > 0.1, `a volta inteira em cima do gelo, com 1 m de folga (raio ${v.raio.toFixed(1)} m; a menor fundura: ${v.piorGelo.toFixed(2)})`);
  ok(v.piorCamarote > 2.0, `a volta longe do camarote (${v.piorCamarote.toFixed(2)} m)`);
}

if (parte('danca')) {
  await p.evaluate((m) => window.jogo.setFlag(m), MEMORIA_DO_SHOW);
  await quadros(4);
  const SO_MARCOS = process.env.MARCOS ? process.env.MARCOS.split(',') : null;
  const antes = await depois();
  const r = await dancar('', SO_MARCOS);
  conferirDanca('com o Ari', r, SO_MARCOS);
  await p.waitForTimeout(800);
  const e = await depois();
  ok(!e.patins, 'os patins da dança tirados');
  const iguais = antes.assistem.every((a, i) => a.visivel === e.assistem[i].visivel && a.servindo === e.assistem[i].servindo);
  ok(iguais && !e.pausaDosPatos, `a turma e os patos de volta como estavam (de serviço e visíveis igual a antes; ${antes.assistem.length} bichos)`);
  ok(e.memoria, 'a memória "A valsa no gelo"');
  // o kit cisne de inverno é da dança (pedido do Renan, 2026-12-18): a Valentina entrega por ele, depois dos jurados
  const CISNE = ['capuz-de-cisne-branco', 'capuz-de-cisne-negro', 'vestido-de-cisne-branco', 'vestido-de-cisne-negro', 'asinhas-de-cisne-branco', 'asinhas-de-cisne-negro', 'meia-calca-de-cisne-branca', 'meia-calca-de-cisne-negra', 'botinhas-de-gala-prateadas'];
  const cisne = await p.evaluate((ids) => { const j = window.jogo; const de = (q) => ids.filter((id) => j.wardrobeItems(q).some((i) => i.id === id)).length;
    return { flag: !!j.flag('natal:2026:kit-cisne-de-inverno'), ari: de('ari'), renan: de('renan') }; }, CISNE);
  ok(cisne.flag && cisne.ari === 9 && cisne.renan === 9, `a dança dá o kit cisne de inverno (Ari ${cisne.ari}/9, Renan ${cisne.renan}/9)`);
  const iCisne = r.falas.findIndex((f) => f.includes('figurino do cisne')), iRocco = r.falas.findIndex((f) => f.includes('Pelo tombo'));
  ok(iCisne > iRocco && iRocco >= 0, `a Valentina entrega o cisne depois dos jurados (${iRocco} → ${iCisne})`);
  ok(!e.dancando && e.solto && !e.poseLivre, `tudo de volta: a dupla solta e de pose de sempre (${JSON.stringify({ ...e, assistem: undefined })})`);
  ok(e.acesos === 0 && e.plaquinhas === 0, 'os holofotes apagados e as plaquinhas guardadas');
  const it = await prompt();
  ok(it?.ligado, 'o "Dançar no gelo" de novo');
  await foto('40-depois');
}

if (parte('renan')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  await p.evaluate((m) => window.jogo.setFlag(m), MEMORIA_DO_SHOW);
  await p.keyboard.press('KeyT');
  await p.waitForTimeout(600);
  const quem = await p.evaluate(() => window.jogo.playerName());
  ok(quem === 'Renan', `jogando com o Renan (${quem})`);
  const marcos = ['olhar', 'remada', 'pirueta', 'tombo', 'tchan', 'aviao', 'reverencia'];
  const r = await dancar('renan-', marcos);
  conferirDanca('com o Renan', r, marcos);
  const papeis = await p.evaluate(() => window.jogo.current.world.root.userData.dancaNoGelo.papeis());
  ok(papeis.renan === 'jogador', `os papéis pelo nome: o Renan conduz (${JSON.stringify(papeis)})`);
}

ok(erros.length === 0, `sem erro no console${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`);
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
