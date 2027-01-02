/**
 * OS CHALÉS DO RIO, o destino da viagem dos bebitos (`docs/CHALES.md`), só no `?aeroporto`.
 *
 * - FORA: sem o `?aeroporto` a cena não existe, e o save de verdade não muda;
 * - ANDAR: a varredura de onde a dupla anda a partir do pórtico: ninguém pisa na água fora da ponte, das pedras de pular
 *   e do cais; as duas margens, a ponte e as pedras se atravessam; e todo ponto de interação tem lugar alcançável em que
 *   o prompt é o DELE;
 * - BOIA: a descida do rio inteira, com uma foto por tomada: os momentos na ordem, o pulo por cima das pedras (medido), a
 *   boia sempre na água e longe das pilastras, os dois de banho e deitados embaixo da ponte, a memória e tudo devolvido;
 * - FAZER: cada interação pela mão do teste, com foto de cada fala: no fim a dupla solta, a câmera de volta, fora dos
 *   colisores e da água, as memórias;
 * - OBRA: a missão dos cinco gravetos: antes do pedido eles não existem, cada um pego no lugar, recarregar no meio, a
 *   barragem pronta, as rabadas, o coração em cima dela e o de novo;
 * - VIP: o Chalé VIP: a porta sem e com a chave, a primeira vez lá dentro, cada interação do salão, o peso e a saída;
 * - CASA e CASA2: a casa grande por dentro (a primeira visita ao Seu Aquino, cada canto, os parabéns do prêmio secreto);
 * - CORACAO: o chalé do coração (só com a chave do dono), a primeira vez, cada canto e a saída;
 * - CHEGADA: a cena de abertura (o Gravetinho na recepção), fala por fala, com foto; recarregar sem repetir; o sininho
 *   (só tocar, e a visita outra vez) e quem já conhecia o dono;
 * - VISITA: só a visita-relâmpago, pelo sininho: uma foto por parada, e a cachoeira quadro a quadro (o Gravetinho subindo os
 *   degraus aos pulos: nenhum estalo, no alto virado para a tela, e passar a fala no meio não o arrasta para a parada seguinte);
 * - PESO: os desenhos e os triângulos (o teto de cada vista).
 *
 * O relógio é do TESTE: a página não desenha sozinha, cada passo do jogo é de 0,05 s, e só a foto desenha — por isso
 * uma descida de um minuto roda em segundos.
 *
 * Uso: node scripts/chales.mjs /tmp/ch   (SO=fora|chegada|visita|andar|boia|fazer|obra|vip|casa|casa2|coracao|peso; IDS=ofuro,foto; QUEM=renan; CEL=1; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/ch', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), IDS = process.env.IDS?.split(',');
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 960, height: 600 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 400)); });

const abrir = async (q = '/?aeroporto&chales&semChegada', cena = 'chales') => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await p.waitForTimeout(cena === 'chales' ? 500 : 50);
  await p.evaluate((quem) => {
    // (o pedido do dia muda a conversa de quem é a vez: ele tem teste próprio, o `pedidoDoDia.mjs`)
    if (window.aristoryAeroporto?.pedido) window.aristoryAeroporto.pedido.dep.desligado = true;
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

if (faz('fora')) {
  await p.goto(new URL('/?semNatal&semViagem&cena=chales', BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000);
  ok(await p.evaluate(() => window.jogo?.current?.def?.id) !== 'chales', 'sem o ?aeroporto os chalés não existem'); erros.length = 0;
  await abrir(); await p.evaluate(() => { window.jogo.setFlag('chales:teste'); }); await p.waitForTimeout(500);
  ok(!(await p.evaluate(() => localStorage.getItem('aristory.save.v1') ?? '')).includes('chales:'), 'o save de verdade não ganha nada dos chalés');
}

if (faz('andar')) {
  await abrir();
  const r = await p.evaluate(() => {
    const j = window.jogo, d = window.aristoryAeroporto.chales; j.setFlag('chales:obra-pedida'); return window.andar(3).then(() => {
      const a = j.playerPosition(), pts = window.varrer(a.x, a.z); let naAgua = 0, pior = null, esq = 0, dir = 0;
      for (const [x, z] of pts) { const q = d.doRio(x, z); if (q.fora < -0.55 && d.piso(x, z) < -0.2) { naAgua++; pior ??= [x.toFixed(1), z.toFixed(1), q.fora.toFixed(2)]; } if (q.fora > 1) { if (q.l > 0) dir++; else esq++; } }
      const achou = new Set(); for (const [x, z] of pts) { const q = window.quem(x, z); if (q?.id) achou.add(q.id); }
      const todos = j.current.world.interactables.filter((i) => i.id && i.available).map((i) => i.id);
      return { n: pts.length, naAgua, pior, esq, dir, todos: todos.length, faltam: todos.filter((i) => !achou.has(i)), baixo: Math.min(...pts.map(([x, z]) => d.piso(x, z))) };
    });
  });
  ok(r.n > 9000 && r.esq > 2500 && r.dir > 2500, `${r.n} pontos pisáveis, nas duas margens (${r.esq} de cá, ${r.dir} de lá)`);
  ok(r.naAgua === 0, `ninguém pisa na água fora da ponte, das pedras e do cais${r.naAgua ? ` — ${r.naAgua} pontos, como ${r.pior}` : ''}`);
  ok(r.faltam.length === 0, `os ${r.todos} prompts são alcançáveis${r.faltam.length ? ` — FALTAM: ${r.faltam.join(', ')}` : ''}`);
  // a travessia de verdade: o piso da ponte e o das pedras, sem degrau brusco
  const ponte = await p.evaluate(() => { const d = window.aristoryAeroporto.chales, i = window.acha('chales:ponte'); let salto = 0, alto = 0, antes = null; for (let a = -9; a <= 9; a += 0.05) { const y = d.piso(i.x + a * 0.99, i.z + a * 0.141); if (antes !== null) salto = Math.max(salto, Math.abs(y - antes)); antes = y; alto = Math.max(alto, y); } return { salto, alto }; });
  ok(ponte.alto > 0.9 && ponte.salto < 0.14, `a ponte sobe a ${ponte.alto.toFixed(2)} m sem degrau (o maior, ${(ponte.salto * 100).toFixed(0)} cm)`);
}

if (faz('chegada')) {
  await abrir('/?aeroporto&chales&chegada'); ok(await p.evaluate(() => window.jogo.player.locked), 'a primeira vez: a cena toca sozinha, com a dupla presa');
  await foto('abre-1'); await p.evaluate(() => window.andar(44)); await foto('abre-2'); const falas = [];
  for (let n = 0; n < 80 && !(await memoria('chales-recepcao')); n++) { await p.evaluate(() => { window.fim = false; }); const r = await p.evaluate(() => window.rodar(500)); if (r.pede) { await p.evaluate(() => window.andar(12)); await foto(`abre-${r.pede}`); falas.push(await p.evaluate(() => window.falas.at(-1))); await p.evaluate(() => window.segue()); if (/Toca o/.test(falas.at(-1))) { await p.evaluate(() => window.andar(19)); await foto('abre-sino'); await p.evaluate(() => window.andar(64)); await foto('abre-barquinho'); } if (/correr/.test(falas.at(-1))) { await p.evaluate(() => window.andar(17)); await foto('abre-corre'); } } }
  const tem = (t) => falas.some((f) => f.includes(t)); console.log(falas.map((f) => `    ${f}`).join('\n'));
  ok(tem('SURPRESA') && tem('Seu Aquino') && tem('BOIA') && tem('PULANDO') && tem('proibido correr') && falas.length > 38, `a cena inteira: ${falas.length} falas, com o recado do Seu Aquino`);
  await devolvido('a cena de abertura', await memoria('chales-recepcao')); await p.evaluate(() => window.andar(30)); await foto('abre-depois'); ok(await p.evaluate(() => window.aristoryAeroporto.chales.turma.gravetinho.tarefa) === 'nadar', 'o Gravetinho voltou a nadar');
  await p.waitForTimeout(600); await p.goto(new URL('/?aeroporto', BASE).href); await p.evaluate(() => localStorage.length); await abrir('/?aeroporto&chales'); await p.evaluate(() => window.andar(10)); ok(!(await p.evaluate(() => window.jogo.player.locked)), 'recarregar: a cena não se repete');
  await devolvido('o sininho', await viver('chales:sininho')); await devolvido('o sininho e a visita', await viver('chales:sininho', { quer: ['pra fazer'] }));
  await p.evaluate(() => window.jogo.setFlag('chales:dono')); await p.waitForTimeout(500); await abrir('/?aeroporto&chales&chegada'); const ja = [];
  for (let n = 0; n < 80 && !(await p.evaluate(() => window.jogo.flag('chales:recebidos'))); n++) { const r = await p.evaluate(() => window.rodar(500)); if (r.pede) { ja.push(await p.evaluate(() => window.falas.at(-1))); await p.evaluate(() => window.segue()); } }
  ok(ja.some((f) => f.includes('hum')) && !ja.some((f) => f.includes('A chave do chalé')), 'quem já conhece o Seu Aquino não recebe o recado de novo');
}

if (faz('visita')) {
  await abrir(); const onde = () => p.evaluate(() => { const q = window.aristoryAeroporto.chales.turma.gravetinho.group; return [q.position.x, q.position.y, q.position.z, q.rotation.y]; });
  const visitar = async (nome, pressa) => {
    const paradas = [], alem = []; let maior = 0, subiu = null; await p.evaluate(async () => { const j = window.jogo, q = window.acha('chales:sininho'); j.releasePlayer(q.x, q.z, 0.7); j.releaseCompanion(q.x + 0.9, q.z + 0.5, 0.7); await window.andar(30); window.tocar('chales:sininho', ['pra fazer']); });
    for (let n = 0; n < 40; n++) {
      const r = await p.evaluate(() => window.rodar(700)); if (r.fim) break; if (!r.pede) continue; const f = await p.evaluate(() => window.falas.at(-1)); if (/^Gravetinho: (Tem |E tem)/.test(f)) paradas.push(f.slice(12));
      if (/PULANDO/.test(f)) {
        const de = await onde(); let antes = de; for (let i = 0; i < (pressa ? 9 : 34); i++) { await p.evaluate(() => window.andar(1)); const q = await onde(); maior = Math.max(maior, Math.hypot(q[0] - antes[0], q[1] - antes[1], q[2] - antes[2])); antes = q; if (!pressa && [2, 9, 14, 18, 22, 32].includes(i)) await foto(`${nome}-cachoeira-${String(i).padStart(2, '0')}`); }
        subiu = antes[1] - de[1]; await p.evaluate(() => window.segue()); continue;
      }
      if (pressa && subiu !== null && !alem.length) { const a = await onde(); await p.evaluate(() => window.andar(12)); const b = await onde(); alem.push(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); } else await p.evaluate(() => window.andar(14));
      if (!pressa && paradas.length) await foto(`${nome}-${r.pede}`); await p.evaluate(() => window.segue());
    }
    return { paradas, maior, subiu, alem: alem[0] };
  };
  const v = await visitar('visita', false); console.log(v.paradas.map((f) => `    ${f}`).join('\n')); ok(v.paradas.length === 8 && /LOTADO/.test(v.paradas[4]) && /PULANDO/.test(v.paradas[6]) && /barragem/.test(v.paradas[7]), `oito paradas, o ofurô lotado no meio e a cachoeira antes da barragem`);
  ok(v.subiu > 1.4 && v.maior < 0.3, `ele sobe ${v.subiu?.toFixed(2)} m de água aos pulos, sem estalo (o maior passo: ${v.maior.toFixed(2)} m)`); await devolvido('a visita', true);
  const a = await visitar('pressa', true); ok(a.paradas.length === 8 && a.alem < 0.05, `passando a fala no meio do pulo, ele fica quieto na barragem (andou ${a.alem?.toFixed(3)} m)`); await devolvido('a visita com pressa', true);
}

if (faz('boia')) {
  await abrir(); await p.evaluate(() => { window.tocar('chales:boia', ['Bora']); });
  for (let i = 0; i < 6; i++) { const r = await p.evaluate(() => window.rodar(60)); if (r.pede) { await foto(`boia-${r.pede}`); await p.evaluate(() => window.segue()); } if (await p.evaluate(() => window.aristoryAeroporto.chales.boia.descendo)) break; }
  const MARCAS = [24, 27, 31, 34, 37, 42, 46.6, 47.4, 49, 51.5, 56, 62, 67, 69.8, 70.9]; let maximo = -9, minimo = 9, perto = 9, deBanho = true;
  for (const s of MARCAS) { const r = await p.evaluate(async (at) => { const b = window.aristoryAeroporto.chales.boia; let mx = -9, mn = 9; for (let n = 0; n < 3000 && b.descendo && b.s < at; n++) { await window.andar(1); mx = Math.max(mx, b.y); mn = Math.min(mn, b.y); } return { mx, mn, traje: window.jogo.traje }; }, s); maximo = Math.max(maximo, r.mx); minimo = Math.min(minimo, r.mn); deBanho &&= r.traje === 'banho'; await foto(`boia-${String(s).padStart(4, '0')}`); }
  for (let n = 0; n < 30; n++) { const r = await p.evaluate(() => window.rodar(700)); if (r.fim) break; if (r.pede) { await foto(`boia-${r.pede}`); await p.evaluate(() => window.segue()); } }
  const marcos = await p.evaluate(() => window.aristoryAeroporto.chales.boia.marcos); void perto;
  ok(marcos.join() === 'largada,avista,eco,eco2,eco3,pedra,pulo,abaixa,ponte,remanso,empurra,carona', `os momentos na ordem: ${marcos.join(', ')}`);
  ok(maximo > 0.45 && minimo > -0.5 && deBanho, `a boia pula ${(maximo + 0.38).toFixed(2)} m por cima das pedras, não afunda (${minimo.toFixed(2)}) e os dois estão de banho`);
  await devolvido('a descida de boia', await p.evaluate(() => !!window.fim)); ok(await memoria('chales-boia'), 'a memória "Rio abaixo"');
}

const cenaAtual = () => p.evaluate(() => window.jogo.current.def.id);
/** anda até a cena trocar, passando as falas */
const passar = async (cena) => { for (let n = 0; n < 60 && await cenaAtual() !== cena; n++) { const r = await p.evaluate(() => window.rodar(60)); if (r.pede) await p.evaluate(() => window.segue()); await p.waitForTimeout(60); } return await cenaAtual() === cena; };
/** a cena que toca sozinha na chegada, fala por fala, até a memória dela */
const assistir = async (nome, mem) => { for (let n = 0; n < 60 && !(await memoria(mem)); n++) { await p.evaluate(() => { window.fim = false; }); const r = await p.evaluate(() => window.rodar(500)); if (r.pede) { await p.evaluate(() => window.andar(22)); await foto(`${nome}-${String(n).padStart(2, '0')}`); await p.evaluate(() => window.segue()); } } const e = await estado(); await devolvido(nome, await memoria(mem)); return e.falas; };
/** tudo o que se anda lá dentro, e todo prompt alcançável */
const alcance = async (minimo) => { const r = await p.evaluate(async () => { const j = window.jogo; await window.andar(5); const a = j.playerPosition(), pts = window.varrer(a.x, a.z), achou = new Set(); for (const [x, z] of pts) { const q = window.quem(x, z); if (q?.id) achou.add(q.id); } const todos = j.current.world.interactables.filter((i) => i.id && i.available).map((i) => i.id); return { n: pts.length, todos: todos.length, faltam: todos.filter((i) => !achou.has(i)), preso: j.player.locked }; }); ok(r.n > minimo && !r.faltam.length && !r.preso, `${r.n} pontos pisáveis lá dentro, e os ${r.todos} prompts alcançáveis${r.faltam.length ? ` — FALTAM: ${r.faltam.join(', ')}` : ''}, sem repetir a chegada`); };
const pesar = async (nome, x, z, teto) => { const r = await p.evaluate(async ([a, b]) => { const j = window.jogo; j.releasePlayer(a, b, 0.7); j.releaseCompanion(a + 0.9, b + 0.4, 0.7); await window.andar(60); window.retratar(); return j.renderer.info.render; }, [x, z]); ok(r.calls < teto, `${nome}: ${r.calls} desenhos, ${Math.round(r.triangles / 1000)} mil triângulos`); await foto(`${nome}-sala`); };
const sair = async (porta, nome) => { await p.evaluate((i) => { window.acha(i).trigger(window.jogo); }, porta); await passar('chales'); await p.evaluate(() => window.andar(10)); const e = await estado(); ok(await cenaAtual() === 'chales' && e.livres && e.piso, `${nome}: a saída leva à porta dela, com os dois fora dos colisores (${await cenaAtual()} em ${e.onde}${e.livres ? '' : ', dentro de um colisor'}${e.piso ? '' : ', fora do piso'})`); await foto(`${nome}-saida`); };

