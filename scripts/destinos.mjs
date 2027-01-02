/**
 * A SALA DOS DESTINOS do aeroporto grande (`docs/VIAGEM-DOS-BEBITOS.md`), só no `?aeroporto`:
 *
 * - FORA: sem o `?aeroporto` ela não existe;
 * - SAGUAO: o portal ao lado do painel leva e traz, tudo alcançável; antes de ver o destino o painel e o cartão não sabem
 *   ("ainda não sei", "???"), e depois sabem;
 * - PRIMEIRA: assoprar as nuvens, as luzes, o voo rio acima (a câmera sem salto) e a conversa, fala por fala;
 * - OUTRAS: voar outra vez, anoitecer e amanhecer (a luz da sala volta), só olhar, e recarregar com a ilha já aberta;
 * - COISAS: a janela, as cortininhas (abrem uma fresta e batem), a rota, o folheto, as malas e o sofá, duas vezes cada;
 * - PESO e COPLANAR.
 *
 * O relógio é do TESTE (como no `ferias.mjs`): cada passo do jogo é de 0,05 s, e só a foto desenha.
 *
 * Uso: node scripts/destinos.mjs /tmp/de   (SO=fora|saguao|primeira|outras|coisas|peso|coplanar; QUEM=renan; CEL=1; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/de', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), IDS = process.env.IDS?.split(',');
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 960, height: 600 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 400)); });

const abrir = async (q = '/?aeroporto&destinos', cena = 'sala-dos-destinos') => {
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

const DESTINO_VISTO = 'viagem:destino-visto', ler = () => p.evaluate(() => window.falas.join('\n')), mostrar = async () => console.log((await ler()).split('\n').map((x) => `    ${x}`).join('\n'));
/** a câmera, medida de passo em passo (o maior tranco), enquanto a interação anda */
const medirCamera = () => p.evaluate(() => { const j = window.jogo, u = window.tranco = { maior: 0, passos: 0 }; let a = null; const ant = window.andar; window.andar = async (n) => { for (let i = 0; i < n; i++) { await ant(1); const c = j.camOmbro, on = j.emCameraDeCena(); if (on && c) { const q = c.position.clone(); if (a) { const d = q.distanceTo(a); u.passos++; if (d > u.maior && !window.corte) u.maior = d; } a = q; } else a = null; } }; });

