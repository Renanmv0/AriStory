/**
 * A APRESENTAÇÃO DAS COELHINHAS NO TABLADO (`docs/NATAL.md` §5.15, pedido do Renan, 2026-12-18): no dia 25, o tablado
 * na praça da roda gigante, as três ensaiando em cima dele o dia inteiro, e o show inteiro com o número do Noel
 * (`eventos/natal/apresentacaoDasCoelhas.ts`; a coreografia é `coreografiaDasCoelhas.ts`, medida sem navegador pelo
 * `scripts/coreografiaDasCoelhas.mjs`).
 *
 *  - SEM: sem o `?natal` e antes do dia 25 (`ate=ceia`), nada de tablado nem de show;
 *  - MUNDO (`?natal&ate=dia`): o tablado com colisor, as três em cima dele (na altura do piso) ensaiando, o Gatito na
 *    frente, o prompt "Ver a dança das irmãs" na frente do tablado, nada de neve em cima dele, o peso e as fotos;
 *  - SHOW: a conversa e a pergunta, e o relógio do show parado em cada momento (`MARCOS_DAS_COELHAS`) e no começo de
 *    cada tomada, com uma foto de cada; as falas na ordem; a memória; e TUDO DE VOLTA (as três ensaiando de novo, o
 *    Noel de volta ao lugar dele, a dupla solta) e o "de novo".
 *
 * Uso: node scripts/natalCoelhas.mjs /tmp/co   (SO=sem|mundo|show; CEL=1 no celular em pé; VEZES=3 acelera;
 *      FILME=1 fotografa o show inteiro de meio em meio segundo, para ver a fluidez)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/co';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO ?? '';
const VEZES = Number(process.env.VEZES ?? 2);
const FILME = process.env.FILME === '1';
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
const estado = () => p.evaluate(() => {
  const g = window.jogo, w = g.current.world;
  const ap = w.root.userData.apresentacaoDasCoelhas;
  const bicho = (et) => {
    // a do tablado (o parque tem outras: o piquenique das irmãs fora do Natal); o Noel e o Gatito, o primeiro
    const t = ap?.tablado;
    const os = w.root.children.filter((c) => c.userData?.peca === et && c.userData?.bicho);
    const o = os.find((c) => t && Math.hypot(c.position.x - t.x, c.position.z - t.z) < 6) ?? os[0];
    return o ? { x: o.position.x, y: o.position.y, z: o.position.z } : null;
  };
  return {
    tem: !!ap,
    tablado: !!w.root.getObjectByName('piso-do-tablado') || !!w.root.children.find((o) => o.userData?.peca === 'tablado-das-coelhas'),
    prompt: w.interactables.some((i) => i.id === 'natal:dia:irmas'),
    ensaiando: ap ? ap.ensaiando() : [],
    luna: bicho('luna'), sol: bicho('sol'), estrella: bicho('estrella'), gatito: bicho('gatito'), noel: bicho('noel'),
    t: ap?.tablado,
  };
});

if (parte('sem')) {
  for (const q of ['?semNatal&cena=villa-lobos', '?natal&ate=ceia&cena=villa-lobos']) {
    await abrir(q);
    const e = await estado();
    ok(!e.tem && !e.tablado && !e.prompt, `${q}: nada do tablado nem do show (gancho ${e.tem}, tablado ${e.tablado}, prompt ${e.prompt})`);
  }
}

if (parte('mundo') || parte('show')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  await p.waitForTimeout(1500);
  const e = await estado();
  ok(e.tem && e.tablado && e.prompt, 'no dia 25: o tablado, o gancho e o prompt "Ver a dança das irmãs"');
  ok(e.ensaiando.length === 3, `as três ensaiando (${e.ensaiando.join(',')})`);
  for (const q of ['luna', 'sol', 'estrella']) {
    const b = e[q];
    const dentro = b && Math.abs(b.x - e.t.x) < e.t.largura / 2 && Math.abs(b.z - e.t.z) < e.t.fundo / 2;
    ok(dentro && b.y >= e.t.altura - 0.02, `a ${q} em cima do tablado, na altura do piso (y ${b?.y.toFixed(2)})`);
  }
  // o colisor: os cantos e o meio do tablado não se pisam; a plateia sim
  const pisa = await p.evaluate(() => {
    const g = window.jogo, w = g.current.world, t = w.root.userData.apresentacaoDasCoelhas.tablado;
    const encosta = (x, z) => w.colliders.some((c) => {
      if (c.kind === 'circle') return Math.hypot(c.x - x, c.z - z) < c.r + 0.42;
      const cs = Math.cos(c.rot), sn = Math.sin(c.rot), dx = x - c.x, dz = z - c.z;
      const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
      return Math.abs(lx) < c.hw + 0.42 && Math.abs(lz) < c.hd + 0.42;
    });
    const pontos = [[0, 0], [2, 1.4], [-2, 1.4], [2, -1.4], [-2, -1.4]];
    const plateia = [[-0.35, 2.78], [0.5, 2.82], [0.5, 2.6]];
    return { tablado: pontos.map(([x, z]) => encosta(t.x + x, t.z + z)), plateia: plateia.map(([x, z]) => encosta(t.x + x, t.z + z)) };
  });
  ok(pisa.tablado.every(Boolean), 'o tablado tem colisor (o meio e os quatro cantos)');
  ok(pisa.plateia.every((b) => !b), `a plateia e o ponto da conversa ficam livres (${pisa.plateia})`);
  // a neve fica fora do tablado
  const neve = await p.evaluate(() => {
    const w = window.jogo.current.world, t = w.root.userData.apresentacaoDasCoelhas.tablado;
    const n = w.root.userData.neveNoParque;
    return n?.alturaDaNeve ? n.alturaDaNeve(t.x, t.z) : null;
  });
  if (neve !== null) ok(neve <= 0.001, `sem neve em cima do tablado (${neve})`);
  // fotos: a isométrica de sempre, girando, e o peso
  await p.evaluate(() => { const t = window.jogo.current.world.root.userData.apresentacaoDasCoelhas.tablado; window.jogo.debugPlace(t.x + 0.5, t.z + 3.1); });
  await p.waitForTimeout(900);
  await foto('00-tablado');
  const peso = await p.evaluate(async () => {
    const ap = window.jogo.current.world.root.userData.apresentacaoDasCoelhas;
    const med = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() =>
      r({ calls: window.jogo.renderer.info.render.calls, tris: window.jogo.renderer.info.render.triangles })))));
    const com = await med();
    ap.pecas.visible = false;
    const sem = await med();
    ap.pecas.visible = true;
    return { com, sem };
  });
  console.log(`  peso perto do tablado: ${peso.com.calls} desenhos, ${peso.com.tris} triângulos (sem o tablado: ${peso.sem.calls}, ${peso.sem.tris})`);
  for (const [i, tecla] of [['1', 'KeyQ'], ['2', 'KeyQ']]) { await p.keyboard.press(tecla); await p.waitForTimeout(700); await foto(`00-tablado-giro${i}`); }
  await p.keyboard.press('KeyR'); await p.keyboard.press('KeyR'); await p.waitForTimeout(700);
  // de perto, para ver o acabamento (o ensaio no meio)
  await p.evaluate(() => {
    const t = window.jogo.current.world.root.userData.apresentacaoDasCoelhas.tablado;
    const V3 = window.jogo.player.position.constructor;
    window.jogo.setCameraOmbro(new V3(t.x + 1.6, 1.6, t.z + 4.2), new V3(t.x, 0.8, t.z - 0.3), 50);
  }).catch(() => {});
  await p.waitForTimeout(600);
  await foto('00-tablado-perto');
  await p.evaluate(() => window.jogo.setCameraOmbro?.(null)).catch(() => {});
}

if (parte('show')) {
  await p.evaluate((v) => { window.jogo.current.world.root.userData.apresentacaoDasCoelhas.ritmo.vezes = v; }, VEZES);
  await p.evaluate(() => {
    const g = window.jogo, it = g.current.world.interactables.find((i) => i.id === 'natal:dia:irmas');
    g.debugPlace(it.x, it.z);
  });
  await p.waitForFunction(() => window.jogo.hot?.id === 'natal:dia:irmas' && !window.jogo.transitioning);
  await p.keyboard.press('KeyE');
  const antes = [];
  for (let i = 0; i < 10; i++) {
    if (await p.evaluate(() => !!document.querySelector('.escolhas.show button'))) break;
    const f = await passarFala();
    if (f) antes.push(f);
  }
  console.log('  antes:', antes.join(' | '));
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  await p.getByRole('button', { name: 'Ver a apresentação' }).click();
  await p.waitForFunction(() => window.jogo.current.world.root.userData.apresentacaoDasCoelhas.tocando());
  const info = await p.evaluate(() => {
    const ap = window.jogo.current.world.root.userData.apresentacaoDasCoelhas;
    return { marcos: ap.marcos, partes: ap.partes, fim: ap.fim };
  });
  // os instantes: os marcos (o de cada enfeite também) e o começo de cada parte, ou o filme inteiro
  let instantes = [];
  if (FILME) for (let t = 0.25; t < info.fim; t += 0.5) instantes.push([`t${t.toFixed(2)}`, t]);
  else {
    for (const [nome, t] of Object.entries(info.marcos)) {
      if (Array.isArray(t)) t.forEach((u, i) => instantes.push([`${nome}${i + 1}`, u]));
      else instantes.push([nome, t]);
    }
    for (const [nome, t] of Object.entries(info.partes)) instantes.push([`parte-${nome}`, t + 0.35]);
    instantes.push(['abertura', 0.8]);
  }
  instantes.sort((a, b) => a[1] - b[1]);
  const SO_MARCOS = process.env.MARCOS ? process.env.MARCOS.split(',') : null;
  if (SO_MARCOS) instantes = instantes.filter(([n]) => SO_MARCOS.includes(n));
  const falas = [];
  let k = 0;
  const medidas = [];
  for (const [nome, t] of instantes) {
    k++;
    await p.evaluate((t) => window.jogo.current.world.root.userData.apresentacaoDasCoelhas.parar(t), t);
    for (;;) {
      const r = await p.evaluate((t) => {
        const ap = window.jogo.current.world.root.userData.apresentacaoDasCoelhas;
        if (document.querySelector('.dialogue.show')) return 'fala';
        if (!ap.tocando()) return 'fim';
        return ap.relogio() >= t - 1e-4 ? 'chegou' : 'andando';
      }, t);
      if (r === 'fala') { const f = await passarFala(); if (f) falas.push(f); continue; }
      if (r === 'andando') { await p.waitForTimeout(120); continue; }
      break;
    }
    const m = await p.evaluate(() => {
      const w = window.jogo.current.world, ap = w.root.userData.apresentacaoDasCoelhas;
      const t = ap.tablado;
      const pos = (et) => { const os = w.root.children.filter((c) => c.userData?.peca === et && c.userData?.bicho); const o = os.find((c) => Math.hypot(c.position.x - t.x, c.position.z - t.z) < 6) ?? os[0]; return o ? [o.position.x, o.position.y, o.position.z] : null; };
      return { C: ap.relogio(), plano: ap.plano(), luna: pos('luna'), sol: pos('sol'), estrella: pos('estrella'), noel: pos('noel') };
    });
    medidas.push(m);
    const fmt = (v) => (v ? `(${v[0].toFixed(1)},${v[1].toFixed(2)},${v[2].toFixed(1)})` : '-');
    console.log(`  ${String(k).padStart(3, '0')} ${nome} C=${m.C.toFixed(2)} plano=${m.plano} noel=${fmt(m.noel)}`);
    await foto(`${String(k).padStart(3, '0')}-${nome}`);
  }
  await p.evaluate(() => window.jogo.current.world.root.userData.apresentacaoDasCoelhas.parar(null));
  for (;;) {
    const r = await p.evaluate(() => (document.querySelector('.dialogue.show') ? 'fala' : window.jogo.player.locked ? 'espera' : 'fim'));
    if (r === 'fala') { const f = await passarFala(); if (f) falas.push(f); continue; }
    if (r === 'espera') { await p.waitForTimeout(200); continue; }
    break;
  }
  console.log('  falas:\n   ' + falas.join('\n   '));
  const ordem = ['voluntário', 'Eu?!', 'Sobe', 'roteiro', 'Não estava', 'onze', 'melhor apresentação', 'primeira fila'].map((t) => falas.findIndex((f) => f.toLowerCase().includes(t.toLowerCase())));
  ok(ordem.every((i, k) => i >= 0 && (k === 0 || i > ordem[k - 1])), `as falas na ordem (${ordem.join(',')})`);
  // o KIT ESTRELA DA PONTA (a escolha do Renan, 2026-12-18): na primeira vez, as três dão o figurino de árvore
  const iPresente = falas.findIndex((f) => f.includes('sobrou figurino')), iObrigado = falas.findIndex((f) => f.includes('Obrigado, meninas'));
  ok(iPresente > ordem[ordem.length - 1] && iObrigado > iPresente, `o presente das três depois da conversa (${iPresente}, ${iObrigado})`);
  const KIT = ['estrela-da-ponta-dourada', 'estrela-da-ponta-prateada', 'arvore-de-natal-verde', 'arvore-de-natal-nevada', 'meias-de-bengala',
    'meias-de-bengala-de-gelo', 'sapatinhos-de-presente', 'sapatinhos-de-presente-de-gelo', 'festao-dourado', 'festao-prateado'];
  const kit = await p.evaluate((ids) => { const j = window.jogo; const de = (q) => ids.filter((id) => j.wardrobeItems(q).some((i) => i.id === id)).length;
    return { flag: !!j.flag('natal:2026:kit-estrela-da-ponta'), ari: de('ari'), renan: de('renan'), anotado: ids.filter((id) => (j.save.premios ?? []).includes(id)).length }; }, KIT);
  ok(kit.flag && kit.ari === 10 && kit.renan === 10 && kit.anotado === 10, `o kit Estrela da ponta (Ari ${kit.ari}/10, Renan ${kit.renan}/10, anotado ${kit.anotado}/10)`);
  // as três sempre em cima do tablado (os pés no piso ou acima) enquanto dançam
  const t = (await estado()).t;
  const fora = medidas.filter((m) => ['luna', 'sol', 'estrella'].some((q) => {
    const v = m[q];
    return !v || Math.abs(v[0] - t.x) > t.largura / 2 || Math.abs(v[2] - t.z) > t.fundo / 2 || v[1] < t.altura - 0.03;
  }));
  ok(fora.length === 0, `as três sempre em cima do tablado (${fora.length} momentos fora)`);
  await p.waitForTimeout(1000);
  const depois = await p.evaluate(() => {
    const g = window.jogo, ap = g.current.world.root.userData.apresentacaoDasCoelhas;
    return { memoria: g.temMemoria('natal-2026-coreografia-das-coelhas'), tocando: ap.tocando(), ensaiando: ap.ensaiando(), solto: !g.player.locked, flag: !!g.flag('natal:dia:falou:irmas') };
  });
  const e2 = await estado();
  ok(depois.memoria, 'a memória "A coreografia de Natal"');
  ok(depois.flag, 'a conversa com as irmãs conta na listinha do dia');
  ok(!depois.tocando && depois.solto, 'o show acabou e a dupla está solta');
  ok(depois.ensaiando.length === 3, `as três ensaiando de novo (${depois.ensaiando.join(',')})`);
  ok(e2.noel && Math.hypot(e2.noel.x - 2.4, e2.noel.z - 3.0) < 4 && e2.noel.y < 0.01, `o Noel de volta ao lugar dele, no chão (${e2.noel && e2.noel.x.toFixed(1)}, ${e2.noel && e2.noel.z.toFixed(1)})`);
  await foto('999-depois');
  // de novo: a pergunta muda
  await p.evaluate(() => { const g = window.jogo, it = g.current.world.interactables.find((i) => i.id === 'natal:dia:irmas'); g.debugPlace(it.x, it.z); });
  await p.waitForFunction(() => window.jogo.hot?.id === 'natal:dia:irmas' && !window.jogo.transitioning);
  await p.keyboard.press('KeyE');
  for (let i = 0; i < 10; i++) { if (await p.evaluate(() => !!document.querySelector('.escolhas.show button'))) break; await passarFala(); }
  await p.waitForFunction(() => (document.querySelector('.dialogue.show .text')?.textContent ?? '').endsWith('?'), null, { timeout: 60000 }).catch(() => {});
  const pergunta = await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent ?? '');
  ok(pergunta.includes('de novo'), `a segunda vez pergunta "de novo" (${pergunta})`);
  await p.getByRole('button', { name: 'Daqui a pouco' }).click();
}

ok(erros.length === 0, `sem erros no console${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`);
await browser.close();
console.log(falhas.length ? `\nFALHOU: ${falhas.length}` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
