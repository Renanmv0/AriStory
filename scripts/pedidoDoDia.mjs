/**
 * O PEDIDO DO DIA dos chalés (`?aeroporto&chales`, `src/eventos/chales/pedidoDoDia/`, `docs/CHALES.md`), com o relógio na mão do
 * teste (só a foto desenha):
 *
 *  - `regras` (sem navegador): os cinco se revezam, ninguém pede dois dias seguidos, sem conhecer o Seu Aquino só os castores pedem,
 *    o mesmo dia dá sempre o mesmo pedido, e o mesmo pedido só volta em quinze dias;
 *  - `lugares`: a caixinha e cada canto onde uma coisa pode cair: chega-se a pé, nada em cima de colisor, e uma foto de cada;
 *  - `jogar`: os quinze pedidos do começo ao fim, metade pela caixinha e metade falando direto com quem pede: a ficha cai uma vez só,
 *    recarregar no meio não perde nada, os prompts de sempre voltam, e no dia seguinte tem outro;
 *  - `recados`: os cinco papéis na tela, na letra de cada um.
 *
 * Uso: node scripts/pedidoDoDia.mjs /tmp/pd   (SO=…; QUAIS=oculos,censo; CEL=1; QUEM=renan; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/pd', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), IDS = process.env.IDS?.split(',');
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 960, height: 600 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 400)); });

const abrir = async (q = '/?aeroporto&chales&semChegada', cena = 'chales') => {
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
    j.ui.fade = async () => {}; const carta = j.lerCarta.bind(j); j.lerCarta = async (c) => { window.falas.push(`[lê: ${c.titulo}]`); const q = carta(c); await parar('carta'); j.ui.fecharMemorias(); await q; };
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
  for (let n = 0; n < teto; n++) { const r = await p.evaluate(() => window.rodar(700)); if (r.fim) return true; if (r.pede) { await p.evaluate(() => window.andar(18)); if (fotos?.test(r.pede)) await new Promise((q) => setTimeout(q, r.pede === 'carta' ? 700 : 0)).then(() => foto(`${curto}-${r.pede}`)); await p.evaluate(() => window.segue()); } }
  return false;
};
const estado = () => p.evaluate(() => { const j = window.jogo, a = j.playerPosition(), b = j.companionPosition(), c = window.aristoryAeroporto.chales, d = { piso: { 'chale-vip': c.pisoDoVip, chales: c.piso }[j.current.def.id] ?? (() => 0) }; return { preso: j.player.locked, plantado: j.parceiro.hasOrder && !j.parceiro.riding, camera: j.emCameraDeCena(), livres: window.livre(a.x, a.z, 0.3) && window.livre(b.x, b.z, 0.3), piso: Math.abs(j.player.position.y - d.piso(a.x, a.z)) < 0.05, falas: window.falas, traje: j.traje ?? 'normal', onde: [+a.x.toFixed(1), +a.z.toFixed(1)] }; });
const devolvido = async (id, fim) => { await p.evaluate(() => window.andar(8)); const e = await estado(); ok(fim && !e.preso && !e.plantado && !e.camera && e.livres && e.piso && e.traje === 'normal', `${id}: ${e.falas.filter((f) => f[0] !== '?').length} falas, tudo devolvido${fim ? '' : ' — NÃO ACABOU'}${e.preso ? ' — presos' : ''}${e.plantado ? ' — quem acompanha ficou plantado' : ''}${e.camera ? ' — a câmera ficou' : ''}${e.livres ? '' : ` — dentro de um colisor em ${e.onde}`}${e.piso ? '' : ' — fora do piso'}${e.traje === 'normal' ? '' : ' — ainda de banho'}`); return e; };
const memoria = (id) => p.evaluate((i) => window.jogo.save.memories.some((m) => m.id === i), id);

const QUAIS = process.env.QUAIS?.split(',');
if (faz('regras')) {
  const { build } = await import('esbuild'), s = await build({ entryPoints: ['src/eventos/chales/pedidoDoDia/pedidos.ts'], bundle: true, write: false, format: 'esm', platform: 'neutral' }), M = await import(`data:text/javascript;base64,${Buffer.from(s.outputFiles[0].text).toString('base64')}`);
  const n0 = M.numeroDoDia('2026-12-29'), dias = Array.from({ length: 60 }, (_, i) => M.montarOPedido(n0 + i, M.indiceDoDia(n0 + i, true)));
  ok(M.TODOS.length === 15 && new Set(M.TODOS.map((q) => q.id)).size === 15 && M.MORADORES.every((m) => M.PEDIDOS[m].every((q) => q.de === m)), 'quinze pedidos, três de cada um dos cinco');
  ok(dias.every((d, i) => i < 5 || new Set(dias.slice(i - 4, i + 1).map((q) => q.pedido.de)).size === 5), 'a cada cinco dias, os cinco pedem uma vez'); ok(dias.every((d, i) => i < 15 || dias[i - 15].pedido.id === d.pedido.id) && dias.every((d, i) => dias.slice(Math.max(0, i - 14), i).every((q) => q.pedido.id !== d.pedido.id)), 'o mesmo pedido só volta em quinze dias');
  const semDono = Array.from({ length: 60 }, (_, i) => M.TODOS[M.indiceDoDia(n0 + i, false)]); ok(semDono.every((q) => ['toco', 'tora', 'gravetinho'].includes(q.de) && !(q.jeito === 'levar' && [q.origem, q.destino].some((m) => M.DE_DENTRO.includes(m)))), 'sem conhecer o Seu Aquino, só os castores pedem, e nada passa pela casa grande');
  ok(dias.every((d, i) => JSON.stringify(d) === JSON.stringify(M.montarOPedido(n0 + i, d.indice))) && dias.every((d) => new Set(d.locais).size === d.locais.length && d.locais.length === { achar: 1, juntar: 3, esconde: 1 }[d.pedido.jeito] || !['achar', 'juntar', 'esconde'].includes(d.pedido.jeito)), 'o mesmo dia dá sempre o mesmo pedido, com as coisas em lugares diferentes');
  const linhas = M.TODOS.flatMap((q) => [...q.pede, ...q.entrega, ...(q.achou ?? []), ...(q.pega ?? []), ...(q.la ?? []), ...(q.errou ?? [])]); ok(linhas.every((l) => l[1].length <= 112) && !/\brat[oa]|camundongo/i.test(JSON.stringify(M.PEDIDOS)), `${linhas.length} falas, todas curtas (a maior: ${Math.max(...linhas.map((l) => l[1].length))} letras)`);
}
const liberar = () => p.evaluate(() => { const j = window.jogo; j.setFlag('chales:recebidos'); j.setFlag('chales:dono'); for (const f of window.aristoryAeroporto.pedido.apresentados) j.setFlag(f); });
/** o dia e o pedido que o teste quer (um dia novo para cada um: a conta do save só cresce) */
let mes = '02'; const marcar = (i) => p.evaluate(async ([i, mes]) => { const d = window.aristoryAeroporto.pedido.dep; d.indice = i; d.dia = `2027-${mes}-${String(i + 1).padStart(2, '0')}`; await window.andar(14); const h = window.aristoryAeroporto.pedido.hoje(); return { id: h.pedido.id, jeito: h.pedido.jeito, de: h.pedido.de, origem: h.pedido.origem, destino: h.pedido.destino, fase: h.fase, locais: h.locais }; }, [i, mes]);
const situacao = () => p.evaluate(() => { const j = window.jogo, h = window.aristoryAeroporto.pedido.hoje(); return { fase: h.fase, achados: h.achados, fichas: j.roda().fichas, mao: ['ari', 'renan'].length, rotulos: Object.fromEntries(j.current.world.interactables.filter((i) => /toco|tora|gravetinho$|fonte|recados|dono|nemesio/.test(i.id)).map((i) => [i.id.replace(/.*:/, ''), i.label])) }; });

