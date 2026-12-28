/**
 * AS FÉRIAS DO CAPY, a questzinha que leva ao aeroporto (`docs/VIAGEM-DOS-BEBITOS.md` §17), só no `?aeroporto`:
 *
 * - FORA: sem o `?aeroporto` o Capy é o de sempre (as mesmas malhas à vista, na cadeira, sem pato nem mala), e o save de
 *   verdade não muda;
 * - CONVITE: a mala que ele teima em fechar sozinho, sem salto; a cena inteira, fala por fala; o pato na cadeira; o aeroporto
 *   fechado antes e aberto depois no menu do carro; o próximo passo no diário; e recarregar continua de onde parou;
 * - FILA: ele andando a fila vazia inteira, com a mala atrás (nunca atravessando uma fita), e a conversa;
 * - AVIAO: embarca com a dupla, e a conversa de poltrona para poltrona;
 * - CHALES: de molho na tina, o fim da questzinha, as fichas, o recado de quem entra no ofurô e tudo alcançável;
 * - VOLTA: ele de volta à cadeira, com o pato de ajudante.
 *
 * O relógio é do TESTE (como no `aeroportinho.mjs`): cada passo do jogo é de 0,05 s, e só a foto desenha.
 *
 * Uso: node scripts/ferias.mjs /tmp/fe   (SO=fora|convite|fila|aviao|chales|volta|coplanar; QUEM=renan; CEL=1; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/fe', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), IDS = process.env.IDS?.split(',');
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 960, height: 600 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 400)); });

const abrir = async (q = '/?aeroporto&convite', cena = 'clube') => {
  await p.evaluate(() => { try { sessionStorage.clear(); } catch { /* a página em branco */ } }); await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await p.waitForTimeout(cena === 'chales' ? 500 : 50);
  await p.evaluate((quem) => {
    const j = window.jogo; if (quem === 'renan' && j.playerName() !== 'Renan') j.swapCharacters();
    // ---- o relógio na mão: ninguém desenha fora da foto
    j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 0.05; j.renderer.render = (a, c) => { if (agora) desenha(a, c); }; j.clock.getDelta = () => passo;
    window.andar = async (n) => { for (let i = 0; i < n; i++) { j.tick(); await 0; await 0; await 0; } };
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 0.05; agora = false; };
    // ---- a fala e a pergunta esperam o teste
    window.falas = []; window.quer = []; window.pede = null; const parar = (nome) => new Promise((r) => { window.pede = { nome, segue: r }; });
    j.say = async (l, q) => { window.falas.push(`${q}: ${l.join(' ')}`); await parar(`fala-${String(window.falas.length).padStart(2, '0')}`); };
    j.ask = async (q, op) => { window.falas.push(`? ${q}`); window.opcoes = op; const i = window.quer.findIndex((x) => op.some((o) => o.includes(x))); const e = i >= 0 ? op.findIndex((o) => o.includes(window.quer[i])) : op.length - 1; if (i >= 0) window.quer.splice(i, 1); return e; };
    const carta = j.lerCarta.bind(j); j.lerCarta = async (c) => { window.falas.push(`[lê: ${c.titulo}]`); const q = carta(c); await parar('carta'); j.ui.fecharMemorias(); await q; };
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

const MALHAS_DO_CAPY = 26; // (o uniforme de sempre, contado na versão de antes da questzinha)
const BANHO = async (id, fim) => { const e = await estado(); ok(fim && !e.preso && !e.plantado && !e.camera && e.livres, `${id}: tudo devolvido${e.preso ? ' — presos' : ''}${e.plantado ? ' — quem acompanha ficou plantado' : ''}${e.camera ? ' — a câmera ficou' : ''}${e.livres ? '' : ' — dentro de um colisor'}`); };
const ler = () => p.evaluate(() => window.falas.join('\n')), prontos = async (fs) => { await abrir('/?aeroporto&cena=clube', 'clube'); for (const [f, v] of Object.entries(fs)) await marcar(f, v); await p.waitForTimeout(700); };
const SO_CONVIDOU = { 'viagem:capy-convidou': true, 'viagem:capy-embarcou': false, 'viagem:capy-de-molho': false, 'viagem:la': false, 'viagem:voando': false };
/** as malhas à vista do Capy e as peças da questzinha na cena */
const contar = () => p.evaluate(() => { const r = { capy: 0, traje: '', pecas: [] }; window.jogo.current.world.root.traverse((o) => { if (o.userData?.peca === 'capy') { r.traje = o.position.y.toFixed(2); o.traverseVisible((m) => { if (m.isMesh) r.capy++; }); } if (/^(mala-do-capy|pato-substituto|tina-do-capy|boia-de-unicornio)$/.test(o.userData?.peca ?? '') && o.visible) r.pecas.push(o.userData.peca); }); return r; });

if (faz('fora')) {
  await p.goto(new URL('/?semNatal&semViagem&cena=clube', BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current?.def?.id === 'clube' && !window.jogo.transitioning); await p.waitForTimeout(400);
  const c = await contar(); ok(c.capy === MALHAS_DO_CAPY && c.traje === '1.75' && !c.pecas.length, `sem o ?aeroporto o Capy é o de sempre, na cadeira (${c.capy} malhas à vista) e sem as coisas das férias${c.pecas.length ? ` — ${c.pecas}` : ''}`);
  await abrir(); await p.waitForTimeout(500); ok(!(await p.evaluate(() => localStorage.getItem('aristory.save.v1') ?? '')).includes('viagem:'), 'o save de verdade não ganha nada da questzinha');
}

if (faz('convite')) {
  await abrir(); const teima = await p.evaluate(async () => { let c = null; window.jogo.current.world.root.traverse((o) => { if (o.userData?.peca === 'capy') c = o; }); window.jogo.releasePlayer(6, -7.5, 0); let antes = c.position.clone(), salto = 0, alto = 0; for (let n = 0; n < 260; n++) { await window.andar(1); salto = Math.max(salto, c.position.distanceTo(antes)); antes = c.position.clone(); alto = Math.max(alto, c.position.y); } return { salto, alto }; });
  ok(teima.alto > 0.6 && teima.salto < 0.32, `sozinho ele teima com a mala: pula em cima (${teima.alto.toFixed(2)} m) e nunca salta mais de ${teima.salto.toFixed(2)} m num passo`);
  const menu = async () => { await p.waitForTimeout(500); await abrir('/?aeroporto&cena=frente-da-casa&semCarroPorDentro', 'frente-da-casa'); await p.evaluate(() => window.andar(10)); const v = viver('frente:sair-de-carro', { fotos: /nada/, teto: 600 }); await p.waitForSelector('.mapa-do-bebito.pronto', { state: 'attached' }); const nomes = await p.evaluate(() => { const r = [...document.querySelectorAll('.mb-lugar:not(:disabled)')].map((b) => ({ aeroporto: 'Aeroporto' })[b.dataset.lugar] ?? b.dataset.lugar); document.querySelector('.mb-fechar').click(); return r; }); await v; return nomes; };
  ok(!(await menu()).includes('Aeroporto'), 'antes do convite o aeroporto não está no menu do carro'); await p.waitForTimeout(400); await abrir(); await p.evaluate(() => window.andar(10));
  const fim = await viver('clube:capy-de-ferias', { quer: ['Vamos!'], teto: 90, fotos: process.env.TODAS ? /./ : /carta|fala-(01|08|11|1[6-9]|22|37|38|4[0-9])$/ }), f = await ler(); console.log(f.split('\n').map((x) => `    ${x}`).join('\n')); await BANHO('o convite', fim); await p.evaluate(() => window.andar(10)); await foto('convite-solto');
  const c = await contar(); ok(await flag('viagem:capy-convidou') && await memoria('viagem-convite-do-capy') && !c.capy && c.pecas.includes('pato-substituto') && !c.pecas.includes('mala-do-capy'), 'o convite: a flag, a memória, ele e a mala foram embora, e o pato está na cadeira');
  for (const n of [0, 1, 2]) { await viver('clube:pato', { fotos: n ? /nada/ : /01/ }); } await BANHO('clube:pato', true);
  const depois = await menu(); ok(depois.includes('Aeroporto'), 'depois do convite o aeroporto está no menu do carro'); await p.evaluate(() => window.andar(20)); ok(/garagem/.test(await p.evaluate(() => document.body.innerText)), 'o próximo passo está no cartãozinho');
  await p.waitForTimeout(700); await p.goto(new URL('/?aeroporto&cena=clube', BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current?.def?.id === 'clube'); ok(await flag('viagem:capy-convidou') && !(await contar()).capy, 'recarregar: ele continua viajando, e o pato no posto');
}

if (faz('fila')) {
  await prontos(SO_CONVIDOU); await abrir('/?aeroporto&cena=aeroporto', 'aeroporto');
  const r = await p.evaluate(async () => { const w = window.jogo.current.world, a = {}; w.root.traverse((o) => { if (['capy', 'mala-do-capy'].includes(o.userData?.peca)) a[o.userData.peca] = o; }); window.jogo.releasePlayer(12, 2, 0); window.jogo.releaseCompanion(13, 2, 0); let c = a.capy, m = a['mala-do-capy'], antes = c.position.clone(), salto = 0, xs = [9, -9], longe = 0, fitas = 0; const onde = []; for (let n = 0; n < 1100; n++) { await window.andar(1); salto = Math.max(salto, c.position.distanceTo(antes)); antes = c.position.clone(); xs = [Math.min(xs[0], c.position.x), Math.max(xs[1], c.position.x)]; longe = Math.max(longe, Math.hypot(c.position.x - m.position.x, c.position.z - m.position.z)); if (!window.livre(c.position.x, c.position.z, 0.2) || !window.livre(m.position.x, m.position.z, 0.16)) { fitas++; onde.push([c, m].map((o) => `${o.position.x.toFixed(1)},${o.position.z.toFixed(1)}`).join(' ')); } } return { salto, xs, longe, fitas, onde: onde.filter((_, i) => i % 6 === 0) }; });
  ok(r.xs[0] < -4 && r.xs[1] > 6 && r.salto < 0.08 && r.longe < 1 && !r.fitas, `ele anda a fila inteira (de ${r.xs[0].toFixed(1)} a ${r.xs[1].toFixed(1)}), a mala a ${r.longe.toFixed(2)} m, sem atravessar fita${r.fitas ? ` — ${r.fitas} passos em cima de uma (ele e a mala): ${r.onde.join(' | ')}` : ''}`);
  for (const q of [0, 1, 2, 3]) { for (let n = 0; n < 200 && !(await p.evaluate(() => window.acha('aeroporto:capy').enabled)); n++) await p.evaluate(() => window.andar(6)); const x = await p.evaluate(async () => { const j = window.jogo, i = window.acha('aeroporto:capy'); window.fim = false; window.falas = []; window.quer = []; Promise.resolve(i.trigger(j)).then(() => { window.fim = true; }); return i.x; }); for (let n = 0; n < 40; n++) { const s = await p.evaluate(() => window.rodar(500)); if (s.fim) break; if (s.pede) { await p.evaluate(() => window.andar(18)); if (!q ? /0[135]$/.test(s.pede) : /01$/.test(s.pede)) await foto(`fila-${q}-${s.pede}`); await p.evaluate(() => window.segue()); } } if (!q) console.log((await ler()).split('\n').map((y) => `    ${y}`).join('\n')); await devolvido(`a fila (x ${x.toFixed(1)})`, true); await p.evaluate(() => window.andar(70)); }
  await pesar('o saguão com o Capy', 1, -5, 900);
}

if (faz('aviao')) {
  await prontos(SO_CONVIDOU); await abrir('/?aeroporto&cena=dentro-do-aviao', 'dentro-do-aviao'); await p.evaluate(() => window.andar(30)); ok(await flag('viagem:capy-embarcou'), 'entrar no avião depois do convite: ele embarcou junto');
  for (const ar of [false, true]) { if (ar) { await marcar('viagem:voando'); await p.waitForTimeout(600); await abrir('/?aeroporto&cena=dentro-do-aviao', 'dentro-do-aviao'); await p.evaluate(() => window.andar(30)); } for (const q of [0, 1]) { const f = await viver('aviao:capy', { fotos: q ? /nada/ : /0[1-4]$/ }); if (!q || ar) console.log((await ler()).split('\n').map((y) => `    ${y}`).join('\n')); await devolvido('aviao:capy', f); } }
  await alcance(6);
}

if (faz('chales')) {
  await prontos({ ...SO_CONVIDOU, 'viagem:capy-embarcou': true, 'viagem:la': true, 'viagem:cidadezinha': true, 'chales:recebidos': true, 'chales:ofuro': false }); await abrir('/?aeroporto&chales&semChegada', 'chales'); await p.evaluate(() => window.andar(30)); const antes = await p.evaluate(() => window.jogo.roda().fichas);
  for (const q of [0, 1, 2, 3]) { const f = await viver('chales:capy', { fotos: q ? /nada/ : /(0[17]|12|15)$/ }); if (!q) { console.log((await ler()).split('\n').map((y) => `    ${y}`).join('\n')); ok(await flag('viagem:capy-de-molho') && await memoria('viagem-capy-de-molho') && (await p.evaluate(() => window.jogo.roda().fichas)) === antes + 2, 'a questzinha fecha: a flag, a memória e as duas fichas'); } await devolvido('chales:capy', f); }
  const o = await viver('chales:ofuro', { quer: ['Entrar'], fotos: /fala-04/ }), f = await ler(); ok(/Capy: Podem namorar/.test(f), 'quem entra no ofurô ganha o recado dele'); await devolvido('chales:ofuro', o); await foto('chales-solto'); await alcance(12);
}

if (faz('volta')) {
  await prontos({ ...SO_CONVIDOU, 'viagem:capy-embarcou': true, 'viagem:capy-de-molho': true, 'capy-conhecido': true }); await abrir('/?aeroporto&cena=clube', 'clube'); await p.evaluate(() => window.andar(30)); const c = await contar();
  ok(c.capy === MALHAS_DO_CAPY && c.traje === '1.75' && c.pecas.join() === 'pato-substituto', `ele voltou à cadeira, de uniforme, com o pato do lado (${c.capy} malhas, ${c.pecas})`); const f = await viver('clube:salva-vidas', { fotos: /01/ }); await BANHO('clube:salva-vidas', f);
}

// (as peças novas, medidas antes da junção, com as de quina redonda também)
if (faz('coplanar')) for (const [cena, q, fs] of [['clube', '&convite', {}], ['clube', '&cena=clube', SO_CONVIDOU], ['chales', '&chales&semChegada', { ...SO_CONVIDOU, 'viagem:capy-embarcou': true, 'viagem:la': true }]]) {
  if (Object.keys(fs).length) await prontos(fs); await abrir(`/?aeroporto${q}&semFundir`, cena);
  const r = await p.evaluate(() => {
    const raiz = window.jogo.current.world.root, vistas = new Set(), achados = []; let n = 0; const V = window.jogo.playerPosition().constructor;
    raiz.traverse((peca) => {
      const nome = peca.userData?.peca; if (!/^(mala-do-capy|pato-substituto|tina-do-capy|boia-de-unicornio|camisa-dobrada)$/.test(nome ?? '') || vistas.has(nome)) return; vistas.add(nome); peca.updateWorldMatrix(true, true); const inv = peca.matrixWorld.clone().invert(), cx = [];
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

await browser.close(); if (erros.length) { console.log(`✗ erros no console:\n${[...new Set(erros)].slice(0, 6).join('\n')}`); falhas.push('console'); }
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
