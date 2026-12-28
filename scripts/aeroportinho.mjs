/**
 * O AEROPORTINHO da cidade de lá, o táxi e a chegada nos chalés (`docs/CHALES.md`), só no `?aeroporto`.
 *
 * - FORA: sem o `?aeroporto` as três cenas não existem, e o save de verdade não muda;
 * - POUSO: a chegada inteira, fala por fala, com foto; o avião toca a pista, pula e para no lugar (medido); recarregar não
 *   repete; e a segunda vez, curta;
 * - CAMPO: onde se anda e todo prompt alcançável, cada interação duas vezes, as malas com a Esteira e o peso;
 * - SALINHA: o mesmo por dentro, a porta da rua só depois do carimbo, e o peso;
 * - TAXI: sem as malas ele não sai; o embarque, a corrida inteira, a chegada no estacionamento, o pagamento de um "au", andar
 *   até o pórtico e a abertura começando no passo em que se cruza ele; o estacionamento fechado; recarregar sem repetir;
 * - VOLTA: o táxi de volta, atravessar a salinha, subir no avião, pousar no aeroporto grande; e do ar ao aeroportinho.
 *
 * O relógio é do TESTE (como no `chales.mjs`): cada passo do jogo é de 0,05 s, e só a foto desenha.
 *
 * Uso: node scripts/aeroportinho.mjs /tmp/ap   (SO=fora|pouso|campo|salinha|taxi|volta|coplanar; IDS=esteira; QUEM=renan; CEL=1; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/ap', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), IDS = process.env.IDS?.split(',');
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 960, height: 600 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 400)); });

const abrir = async (q = '/?aeroporto&cidadezinha&ja', cena = 'aeroportinho') => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await p.waitForTimeout(cena === 'chales' ? 500 : 50);
  await p.evaluate((quem) => {
    const j = window.jogo; if (quem === 'renan' && j.playerName() !== 'Renan') j.swapCharacters();
    // ---- o relógio na mão: ninguém desenha fora da foto
    j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 0.05; j.renderer.render = (a, c) => { if (agora) desenha(a, c); }; j.clock.getDelta = () => passo;
    window.andar = async (n) => { for (let i = 0; i < n; i++) { j.tick(); await 0; await 0; await 0; } };
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 0.05; agora = false; };
    // ---- a fala e a pergunta esperam o teste
    window.falas = []; window.quer = []; window.pede = null; const parar = (nome) => new Promise((r) => { window.pede = { nome, segue: r }; });
    j.say = async (l, q) => { window.falas.push(`${q}: ${l.join(' ')}`); await parar(`fala-${String(window.falas.length).padStart(2, '0')}`); };
    j.ask = async (q, op) => { window.falas.push(`? ${q}`); const i = window.quer.findIndex((x) => op.some((o) => o.includes(x))); const e = i >= 0 ? op.findIndex((o) => o.includes(window.quer[i])) : op.length - 1; if (i >= 0) window.quer.splice(i, 1); return e; };
    j.wait = (s) => { let falta = Math.ceil(s / 0.05); return new Promise((r) => { const u = window.esperas ??= []; u.push(() => { if (--falta <= 0) { r(); return true; } return false; }); }); };
    j.ui.fade = async () => {};
    window.rodar = async (n) => { for (let i = 0; i < n && !window.pede && !window.fim; i++) { await window.andar(1); window.esperas = (window.esperas ?? []).filter((f) => !f()); if (i % 40 === 0) await new Promise((r) => setTimeout(r, 0)); } return { pede: window.pede?.nome ?? null, fim: !!window.fim }; };
    window.segue = () => { const q = window.pede; window.pede = null; q?.segue(); };
    window.acha = (id) => j.current.world.interactables.find((i) => i.id === id);
    window.tocar = (id, quer = []) => { const i = window.acha(id); window.fim = false; window.falas = []; window.quer = quer; j.releasePlayer(i.x, i.z, 0.7); j.releaseCompanion(i.x + 0.9, i.z + 0.5, 0.7); Promise.resolve(i.trigger(j)).then(() => { window.fim = true; }); };
    window.livre = (x, z, r = 0.42) => { const w = j.current.world, b = w.bounds; if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return false; for (const c of w.colliders) { if (c.kind === 'circle') { if (Math.hypot(x - c.x, z - c.z) < r + c.r - 0.01) return false; } else { const co = Math.cos(-c.rot), s = Math.sin(-c.rot), rx = x - c.x, rz = z - c.z, lx = rx * co - rz * s, lz = rx * s + rz * co, dx = Math.max(0, Math.abs(lx) - (c.hw ?? c.hx)), dz = Math.max(0, Math.abs(lz) - (c.hd ?? c.hz)); if (Math.hypot(dx, dz) < r - 0.01) return false; } } return true; };
    window.varrer = (x0, z0) => { const P = 0.2, k = (a, b) => a * 10007 + b, ir = [[0, 0]], ja = new Map([[0, [x0, z0]]]); while (ir.length) { const [a, b] = ir.pop(); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = k(a + da, b + db); if (ja.has(q)) continue; const x = x0 + (a + da) * P, z = z0 + (b + db) * P; if (!window.livre(x, z)) continue; ja.set(q, [x, z]); ir.push([a + da, b + db]); } } return [...ja.values()]; };
    window.quem = (x, z) => { let m = null, md = 1e9, mp = -1e9; for (const it of j.current.world.interactables) { if (!it.available) continue; const d = it.distanceTo(x, z); if (d > it.radius || it.priority < mp || (it.priority === mp && d >= md)) continue; m = it; md = d; mp = it.priority; } return m; };
  }, process.env.QUEM);
};
const foto = async (n) => { if (process.env.SEM_FOTOS) return; await p.evaluate(() => { document.querySelectorAll('.cartao').forEach((e) => e.remove()); window.retratar(); }); await p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` }); };
/** uma interação do começo ao fim: `fotos` diz quais falas fotografar */
// (com a fala na tela o jogo continua andando: um segundinho antes da foto, para quem está se virando terminar)
const viver = async (id, { quer = [], fotos = /./, teto = 60 } = {}) => {
  const curto = id.replace(/.*:/, ''); await p.evaluate(async (i) => { const j = window.jogo, q = window.acha(i); j.releasePlayer(q.x, q.z, 0.7); j.releaseCompanion(q.x + 0.9, q.z + 0.5, 0.7); await window.andar(45); }, id); await p.evaluate(([i, q]) => window.tocar(i, q), [id, quer]);
  for (let n = 0; n < teto; n++) { const r = await p.evaluate(() => window.rodar(700)); if (r.fim) return true; if (r.pede) { await p.evaluate(() => window.andar(18)); if (fotos?.test(r.pede)) await foto(`${curto}-${r.pede}`); await p.evaluate(() => window.segue()); } }
  return false;
};
const estado = () => p.evaluate(() => { const j = window.jogo, a = j.playerPosition(), b = j.companionPosition(), c = window.aristoryAeroporto.chales, d = { piso: j.current.def.id === 'chales' ? c.piso : () => 0 }; return { preso: j.player.locked, plantado: j.parceiro.hasOrder && !j.parceiro.riding, camera: j.emCameraDeCena(), livres: window.livre(a.x, a.z, 0.3) && window.livre(b.x, b.z, 0.3), piso: Math.abs(j.player.position.y - d.piso(a.x, a.z)) < 0.05, falas: window.falas, traje: j.traje ?? 'normal', onde: [+a.x.toFixed(1), +a.z.toFixed(1)] }; });
const devolvido = async (id, fim) => { await p.evaluate(() => window.andar(8)); const e = await estado(); ok(fim && !e.preso && !e.plantado && !e.camera && e.livres && e.piso && e.traje === 'normal', `${id}: ${e.falas.filter((f) => f[0] !== '?').length} falas, tudo devolvido${fim ? '' : ' — NÃO ACABOU'}${e.preso ? ' — presos' : ''}${e.plantado ? ' — quem acompanha ficou plantado' : ''}${e.camera ? ' — a câmera ficou' : ''}${e.livres ? '' : ` — dentro de um colisor em ${e.onde}`}${e.piso ? '' : ' — fora do piso'}${e.traje === 'normal' ? '' : ' — ainda de banho'}`); return e; };
const memoria = (id) => p.evaluate((i) => window.jogo.save.memories.some((m) => m.id === i), id);

