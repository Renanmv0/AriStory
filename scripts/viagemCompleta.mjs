/*
 * A VIAGEM INTEIRA JOGADA POR UM ROBÔ, no link de sempre e no save do jogo, SEM RECARREGAR: do convite do Capy no clube até ele de
 * molho no Villa Koi, e de volta para casa. O irmão do `natalCompleto.mjs`: o que os testes por pedaço não veem é a emenda entre um
 * pedaço e outro. Entre as cenas ele só anda pelas PORTAS (a passagem é parte do teste); só o clube e a frente de casa, no começo e no
 * fim, são abertos direto (a volta de ônibus tem teste próprio).
 *
 * A cada passo: confere que está na cena esperada, põe a dupla no ponto, confere que o prompt da tela é o dele, aperta E, fecha as
 * falas, escolhe, e espera o que o passo promete (uma flag, uma flag apagada, ou a cena seguinte). O desenho fica desligado e o
 * relógio acelerado: a volta toda leva ~6 min.
 *
 * Uso: node scripts/viagemCompleta.mjs /tmp/vc   (SEMENTE=save.json começa em cima de um save — o que o natalCompleto deixou, por
 *      exemplo; DE=nome recomeça desse passo, do save que o passo anterior deixou na pasta; ATE=nome para num passo; VEZES=3 a pressa)
 */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? '/tmp/vc', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', VEZES = Number(process.env.VEZES ?? 3), SAVE = 'aristory.save.v1';
if (!['localhost', '127.0.0.1'].includes(new URL(BASE).hostname)) throw Error('Só no preview local.');
mkdirSync(OUT, { recursive: true });
/** [o passo, a cena onde ele se faz, os ids do ponto, o que prova que ele aconteceu, as respostas] — `!flag` é apagada, `>cena` é ter chegado nela */
const PASSOS = [
  ['convite', '*clube', ['clube:capy-de-ferias'], 'viagem:capy-convidou', ['Vamos!']],
  // (com o Bebito parado no parque, buscar ele primeiro: a estrada do aeroporto só sai de casa)
  ['buscar-o-bebito', '*villa-lobos', ['~carro'], '!bebito:carro-no-parque', ['Escolher destino'], 'casa'],
  ['estrada', '*frente-da-casa', ['frente:sair-de-carro'], '>estacionamento-do-aeroporto', ['Escolher destino'], 'aeroporto'],
  ['saguao', 'estacionamento-do-aeroporto', ['door:aeroporto:porta'], '>aeroporto'],
  ['check-in', 'aeroporto', ['aeroporto:totem'], 'viagem:checkin'],
  ['malas', 'aeroporto', ['aeroporto:despacho'], 'viagem:malas-despachadas'],
  ['sala-dos-destinos', 'aeroporto', ['door:sala-dos-destinos:do-saguao'], '>sala-dos-destinos'],
  ['destino-visto', 'sala-dos-destinos', ['destinos:ilha'], 'viagem:destino-visto'],
  ['de-volta-ao-saguao', 'sala-dos-destinos', ['door:aeroporto'], '>aeroporto'],
  ['embarque', 'aeroporto', ['aeroporto:embarque'], '>sala-de-embarque'],
  ['seguranca', 'sala-de-embarque', ['sala:seguranca'], 'viagem:seguranca'],
  ['portao', 'sala-de-embarque', ['sala:embarcar'], '>corredor-do-aviao', ['Embarcar']],
  ['aviao', 'corredor-do-aviao', ['corredor:porta', 'corredor:entrar', '#Entrar no avião'], '>dentro-do-aviao'],
  ['pilotos', 'dentro-do-aviao', ['aviao:pilotos'], 'viagem:conheceu-os-pilotos'],
  ['promessa', 'dentro-do-aviao', ['aviao:pilotos'], 'viagem:soube-da-promessa'],
  ['decolar', 'dentro-do-aviao', ['aviao:sentar'], 'viagem:voando', ['Pronto pra decolar']],
  ['pousar', 'dentro-do-aviao', ['aviao:pilotos'], '>aeroportinho', ['pousar']],
  ['as-malas-na-esteira', 'aeroportinho', ['aeroportinho:esteira'], '!viagem:malas-despachadas'],
  ['salinha', 'aeroportinho', ['door:aeroportinho-por-dentro:da-pista'], '>aeroportinho-por-dentro'],
  ['carimbo', 'aeroportinho-por-dentro', ['aeroportinho:alfandega'], 'viagem:carimbados'],
  ['rua', 'aeroportinho-por-dentro', ['door:aeroportinho:rua', 'door:aeroportinho:da-rua', 'door:aeroportinho:taxi'], '>aeroportinho'],
  ['taxi', 'aeroportinho', ['aeroportinho:taxi'], '>chales', ['Pra ']],
  ['recepcao', 'chales', [], 'chales:recebidos', [], [-26, 21.6]],
  ['casa-grande', 'chales', ['door:casa-grande'], '>casa-grande'],
  ['o-dono', 'casa-grande', ['casa-grande:dono'], 'chales:chave-do-coracao'],
  ['de-volta-ao-rio', 'casa-grande', ['door:chales'], '>chales'],
  ['capy-de-molho', 'chales', ['chales:capy'], 'viagem:capy-de-molho'],
  ['taxi-de-volta', 'chales', ['chales:taxi'], '>aeroportinho', ['Voltar']],
  ['salinha-de-volta', 'aeroportinho', ['door:aeroportinho-por-dentro:da-rua'], '>aeroportinho-por-dentro'],
  ['pista', 'aeroportinho-por-dentro', ['door:aeroportinho:pista', 'door:aeroportinho:da-pista'], '>aeroportinho'],
  ['subir', 'aeroportinho', ['aeroportinho:subir'], '>dentro-do-aviao', ['Voltar', 'Subir']],
  ['pousar-em-casa', 'dentro-do-aviao', ['aviao:pilotos'], '!viagem:voando', ['pousar']],
  ['corredor', 'dentro-do-aviao', ['door:corredor-do-aviao:aviao'], '>corredor-do-aviao'],
  ['sala', 'corredor-do-aviao', ['door:sala-de-embarque:do-corredor'], '>sala-de-embarque'],
  ['saguao-de-volta', 'sala-de-embarque', ['door:aeroporto:embarque'], '>aeroporto'],
  ['rua-do-aeroporto', 'aeroporto', ['aeroporto:rua'], '>estacionamento-do-aeroporto', ['Sair', 'Vamos', 'estacionamento']],
  ['para-casa', 'estacionamento-do-aeroporto', ['~carro'], '>frente-da-casa', ['Escolher destino', 'Viajar'], 'casa'],
  ['o-capy-na-cadeira', '*clube', [], '=o Capy no posto, com o pato'],
];
const COMECO = Math.max(0, PASSOS.findIndex(([n]) => n === process.env.DE)), SEMENTE = COMECO ? `${OUT}/save-${PASSOS[COMECO - 1][0]}.json` : process.env.SEMENTE;
const falhas = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const p = await browser.newPage({ viewport: { width: 1000, height: 700 } }); p.setDefaultTimeout(90000); const erros = [];
p.on('pageerror', (e) => { erros.push(e.message); console.log('   ERRO', e.message); }); await p.route(/fonts\.g/, (r) => r.abort());
await p.addInitScript(([save, texto, v]) => {
  if (texto && !localStorage.getItem(save)) localStorage.setItem(save, texto);
  const agora = performance.now.bind(performance), quadro = requestAnimationFrame.bind(window), depois = setTimeout.bind(window), sempre = setInterval.bind(window);
  performance.now = () => agora() * v; window.setTimeout = (f, ms, ...a) => depois(f, (ms || 0) / v, ...a); window.setInterval = (f, ms, ...a) => sempre(f, (ms || 0) / v, ...a); window.requestAnimationFrame = (f) => quadro(() => f(performance.now()));
}, [SAVE, SEMENTE ? readFileSync(SEMENTE, 'utf8') : '', VEZES]);
const semDesenho = () => p.evaluate(() => { window.jogo.renderer.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; });
const abrir = async () => { await p.goto(new URL('/', BASE).href); await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning); await semDesenho(); };

