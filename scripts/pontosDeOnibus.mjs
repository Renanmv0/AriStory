/**
 * OS PONTOS DE ÔNIBUS E AS LINHAS (`src/world/linhasDeOnibus.ts`, `src/world/pontoDeOnibus.ts`, `src/world/ruaDoPortao.ts`,
 * `src/eventos/pontosDeOnibus.ts`; o desenho é do Renan, 2026-12-25). Cada ônibus anda UMA parada:
 * casa ── Villa Lobos ── clube ── escola. O que ele cobra:
 * - LINHAS (sem navegador): os destinos de cada ponto, a linha da escola só depois do convite da Luna, e nenhum ônibus pulando parada;
 * - ANDAR: nos cinco pontos, quem desce cai fora dos colisores, e dali se chega ANDANDO ao prompt do ônibus e ao painel; no
 *   Villa Lobos, do ponto do portão ao da rua só pela calçada; o abrigo inteiro, na altura do corpo, dentro dos colisores;
 * - VIAGEM: a ida e a volta inteiras pela tela, com o rótulo de cada prompt, a pergunta do clube e onde cada ônibus deixa;
 * - PAINEL: a carta das linhas (a escola "???" antes, com nome depois), a conversa e a memória uma vez só;
 * - CARRO: com o Bebito no estacionamento o ponto de casa vira lembrete; e com ?semBebito o ônibus deixa na porta da sala;
 * - FOTOS: cada ponto na câmera de sempre.
 *
 * Uso: node scripts/pontosDeOnibus.mjs /tmp/on   (SO=linhas|andar|viagem|painel|carro|fotos; CEL=1 no celular em pé)
 */
import { mkdir } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/on', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(',');
await mkdir(OUT, { recursive: true });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);

