/**
 * A CONTA NA NUVEM (docs/CONTA.md, `core/nuvem/`), com o banco FALSO
 * (`?contaFalsa`, save à parte `aristory.save.v1.conta`).
 *
 * Dois navegadores fazem de conta que são dois aparelhos (A e B); a "nuvem"
 * é a chave `aristory.nuvemFalsa`, que o teste leva de um para o outro.
 *
 * - O LINK DE SEMPRE com o Firebase de verdade carregado, fora da conta; e as
 *   páginas de teste sem conta nenhuma no menu;
 * - ENTRAR: A entra, e o progresso dele vira o save da conta (revisão 1);
 * - SOZINHO: com o relógio da conta, o que A ganha vai para a nuvem sem
 *   ninguém apertar nada;
 * - OUTRO APARELHO: B, do zero, entra e recebe o progresso de A sem pergunta;
 * - VAI E VOLTA: B joga, A volta para a aba e recebe o de B;
 * - ENQUANTO A CONTA RESPONDE: outro aparelho jogou, a internet demora, e as
 *   fichas que se ganha nesse meio-tempo ficam (ao abrir e ao voltar para a
 *   aba); no meio de um minigame nada recarrega;
 * - OS DOIS MUDARAM: A joga sem internet, B joga com — o jogo JUNTA os dois
 *   (`juntar.mjs` tem as contas); sem a base, o A pergunta (com o
 *   resumo dos dois); "o deste aparelho" vai para a conta e o de B fica no
 *   `anterior`; B, que não mexeu, recebe sozinho;
 * - ABA VELHA: A muda, B grava antes, e o A NÃO grava por cima — pergunta;
 * - RECOMEÇAR: o aviso no "Recomeçar", e o jogo do zero não apaga a conta —
 *   pergunta, e "o da conta" traz tudo de volta (e a cópia não troca o que
 *   ela guardava por um save do começo);
 * - O NAVEGADOR APAGOU: sem o save e a marca, entrar de novo traz a conta;
 * - SAVE ESTRAGADO: um save ilegível vira do zero, e a conta não é apagada;
 * - SAIR e OUTRA CONTA: sair deixa o progresso no aparelho; uma conta NOVA
 *   num aparelho que era de outra pergunta ("é meu" leva, "não é" começa do
 *   zero e guarda o de antes na cópia);
 * - o "anterior" da nuvem sobrevive à gravação seguinte;
 * - o save de verdade (`aristory.save.v1`) nunca é tocado; fotos da pergunta
 *   no computador e no celular.
 *
 * Uso: node scripts/conta.mjs /tmp/ct
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? './conta';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium';
const NUVEM = 'aristory.nuvemFalsa';
const SAVE = 'aristory.save.v1.conta';
const REAL = 'aristory.save.v1';

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];

async function aparelho(nome, viewport = { width: 900, height: 720 }, extra = {}) {
  const ctx = await browser.newContext({ viewport, ...extra });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', (e) => erros.push(`${nome}: ${e.message}`));
  return page;
}
const espera = (page, ms) => page.waitForTimeout(ms);
// ritmo alto: o teste chama a nuvem na mão (o relógio sozinho é conferido à parte)
const abrir = async (page, q = 'contaFalsa&ritmo=600') => {
  await page.goto(`${BASE}/?semNatal&cena=casa&${q}`, { waitUntil: 'networkidle' });
  await espera(page, 2500);
};
// (com prazo: numa recarga pesada o evaluate pode demorar, e o laço tenta de novo)
const estado = (page) => Promise.race([
  page.evaluate(() => window.aristoryNuvem?.estado ?? null),
  new Promise((r) => setTimeout(() => r(null), 5000)),
]);
const esperarEstado = async (page, tipos, ms = 60000) => {
  const lista = [].concat(tipos);
  const fim = Date.now() + ms;
  while (Date.now() < fim) {
    const e = await estado(page).catch(() => null);
    if (e && lista.includes(e.tipo)) return e;
    await espera(page, 100);
  }
  return estado(page).catch(() => null);
};
const nuvem = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), NUVEM);
// O APARELHO EM USO: o outro fica CONGELADO, como uma aba em segundo plano (o
// Chromium sem placa de vídeo não aguenta os dois jogos desenhando ao mesmo tempo)
const sessoes = new Map();
const congelar = async (page, frio) => {
  if (!sessoes.has(page)) sessoes.set(page, await page.context().newCDPSession(page));
  await sessoes.get(page).send('Page.setWebLifecycleState', { state: frio ? 'frozen' : 'active' });
};
let A = null;
let B = null;
const usar = async (page) => {
  for (const p of [A, B]) if (p && p !== page) await congelar(p, true);
  await congelar(page, false);
};
const levarNuvem = async (de, para) => {
  await usar(de);
  const t = await de.evaluate((k) => localStorage.getItem(k), NUVEM);
  await usar(para);
  await para.evaluate(([k, v]) => localStorage.setItem(k, v), [NUVEM, t]);
};
const carteiraDoDoc = (doc) => (doc ? JSON.parse(doc.save).carteira : null);
const carteira = (page) => page.evaluate(() => window.jogo.carteira());
const abrirConta = async (page) => {
  await page.evaluate(() => {
    if (!document.querySelector('.menu').classList.contains('show')) document.querySelector('.menu-btn').click();
    document.querySelector('.menu .conta-btn').click();
  });
  await espera(page, 200);
};
const clicar = (page, sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
// a RECARGA que a conta faz: marca a página de agora e espera a nova (sem a marca) abrir
const marcar = (page) => page.evaluate(() => { window.__paginaVelha = true; });
const novaPagina = async (page, ms = 90000) => {
  const fim = Date.now() + ms;
  while (Date.now() < fim) {
    const pronta = await Promise.race([
      page.evaluate(() => !window.__paginaVelha && !!window.aristoryNuvem).catch(() => false),
      new Promise((r) => setTimeout(() => r(false), 5000)),
    ]);
    if (pronta) {
      await espera(page, 1500);
      return true;
    }
    await espera(page, 300).catch(() => null);
  }
  return false;
};

// ------------------------------------------------------------ escondida
console.log('· escondida');
{
  const p = await aparelho('escondida');
  await abrir(p, 'x=1');
  // com a configuração do Firebase (core/nuvem/config.ts), o link de sempre tem a conta, fora dela
  // até alguém entrar — e nada vai para o Firebase sem o login
  const real = await esperarEstado(p, ['fora', 'erro']);
  ok(real?.tipo === 'fora' && await p.evaluate(() => !!document.querySelector('.menu .conta-btn') && !document.querySelector('.menu .conta .entrar')?.disabled),
    `o link de sempre tem a conta no menu, com o "Entrar com o Google" pronto (${real?.tipo})`);
  await abrirConta(p);
  await p.screenshot({ path: `${OUT}-firebase.png` });
  await abrir(p, 'bebito');
  ok(await p.evaluate(() => !document.querySelector('.menu .conta-btn')), 'a página de teste do Bebito também não');
  await p.context().close();
}

A = await aparelho('A');
B = await aparelho('B');

// ------------------------------------------------------------ entrar
console.log('· entrar');
await usar(A);
await abrir(A);
ok((await esperarEstado(A, 'fora'))?.tipo === 'fora', 'A abre fora da conta');
await A.evaluate(() => { window.jogo.ganhar(100); window.jogo.setFlag('teste:conta', true); });
await abrirConta(A);
await A.screenshot({ path: `${OUT}-entrar.png` });
ok(/Entrar com o Google/.test(await A.textContent('.menu .conta')), 'o painel tem o "Entrar com o Google"');
await clicar(A, '.menu .conta .entrar');
let e = await esperarEstado(A, ['em-dia', 'perguntando']);
ok(e?.tipo === 'em-dia', `A entra e fica em dia (${e?.tipo})`);
let doc = (await nuvem(A)).teste;
ok(doc?.revisao === 1 && carteiraDoDoc(doc) === 100, `o progresso de A virou o save da conta (revisão ${doc?.revisao}, R$ ${carteiraDoDoc(doc)})`);
ok(doc?.save === await A.evaluate((k) => localStorage.getItem(k), SAVE), 'o save da conta é igual ao do aparelho');
await A.screenshot({ path: `${OUT}-em-dia.png` });

// ------------------------------------------------------------ sozinho (o relógio da conta)
console.log('· sozinho (o relógio da conta)');
await abrir(A, 'contaFalsa&ritmo=1');
await esperarEstado(A, 'em-dia');
await A.evaluate(() => window.jogo.ganhar(10));
await espera(A, 2500);
doc = (await nuvem(A)).teste;
ok(doc?.revisao === 2 && carteiraDoDoc(doc) === 110, `sozinho, o que A ganhou foi para a conta (revisão ${doc?.revisao}, R$ ${carteiraDoDoc(doc)})`);
await abrir(A);
await esperarEstado(A, 'em-dia');

// ------------------------------------------------------------ outro aparelho
console.log('· outro aparelho');
await usar(B);
await abrir(B);
await levarNuvem(A, B);
await abrir(B);
await esperarEstado(B, 'fora');
await abrirConta(B);
await marcar(B);
await clicar(B, '.menu .conta .entrar');
e = await esperarEstado(B, ['trazendo', 'perguntando', 'em-dia']);
ok(e?.tipo === 'trazendo', `B, do zero, recebe a conta sem pergunta (${e?.tipo})`);
await B.screenshot({ path: `${OUT}-trazendo.png`, timeout: 60000 }).catch(() => console.log('  (sem a foto do trazendo: a recarga começou)'));
ok(await novaPagina(B), 'a página recarregou');
ok(await carteira(B) === 110, `depois de recarregar, B tem o progresso de A (R$ ${await carteira(B)})`);
ok(await B.evaluate(() => window.jogo.flag('teste:conta')), 'e a flag de A também');
e = await esperarEstado(B, 'em-dia');
ok(e?.tipo === 'em-dia', 'B abre em dia, já dentro da conta');

// ------------------------------------------------------------ vai e volta
console.log('· vai e volta');
await B.evaluate(() => window.jogo.ganhar(7));
await B.evaluate(() => window.aristoryNuvem.enviar());
doc = (await nuvem(B)).teste;
ok(doc?.revisao === 3 && carteiraDoDoc(doc) === 117, `B joga e guarda (revisão ${doc?.revisao})`);
await levarNuvem(B, A);
await marcar(A);
await A.evaluate(() => window.aristoryNuvem.conferir());
e = await esperarEstado(A, ['trazendo', 'perguntando']);
ok(e?.tipo === 'trazendo', `A volta para a aba e recebe o de B sozinho (${e?.tipo})`);
ok(await novaPagina(A), 'a página recarregou');
ok(await carteira(A) === 117, `A agora tem R$ ${await carteira(A)} (o de B)`);
await esperarEstado(A, 'em-dia');

// ------------------------------------------------------------ enquanto a conta responde
console.log('· enquanto a conta responde');
const fichas = (page) => page.evaluate(() => window.jogo.roda().fichas);
const outroJoga = (page) => page.evaluate((k) => { const t = JSON.parse(localStorage.getItem(k)), d = t.teste, s = JSON.parse(d.save); s.flags[`teste:la:${d.revisao}`] = true; d.save = JSON.stringify(s); d.revisao++; localStorage.setItem(k, JSON.stringify(t)); }, NUVEM);
const demora = (page, ms) => page.evaluate((v) => (v ? localStorage.setItem('aristory.nuvemFalsa.demora', String(v)) : localStorage.removeItem('aristory.nuvemFalsa.demora')), ms);
{
  await A.evaluate(() => window.jogo.ganharFichas(3)); await A.evaluate(() => window.aristoryNuvem.enviar()); await outroJoga(A); await demora(A, 7000);
  await A.goto(`${BASE}/?semNatal&cena=casa&contaFalsa&ritmo=600`); await A.waitForFunction(() => window.jogo?.roda && window.aristoryNuvem?.estado.tipo === 'carregando'); await A.evaluate(() => window.jogo.ganharFichas(5)); await marcar(A); await demora(A, 0);
  ok(await novaPagina(A) && await fichas(A) === 8 && await A.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('aristory.save.v1.conta')).flags).some((f) => f.startsWith('teste:la'))), `as fichas ganhas antes de a conta responder ficam, junto com o que veio de lá (${await fichas(A)})`);
  await esperarEstado(A, 'em-dia'); await outroJoga(A); await A.evaluate(() => { window.jogo.lockPlayer(true); }); await marcar(A); await A.evaluate(() => window.aristoryNuvem.conferir()); e = await esperarEstado(A, 'esperando');
  await A.evaluate(() => window.jogo.ganharFichas(4)); await espera(A, 2500); ok(e?.tipo === 'esperando' && (await estado(A))?.tipo === 'esperando' && await A.evaluate(() => window.__paginaVelha === true), 'no meio de um minigame nada troca, nada recarrega e nenhuma pergunta abre');
  await A.evaluate(() => window.jogo.lockPlayer(false)); ok(await novaPagina(A) && await fichas(A) === 12, `acabou o minigame: junta, e as fichas dele ficam (${await fichas(A)})`); await esperarEstado(A, 'em-dia');
  await levarNuvem(A, B); await marcar(B); await B.evaluate(() => window.aristoryNuvem.conferir()); ok(await novaPagina(B) && await fichas(B) === 12, `e o outro aparelho recebe (${await fichas(B)})`); await esperarEstado(B, 'em-dia'); await usar(A);
}

// ------------------------------------------------------------ os dois mudaram
// (sem a BASE — um aparelho de antes dela — o jogo não sabe juntar, e pergunta)
const semBase = (page) => page.evaluate((k) => { localStorage.removeItem(`${k}.nuvem.base`); localStorage.removeItem(`${k}.nuvem.indo`); const m = JSON.parse(localStorage.getItem(`${k}.nuvem`)); localStorage.setItem(`${k}.nuvem`, JSON.stringify({ ...m, hash: 'de-antes' })); }, SAVE);
console.log('· os dois mudaram');
await A.evaluate(() => localStorage.setItem('aristory.nuvemFalsa.semInternet', '1'));
await A.evaluate(() => window.jogo.ganhar(1));
await A.evaluate(() => window.aristoryNuvem.tique());
e = await esperarEstado(A, 'sem-internet');
ok(e?.tipo === 'sem-internet', 'sem internet, A avisa e continua jogando');
ok(/sem internet/.test(await A.evaluate(() => document.querySelector('.menu .conta-btn').textContent)), 'o botão da conta diz "sem internet"');
await usar(B);
await B.evaluate(() => window.jogo.ganhar(2));
await B.evaluate(() => window.aristoryNuvem.enviar());
await levarNuvem(B, A);
await A.evaluate(() => localStorage.removeItem('aristory.nuvemFalsa.semInternet')); await semBase(A);
await A.evaluate(() => window.aristoryNuvem.tique());
e = await esperarEstado(A, 'perguntando');
ok(e?.tipo === 'perguntando' && e.pergunta.motivo === 'os-dois-mudaram', `com a internet de volta, A pergunta (${e?.tipo} ${e?.pergunta?.motivo})`);
ok(e?.pergunta?.aqui.carteira === 118 && e?.pergunta?.conta.carteira === 119, 'a pergunta mostra os dois lados (R$ 118 aqui, R$ 119 na conta)');
ok(await A.evaluate(() => document.querySelector('.menu').classList.contains('show') && document.querySelector('.menu').classList.contains('vendo-conta')),
  'a pergunta abre o menu sozinha (e o jogo pausa)');
await A.screenshot({ path: `${OUT}-pergunta.png` });
await clicar(A, '.menu .conta .usar-aqui');
e = await esperarEstado(A, 'em-dia');
doc = (await nuvem(A)).teste;
ok(e?.tipo === 'em-dia' && carteiraDoDoc(doc) === 118, `"o deste aparelho" foi para a conta (R$ ${carteiraDoDoc(doc)})`);
ok(doc?.anterior && JSON.parse(doc.anterior).carteira === 119, 'e o da conta ficou guardado no "anterior"');
await A.evaluate(() => window.jogo.setFlag('teste:conta:depois', true));
await A.evaluate(() => window.aristoryNuvem.enviar());
doc = (await nuvem(A)).teste;
ok(doc?.anterior && JSON.parse(doc.anterior).carteira === 119,
  `o "anterior" continua guardado na gravação seguinte (revisão ${doc?.revisao})`);
await levarNuvem(A, B);
await marcar(B);
await B.evaluate(() => window.aristoryNuvem.conferir());
e = await esperarEstado(B, ['trazendo', 'perguntando']);
ok(e?.tipo === 'trazendo', `B, que não mexeu desde que guardou, recebe sozinho (${e?.tipo})`);
ok(await novaPagina(B), 'a página recarregou');
ok(await carteira(B) === 118, `B agora tem R$ ${await carteira(B)}`);
await esperarEstado(B, 'em-dia');

// ------------------------------------------------------------ o envio que ficou sem resposta
// (a aba fecha depois de a conta guardar e antes de o jogo saber: a marca fica para trás)
console.log('· o envio sem resposta');
await usar(A);
await A.evaluate(async (k) => { const m = localStorage.getItem(`${k}.nuvem`); window.jogo.setFlag('teste:indo'); let ida = null; const n = window.aristoryNuvem, anota = n.anotarQueVai.bind(n); n.anotarQueVai = (...x) => { anota(...x); ida = localStorage.getItem(`${k}.nuvem.indo`); }; await n.enviar(); n.anotarQueVai = anota; localStorage.setItem(`${k}.nuvem`, m); localStorage.setItem(`${k}.nuvem.indo`, ida); window.jogo.setFlag('teste:depois'); await window.aristoryNuvem.conferir(); }, SAVE);
e = await esperarEstado(A, ['em-dia', 'perguntando']);
doc = (await nuvem(A)).teste;
ok(e?.tipo === 'em-dia' && JSON.parse(doc.save).flags['teste:depois'], `o jogo reconhece o que ele mesmo mandou, sem perguntar, e manda o resto (${e?.tipo})`);
await levarNuvem(A, B); await marcar(B); await B.evaluate(() => window.aristoryNuvem.conferir()); await novaPagina(B); await esperarEstado(B, 'em-dia'); await usar(A);

// ------------------------------------------------------------ aba velha
console.log('· aba velha');
await usar(A);
await A.evaluate(() => window.jogo.ganhar(5));
await usar(B);
await B.evaluate(() => window.jogo.ganhar(50));
await B.evaluate(() => window.aristoryNuvem.enviar());
await levarNuvem(B, A); await semBase(A);
await A.evaluate(() => window.aristoryNuvem.enviar());
e = await esperarEstado(A, 'perguntando');
doc = (await nuvem(A)).teste;
ok(e?.tipo === 'perguntando' && carteiraDoDoc(doc) === 168, `a aba velha não grava por cima: pergunta (a conta segue com R$ ${carteiraDoDoc(doc)})`);
await marcar(A);
await clicar(A, '.menu .conta .usar-conta');
ok(await novaPagina(A), 'a página recarregou');
ok(await carteira(A) === 168, `"o da conta" trouxe o de B (R$ ${await carteira(A)})`);
ok(JSON.parse(await A.evaluate((k) => localStorage.getItem(`${k}.antes`), SAVE)).carteira === 123, 'e o de A (R$ 123) ficou na cópia …antes');
await esperarEstado(A, 'em-dia');

// ------------------------------------------------------------ recomeçar
console.log('· recomeçar');
await A.evaluate(() => document.querySelector('.menu-btn').click());
await clicar(A, '.menu .recomecar');
await espera(A, 200);
ok(await A.evaluate(() => getComputedStyle(document.querySelector('.menu .so-com-conta')).display !== 'none'),
  'o "Recomeçar" avisa que a conta continua guardada');
await A.screenshot({ path: `${OUT}-recomecar.png` });
await clicar(A, '.menu .sim');
await espera(A, 1500);
ok(await carteira(A) === 0, 'recomeçou do zero neste aparelho');
await A.evaluate(() => window.aristoryNuvem.enviar());
e = await esperarEstado(A, 'perguntando');
doc = (await nuvem(A)).teste;
ok(e?.tipo === 'perguntando' && e.pergunta.motivo === 'menos-progresso', `o jogo do zero não sobe sozinho: pergunta (${e?.pergunta?.motivo})`);
ok(carteiraDoDoc(doc) === 168, 'a conta continua com o progresso');
await marcar(A);
await clicar(A, '.menu .conta .usar-conta');
ok(await novaPagina(A), 'a página recarregou');
ok(await carteira(A) === 168, `"o da conta" traz tudo de volta (R$ ${await carteira(A)})`);
// (o recomeçado é o do começo, não perde nada: a cópia segue com o que perdeu de verdade antes, o de A)
ok(JSON.parse(await A.evaluate((k) => localStorage.getItem(`${k}.antes`), SAVE)).carteira === 123,
  'o do começo não toma o lugar da cópia: ela segue com o progresso que perdeu antes (R$ 123)');
await esperarEstado(A, 'em-dia');

// ------------------------------------------------------------ o navegador apagou
console.log('· o navegador apagou');
await A.evaluate((k) => { localStorage.removeItem(k); localStorage.removeItem(`${k}.nuvem`); }, SAVE);
await abrir(A);
// (a recarga pode vir antes ou depois do abrir terminar: espera o dinheiro voltar)
{
  const fim = Date.now() + 90000;
  while (Date.now() < fim) {
    const pronto = await Promise.race([
      A.evaluate(() => window.jogo?.carteira() === 168 && window.aristoryNuvem?.estado.tipo === 'em-dia').catch(() => false),
      new Promise((r) => setTimeout(() => r(false), 5000)),
    ]);
    if (pronto) break;
    await espera(A, 500).catch(() => null);
  }
}
ok(await carteira(A) === 168, `sem o save e sem a marca, a conta volta sozinha (R$ ${await carteira(A)})`);

// ------------------------------------------------------------ save estragado
console.log('· save estragado');
await A.evaluate((k) => localStorage.setItem(k, '{isto não é json'), SAVE);
await abrir(A);
e = await esperarEstado(A, 'perguntando');
doc = (await nuvem(A)).teste;
ok(e?.tipo === 'perguntando' && carteiraDoDoc(doc) === 168, `um save estragado não apaga a conta: pergunta (${e?.pergunta?.motivo})`);
await marcar(A);
await clicar(A, '.menu .conta .usar-conta');
ok(await novaPagina(A), 'a página recarregou');
ok(await carteira(A) === 168, 'e a conta conserta o aparelho');
await esperarEstado(A, 'em-dia');

// ------------------------------------------------------------ sair e outra conta
console.log('· sair e outra conta');
await A.evaluate(() => window.jogo.ganhar(2));
await abrirConta(A);
await clicar(A, '.menu .conta .sair');
e = await esperarEstado(A, 'fora');
doc = (await nuvem(A)).teste;
ok(e?.tipo === 'fora' && carteiraDoDoc(doc) === 170, `sair guarda o que faltava e sai (a conta com R$ ${carteiraDoDoc(doc)})`);
ok(await carteira(A) === 170 && !(await A.evaluate((k) => localStorage.getItem(`${k}.nuvem`), SAVE)), 'o progresso fica no aparelho, e a marca some');
// outra pessoa entra no mesmo aparelho, numa conta sem save: o jogo não dá o progresso de um para o outro sem perguntar
await abrir(A, 'contaFalsa=ari&ritmo=600');
await esperarEstado(A, 'fora');
await abrirConta(A);
await clicar(A, '.menu .conta .entrar');
e = await esperarEstado(A, ['em-dia', 'perguntando']);
ok(e?.tipo === 'perguntando' && e.pergunta.motivo === 'outra-conta', `outra conta, sem save, num aparelho que era de outra: pergunta (${e?.pergunta?.motivo})`);
await A.screenshot({ path: `${OUT}-outra-conta.png` });
await clicar(A, '.menu .conta .usar-aqui');
e = await esperarEstado(A, 'em-dia');
let todas = await nuvem(A);
ok(e?.tipo === 'em-dia' && carteiraDoDoc(todas.ari) === 170 && carteiraDoDoc(todas.teste) === 170,
  '"é meu" leva o progresso para a conta nova, e a primeira não muda');
await abrirConta(A);
await clicar(A, '.menu .conta .sair');
await esperarEstado(A, 'fora');
await abrir(A, 'contaFalsa=zero&ritmo=600');
await esperarEstado(A, 'fora');
await abrirConta(A);
await clicar(A, '.menu .conta .entrar');
e = await esperarEstado(A, 'perguntando');
ok(e?.pergunta?.motivo === 'outra-conta', 'mais uma conta nova: pergunta de novo');
await marcar(A);
await clicar(A, '.menu .conta .usar-conta');
ok(await novaPagina(A), 'a página recarregou');
e = await esperarEstado(A, 'em-dia');
todas = await nuvem(A);
ok(await carteira(A) === 0 && todas.zero && carteiraDoDoc(todas.zero) === 0, `"não é" começa do zero na conta nova (R$ ${await carteira(A)})`);
ok(JSON.parse(await A.evaluate((k) => localStorage.getItem(`${k}.antes`), SAVE)).carteira === 170, 'e o progresso de antes ficou na cópia');

// ------------------------------------------------------------ o save de verdade
console.log('· o save de verdade');
await usar(B);
const realEmB = await B.evaluate((k) => localStorage.getItem(k), REAL);
await usar(A);
ok(await A.evaluate((k) => localStorage.getItem(k), REAL) === null && realEmB === null,
  'o save de verdade nunca foi tocado');
const tamanho = (await nuvem(A)).teste.save.length;
ok(tamanho < 900_000, `o save cabe no documento (${tamanho} letras)`);

// ------------------------------------------------------------ no celular
console.log('· no celular');
const doc170 = (await nuvem(A)).teste;
// (os dois aparelhos fecham: o celular desenha sozinho)
await A.context().close();
await B.context().close();
const C = await aparelho('celular', { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
await abrir(C);
await C.evaluate(([k, v]) => localStorage.setItem(k, v), [NUVEM, JSON.stringify({ teste: doc170 })]);
await C.evaluate(([k]) => localStorage.setItem('aristory.nuvemFalsa.conta', 'teste'), [NUVEM]);
await C.evaluate(() => window.jogo.ganhar(3));
await abrir(C);
e = await esperarEstado(C, 'perguntando');
ok(e?.tipo === 'perguntando' && e.pergunta.motivo === 'primeira-vez', `no celular com progresso, a primeira vez pergunta (${e?.pergunta?.motivo})`);
await C.screenshot({ path: `${OUT}-celular.png`, timeout: 60000 });
ok(await C.evaluate(() => {
  const s = document.querySelector('.menu .sheet').getBoundingClientRect();
  const b = document.querySelector('.menu .conta .usar-aqui').getBoundingClientRect();
  return s.left >= 0 && s.right <= innerWidth && b.bottom <= innerHeight + 1;
}), 'a pergunta cabe no celular, com os dois botões');

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) {
  console.log(`\n${falhas.length} falha(s)`);
  process.exit(1);
}
console.log('\ntudo certo');