if (faz('lugares')) {
  await abrir(); { const r = await p.evaluate(async () => { const j = window.jogo, d = window.aristoryAeroporto.pedido.dep; j.setFlag('chales:recebidos'); j.setFlag('chales:conheceu-o-toco', false); d.dia = '2027-01-01'; d.indice = 0; await window.andar(14); const antes = window.acha('chales:toco').label; j.setFlag('chales:conheceu-o-toco'); await window.andar(14); return [antes, window.acha('chales:toco').label]; }); ok(!/pedido/.test(r[0]) && /pedido/.test(r[1]), `quem ainda não se apresentou não pede favor (${r.join(' → ')})`); }
  await liberar(); await p.evaluate(() => window.andar(20));
  const r = await p.evaluate(() => { const A = window.aristoryAeroporto.pedido, a = window.jogo.playerPosition(), pts = window.varrer(a.x, a.z), piso = window.aristoryAeroporto.chales.piso; return Object.entries(A.locais).map(([n, [x, z]]) => { let d = 1e9, q = null; for (const [px, pz] of pts) { const e = Math.hypot(px - x, pz - z); if (e < d) { d = e; q = [px, pz]; } } const quem = window.jogo.current.world.interactables.filter((i) => !/pedido|achei/.test(i.id) && i.distanceTo(x, z) < i.radius).map((i) => i.id); return { n, d, q, livre: window.livre(x, z, 0.24), piso: +piso(x, z).toFixed(2), quem }; }); });
  for (const l of r) ok(l.d < 0.35 && l.livre && l.piso > -0.12, `${l.n}: a pé até ${l.d.toFixed(2)} m, piso ${l.piso}${l.livre ? '' : ', DENTRO DE COLISOR'}${l.quem.length ? ` (perto de ${l.quem.join(', ')})` : ''}`);
  const c = await p.evaluate(() => { const i = window.acha('chales:recados'), a = window.jogo.playerPosition(); return { chega: window.varrer(a.x, a.z).some(([x, z]) => Math.hypot(x - i.x, z - i.z) < 0.3), quem: window.quem(i.x, i.z)?.id }; }); ok(c.chega && c.quem === 'chales:recados', `a caixinha: chega-se nela, e o E é dela (${c.quem})`);
  if (!process.env.SEM_FOTOS) for (const l of r) { await p.evaluate(async ([n, q]) => { const j = window.jogo, A = window.aristoryAeroporto.pedido, [x, z] = A.locais[n]; const f = Math.atan2(x - q[0], z - q[1]); A.dep.indice = 11; A.dep.dia = '2027-01-01'; j.releasePlayer(q[0] + 0.1, q[1] + 0.9, 3.1); j.releaseCompanion(q[0] + 1.0, q[1] + 0.8, 3.1); const g = j.current.world.root.getObjectByName('coisas-do-pedido'); const h = A.hoje(); if (h.fase === 'novo') j.bump('pedido:fase', h.data * 10 + 1 - j.stat('pedido:fase')); await window.andar(30); const c = g.children[0]; c.visible = true; c.position.set(x, window.aristoryAeroporto.chales.piso(x, z), z); await window.andar(1); c.visible = true; }, [l.n, l.q]); await foto(`lugar-${l.n}`); }
}

