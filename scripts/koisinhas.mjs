/**
 * A ETAPA 4 DA VILLA KOISA (`docs/O-AVESSO.md`, §11): a koisinha e onde ela se ganha e se gasta, com o relógio na mão do teste.
 *
 * - COGUMELAO: a primeira vez fala por fala (a koisinha da casa entrando no save, o cogumelinho que se arrepende), a cócega marco por marco
 *   com foto, a moeda gasta e o chaveiro no save ANTES da animação, tudo devolvido no fim (poses, cabelo, touca, prompt);
 * - GRAUS: o espirro em cada grau (azul, roxa, as pintas que abrem os olhos) e o repetido que devolve; e o PULAR em cada marco;
 * - QUADRO: o quadro torto dos 24 do lado do Cogumelão (chegar andando, a primeira conversa, a conta, os retratos), a aba dos esquisitos na
 *   coleção (sombra, pendurar, a folha inteira na tela, as abas indo e voltando) e a caderneta "O que não fazer" (o carimbo uma vez só).
 *
 * Uso: node scripts/koisinhas.mjs /tmp/ks   (SO=cogumelao|graus|pular|quadro; CEL=1 em pé, CEL=deitado; QUEM=renan; SEM_FOTOS=1)
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/ks', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = !!process.env.CEL, SO = process.env.SO?.split(','), SEM = process.env.SEM_FOTOS === '1';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const falhas = [], erros = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); }, faz = (s) => !SO || SO.includes(s);
const p = await browser.newPage(CEL ? { viewport: process.env.CEL === 'deitado' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } }); p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
const DE_TESTE = 'aristory.save.v1.aeroporto', LA = '/?aeroporto&chales&avesso&chaveiros&semChegada&koisa&fechada';
/** o relógio na mão do teste: a página só desenha na foto */
const preparar = async () => {
  await p.addStyleTag({ content: '*{transition:none!important;animation-duration:0s!important}' });
  await p.evaluate(() => {
    const j = window.jogo; j.renderer.setAnimationLoop(null); if (window.aristoryAeroporto?.carpas) window.aristoryAeroporto.carpas.quieto = true; const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 1 / 30;
    j.renderer.render = (a, c) => { if (agora) desenha(a, c); else { a.updateMatrixWorld(); if (!c.parent) c.updateMatrixWorld(); } }; j.clock.getDelta = () => passo;
    window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); if (f?.() === false) return i; await 0; } return n; };
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 1 / 30; agora = false; };
    window.livre = (x, z, r = 0.42) => { const w = j.current.world; for (const c of w.colliders) { if (c.kind === 'circle') { if (Math.hypot(x - c.x, z - c.z) < r + c.r - 0.01) return false; } else { const co = Math.cos(-c.rot), s = Math.sin(-c.rot), dx = x - c.x, dz = z - c.z, lx = co * dx + s * dz, lz = -s * dx + co * dz; if (Math.abs(lx) < c.hx + r - 0.01 && Math.abs(lz) < c.hz + r - 0.01) return false; } } return true; };
    j.ui.fade = async () => {};
  });
  if (process.env.QUEM === 'renan') await p.evaluate(() => { if (window.jogo.playerId() !== 'renan') window.jogo.swapCharacters(); });
};
const abrir = async (q = `${LA}&koisinhas=20`, limpo = true, cena = 'villa-do-avesso') => {
  if (limpo) { await p.goto(new URL('/?aeroporto', BASE).href, { waitUntil: 'domcontentloaded' }); await p.evaluate((k) => localStorage.removeItem(k), DE_TESTE); }
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena); await preparar(); await p.evaluate(() => window.andar(12));
};
const foto = async (n) => { if (SEM) return; await p.evaluate(() => { document.querySelectorAll('.cartao,.toast').forEach((e) => e.remove()); window.retratar(); }); await p.screenshot({ path: `${OUT}/${n}${CEL ? '-cel' : ''}.png` }); };
const andar = (s) => p.evaluate((n) => window.andar(n), Math.max(1, Math.round(s * 30)));
/** anda até ter fala, cartão ou o fim (a dupla solta) */
const ateParar = (max = 60) => p.evaluate(async (n) => { const j = window.jogo, q = () => (j.emDialogo() ? 'fala' : document.querySelector('.cartao-da-sorte') ? 'cartao' : document.querySelector('.fim-da-partida') ? 'fim' : !j.player.locked ? 'solta' : null); let r = null; await window.andar(n, () => ((r = q()) ? false : undefined)); return r; }, max * 30);
const ateOMarco = (m, max = 30) => p.evaluate(async ([m, n]) => { const d = window.aristoryAeroporto.cogumelao; return (await window.andar(n, () => (d.marcos.includes(m) ? false : undefined))) < n; }, [m, max * 30]);
const texto = async () => { for (let i = 0; i < 60; i++) { const t = await p.evaluate(() => (window.jogo.ui.typing == null ? `${window.jogo.ui.dialogueWho.textContent}: ${window.jogo.ui.dialogueText.textContent}` : null)); if (t !== null) return t; await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(1)); await p.waitForTimeout(25); } return '?'; };
const escolhas = () => p.evaluate(() => [...document.querySelectorAll('.escolhas button')].map((b) => b.textContent));
const escolher = async (re) => { await p.evaluate((re) => { [...document.querySelectorAll('.escolhas button')].find((b) => new RegExp(re).test(b.textContent))?.click(); }, re); await p.waitForTimeout(30); await p.evaluate(() => window.andar(2)); };
const passar = async () => { await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(2)); await p.waitForTimeout(25); };
/** fecha o cartão do prêmio (ele pede 0,45 s de relógio de parede) */
const fecharOCartao = async () => { await p.waitForTimeout(480); await p.keyboard.press('KeyE'); await p.waitForTimeout(30); await andar(0.1); };
const apertar = async (id) => { const foi = await p.evaluate(async (id) => { const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === id); if (!it) return 'não existe'; j.releasePlayer(it.x, it.z, 0); j.releaseCompanion(it.x + 0.9, it.z + 0.6, 0); await window.andar(3); return j.prompt?.id ?? j.ui?.promptAtual ?? 'ok'; }, id); await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(3)); return foi; };
const solta = (m) => p.evaluate(() => { const j = window.jogo, a = j.playerPosition(), b = j.companionPosition(); return { solta: !j.player.locked, ok: window.livre(a.x, a.z, 0.36) && window.livre(b.x, b.z, 0.36), a: [a.x.toFixed(2), a.z.toFixed(2)], b: [b.x.toFixed(2), b.z.toFixed(2)], pose: !!j.player.rig.livre || !!j.parceiro.rig.livre }; }).then((r) => ok(r.solta && r.ok && !r.pose, `${m}: a dupla solta e no chão livre ${JSON.stringify(r)}`));
const contas = () => p.evaluate(() => { const j = window.jogo, k = j.avesso(); return { ...k, tem: Object.keys(j.save.chaveiros).filter((id) => window.aristoryAeroporto.chaveiros?.esquisitos?.includes(id)).length, total: Object.values(j.save.chaveiros).reduce((a, b) => a + b, 0) }; });