// =================================================================== as linhas
if (faz('linhas')) {
  const saida = await build({ stdin: { contents: `export * from './src/world/linhasDeOnibus';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' });
  const L = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
  const de = (p, e) => L.destinosDoPonto(p, e).map((d) => d.para).join('+');
  const todos = (e) => ['casa', 'portao', 'rua', 'clube', 'escola'].map((p) => `${p}→${de(p, e)}`).join(' ');
  ok(todos(false) === 'casa→parque portao→casa rua→clube clube→parque escola→clube', `antes da escola: ${todos(false)}`);
  ok(todos(true) === 'casa→parque portao→casa rua→clube clube→parque+escola escola→clube', `depois: ${todos(true)}`);
  const pulos = Object.values(L.LINHAS).filter((l) => Math.abs(L.CAMINHO.indexOf(l.pontas[0]) - L.CAMINHO.indexOf(l.pontas[1])) !== 1).length;
  ok(pulos === 0, 'cada linha anda uma parada só');
  if (SO?.length === 1) { console.log(falhas.length ? `${falhas.length} falha(s)` : 'tudo certo'); process.exit(falhas.length ? 1 : 0); }
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
let p;
/** cada parte começa com o save em branco */
const pagina = async () => {
  await p?.context().close(); const c = await browser.newContext(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } });
  p = await c.newPage(); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
};
const naCena = (cena) => p.waitForFunction((c) => window.jogo?.idDaCena === c && window.jogo.current?.world && !window.jogo.transitioning, cena).then(() => true, () => false);
/** `desenha`: o jogo de verdade; sem ele, só a primeira tela é desenhada e o relógio fica parado */
const abrir = async (q, cena, flags = []) => {
  await p.goto(new URL(`/?semNatal&${q}`, BASE).href, { waitUntil: 'domcontentloaded' }); await naCena(cena);
  if (flags.length) { await p.evaluate((f) => f.forEach((x) => window.jogo.setFlag(x)), flags); await p.goto(new URL(`/?semNatal&${q}`, BASE).href, { waitUntil: 'domcontentloaded' }); await naCena(cena); }
};
const ajudantes = () => p.evaluate(() => {
  const j = window.jogo, w = () => j.current.world;
  window.livre = (x, z, r = 0.42) => { const b = w().bounds; if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return false; for (const c of w().colliders) { if (c.kind === 'circle') { if (Math.hypot(x - c.x, z - c.z) < r + c.r - 0.01) return false; continue; } const co = Math.cos(-(c.rot ?? 0)), s = Math.sin(-(c.rot ?? 0)), rx = x - c.x, rz = z - c.z, dx = Math.max(0, Math.abs(rx * co - rz * s) - c.hw), dz = Math.max(0, Math.abs(rx * s + rz * co) - c.hd); if (Math.hypot(dx, dz) < r - 0.01) return false; } return true; };
  /** quem o E pegaria ali */
  window.quem = (x, z) => { let m = null, md = 1e9, mp = -1e9; for (const i of w().interactables) { if (!i.available) continue; const d = i.distanceTo(x, z); if (d > i.radius || i.priority < mp || (i.priority === mp && d >= md)) continue; m = i; md = d; mp = i.priority; } return m?.id ?? null; };
  /** os prompts que se alcança andando de um ponto, sem sair de `pode` */
  window.alcanca = (x0, z0, pode, teto = 14) => { const P = 0.25, k = (a, b) => a * 100003 + b, ja = new Set([0]), ir = [[0, 0]], achou = new Set(); while (ir.length) { const [a, b] = ir.pop(), q = window.quem(x0 + a * P, z0 + b * P); if (q) achou.add(q); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = k(a + da, b + db), x = x0 + (a + da) * P, z = z0 + (b + db) * P; if (ja.has(n)) continue; ja.add(n); if (Math.abs(x - x0) > teto || Math.abs(z - z0) > teto || (pode && !pode(x, z)) || !window.livre(x, z)) continue; ir.push([a + da, b + db]); } } return [...achou]; };
});

// ===================================================================== andar
const PONTOS = [
  { nome: 'casa', cena: 'frente-da-casa', entrada: 'do-onibus', prompt: 'ponto:casa', painel: 'ponto:linhas:casa' },
  { nome: 'portao', cena: 'villa-lobos', entrada: 'do-onibus', prompt: 'ponto:portao', painel: 'ponto:linhas:portao' },
  { nome: 'rua', cena: 'villa-lobos', entrada: 'clube', prompt: 'door:clube:portaria', painel: 'ponto:linhas:rua' },
  { nome: 'clube', cena: 'clube', entrada: 'portaria', prompt: 'door:villa-lobos:clube', painel: 'ponto:linhas:clube' },
  { nome: 'escola', cena: 'escola-patio', entrada: 'do-onibus', prompt: 'ponto:escola', painel: 'ponto:linhas:escola' },
];
if (faz('andar')) {
  await pagina();
  for (const t of PONTOS) {
    await abrir(`cena=${t.cena}&entrada=${t.entrada}`, t.cena); await ajudantes();
    const r = await p.evaluate(({ t }) => {
      const j = window.jogo, a = j.playerPosition(), b = j.companionPosition(), V = a.constructor, v = new V();
      const achou = window.alcanca(a.x, a.z, null);
      // o abrigo na altura do corpo cabe nos colisores (o telhado passa por cima)
      const perto = (x, z) => j.current.world.colliders.some((c) => { if (c.kind === 'circle') return Math.hypot(x - c.x, z - c.z) <= c.r + 0.03; const co = Math.cos(-(c.rot ?? 0)), s = Math.sin(-(c.rot ?? 0)), rx = x - c.x, rz = z - c.z; return Math.abs(rx * co - rz * s) <= c.hw + 0.03 && Math.abs(rx * s + rz * co) <= c.hd + 0.03; });
      const fora = []; let n = 0, peca = null;
      j.current.world.root.traverse((o) => { if (o.userData.peca !== 'ponto-de-onibus') return; const q = o.getWorldPosition(new V()); if (!peca || Math.hypot(q.x - a.x, q.z - a.z) < Math.hypot(peca.x - a.x, peca.z - a.z)) peca = Object.assign(q.clone(), { o }); });
      peca?.o.updateMatrixWorld(true);
      peca?.o.traverse((m) => { if (!m.isMesh) return; const g = m.geometry.getAttribute('position'); for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).applyMatrix4(m.matrixWorld); if (v.y < 0.25 || v.y > 1.8) continue; n++; if (!perto(v.x, v.z)) fora.push([+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]); } });
      return { livres: window.livre(a.x, a.z) && window.livre(b.x, b.z, 0.3), achou: [achou.includes(t.prompt), achou.includes(t.painel)], n, fora: fora.length, exemplo: fora.slice(0, 3) };
    }, { t });
    ok(r.livres, `${t.nome}: quem desce do ônibus cai fora dos colisores`);
    ok(r.achou[0] && r.achou[1], `${t.nome}: dali se chega andando ao ônibus e ao painel${r.achou[0] ? '' : ' — FALTA o ônibus'}${r.achou[1] ? '' : ' — FALTA o painel'}`);
    ok(r.n > 100 && r.fora === 0, `${t.nome}: o abrigo na altura do corpo cabe nos colisores (${r.n} vértices${r.fora ? `, ${r.fora} fora: ${JSON.stringify(r.exemplo)}` : ''})`);
    if (t.nome === 'portao') {
      const c = await p.evaluate(() => { const a = window.jogo.playerPosition(); return window.alcanca(a.x, a.z, (x, z) => z > 32.6 || x > 32.2, 60); });
      ok(c.includes('door:clube:portaria'), 'do ponto do portão ao ônibus do clube dá para ir só pela calçada');
      ok(await p.evaluate(() => window.jogo.current.world.root.children.filter((o) => o.userData.peca === 'seta-do-onibus').length) === 3, 'com três placas de seta no caminho');
    }
  }
}

// ==================================================================== viagem
const pegar = async (id, resposta) => {
  const r = await p.evaluate((i) => { const j = window.jogo, q = j.current.world.interactables.find((x) => x.id === i); if (!q?.available) return null; j.releasePlayer(q.x, q.z, 0); void q.trigger(j); return q.label; }, id);
  let opcoes = null;
  if (resposta) { await p.waitForSelector('.escolhas.show button'); opcoes = await p.locator('.escolhas.show button').allTextContents(); await p.locator('.escolhas.show button').filter({ hasText: resposta }).first().click(); }
  return { rotulo: r, opcoes };
};
const ondeCaiu = () => p.evaluate(() => { const j = window.jogo, a = j.playerPosition(); return [j.idDaCena, +a.x.toFixed(1), +a.z.toFixed(1)]; });
if (faz('viagem')) {
  await pagina(); await abrir('cena=frente-da-casa&em=10,5', 'frente-da-casa');
  const passo = async (id, rotulo, cena, entrada, resposta) => { const r = await pegar(id, resposta); const chegou = await naCena(cena); const onde = await ondeCaiu(), e = await p.evaluate((n) => window.jogo.current.def.entries[n], entrada); ok(r.rotulo === rotulo && chegou && Math.hypot(onde[1] - e.x, onde[2] - e.z) < 0.6, `"${r.rotulo}"${r.opcoes ? ` (${r.opcoes.join(' / ')})` : ''} deixa em ${onde.join(', ')}`); return r; };
  await passo('ponto:casa', 'Pegar o ônibus pro parque', 'villa-lobos', 'do-onibus');
  await passo('door:clube:portaria', 'Pegar o ônibus pro clube', 'clube', 'portaria');
  ok(await p.evaluate(() => window.jogo.current.world.interactables.find((i) => i.id === 'door:villa-lobos:clube').label) === 'Pegar o ônibus pro parque', 'antes da escola, o do clube só volta para o parque');
  await p.evaluate(() => window.jogo.setFlag('escola-aberta'));
  await p.waitForFunction(() => window.jogo.current.world.interactables.find((i) => i.id === 'door:villa-lobos:clube').label === 'Pegar o ônibus');
  await passo('door:villa-lobos:clube', 'Pegar o ônibus', 'escola-patio', 'do-onibus', 'Escola');
  await passo('ponto:escola', 'Pegar o ônibus pro clube', 'clube', 'portaria');
  await pegar('door:villa-lobos:clube', 'Ficar'); await p.waitForTimeout(500); ok((await ondeCaiu())[0] === 'clube' && !(await p.evaluate(() => window.jogo.player.locked)), '"Ficar no clube" fica, e solta a dupla');
  await passo('door:villa-lobos:clube', 'Pegar o ônibus', 'villa-lobos', 'clube', 'Parque');
  await passo('ponto:portao', 'Pegar o ônibus pra casa', 'frente-da-casa', 'do-onibus');
}

// ==================================================================== painel
/** lê o painel e devolve as falas; `foto` fotografa a carta aberta */
const ler = async (id, foto) => {
  await p.evaluate((i) => { const j = window.jogo; window.ditas = []; window.jogo.say = async (l, q) => { window.ditas.push(`${q}: ${l.join(' ')}`); }; window.fim = false; Promise.resolve(j.current.world.interactables.find((x) => x.id === i).trigger(j)).then(() => { window.fim = true; }); }, id);
  await p.waitForFunction(() => /As linhas de ônibus/.test(document.body.innerText)); await p.waitForTimeout(600);
  if (foto) await p.screenshot({ path: `${OUT}/${foto}${CEL ? '-cel' : ''}.png` });
  await p.evaluate(() => window.jogo.ui.fecharMemorias()); await p.waitForFunction(() => window.fim); return p.evaluate(() => window.ditas);
};
const memoria = () => p.evaluate(() => window.jogo.save.memories.filter((m) => m.id === 'ponto-de-onibus').length);
if (faz('painel')) {
  await pagina(); await abrir('cena=frente-da-casa&em=9.25,5.2', 'frente-da-casa');
  const a = await ler('ponto:linhas:casa', 'painel-antes'); ok(a.length >= 3 && await memoria() === 1, `a primeira vez: ${a.join(' | ')}`);
  const b = await ler('ponto:linhas:casa'); ok(b.length === 0 && await memoria() === 1, 'a segunda vez é só o painel');
  await abrir('cena=clube&em=-28,9', 'clube', ['escola-aberta']); const c = await ler('ponto:linhas:clube', 'painel-depois'); ok(c.length === 0, 'no clube, com a escola aberta, o painel com as três linhas');
}

// ===================================================================== carro
if (faz('carro')) {
  await pagina(); await abrir('bebito&cena=villa-lobos&em=2,34', 'villa-lobos');
  await p.evaluate(() => { const j = window.jogo; ['bebito:surpresa', 'bebito:renan-saiu', 'bebito:ganhou', 'bebito:carro-no-parque'].forEach((f) => j.setFlag(f, true)); });
  await abrir('bebito&cena=villa-lobos&em=2,34', 'villa-lobos');
  const r = await p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.available && ['ponto:portao', 'parque:de-carro'].includes(i.id)).map((i) => `${i.id}|${i.label}`));
  ok(r.length === 1 && r[0] === 'parque:de-carro|Pegar o ônibus pra casa', `com o carro no estacionamento o ponto de casa vira lembrete (${r.join(', ')})`);
  await pagina(); await abrir('semBebito&cena=villa-lobos&em=2,34', 'villa-lobos'); await pegar('ponto:portao'); ok(await naCena('casa'), 'com ?semBebito o ônibus de casa deixa na porta da sala');
}

// ===================================================================== fotos
if (faz('fotos')) {
  await pagina();
  for (const [n, q, cena] of [['casa', 'cena=frente-da-casa&em=11.6,5&zoom=9', 'frente-da-casa'], ['portao', 'cena=villa-lobos&em=6,33.8&zoom=13', 'villa-lobos'], ['rua', 'cena=villa-lobos&em=35,14&zoom=13', 'villa-lobos'], ['clube', 'cena=clube&em=-29.5,6.4&zoom=11', 'clube'], ['escola', 'cena=escola-patio&entrada=do-onibus&zoom=11', 'escola-patio']]) {
    await abrir(q, cena); await p.waitForTimeout(3000); await p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` });
    console.log(`  ${n}: ${await p.evaluate(() => { const i = window.jogo.renderer.info.render; return `${i.calls} desenhos, ${Math.round(i.triangles / 1000)} mil triângulos`; })}`);
  }
}

await browser.close();
if (erros.length) { console.log(`✗ erros no console:\n${[...new Set(erros)].slice(0, 6).join('\n')}`); falhas.push('console'); }
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