/** o GUARDA-ROUPA de um chalé: a primeira conversa, o painel de verdade aberto, vestir e fechar no Esc; a peça vestida sai do varão, e da segunda vez abre na hora */
// (`veste`: na hora do presente do Seu Aquino, um sai de roupão e o outro guarda)
const guardaRoupa = async (id, flag, veste = false) => {
  const cabides = () => p.evaluate(() => { let n = -1; window.jogo.current.world.root.traverse((o) => { if (o.name === 'roupas-da-dupla') n = o.userData.pecas; }); return n; }), aberto = () => p.evaluate(() => window.jogo.ui.armarioOpen);
  const antes = await cabides(); ok(antes >= 5, `${id}: ${antes} peças no varão com o armário da dupla vazio (as emprestadas)`);
  await p.evaluate(() => { const j = window.jogo, a = j.playerPosition(); for (const [i, slot, cor] of [['t-camisa', 'tronco', 0xcc4444], ['t-calca', 'pernas', 0x335577], ['t-gorro', 'cabeca', 0x55aa66], ['t-bota', 'pes', 0x443322]]) for (const q of ['ari', 'renan']) j.storeItem({ id: i, nome: i, icone: '👕', tipo: 'vestivel', slot, cor }, q); window.t0 = [a.x, a.z]; });
  const ganchos = () => p.evaluate(() => { const r = {}; window.jogo.current.world.root.traverse((o) => { if (o.name.startsWith('peixinho-')) r[o.name] = (r[o.name] ?? true) && o.visible; }); return r; }), corpo = () => p.evaluate(() => ['ari', 'renan'].map((q) => window.jogo.wearables(q).filter(Boolean).map((i) => i.id).join('+')));
  let fim = await viver(id, { quer: [veste ? 'Vestir' : 'Agora não'] }), e = await estado(); const falou = e.falas.length;
  ok(e.falas.some((f) => f.includes('[lê: Bilhete')) && await memoria('chales-roupoes') && await p.evaluate(() => ['ari', 'renan'].every((q) => { const tem = [...window.jogo.wardrobeItems(q), ...window.jogo.wearables(q)].map((i) => i?.id); return ['roupao-de-peixinho-azul', 'roupao-de-peixinho-vermelho', 'pantufas-de-peixe-azuis', 'toalha-na-cabeca-vermelha'].every((i) => tem.includes(i)); })), `${id}: o bilhete do Seu Aquino, e o conjunto de peixinho no guarda-roupa dos dois`);
  if (veste) {
    const c = await corpo(), g = await ganchos(); ok(!(await aberto()) && c[0].includes('roupao-de-peixinho-azul') && c[1].includes('roupao-de-peixinho-vermelho') && c.every((q) => q.split('+').length === 3), `${id}: os dois saem de roupão, pantufa e toalha (${c.join(' | ')})`); ok(Object.values(g).every((v) => !v), `${id}: os ganchos ficam vazios`); await p.evaluate(() => window.andar(8)); await foto(`${id.replace(':', '-')}-de-roupao`);
    await p.evaluate(() => { for (const q of ['ari', 'renan']) window.jogo.vestirConjunto([], q); }); fim = await viver(id, { fotos: null }); e = await estado(); await p.evaluate(() => window.andar(2));
  } else ok(Object.values(await ganchos()).every(Boolean), `${id}: os roupões continuam no gancho`);
  ok(fim && await aberto() && await p.evaluate((f) => window.jogo.flag(f), flag) && !e.plantado && !e.camera, `${id}: ${falou} falas na primeira vez, e o painel abre com a câmera de volta`); await p.waitForTimeout(500); await foto(`${id.replace(':', '-')}-painel`);
  const cartao = p.locator('.armario .lista [data-id="t-camisa"], .armario .lista button:has-text("t-camisa")').first(); await cartao.click({ timeout: 8000 }); ok(await p.evaluate(() => window.jogo.wearables().some((i) => i?.id === 't-camisa')), `${id}: um toque veste a peça`);
  await p.keyboard.press('Escape'); await p.evaluate(() => window.andar(4)); ok(!(await aberto()), `${id}: o Esc fecha o armário`);
  const t = await p.evaluate(async (i) => { const j = window.jogo, q = window.acha(i); j.releasePlayer(q.x + 0.3, q.z + 0.1, 0.7); await window.andar(6); let n = 0; j.current.world.root.traverse((o) => { if (o.name === 'roupas-da-dupla') n = o.userData.pecas; }); return n; }, id); ok(t >= 5, `${id}: o varão se refaz com a roupa da dupla (${t} peças)`); await devolvido(id, true);
  ok(await viver(id, { fotos: null }) && await aberto() && (await estado()).falas.length === 0, `${id}: da segunda vez abre na hora`); await p.keyboard.press('Escape'); await p.evaluate(() => window.andar(4)); await devolvido(`${id} (outra vez)`, !(await aberto()));
};
const TODAS = {
  'chales:ultimo-chale': {}, 'chales:carpas': {}, 'chales:fonte': {}, 'chales:vip-porta': {}, 'chales:vip-sofa': { quer: ['Ficar'] }, 'chales:vip-banheira': {}, 'chales:foto': { quer: [] }, 'chales:ponte': {}, 'chales:ofuro': { quer: ['Entrar', 'Ficar'] }, 'chales:cogumelos': {}, 'chales:toco': {}, 'chales:gravetinho': {}, 'chales:rede': { quer: ['Ficar'] }, 'chales:fogueira': { quer: ['Sentar'] }, 'chales:tronco-dos-chales': {}, 'chales:tronco-da-fogueira': {}, 'chales:tronco-do-remanso': {}, 'chales:nosso-chale': {} };