if (faz('cogumelao')) {
  await abrir(LA); const c0 = await contas(); ok(c0.koisinhas === 0 && c0.doDia, 'sem koisinha nenhuma, e a da casa esperando'); await p.evaluate(() => { const c = window.jogo; c.releasePlayer(6.4, -3.6, -2.2); c.releaseCompanion(7.3, -3.9, -2.2); }); await andar(1.5); await foto('cog-00-de-longe');
  await apertar('avesso:cogumelao'); let n = 0, perguntas = 0, falas = []; const c1 = [];
  for (let i = 0; i < 60; i++) {
    const q = await ateParar(40); if (q === 'solta' || q === null) { if (q === null) falhas.push('parou no meio'); break; }
    if (q === 'cartao') { await foto('cog-cartao'); await fecharOCartao(); continue; }
    const op = await escolhas(); if (op.length) {
      const t = await texto(); falas.push(`[${t} → ${op.join(' | ')}]`); perguntas++; if (perguntas === 1) { await foto('cog-02-pergunta'); const a = await contas(); c1.push(a); await escolher('cócega'); const b = await contas(); ok(a.koisinhas === 1 && b.koisinhas === 0 && b.cocegas === 1 && b.total === a.total + 1, `a koisinha sai e o chaveiro entra no save na hora (${a.koisinhas} → ${b.koisinhas}; ${a.total} → ${b.total})`);
        for (const [m, d] of [['moeda', 0.8], ['moeda', 0.9], ['pena', 0.9], ['a1', 0.5], ['a2', 0.7], ['a3', 0.9], ['parou', 0.3], ['passou', 0.8], ['passou', 1.3], ['espirro', 0.25], ['espirro', 0.4], ['espirro', 0.5], ['cai', 0.5], ['cai', 0.8], ['treme', 0.6], ['abre', 0.25], ['abre', 0.9]]) { if (!(await ateOMarco(m))) { ok(false, `o marco ${m} não veio`); break; } await andar(d); await foto(`cog-1${String(n++).padStart(2, '0')}-${m}`); if (m === 'pena') { const d = await p.evaluate(async () => { const r = window.jogo.current.world.root, c = r.getObjectByName('cogumelao'); let m = 9; for (let i = 0; i < 12; i++) { await window.andar(1); let pena = null; r.traverse((o) => { if (o.name === 'pena' && o.parent !== r) pena = o; }); if (!pena) return 99; const V = pena.position.constructor, a = pena.localToWorld(new V(0.1, 0.78, 0.03)), b = c.localToWorld(new V(0, 1.02, 1.0)); m = Math.min(m, a.distanceTo(b)); } return m; }); ok(d < 0.16, `a ponta da pena encosta no nariz (${(d * 100).toFixed(0)} cm)`); } } }
      else await escolher('Só guardar|Agora não|dormir'); continue; }
    falas.push(await texto()); if (falas.length % 3 === 1 && falas.length < 20) await foto(`cog-01-fala${falas.length}`); await passar();
  }
  console.log(falas.join('\n')); await solta('no fim'); const fim = await contas(); ok(fim.koisinhas === 0 && !fim.doDia && fim.cocegas === 1, 'gastou a da casa, e ela só volta amanhã'); await foto('cog-30-depois');
}

