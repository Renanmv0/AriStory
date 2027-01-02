/**
 * O CURLING NO RIO CONGELADO (`docs/NATAL.md` §5.12, pedido do Renan, 2026-12-15): no dia 25, o rio atrás da
 * clareira congela, a Josefina, o Rocco e o Cookie levantaram uma cabana com plantinhas na beira, e lá dentro ficam
 * as pedras de curling (`eventos/natal/curlingNoRio.ts`, `eventos/natal/jogoDeCurling.ts`; as regras em
 * `minigames/curling/`, testadas sem navegador pelo `scripts/curling.mjs`).
 *
 *  - SEM: sem o `?natal` e antes do dia 25 (`ate=ceia`), nada do curling (nem pista, nem cabana, nem prompt), e a
 *    Josefina no lugar de sempre;
 *  - MUNDO (`?natal&ate=dia`): a pista, a cabana e o placar; a Josefina na porta da cabana; os dois prompts
 *    (o da pista só depois da cena); a cabana, a largada, a casa e a Josefina alcançáveis andando (busca no
 *    mapa de colisores); o peso na vista da pista e na da cabana;
 *  - CENA: "Ver as pedras de curling" e a cena da PEDRA VIVA marco por marco, com foto (a cabana, a largada, ela
 *    recolhendo, o Rocco agachado, o deslize, o lançamento, o caminho, no botão, tonta, a conversa); as falas na
 *    ordem; a Josefina parando EXATAMENTE no botão; a memória; o "Agora não" devolvendo tudo (a dupla solta na
 *    largada, a Josefina na porta, o Rocco correndo, as estrelinhas apagadas) e o prompt virando "Jogar curling";
 *  - PARTIDA: uma partida inteira pelo E de verdade (o efeito, a mira, a força na marquinha, varrer), dois ends e
 *    o que vier de extra; o placar batendo com o histórico; a conta de partidas e de vitórias; e a volta. O quadro
 *    mais longo da vez do Rocco (a conta do `escolherLance` é síncrona) é medido. VEZES=3 acelera o que anda.
 *  - CELULAR (CEL=1): a mira e a força confirmadas pelo botão de ação do HUD, com o jogador travado.
 *
 * Uso: node scripts/natalCurling.mjs /tmp/cu   (SO=sem|mundo|cena|partida; CEL=1; VEZES=3)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/cu';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
// PARAR=1: joga um end só e escolhe "Parar por aqui" (o celular faz assim, pela metade do tempo)
const PARAR = !!process.env.PARAR;
const SO = process.env.SO ?? '';
const VEZES = Number(process.env.VEZES ?? 3);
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
p.setDefaultTimeout(600000);
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const sufixo = CEL ? '-cel' : '';
const SAVE = 'aristory.save.v1.natal-2026';
// a pista no gramado da beira do rio (`eventos/natal/curlingNoRio.ts`: CURLING.cx e CURLING.z0)
const CX = -52.2, Z0 = 6.2;
// a Josefina na porta da cabana (`JOSEFINA_NA_CABANA`, com a cabana em CURLING.cabana = -49.2, -3.5)
const JO_NA_PORTA = { x: -46.25, z: -5.05 };
const MEMORIA = 'natal:dia:curling:pedra-viva';
const abrir = async (q) => {
  if (p.url().startsWith(BASE)) await p.evaluate((k) => localStorage.removeItem(k), SAVE);
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(900);
};
const quadros = (n = 3) => p.evaluate((n) => new Promise((r) => {
  let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
}), n);
const foto = async (nome) => { await quadros(4); await p.screenshot({ path: `${OUT}/${nome}${sufixo}.png` }); };
const jogo = (fn, arg) => p.evaluate(fn, arg);
const pausar = (sim) => jogo((s) => { window.jogo.current.world.root.userData.jogoDeCurling.ritmo.pausa = s; }, sim);
const ritmo = (v) => jogo((v) => { const c = window.jogo.current.world.root.userData.jogoDeCurling; if (c) c.ritmo.vezes = v; }, v);
const peso = () => jogo(() => ({ calls: window.jogo.renderer.info.render.calls, tris: window.jogo.renderer.info.render.triangles }));
/** a fala aberta, esperando ela terminar de ser escrita; fecha e devolve "quem: texto" */
const passarFala = async (antesDeFechar) => {
  let antes = '', iguais = 0;
  for (let i = 0; i < 40 && iguais < 2; i++) {
    await p.waitForTimeout(250);
    const agora = await jogo(() => document.querySelector('.dialogue.show .text')?.textContent ?? '');
    iguais = agora && agora === antes ? iguais + 1 : 0;
    antes = agora;
  }
  if (antesDeFechar) await antesDeFechar(await jogo(() => document.querySelector('.dialogue.show .who')?.textContent ?? ''));
  const f = await jogo(() => {
    const d = document.querySelector('.dialogue.show');
    if (!d || document.querySelector('.escolhas.show button')) return null;
    const r = `${d.querySelector('.who')?.textContent ?? ''}: ${d.querySelector('.text')?.textContent ?? ''}`;
    d.click();
    return r;
  });
  await p.waitForTimeout(200);
  await jogo((f) => {
    const d = document.querySelector('.dialogue.show');
    if (d && f && f.endsWith(d.querySelector('.text')?.textContent ?? '\u0000') && !document.querySelector('.escolhas.show button')) d.click();
  }, f);
  await p.waitForTimeout(200);
  return f;
};
const escolhas = () => jogo(() => [...document.querySelectorAll('.escolhas.show button')].map((b) => b.textContent));
const escolher = (nome) => p.locator('.escolhas.show button', { hasText: nome }).first().click();
const temFala = () => jogo(() => !!document.querySelector('.dialogue.show'));
/** aperta o E (ou, no celular, toca o botão de ação do HUD) */
const acao = async () => {
  if (CEL) await p.locator('.action-btn').tap();
  else await p.keyboard.press('KeyE');
};
const curling = () => jogo(() => {
  const c = window.jogo.current.world.root.userData.jogoDeCurling;
  const pa = c.partida();
  const v = pa && pa.vez();
  return {
    marco: c.marco(), fase: c.fase(), plano: c.plano(), tocando: c.tocando(), barra: c.barra(), forca: c.forca(), alvo: c.marcaDaCasa,
    varrida: c.varrida(), jo: c.josefina(), ro: c.rocco(),
    placar: pa ? { ...pa.placar } : null, end: pa ? pa.end : 0, vez: v ? `${v.time}${v.n}` : 'fim',
  };
});
const irAoPrompt = async (qual, id) => {
  await jogo((q) => { const g = window.jogo; const c = g.current.world.root.userData.jogoDeCurling; const pt = c.prompts[q]; g.debugPlace(pt.x + (q === 'prateleira' ? 0.6 : 0), pt.z); }, qual);
  await p.waitForFunction((id) => window.jogo.hot?.id === id && !window.jogo.transitioning, id, { timeout: 15000 }).catch(() => {});
  return jogo(() => ({ id: window.jogo.hot?.id ?? null, label: window.jogo.hot?.label ?? null }));
};

