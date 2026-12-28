/**
 * O AEROPORTO da viagem dos bebitos (`docs/VIAGEM-DOS-BEBITOS.md`), no ambiente de teste (`?aeroporto`, save à parte). O
 * estacionamento é a quinta cena; a estrada até ele tem o teste dela (`scripts/viagemAeroporto.mjs`):
 *
 * - FORA: sem o `?aeroporto` as cenas nem existem, e o save de verdade não muda;
 * - CHEGAR: em cada cena, uma varredura de onde a dupla anda a partir da entrada: todo ponto de interação tem lugar
 *   alcançável em que o prompt é o DELE;
 * - FAZER: as interações das cinco cenas pela tela, uma por uma (o prompt, o E, as falas, as escolhas): no fim, a dupla
 *   solta, fora dos colisores, sem câmera de cena; e o caminho inteiro (check-in, despacho, segurança, portão, corredor,
 *   a porta do avião) com as flags;
 * - VOO: a decolagem inteira pela fileira 12 (e sem conhecer os pilotos ela não sai), as interações no ar e a volta;
 * - ELENCO: cada um da turma montado sozinho (os pés no chão, a altura, o peso) e fotografado de perto, e o posto deles
 *   nas cenas: vivos, na altura do piso deles, e a bolinha do Tião que volta a ser tatu;
 * - PIBBLE: a reunião com o CEO da WMB Airlines — cada um dos dois lavando a barriga: a esponja encostada nela, a perninha,
 *   a espuma, o chuveirinho, o sono no fim, a memória, e tudo devolvido;
 * - ESTEIRA: a esteira de andar leva quem está parado, uma pista para cada lado;
 * - COPLANAR: em cada peça (com `?semFundir`), duas caixas de cores diferentes com a face no mesmo plano (o que serrilha);
 * - PESO: os desenhos e os triângulos de cada cena.
 *
 * Uso: node scripts/aeroporto.mjs /tmp/ae   (SO=fora|chegar|fazer|orelhao|carrinho|corrida|partida|voo|elenco|pibble|esteira|coplanar|peso; CENA=sala-de-embarque; IDS=globo,piano; CEL=1; VEZES=6; PARTE=ganhar|perder|desistir e FILME=troca,embalo (o gesto quadro a quadro) na corrida; VEZ=primeira|outra na partida)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/ae', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(',');
const VEZES = Number(process.env.VEZES ?? 6), IDS = process.env.IDS?.split(',');
const CENAS = ['estacionamento-do-aeroporto', 'aeroporto', 'sala-de-embarque', 'corredor-do-aviao', 'dentro-do-aviao'].filter((c) => !process.env.CENA || process.env.CENA === c);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const falhas = [], erros = []; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); };
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 760, height: 520 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) erros.push(m.text()); });
const pronta = () => p.waitForFunction(() => window.jogo?.current?.world && !window.jogo.transitioning);
const abrir = async (q) => { await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await pronta(); };
const faz = (s) => !SO || SO.includes(s);
/** o endereço de cada cena (o estacionamento abre pelo atalho dele, que põe o Bebito na vaga do coração) */
const em = (cena) => cena === 'estacionamento-do-aeroporto' ? '/?aeroporto&estacionamento' : `/?aeroporto&cena=${cena}`;
const foto = async (n) => { await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); await p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` }); };

if (faz('fora')) {
  await abrir('/?semNatal&semViagem'); const antes = await p.evaluate(() => localStorage.getItem('aristory.save.v1'));
await p.goto(new URL('/?semNatal&semViagem&cena=aeroporto', BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000); ok(await p.evaluate(() => window.jogo?.current?.def?.id) !== 'aeroporto', 'sem o ?aeroporto a cena não existe'); erros.length = 0;
  await p.goto(new URL('/?semNatal&semViagem&cena=estacionamento-do-aeroporto', BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000); ok(await p.evaluate(() => window.jogo?.current?.def?.id) !== 'estacionamento-do-aeroporto', 'nem o estacionamento'); erros.length = 0;
  await abrir('/?aeroporto'); ok(await p.evaluate(() => window.jogo.current.def.id) === 'aeroporto', 'com ele o jogo abre no saguão');
  await p.evaluate(() => { window.jogo.setFlag('viagem:teste'); window.jogo.save.persist?.(); }); await p.waitForTimeout(400);
  ok(!(await p.evaluate(() => localStorage.getItem('aristory.save.v1') ?? '')).includes('viagem:teste'), 'o save de verdade não ganha nada da viagem'); void antes;
}

/** na página: a varredura de onde se anda, e o robô que passa falas e escolhas */
const instalar = () => p.evaluate(([vezes]) => {
  const j = window.jogo;
  window.livre = (x, z, r = 0.42) => { const w = j.current.world, b = w.bounds; if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return false; for (const c of w.colliders) { if (c.kind === 'circle') { if (Math.hypot(x - c.x, z - c.z) < r + c.r - 0.01) return false; } else { const co = Math.cos(-c.rot), s = Math.sin(-c.rot), rx = x - c.x, rz = z - c.z, lx = rx * co - rz * s, lz = rx * s + rz * co, dx = Math.max(0, Math.abs(lx) - (c.hw ?? c.hx)), dz = Math.max(0, Math.abs(lz) - (c.hd ?? c.hz)); if (Math.hypot(dx, dz) < r - 0.01) return false; } } return true; };
  window.varrer = (x0, z0) => { const P = 0.15, k = (a, b) => `${a},${b}`, ir = [[0, 0]], ja = new Map([[k(0, 0), [x0, z0]]]); while (ir.length) { const [a, b] = ir.pop(); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = k(a + da, b + db); if (ja.has(q)) continue; const x = x0 + (a + da) * P, z = z0 + (b + db) * P; if (!window.livre(x, z)) continue; ja.set(q, [x, z]); ir.push([a + da, b + db]); } } return [...ja.values()]; };
  window.quem = (x, z) => { let m = null, md = 1e9, mp = -1e9; for (const it of j.current.world.interactables) { if (!it.available) continue; const d = it.distanceTo(x, z); if (d > it.radius || it.priority < mp || (it.priority === mp && d >= md)) continue; m = it; md = d; mp = it.priority; } return m; };
  window.robo = { quer: [], falas: [], numeros: [] };
  clearInterval(window.roboT); window.roboT = setInterval(() => {
    const d = document.querySelector('.dialogue.show'), bs = d ? [...d.querySelectorAll('.escolhas.show button')] : [], me = document.querySelector('.memorias.show');
    if (me) { me.querySelector('.close').click(); return; }
    const fone = document.querySelector('.orelhao-tela'); if (fone) { if (window.robo.maos) return; const n = window.robo.numeros.shift(); if (n) for (const q of n) [...fone.querySelectorAll('[data-n]')].find((b) => b.dataset.n === q).click(); fone.querySelector(`[data-a="${n ? 'ligar' : 'desligar'}"]`).click(); return; }
    if (bs.length) { if (j.ui.typing != null) { d.click(); return; } const i = window.robo.quer.findIndex((q) => bs.some((b) => b.textContent.includes(q))); const b = i >= 0 ? bs.find((x) => x.textContent.includes(window.robo.quer[i])) : bs[bs.length - 1]; if (i >= 0) window.robo.quer.splice(i, 1); b.click(); return; }
    if (d) { const t = d.querySelector('.text').textContent; if (j.ui.typing == null && window.robo.falas.at(-1) !== t) window.robo.falas.push(t); d.click(); }
  }, 60);
  const r = window.aristoryAeroporto; if (r) r.ritmo.vezes = vezes;
}, [VEZES]);
const QUER = { 'aeroporto:rua': ['Ficar'], 'aeroporto:bebito-mobile': ['Agora não'], 'aeroporto:mirante': ['Levantar'], totem: ['12A'], 'aeroporto:balcao': ['A do Ari'], plastificadora: ['A do Renan'], carrinho: ['Passear', 'O Ari'], gemeos: ['Conversar'], cambio: [], achados: ['Outra prateleira', 'O cuatro'], 'aeroporto:cafe': ['Pão de queijo'], tiao: ['Elogiar'], 'aeroporto:pibble': ['Lavar a barriga', 'Perguntar'], pescoco: ['Experimentar'], comando: ['Apertar'], embarcar: ['Embarcar'], globo: [], 'sala:ramon': ['Pegar o microfone', 'Declarar amor'], 'aviao:sentar': ['Olhar pela janela', 'Ler o cartão'] };
/** estes têm uma primeira conversa e outra depois: rodam duas vezes */
const DUAS = /aeroporto:(carrinho|tiao|cafe|gemeos|pibble|escultura|espelho|caixa|manobrista|carro-do-ceo|mirante|luneta)$|sala:(agatha|preguica|ramon)|corredor:amalia|aviao:(pilotos|amalia|gemeos)/;
/** a ordem do caminho: as que mudam de cena ficam para o fim, à parte */
const SAEM = ['aeroporto:embarque', 'sala:embarcar', 'corredor:aviao'];
for (const cena of CENAS) {
  await abrir(em(cena)); await instalar();
  if (faz('peso')) { await p.waitForTimeout(800); console.log(cena, 'desenhos/triângulos:', await p.evaluate(() => { const r = window.jogo.renderer.info.render; return `${r.calls} / ${r.triangles}`; })); }
  if (faz('chegar')) {
    const r = await p.evaluate(() => { const j = window.jogo, a = j.playerPosition(); const trava = j.current.world.interactables.find((i) => i.id === 'sala:seguranca'); let pts = window.varrer(a.x, a.z); if (trava?.enabled) pts = pts.concat(window.varrer(15.4, 0.9)); const vistos = new Set(); for (const [x, z] of pts) { const q = window.quem(x, z); if (q) vistos.add(q); } return { n: pts.length, faltam: j.current.world.interactables.filter((i) => i.available && !vistos.has(i)).map((i) => i.id || i.label) }; });
    ok(r.n > (cena === 'dentro-do-aviao' ? 200 : 400) && r.faltam.length === 0, `${cena}: ${r.n} pontos pisáveis e todo prompt alcançável${r.faltam.length ? ` — FALTAM: ${r.faltam.join(', ')}` : ''}`);
  }
  if (faz('fazer')) {
    let ids = await p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.id && !/^(porta|door)/.test(i.id)).map((i) => i.id));
    ids = ids.filter((i) => !SAEM.includes(i) && i.includes(':')); if (IDS) ids = ids.filter((i) => IDS.some((q) => i.includes(q))); else ids.sort((a, b) => (/seguranca/.test(b) ? 1 : 0) - (/seguranca/.test(a) ? 1 : 0));
    ids = ids.flatMap((i) => (DUAS.test(i) ? [i, i] : [i])); await p.evaluate(() => { window.jogo.ganhar(60); });
    for (const id of ids) {
      const quer = Object.entries(QUER).find(([k]) => id.includes(k))?.[1] ?? [];
      const foi = await p.evaluate(([id, quer]) => { const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === id); if (!it?.available) return null; let m = null, md = 9; for (let a = 0; a < 40; a++) for (const r of [0, 0.3, 0.6, 0.9, 1.2, 1.5]) { const x = it.x + Math.cos(a * 0.157) * r, z = it.z + Math.sin(a * 0.157) * r; if (r < md && window.livre(x, z) && window.quem(x, z) === it) { m = [x, z]; md = r; } } if (!m) return 'sem lugar'; window.robo.quer = [...quer]; window.robo.falas = []; window.robo.numeros = ['2828', '555']; j.debugPlace(m[0], m[1], Math.PI); window.fim = false; void it.trigger(j).then(() => { window.fim = true; }); return 'ok'; }, [id, quer]);
      if (foi === null) { console.log(`  (${id} desligada)`); continue; } if (foi !== 'ok') { ok(false, `${id}: ${foi}`); continue; }
      // (o "Sair de carro" abre o mapa de destinos: aqui o robô só o fecha)
      const acabou = await p.waitForFunction(() => { if (document.querySelector('.mapa-do-bebito')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape' })); return window.fim; }, null, { timeout: /pibble|mirante/.test(id) ? 130000 : 45000, polling: 150 }).then(() => true, () => false);
      const e = await p.evaluate(() => { const j = window.jogo, a = j.playerPosition(), b = j.companionPosition(); return { falas: window.robo.falas.length, preso: j.player.locked, plantado: j.parceiro.hasOrder && !j.parceiro.riding, camera: j.emCameraDeCena(), livre: window.livre(a.x, a.z, 0.3), y: a.y, par: Math.hypot(a.x - b.x, a.z - b.z) }; });
      ok(acabou && !e.preso && !e.plantado && !e.camera && e.livre && Math.abs(e.y) < 0.06, `${id}: ${e.falas} falas, tudo devolvido${acabou ? '' : ' — NÃO ACABOU'}${e.preso ? ' — presos' : ''}${e.plantado ? ' — quem acompanha ficou plantado' : ''}${e.camera ? ' — a câmera ficou' : ''}${e.livre ? '' : ' — dentro de um colisor'}`);
      if (!acabou) { await foto(`preso-${id.replace(/:/g, '-')}`); await abrir(em(cena)); await instalar(); }
    }
    const fl = await p.evaluate(() => ['viagem:checkin', 'viagem:malas-despachadas', 'viagem:seguranca', 'viagem:na-porta-do-aviao'].map((f) => window.jogo.flag(f)));
    if (!IDS) { if (cena === 'aeroporto') ok(fl[0] && fl[1], 'o check-in e as malas despachadas'); if (cena === 'sala-de-embarque') ok(fl[2], 'passaram pela segurança'); }
    const sai = cena === 'aeroporto' ? ['aeroporto:embarque', 'sala-de-embarque'] : cena === 'sala-de-embarque' ? ['sala:embarcar', 'corredor-do-aviao'] : cena === 'corredor-do-aviao' ? ['corredor:aviao', 'dentro-do-aviao'] : null;
    if (sai && !IDS) { await p.evaluate(([id]) => { window.robo.quer = ['Embarcar']; const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === id); j.debugPlace(it.x, it.z, 0); void it.trigger(j); }, sai); const foi = await p.waitForFunction((c) => window.jogo.current.def.id === c && !window.jogo.transitioning, sai[1], { timeout: 45000 }).then(() => true, () => false); ok(foi, `${sai[0]} leva a ${sai[1]}`); if (sai[1] === 'dentro-do-aviao') ok(await p.evaluate(() => window.jogo.flag('viagem:na-porta-do-aviao') && window.jogo.flag('viagem:embarcados')), 'passaram pela porta do avião'); }
  }
  if (faz('esteira') && cena === 'sala-de-embarque') {
    if (faz('fazer')) await abrir(em(cena)); // (o embarque já tinha levado os dois para o corredor)
    for (const [z, lado] of [[5.0, -1], [6.4, 1]]) { const de = await p.evaluate(([z]) => { const j = window.jogo; j.debugPlace(-0.5, z, 0); return j.playerPosition().x; }, [z]); await p.waitForFunction(([de, l]) => (window.jogo.playerPosition().x - de) * l > 1.5, [de, lado], { timeout: 30000 }).then(() => ok(true, `a pista de z ${z} leva para ${lado < 0 ? '−X' : '+X'}`), () => ok(false, `a pista de z ${z} não anda`)); }
  }
  await foto(`fim-${cena}`);
}
/**
 * A PARTIDA: a decolagem da primeira vez, inteira, com um gravador na página — a ponta do bico de cada um no botão (em
 * metros), as telas acordando, os motores, o flape, o trem, a lista toda riscada — e a de quem já voou (sem falas dos pilotos)
 */
const VOAR = '/?aeroporto&cena=dentro-do-aviao&entrada=poltrona', marcar = (...f) => p.evaluate((f) => f.forEach((x) => window.jogo.setFlag(`viagem:${x}`)), f);
const aciona = (id, quer) => p.evaluate(([id, quer]) => { const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === id); window.robo.quer = [...quer]; window.robo.falas = []; j.debugPlace(it.x, it.z, 1.5); void it.trigger(j); }, [id, quer]);
const chegou = (sim, s = 100) => p.waitForFunction((q) => window.jogo.flag('viagem:voando') === q && !window.jogo.transitioning && !window.jogo.player.locked && window.jogo.current.world.root.userData.foraDoAviao?.lugar === (q ? 'voo' : 'chao'), sim, { timeout: s * 1000, polling: 200 }).then(() => true, () => false);
const gravar = () => p.evaluate(() => { const v = window.voo = { contatos: [], luz: 0, motor: [0, 0], flape: 0, trem: 1, recuo: 0, taxi: 0, chuva: false, manche: 0, lista: [], altura: 0, lugares: [] }; clearInterval(window.vooT); window.vooT = setInterval(() => { const r = window.jogo.current.world.root.userData, q = r.palco, c = r.cabineEmServico; if (!q || !c || window.jogo.flag('viagem:voando')) return; const e = q.cockpit.telas.estado, f = q.fora; v.contatos = c.contatos.map((x) => ({ ...x })); v.luz = Math.max(v.luz, e.luz.filter((x) => x === 1).length); v.motor = v.motor.map((m, i) => Math.max(m, e.motor[i])); v.flape = Math.max(v.flape, f.flape); v.trem = Math.min(v.trem, f.lugar === 'pista' ? f.trem : 1); v.recuo = Math.max(v.recuo, f.recuo); v.taxi = Math.max(v.taxi, f.taxi); v.chuva ||= q.cockpit.comandos.chuva; v.manche = Math.max(v.manche, Math.abs(q.turma.themba.manche.rola)); v.lista = e.lista.map((i) => ({ ...i })); v.altura = Math.max(v.altura, f.altura); if (v.lugares.at(-1) !== f.lugar) v.lugares.push(f.lugar); }, 40); });
if (faz('partida') && CENAS.includes('dentro-do-aviao')) {
  await abrir(VOAR); await instalar(); await aciona('aviao:sentar', ['Pronto pra decolar']); await p.waitForFunction(() => window.jogo && !window.jogo.player.locked, null, { timeout: 40000, polling: 200 }).catch(() => {}); ok(!await p.evaluate(() => window.jogo.flag('viagem:voando')), 'sem conhecer os pilotos ninguém decola');
  for (const primeira of [true, false]) {
    if (process.env.VEZ && process.env.VEZ !== (primeira ? 'primeira' : 'outra')) continue; const n = primeira ? 'a primeira vez' : 'as outras';
    await marcar('conheceu-os-pilotos', 'soube-da-promessa', ...(primeira ? [] : ['ja-voou'])); await p.evaluate(() => window.jogo.setFlag('viagem:voando', false)); await abrir(VOAR); await instalar(); await gravar(); await aciona('aviao:sentar', ['Pronto pra decolar']); const subiu = await chegou(true, 240); if (!subiu) await foto('preso-decolagem');
    const v = await p.evaluate(() => ({ ...window.voo, falas: window.robo.falas.length, memoria: window.jogo.temMemoria('viagem-decolagem') })), de = (q) => v.contatos.filter((c) => c.quem === q), pior = Math.max(...v.contatos.map((c) => c.longe));
    ok(subiu && (!primeira || v.memoria), `${n}: decolaram${primeira ? ', com a memória "Hoje nós voamos"' : ''} (${v.falas} falas)`);
    ok(de('clotilde').length >= (primeira ? 12 : 11) && de('themba').length >= (primeira ? 7 : 4) && pior < 0.012, `${n}: a Clotilde bicou ${de('clotilde').length} comandos e o Themba apertou ${de('themba').length}, o bico no botão (o pior a ${(pior * 1000).toFixed(1)} mm)`);
    ok(v.luz === 5 && v.motor.every((m) => m > 0.95) && v.flape > 0.98 && v.trem < 0.02 && v.altura > 30, `${n}: as cinco telas, os dois motores, o flape, o trem recolhido e a subida`);
    ok(!primeira || (v.chuva && v.manche > 0.5 && v.recuo > 0.98 && v.taxi > 12), `${n}: ${primeira ? 'o limpador por engano, os manches, o corredor recuando e o avião saindo do portão' : 'direto para a pista'}`);
    ok(v.lista.length >= (primeira ? 12 : 10) && v.lista.filter((i) => !i.feito).length === 0, `${n}: a lista da Clotilde toda riscada (${v.lista.length} itens)`);
  }
}
/** no AR (duas vezes o que tem segunda conversa), e a volta */
if (faz('voo') && CENAS.includes('dentro-do-aviao')) {
  await abrir(VOAR); await marcar('conheceu-os-pilotos', 'soube-da-promessa', 'ja-voou', 'voando', 'embarcados'); await abrir(VOAR); ok(await chegou(true, 20), 'no ar');
  await instalar(); await foto('voando');
  for (const id of ['aviao:pilotos', 'aviao:amalia', 'aviao:gemeos', 'aviao:sentar', 'aviao:porta', 'aviao:banheiro']) {
    await p.evaluate(([id]) => { const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === id); window.robo.quer = ['Prosear', 'Olhar pela janela', 'Encostar']; window.robo.falas = []; j.debugPlace(it.x, it.z, 1.5); window.fim = false; void it.trigger(j).then(() => { window.fim = true; }); }, [id]); const foi = await p.waitForFunction(() => window.fim, null, { timeout: 50000, polling: 150 }).then(() => true, () => false);
    const e = await p.evaluate(() => { const j = window.jogo, a = j.playerPosition(); return { n: window.robo.falas.length, bom: !j.player.locked && !j.emCameraDeCena() && window.livre(a.x, a.z, 0.3) }; }); ok(foi && e.bom, `no ar, ${id}: ${e.n} falas, tudo devolvido`);
  }
  ok(await p.evaluate(() => window.jogo.flag('viagem:viu-o-ovo') && window.jogo.current.world.root.getObjectByName('ovo-da-clotilde')?.visible), 'a turbulência deixou o ovo no colo da Clotilde');
  await marcar('la'); await aciona('aviao:pilotos', ['Pedir pra pousar']); const desceu = await chegou(false, 60); ok(desceu, 'vindo da cidadezinha, pousam no portão (na ida é no aeroportinho: `aeroportinho.mjs`)'); if (!desceu) await foto('preso-pouso');
}
/**
 * O ORELHÃO: disca pelo teclado de verdade e pelos botões, apaga, engana-se, liga cada número, e o 1508 inteiro (o painel "COM VOCE", a
 * luz baixa, a dança no meio do saguão e tudo devolvido). PARTE=toca|proibido|numeros|1508 roda um pedaço, NUMEROS=67,214 só esses, e VEZ=1|2 uma das ligações para aquele dia; use CENA=aeroporto
 */
if (faz('orelhao') && CENAS.includes('aeroporto')) {
  await abrir('/?aeroporto'); await instalar(); const parte = process.env.PARTE;
  const ligar = () => p.evaluate(() => { const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === 'aeroporto:orelhao'); window.robo.maos = true; window.robo.falas = []; window.fim = false; j.debugPlace(it.x, it.z + 0.3, 0); void it.trigger(j).then(() => { window.fim = true; }); });
  const aberto = () => p.waitForSelector('.orelhao-tela', { timeout: 40000 }), visor = () => p.evaluate(() => document.querySelector('.ot-numero')?.textContent);
  if (!parte || parte === 'toca') {
    const it = () => p.evaluate(() => window.jogo.current.world.interactables.find((i) => i.id === 'aeroporto:orelhao').label), riscos = () => p.evaluate(() => window.jogo.current.world.root.getObjectByName('risquinhos').visible), toques = () => p.evaluate(() => window.jogo.audio.contagem.get('telefoneTocando') ?? 0), por = (x, z) => p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, 0), [x, z]);
    ok(!await riscos() && await toques() === 0, 'longe, o orelhão está quieto'); await por(8.2, 13.2);
    await p.waitForFunction(() => window.jogo.current.world.root.getObjectByName('risquinhos').visible, null, { timeout: 30000, polling: 30 }).then(() => foto('toca-1-tocando'), () => {}); ok(await toques() > 0 && await it() === 'Atender o orelhão', 'perto, ele toca sozinho, e o prompt vira "Atender o orelhão"');
    await por(0, 2); await p.waitForTimeout(700); ok(!await riscos() && await it() === 'Ligar do orelhão', 'quem vai embora deixa de ouvir'); await por(8.2, 13.2); await p.waitForFunction(() => /Atender/.test(window.jogo.current.world.interactables.find((i) => i.id === 'aeroporto:orelhao').label), null, { timeout: 30000 });
    await p.evaluate(() => { const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === 'aeroporto:orelhao'); window.robo.falas = []; window.fim = false; void it.trigger(j).then(() => { window.fim = true; }); });
    const olha = (f, nome) => p.waitForFunction((f) => window.robo.falas.some((x) => x.includes(f)), f, { timeout: 60000, polling: 60 }).then(() => foto(`toca-${nome}`), () => ok(false, `o teste de som: "${f}" não veio`));
    await olha('Probando', '2-ramon'); await olha('Parece aplauso', '3-painel'); await olha('ainda pega', '4-14bis'); await olha('Wash my belly', '5-pibble'); await olha('TODOS', '6-antes'); await p.waitForTimeout(1500); await foto('toca-7-todos'); await olha('Que sinfonia', '8-sinfonia');
    await p.waitForFunction(() => window.fim, null, { timeout: 60000 }); const e = await p.evaluate(() => { const j = window.jogo, a = j.playerPosition(); return { solto: !j.player.locked && !j.emCameraDeCena(), livre: window.livre(a.x, a.z, 0.3), memoria: j.temMemoria('viagem-teste-de-som'), falas: window.robo.falas.length, teclado: !!document.querySelector('.orelhao-tela') }; }); ok(e.solto && e.livre && e.memoria && !e.teclado, `o Ramón testou o som de tudo: ${JSON.stringify(e)}`);
    const t1 = await toques(); await por(8.2, 13.2); await p.waitForTimeout(2500); ok(await toques() === t1 && await it() === 'Ligar do orelhão', 'atendido, não toca mais');
  } else await p.evaluate(() => window.jogo.setFlag('viagem:atendeu-o-ramon'));
  if (parte === 'proibido') {
    await ligar(); await aberto();
    for (const [n, fala] of [[1, 'Não ligue de novo'], [2, 'Eu pedi.'], [3, 'nunca existiu']]) { await p.evaluate(() => { window.robo.falas = []; }); await p.keyboard.type('0000'); await p.keyboard.press('Enter'); if (n === 1) { await p.waitForFunction(() => window.robo.falas.some((f) => /Quem te deu/.test(f)), null, { timeout: 40000, polling: 50 }).catch(() => {}); await foto('proibido-voz'); } await p.waitForFunction((f) => window.robo.falas.some((x) => x.includes(f)), fala, { timeout: 40000 }).catch(() => {}); await aberto(); ok(await p.evaluate((f) => window.robo.falas.some((x) => x.includes(f)), fala), `0000, a ${n}ª vez: "${fala}"`); }
    await p.waitForTimeout(400); await foto('proibido-parede'); ok(await p.evaluate(() => document.querySelectorAll('.ot-parede li').length === 1 && !!document.querySelector('.ot-parede li.riscado') && window.jogo.flag('viagem:discou-o-proibido')), 'na parede, só o número riscado; a flag fica para o futuro'); await p.keyboard.press('Escape'); await p.waitForFunction(() => window.fim, null, { timeout: 30000 });
  }
  if (!parte || parte === 'numeros') {
    await ligar(); await aberto(); await p.waitForTimeout(500); await foto('orelhao-teclado');
    const cabe = await p.evaluate(() => [...document.querySelectorAll('.orelhao-tela button')].filter((b) => { const r = b.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight || (b.tagName === 'BUTTON' && !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))); }).map((b) => b.className || b.textContent)); ok(cabe.length === 0, `o teclado inteiro cabe na tela e se alcança${cabe.length ? ` — ${cabe}` : ''}`); const parede = () => p.evaluate(() => [...document.querySelectorAll('.ot-parede li b')].map((b) => b.textContent)), papel = () => p.evaluate(() => !!document.querySelector('.ot-parede')); ok(!await papel(), 'antes de achar algum, não há rabisco nenhum na tela');
    const quem = await p.evaluate(() => window.jogo.playerId());
    await p.keyboard.type('99t*'); ok(await visor() === '99*', `o teclado de verdade disca, e letra não entra (${await visor()})`); await p.keyboard.press('Backspace'); await p.click('[data-n="7"]'); ok(await visor() === '997', 'apagar, e o botão');
    await p.keyboard.type('123456789012'); ok((await visor()).length === 11, 'para em onze'); ok(await p.evaluate(([q]) => window.jogo.playerId() === q, [quem]), 'o T não trocou de personagem');
    await p.keyboard.press('Enter'); await p.waitForFunction(() => window.robo.falas.length > 0, null, { timeout: 30000 }); await aberto(); ok(await p.evaluate(() => window.robo.falas.some((f) => /não existe/.test(f))) && await visor() === '', 'número que não existe: a telefonista, e o visor volta limpo'); ok(!await papel(), 'e errar não mostra rabisco'); let achados = 0;
    const TUDO = [['2828', 'Au!'], ['6428', 'Miau'], ['23456', 'Disque-Beijo'], ['274', 'passageiro da 12A'], ['67', 'SIX SEVE'], ['962', 'Wash my belly'], ['214', 'Vinte segundos']].filter(([n]) => !process.env.NUMEROS || process.env.NUMEROS.split(',').includes(n));
    for (const [n, fala] of TUDO) { await p.evaluate(() => { window.robo.falas = []; }); await p.keyboard.type(n); await p.click('[data-a="ligar"]'); await p.waitForFunction((f) => window.robo.falas.some((x) => x.includes(f)), fala, { timeout: 40000 }).catch(() => {}); if (n === '23456') await foto('orelhao-falando'); await aberto(); ok(await p.evaluate(([f, n]) => window.robo.falas.some((x) => x.includes(f)), [fala]) && (await parede()).length === ++achados && (await parede()).includes(n), `${n}: atendeu ("${fala}") e só ele apareceu na parede`); if (achados === 1) { await p.waitForTimeout(1500); await foto('orelhao-primeiro'); } }
    await foto('orelhao-anotado'); await p.keyboard.press('Escape'); await p.waitForFunction(() => window.fim, null, { timeout: 30000 }); ok(await p.evaluate(() => { const j = window.jogo, a = j.playerPosition(); return !j.player.locked && !j.emCameraDeCena() && window.livre(a.x, a.z, 0.3) && !document.body.classList.contains('no-orelhao'); }), 'desligar devolve tudo');
  }
  if (!parte || parte === '1508') for (const n of [1, 2]) {
    if (process.env.VEZ && Number(process.env.VEZ) !== n) continue; if (n === 2 && process.env.VEZ) await p.evaluate(() => { const j = window.jogo; j.setFlag('viagem:ligou:namoro'); j.unlock({ id: 'viagem-aquele-dia', title: 'Aquele dia', place: '', note: '', icon: '☎️' }); });
    await ligar(); await aberto(); await p.keyboard.type('1508'); await p.keyboard.press('Enter'); const marco = (f, nome) => p.waitForFunction(f, null, { timeout: 90000, polling: 60 }).then(() => foto(`1508-${n}-${nome}`), () => ok(false, `1508: ${nome} não veio`));
    if (n === 1) await marco(() => window.robo.falas.some((f) => /Alô/.test(f)), 'ligacao');
    await marco(() => { const q = window.jogo.current.world.root.userData.painelDePalhetas; return q.recado === '1508' && q.parado; }, 'painel');
    await marco(() => window.robo.falas.some((f) => /Olha o painel|devia ter isso/.test(f)), 'de-frente');
    await marco(() => { const o = window.jogo.player.object.parent; return window.jogo.player.riding && o; }, 'danca'); await p.waitForTimeout(3500); await foto(`1508-${n}-danca-2`);
    await p.waitForFunction(() => window.fim, null, { timeout: 90000, polling: 100 }).catch(() => {});
    const e = await p.evaluate(() => { const j = window.jogo, a = j.playerPosition(), b = j.companionPosition(), r = j.current.world.root; return { fim: window.fim, solto: !j.player.locked && !j.emCameraDeCena(), livre: window.livre(a.x, a.z, 0.3) && window.livre(b.x, b.z, 0.3), foco: r.getObjectByName('foco-da-danca').visible, painel: r.userData.painelDePalhetas.recado, memoria: j.temMemoria('viagem-aquele-dia'), falas: window.robo.falas.length }; });
    ok(e.fim && e.solto && e.livre && !e.foco && e.painel === null && e.memoria, `1508, ${n === 1 ? 'a primeira vez' : 'de novo'}: ${e.falas} falas, a dança, e tudo devolvido ${JSON.stringify(e)}`); await foto(`1508-${n}-depois`);
  }
  if (!parte) ok(await p.evaluate(() => window.jogo.temMemoria('viagem-lista-telefonica')), 'os oito números: a memória "Lista telefônica"');
}
if (faz('elenco')) {
  await abrir('/?aeroporto'); await instalar(); const nomes = await p.evaluate(() => Object.keys(window.aristoryAeroporto.elenco));
  for (const id of nomes) {
    const m = await p.evaluate((id) => {
      const g = window.jogo, r = g.current.world.root; for (const o of r.children) o.visible = false; if (window.modelo) r.remove(window.modelo.group);
      const b = window.modelo = window.aristoryAeroporto.elenco[id]({ minX: 5.9, maxX: 6.1, minZ: 5.9, maxZ: 6.1 }); b.entrarEmServico(); b.group.position.set(6, 0, 6); b.group.rotation.y = 0; r.add(b.group); g.setPlayerVisible(false); g.setCompanionVisible(false);
      for (let i = 0; i < 100; i++) b.update(1 / 60); b.group.updateMatrixWorld(true); const V = g.playerPosition().constructor, v = new V(); let mn = 9, mx = -9, tri = 0;
      b.group.traverse((o) => { if (!o.isMesh) return; const a = o.geometry.attributes.position; tri += (o.geometry.index?.count ?? a.count) / 3; for (let q = o; q; q = q.parent) if (!q.visible) return; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); mn = Math.min(mn, v.y); mx = Math.max(mx, v.y); } });
      g.setCameraOmbro(new V(6 + mx * 1.1, mx * 0.75, 6 + mx * 1.6), new V(6, mx * 0.5, 6), 36); return { pe: mn, alto: mx, tri: Math.round(tri) };
    }, id);
    ok(Math.abs(m.pe) < 0.02 && m.alto > 0.3 && m.alto < (id === 'aquino' ? 2.6 : 1.8), `${id}: o pé no chão (${m.pe.toFixed(3)}), ${m.alto.toFixed(2)} m, ${m.tri} triângulos`); await foto(`elenco-${id}`);
  }
  // (abrir o avião embarca o Bento e o Beto: aí eles saem do saguão, e quem começa de novo os encontra lá)
  const gemeosNoSaguao = () => p.evaluate(() => window.jogo.current.world.root.children.filter((o) => /visitante-(bento|beto)/.test(o.userData.peca)).length);
  await p.evaluate(() => window.jogo.setFlag('viagem:embarcados')); await abrir('/?aeroporto'); ok(await gemeosNoSaguao() === 0, 'com a dupla a bordo, o Bento e o Beto não estão mais no saguão');
  await p.evaluate(() => { window.jogo.setFlag('viagem:embarcados', false); window.jogo.setFlag('viagem:voando', false); });
  for (const [cena, quem] of [['aeroporto', { tiao: 0, 'dona-filo': 0.32, 'visitante-coala': 0, 'visitante-bento': 0, 'visitante-beto': 0, pibble: 0 }], ['sala-de-embarque', { agatha: 0.42, 'visitante-preguica': 0, ramon: 0.4 }], ['corredor-do-aviao', { amalia: 0 }], ['dentro-do-aviao', { amalia: 0, themba: -0.05, clotilde: 0.77 }]]) {
    await abrir(em(cena)); const r = await p.evaluate((q) => { const v = {}; window.jogo.current.world.root.children.forEach((o) => { const n = o.userData.peca; if (n in q) (v[n] ??= []).push(o.position.y); }); return v; }, quem);
    for (const [n, y] of Object.entries(quem)) ok(r[n]?.some((k) => Math.abs(k - y) < 0.012), `${cena}: ${n} no posto`); if (cena === 'sala-de-embarque') ok(r['visitante-preguica']?.length === 2, 'o Tiquinho em cima da mureta da vidraça');
  }
}
/**
 * O CARRINHO DE BAGAGEM que se empurra: sai da fila com um sentado (as pernas em cima do tampo), a varredura dirige milhares de
 * passos por todo canto e mede se alguma quina dele entrou num móvel, as teclas de verdade andam, e devolver encerra. QUEM=Ari|Renan
 */
if (faz('carrinho') && CENAS.includes('aeroporto')) for (const quem of ['Ari', 'Renan'].filter((q) => !process.env.QUEM || process.env.QUEM === q)) {
  await abrir('/?aeroporto'); await instalar(); const n = quem.toLowerCase();
  const aciona = (quer) => p.evaluate(([quer]) => { const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === 'aeroporto:carrinho'); window.robo.quer = quer; window.fim = false; void it.trigger(j).then(() => { window.fim = true; }); }, [quer]);
  const acabou = () => p.waitForFunction(() => window.fim, null, { timeout: 45000, polling: 100 }).then(() => true, () => false);
  await p.evaluate(() => { const j = window.jogo; window.antes = j.current.world.colliders.length; window.eu = j.playerName(); j.debugPlace(19, 4, 1.5); window.por = (x, z, a) => { const P = j.player; P.position.set(x, 0, z); P.rig.group.rotation.y = a; P.rig.setFacing(a); }; }); await aciona(['Passear', `O ${quem}`]); ok(await acabou(), `${quem} sentou no carrinho`); await p.waitForTimeout(900); await foto(`carrinho-${n}-1-saindo`);
  const s = await p.evaluate(() => { const j = window.jogo, rig = j.parceiro.rig, V = rig.group.position.constructor, peDe = (l) => { let y = 9, mz = 0; l.updateWorldMatrix(true, true); l.traverseVisible((m) => { if (!m.isMesh || !m.geometry.attributes.position) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 5) { const v = new V().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); y = Math.min(y, v.y); } }); return y; }; return { sentado: j.companionName(), pe: Math.min(peDe(rig.legL), peDe(rig.legR)), solto: !j.player.locked, camera: j.emCameraDeCena() }; });
  ok(s.sentado === quem && s.pe > 0.19 && s.solto && !s.camera, `${quem} é quem vai sentado, as pernas em cima do tampo (o mais baixo a ${(s.pe * 100).toFixed(0)} cm do chão) e quem empurra está solto`);
  // o motorista de mentira: 9000 passos do jogo, rumo sorteado, e as oito beiradas do carrinho contra cada colisor
  const m = await p.evaluate(() => {
    const j = window.jogo, w = j.current.world, P = j.player, V = P.position.constructor, dir = new V(); let sem = 7, r = () => (sem = (sem * 16807) % 2147483647) / 2147483647, pior = 0, onde = null, batidas = 0, salto = 0, parado = 0, maisParado = 0, preso = null; const casas = new Set(), c = P.carrinho, bate = c.aoBater; c.aoBater = () => { batidas++; };
    const fundo = (x, z) => { let f = 0; for (const c of w.colliders) { if (c.kind === 'circle') f = Math.max(f, c.r - Math.hypot(x - c.x, z - c.z)); else { const co = Math.cos(-c.rot), s = Math.sin(-c.rot), rx = x - c.x, rz = z - c.z; f = Math.max(f, Math.min(c.hw - Math.abs(rx * co - rz * s), c.hd - Math.abs(rx * s + rz * co))); } } return f; };
    const de = P.position.clone(); let rumo = 0;
    for (let i = 0; i < 9000; i++) {
      if (i % 40 === 0) { rumo = r() * Math.PI * 2; } dir.set(Math.sin(rumo), 0, Math.cos(rumo)); const x0 = P.position.x, z0 = P.position.z; P.update(dir, 0.05, w.colliders, w.bounds);
      const andou = Math.hypot(P.position.x - x0, P.position.z - z0); salto = Math.max(salto, andou); parado = andou < 0.002 ? parado + 1 : 0; const fa = rumo - P.rig.group.rotation.y, falta = Math.abs(Math.atan2(Math.sin(fa), Math.cos(fa))); parado = falta > 1.2 ? parado : 0; if (parado > maisParado) { maisParado = parado; preso = [P.position.x.toFixed(1), P.position.z.toFixed(1), P.rig.group.rotation.y.toFixed(1), rumo.toFixed(1)]; } casas.add(`${Math.round(P.position.x)},${Math.round(P.position.z)}`);
      const a = P.rig.group.rotation.y, s = Math.sin(a), k = Math.cos(a); for (const [lx, lz] of [[-0.31, 0.5], [0.31, 0.5], [0, 0.55], [-0.31, 0], [0.31, 0], [-0.31, -0.5], [0.31, -0.5]]) { const d = 0.95 + lz, x = P.position.x + s * d + k * lx, z = P.position.z + k * d - s * lx, f = fundo(x, z); if (f > pior) { pior = f; onde = [x.toFixed(1), z.toFixed(1)]; } }
    }
    c.aoBater = bate; window.por(de.x, de.z, -Math.PI / 2); return { pior, onde, preso, batidas, salto, maisParado, casas: casas.size };
  });
  ok(m.pior < 0.12 && m.salto < 0.45 && m.batidas > 5 && m.maisParado < 20 && m.casas > 150, `9000 passos por ${m.casas} metros quadrados do saguão: o carrinho nunca entrou num móvel (a quina que mais encostou, ${(m.pior * 100).toFixed(0)} cm, em ${m.onde}), ${m.batidas} batidas, o maior tempo sem conseguir virar nem dar ré ${(m.maisParado * 0.05).toFixed(1)} s (${m.preso})`);
  // as teclas de verdade
  const p0 = await p.evaluate(() => { const j = window.jogo; window.por(12, 1.6, -Math.PI / 2); return j.playerPosition(); });
  for (const [tecla, nome] of [['ArrowLeft', '2-esquerda'], ['ArrowDown', '3-baixo'], ['ArrowRight', '4-direita']]) { await p.keyboard.down(tecla); await p.waitForTimeout(1700); await foto(`carrinho-${n}-${nome}`); await p.keyboard.up(tecla); }
  const q = await p.evaluate((a) => { const j = window.jogo, b = j.playerPosition(), c = j.companionPosition(), k = j.current.world.root.getObjectByProperty('type', 'none'); void k; return { andou: Math.hypot(a.x - b.x, a.z - b.z), junto: Math.hypot(b.x - c.x, b.z - c.z), rodinhas: j.audio.contagem.get('rodinhas') ?? 0 }; }, p0); ok(q.andou > 1 && Math.abs(q.junto - 0.87) < 0.15, `as teclas levam os dois juntos (${q.andou.toFixed(1)} m daqui, a ${q.junto.toFixed(2)} m um do outro)`);
  // de perto, dos quatro lados, e na farra
  await p.evaluate(() => { const j = window.jogo; window.por(9.5, 0.2, -0.8); j.setZoom(3.6); }); for (const giro of [0, 1, 2, 3]) { await p.waitForTimeout(900); await foto(`carrinho-${n}-perto-${giro}`); await p.keyboard.press('KeyR'); }
  await p.evaluate(() => { const j = window.jogo; window.por(9, 0.4, -Math.PI * 0.75); }); for (let i = 0; i < 4; i++) await p.keyboard.press('KeyR'); await p.waitForTimeout(1500); await p.keyboard.down('ArrowLeft'); await p.waitForFunction(() => { let k = null; window.jogo.current.world.root.traverse((o) => { if (o.userData.passeio) k = o; }); return k.userData.passeio().farra > 0.8; }, null, { timeout: 15000, polling: 30 }).catch(() => ok(false, 'embalado, os braços não subiram')); await foto(`carrinho-${n}-farra`); await p.keyboard.up('ArrowLeft'); await p.evaluate(() => window.jogo.setZoom(10));
  // nenhum outro prompt responde; perto da fila, só o de devolver
  const pr = await p.evaluate(async () => { const j = window.jogo, ver = async (x, z) => { window.por(x, z, -1.57); await new Promise((r) => setTimeout(r, 900)); return j.hot?.label ?? null; }; const it = j.current.world.interactables.find((i) => i.id === 'aeroporto:pibble'); return { fora: await ver(it.x, it.z + 0.9), fila: await ver(19.2, 3) }; });
  ok(pr.fora === null && pr.fila === 'Devolver o carrinho', `de carrinho só um prompt vale: ${pr.fora} no Pibble, "${pr.fila}" na fila`); await foto(`carrinho-${n}-5-na-fila`);
  await aciona([]); ok(await acabou(), 'devolvido'); await p.waitForTimeout(500); await foto(`carrinho-${n}-6-devolvido`);
  const f = await p.evaluate(() => { const j = window.jogo, a = j.playerPosition(), b = j.companionPosition(); return { solto: !j.player.locked && !j.player.carrinho && !j.parceiro.riding, livre: window.livre(a.x, a.z, 0.3) && window.livre(b.x, b.z, 0.3), eu: j.playerName() === window.eu, colisor: j.current.world.colliders.length === window.antes, memoria: j.temMemoria('viagem-carrinho'), rotulo: j.current.world.interactables.find((i) => i.id === 'aeroporto:carrinho').label }; });
  ok(f.solto && f.livre && f.eu && f.colisor && f.memoria && f.rotulo === 'Passear de carrinho', `o carrinho voltou para a fila e tudo foi devolvido ${JSON.stringify(f)}`);
}
/**
 * a CORRIDA de carrinho contra o Bento e o Beto, inteira: a largada (o juiz dorme), um piloto de mentira que corre de verdade pela física do
 * jogo (mira na pista, desvia do que está no caminho), a chegada, o pódio, e tudo devolvido. PARTE=ganhar|perder|desistir; QUEM=Ari|Renan;
 * PERTO=1 fotografa os porquinhos de perto em cada momento
 */
if (faz('corrida') && CENAS.includes('aeroporto')) for (const parte of ['ganhar', 'perder', 'desistir'].filter((q) => !process.env.PARTE || process.env.PARTE === q)) {
  const quem = process.env.QUEM ?? (parte === 'perder' ? 'Renan' : 'Ari'), n = `corrida-${parte}`; await abrir('/?aeroporto'); await instalar(); await p.waitForTimeout(700);
  await p.evaluate(([quem, parte]) => {
    const j = window.jogo, w = j.current.world; if (parte !== 'ganhar') { j.setFlag('viagem:corrida-convite'); j.setFlag('viagem:conheceu-os-gemeos'); } j.debugPlace(19, 4, 1.5); window.antes = { colisores: w.colliders.length, eu: j.playerName(), malhas: 0 }; w.root.traverseVisible((o) => { if (o.isMesh) window.antes.malhas++; });
    window.robo.quer = [parte === 'desistir' ? 'Apostar' : 'Corrida', `O ${quem}`]; window.fim = false; window.C = w.root.userData.corridaDeCarrinho; const it = w.interactables.find((i) => i.id === (parte === 'desistir' ? 'aeroporto:gemeos' : 'aeroporto:carrinho')); void it.trigger(j).then(() => { window.fim = true; }); // (a desistência começa pela conversa com os dois)
    /** `ate`: corre até a condição valer (ou `s` segundos), a 30 passos por segundo; `jeito`: bom, parado */
    window.correrAte = async (ate, s, jeito) => {
      const P = j.player, V = P.position.constructor, dir = new V(), dt = 1 / 30, C = window.C, m = (window.medida ??= { fundo: 0, onde: null, junto: 9, salto: 0, lidera: 0, trocas: 0, piruetas: 0, t: 0, turbos: 0, tomba: 0, sobe: 0, quando: '' }), CORPO = [[-0.95, 0.36], [-0.17, 0.33], [0.24, 0.33]]; let t = 0, rodando = false, turbinando = false; const porquinhos = w.root.getObjectByName('carrinho-dos-gemeos').children.filter((o) => (o.userData.peca ?? '').startsWith('visitante-')), poses = new Map();
      const alheios = () => w.colliders.filter((c) => !C.corposDeles.includes(c) && !(c.kind === 'circle' && Math.abs(c.r - 0.3) < 1e-6 && Math.hypot(c.x - 11.2, c.z - 3) < 0.01)), cond = new Function('e', `return ${ate}`);
      while (t < s) {
        await null; // (deixa andar as promessas da cena entre um passo e outro: o Pibble indo se deitar é uma delas)
        const e = C.estado; if (cond(e) || !e.correndo) return { chegou: !!cond(e), t, ...e }; t += dt; m.t += dt;
        if (jeito === 'bom') {
          const c = { x: P.position.x + Math.sin(P.rig.group.rotation.y) * 0.95, z: P.position.z + Math.cos(P.rig.group.rotation.y) * 0.95 }; let l = 0.25; const perigos = C.espumas.map((q) => ({ x: q.x, z: q.z, r: 1.25 })); if (e.deitou && !window.querCarinho) perigos.push({ x: 11.2, z: 3, r: 1.45 }); if (e.rival.s > e.s - 1 && e.rival.s < e.s + 4) perigos.push({ x: e.rival.x, z: e.rival.z, r: 1.05 });
          let melhor = 1e9; for (let q = -1.5; q <= 1.5; q += 0.25) { let custo = Math.abs(q - 0.25) * 0.4 + Math.abs(q - e.l) * 0.25; if (Math.abs(q) > C.pista.folga(e.s + 2, q)) continue; for (const a of [1, 2, 3]) { const p = C.pista.naPista(e.s + a, q); for (const x of perigos) custo += Math.max(0, x.r - Math.hypot(p.x - x.x, p.z - x.z)) * 9; } if (custo < melhor) { melhor = custo; l = q; } }
          const alvo = window.querCarinho && e.deitou && !e.cocado && e.s % C.T < C.cama ? { x: 11.2, z: 3 } : C.pista.naPista(e.s + 1.9, l); dir.set(alvo.x - c.x, 0, alvo.z - c.z).normalize();
        } else dir.set(0, 0, 0);
        const r0 = { x: e.rival.x, z: e.rival.z }; P.update(dir, dt, w.colliders, w.bounds); for (const f of w.updaters) f(dt, j.elapsed);
        // o ESTALO: quanto os porquinhos inclinam e sobem de um passo para o outro (a pose tem que chegar por peso, e não num quadro)
        for (const o of porquinhos) { const a = poses.get(o), b = { x: o.rotation.x, y: o.position.y }; poses.set(o, b); if (!a) continue; const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y); if (dx > m.tomba) { m.tomba = dx; m.quando = `${C.estado.rival.parada ?? 'correndo'} a ${C.estado.rival.v.toFixed(1)} m/s`; } m.sobe = Math.max(m.sobe, dy); }
        const f = C.estado, moveis = alheios(), g = P.rig.group.rotation.y, meu = { x: P.position.x + Math.sin(g) * 0.95, z: P.position.z + Math.cos(g) * 0.95 }; if (f.correndo) { m.salto = Math.max(m.salto, Math.hypot(f.rival.x - r0.x, f.rival.z - r0.z) / dt);
          for (const [d, r] of CORPO) { const x = f.rival.x + Math.sin(f.rival.giro) * d, z = f.rival.z + Math.cos(f.rival.giro) * d; for (const c of moveis) { let k; if (c.kind === 'circle') k = c.r + r - Math.hypot(x - c.x, z - c.z); else { const co = Math.cos(-c.rot), s = Math.sin(-c.rot), a = x - c.x, b = z - c.z, lx = a * co - b * s, lz = a * s + b * co; k = r - Math.hypot(Math.max(0, Math.abs(lx) - c.hw), Math.max(0, Math.abs(lz) - c.hd)); } if (k > m.fundo) { m.fundo = k; m.onde = [x.toFixed(1), z.toFixed(1)]; } }
            if (!f.pirueta) for (const [d2, r2] of CORPO) m.junto = Math.min(m.junto, Math.hypot(x - meu.x - Math.sin(g) * d2, z - meu.z - Math.cos(g) * d2) - r - r2); } }
        if (f.pirueta && !rodando) m.piruetas++; rodando = f.pirueta; if (f.turbo > 0 && !turbinando) m.turbos++; turbinando = f.turbo > 0; const q = Math.sign(f.s - f.rival.s); if (q && q !== m.lidera) { if (m.lidera) m.trocas++; m.lidera = q; }
      }
      return { chegou: false, t, ...C.estado };
    };
    /** passada a linha: a velocidade dos dois carrinhos, passo a passo, até pararem */
    window.frear = () => { const P = j.player, nada = new P.position.constructor(), v = []; for (let i = 0; i < 26; i++) { const a = window.C.estado.rival, x = P.position.x, z = P.position.z; P.update(nada, 1 / 30, w.colliders, w.bounds); for (const f of w.updaters) f(1 / 30, j.elapsed); const b = window.C.estado.rival; v.push([Math.hypot(P.position.x - x, P.position.z - z) * 30, Math.hypot(b.x - a.x, b.z - a.z) * 30]); } return v; };
  }, [quem, parte]);
  const esperar = (f, ms = 60000) => p.waitForFunction(f, null, { timeout: ms, polling: 60 }).then(() => true, () => false), corre = (ate, s, jeito = 'bom') => p.evaluate(([a, s, j]) => window.correrAte(a, s, j), [ate, s, jeito]);
  // a abertura: uma foto de cada tomada que passa
  if (parte === 'ganhar') for (const [i, trecho] of ['Cinto', 'E o juiz', 'Zzz', 'No dois'].entries()) { await esperar(`window.robo.falas.some((f) => f.includes(${JSON.stringify(trecho)})) || document.querySelector('.dialogue.show .text')?.textContent.includes(${JSON.stringify(trecho)})`); await foto(`${n}-0-largada-${i}`); }
  ok(await esperar(() => window.C.estado.correndo), `${quem} sentado, e o juiz dormiu: valendo`); await foto(`${n}-1-valendo`); console.log('    ', (await p.evaluate(() => window.robo.falas)).join(' | ').slice(0, 900));
  // FILME=espuma,troca,barriga,embalo,pirueta,carinho,chegada: o gesto quadro a quadro, com o relógio na mão do teste (PASSO em segundos, QUADROS), a câmera presa ao
  // carrinho (LADO em radianos: 0 de frente, 1.57 e -1.57 de lado, 3.14 de costas) e sem o painel na frente
  if (process.env.FILME) {
    const QUANDO = { embalo: 'e.rival.v > 5.4', espuma: "e.rival.parada === 'espuma'", troca: "e.rival.parada === 'troca'", barriga: "e.rival.parada === 'barriga'", pirueta: 'e.pirueta', carinho: 'e.cocado', chegada: '!e.correndo' };
    await p.addStyleTag({ content: '.painel-da-corrida, .fala-da-corrida, .aviso-da-viagem, .prompt, .toasts, .hud { display: none !important; }' });
    for (const nome of process.env.FILME.split(',')) {
      if (nome === 'carinho') await p.evaluate(() => { window.querCarinho = true; });
      const e = await corre(QUANDO[nome], 120); console.log('    ', nome, e.chegou, `aos ${e.t.toFixed(1)} s`);
      await p.evaluate(([nos, lado]) => {
        const j = window.jogo, w = j.current.world, P = j.player, V = P.position.constructor, nada = new V(), U = [...w.updaters], anda = P.update; w.updaters.length = 0; P.update = () => {};
        const onde = () => { if (!nos) return window.C.estado.rival; const q = P.position, g = j.playerFacing(); return { x: q.x + Math.sin(g) * 0.8, z: q.z + Math.cos(g) * 0.8, giro: g }; }, g0 = onde().giro + lado;
        window.quadro = (s) => { for (let i = 0, n = Math.round(s * 60); i < n; i++) { anda.call(P, nada, 1 / 60, w.colliders, w.bounds); for (const f of U) f(1 / 60, j.elapsed); } const r = onde(); j.setCameraOmbro(new V(r.x + Math.sin(g0) * 3.1, 1.3, r.z + Math.cos(g0) * 3.1), new V(r.x, 0.62, r.z), 40); };
        window.corta = () => { w.updaters.push(...U); delete P.update; j.setCameraOmbro(null); }; window.quadro(0);
      }, [nome === 'pirueta' || nome === 'carinho', Number(process.env.LADO ?? 0.7)]);
      for (let i = 0; i < Number(process.env.QUADROS ?? 12); i++) { await foto(`filme-${nome}-${String(i).padStart(2, '0')}`); await p.evaluate((s) => window.quadro(s), Number(process.env.PASSO ?? 0.1)); }
      await p.evaluate(() => window.corta());
    }
    continue;
  }
  if (parte === 'ganhar') {
    const F = []; let freada = [], naLinha = null; for (const [nome, ate, s] of [['globo', 'e.s > 0.45 * 60', 30], ['espuma-deles', "e.rival.parada === 'espuma'", 30], ['volta-2', 'e.s > 62', 30], ['tiao', 'e.travessias === 1 && e.s % 60.4 > 6.5', 30], ['troca', "e.rival.parada === 'troca' && e.rival.v < 1", 30], ['pibble', 'e.deitou && e.s > 121 && e.s % 60.4 > 6', 40], ['barriga', "e.rival.parada === 'barriga' && e.rival.v < 1", 12], ['fim', '!e.correndo', 60]]) { if (nome === 'pibble') await p.evaluate(() => { window.querCarinho = true; }); const e = await corre(ate, s); if (nome === 'fim') { naLinha = e; freada = await p.evaluate(() => window.frear()); } F.push(`${nome}: ${e.chegou} (nós ${e.s.toFixed(0)} m, eles ${e.rival.s.toFixed(0)} m)`); if (nome !== 'fim') { await foto(`${n}-2-${nome}`); if (process.env.PERTO === '1') { await p.evaluate(() => { const j = window.jogo, r = window.C.estado.rival, V = j.player.position.constructor; j.setCameraOmbro(new V(r.x + 1.7, 1.5, r.z + 1.9), new V(r.x, 0.5, r.z), 46); }); await foto(`${n}-2-${nome}-perto`); await p.evaluate(() => window.jogo.setCameraOmbro(null)); } } }
    console.log('    ', F.join('; ')); const m = await p.evaluate(() => window.medida), fim = naLinha;
    ok(!fim.correndo && fim.s >= fim.rival.s, `o piloto que capricha ganhou em ${m.t.toFixed(1)} s, ${(fim.s - fim.rival.s).toFixed(1)} m na frente, com ${m.trocas} ultrapassagens, ${m.turbos} pressas e ${m.piruetas} piruetas`); ok(fim.travessias >= 1 && fim.deitou && fim.cocado && fim.bentoEmpurra, 'o Tião atravessou, os porquinhos trocaram de turno, o Pibble deitou na pista e ganhou carinho');
    ok(m.fundo < 0.06, `o carrinho dos porquinhos nunca entrou num móvel (o que mais encostou, ${(m.fundo * 100).toFixed(0)} cm, em ${m.onde})`); ok(m.junto > -0.2 && m.salto < 9, `nem na dupla (${(m.junto * 100).toFixed(0)} cm), nem andou de estalo (${m.salto.toFixed(1)} m/s)`);
    ok(m.tomba < 0.16 && m.sobe < 0.12, `nenhuma pose dos porquinhos muda num quadro só (o que mais tombou num passo, ${(m.tomba * 57.3).toFixed(0)}°, ${m.quando}; o que mais subiu, ${(m.sobe * 100).toFixed(0)} cm)`);
    const parou = (i) => freada.at(-1)[i] < 0.3 && freada.every((q, k) => k === 0 || q[i] <= freada[k - 1][i] + 0.05); ok(freada[0][0] > 1 && freada[0][1] > 1 && parou(0) && parou(1), `na linha os dois carrinhos vão parando (nós ${freada.slice(0, 8).map((q) => q[0].toFixed(1)).join(' ')} · eles ${freada.filter((_, k) => k % 3 === 0).slice(0, 7).map((q) => q[1].toFixed(1)).join(' ')} m/s)`);
    ok(await esperar(() => window.robo.falas.some((f) => /PERDEMOS|focinho/.test(f)) || /PERDEMOS|focinho/.test(document.querySelector('.dialogue.show .text')?.textContent ?? '')), 'o pódio'); await foto(`${n}-3-podio`); await esperar(() => /rápido|acabou, coala/.test(document.querySelector('.dialogue.show .text')?.textContent ?? '')); await foto(`${n}-3-juiz`);
  } else if (parte === 'perder') { const e = await corre('!e.correndo', 120, 'parado'); ok(!e.correndo && e.rival.s > e.s, `parado, os porquinhos ganham sozinhos em ${e.t.toFixed(0)} s, dando a volta em quem não andou`); const m = await p.evaluate(() => window.medida); ok(m.fundo < 0.06 && m.salto < 9, `sem entrar em móvel (${(m.fundo * 100).toFixed(0)} cm, em ${m.onde})`); ok(await esperar(() => /mérito|chiclete/.test(document.querySelector('.dialogue.show .text')?.textContent ?? '')), 'eles comemoram'); await foto(`${n}-3-podio`); }
  else { await corre('false', 2.5); await corre('false', 4, 'parado'); await esperar(() => window.jogo.hot, 9000); const h = await p.evaluate(() => window.jogo.hot?.label ?? null); ok(h === 'Desistir da corrida', `parado na pista aparece a saída ("${h}")`); await foto(`${n}-1-parado`); await p.evaluate(() => { window.robo.quer = ['Desistir']; void window.jogo.current.world.interactables.find((i) => i.id === 'aeroporto:desistir').trigger(window.jogo); }); }
  ok(await esperar(() => window.fim), 'e acaba'); await p.waitForTimeout(900); await foto(`${n}-4-depois`);
  const f = await p.evaluate(() => { const j = window.jogo, w = j.current.world, a = j.playerPosition(), b = j.companionPosition(); let malhas = 0; w.root.traverseVisible((o) => { if (o.isMesh) malhas++; }); return { solto: !j.player.locked && !j.player.carrinho && !j.parceiro.riding && !j.emCameraDeCena(), livre: window.livre(a.x, a.z, 0.3) && window.livre(b.x, b.z, 0.3), eu: j.playerName() === window.antes.eu, colisores: w.colliders.length - window.antes.colisores, malhas: malhas - window.antes.malhas, painel: !!document.querySelector('.painel-da-corrida.show'), memoria: j.temMemoria('viagem-corrida'), tortos: ['visitante-bento', 'visitante-beto', 'pibble'].map((n) => { let q = n === 'pibble' ? w.root.userData.pibble.group : null; w.root.traverse((o) => { if (o.userData.peca === n) q = o; }); return q && Math.abs(q.rotation.x) + Math.abs(q.rotation.z) + Math.abs(q.position.y) < 0.01 ? null : n; }).filter(Boolean) }; });
  ok(f.solto && f.livre && f.eu && f.colisores === 0 && !f.painel && f.tortos.length === 0 && f.memoria === (parte === 'ganhar') && f.malhas <= 16, `tudo devolvido ${JSON.stringify(f)}`); console.log('    ', (await p.evaluate(() => window.robo.falas)).slice(-14).join(' | '));
}
/** a VOZ GRAVADA do Pibble (`audio/gravados.ts`): os arquivos chegam, tocam (e não a vozinha desenhada) e ficam no nível dos outros sons */
if (faz('pibble') && CENAS.includes('aeroporto')) {
  await abrir('/?aeroporto'); await p.waitForTimeout(1500);
  const m = await p.evaluate(async () => { const o = {}, E = window.aristoryAudio.EFEITOS; for (const k of ['pibble', 'pibbleFeliz', 'washMyBelly', 'cleanMyBelly', 'cleanMyBellyLongo', 'gritoDoPibble', 'buzina']) { const c = new OfflineAudioContext(1, 44100 * 2, 44100); E[k]({ ctx: c, destino: c.destination, t: 0.05, n: 0 }); const d = (await c.startRendering()).getChannelData(0); let pico = 0, fim = 0, e = 0; d.forEach((x, i) => { const a = Math.abs(x); pico = Math.max(pico, a); if (a > 0.004) fim = i; e += x * x; }); o[k] = { pico: +pico.toFixed(3), dura: +(fim / 44100 - 0.05).toFixed(2), forca: +Math.sqrt(e / (fim || 1)).toFixed(3) }; } return o; });
  console.log(JSON.stringify(m)); const DURA = { washMyBelly: 1.2, cleanMyBelly: 0.9, cleanMyBellyLongo: 1.25, gritoDoPibble: 0.75 };
  ok(Object.entries(DURA).every(([k, d]) => Math.abs(m[k].dura - d) < 0.15 && m[k].forca > 0.035 && m[k].forca < 0.055), 'a voz do meme toca de arquivo, inteira e no nível dos outros sons');
}
if (faz('pibble') && CENAS.includes('aeroporto')) {
  await abrir('/?aeroporto'); await instalar();
  for (const quem of ['Ari', 'Renan'].filter((q) => !process.env.QUEM || process.env.QUEM === q)) {
    const lado = quem === 'Ari' ? 'ari' : 'renan';
    await p.evaluate(([quem]) => {
      const j = window.jogo, u = j.current.world.root.userData, P = u.pibble, B = u.banhoDoPibble, v = window.banho = { longe: [], perna: [9, -9], espuma: 0, agua: 0, dormiu: false, voo: [], comeco: P.group.position.toArray(), pousou: null }, V = j.playerPosition().clone(), it = j.current.world.interactables.find((i) => i.id === 'aeroporto:pibble');
      // (o voo se mede a cada quadro do jogo: pelo relógio da parede, com a máquina ocupada, sobravam dois pontos e o pulo parecia mais baixo)
      if (window.olhaOVoo) j.current.world.updaters.splice(j.current.world.updaters.indexOf(window.olhaOVoo), 1); window.olhaOVoo = () => { const o = P.group.position; if (P.tarefa === 'voar' && P.conversando) v.voo.push([o.x - 14.4, o.y, o.z - 0.3, P.group.rotation.x]); else if (v.voo.length && !v.pousou && P.tarefa === 'exigir') v.pousou = [o.x - 14.4, o.y, o.z - 0.3]; }; j.current.world.updaters.push(window.olhaOVoo);
      clearInterval(window.banhoT); window.banhoT = setInterval(() => { v.espuma = Math.max(v.espuma, B.espuma); v.agua = Math.max(v.agua, B.chuveiro); if (P.conversando && P.tarefa === 'dormir') v.dormiu = true; if (P.coceguinha < 0.9 || !B.esponja.parent) return; const r = P.pernas[1].rotation.x; v.perna = [Math.min(v.perna[0], r), Math.max(v.perna[1], r)]; B.esponja.getWorldPosition(V); v.longe.push([V.x - P.group.position.x + 0.08, V.y - P.group.position.y, V.z - P.group.position.z]); }, 50);
      window.robo.quer = ['Lavar a barriga', `O ${quem}`]; window.robo.falas = []; j.debugPlace(it.x, it.z + 0.4, Math.PI); window.fim = false; void it.trigger(j).then(() => { window.fim = true; });
    }, [quem]);
    const viu = await p.waitForFunction(() => window.banho.espuma > 0.6, null, { timeout: 50000, polling: 100 }).then(() => true, () => false); if (viu) await foto(`pibble-${lado}`); const foi = await p.waitForFunction(() => window.fim, null, { timeout: 60000, polling: 150 }).then(() => true, () => false);
    const r = await p.evaluate(() => { clearInterval(window.banhoT); const j = window.jogo, a = j.playerPosition(), v = window.banho, m = v.longe.slice(4), meio = [0, 1, 2].map((k) => m.reduce((s, q) => s + q[k], 0) / Math.max(1, m.length)); return { n: m.length, meio, pior: Math.max(...m.map((q) => Math.hypot(q[0], q[2]))), perna: v.perna[1] - v.perna[0], espuma: v.espuma, agua: v.agua, dormiu: v.dormiu, comeco: v.comeco, voo: v.voo, pousou: v.pousou, bom: !j.player.locked && !j.emCameraDeCena() && window.livre(a.x, a.z, 0.3), memoria: j.temMemoria('viagem-pibble') }; });
    ok(foi && r.bom && r.memoria && r.dormiu, `${quem} lavou a barriga do Pibble: ele dormiu, a memória veio e os dois ficaram soltos`);
    ok(r.n > 3 && r.pior < 0.24 && Math.abs(r.meio[1] - 0.32) < 0.12, `${quem}: a esponja na barriga (no meio dela em ${r.meio.map((q) => q.toFixed(2)).join(', ')}; o mais longe, ${(r.pior * 100).toFixed(0)} cm)`);
    ok(r.perna > 0.4 && r.espuma > 0.5 && r.agua === 1, `${quem}: a perninha disparou (${r.perna.toFixed(2)} rad), a espuma cresceu e o chuveirinho abriu`);
    // o MERGULHO: ele começa no chão, sobe por cima da borda da banheira (0,99), dá a cambalhota e cai no lugar dele
    const alto = Math.max(0, ...r.voo.map((q) => q[1])), gira = Math.min(0, ...r.voo.map((q) => q[3])), P0 = r.comeco, c = r.pousou;
    ok(P0[1] === 0 && r.voo.length > 2 && alto > 1.4 && gira < -2.5 && c && Math.hypot(c[0] - 0.19, c[1] - 0.84, c[2] + 0.08) < 0.03, `${quem}: ele saiu do chão (${P0[1].toFixed(2)}), voou até ${alto.toFixed(2)} m virando ${gira.toFixed(1)} rad e caiu na banheira (${c?.map((q) => q.toFixed(2)).join(', ')})`);
    // e, sozinho, pula fora, se sacode e volta para o posto, no chão
    await p.evaluate(() => { const P = window.jogo.current.world.root.userData.pibble; window.sacudiu = false; window.banhoT = setInterval(() => { if (P.tarefa === 'sacudir') window.sacudiu = true; }, 50); window.jogo.debugPlace(8, 6, 0); });
    const saiu = await p.waitForFunction(() => { const j = window.jogo, P = j.current.world.root.userData.pibble; return window.sacudiu && P.tarefa !== 'sacudir' && P.group.position.y === 0 && j.current.world.interactables.find((i) => i.id === 'aeroporto:pibble').enabled; }, null, { timeout: 40000, polling: 100 }).then(() => true, () => false);
    ok(saiu, `${quem}: com a dupla longe ele pulou fora da banheira, se sacudiu e voltou para o chão`);
  }
}
if (faz('coplanar')) for (const cena of CENAS) {
  await abrir(`${em(cena)}&semFundir`);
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
ok(erros.length === 0, `sem erro de console${erros.length ? `: ${[...new Set(erros)].slice(0, 4).join(' | ')}` : ''}`);
await browser.close(); console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
