/**
 * O LINK DE SEMPRE COM TUDO LIGADO (o Natal, a viagem dos bebitos e o mapa do carro; ligados em 2026-12-25), e a passagem de um para o outro:
 *
 *   ENDERECOS cada endereço liga só o que deve: o de sempre, os `?sem…` e as páginas de teste (cada uma no save dela)
 *   ZERO      um save novo: abre no quarto com a notificação do Papita, e recarregar continua lá
 *   ANTES     um save avançado, com o Natal pela frente: o Capy na cadeira, o carro no mapa com o aeroporto só em "???", sem mini slot
 *   DEPOIS    o Natal acabado: o Capy arrumando a mala, o convite, o próximo passo virando o dele, o aeroporto no mapa, e a viagem
 *             de carro até lá; o mini slot dos chaveiros só depois da recepção dos chalés; e tudo no save do jogo
 *   AVESSO    a Villa Koisa no link de sempre (2027-01-02): a roda de cogumelos só brinca com a coleção pela metade, atravessa com os 127 e um
 *             cogumelo na cintura, cada cena de lá abre de novo ao recarregar, sai-se pela recepção, e o `?semAvesso` não tem nada disto
 *   CENAS     toda cena registrada abre no link de sempre, no começo do Natal e com ele acabado, sem erro no console
 *
 * Uso: node scripts/tudoLigado.mjs /tmp/tl   (SO=enderecos|zero|antes|depois|avesso|avesso-atravessar|avesso-recarregar|cenas|cenas-fim; CEL=1; SEMENTE=save.json no lugar do save avançado montado aqui)
 */
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';