// ============================================================ SEM
if (parte('sem')) {
  for (const q of ['?semNatal&cena=villa-lobos', '?natal&ate=ceia&cena=villa-lobos']) {
    await abrir(q);
    const e = await jogo(() => {
      const w = window.jogo.current.world;
      return {
        gancho: !!w.root.userData.jogoDeCurling,
        pista: !!w.root.getObjectByName('pista-de-curling'),
        prompt: w.interactables.some((i) => String(i.id).startsWith('natal:dia:curling')),
      };
    });
    ok(!e.gancho && !e.pista && !e.prompt, `${q}: nada do curling (gancho ${e.gancho}, pista ${e.pista}, prompt ${e.prompt})`);
    ok(!(await jogo(() => !!window.jogo.current.world.root.userData.cabanaDoCurling)), `${q}: sem a cabana (ela é levantada no dia 25)`);
  }
  // depois do Natal a cabana FICA na beira do rio, sem a neve e sem os enfeites (pedido do Renan, 2026-12-16)
  await abrir('?natal&ate=fim&cena=villa-lobos');
  const f = await jogo(() => {
    const w = window.jogo.current.world;
    const cab = w.root.userData.cabanaDoCurling;
    let neve = 0;
    cab?.cabana.group.traverse((o) => { if (['pingentes-da-cabana', 'guirlanda-da-cabana', 'enfeites-do-pinheirinho'].includes(o.name)) neve++; });
    return {
      cabana: !!cab, neve, pedras: cab?.pedras.quantas ?? 0,
      pista: !!w.root.getObjectByName('pista-de-curling'),
      prompt: w.interactables.some((i) => String(i.id).startsWith('natal:dia:curling')),
    };
  });
  ok(f.cabana && f.neve === 0 && f.pedras === 8, `depois do Natal: a cabana na beira, sem enfeite de Natal, com as ${f.pedras} pedras na prateleira`);
  ok(!f.pista && !f.prompt, `depois do Natal: sem pista e sem prompt (pista ${f.pista}, prompt ${f.prompt})`);
}

