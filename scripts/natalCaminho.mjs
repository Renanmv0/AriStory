// O CAMINHO DO NATAL até a ceia, do ponto de vista de quem joga (docs/NATAL.md §1.6):
// - o LEMBRETE no topo do diário (J / 📖) diz o próximo passo em cada ponto da fila, com o lugar, e continua depois
//   da ceia até o dia 25 (some depois da árvore grande do parque);
//   sem o `?natal` ele não existe;
// - os avisos da sala: a árvore apagada (quem vestiu as roupas e adiou a árvore) e o Pelusa esperando o floco
//   (depois do álbum da Gina);
// - os rótulos que dizem o que se vai fazer: a porta da boutique (o presente da Estella) e a guarita (o álbum);
// - e o save de verdade intacto.
// Uso: SMOKE_URL=http://127.0.0.1:4173 node scripts/natalCaminho.mjs /tmp/caminho   (CEL=1 no celular em pé)
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const url = new URL(process.env.SMOKE_URL || 'http://127.0.0.1:4173');
if (!['localhost', '127.0.0.1'].includes(url.hostname)) throw Error('Use a prévia local.');
const pasta = process.argv[2] || '/tmp/natal-caminho';
await mkdir(pasta, { recursive: true });
const CEL = process.env.CEL === '1';

const N = 'natal:2026:';
// a fila, na ordem do jogo, e um pedaço do texto que o diário tem que mostrar ANTES de cada flag
const FILA = [
  ['casa-montada', 'caixa de enfeites'],
  ['recebeu-do-tata', 'Papita Delivery na porta'],
  ['vestiram-os-presentes', 'armário do quarto'],
  ['luzes-acesas', 'Acender a árvore'],
  ['abriu-a-cortina', 'cortina da sala com o Pelusa'],
  ['convite-da-gina', 'correio do portão'],
  ['toalha-da-ceia', 'boutique da Estella, no Villa Lobos'],
  ['globo-do-mano', 'sorveteria do Villa Lobos'],
  ['presente-cookie', 'bilheteria do Cookie'],
  ['presente-mano', 'mesinha do lado da sorveteria'],
  ['presente-estella', 'presente para a Estella'],
  ['presente-josefina', 'estufa do clube'],
  ['presente-noel', 'barraca de sucos do clube'],
  ['presente-capy', 'piscina do clube'],
  ['presente-walter', 'deque'],
  ['presente-jean-luc', 'lago do Villa Lobos'],
  ['presente-gina', 'guarita do clube'],
  ['presente-pelusa', 'janela da sala'],
  [null, 'mesa de piquenique do Villa Lobos'],
];

let falhas = 0;
const ok = (cond, msg) => { console.log((cond ? '  ok  ' : '  FALHOU  ') + msg); if (!cond) falhas++; };

