/*
 * O NATAL INTEIRO JOGADO POR UM ROBÔ, do pedido do Papita ao fim (`?natal`, save do zero), SEM RECARREGAR entre um passo
 * e outro — é o que os testes por pedaço não veem: eles reabrem a cena a cada passo, e um presente que só nasce no
 * `build` da cena (o álbum da Gina logo depois do Walter, 2026-12-22) aparecia para eles e não para quem joga.
 *
 * A cada passo: vai à cena, põe a dupla no ponto, confere que o prompt que o jogo mostra é o do Natal, aperta E, fecha
 * as falas, escolhe (nunca o "depois"; partida ele recusa: a guerra e o curling têm teste próprio) e espera a flag; no
 * fim do passo a dupla tem que estar solta. O desenho fica desligado e o relógio acelerado: a volta toda leva ~8 min.
 *
 * Uso: node scripts/natalCompleto.mjs /tmp/ncp   (SEMENTE=save.json começa em cima de um save avançado; DE=<passo>
 *      continua do save que o passo gravou na pasta; VEZES=3 a pressa; RECARREGAR=1 reabre a página a cada 3 passos;
 *      OFICIAL=1 joga no link de sempre, sem o `?natal`, no save do jogo)
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? '/tmp/ncp';
const BASE = new URL(process.env.SMOKE_URL ?? 'http://127.0.0.1:4173');
if (!['localhost', '127.0.0.1'].includes(BASE.hostname)) throw new Error('Só no preview local.');
const VEZES = Number(process.env.VEZES ?? 3);
const OFICIAL = !!process.env.OFICIAL;
const SAVE = OFICIAL ? 'aristory.save.v1' : 'aristory.save.v1.natal-2026';
mkdirSync(OUT, { recursive: true });

/** [a flag (ou `=` e a memória ou flag inteira), a cena, os ids do ponto (`#` é o rótulo), a porta que leva à cena] */
const PASSOS = [
  ['pedido-do-papita', 'quarto', ['natal:pedido']],
  ['casa-montada', 'casa', ['natal:montar']],
  ['recebeu-do-tata', 'casa', ['natal:entrega']],
  ['vestiram-os-presentes', 'quarto', ['natal:provar']],
  ['luzes-acesas', 'casa', ['natal:pinheiro']],
  ['abriu-a-cortina', 'casa', ['natal:cortina']],
  ['convite-da-gina', 'frente-da-casa', ['natal:correio']],
  ['toalha-da-ceia', 'lojinha', ['natal:toalha', '#Bordar a toalha da ceia']],
  ['globo-do-mano', 'villa-lobos', ['natal:sobremesa']],
  ['a-nossa-vez', 'villa-lobos', ['parque:bilheteria']],
  ['presente-cookie', 'villa-lobos', ['parque:bilheteria']],
  ['presente-mano', 'villa-lobos', ['natal:colher-do-mano']],
  ['presente-estella', 'lojinha', ['natal:porta-agulhas']],
  ['presente-josefina', 'estufa', ['natal:placas-das-mudas']],
  ['presente-noel', 'clube', ['natal:coqueteleira']],
  ['presente-capy', 'clube', ['natal:boia-do-capy']],
  ['presente-walter', 'clube', ['natal:bandeja-do-walter']],
  ['presente-gina', 'clube', ['clube:portaria']],
  ['presente-jean-luc', 'villa-lobos', ['natal:fiscal-da-ceia']],
  ['presente-pelusa', 'casa', ['natal:cortina']],
  ['saco-da-escola', 'casa', ['natal:saco-da-escola']],
  ['chegada-do-capy', 'ceia-de-natal', [], 'parque:piquenique'],
  ['ceia-servida', 'ceia-de-natal', ['natal:ceia-da-turma']],
  ['presentes-da-escola', 'ceia-de-natal', ['natal:ceia-da-turma']],
  ['noite-em-casa', 'ceia-de-natal', ['natal:ir-para-casa']],
  ['meia-noite', 'casa', ['casa:sofa']],
  ['dia-de-natal', 'casa', []],
  ['=natal-2026-arvore-do-parque', 'villa-lobos', ['natal:dia:arvore']],
  ...['noel', 'corrida', 'gatito', 'fotos', 'tia-liz', 'josefina', 'capy', 'walter', 'irmas']
    .map((i) => [`=natal:dia:falou:${i}`, 'villa-lobos', [`natal:dia:${i}`]]),
  ['=natal:dia:curling:pedra-viva', 'villa-lobos', ['natal:dia:curling']],
  ['=natal-2026-show-no-gelo', 'villa-lobos', ['natal:dia:show-no-gelo']],
  // a bolinha no par e a guerra de neve: jogos (natalBolinhas.mjs, natalGuerra.mjs); aqui só marcadas
  ['MARCAR', '', ['natal-2026-guerra-de-neve', 'natal-2026-guerra-no-campinho']],
  ['foto-na-arvore', 'villa-lobos', ['natal:dia:foto-na-arvore']],
  ['foto-dos-dois', 'casa', ['casa:sofa']],
  ['fim', 'quarto', ['natal:dormir']],
];
const arquivo = (passo) => `${OUT}/save-${passo.replace(/\W/g, '-')}.json`;

const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const p = await browser.newPage({ viewport: { width: 1000, height: 700 } });
p.setDefaultTimeout(90000);
const erros = [];
p.on('pageerror', (e) => { erros.push(e.message); console.log('   ERRO', e.message); });