// ============================================================ MUNDO
if (parte('mundo')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  const m = await jogo(([CX, Z0, JO]) => {
    const g = window.jogo;
    const w = g.current.world;
    const c = w.root.userData.jogoDeCurling;
    const mundo = w.root.userData.curling;
    const ids = w.interactables.filter((i) => String(i.id).startsWith('natal:dia:curling'));
    const jo = w.root.getObjectByName('josefina') ?? null;
    // a busca no mapa: da borda leste do recorte, andando, até cada ponto que importa
    const cols = w.colliders, bd = w.bounds, R = 0.42;
    const encosta = (x, z) => {
      if (x < bd.minX + R || x > bd.maxX - R || z < bd.minZ + R || z > bd.maxZ - R) return true;
      for (const k of cols) {
        if (k.kind === 'circle') { if (Math.hypot(x - k.x, z - k.z) < R + k.r) return true; continue; }
        const cs = Math.cos(-k.rot), sn = Math.sin(-k.rot), rx = x - k.x, rz = z - k.z;
        const lx = rx * cs - rz * sn, lz = rx * sn + rz * cs;
        const dx = lx - Math.max(-k.hw, Math.min(k.hw, lx)), dz = lz - Math.max(-k.hd, Math.min(k.hd, lz));
        if (dx * dx + dz * dz < R * R) return true;
      }
      return false;
    };
    const X0 = -80, X1 = -15, ZA = -15, Z1 = 35, S = 0.3;
    const NX = Math.round((X1 - X0) / S), NZ = Math.round((Z1 - ZA) / S);
    const livre = new Uint8Array(NX * NZ), vis = new Uint8Array(NX * NZ);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) livre[i * NZ + j] = encosta(X0 + i * S, ZA + j * S) ? 0 : 1;
    const fila = [];
    for (let j = 0; j < NZ; j++) { const k = (NX - 1) * NZ + j; if (livre[k]) { vis[k] = 1; fila.push(k); } }
    while (fila.length) {
      const k = fila.pop(); const i = Math.floor(k / NZ), j = k % NZ;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + a, jj = j + b;
        if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue;
        const kk = ii * NZ + jj;
        if (livre[kk] && !vis[kk]) { vis[kk] = 1; fila.push(kk); }
      }
    }
    const perto = (x, z) => {
      // o ponto livre mais perto (até 1 m): o prompt é um raio, e a dupla chega pela beira dele
      let melhor = null;
      for (let di = -3; di <= 3; di++) for (let dj = -3; dj <= 3; dj++) {
        const i = Math.round((x - X0) / S) + di, j = Math.round((z - ZA) / S) + dj;
        if (i < 0 || j < 0 || i >= NX || j >= NZ) continue;
        const k = i * NZ + j;
        const d = Math.hypot(di * S, dj * S);
        if (livre[k] && vis[k] && (!melhor || d < melhor)) melhor = d;
      }
      return melhor;
    };
    const jp = c.josefina();
    return {
      gancho: !!c,
      pista: !!w.root.getObjectByName('pista-de-curling'),
      borda: !!w.root.getObjectByName('borda-da-pista'),
      cabana: !!mundo,
      ids: ids.map((i) => ({ id: i.id, label: i.label, ligado: i.enabled })),
      alcance: {
        prateleira: perto(c.prompts.prateleira.x, c.prompts.prateleira.z),
        largada: perto(c.prompts.largada.x, c.prompts.largada.z),
        casa: perto(CX + 2.9, Z0 + 17),
        josefina: perto(CX - jp.x, Z0 + jp.s),
      },
      josefinaNaPorta: Math.hypot(CX - jp.x - JO.x, Z0 + jp.s - JO.z) < 0.6,
      temJo: !!jo,
    };
  }, [CX, Z0, JO_NA_PORTA]);
  ok(m.gancho && m.pista && m.borda && m.cabana, `no dia 25: a pista, a borda, a cabana e o gancho (${m.pista}, ${m.borda}, ${m.cabana}, ${m.gancho})`);
  const pr = m.ids.find((i) => i.id === 'natal:dia:curling');
  const pp = m.ids.find((i) => i.id === 'natal:dia:curling-na-pista');
  ok(pr && pr.ligado && pr.label === 'Ver as pedras de curling', `o prompt da cabana ligado: "${pr?.label}"`);
  ok(pp && !pp.ligado, 'o prompt da pista desligado antes da cena');
  ok(m.josefinaNaPorta, 'a Josefina na porta da cabana');
  for (const [n, d] of Object.entries(m.alcance)) ok(d !== null && d < 0.9, `alcançável andando: ${n} (${d === null ? 'não' : `${d.toFixed(2)} m`})`);
  // as fotos e o peso: a isométrica da pista e a da cabana
  await jogo(() => window.jogo.debugPlace(-60.5, 9));
  await p.waitForTimeout(1200);
  await foto('00-pista');
  const pPista = await peso();
  await jogo(() => window.jogo.debugPlace(-47.2, -1.6));
  await p.waitForTimeout(1200);
  await foto('00-cabana-fora');
  const pFora = await peso();
  const c = await irAoPrompt('prateleira', 'natal:dia:curling');
  await p.waitForTimeout(1200);
  await foto('00-cabana-dentro');
  const pDentro = await peso();
  ok(c.id === 'natal:dia:curling', `de pé na prateleira, o prompt é o das pedras (${c.id})`);
  console.log(`  peso: pista ${pPista.calls}/${pPista.tris}, cabana de fora ${pFora.calls}/${pFora.tris}, de dentro ${pDentro.calls}/${pDentro.tris}`);
}