if (faz('recados')) {
  await abrir(); await liberar();
  for (const i of process.env.TODOS ? Array.from({ length: 15 }, (_, k) => k) : [0, 3, 6, 9, 12]) { const h = await marcar(i); if (h.fase !== 'novo') continue; const foi = await viver('chales:recados', { fotos: /carta/ }); const s = await situacao(); ok(foi && s.fase === 'aceito', `o recado de ${h.de} (${h.id}) abre na tela e fica combinado`); if (!process.env.SEM_FOTOS) await p.screenshot({ path: `${OUT}/depois-${h.id}.png` }); const { rename } = await import('node:fs/promises'); if (!process.env.SEM_FOTOS) await rename(`${OUT}/recados-carta${CEL ? '-cel' : ''}.png`, `${OUT}/recado-${h.id}${CEL ? '-cel' : ''}.png`).catch(() => {}); }
}

if (faz('jogar')) {
  mes = '03';
  const ONDE = { toco: 'chales:toco', tora: 'chales:tora', gravetinho: 'chales:gravetinho', nemesio: 'casa-grande:nemesio', aquino: 'casa-grande:dono' }, dentro = (m) => m === 'nemesio' || m === 'aquino';
  await abrir(); await liberar(); await p.evaluate(async () => { const d = window.aristoryAeroporto.pedido.dep; d.dia = '2027-02-28'; d.indice = 4; await window.andar(14); }); const DE_SEMPRE = (await situacao()).rotulos; let fichas = (await situacao()).fichas, feitos = 0;
  const cena = () => p.evaluate(() => window.jogo.current.def.id), ir = async (m) => { const quer = dentro(m) ? 'casa-grande' : 'chales'; if ((await cena()) === quer) return; await p.evaluate(([c, e]) => { void window.jogo.goTo(c, e); }, [quer, quer === 'chales' ? 'casa-grande' : undefined]); for (let i = 0; i < 60; i++) { if (await p.evaluate(async (c) => { await window.andar(4); return window.jogo.current?.def?.id === c && !window.jogo.transitioning; }, quer)) break; await p.waitForTimeout(40); } await p.evaluate(() => window.andar(20)); };
  const falar = async (m, op = {}) => { await ir(m); return viver(ONDE[m], { fotos: /./, ...op }); };
  for (let i = 0; i < 15; i++) {
    const h0 = await marcar(i); if (QUAIS && !QUAIS.includes(h0.id)) continue; const h = h0, pelaCaixa = i % 2 === 0; let foi = true, t = '';
    if (pelaCaixa) { await ir('toco'); foi &&= await viver('chales:recados', { fotos: null }); } else foi &&= await falar(h.de);
    let s = await situacao(); if (s.fase !== 'aceito') t += ' NÃO ACEITOU';
    if (h.jeito === 'achar' || h.jeito === 'juntar') { await ir('toco'); const n = h.locais.length; for (let k = 0; k < n; k++) { foi &&= await viver(`chales:pedido-${k}`, { fotos: k ? null : /01/ }); if (k === 0 && i === 2) { await abrir(); await marcar(i); s = await situacao(); if (s.achados !== 1) t += ' RECARREGAR PERDEU'; } } }
    if (h.jeito === 'levar' && !(s.achados & 1)) foi &&= await falar(h.origem);
    if (h.jeito === 'visitar') { await ir('toco'); foi &&= await viver('chales:fonte'); }
    if (h.jeito === 'levar') foi &&= await falar(h.destino); else if (h.jeito === 'esconde') { foi &&= await viver('chales:gravetinho', { fotos: null }); await p.evaluate(() => window.andar(40)); foi &&= await viver('chales:achei-o-gravetinho'); }
    else if (h.jeito === 'contar') { const cs = await p.evaluate(() => window.aristoryAeroporto.pedido.certo()); foi &&= await falar(h.de, { quer: [String(cs + 1), String(cs - 1)].slice(0, 1) }); s = await situacao(); if (s.fase === 'feito') t += ' PAGOU O NÚMERO ERRADO'; foi &&= await falar(h.de, { quer: [String(cs)] }); } else foi &&= await falar(h.de);
    s = await situacao(); feitos++; ok(foi && !t && s.fase === 'feito' && s.fichas === fichas + 1, `${h.id} (${h.de}, ${h.jeito}, ${pelaCaixa ? 'pela caixinha' : 'falando direto'}): ${fichas} → ${s.fichas} ficha${t}`); await devolvido(`depois de ${h.id}`, true); fichas = s.fichas;
    if (['oculos', 'cones'].includes(h.id) && !process.env.SEM_FOTOS) { await viver('chales:toco', { fotos: /01/ }); await (await import('node:fs/promises')).rename(`${OUT}/toco-fala-01${CEL ? '-cel' : ''}.png`, `${OUT}/depois-${h.id}${CEL ? '-cel' : ''}.png`); }
    await p.evaluate(() => window.andar(14)); s = await situacao(); const mudou = Object.entries(s.rotulos).filter(([k, v]) => DE_SEMPRE[k] && v !== DE_SEMPRE[k] && k !== 'recados'); if (mudou.length) ok(false, `os prompts de sempre voltam (${JSON.stringify(mudou)})`);
  }
  { const r = await p.evaluate(async () => { const d = window.aristoryAeroporto.pedido.dep; d.dia = '2027-01-05'; d.indice = 0; await window.andar(14); return window.aristoryAeroporto.pedido.hoje().fase; }); ok(r === 'feito', `o relógio do aparelho atrasado não abre outro pedido (${r})`); }
  if (!QUAIS) { ok(await memoria('chales-pedido') && await memoria('chales-pedidos-todos'), 'as duas memórias: o primeiro favor, e os cinco ajudados'); await ir('toco'); await viver('chales:toco', { fotos: null }); ok((await situacao()).fichas === fichas, 'falar de novo com quem já foi ajudado não paga outra ficha'); const h = await p.evaluate(async () => { const d = window.aristoryAeroporto.pedido.dep; d.dia = '2027-04-20'; d.indice = null; await window.andar(14); return window.aristoryAeroporto.pedido.hoje().fase; }); ok(h === 'novo', 'e no dia seguinte tem recado novo'); }
}
ok(!erros.length, `nenhum erro no console${erros.length ? ': ' + [...new Set(erros)].slice(0, 4).join(' | ') : ''}`);
await browser.close(); console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTudo certo.'); process.exit(falhas.length ? 1 : 0);