const cenaAtual = () => p.evaluate(() => window.jogo.current.def.id);
/** anda até a cena trocar, passando as falas */
const passar = async (cena) => { for (let n = 0; n < 60 && await cenaAtual() !== cena; n++) { const r = await p.evaluate(() => window.rodar(60)); if (r.pede) await p.evaluate(() => window.segue()); await p.waitForTimeout(60); } return await cenaAtual() === cena; };
/** a cena que toca sozinha na chegada, fala por fala, até a memória dela */
const assistir = async (nome, mem) => { for (let n = 0; n < 60 && !(await memoria(mem)); n++) { await p.evaluate(() => { window.fim = false; }); const r = await p.evaluate(() => window.rodar(500)); if (r.pede) { await p.evaluate(() => window.andar(22)); await foto(`${nome}-${String(n).padStart(2, '0')}`); await p.evaluate(() => window.segue()); } } const e = await estado(); await devolvido(nome, await memoria(mem)); return e.falas; };
/** tudo o que se anda lá dentro, e todo prompt alcançável */
const alcance = async (minimo) => { const r = await p.evaluate(async () => { const j = window.jogo; await window.andar(5); const a = j.playerPosition(), pts = window.varrer(a.x, a.z), achou = new Set(); for (const [x, z] of pts) { const q = window.quem(x, z); if (q?.id) achou.add(q.id); } const todos = j.current.world.interactables.filter((i) => i.id && i.available).map((i) => i.id); return { n: pts.length, todos: todos.length, faltam: todos.filter((i) => !achou.has(i)), preso: j.player.locked }; }); ok(r.n > minimo && !r.faltam.length && !r.preso, `${r.n} pontos pisáveis lá dentro, e os ${r.todos} prompts alcançáveis${r.faltam.length ? ` — FALTAM: ${r.faltam.join(', ')}` : ''}, sem repetir a chegada`); };
const pesar = async (nome, x, z, teto) => { const r = await p.evaluate(async ([a, b]) => { const j = window.jogo; j.releasePlayer(a, b, 0.7); j.releaseCompanion(a + 0.9, b + 0.4, 0.7); await window.andar(60); window.retratar(); return j.renderer.info.render; }, [x, z]); ok(r.calls < teto, `${nome}: ${r.calls} desenhos, ${Math.round(r.triangles / 1000)} mil triângulos`); await foto(`${nome}-sala`); };