// ============================================================ CENA
const MARCOS = ['cabana', 'largada', 'recolhe', 'agacha', 'desliza', 'solta', 'botao', 'tonta', 'conversa'];
if (parte('cena')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  await ritmo(1);
  const h = await irAoPrompt('prateleira', 'natal:dia:curling');
  ok(h.id === 'natal:dia:curling', `o prompt "${h.label}"`);
  await acao();
  const vistos = [];
  const falas = [];
  const fotoDoCaminho = [5, 10, 14.5];
  let caminho = 0, pendente = null, tontaFoto = false;
  let fim = null;
  for (let volta = 0; volta < 4000; volta++) {
    const st = await curling();
    if (st.marco && !vistos.includes(st.marco)) {
      vistos.push(st.marco);
      const n = String(MARCOS.indexOf(st.marco) + 1).padStart(2, '0');
      // os marcos de conversa abrem no escuro: a foto é na primeira fala
      if (['cabana', 'largada', 'conversa'].includes(st.marco)) pendente = `${n}-${st.marco}`;
      else if (st.marco !== 'tonta') { await pausar(true); await foto(`${n}-${st.marco}`); await pausar(false); }
      console.log(`  ${n} ${st.marco}: Josefina (${st.jo.x.toFixed(2)}, ${st.jo.s.toFixed(2)}) recolhida ${st.jo.recolhe.toFixed(2)}, Rocco (${st.ro.x.toFixed(2)}, ${st.ro.s.toFixed(2)})`);
    }
    if (st.marco === 'solta' && caminho < fotoDoCaminho.length && st.jo.s > fotoDoCaminho[caminho]) {
      await pausar(true); await foto(`06-caminho-${caminho + 1}`); await pausar(false);
      caminho++;
    }
    if (st.marco === 'tonta' && !tontaFoto && st.jo.recolhe < 0.03) {
      tontaFoto = true;
      await pausar(true);
      const estrelas = await jogo(() => window.jogo.current.world.root.getObjectByName('curling:estrelinhas').visible);
      ok(estrelas, 'tonta: as estrelinhas rodando');
      await foto('08-tonta');
      await pausar(false);
    }
    if (st.marco === 'botao' && !fim) fim = st.jo;
    const esc = await escolhas();
    if (esc.length) {
      await foto('10-pergunta');
      ok(esc.includes('Bora jogar!') && esc.includes('Agora não'), `a pergunta no fim: ${esc.join(' / ')}`);
      await escolher('Agora não');
      break;
    }
    if (await temFala()) {
      if (pendente) { await p.waitForTimeout(700); await foto(pendente); pendente = null; }
      const f = await passarFala();
      if (f) falas.push(f);
      continue;
    }
    await p.waitForTimeout(60);
  }
  console.log('  falas:\n   ' + falas.join('\n   '));
  ok(MARCOS.every((m, i) => vistos[i] === m), `os marcos na ordem (${vistos.join(', ')})`);
  ok(fim && Math.abs(fim.x) < 1e-3 && Math.abs(fim.s - 17) < 1e-3, `a Josefina para EXATAMENTE no botão (${fim?.x.toFixed(4)}, ${fim?.s.toFixed(4)})`);
  const ordem = ['acharam a nossa cabana', 'ROCCOOO', 'Até que enfim', 'a pedra sou eu', 'no botão', 'NO MEIO', 'Topam'].map((t) => falas.findIndex((f) => f.includes(t)));
  ok(ordem.every((i, k) => i >= 0 && (k === 0 || i > ordem[k - 1])), `as falas na ordem (${ordem.join(',')})`);
  ok(falas.filter((f) => f.startsWith('Ari:')).length >= 2 && falas.some((f) => f.startsWith('Renan:')), 'o Ari e o Renan falam pelo nome fixo');
  // o "Agora não": tudo de volta
  await p.waitForFunction(() => !window.jogo.current.world.root.userData.jogoDeCurling.tocando() && !window.jogo.player.locked);
  await p.waitForTimeout(1500);
  const d = await jogo(() => {
    const g = window.jogo;
    const w = g.current.world;
    const c = w.root.userData.jogoDeCurling;
    const e = g.playerPosition(), o = g.companionPosition();
    const jo = c.josefina();
    return {
      memoria: g.flag('natal:dia:curling:pedra-viva'),
      lembra: g.temMemoria ? g.temMemoria('natal:dia:curling:pedra-viva') : null,
      solto: !g.player.locked,
      eu: { x: e.x, z: e.z }, ele: { x: o.x, z: o.z },
      jo,
      estrelas: w.root.getObjectByName('curling:estrelinhas').visible,
      ids: w.interactables.filter((i) => String(i.id).startsWith('natal:dia:curling')).map((i) => ({ id: i.id, label: i.label, ligado: i.enabled })),
    };
  });
  ok(d.memoria, 'a memória "A pedra viva"');
  ok(d.solto, 'a dupla solta no fim');
  ok(Math.abs(d.eu.x - CX) < 1.2 && Math.abs(d.eu.z - (Z0 - 0.9)) < 0.6, `quem joga solto na largada (${d.eu.x.toFixed(2)}, ${d.eu.z.toFixed(2)})`);
  ok(Math.hypot(CX - d.jo.x - JO_NA_PORTA.x, Z0 + d.jo.s - JO_NA_PORTA.z) < 0.6 && d.jo.recolhe === 0, 'a Josefina de volta na porta, de cabeça para fora');
  ok(!d.estrelas, 'as estrelinhas apagadas');
  const pr = d.ids.find((i) => i.id === 'natal:dia:curling'), pp = d.ids.find((i) => i.id === 'natal:dia:curling-na-pista');
  ok(pr?.label === 'Jogar curling' && pr.ligado && pp?.ligado, `depois da cena os dois prompts são "Jogar curling" (${pr?.label}, ${pp?.ligado})`);
  await foto('11-depois');
}

