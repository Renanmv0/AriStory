/**
 * AS TECLAS NO COMPUTADOR (pedido do Renan, 2026-12-28): o Esc volta um passo por vez e, sem nada aberto, pausa; o Enter vale como o E;
 * o menu anda pelas setas; o J e o I não abrem por cima de uma fala.
 *
 * - PAUSA: o Esc abre o menu e o relógio do jogo para (a espera das cenas também), cada parte do menu volta para ele, e o último Esc
 *   devolve o jogo; no menu, as setas andam, o E aperta e não chega na fala de baixo.
 * - FALA: o Esc numa fala pausa sem avançar; numa pergunta escolhe o "Agora não", e sem essa saída só pausa; as setas de cima e de baixo; o Enter.
 * - TELAS: cada tela fecha com UM Esc, sem abrir o menu; o computador volta do Papita para a área de trabalho.
 * - ENFEITE: colocando um enfeite, o Esc cancela sem pausar.
 * - PORTARIA: na mesa da guarita, o Esc pergunta se é para sair do dia, e o segundo desiste.
 *
 * Uso: node scripts/teclas.mjs /tmp/tc   (SO=pausa|fala|telas|enfeite|portaria)
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? './teclas';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const SO = process.env.SO ?? '';
const roda = (n) => !SO || SO === n;
let falhas = 0;
const ok = (sim, o, mais = '') => { console.log(`${sim ? '✓' : '✗'} ${o}${sim || !mais ? '' : ` (${JSON.stringify(mais)})`}`); if (!sim) falhas += 1; };

const navegador = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const p = await (await navegador.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
p.setDefaultTimeout(30000);
p.on('pageerror', (e) => ok(false, `erro na página: ${e.message}`));

async function abrir(cena, mais = '') {
  await p.goto(`${BASE}/?semNatal&cena=${cena}${mais}`);
  await p.waitForFunction((c) => window.jogo?.current?.def?.id === c, cena);
  await p.waitForFunction(() => !window.jogo.transitioning && !document.querySelector('.boot:not(.gone)'));
  // só a foto desenha: o jogo anda depressa e as teclas são lidas a cada quadro
  await p.evaluate(() => { const r = window.jogo.renderer; window.desenhar = r.render.bind(r); r.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); if (window.foto) window.desenhar(s, c); }; });
  await quadros();
}
/** dois quadros do jogo: o tempo de uma tecla ser lida e fazer efeito */
const quadros = (n = 3) => p.evaluate((n) => new Promise((r) => { const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); }), n);
const tecla = async (t) => { await p.keyboard.press(t); await quadros(); };
const foto = async (nome) => { await p.evaluate(() => { window.foto = true; }); await quadros(); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}-${nome}.png` }); await p.evaluate(() => { window.foto = false; }); };
const menu = () => p.evaluate(() => window.jogo.ui.menuOpen);
const foco = () => p.evaluate(() => document.activeElement?.className ?? '');
const inteira = () => p.waitForFunction(() => window.jogo.ui.typing == null);

if (roda('pausa')) {
  await abrir('villa-lobos');
  await tecla('Escape');
  ok(await menu(), 'sem nada aberto, o Esc abre o menu');
  ok((await foco()).includes('close'), 'com o "Voltar pro jogo" em foco', await foco());
  await foto('pausa');
  const t0 = await p.evaluate(() => window.jogo.elapsed); await p.waitForTimeout(400);
  ok(await p.evaluate(() => window.jogo.elapsed) === t0, 'o relógio do jogo para');
  await tecla('ArrowDown'); await tecla('ArrowDown');
  ok((await foco()).includes('controles-btn'), 'a seta para baixo anda pelos botões', await foco());
  await tecla('e');
  ok(await p.evaluate(() => document.querySelector('.menu').classList.contains('vendo-controles')), 'o E aperta o botão em foco');
  await foto('controles');
  await tecla('Escape');
  ok(await menu() && await p.evaluate(() => !document.querySelector('.menu').classList.contains('vendo-controles')), 'o Esc volta dos controles para o menu');
  for (const [botao, classe] of [['backup-btn', 'vendo-backup'], ['recomecar', 'perguntando']]) {
    await p.click(`.menu .${botao}`); if (botao === 'backup-btn') await p.click('.menu .codigo');
    await tecla('Escape');
    ok(await menu() && await p.evaluate((c) => !document.querySelector('.menu').classList.contains(c), classe), `e de "${botao}" também`);
  }
  await tecla('Escape');
  ok(!(await menu()), 'mais um Esc devolve o jogo');
  await tecla('Escape'); await tecla('Enter');
  ok(!(await menu()) && await p.evaluate(() => !window.jogo.ui.dialogueOpen), 'Esc e Enter: pausa e volta, sem interagir com nada');
  await quadros(); ok(await p.evaluate(() => window.jogo.elapsed) > t0, 'e o relógio anda de novo');
  await p.click('.menu-btn'); await tecla('Escape'); await tecla('Enter');
  ok(!(await menu()), 'depois de clicar no ☰ com o mouse, o Enter não abre o menu de novo');
  await p.evaluate(() => { window.acabou = false; void window.jogo.wait(0.5).then(() => { window.acabou = true; }); });
  await tecla('Escape'); await p.waitForTimeout(1100);
  ok(await p.evaluate(() => !window.acabou), 'a espera de uma cena não corre com o jogo pausado');
  await tecla('Escape'); await p.waitForFunction(() => window.acabou); ok(true, 'e acaba depois da pausa');
}

if (roda('fala')) {
  await abrir('casa');
  await p.evaluate(() => { window.fim = null; void window.jogo.say(['Primeira.', 'Segunda.'], 'Ari').then(() => { window.fim = true; }); });
  await inteira(); await tecla('Escape');
  ok(await menu(), 'no meio de uma fala, o Esc pausa'); await foto('fala-pausada');
  await tecla('KeyJ'); ok(await p.evaluate(() => !window.jogo.ui.journalOpen), 'o J não abre o diário por cima do menu');
  await tecla('Escape');
  ok(!(await menu()) && await p.evaluate(() => document.querySelector('.dialogue .text').textContent) === 'Primeira.', 'e a fala continua onde estava');
  await tecla('KeyJ'); ok(await p.evaluate(() => !window.jogo.ui.journalOpen), 'o J não abre o diário por cima da fala');
  await tecla('Enter'); await inteira();
  ok(await p.evaluate(() => document.querySelector('.dialogue .text').textContent) === 'Segunda.', 'o Enter avança a fala');
  await tecla('Enter'); ok(await p.evaluate(() => window.fim), 'e a fecha');

  const perguntar = async (opcoes) => { await p.evaluate((o) => { window.r = null; void window.jogo.ask('Bora jogar uma partida daquelas, valendo o último pedaço do bolo, antes de o sol ir embora?', o).then((i) => { window.r = i; }); }, opcoes); await quadros(); };
  const r = () => p.evaluate(() => window.r);
  await perguntar(['Bora!', 'Agora não']); await tecla('Escape');
  ok(await r() === null && !(await menu()), 'com a pergunta ainda aparecendo, o primeiro Esc só a completa'); await tecla('Escape');
  ok(await r() === 1 && !(await menu()), 'o Esc escolhe o "Agora não"', await r());
  await perguntar(['Ficar', '🚪 Levantar']); await inteira(); await tecla('Escape'); ok(await r() === 1, 'e o "Levantar"');
  await perguntar(['O Ari', 'O Renan']); await inteira(); await tecla('Escape');
  ok(await r() === null && await menu(), 'pergunta sem "não": o Esc só pausa'); await tecla('Escape');
  await tecla('ArrowDown'); await tecla('Enter'); ok(await r() === 1, 'a seta para baixo anda nas escolhas e o Enter confirma', await r());
}

if (roda('telas')) {
  await abrir('quarto');
  const telas = {
    mochila: ['g.abrirMochila()', 'u.mochilaOpen'], diário: ['u.toggleJournal()', 'u.journalOpen'], 'guarda-roupa': ['g.abrirGuardaRoupa()', 'u.armarioOpen'],
    chaveiros: ['g.abrirChaveiros()', 'u.chaveiros.aberto'], caderno: ['g.abrirCaderno()', 'u.cadernoOpen'], memórias: ["g.abrirMemoria('o-pedido')", 'u.memoriasOpen'],
    apostila: ['g.abrirApostila()', 'u.apostilaOpen'],
  };
  await p.evaluate(() => { const g = window.jogo; g.setFlag('natal:2026:caderno-de-figurinos'); });
  for (const [nome, [abre, aberta]] of Object.entries(telas)) {
    await p.evaluate((a) => { const g = window.jogo, u = g.ui; void eval(a); }, abre); await quadros();
    const abriu = await p.evaluate((a) => { const u = window.jogo.ui; return !!eval(a); }, aberta);
    if (!abriu) { ok(false, `${nome}: não abriu no teste`); continue; }
    await tecla('Escape');
    ok(!(await p.evaluate((a) => { const u = window.jogo.ui; return !!eval(a); }, aberta)) && !(await menu()), `${nome}: um Esc fecha, sem abrir o menu`);
  }
  await p.evaluate(() => { const g = window.jogo; void g.current.world.interactables.find((i) => i.id === 'quarto:mesa').trigger(g); });
  await p.waitForFunction(() => { const u = window.jogo.ui; if (u.quintalOpen) return true; if (u.dialogueOpen) u.handleAction(); return false; });
  await p.click('.painel-do-quintal [data-acao="papita"]'); await tecla('Escape');
  ok(await p.evaluate(() => window.jogo.ui.quintalOpen && document.querySelector('.painel-do-quintal').dataset.modo === 'area-de-trabalho'), 'no Papita, o Esc volta para a área de trabalho');
  await p.click('.painel-do-quintal [data-acao="secreto"]'); await p.click('.painel-do-quintal input'); await tecla('Escape');
  ok(await p.evaluate(() => window.jogo.ui.quintalOpen && document.querySelector('.painel-do-quintal').dataset.modo === 'area-de-trabalho'), 'no app dos códigos também, até escrevendo');
  await tecla('Escape'); ok(await p.evaluate(() => !window.jogo.ui.quintalOpen) && !(await menu()), 'e dela o Esc desliga o computador');
}

if (roda('enfeite')) {
  await abrir('frente-da-casa', '&bebito');
  const d = 'window.jogo.current.world.root.userData.decorador';
  await p.evaluate(() => window.jogo.salvarDecoracoes([{ uid: 1, id: 'quintal-hortensia-azul', posta: null }]));
  await p.evaluate(`void ${d}.colocar('quintal-hortensia-azul')`); await p.waitForFunction(`${d}.decorando`); await quadros();
  ok(/Esc/.test(await p.evaluate(() => document.querySelector('.posicionador').textContent)), 'a barra do enfeite mostra o Esc'); await foto('enfeite');
  await tecla('Escape'); ok(!(await p.evaluate(`${d}.decorando`)) && !(await menu()), 'colocando um enfeite, o Esc cancela, sem pausar');
  await tecla('Escape'); ok(await menu(), 'e o seguinte pausa');
}

if (roda('portaria')) {
  await p.goto(`${BASE}/?portaria&cena=portaria&dia=1&semente=7&depressa`);
  await p.waitForFunction(() => !!window.portaria?.ex);
  await p.evaluate(() => { const r = window.jogo.renderer; r.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; });
  for (let i = 0; i < 40 && !(await p.evaluate(() => window.portaria.comecou())); i++) { await p.keyboard.press('Space'); await p.waitForTimeout(250); }
  const saida = () => p.evaluate(() => window.portaria.painel.confirmandoSaida);
  await tecla('Escape'); ok(await saida() && !(await menu()), 'na mesa da portaria, o Esc pergunta se é para sair do dia');
  await tecla('Escape'); ok(!(await saida()) && !(await menu()), 'e o segundo Esc fica no expediente');
}

await navegador.close();
console.log(falhas ? `${falhas} falha(s)` : 'tudo certo');
process.exit(falhas ? 1 : 0);