/** passa as falas até `pronto` (com foto de cada uma), e devolve tudo o que se falou */
const ate = async (nome, pronto, { fotos = true, teto = 90, passos = 500 } = {}) => { const f = []; for (let n = 0; n < teto && !(await pronto()); n++) { await p.evaluate(() => { window.fim = false; }); const r = await p.evaluate((k) => window.rodar(k), passos); if (r.pede) { await p.evaluate(() => window.andar(16)); if (fotos) await foto(`${nome}-${String(f.length).padStart(2, '0')}`); f.push(await p.evaluate(() => window.falas.at(-1))); await p.evaluate(() => window.segue()); } else await p.waitForTimeout(20); } return f; };
const flag = (f) => p.evaluate((x) => window.jogo.flag(x), f), solto = async () => !(await p.evaluate(() => window.jogo.player.locked)), marcar = (f, v = true) => p.evaluate(([x, y]) => window.jogo.setFlag(x, y), [f, v]);
/** anda de verdade, em linha reta, até perto do ponto */
const caminhar = (x, z) => p.evaluate(async ([a, b]) => { const j = window.jogo; for (let n = 0; n < 900; n++) { const q = j.player.position, dx = a - q.x, dz = b - q.z, d = Math.hypot(dx, dz); if (d < 0.25 || j.player.locked) return d; const w = 3.4 * 0.05; const nx = q.x + dx / d * w, nz = q.z + dz / d * w; if (!window.livre(nx, nz)) return -d; q.x = nx; q.z = nz; await window.andar(1); } return 99; }, [x, z]);