if (faz('fazer')) {
  await abrir();
  for (const [id, o] of Object.entries(TODAS)) { if (IDS && !IDS.some((i) => id.includes(i))) continue; await devolvido(id, await viver(id, o)); await devolvido(`${id} (outra vez)`, await viver(id, { ...o, fotos: null })); }
  // o último chalé: a primeira batida é a da luz, a segunda a da resposta, a terceira a da xícara; no fim a luz está acesa
  if (!IDS || IDS.some((i) => 'chales:ultimo-chale'.includes(i))) { await devolvido('o último chalé (a xícara)', await viver('chales:ultimo-chale')); const u = await p.evaluate(() => { const g = window.jogo.current.world.root.children.find((o) => o.userData.peca === 'ultimo-chale'), nomes = window.falas.join(' '); return { luz: g.children[0].visible, breu: g.children[1].visible, toc: window.jogo.audio?.contagem?.get('tocToc') ?? 0, nomes }; }); ok(u.luz && !u.breu, 'a luz dele fica acesa no fim'); ok(/quente/.test(u.nomes) && !/\bira\b/i.test(u.nomes), 'fala da xícara, e de nome nenhum'); ok(await memoria('chales-ultimo'), 'a memória "O último chalé"'); }
  if (!IDS) for (const m of ['chales-foto', 'chales-ofuro']) ok(await memoria(m), `a memória ${m}`);
}