const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
try {
  const p = await b.newPage(CEL ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } });
  const erros = []; p.on('pageerror', (e) => { erros.push(e.message); console.error(e.message); });
  // os avisos (toasts) somem em 3 s: um observador guarda todos os que aparecerem
  await p.addInitScript(() => {
    window.avisos = [];
    new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList?.contains('toast')) window.avisos.push(n.textContent); })
      .observe(document, { childList: true, subtree: true });
  });
  // o desenho pesa no swiftshader e o relógio do jogo anda devagar: sem desenhar, os avisos chegam no tempo certo
  async function pronta() {
    await p.waitForFunction(() => window.jogo?.current?.world && !window.jogo.transitioning, null, { timeout: 60000 });
    await p.evaluate(() => { const g = window.jogo; window.desenho = g.renderer.render.bind(g.renderer); g.renderer.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; });
  }
  async function foto(nome) {
    await p.evaluate(() => { window.jogo.renderer.render = window.desenho; });
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.screenshot({ path: `${pasta}/${nome}${CEL ? '-cel' : ''}.png` });
  }
  async function abrirDiario() {
    if (CEL) await p.locator('.journal-btn').tap(); else await p.keyboard.press('KeyJ');
    await p.locator('.journal.show').waitFor();
  }
  async function fecharDiario() { await p.locator('.journal .close').click(); await p.waitForFunction(() => !document.querySelector('.journal.show')); }
  const lembrete = () => p.evaluate(() => { const l = document.querySelector('.journal .lembrete'); return l.hidden ? null : l.textContent; });

  // SEM o ?natal: o jogo de sempre, sem lembrete
  await p.goto(url.href); await pronta();
  const saveDeVerdade = await p.evaluate(() => localStorage.getItem('aristory.save.v1'));
  await abrirDiario();
  ok(await lembrete() === null, 'sem o ?natal, o diário não tem lembrete');
  await fecharDiario();

  // COM o ?natal, num save do zero: a fila inteira
  await p.goto(new URL('?natal', url).href); await pronta();
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026')); await p.reload(); await pronta();
  const vistos = [];
  for (const [flag, trecho] of FILA) {
    await abrirDiario();
    const texto = await lembrete();
    ok(texto?.includes('Natal: próximo passo') && texto.includes(trecho), `antes de ${flag ?? 'a ceia'}: "${texto?.replace('Natal: próximo passo', '')}"`);
    ok(!vistos.includes(texto), '  o texto mudou desde o passo anterior');
    vistos.push(texto);
    if (flag === 'presente-josefina' || flag === null) await foto(`diario-${flag ?? 'ceia'}`);
    await fecharDiario();
    if (flag) await p.evaluate((f) => window.jogo.setFlag(f), N + flag);
  }
  // DEPOIS DA CEIA o lembrete continua até o dia 25 ("depois da ceia, como vou para o dia 25 em si?")
  const DEPOIS = [
    ['natal:2026:chegada-do-capy', 'Servir o globo do Mano'],
    ['natal:2026:ceia-servida', 'Chamar o Papai Noel'],
    ['natal:2026:presentes-da-escola', 'plaquinha do Villa-Lobos'],
    ['natal:2026:noite-em-casa', 'sofá da sala'],
    ['natal:2026:meia-noite', null],
    ['natal:2026:dia-de-natal', 'árvore grande do cruzamento'],
    ['natal-2026-arvore-do-parque', null],
  ];
  for (const [flag, trecho] of DEPOIS) {
    await p.evaluate((f) => window.jogo.setFlag(f), flag);
    await abrirDiario();
    const texto = await lembrete();
    if (trecho) ok(texto?.includes(trecho), `com ${flag}: "${texto?.replace('Natal: próximo passo', '')}"`);
    else ok(texto === null, `com ${flag}: nenhum lembrete (${texto})`);
    if (flag.endsWith('chegada-do-capy') || flag.endsWith('dia-de-natal')) await foto(`diario-${flag.split(':').pop()}`);
    await fecharDiario();
  }

  // O ATALHO `?natal&ate=`: ele marca a fila sem os passos de dentro de casa (a entrega do Tatá) — vale o mais adiantado
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
  await p.goto(new URL('?natal&ate=ceia&cena=villa-lobos', url).href); await pronta();
  await abrirDiario();
  ok((await lembrete())?.includes('mesa de piquenique do Villa Lobos'), `com ?natal&ate=ceia, o lembrete aponta a ceia: "${await lembrete()}"`);
  await fecharDiario();
  await p.goto(new URL('?natal&ate=presentes&cena=villa-lobos', url).href); await pronta();
  await abrirDiario();
  ok((await lembrete())?.includes('Chamar o Papai Noel'), `com ?natal&ate=presentes (a ceia já servida), o Papai Noel: "${await lembrete()}"`);
  await fecharDiario();
  await p.goto(new URL('?natal&ate=dia&cena=villa-lobos', url).href); await pronta();
  await abrirDiario();
  ok((await lembrete())?.includes('árvore grande'), `com ?natal&ate=dia, o lembrete aponta a árvore do parque: "${await lembrete()}"`);
  await fecharDiario();
  await p.goto(new URL('?natal', url).href); await pronta();

  // O AVISO DA ÁRVORE APAGADA: vestiu as roupas e adiou a árvore
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026')); await p.reload(); await pronta();
  await p.evaluate((n) => { for (const f of ['casa-montada', 'ouviu-a-campainha', 'recebeu-do-tata', 'vestiram-os-presentes']) window.jogo.setFlag(n + f); }, N);
  await p.goto(new URL('?natal&cena=casa', url).href); await pronta();
  await p.waitForFunction(() => window.avisos.some((t) => t.includes('árvore da sala ainda está apagada')), null, { timeout: 60000 }).then(() => ok(true, 'a sala avisa que a árvore está apagada'), () => ok(false, 'a sala avisa que a árvore está apagada'));
  ok(!(await p.evaluate(() => window.avisos.some((t) => t.includes('Pelusa')))), '  e não chama o Pelusa (a cortina ainda não abre)');
  await foto('aviso-arvore');

  // O PELUSA ESPERANDO O FLOCO: depois do álbum da Gina, a cortina já aberta
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026')); await p.reload(); await pronta();
  await p.evaluate((fila) => { for (const [f] of fila) if (f && f !== 'presente-pelusa') window.jogo.setFlag('natal:2026:' + f); window.jogo.setFlag('natal:2026:ouviu-a-campainha'); }, FILA);
  await p.goto(new URL('?natal&cena=casa', url).href); await pronta();
  await p.waitForFunction(() => window.avisos.some((t) => t.includes('Pelusa está esperando na janela da sala')), null, { timeout: 60000 }).then(() => ok(true, 'depois da Gina, a sala avisa que o Pelusa espera na janela'), () => ok(false, 'depois da Gina, a sala avisa que o Pelusa espera na janela'));
  ok(!(await p.evaluate(() => window.avisos.some((t) => t.includes('árvore')))), '  e nada da árvore apagada');

  // OS RÓTULOS: a porta da boutique na vez da Estella, a guarita na vez da Gina
  const rotulos = () => p.evaluate(() => window.jogo.current.world.interactables.map((i) => i.label));
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026')); await p.reload(); await pronta();
  await p.evaluate((fila) => { for (const [f] of fila) { if (f === 'presente-estella') break; window.jogo.setFlag('natal:2026:' + f); } }, FILA);
  await p.goto(new URL('?natal&cena=villa-lobos', url).href); await pronta();
  ok((await rotulos()).includes('Levar um presente pra Estella'), 'a porta da boutique: "Levar um presente pra Estella"');
  await p.evaluate(() => window.jogo.setFlag('natal:2026:presente-estella')); await p.reload(); await pronta();
  ok((await rotulos()).includes('Entrar na lojinha'), '  e depois do presente, "Entrar na lojinha" de novo');
  await p.evaluate((fila) => { for (const [f] of fila) { if (f === 'presente-gina') break; if (f) window.jogo.setFlag('natal:2026:' + f); } }, FILA);
  await p.goto(new URL('?natal&cena=clube', url).href); await pronta();
  ok((await rotulos()).includes('Entregar o álbum da Gina'), 'a guarita: "Entregar o álbum da Gina"');
  await p.evaluate(() => window.jogo.setFlag('natal:2026:presente-gina')); await p.reload(); await pronta();
  ok((await rotulos()).includes('Falar com a Gina'), '  e depois do álbum, "Falar com a Gina" de novo');

  await p.goto(url.href); await pronta();
  ok(await p.evaluate((antes) => localStorage.getItem('aristory.save.v1') === antes, saveDeVerdade), 'o save de verdade intacto');
  ok(erros.length === 0, `sem erro de página (${erros.length})`);
} finally {
  await b.close();
}
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