if (faz('fora')) {
  await p.goto(new URL('/?semNatal&semViagem&cena=aeroportinho', BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000); ok(await p.evaluate(() => window.jogo?.current?.def?.id) !== 'aeroportinho', 'sem o ?aeroporto o aeroportinho não existe'); erros.length = 0;
  await abrir(); await p.waitForTimeout(500); ok(!(await p.evaluate(() => localStorage.getItem('aristory.save.v1') ?? '')).includes('viagem:'), 'o save de verdade não ganha nada da viagem');
}

if (faz('pouso')) {
  await abrir('/?aeroporto&cidadezinha'); ok(!(await solto()), 'a chegada toca sozinha, com a dupla presa');
  await p.evaluate(() => { const c = window.aristoryAeroporto.aeroportinho.campo, v = window.voo = { y: 0, z: [], quiques: 0, no: true }, soma = c.aviao.update.bind(c.aviao); let antes = 9; c.aviao.update = (dt, k) => { const q = c.aviao.pose; if (c.aviao.group.visible) { v.y = Math.max(v.y, q.y); v.z.push(q.z); if (antes > 0.02 && q.y <= 0.02) v.quiques++; antes = q.y; } soma(dt, k); }; });
  const f = await ate('pouso', () => memoria('viagem-cidadezinha')); console.log(f.map((x) => `    ${x}`).join('\n')); const v = await p.evaluate(() => window.voo), maior = Math.max(...v.z.map((z, i) => (i ? Math.abs(z - v.z[i - 1]) : 0)));
  ok(f.length > 24 && f.some((x) => /TORRE SOU EU/.test(x)) && f.some((x) => /é uma burrinha/.test(x)), `a cena inteira: ${f.length} falas`); ok(v.y > 9 && v.quiques >= 3 && maior < 1.4, `o avião vem de ${v.y.toFixed(1)} m, quica ${v.quiques} vezes e nunca pula (o maior passo, ${maior.toFixed(2)} m)`);
  await ate('pouso-fim', solto, { fotos: false, passos: 60 }); await devolvido('a chegada', true); await foto('pouso-solto'); ok(!(await flag('viagem:voando')) && await flag('viagem:la') && await flag('viagem:malas-despachadas'), 'eles estão lá, e as malas com a Esteira');
  await p.waitForTimeout(700); await abrir('/?aeroporto&cidadezinha&ja'); await p.evaluate(() => window.andar(20)); ok(await solto(), 'recarregar: a chegada não se repete');
  await marcar('viagem:voando'); await p.evaluate(() => window.jogo.goTo('aeroportinho', 'aviao')); await p.waitForTimeout(300); await p.evaluate(() => window.andar(2)); const g = await ate('pouso-outra', solto, { passos: 120 }); ok(g.length >= 3 && g.length < 9, `a segunda vez é curta: ${g.length} falas`); await devolvido('a segunda chegada', true);
}

if (faz('campo')) {
  await abrir(); await p.evaluate(() => window.andar(10)); const lado = async (nome, x, z, minimo) => { const r = await p.evaluate(async ([a, b]) => { const j = window.jogo; j.releasePlayer(a, b, 0.7); await window.andar(12); const pts = window.varrer(a, b), achou = new Set(); for (const [x, z] of pts) { const q = window.quem(x, z); if (q?.id) achou.add(q.id); } return { n: pts.length, achou: [...achou] }; }, [x, z]); ok(r.n > minimo, `${nome}: ${r.n} pontos pisáveis, com ${r.achou.length} prompts: ${r.achou.map((q) => q.replace(/.*:/, '')).join(', ')}`); return r.achou; };
  const c0 = await lado('o campo', -8, 2.5, 2500), r0 = await lado('a rua', 5, 8.2, 700), de = [...c0, ...r0]; ok(!c0.includes('aeroportinho:taxi') && !r0.includes('aeroportinho:esteira'), 'do campo para a cidade, só por dentro do terminal'); const todos = await p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.id && i.available).map((i) => i.id)); const faltam = todos.filter((i) => !de.includes(i)); ok(!faltam.length, `os ${todos.length} prompts são alcançáveis${faltam.length ? ` — FALTAM: ${faltam.join(', ')}` : ''}`);
  if (!IDS) await devolvido('o táxi sem as malas', await viver('aeroportinho:taxi', { fotos: null }));
  const D = { 'aeroportinho:esteira': {}, 'aeroportinho:cabrita': {}, 'aeroportinho:biruta': {}, 'aeroportinho:sino': {}, 'aeroportinho:balanca': {}, 'aeroportinho:banco': { quer: ['Ficar'] }, 'aeroportinho:caramelo': {} };
  for (const [id, o] of Object.entries(D)) { if (IDS && !IDS.some((i) => id.includes(i))) continue; await devolvido(id, await viver(id, o)); await devolvido(`${id} (outra vez)`, await viver(id, { ...o, fotos: null })); }
  if (!IDS) { ok(!(await flag('viagem:malas-despachadas')) && await memoria('viagem-esteira'), 'as malas voltaram para a mão, com a memória'); await p.evaluate(async () => { const j = window.jogo; j.releasePlayer(6.2, 7.4, 0.5); j.releaseCompanion(5.2, 7.2, 0.5); await window.andar(40); }); await devolvido('o Caramelo do táxi', await viver('aeroportinho:caramelo', { fotos: /./ })); await pesar('campo', -9.5, 3.2, 520); await pesar('rua', 6.2, 8.0, 420); }
}