if (faz('obra')) {
  await abrir(); const gravetos = () => p.evaluate(() => window.jogo.current.world.interactables.filter((i) => /graveto-\d/.test(i.id ?? '') && i.available).length);
  await p.evaluate(() => window.andar(3)); ok(await gravetos() === 0, 'antes do pedido não há graveto na mata');
  await devolvido('a Dona Tora pede', await viver('chales:tora', { quer: ['Deixa com a gente'] })); ok(await gravetos() === 5, 'os cinco gravetos aparecem');
  for (let i = 0; i < 5; i++) { if (i === 3) { await p.waitForTimeout(600); await abrir(); await p.evaluate(() => window.andar(3)); ok(await gravetos() === 2, 'recarregar no meio: faltam dois'); } const onde = await p.evaluate((k) => { const q = window.acha(`chales:graveto-${k}`); window.jogo.releasePlayer(q.x + 0.5, q.z + 0.5, -2.3); window.jogo.releaseCompanion(q.x + 1.3, q.z, -2.3); return [q.x, q.z]; }, i); await p.evaluate(() => window.andar(30)); await foto(`graveto-${i}-${onde.join('_')}`); await viver(`chales:graveto-${i}`, { fotos: i === 4 ? /./ : null }); await p.evaluate(() => window.andar(20)); }
  await foto('graveto-maco'); await devolvido('a barragem pronta', await viver('chales:tora')); ok(await memoria('chales-barragem'), 'a memória "Padrinhos da barragem"');
  await p.evaluate(() => { const j = window.jogo; j.releasePlayer(10.4, 17.8, 0); return window.andar(60); }); await foto('obra-depois'); await devolvido('a Dona Tora outra vez', await viver('chales:tora', { fotos: null })); ok(await gravetos() === 0, 'nenhum graveto sobrando');
}