/** um gesto de quem joga; devolve o que fez */
const gesto = (x) => p.evaluate(async ([cena, ids, quer, extra]) => {
  const j = window.jogo; if (!j?.current || j.transitioning) return 'troca';
  const mapa = document.querySelector('.mapa-do-bebito');
  if (mapa) { if (!mapa.classList.contains('pronto')) return 'mapa'; const l = mapa.querySelector(`.mb-lugar[data-lugar=${extra}]`); if (!l || l.disabled) return `o mapa não leva a ${extra}`; if (!l.classList.contains('escolhido')) { l.click(); return 'mapa'; } mapa.querySelector('.mb-placa').click(); return 'mapa'; }
  const fala = document.querySelector('.dialogue.show');
  if (fala) {
    if (j.ui.typing != null) { fala.click(); return 'fala'; }
    const bs = [...fala.querySelectorAll('.escolhas button')].filter((b) => b.offsetParent); if (!bs.length) { fala.click(); return 'fala'; }
    const sim = bs.find((b) => quer.some((q) => b.textContent.includes(q))) ?? bs.find((b) => !/depois|agora não|ainda não|daqui a pouco|deixar|^voltar|pensar|ficar/i.test(b.textContent)) ?? bs[0]; const t = sim.textContent; sim.click(); return `escolha: ${t}`;
  }
  if (j.ui.memoriasOpen) { j.ui.fecharMemorias(); return 'fechou a carta'; }
  if (j.current.def.id === 'viagem-de-carro') { const v = window.aristoryBebitoMobile?.viagem; if (v?.rota) { v.piloto = 'bom'; v.vezes = 2; } return 'estrada'; }
  if (j.camOmbro || !j.andandoLivre('jogador')) return 'cena';
  if (cena === null) return 'livre';
  const direto = cena[0] === '*', alvo = direto ? cena.slice(1) : cena;
  if (j.current.def.id !== alvo) { if (direto) { j.goTo(alvo); return 'vai'; } return `fora: em ${j.current.def.id}`; }
  if (Array.isArray(extra)) { j.debugPlace(extra[0], extra[1], 1.57); await new Promise((r) => setTimeout(r, 400)); return 'anda'; }
  if (!ids.length) return 'espera';
  const todos = j.current.world.interactables, ponto = todos.find((i) => i.enabled !== false && ids.some((x) => x === '~carro' ? /(viajar|sair-de-carro|entrar-no|bebito|carro)/.test(i.id) && !/ceo/.test(i.id) : x[0] === '#' ? i.label === x.slice(1) : i.id === x || (x.startsWith('door:') && i.id?.startsWith(`${x}:`))));
  if (!ponto) return `sem ponto (${todos.filter((i) => i.enabled !== false).map((i) => i.id).join(' ').slice(0, 500)})`;
  for (const [dx, dz] of [[0, 0], [0.5, 0.3], [-0.5, 0.3], [0, 0.6], [0.6, 0], [-0.6, 0], [0, -0.5]]) { j.debugPlace(ponto.x + dx, ponto.z + dz); await new Promise((r) => setTimeout(r, 500)); if (j.hot === ponto) return `E: ${ponto.label}`; if (j.camOmbro || document.querySelector('.dialogue.show')) return 'cena'; }
  return `outro prompt: "${j.hot?.label}" no lugar de "${ponto.label}"`;
}, x).catch(() => 'troca');
const provado = (q) => p.evaluate((q) => { const j = window.jogo; if (!j?.current) return false; if (q[0] === '>') return j.current.def.id === q.slice(1) && !j.transitioning; if (q[0] === '!') return !j.flag(q.slice(1)); return j.flag(q); }, q).catch(() => false);