if (faz('graus') || faz('pular')) {
  await abrir(); await p.evaluate(() => { window.jogo.setFlag('avesso:cogumelao'); window.jogo.pegarKoisinhaDoDia(); });
  const MARCOS = ['moeda', 'pena', 'a1', 'a2', 'a3', 'parou', 'passou', 'espirro', 'cai', 'treme'], um = async (forcar, f) => { await p.evaluate((q) => { window.aristoryAeroporto.cogumelao.forcar = q; window.aristoryAeroporto.cogumelao.marcos = []; }, forcar); await f(); };
  await apertar('avesso:cogumelao'); await ateParar(); let vez = 0;
  const rodada = async (q, nome, pulo) => um(q, async () => {
    await escolher('cócega'); if (pulo) { await ateOMarco(pulo); await andar(0.12); await p.keyboard.press('KeyP'); await p.waitForTimeout(20); ok(await ateParar(8) === 'cartao', `pular em "${pulo}" chega ao cartão`); if (pulo === 'moeda' || pulo === 'espirro') await foto(`pular-${pulo}`); } else { await ateOMarco('a3'); await andar(0.75); await foto(`grau-${nome}-a3`); await ateOMarco('espirro'); await andar(0.4); await foto(`grau-${nome}-espirro`); ok(await ateParar(20) === 'cartao', `${nome}: o cartão`); await foto(`grau-${nome}-cartao`); }
    const r = await p.evaluate(() => ({ nome: document.querySelector('.cartao-da-sorte b')?.textContent, grau: document.querySelector('.cartao-da-sorte .raridade')?.textContent, nota: document.querySelector('.cartao-da-sorte .nota')?.textContent })); if (!pulo) console.log('   ', JSON.stringify(r)); await fecharOCartao();
    for (let i = 0; i < 12; i++) { const k = await ateParar(20); if (k === 'solta') break; const op = await escolhas(); if (op.some((o) => /cócega/.test(o))) break; if (op.length) await escolher(nome === 'secreta' ? '^Pendurar' : 'Só guardar'); else { const t = await texto(); if (!pulo) console.log('    ', t); await passar(); } } vez++;
  });
  if (faz('graus')) { await rodada({ id: 'seven-six', raridade: 'comum', novo: true, repetidos: 0, devolveu: false }, 'comum'); await rodada({ id: 'bunni-rainha', raridade: 'rara', novo: true, repetidos: 0, devolveu: false }, 'rara'); await rodada({ id: 'cadeira', raridade: 'secreta', novo: true, repetidos: 0, devolveu: false }, 'secreta'); await rodada({ id: 'pibble-cubo', raridade: 'comum', novo: false, repetidos: 0, devolveu: true }, 'repetido'); await foto('grau-depois'); }
  if (faz('pular')) for (const m of MARCOS) await rodada({ id: 'seven-six', raridade: 'comum', novo: false, repetidos: 1, devolveu: false }, 'x', m);
  await escolher('dormir|Agora não'); await ateParar(); await solta('depois de tudo'); ok(await p.evaluate(() => { const g = window.jogo.current.world.root.getObjectByName('cogumelao'); let n = 0; g.traverse((o) => { if (/^gomo-/.test(o.name)) n++; }); return n === 4; }), 'a touca voltou para o chapéu');
}