if (faz('salinha')) {
  await abrir('/?aeroporto&salinha', 'aeroportinho-por-dentro'); await marcar('viagem:carimbados', false); await alcance(500); const porta = ['aeroportinho:falta-o-carimbo', 'door:aeroportinho:rua']; await p.evaluate((i) => { window.tocar(i); }, porta[0]); await ate('x', () => p.evaluate(() => !!window.fim), { fotos: false, teto: 12, passos: 80 }); ok(await cenaAtual() === 'aeroportinho-por-dentro', `sem o carimbo, a porta da cidade não abre (${porta.join()})`);
  const ids = await p.evaluate(() => window.jogo.current.world.interactables.map((i) => i.id).filter((i) => i && !/door|carimbo/.test(i))); for (const id of ids.sort((a) => (a.includes('alfandega') ? -1 : 1))) { if (IDS && !IDS.some((i) => id.includes(i))) continue; const o = /sofa/.test(id) ? { quer: ['Ficar'] } : {}; await devolvido(id, await viver(id, o)); await devolvido(`${id} (outra vez)`, await viver(id, { ...o, fotos: null })); }
  if (!IDS) { ok(await flag('viagem:carimbados'), 'carimbados'); for (const m of ['viagem-alfandega', 'viagem-cafe-da-cidadezinha', 'viagem-meia', 'viagem-livro-de-visitas']) ok(await memoria(m), `a memória ${m}`); await pesar('salinha', 0.8, 1.8, 330); await p.evaluate((i) => { window.acha(i).trigger(window.jogo); }, porta[1]); ok(await passar('aeroportinho'), 'carimbados, a porta da cidade abre'); await p.evaluate(() => window.andar(12)); const e = await estado(); ok(e.livres && e.onde[1] > 3, `do lado da rua, fora dos colisores (${e.onde})`); }
}