if (faz('fora')) {
  await p.goto(new URL('/?semNatal&semViagem&cena=sala-dos-destinos', BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000); ok(await p.evaluate(() => window.jogo?.current?.def?.id) !== 'sala-dos-destinos', 'sem o ?aeroporto a sala não existe'); erros.length = 0;
}

if (faz('saguao')) {
  await abrir(); await marcar(DESTINO_VISTO, false); await marcar('viagem:cidadezinha', false); await marcar('viagem:checkin', false); await p.waitForTimeout(600);
  await abrir('/?aeroporto&cena=aeroporto', 'aeroporto'); const linha = () => p.evaluate(() => { let c = null; window.jogo.current.world.root.traverse((o) => { if (o.name === 'palhetas') c = o; }); return !!c && window.jogo.current.world.root.userData.painelDePalhetas.alvo.join(''); });
  ok(/AINDA NAO SEI/.test(await linha()), 'antes: o painel de partidas ainda não sabe'); await alcance(6000);
  await p.evaluate(async () => { const j = window.jogo; j.releasePlayer(-18.72, -13.4, Math.PI); j.releaseCompanion(-17.9, -12.6, Math.PI); await window.andar(12); }); ok(await p.evaluate(() => window.quem(-18.72, -13.4)?.id === 'door:sala-dos-destinos:do-saguao'), 'na frente do portal o E é o dele'); await foto('portal');
  await p.evaluate(() => { void window.quem(-18.72, -13.4).trigger(window.jogo); }); ok(await passar('sala-dos-destinos'), 'o portal leva à sala'); await p.evaluate(() => window.andar(12)); await foto('chegada'); const a = await estado(); ok(a.livres && !a.preso, 'quem chega fica fora dos colisores'); await alcance(700);
  await p.evaluate(() => { void window.jogo.current.world.interactables.find((i) => i.id.startsWith('door:aeroporto')).trigger(window.jogo); }); ok(await passar('aeroporto'), 'e a porta devolve ao saguão'); await p.evaluate(() => window.andar(12)); await foto('de-volta'); ok((await estado()).livres, 'de volta, na frente do portal, fora dos colisores');
  await marcar(DESTINO_VISTO); await p.waitForTimeout(600); await abrir('/?aeroporto&cena=aeroporto', 'aeroporto'); const l = await linha(); ok(!/AINDA NAO SEI/.test(l) && /JUNTINHOS/.test(l), `depois: o painel sabe ("${l.slice(-42).trim()}")`);
  await marcar('viagem:checkin', false); const c = await viver('aeroporto:totem', { fotos: /carta|fala-0[45]/ }); await mostrar(); await devolvido('o check-in sabendo o destino', c); await viver('aeroporto:painel', { fotos: /fala-0[45]/ }); await devolvido('o painel', true);
  await p.waitForTimeout(600); await abrir('/?aeroporto&cena=sala-de-embarque', 'sala-de-embarque'); await p.evaluate(async () => { const i = window.acha('sala:embarcar'), j = window.jogo; j.releasePlayer(i.x, i.z + 1.6, 0); j.releaseCompanion(i.x + 0.9, i.z + 1.8, 0); await window.andar(20); }); await foto('portao');
}

if (faz('primeira')) {
  await abrir(); await p.evaluate(async () => { const j = window.jogo; j.releasePlayer(-1.6, 3.6, 0); j.releaseCompanion(-2.4, 3.9, 0); await window.andar(20); }); await foto('embrulhada'); await medirCamera();
  const i0 = await p.evaluate(() => window.aristoryAeroporto.destinos.maquete.nuvens); ok(i0 === 0, 'a ilha está embrulhada'); await p.evaluate(() => window.tocar('destinos:ilha', []));
  let sopro = 0, voo = 0; for (let n = 0; n < 900; n++) { const r = await p.evaluate(() => window.rodar(4)); if (r.fim) break; if (r.pede) { await p.evaluate(() => window.andar(18)); await foto(`primeira-${r.pede}`); await p.evaluate(() => window.segue()); continue; } const s = await p.evaluate(() => { const m = window.aristoryAeroporto.destinos.maquete; return { n: m.nuvens, l: m.luzes, falas: window.falas.length }; }); if (s.falas === 5 && ++sopro % 3 === 1 && sopro < 30) await foto(`sopro-${String(sopro).padStart(2, '0')}`); if (s.n === 1 && s.falas >= 9 && ++voo % 8 === 1) await foto(`voo-${String(voo).padStart(2, '0')}`); }
  await mostrar(); const e = await p.evaluate(() => { const m = window.aristoryAeroporto.destinos.maquete; return { n: m.nuvens, l: m.luzes, a: m.aviaoNoAr, t: window.tranco, r: window.acha('destinos:ilha').label }; }); await devolvido('assoprar as nuvens', await flag(DESTINO_VISTO) && await memoria('viagem-destinos')); ok(e.n === 1 && e.l === 1 && e.a > 0.99, 'a ilha ficou aberta, acesa e com o aviãozinho no ar'); ok(e.r === 'Ver o destino', 'e o prompt virou "Ver o destino"'); console.log(`  a câmera: ${e.t.passos} passos, o maior de ${e.t.maior.toFixed(2)} m (com os cortes)`); await foto('solta');
}

if (faz('outras')) {
  await abrir('/?aeroporto&destinos&visto'); ok(await p.evaluate(() => { const m = window.aristoryAeroporto.destinos.maquete; return m.nuvens === 1 && m.luzes === 1; }), 'quem já viu encontra a ilha aberta'); const luz = () => p.evaluate(() => { const j = window.jogo; return [j.sun?.intensity ?? 0, j.scene.background?.getHex?.() ?? 0].join(); }), antes = await luz();
  const f = await viver('destinos:ilha', { quer: ['Fazer anoitecer', 'Voar', 'Só olhar', 'Só olhar', 'Fazer amanhecer', 'Fazer anoitecer', 'Pronto'], fotos: /./ }); await mostrar(); await p.evaluate(() => window.andar(40)); await devolvido('ver o destino outra vez', f); ok(await luz() === antes && await p.evaluate(() => window.aristoryAeroporto.destinos.maquete.noite) === 0, 'a luz da sala voltou'); await foto('outras-solta');
}

if (faz('coisas')) {
  await abrir('/?aeroporto&destinos&visto'); const ids = IDS ?? await p.evaluate(() => window.jogo.current.world.interactables.map((i) => i.id).filter((i) => i.startsWith('destinos:') && i !== 'destinos:ilha'));
  for (const id of ids) for (const q of [0, 1, 2]) { const f = await viver(id, { fotos: q ? /nada/ : /./ }); if (q < 2) await mostrar(); await p.evaluate(() => window.andar(8)); await devolvido(id, f); }
  ok(await p.evaluate(() => window.aristoryAeroporto.destinos.parede.aberta.join()) === '1,0,0,0,0', 'as cortininhas voltaram ao lugar');
}

if (faz('peso')) { await abrir('/?aeroporto&destinos&visto'); await pesar('a sala dos destinos', -1.5, 2.6, 420); await abrir('/?aeroporto&cena=aeroporto', 'aeroporto'); await pesar('o saguão com o portal', -15, -9, 900); }

if (faz('coplanar')) {
  await abrir('/?aeroporto&destinos&visto&semFundir');
  const r = await p.evaluate(() => {
    const raiz = window.jogo.current.world.root, vistas = new Set(), achados = []; let n = 0; const V = window.jogo.playerPosition().constructor;
    raiz.traverse((peca) => {
      const nome = peca.userData?.peca; if (!/destinos|avioneta|parede-de-aviao|painel-da-rota|estante-de-folhetos|malas-de-viajante|mureta-da-noite|maquete/.test(nome ?? '') || vistas.has(nome)) return; vistas.add(nome); peca.updateWorldMatrix(true, true); const inv = peca.matrixWorld.clone().invert(), cx = [];
      peca.traverse((m) => {
        if (!m.visible || !m.isMesh || m.isInstancedMesh || !/Box/.test(m.geometry.type) || Array.isArray(m.material) || m.material.transparent) return; const M = inv.clone().multiply(m.matrixWorld), e = M.elements; if ([0, 1, 2, 4, 5, 6, 8, 9, 10].some((i) => Math.abs(e[i]) > 1e-4 && Math.abs(Math.abs(e[i]) - 1) > 1e-4)) return;
        m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(M); cx.push({ min: b.min.toArray(), max: b.max.toArray(), cor: m.material.color.getHex() });
      });
      n += cx.length; for (let i = 0; i < cx.length; i++) for (let k = i + 1; k < cx.length; k++) { const A = cx[i], B = cx[k]; if (A.cor === B.cor) continue; for (let x = 0; x < 3; x++) { const o = (x + 1) % 3, q = (x + 2) % 3, a = Math.min(A.max[o], B.max[o]) - Math.max(A.min[o], B.min[o]), c = Math.min(A.max[q], B.max[q]) - Math.max(A.min[q], B.min[q]); if (a < 0.02 || c < 0.02 || a * c < 0.002) continue; for (const f of ['min', 'max']) { if (x === 1 && f === 'min') continue; if (Math.abs(A[f][x] - B[f][x]) < 0.0012) achados.push(`${nome}: ${'xyz'[x]} ${f} ${A[f][x].toFixed(3)} · ${(a * c).toFixed(3)} m² · #${A.cor.toString(16)} × #${B.cor.toString(16)}`); } } }
    }); void V;
    return { n, achados };
  });
  ok(r.achados.length === 0, `a sala: ${r.n} caixas, ${r.achados.length} pares de faces no mesmo plano`); for (const a of [...new Set(r.achados)].slice(0, 40)) console.log('   ' + a);
}

await browser.close(); if (erros.length) { console.log(`✗ erros no console:\n${[...new Set(erros)].slice(0, 6).join('\n')}`); falhas.push('console'); }
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