if (faz('vip')) {
  // ---- a porta: sem a chave ela é só conversa; com a chave, leva para dentro, e a primeira vez toca sozinha
  await abrir('/?aeroporto&chales&semChegada'); ok(await viver('chales:vip-porta', { fotos: null }) && await p.evaluate(() => window.jogo.current.def.id) === 'chales', 'sem a chave, a porta do Chalé VIP não abre');
  await p.evaluate(() => window.jogo.ganharChaveiro('chave-do-chale')); ok(await viver('chales:vip-porta', { fotos: null }) && await cenaAtual() === 'chales', 'com o chaveiro, mas sem mostrar para o dono, a porta ainda não abre');
  await p.evaluate(() => window.jogo.setFlag('chales:vip-liberado')); await p.evaluate(() => window.tocar('chales:vip-porta')); await passar('chale-vip');
  ok(await p.evaluate(() => window.jogo.current.def.id) === 'chale-vip', 'com o acesso liberado pelo dono, a porta leva para dentro');
  for (let n = 0; n < 40 && !(await memoria('chales-vip')); n++) { await p.evaluate(() => { window.fim = false; }); const r = await p.evaluate(() => window.rodar(700)); if (r.pede) { await p.evaluate(() => window.andar(18)); await foto(`vip-chegada-${n}`); await p.evaluate(() => window.segue()); } }
  await devolvido('a primeira vez no Chalé VIP', await memoria('chales-vip')); await p.waitForTimeout(700);
  // ---- dentro: tudo alcançável, cada interação, e a saída
  await abrir('/?aeroporto&chales&vip', 'chale-vip'); const r = await p.evaluate(async () => { const j = window.jogo; await window.andar(5); const a = j.playerPosition(), pts = window.varrer(a.x, a.z), achou = new Set(); for (const [x, z] of pts) { const q = window.quem(x, z); if (q?.id) achou.add(q.id); } const todos = j.current.world.interactables.filter((i) => i.id && i.available).map((i) => i.id); return { n: pts.length, todos: todos.length, faltam: todos.filter((i) => !achou.has(i)), preso: j.player.locked, i: j.renderer.info.render.calls }; });
  ok(r.n > 900 && !r.faltam.length && !r.preso, `${r.n} pontos pisáveis lá dentro, e os ${r.todos} prompts alcançáveis${r.faltam.length ? ` — FALTAM: ${r.faltam.join(', ')}` : ''}, sem repetir a chegada`);
  const DENTRO = { 'vip:sofa': { quer: ['Ficar'] }, 'vip:cama': { quer: ['Beijinho', 'Conchinha', 'Cochilar', 'Levantar'] }, 'vip:redomas': {}, 'vip:vitrola': { quer: ['Dançar'] }, 'vip:cozinha': {}, 'vip:banho': {} };
  for (const [id, o] of Object.entries(DENTRO)) { if (IDS && !IDS.some((i) => id.includes(i))) continue; await devolvido(id, await viver(id, o)); if (id !== 'vip:vitrola') await devolvido(`${id} (outra vez)`, await viver(id, { quer: id === 'vip:cama' ? ['Levantar'] : [], fotos: null })); }
  if (!IDS || IDS.includes('guarda-roupa')) await guardaRoupa('vip:guarda-roupa', 'chales:vip-guarda-roupa');
  const peso = await p.evaluate(async () => { const j = window.jogo; j.releasePlayer(0.6, 2.2, 0.7); j.releaseCompanion(1.4, 2.8, 0.7); await window.andar(60); window.retratar(); return j.renderer.info.render; }); ok(peso.calls < 330, `o salão: ${peso.calls} desenhos, ${Math.round(peso.triangles / 1000)} mil triângulos`); await foto('vip-salao');
  await p.evaluate(() => { window.acha('door:chales:vip').trigger(window.jogo); }); for (let n = 0; n < 40 && await p.evaluate(() => window.jogo.current.def.id) !== 'chales'; n++) { await p.evaluate(() => window.andar(10)); await p.waitForTimeout(80); }
  await p.evaluate(() => window.andar(10)); const e = await estado(); ok(await p.evaluate(() => window.jogo.current.def.id) === 'chales' && e.livres && e.piso, 'a saída leva ao deque, com os dois em cima dele'); await foto('vip-saida'); await devolvido('chales:vip-banheira (com a chave)', await viver('chales:vip-banheira', { quer: ['Entrar', 'Ficar'] })); ok(await memoria('chales-vip-banheira'), 'a memória "O sabor é rosa"');
}