if (faz('quadro')) {
  await abrir(`${LA}&koisinhas=7`); const TENHO = ['pibble-cubo', 'casquinha-pra-cima', 'bebito-de-roda-quadrada', 'seven-six', 'drooling-capy', 'bunni', 'xicara-quente', 'unicornio-de-capivara', 'gina-sem-pescoco', 'bunni-rainha', 'cadeira'];
  const cabe = (sel) => p.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }, sel);
  ok(await p.evaluate(() => { const j = window.jogo; void j.abrirColecaoDeChaveiros(); const s = getComputedStyle(document.querySelector('.abas-ch')).display; j.ui.chaveiros.fechar(); return s === 'none'; }), 'antes de conhecer os esquisitos, a coleção não tem aba nenhuma');
  await p.evaluate((l) => l.forEach((i) => window.jogo.ganharChaveiro(i)), TENHO); const onde = await p.evaluate(() => { const i = window.jogo.current.world.interactables.find((k) => k.id === 'avesso:quadro-torto'); return { x: i.x, z: i.z, livre: window.livre(i.x, i.z) }; }); ok(onde.livre, 'o ponto dele fica no chão livre');
  await p.evaluate(({ x, z }) => { const j = window.jogo; j.releasePlayer(x + 0.5, z + 1.1, -2.4); j.releaseCompanion(x + 1.5, z + 0.9, -2.4); }, onde);
  await p.evaluate(async () => { const q = () => { let m = null; window.jogo.current.world.root.traverse((o) => { if (o.name === 'pendurados-do-quadro') m = o; }); return m; }; window.quadro = q(); for (let i = 0; i < 80; i++) { await window.andar(2); await new Promise((r) => setTimeout(r, 12)); } }); await foto('quadro-0-longe');
  await apertar('avesso:quadro-torto'); const falas = []; for (let i = 0; i < 20; i++) { await ateParar(20); if (!i) await foto('quadro-1-perto'); if ((await escolhas()).length) break; falas.push(await texto()); await passar(); } console.log(falas.join('\n')); ok(falas.length >= 6, `a primeira conversa (${falas.length} falas)`);
  const t = await texto(); ok(new RegExp(`${TENHO.length} de 24`).test(t), `a conta ("${t}")`); await escolher('cintura'); await p.waitForTimeout(50); ok(await p.evaluate(() => window.jogo.ui.chaveiros.aberto && document.querySelector('.painel-de-chaveiros').classList.contains('nos-esquisitos')), 'escolher abre a coleção já na aba dos esquisitos');
  await p.evaluate(async () => { for (let i = 0; i < 40; i++) { await window.andar(1); await new Promise((r) => requestAnimationFrame(r)); } }); ok(await cabe('.painel-de-chaveiros .sheet'), 'a folha cabe inteira na tela'); await foto('quadro-2-aba');
  const r = await p.evaluate(() => { const q = (s) => document.querySelector(`.painel-de-chaveiros ${s}`), l = [...document.querySelectorAll('.colecao.esquisitos .figura:not([hidden]) .ch')]; return { n: l.length, falta: l.filter((b) => b.classList.contains('falta')).length, nomes: l.filter((b) => b.classList.contains('falta')).every((b) => b.querySelector('b').textContent === '???'), conta: q('.conta').textContent, koisinhas: q('.das-koisinhas b').textContent }; }); ok(r.n === 24 && r.falta === 24 - TENHO.length && r.nomes && r.conta === `${TENHO.length} de 24` && r.koisinhas === '7', `24 na aba, os ${r.falta} que faltam em "???", ${r.koisinhas} koisinhas`);
  await p.evaluate(() => { const b = document.querySelector('.ch[data-id="nada"]'); b.scrollIntoView({ block: 'nearest' }); b.click(); }); ok(await p.evaluate(() => /espirro/.test(document.querySelector('.na-cintura b').textContent) && document.querySelector('.compra').hidden), 'tocar numa sombra diz de onde vem, sem preço'); await foto('quadro-3-sombra');
  await p.evaluate(() => document.querySelector('.ch[data-id="cadeira"]').click()); ok(await p.evaluate(() => window.jogo.save.chaveiroDe(window.jogo.playerId()) === 'cadeira'), 'tocar num que têm pendura na cintura'); await p.evaluate(() => document.querySelector('[data-aba="nossos"]').click()); ok(await p.evaluate(() => !document.querySelector('.painel-de-chaveiros').classList.contains('nos-esquisitos') && /de 127/.test(document.querySelector('.painel-de-chaveiros .conta').textContent)), 'a outra aba é a coleção de sempre, com os 127'); await p.evaluate(async () => { for (let i = 0; i < 20; i++) { await window.andar(1); await new Promise((r) => requestAnimationFrame(r)); } }); await foto('quadro-4-nossos');
  await p.evaluate(() => window.jogo.ui.chaveiros.fechar()); await p.waitForTimeout(30); await ateParar(8); await escolher('Voltar'); await andar(1.5); await solta('depois do quadro');
  // ---------------------------------------------------------------- a caderneta
  const caderneta = () => p.evaluate(() => { window.jogo.abrirCaderneta(); const q = document.querySelector('#ui .caderneta'), l = [...q.querySelectorAll('.hoje li')]; return { titulo: q.querySelector('h2')?.textContent, feitas: l.filter((e) => e.classList.contains('feita')).length, segredos: q.querySelectorAll('li.segredo').length, bate: q.querySelectorAll('.bate').length, bolsa: q.querySelector('.bolsa b')?.textContent, total: l.length }; }), fecha = () => p.evaluate(() => window.jogo.ui.caderneta.fechar());
  let c = await caderneta(); ok(c.titulo === 'O que não fazer em???' && c.total === 4 && c.segredos === 8 && c.bolsa === '7', `recém-chegados, tudo é "???" (${c.segredos}), com as koisinhas na bolsa`); await fecha(); await p.evaluate(() => { const j = window.jogo; j.setFlag('avesso:cogumelao'); j.setFlag('avesso:ofuro-vazio'); j.setFlag('avesso:no-escuro-visto'); j.setFlag('avesso:dancou'); j.pegarKoisinhaDoDia(); });
  c = await caderneta(); ok(c.feitas === 1 && c.bate === 1 && c.segredos === 0, 'aceita a moeda do dia, o carimbo bate'); await p.evaluate(async () => { for (let i = 0; i < 20; i++) await new Promise((r) => requestAnimationFrame(r)); }); ok(await cabe('.capa-da-caderneta'), 'a caderneta cabe na tela'); await foto('quadro-5-caderneta'); if (CEL) { await p.evaluate(() => document.querySelector('.caderneta [data-pagina="jogos"]').click()); await foto('quadro-6-caderneta'); }
  await fecha(); c = await caderneta(); ok(c.feitas === 1 && c.bate === 0, 'e só bate uma vez'); await fecha();
}

ok(erros.length === 0, `nenhum erro na página${erros.length ? `: ${[...new Set(erros)].slice(0, 4).join(' / ')}` : ''}`);
await browser.close(); console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