if (faz('taxi')) {
  await abrir('/?aeroporto&cidadezinha&ja&entrada=taxi'); await marcar('viagem:malas-despachadas', false); await p.evaluate(() => { window.tocar('aeroportinho:taxi', ['Pra ']); }); const e1 = await ate('embarque', async () => await cenaAtual() !== 'aeroportinho', { passos: 80 }); ok(await cenaAtual() === 'estradinha-do-taxi' && e1.length >= 6, `o embarque: ${e1.length} falas, e o táxi sai`);
  await p.evaluate(() => { const T = window.aristoryAeroporto.taxi; window.T = { s: T.s, salto: 0 }; const u = window.jogo.current.world; void u; }); const c = await ate('corrida', async () => await cenaAtual() !== 'estradinha-do-taxi', { passos: 120, teto: 200 }); console.log(c.map((x) => `    ${x}`).join('\n')); const rodou = await p.evaluate(() => window.aristoryAeroporto.taxi.s); ok(await cenaAtual() === 'chales' && c.length > 30, `a corrida: ${c.length} falas em ${rodou.toFixed(0)} m de estrada`); ok(await memoria('viagem-taxi') && await flag('viagem:ja-foram-de-taxi'), 'a memória "A família do Caramelo"');
  await p.evaluate(() => window.andar(1)); ok(!(await solto()) && !(await flag('chales:recebidos')), 'o táxi chega no estacionamento, com os dois dentro'); await p.evaluate(() => window.andar(50)); await foto('lote-chegando'); const d = await ate('lote', solto, { passos: 90 }); ok(d.some((x) => /um AU/i.test(x)) && !d.some((x) => /recepção/.test(x)), `a chegada: ${d.length} falas, um AU, e nada da abertura ainda`); await devolvido('o estacionamento', true); await foto('lote-solto');
  // ---- ninguém sai do lote sem ser pelo pórtico, e a abertura começa ao cruzar
  const r = await p.evaluate(() => { const a = window.jogo.playerPosition(), pts = window.varrer(a.x, a.z), noLote = pts.filter(([x]) => x < -31), lado = pts.filter(([x, z]) => x < -27.2 && x > -31 && (z < 18.2 || z > 24.9)); return { n: noLote.length, dentro: pts.some(([x]) => x > 0), porFora: pts.filter(([x, z]) => x < -31.4 && (z < 15 || z > 28.6)).length, x0: Math.min(...pts.map(([x]) => x)), lado: lado.length }; }); ok(r.n > 1500 && r.dentro && r.porFora === 0, `o largo tem ${r.n} pontos pisáveis, liga ao condomínio, e ninguém sai da cerca (até x ${r.x0.toFixed(1)})`);
  await p.waitForTimeout(700); await abrir('/?aeroporto&chales&entrada=do-taxi', 'chales'); await marcar('chales:recebidos', false); await p.evaluate(() => window.andar(10)); ok(await solto(), 'recarregar no estacionamento: ninguém está preso'); await devolvido('chales:taxi (ficar)', await viver('chales:taxi', { quer: ['Ficar'], fotos: /./ }));
  await p.evaluate(async () => { const j = window.jogo; j.releasePlayer(-33.5, 21.8, 1.57); j.releaseCompanion(-34.4, 22.2, 1.57); await window.andar(6); }); const falta = await caminhar(-22, 21.5), onde = await p.evaluate(() => window.jogo.player.position.x); ok(!(await solto()) && onde < -24 && onde > -27, `andando pelo pórtico, a abertura começa sozinha ao cruzar ele (x ${onde.toFixed(1)}, faltavam ${falta.toFixed(1)} m)`); await p.evaluate(() => window.andar(30)); await foto('abertura'); const o = await ate('abertura', async () => (await p.evaluate(() => window.falas.length)) > 3, { fotos: false, teto: 6 }); ok(o.some((x) => /ESSE lugar/.test(x)), 'e é a cena do Gravetinho');
}

if (faz('volta')) {
  await abrir('/?aeroporto&chales&entrada=do-taxi&semChegada', 'chales'); await marcar('chales:recebidos'); await p.evaluate(() => { window.tocar('chales:taxi', ['Voltar']); }); await ate('volta-lote', async () => await cenaAtual() !== 'chales', { passos: 80 }); ok(await cenaAtual() === 'estradinha-do-taxi', 'o táxi de volta sai'); const c = await ate('volta', async () => await cenaAtual() !== 'estradinha-do-taxi', { passos: 120 }); ok(await cenaAtual() === 'aeroportinho' && c.length < 12, `a volta é curta (${c.length} falas) e para no aeroportinho`); await p.evaluate(() => window.andar(12)); const e = await estado(); ok(!e.preso && e.livres && e.onde[0] > 0, `do lado da rua, soltos (${e.onde})`); await foto('volta-rua');
  await p.evaluate(() => { const i = window.jogo.current.world.interactables.find((q) => q.id === 'aeroportinho:subir'); window.jogo.releasePlayer(i.x, i.z, -1.5); return window.andar(6); }); await p.evaluate(() => { window.tocar('aeroportinho:subir', ['Voltar']); }); await ate('decola', async () => await cenaAtual() !== 'aeroportinho', { passos: 60, teto: 60 }); ok(await cenaAtual() === 'dentro-do-aviao' && await flag('viagem:voando') && await flag('viagem:la'), 'o avião decola do aeroportinho, com os dois no ar');
  await marcar('viagem:conheceu-os-pilotos'); await marcar('viagem:soube-da-promessa'); await p.evaluate(() => window.andar(10)); await p.evaluate(() => { window.tocar('aviao:pilotos', ['pousar']); }); await ate('pousa', async () => !(await flag('viagem:voando')) && await solto(), { passos: 100, teto: 60 }); ok(!(await flag('viagem:la')) && await cenaAtual() === 'dentro-do-aviao', 'e pousa no aeroporto grande, no portão');
  await marcar('viagem:voando'); await marcar('viagem:cidadezinha', false); await p.evaluate(() => { window.tocar('aviao:pilotos', ['pousar']); }); const f = await ate('ida', async () => await cenaAtual() !== 'dentro-do-aviao', { passos: 100, teto: 40 }); ok(await cenaAtual() === 'aeroportinho' && f.some((x) => /pista de terra/.test(x)), 'e, na ida, os pilotos levam ao aeroportinho');
}