if (faz('casa')) {
  await abrir(); ok(await p.evaluate(() => !!window.acha('door:casa-grande:porta')), 'a porta da casa grande leva para dentro'); await p.evaluate(() => { window.acha('door:casa-grande:porta').trigger(window.jogo); }); ok(await passar('casa-grande'), 'a casa grande por dentro');
  const f = await assistir('casa-chegada', 'chales-dono'); ok(f[0] === 'Ari: Renan.' && f.some((x) => /peixe não tem pálpebra/.test(x)), `a primeira visita: ${f.length} falas`); ok(await p.evaluate(() => window.jogo.flag('chales:chave-do-coracao')), 'saem de lá com a chave do chalé do coração');
}
if (faz('casa2')) {
  // ---- a casa grande já conhecida: cada canto, a audiência e o prêmio secreto
  await abrir('/?aeroporto&chales&coracao', 'nosso-chale'); await abrir('/?aeroporto&chales&casa', 'casa-grande'); await alcance(700); await pesar('casa', 0.6, 2.9, 330);
  const D = { 'casa-grande:dono': { quer: ['condomínio'] }, 'casa-grande:nemesio': {}, 'casa-grande:aquario': {}, 'casa-grande:cavalos': {}, 'casa-grande:aguas-vivas': {}, 'casa-grande:galeria': {}, 'casa-grande:vigia': {}, 'casa-grande:maquete': {} };
  for (const [id, o] of Object.entries(D)) { if (IDS && !IDS.some((i) => id.includes(i))) continue; await devolvido(id, await viver(id, o)); if (!CEL) await devolvido(`${id} (outra vez)`, await viver(id, { quer: id.endsWith('dono') ? ['peixes'] : [], fotos: null })); }
  if (!IDS || IDS.includes('roupao')) {
    await p.evaluate(() => { const j = window.jogo, I = window.aristoryItens; j.vestirConjunto(['roupao-de-peixinho-azul', 'pantufas-de-peixe-azuis', 'toalha-na-cabeca-azul'].map((i) => I[i]), 'ari'); j.vestirConjunto(['roupao-de-peixinho-vermelho', 'pantufas-de-peixe-vermelhas', 'toalha-na-cabeca-vermelha'].map((i) => I[i]), 'renan'); });
    const e = await devolvido('a audiência de roupão', await viver('casa-grande:dono', { quer: [] })); ok(e.falas.some((f) => f.includes('ROUPÃO')) && e.falas.some((f) => f.includes('meu primo')), 'o Seu Aquino repara no roupão'); await viver('casa-grande:dono', { fotos: null }); ok(!(await estado()).falas.some((f) => f.includes('ROUPÃO')), 'e só na primeira vez'); await p.evaluate(() => { for (const q of ['ari', 'renan']) window.jogo.vestirConjunto([], q); });
  }
  if (!IDS || IDS.includes('premio')) { await p.evaluate(() => window.jogo.ganharChaveiro('chave-do-chale')); await foto('casa-antes-do-premio'); const id = 'casa-grande:dono', a = await viver(id, { fotos: null }); await devolvido('o prêmio secreto', a); ok(await memoria('chales-vip-liberado') && await p.evaluate(() => window.jogo.flag('chales:vip-liberado')), 'o Seu Aquino dá os parabéns e libera o Chalé VIP'); }
  await sair('door:chales:casa-grande', 'casa');
}
if (faz('coracao')) {
  await abrir(); ok(await viver('chales:nosso-chale', { fotos: null }) && await cenaAtual() === 'chales', 'sem a chave, o chalé do coração não abre (e eles vão à casa grande)');
  await p.evaluate(() => { const j = window.jogo; j.setFlag('chales:dono'); j.setFlag('chales:chave-do-coracao'); window.tocar('chales:nosso-chale'); }); ok(await passar('nosso-chale'), 'com a chave do Seu Aquino, a porta abre');
  await assistir('nosso-chegada', 'chales-nosso'); await p.waitForTimeout(700); await abrir('/?aeroporto&chales&coracao', 'nosso-chale'); await alcance(350); await pesar('nosso', 0.7, 1.2, 230);
  const D = { 'nosso:cama': { quer: ['Beijinho', 'Conchinha', 'Cochilar', 'Levantar'] }, 'nosso:sofa': { quer: ['Ficar'] }, 'nosso:cesta': {}, 'nosso:cozinha': {}, 'nosso:livro': {} };
  for (const [id, o] of Object.entries(D)) { if (IDS && !IDS.some((i) => id.includes(i))) continue; await devolvido(id, await viver(id, o)); if (!CEL) await devolvido(`${id} (outra vez)`, await viver(id, { quer: id === 'nosso:cama' ? ['Levantar'] : [], fotos: null })); }
  if (!IDS || IDS.includes('guarda-roupa')) await guardaRoupa('nosso:guarda-roupa', 'chales:nosso-guarda-roupa', true);
  await sair('door:chales:nosso-chale', 'nosso');
}

if (faz('peso')) {
  await abrir(); const TETO = { chegada: 420, /* (com o aquário vivo atrás da vidraça) */ casa: 500, remanso: 420, fogueira: 420 };
  for (const [nome, x, z] of [['chegada', -24, 21], ['casa', -8.8, -1.6], ['remanso', 9.6, 18.4], ['fogueira', 13.6, 9.2]]) { await p.evaluate(async ([a, b]) => { const j = window.jogo; j.releasePlayer(a, b, 0.7); j.releaseCompanion(a - 1, b + 0.6, 0.7); await window.andar(60); }, [x, z]); await foto(`peso-${nome}`); const r = await p.evaluate(() => { window.retratar(); const i = window.jogo.renderer.info.render; return [i.calls, i.triangles]; }); ok(r[0] < TETO[nome], `${nome}: ${r[0]} desenhos, ${(r[1] / 1000).toFixed(0)} mil triângulos`); }
}

ok(erros.length === 0, `nenhum erro no console${erros.length ? `: ${[...new Set(erros)].slice(0, 3).join(' | ')}` : ''}`);
await browser.close(); console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTudo certo.'); process.exit(falhas.length ? 1 : 0);