const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', OUT = process.argv[2] ?? '/tmp/tl', CEL = process.env.CEL === '1';
if (!['127.0.0.1', 'localhost'].includes(new URL(BASE).hostname)) throw Error('Só no preview local: o save do site é de verdade.');
const SO = process.env.SO?.split(','), faz = (s) => !SO || SO.includes(s), falhas = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); };
await mkdir(OUT, { recursive: true });
const SAVE = 'aristory.save.v1', FIM = 'natal:2026:fim';
const navegador = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const erros = [];
/** uma aba com o storage vazio (cada parte é um aparelho novo) */
const aparelho = async () => {
  const p = await (await navegador.newContext(CEL ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } })).newPage();
  p.setDefaultTimeout(60000); await p.route(/fonts\.g/, (r) => r.abort());
  p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
  // o relógio da página inteiro mais depressa (o do jogo e o de parede juntos), e o desenho que se desliga: as conversas são longas
  await p.addInitScript((v) => { const agora = performance.now.bind(performance), quadro = requestAnimationFrame.bind(window), depois = setTimeout.bind(window), sempre = setInterval.bind(window); performance.now = () => agora() * v; window.setTimeout = (f, ms, ...a) => depois(f, (ms || 0) / v, ...a); window.setInterval = (f, ms, ...a) => sempre(f, (ms || 0) / v, ...a); window.requestAnimationFrame = (f) => quadro(() => f(performance.now())); }, 3);
  return p;
};
const desenho = (p, sim) => p.evaluate((sim) => { const r = window.jogo.renderer; r.deVerdade ??= r.render.bind(r); r.render = sim ? r.deVerdade : (a, c) => { a.updateMatrixWorld(); c.updateMatrixWorld(); }; }, sim);
const abrir = async (p, q = '/') => { await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning); };
const cena = (p) => p.evaluate(() => window.jogo.current.def.id);
const foto = (p, n) => p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` });
/** marca as flags e recarrega */
const marcar = async (p, flags, q = '/') => { await p.evaluate((l) => l.forEach((f) => window.jogo.setFlag(f)), flags); await p.waitForTimeout(500); await abrir(p, q); };
const AVANCADO = ['bebito:surpresa', 'bebito:renan-saiu', 'bebito:ganhou', 'escola-aberta', 'capy-conhecido'];
const comSave = async () => { /* (o carro começa na garagem) */ const p = await aparelho(); await abrir(p, '/?semNatal'); if (process.env.SEMENTE) { const t = await readFile(process.env.SEMENTE, 'utf8'); await p.evaluate(([k, t]) => { window.jogo.save.congelar?.(); localStorage.setItem(k, t); }, [SAVE, t]); await p.evaluate(([k, t]) => { window.addEventListener('pagehide', () => localStorage.setItem(k, t)); }, [SAVE, t]); await abrir(p, '/?semNatal'); } await p.evaluate(() => { for (const l of ['no-parque', 'no-clube', 'na-escola', 'no-aeroporto']) window.jogo.setFlag(`bebito:carro-${l}`, false); }); await marcar(p, AVANCADO, '/?semNatal'); return p; };
const ir = async (p, c) => { await p.evaluate((c) => { void window.jogo.goTo(c); }, c); await p.waitForFunction((c) => window.jogo.current?.def.id === c && !window.jogo.transitioning, c); await p.waitForTimeout(300); };
/** toca na interação e passa as falas, escolhendo o que estiver em `quer`, até `ate` aparecer (ou até ela acabar) */
const tocar = async (p, id, { quer = [], ate = '.nada' } = {}) => {
  await desenho(p, false);
  await p.evaluate((id) => { const j = window.jogo, i = j.current.world.interactables.find((i) => i.id === id); if (!i) throw Error(`sem ${id}: ${j.current.world.interactables.map((i) => i.id)}`); window.fim = false; j.debugPlace(i.x, i.z); void Promise.resolve(i.trigger(j)).then(() => { window.fim = true; }); }, id);
  const ditas = [];
  for (const t = Date.now() + 150000; Date.now() < t;) {
    const r = await p.evaluate(([ate, quer]) => {
      if (window.fim || document.querySelector(ate)) return 'fim';
      if (window.jogo.ui.memoriasOpen) { window.jogo.ui.fecharMemorias(); return null; }
      const d = document.querySelector('.dialogue.show'); if (!d) return null; if (window.jogo.ui.typing != null) { d.click(); return null; }
      const bs = [...d.querySelectorAll('.escolhas button')].filter((b) => b.offsetParent); if (bs.length) { const b = bs.find((b) => quer.some((q) => b.textContent.includes(q))) ?? bs.at(-1); b.click(); return `> ${b.textContent}`; }
      const t = d.innerText.replace(/\s+/g, ' ').trim(); d.click(); return t;
    }, [ate, quer]).catch(() => null);
    if (r === 'fim') { await desenho(p, true); await p.waitForTimeout(150); return ditas; } if (r) ditas.push(r); await p.waitForTimeout(60);
  }
  throw Error(`${id} não acabou: ${ditas.at(-1)}`);
};
const lembrete = (p) => p.evaluate(() => { const l = window.jogo.ui.lembrete?.(); return l ? `${l.titulo}: ${l.texto}` : null; });
const noClube = (p) => p.evaluate(() => { const w = window.jogo.current.world, ids = w.interactables.filter((i) => i.enabled !== false).map((i) => i.id), pecas = []; w.root.traverse((o) => { if (o.userData?.peca && o.visible) pecas.push(o.userData.peca); }); return { arrumando: ids.includes('clube:capy-de-ferias'), pato: pecas.includes('pato-substituto'), mala: pecas.includes('mala-do-capy'), salvaVidas: ids.includes('clube:salva-vidas') }; });
const miniSlot = async (p) => { await p.keyboard.press('KeyI'); await p.waitForTimeout(350); const r = await p.evaluate(() => { const m = document.querySelector('.mochila'); if (!m.classList.contains('show')) window.jogo.ui.toggleMochila?.(); window.jogo.pintarMochila(); return !m.querySelector('.linha-do-chaveiro').hidden; }); await foto(p, `mochila-${r ? 'com' : 'sem'}-mini-slot`); await p.keyboard.press('KeyI'); await p.waitForTimeout(200); return r; };
const mapa = async (p) => { await ir(p, 'frente-da-casa'); await tocar(p, 'frente:sair-de-carro', { ate: '.mapa-do-bebito.pronto', quer: ['Escolher destino', 'Agora não'] }); return p.evaluate(() => { const q = (s) => [...document.querySelectorAll(`.mapa-do-bebito ${s}`)].map((b) => b.dataset.lugar); return { pode: q('.mb-lugar:not(:disabled)'), vultos: q('.mb-lugar.vulto') }; }); };

if (faz('enderecos')) {
  const T = [['/', 1, 1, 1, SAVE], ['/?semNatal', 0, 1, 1, SAVE], ['/?semViagem', 1, 0, 1, SAVE], ['/?semAvesso', 1, 1, 1, SAVE], ['/?semNatal&semViagem&semMapa', 0, 0, 0, SAVE], ['/?natal', 1, 0, 1, `${SAVE}.natal-2026`], ['/?halloween', 0, 0, 1, `${SAVE}.halloween`], ['/?bebito', 0, 0, 1, `${SAVE}.bebito`], ['/?portaria', 0, 0, 1, `${SAVE}.portaria`], ['/?aeroporto', 0, 1, 1, `${SAVE}.aeroporto`], ['/?contaFalsa', 0, 0, 1, `${SAVE}.conta`]];
  for (const [q, natal, viagem, , save] of T) {
    const p = await aparelho(); await abrir(p, q); await p.evaluate(() => window.jogo.setFlag('sentinela')); await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ natal: 'ceia-de-natal' in window.jogo.scenes, viagem: 'aeroporto' in window.jogo.scenes && 'chales' in window.jogo.scenes, avesso: 'villa-do-avesso' in window.jogo.scenes, saves: Object.keys(localStorage).filter((k) => /^aristory\.save\.v1/.test(k) && localStorage.getItem(k).includes('sentinela')) }));
    ok(r.natal === !!natal && r.viagem === !!viagem && r.avesso === (save === SAVE && !!viagem && !q.includes('semAvesso')) && r.saves.join() === save, `${q}: Natal ${r.natal ? 'sim' : 'não'}, viagem ${r.viagem ? 'sim' : 'não'}, Villa Koisa ${r.avesso ? 'sim' : 'não'}, no save ${r.saves}`); await p.context().close();
  }
}

if (faz('zero')) {
  const p = await aparelho(); await abrir(p); await p.waitForTimeout(1500); await foto(p, 'zero');
  ok(await cena(p) === 'quarto' && await p.evaluate(() => window.jogo.current.world.interactables.some((i) => i.id === 'natal:pedido' && i.enabled !== false)), 'um save novo abre no quarto, com a notificação do Papita para ver'); console.log(`    ${await lembrete(p)}`);
  await ir(p, 'casa'); await p.waitForTimeout(400); await abrir(p); ok(await cena(p) === 'quarto', 'recarregar antes do pedido volta para o quarto'); await p.context().close();
}

if (faz('antes')) {
  const p = await comSave(); await abrir(p); ok(await cena(p) === 'quarto', 'um save avançado também começa o Natal no quarto'); console.log(`    ${await lembrete(p)}`);
  ok(!(await miniSlot(p)), 'a mochila ainda não fala de chaveiros'); await ir(p, 'clube'); const c = await noClube(p); await foto(p, 'antes-clube'); ok(!c.arrumando && !c.pato && !c.mala, 'com o Natal pela frente, o Capy está no posto dele, sem mala');
  const m = await mapa(p); await foto(p, 'antes-mapa'); ok(m.vultos.join() === 'aeroporto' && !m.pode.includes('aeroporto') && m.pode.length === 3, `o carro no mapa: dá para ir a ${m.pode.join(', ')}, e o aeroporto é só um vulto`); await p.context().close();
}

if (faz('depois')) {
  const p = await comSave(); await abrir(p); await marcar(p, ['natal:2026:pedido-do-papita', 'natal:2026:casa-montada', 'natal:2026:ouviu-a-campainha', 'natal:2026:recebeu-do-tata', FIM]); ok(await lembrete(p) === null, 'o Natal acabado não deixa próximo passo');
  await ir(p, 'clube'); const c = await noClube(p); ok(c.arrumando && c.mala && !c.pato, 'e o Capy está arrumando a mala, no clube');
  const f = await tocar(p, 'clube:capy-de-ferias', { quer: ['Vamos!'] }); ok(await p.evaluate(() => window.jogo.flag('viagem:capy-convidou')), `o convite (${f.length} falas)`); const l = await lembrete(p); ok(/férias do Capy/.test(l ?? ''), `o próximo passo é o dele: ${l}`); await p.waitForTimeout(700); await foto(p, 'depois-do-convite');
  const carro = (onde) => p.evaluate((onde) => { for (const l of ['no-parque', 'no-clube', 'na-escola', 'no-aeroporto']) window.jogo.setFlag(`bebito:carro-${l}`, l === onde); }, onde);
  await carro('no-parque'); ok(/Bebito ficou no Villa Lobos/.test(await lembrete(p)), `com o carro no parque, o próximo passo é buscar ele: ${await lembrete(p)}`); await carro(null); ok(/garagem de casa/.test(await lembrete(p)), 'e com ele em casa, é sair da garagem'); await p.waitForTimeout(500);
  await abrir(p); ok(await p.evaluate(() => window.jogo.flag('viagem:capy-convidou')) && await p.evaluate((k) => localStorage.getItem(k).includes('viagem:capy-convidou'), SAVE), 'recarregar o link de sempre continua a questzinha, no save do jogo');
  const m = await mapa(p); await foto(p, 'depois-mapa'); ok(m.pode.includes('aeroporto') && m.vultos.join() === 'aeroporto', 'o aeroporto entrou no mapa, ainda em "???"');
  await p.click('.mb-lugar[data-lugar=aeroporto]'); await p.waitForTimeout(400); await p.click('.mapa-do-bebito .mb-placa');
  for (const t = Date.now() + 60000; Date.now() < t && await cena(p) !== 'viagem-de-carro';) { await p.evaluate(() => document.querySelector('.dialogue.show')?.click()); await p.waitForTimeout(120); }
  await p.waitForFunction(() => window.aristoryBebitoMobile?.viagem?.rota); ok(await p.evaluate(() => window.aristoryBebitoMobile.viagem.rota.sentido) === 'casa-aeroporto', 'e o Bebito pega a estrada do aeroporto'); await p.waitForTimeout(1500); await foto(p, 'estrada');
  await p.evaluate(() => { const v = window.aristoryBebitoMobile.viagem; v.piloto = 'bom'; v.vezes = 2; }); await desenho(p, false); for (const t = Date.now() + 240000; Date.now() < t && await cena(p).catch(() => '') !== 'estacionamento-do-aeroporto';) { await p.evaluate(() => document.querySelector('.dialogue.show')?.click()).catch(() => {}); await p.waitForTimeout(150); }
  await p.waitForTimeout(400); ok(await cena(p) === 'estacionamento-do-aeroporto', 'e chega ao estacionamento do aeroporto'); await desenho(p, true); await p.waitForTimeout(2500); await foto(p, 'chegada');
  ok(!(await miniSlot(p)), 'até aqui, nada de chaveiros na mochila'); await p.evaluate(() => window.jogo.setFlag('chales:recebidos')); ok(await miniSlot(p), 'depois da recepção dos chalés, o mini slot aparece'); await p.context().close();
}

/** um aparelho com o Natal acabado, recebido nos chalés, e `com(chaveiros, na cintura)` */
const colecionador = async () => {
  const p = await comSave(); await abrir(p, '/?aeroporto&chales&avesso&chaveiros&semChegada'); await p.waitForTimeout(500); const cheio = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).chaveiros.tem, `${SAVE}.aeroporto`), ids = Object.keys(cheio); await p.evaluate((k) => localStorage.removeItem(k), `${SAVE}.aeroporto`);
  await abrir(p); await marcar(p, ['natal:2026:pedido-do-papita', 'natal:2026:casa-montada', 'natal:2026:ouviu-a-campainha', 'natal:2026:recebeu-do-tata', FIM, 'viagem:capy-convidou', 'chales:recebidos', 'chales:dono']);
  const com = async (l, usa) => { await p.evaluate(([k, l, usa]) => { const s = JSON.parse(localStorage.getItem(k)); s.chaveiros = { tem: Object.fromEntries(l.map((i) => [i, 1])), usa: usa ? { ari: usa } : {} }; window.jogo.save.congelar?.(); localStorage.setItem(k, JSON.stringify(s)); }, [SAVE, l, usa]); await abrir(p); await ir(p, 'chales'); };
  return { p, ids, com };
};
if (faz('avesso')) {
  const { p, ids, com } = await colecionador();
  await com(ids.filter((i, n) => i === 'cogumelo' || n % 2), 'cogumelo'); let f = await tocar(p, 'chales:cogumelos'); ok(await cena(p) === 'chales' && f.length > 2, `com a coleção pela metade, a roda só brinca (${f.length} falas)`); await foto(p, 'avesso-metade');
  await com(ids, null); await desenho(p, false); f = await tocar(p, 'chales:cogumelos'); ok(await cena(p) === 'chales', `com os ${ids.length} e sem o cogumelo na cintura, ninguém atravessa (${f.at(-1)})`);
  await p.context().close();
}
if (faz('avesso-atravessar')) {
  const { p, ids, com } = await colecionador();
  await com(ids, 'cogumelo'); await desenho(p, false); await p.evaluate(() => { const j = window.jogo, i = j.current.world.interactables.find((i) => i.id === 'chales:cogumelos'); j.debugPlace(i.x, i.z); void i.trigger(j); });
  for (const t = Date.now() + 100000; Date.now() < t && (await cena(p).catch(() => '')) !== 'villa-do-avesso';) { await p.evaluate(() => document.querySelector('.dialogue.show')?.click()).catch(() => {}); await p.waitForTimeout(120); } ok(await cena(p) === 'villa-do-avesso', 'com os dois, atravessa para o lado de lá');
  const livre = async () => { for (const t = Date.now() + 90000; Date.now() < t;) { const r = await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); if (d) { if (window.jogo.ui.typing == null && d.querySelector('.escolhas button')) [...d.querySelectorAll('.escolhas button')].at(-1).click(); else d.click(); return false; } return !window.jogo.player.locked && !window.jogo.transitioning; }).catch(() => false); if (r) { await p.waitForTimeout(700); if (await p.evaluate(() => !window.jogo.player.locked && !document.querySelector('.dialogue.show'))) return true; } await p.waitForTimeout(120); } return false; };
  await desenho(p, false); ok(await livre() && await p.evaluate(() => window.jogo.flag('avesso:a-roda-fugiu')), 'a roda foge, e a dupla fica solta'); await p.waitForTimeout(300); ok(/roda saiu andando/.test(await lembrete(p) ?? ''), `lá, o cartãozinho é o de lá, mesmo com as férias do Capy pela frente: ${await lembrete(p)}`); await desenho(p, true); await p.waitForTimeout(800); await foto(p, 'avesso-la');
  await p.context().close();
}
if (faz('avesso-recarregar')) {
  const { p, ids, com } = await colecionador(); await com(ids, 'cogumelo'); await p.evaluate(() => window.jogo.setFlag('avesso:a-roda-fugiu')); await p.waitForTimeout(300);
  for (const c of ['villa-do-avesso', 'escritorio-do-avesso', 'ultimo-chale', 'ofuro-vazio', 'cachoeira-no-escuro']) { await ir(p, c); await p.waitForTimeout(500); await abrir(p); await p.waitForTimeout(900); ok(await cena(p) === c && await p.evaluate(() => window.jogo.flag('avesso:a-roda-fugiu')), `recarregar em ${c} abre lá mesmo, com a história guardada`); }
  await ir(p, 'villa-do-avesso'); await p.evaluate(() => window.jogo.setFlag('avesso:graveto')); await p.waitForTimeout(400); await desenho(p, false); await p.evaluate(() => { const j = window.jogo, i = j.current.world.interactables.find((i) => i.id === 'avesso:recepcao'); j.debugPlace(i.x, i.z); void i.trigger(j); });
  for (const t = Date.now() + 60000; Date.now() < t && (await cena(p).catch(() => '')) !== 'chales';) { await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); if (!d || window.jogo.ui.typing != null) return d?.click(); const b = [...d.querySelectorAll('.escolhas button')].find((b) => /piscando/.test(b.textContent)); (b ?? d).click(); }).catch(() => {}); await p.waitForTimeout(120); } ok(await cena(p) === 'chales', 'e volta-se para casa piscando');
  await ir(p, 'villa-do-avesso'); await p.waitForTimeout(400); await abrir(p, '/?semAvesso'); ok(!(await p.evaluate(() => 'villa-do-avesso' in window.jogo.scenes)) && await cena(p) !== 'villa-do-avesso', `o ?semAvesso não tem nada disto, mesmo com o save lá dentro (abre em ${await cena(p)})`); await p.context().close();
}

if (faz('cenas') || faz('cenas-fim')) {
  for (const fim of [false, true]) { if (!faz(fim ? 'cenas-fim' : 'cenas')) continue;
    const p = await comSave(); await abrir(p); await marcar(p, ['natal:2026:pedido-do-papita', 'natal:2026:casa-montada', 'natal:2026:ouviu-a-campainha', 'natal:2026:recebeu-do-tata', ...(fim ? [FIM] : ['natal:2026:vestiram-os-presentes', 'natal:2026:luzes-acesas', 'natal:2026:abriu-a-cortina', 'natal:2026:convite-da-gina'])]);
    // (as estradas, a viagem rápida e o minigame da portaria pedem um começo próprio; os testes deles os abrem)
    const todas = (await p.evaluate(() => Object.keys(window.jogo.scenes))).filter((c) => !['viagem-de-carro', 'estradinha-do-taxi', 'viagem-rapida', 'portaria'].includes(c)), antes = erros.length, ruins = [];
    await p.evaluate(() => { window.jogo.renderer.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; });
    for (const c of todas) { try { await ir(p, c); } catch { ruins.push(c); } }
    ok(!ruins.length && erros.length === antes, `${fim ? 'com o Natal acabado' : 'no meio do Natal'}: ${todas.length} cenas abertas pelo link de sempre${ruins.length ? `, travou em ${ruins}` : ''}`); await p.context().close();
  }
}

await navegador.close(); ok(!erros.length, `nenhum erro no console${erros.length ? `: ${[...new Set(erros)].slice(0, 5).join(' | ')}` : ''}`);
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