const semente = process.env.DE ? arquivo(process.env.DE) : process.env.SEMENTE;
if (semente && !existsSync(semente)) throw new Error(`Não achei ${semente}`);
await p.addInitScript(([save, texto, vezes]) => {
  if (texto && !localStorage.getItem(save)) localStorage.setItem(save, texto);
  // o relógio inteiro da página mais depressa (o do jogo e o de parede juntos, para as cenas não se desencontrarem)
  const agora = performance.now.bind(performance), quadro = window.requestAnimationFrame.bind(window);
  const depois = window.setTimeout.bind(window), sempre = window.setInterval.bind(window);
  performance.now = () => agora() * vezes;
  window.setTimeout = (f, ms, ...a) => depois(f, (ms || 0) / vezes, ...a);
  window.setInterval = (f, ms, ...a) => sempre(f, (ms || 0) / vezes, ...a);
  window.requestAnimationFrame = (f) => quadro(() => f(performance.now()));
}, [SAVE, semente ? readFileSync(semente, 'utf8') : '', VEZES]);

const semDesenho = () => p.evaluate(() => { window.jogo.renderer.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; });
const abrir = async () => {
  await p.goto(new URL(OFICIAL ? '/' : '?natal', BASE).href);
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await semDesenho();
};
/** um gesto de quem joga; devolve o que fez */
const gesto = ([cena, ids, porta]) => p.evaluate(async ([cena, ids, porta]) => {
  const j = window.jogo;
  if (!j?.current || j.transitioning) return 'troca';
  const fala = document.querySelector('.dialogue.show');
  if (fala) {
    if (j.ui.typing != null) { fala.click(); return 'fala'; }
    const botoes = [...fala.querySelectorAll('.escolhas button')].filter((b) => b.offsetParent);
    if (!botoes.length) { fala.click(); return 'fala'; }
    const partida = /^Bora/.test(botoes[0].textContent) && botoes.length === 2;
    const sim = partida ? botoes.at(-1)
      : botoes.find((b) => !/depois|agora não|ainda não|daqui a pouco|deixar|^voltar/i.test(b.textContent)) ?? botoes[0];
    sim.click();
    return `escolha: ${sim.textContent}`;
  }
  const fechar = [...document.querySelectorAll('button.close')].find((b) => b.offsetParent && b.closest('.show,.aberto,.aberta'));
  if (fechar) { fechar.click(); return 'fechou'; }
  if (j.camOmbro || !j.andandoLivre('jogador')) return 'cena';
  if (cena === null) return 'livre';
  const naCena = j.current.def.id === cena;
  if (!naCena && !(porta && j.current.def.id === 'villa-lobos')) { j.goTo(porta ? 'villa-lobos' : cena); return 'vai'; }
  const procurados = naCena ? ids : [porta];
  if (!procurados.length) return 'espera';
  const ponto = j.current.world.interactables.find((i) => i.enabled !== false
    && procurados.some((x) => (x[0] === '#' ? i.label === x.slice(1) : i.id === x)));
  if (!ponto) return 'sem ponto';
  for (const [dx, dz] of [[0, 0], [0.5, 0.3], [-0.5, 0.3], [0, 0.8], [0.7, 0], [-0.7, 0], [0, -0.6]]) {
    j.debugPlace(ponto.x + dx, ponto.z + dz);
    await new Promise((r) => setTimeout(r, 500));
    if (j.hot === ponto) return `E: ${ponto.label}`;
  }
  return `outro prompt: "${j.hot?.label}" no lugar de "${ponto.label}"`;
}, [cena, ids, porta]).catch(() => 'troca');
const passoDado = (f) => p.evaluate((f) => !!window.jogo?.flag(f) || !!window.jogo?.temMemoria?.(f), f).catch(() => false);

await abrir();
let n = 0;
for (const [passo, cena, ids, porta] of PASSOS) {
  n++;
  if (passo === 'MARCAR') { await p.evaluate((l) => l.forEach((f) => window.jogo.setFlag(f)), ids); continue; }
  const flag = passo[0] === '=' ? passo.slice(1) : `natal:2026:${passo}`;
  if (await passoDado(flag)) { if (!process.env.DE) console.log(`· ${passo}: veio com o de antes`); continue; }
  const comeco = Date.now(), estranhos = new Set();
  let ultimo = '', deu = false;
  while (!(deu = await passoDado(flag)) && Date.now() - comeco < 420000) {
    const r = await gesto([cena, ids, porta ?? null]);
    if (r.startsWith('E: ')) await p.keyboard.press('KeyE');
    if (r.startsWith('outro prompt')) estranhos.add(r);
    if (!['troca', 'cena', 'fala', 'espera'].includes(r)) ultimo = r;
    if (r === 'troca') await semDesenho().catch(() => {});
    await p.waitForTimeout(r === 'fala' ? 70 : 220);
  }
  ok(deu, `${passo} (${Math.round((Date.now() - comeco) / 1000)} s; ${ultimo})`);
  for (const e of estranhos) console.log('   ', e);
  if (!deu) {
    console.log('    parou em', await p.evaluate(() => JSON.stringify({ cena: window.jogo.current?.def.id, fala: document.querySelector('.dialogue.show')?.innerText?.slice(0, 160) })));
    break;
  }
  // a cena acaba e a dupla volta a andar
  let livre = false;
  for (const fim = Date.now() + 180000; !livre && Date.now() < fim;) {
    livre = (await gesto([null, [], null])) === 'livre';
    if (!livre) await p.waitForTimeout(220);
  }
  if (!livre) ok(false, `a dupla solta depois de ${passo}`);
  await semDesenho().catch(() => {});
  writeFileSync(arquivo(passo), await p.evaluate((s) => localStorage.getItem(s), SAVE));
  if (process.env.RECARREGAR && n % 3 === 0) await abrir();
}
ok(erros.length === 0, `nenhum erro de página (${erros.length})`);
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