/** as faces no mesmo plano, também nas caixas de quina redonda (o `zfighting.mjs` só mede `BoxGeometry`) */
if (faz('coplanar')) for (const [cena, q] of [['aeroportinho', '&cidadezinha&ja'], ['aeroportinho-por-dentro', '&salinha'], ['estradinha-do-taxi', '&taxi&ja'], ['chales', '&chales&entrada=do-taxi&semChegada']]) {
  await abrir(`/?aeroporto${q}&semFundir`, cena);
  const r = await p.evaluate(() => {
    const raiz = window.jogo.current.world.root, vistas = new Set(), achados = []; let n = 0; const V = window.jogo.playerPosition().constructor;
    raiz.traverse((peca) => {
      const nome = peca.userData?.peca; if (!nome || vistas.has(nome)) return; vistas.add(nome); peca.updateWorldMatrix(true, true); const inv = peca.matrixWorld.clone().invert(), cx = [];
      peca.traverse((m) => {
        if (!m.visible || !m.isMesh || m.isInstancedMesh || !/Box/.test(m.geometry.type) || Array.isArray(m.material) || m.material.transparent) return; const M = inv.clone().multiply(m.matrixWorld), e = M.elements; if ([0, 1, 2, 4, 5, 6, 8, 9, 10].some((i) => Math.abs(e[i]) > 1e-4 && Math.abs(Math.abs(e[i]) - 1) > 1e-4)) return;
        m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(M); cx.push({ min: b.min.toArray(), max: b.max.toArray(), cor: m.material.color.getHex() });
      });
      n += cx.length; for (let i = 0; i < cx.length; i++) for (let k = i + 1; k < cx.length; k++) { const A = cx[i], B = cx[k]; if (A.cor === B.cor) continue; for (let x = 0; x < 3; x++) { const o = (x + 1) % 3, q = (x + 2) % 3, a = Math.min(A.max[o], B.max[o]) - Math.max(A.min[o], B.min[o]), c = Math.min(A.max[q], B.max[q]) - Math.max(A.min[q], B.min[q]); if (a < 0.02 || c < 0.02 || a * c < 0.002) continue; for (const f of ['min', 'max']) { if (x === 1 && f === 'min') continue; if (Math.abs(A[f][x] - B[f][x]) < 0.0012) achados.push(`${nome}: ${'xyz'[x]} ${f} ${A[f][x].toFixed(3)} · ${(a * c).toFixed(3)} m² · #${A.cor.toString(16)} × #${B.cor.toString(16)}`); } } }
    }); void V;
    return { n, achados };
  });
  ok(r.achados.length === 0, `${cena}: ${r.n} caixas, ${r.achados.length} pares de faces no mesmo plano`); for (const a of [...new Set(r.achados)].slice(0, 40)) console.log('   ' + a);
}

ok(erros.length === 0, `nenhum erro no console${erros.length ? `: ${[...new Set(erros)].slice(0, 3).join(' | ')}` : ''}`);
await browser.close(); console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTudo certo.'); process.exit(falhas.length ? 1 : 0);