// ============================================================ PARTIDA
if (parte('partida')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  await jogo((m) => window.jogo.setFlag(m), MEMORIA);
  await p.waitForTimeout(300);
  const h = await irAoPrompt('largada', 'natal:dia:curling-na-pista');
  ok(h.id === 'natal:dia:curling-na-pista', `na largada, o prompt "${h.label}"`);
  await jogo(() => {
    window.__maior = { rocco: 0, outro: 0 };
    window.__forca = { ativo: false, travada: false };
    let ult = performance.now();
    const f = () => {
      const t = performance.now();
      const c = window.jogo.current.world.root.userData.jogoDeCurling;
      // a força na marquinha: longe dela o relógio normal, perto devagar, e na janela PARADO (o E chega depois)
      const fz = window.__forca;
      if (c && fz.ativo && !fz.travada && c.fase() === 'forca') {
        const b = c.barra(), d = Math.abs(b - c.marcaDaCasa);
        if (d < 0.01 && b > 0.1) { c.ritmo.vezes = 0; fz.travada = true; } else c.ritmo.vezes = d < 0.1 ? 0.1 : 1;
      }
      const k = c && c.fase() === 'rocco' ? 'rocco' : 'outro';
      window.__maior[k] = Math.max(window.__maior[k], t - ult);
      ult = t;
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  await acao();
  let lances = 0, comecou = false, giro = 0, varridas = 0, efeito = 'direita';
  const fotos = new Set();
  const forcas = [];
  // onde cada pedra da dupla parou: a força na marquinha, e varrendo só em duas das oito (quem joga direito varre a
  // pedra que fica curta; a marquinha já leva até o meio sem varrer)
  const paradas = [];
  const falasDaPartida = [];
  let minha = null;
  let apertouNa = '';
  const varreEsta = (n) => n === 3 || n === 7;
  // a trava: se nada muda (fase, barra, placar, lances, falas) por 3 minutos, o teste para e mostra onde ficou
  let assinatura = '', desde = Date.now(), travou = null;
  // a torcida (as irmãs, o Gatito e o Walter): quantas vezes ela estava lá enquanto uma pedra andava
  let torcidaNoLance = 0, lancesVistos = 0;
  for (let volta = 0; volta < 40000; volta++) {
    const st = await curling();
    if (st.tocando) comecou = true;
    if (st.fase === 'viagem') {
      lancesVistos++;
      if (await jogo(() => window.jogo.current.world.root.userData.jogoDeCurling.torcida()?.presente)) torcidaNoLance++;
    }
    const agora = JSON.stringify([st.fase, st.barra, st.placar, st.vez, lances, falasDaPartida.length, varridas]);
    if (agora !== assinatura) { assinatura = agora; desde = Date.now(); }
    else if (Date.now() - desde > 180000) { travou = { ...st, forca: await jogo(() => window.__forca) }; break; }
    if (minha && st.fase !== 'viagem' && st.fase !== 'desliza' && st.fase !== 'forca') {
      const pd = await jogo((n) => {
        const pa = window.jogo.current.world.root.userData.jogoDeCurling.partida();
        const q = pa.gelo.pedras.find((x) => x.time === 'nos' && x.n === n);
        // por que saiu: o evento do gelo e onde ela estava (o espião do passo, abaixo)
        const ev = q && (window.__eventosDoCurling || []).filter((e) => (e.tipo === 'fora' && e.pedra === q.id) || (e.tipo === 'batida' && (e.a === q.id || e.b === q.id)));
        const ultimo = q && window.__rastroDoCurling?.[q.id];
        return q ? { x: q.x, s: q.s, fora: q.fora, por: ev.map((e) => e.tipo === 'fora' ? `fora:${e.por}` : 'batida').join(','), ultimo } : null;
      }, minha.n);
      // a força que o jogo usou de verdade (a barra fica parada onde o E a pegou)
      forcas.push(st.forca);
      paradas.push({ ...minha, ...pd, forca: st.forca });
      minha = null;
    }
    if (comecou && !st.tocando && !(await temFala())) break;
    // acelera só o que anda sozinho (a mira e a força são no tempo de quem joga)
    if (st.fase !== 'forca') await ritmo(['viagem', 'desliza', 'rocco', 'parou', 'abertura', 'fim'].includes(st.fase) ? VEZES : 1);
    const esc = await escolhas();
    if (esc.length) {
      // as três em rodízio: direita, esquerda e reta (sem efeito, pedido do Renan)
      if (esc[0].includes('Para a direita')) {
        ok(giro > 0 || esc.some((e) => e.includes('Reta, sem efeito')), `o efeito tem a opção reta (${esc.join(' · ')})`);
        const qual = esc[giro++ % 3];
        efeito = qual.includes('Reta') ? 'reta' : qual.includes('esquerda') ? 'esquerda' : 'direita';
        await escolher(qual);
        continue;
      }
      if (esc.includes('Próximo end')) { await foto(`p-fim-do-end-${st.end}`); await escolher(PARAR ? 'Parar por aqui' : 'Próximo end'); continue; }
      await escolher(esc[0]);
      continue;
    }
    // a torcida falando: uma foto de cada um, com o relógio da cena parado (a câmera já chegou nele)
    const fotoDaTorcida = async (quem) => {
      if (!['Luna', 'Sol', 'Estrella', 'Gatito', 'Walter'].includes(quem)) return;
      const n = `torcida-${quem}-${st.fase}`;
      if (fotos.has(n)) return;
      fotos.add(n);
      await p.waitForTimeout(1200);
      await foto(`p-${n}`);
    };
    if (await temFala()) { const f = await passarFala(fotoDaTorcida); if (f) {
      console.log(`  ${f}`);
      // a máquina de escrever lenta (Swiftshader) pode entregar a fala pela metade e depois inteira: vale uma
      const ant = falasDaPartida.at(-1);
      if (ant && f.startsWith(ant)) falasDaPartida[falasDaPartida.length - 1] = f; else falasDaPartida.push(f);
    } continue; }
    // a torcida reagindo à pedra que parou (o segundo na casa): o grito em balão e o gesto, uma foto de cada time
    if (st.fase === 'parou' && st.tocando) {
      const n = `reacao-${st.vez === 'nos' ? 'eles' : 'nos'}`;
      if (!fotos.has(n)) { fotos.add(n); await pausar(true); await p.waitForTimeout(900); await foto(`p-07-${n}`); await pausar(false); }
    }
    if (st.fase === 'mira') {
      if (!fotos.has('mira-' + efeito)) { fotos.add('mira-' + efeito); await p.waitForTimeout(900); await foto(efeito === 'reta' ? 'p-01-mira-reta' : 'p-01-mira'); }
      if (!CEL && efeito !== 'reta') { await p.keyboard.down(lances % 2 ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(180); await p.keyboard.up(lances % 2 ? 'ArrowLeft' : 'ArrowRight'); }
      await acao();
      // até a fase virar: com um quadro de mais de um segundo, o teste via 'mira' de novo e apertava outro E, que caía
      // na força (a pedra de 0,05 que nem passava da linha vermelha)
      for (let i = 0; i < 400 && (await curling()).fase === 'mira'; i++) await p.waitForTimeout(150);
      continue;
    }
    if (st.fase === 'forca') {
      if (!fotos.has('forca')) { fotos.add('forca'); await foto('p-02-forca'); }
      // A barra para na marquinha DENTRO da página (o gancho de cada quadro, acima: perto dela o relógio anda devagar,
      // e na janela ele para) — ler a barra daqui e apertar depois não dá: no Chromium sem placa um quadro passa de um
      // segundo, e a barra de verdade já estava longe da que o teste leu. Parada, o E chega a qualquer hora.
      const chave = `${st.end}-${st.vez}`;
      if (apertouNa === chave) { await p.waitForTimeout(150); continue; } // lançada: o agachar ainda é a fase da força
      const f = await jogo(() => window.__forca);
      if (!f.travada) { if (!f.ativo) await jogo(() => { window.__forca.ativo = true; }); await p.waitForTimeout(80); continue; }
      await acao();
      await quadros(2);
      const b1 = (await curling()).barra;
      await jogo(() => { window.__forca.ativo = false; window.__forca.travada = false; window.jogo.current.world.root.userData.jogoDeCurling.ritmo.vezes = 1; });
      await quadros(3);
      const b2 = (await curling()).barra;
      // a barra continuou andando: o E não chegou ao jogo (o gancho trava de novo na próxima passada)
      if (Math.abs(b2 - b1) > 1e-6) continue;
      apertouNa = chave;
      {
        minha = { n: Number(st.vez.slice(3)), varreu: varreEsta(lances), efeito };
        // o espião: guarda os eventos do gelo de CADA lance e o último lugar de cada pedra antes de sair
        await jogo(() => {
          window.__eventosDoCurling = [];
          const pa = window.jogo.current.world.root.userData.jogoDeCurling.partida();
          if (pa.__espiao) return;
          pa.__espiao = true;
          window.__rastroDoCurling = {};
          const passo = pa.passo.bind(pa);
          pa.passo = (dt) => {
            for (const q of pa.gelo.pedras) if (!q.fora) window.__rastroDoCurling[q.id] = { x: +q.x.toFixed(2), s: +q.s.toFixed(2), vx: +q.vx.toFixed(2), vs: +q.vs.toFixed(2) };
            const ev = passo(dt);
            window.__eventosDoCurling.push(...ev);
            return ev;
          };
        });
        lances++;
      }
      continue;
    }
    if (st.fase === 'desliza' && st.vez.startsWith('nos') && !fotos.has('desliza')) { fotos.add('desliza'); await pausar(true); await foto('p-03-desliza'); await pausar(false); }
    if (st.fase === 'viagem') {
      if (!fotos.has(`viagem-${st.vez}`) && fotos.size < 12) { fotos.add(`viagem-${st.vez}`); await p.waitForTimeout(500); await pausar(true); await foto(`p-04-viagem-${st.vez}`); await pausar(false); }
      if (minha?.varreu) { await acao(); varridas++; }
      await p.waitForTimeout(150);
      continue;
    }
    if (st.fase === 'rocco' && !fotos.has(`rocco-${st.end}`)) { fotos.add(`rocco-${st.end}`); await foto(`p-05-rocco-e${st.end}`); }
    await p.waitForTimeout(80);
  }
  await p.waitForTimeout(1500);
  const r = await jogo(() => {
    const g = window.jogo;
    const c = g.current.world.root.userData.jogoDeCurling;
    const pa = c.partida();
    const e = g.playerPosition();
    return {
      acabou: pa ? pa.acabou : false, vencedor: pa ? pa.vencedor() : null,
      placar: pa ? { ...pa.placar } : null, historico: pa ? pa.historico.map((h) => ({ ...h })) : [],
      partidas: g.stat('natal.curling.partidas'), vitorias: g.stat('natal.curling.vitorias'),
      campeoes: g.flag('natal:dia:curling:campeoes'),
      uniforme: (() => { const ids = ['gorro-da-cabana-vermelho', 'gorro-da-cabana-verde', 'sueter-da-cabana-vermelho', 'sueter-da-cabana-verde', 'calca-de-curling-vermelha', 'calca-de-curling-verde', 'sapatos-de-curling'];
        const de = (q) => ids.filter((id) => g.wardrobeItems(q).some((i) => i.id === id)).length;
        return { flag: !!g.flag('natal:2026:uniforme-da-cabana'), ari: de('ari'), renan: de('renan'), premios: ids.filter((id) => (g.save.premios ?? []).includes(id)).length }; })(),
      solto: !g.player.locked, eu: { x: e.x, z: e.z }, maior: window.__maior,
      pedrasNoGelo: c.tocando(),
      torcida: c.torcida(),
      // onde a Luna está depois (de volta à praça da roda, longe do rio)
      luna: (() => { let o = null; g.current.world.root.traverse((x) => { if (!o && x.userData.peca === 'luna') o = x; }); return o ? { x: o.position.x, z: o.position.z, visivel: o.visible } : null; })(),
    };
  });
  console.log(`  partida: ${JSON.stringify(r.placar)} em ${r.historico.length} ends (${r.historico.map((h) => `${h.time}:${h.pontos}`).join(', ')}), vencedor ${r.vencedor}; ${lances} lances da dupla, ${varridas} varridas`);
  ok(!travou, `a partida não travou${travou ? `: ${JSON.stringify(travou)}` : ''}`);
  if (PARAR) {
    ok(!r.acabou && r.historico.length === 1, `parada por aqui depois do primeiro end (${r.historico.length} end)`);
    ok(falasDaPartida.some((f) => f.includes('a gente termina outra hora')), 'o Rocco aceita parar');
  } else ok(r.acabou, 'a partida acabou');
  const fmt = (q) => `${q.efeito}, força ${q.forca?.toFixed(3)}, ${q.varreu ? 'varrida' : 'sem varrer'}: ${q.fora ? `fora (${q.por}; antes ${JSON.stringify(q.ultimo)})` : `s ${q.s.toFixed(2)} x ${q.x.toFixed(2)}${q.por ? ` (${q.por})` : ''}`}`;
  console.log('  as pedras da dupla:\n   ' + paradas.map(fmt).join('\n   '));
  // na marquinha e sem varrer, a pedra para perto da casa (entre a hog line e o fundo: em jogo) — só as que não
  // bateram em nada (desviada por outra pedra, ela para onde a batida mandar)
  // a reta não curva: sem batida, ela para no meio da pista (a mira do teste é a do meio)
  const retas = paradas.filter((q) => q.efeito === 'reta' && !q.fora && !(q.por ?? '').includes('batida'));
  const tortas = paradas.filter((q) => q.efeito !== 'reta' && !q.fora && !(q.por ?? '').includes('batida'));
  ok(paradas.some((q) => q.efeito === 'reta'), 'a dupla jogou pedra reta');
  // a reta vai com a mira no meio (o teste não mexe nela), então para no meio; a de efeito curva (e a mira mexida)
  ok(retas.every((q) => Math.abs(q.x) < 0.05),
    `a reta para no meio (retas ${retas.map((q) => q.x.toFixed(2)).join(', ') || '—'}; com efeito ${tortas.map((q) => q.x.toFixed(2)).join(', ') || '—'})`);
  const semVarrer = paradas.filter((q) => !q.varreu && !q.fora && !(q.por ?? '').includes('batida'));
  const limpas = paradas.filter((q) => !q.varreu && !(q.por ?? '').includes('batida'));
  ok(limpas.length >= 1 && semVarrer.length === limpas.length && semVarrer.every((q) => q.s > 14.5 && q.s < 19.5),
    `na marquinha e sem varrer, a pedra chega perto da casa (${semVarrer.map((q) => q.s.toFixed(1)).join(', ')})`);
  ok(falasDaPartida.filter((f) => f.includes('Primeiro o efeito')).length === 1, 'a explicação da mira e da força uma vez só');
  ok(varridas > 0, `a dupla varreu (${varridas} toques)`);
  const soma = { nos: 0, eles: 0 };
  for (const h of r.historico) if (h.time) soma[h.time] += h.pontos;
  ok(soma.nos === r.placar.nos && soma.eles === r.placar.eles, 'o placar bate com o histórico dos ends');
  if (!PARAR) ok(r.historico.length >= 2, `pelo menos dois ends (${r.historico.length})`);
  ok(lances === 4 * r.historico.length, `a dupla lançou as quatro pedras dela por end (${lances} em ${r.historico.length})`);
  ok(forcas.length === lances && forcas.every((f) => Math.abs(f - 0.365) < 0.02), `cada força usada perto da marquinha (${forcas.map((f) => f.toFixed(3)).join(', ')})`);
  ok(r.partidas === 1, `a conta de partidas (${r.partidas})`);
  ok(r.vencedor !== 'nos' || (r.vitorias === 1 && r.campeoes), `a vitória contada e a memória (${r.vitorias}, ${r.campeoes})`);
  // o PRÊMIO da primeira vitória: o uniforme da Cabana (as duas versões) no guarda-roupa dos dois; perdendo, nada
  const u = r.uniforme;
  if (r.vencedor === 'nos') ok(u.flag && u.ari === 7 && u.renan === 7 && u.premios === 7, `ganhando, o uniforme da Cabana no guarda-roupa dos dois (Ari ${u.ari}/7, Renan ${u.renan}/7, anotado ${u.premios}/7)`);
  else ok(!u.flag && u.ari === 0 && u.renan === 0, `sem vitória, nada de uniforme (${u.ari}, ${u.renan})`);
  ok(r.solto, 'a dupla solta no fim da partida');
  // a torcida (pedido do Renan: "mais personagens em volta torcendo e comentando")
  const tor = r.torcida;
  console.log(`  torcida: ${tor?.comentarios.length} comentários, ${tor?.gritos.length} gritos; ex.: ${tor?.comentarios.slice(0, 3).join(' | ')}`);
  ok(lancesVistos > 0 && torcidaNoLance === lancesVistos, `a torcida atrás da casa em todo lance (${torcidaNoLance} de ${lancesVistos} quadros)`);
  ok(tor && tor.comentarios.length >= 2 * lances, `um comentário por pedra, da dupla e da Cabana (${tor?.comentarios.length} para ${2 * lances})`);
  ok(tor && tor.gritos.length >= lances, `os gritos em balão (${tor?.gritos.length})`);
  ok(!varridas || tor.gritos.some((x) => /VARRE|MAIS!|VAI!/.test(x)), 'o "VARRE!" da torcida quando a dupla varre');
  ok(tor && !tor.presente && r.luna && Math.hypot(r.luna.x - CX, r.luna.z - (Z0 + 22)) > 15, `a torcida voltou para o parque no fim (a Luna em ${r.luna && `${r.luna.x.toFixed(1)}, ${r.luna.z.toFixed(1)}`})`);
  // (relativo ao resto: no Chromium sem placa de vídeo um quadro comum já passa de 2 s; o que se cobra é a conta do
  // Rocco não travar a tela além do que o resto da partida já trava)
  ok(r.maior.rocco < Math.max(1500, 1.5 * r.maior.outro), `o quadro mais longo na vez do Rocco: ${Math.round(r.maior.rocco)} ms (fora dela ${Math.round(r.maior.outro)} ms)`);
  await foto('p-06-depois');
}

ok(erros.length === 0, `sem erros no console${erros.length ? `: ${erros.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