await abrir(); const t0 = Date.now();
if (COMECO && PASSOS[COMECO][1][0] !== '*') { await p.evaluate((c) => window.jogo.goTo(c), PASSOS[COMECO][1]); await p.waitForFunction((c) => window.jogo.current?.def.id === c && !window.jogo.transitioning, PASSOS[COMECO][1]); await semDesenho(); }
for (const [passo, cena, ids, prova, quer = [], extra = null] of PASSOS.slice(COMECO)) {
  if (prova[0] === '=') {
    while (await gesto(['*clube', [], [], null]) !== 'espera') await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const w = window.jogo.current.world, vistos = []; w.root.traverse((o) => { if (['capy', 'pato-substituto', 'mala-do-capy'].includes(o.userData?.peca) && o.visible) vistos.push(o.userData.peca); }); return { vistos, fala: w.interactables.some((i) => i.id === 'clube:salva-vidas' && i.enabled !== false), passo: window.jogo.ui.lembrete?.() ?? null }; });
    ok(r.vistos.includes('capy') && r.vistos.includes('pato-substituto') && !r.vistos.includes('mala-do-capy') && r.fala && !r.passo, `${passo}: ${r.vistos.join(', ')}`); break;
  }
  const comeco = Date.now(), estranhos = new Map(); let ultimo = '', deu = false, soltas = 0;
  while (!(deu = await provado(prova)) && Date.now() - comeco < 240000) {
    const r = await gesto([cena, ids, quer, extra]); if (r.startsWith('E: ')) { await p.keyboard.press('KeyE'); }
    if (/^(outro prompt|fora|sem ponto|o mapa não)/.test(r)) { estranhos.set(r, (estranhos.get(r) ?? 0) + 1); if (++soltas > 60) break; } else if (r !== 'espera') soltas = 0;
    if (!['troca', 'cena', 'fala', 'espera', 'estrada', 'mapa'].includes(r)) ultimo = r; if (r === 'troca') await semDesenho().catch(() => {});
    await p.waitForTimeout(r === 'fala' ? 60 : 200);
  }
  ok(deu, `${passo} (${Math.round((Date.now() - comeco) / 1000)} s; ${ultimo.slice(0, 90)})`); for (const [e, n] of estranhos) if (n > 3 || !deu) console.log(`    ${n}× ${e}`);
  if (!deu) { console.log('    parou em', await p.evaluate(() => JSON.stringify({ cena: window.jogo.current?.def.id, fala: document.querySelector('.dialogue.show')?.innerText?.slice(0, 160), preso: window.jogo.player.locked, camera: !!window.jogo.camOmbro }))); break; }
  // a cena acaba e a dupla volta a andar
  let livre = false; for (const fim = Date.now() + 180000; !livre && Date.now() < fim;) { livre = (await gesto([null, [], quer, extra])) === 'livre'; if (!livre) await p.waitForTimeout(200); }
  if (!livre) { ok(false, `a dupla solta depois de ${passo}`); break; } await semDesenho().catch(() => {});
  writeFileSync(`${OUT}/save-${passo}.json`, await p.evaluate((s) => localStorage.getItem(s), SAVE)); if (process.env.ATE === passo) break;
}
ok(!erros.length, `nenhum erro de página (${erros.length}); ${Math.round((Date.now() - t0) / 60000)} min`); await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
