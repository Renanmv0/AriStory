// O CAMINHO DO NATAL até a ceia, do ponto de vista de quem joga (docs/NATAL.md §1.6):
// - o LEMBRETE no topo do diário (J / 📖) diz o próximo passo em cada ponto da fila, com o lugar, e continua depois
//   da ceia até o dia 25 (some depois da árvore grande do parque);
//   sem o `?natal` ele não existe;
// - o CARTÃOZINHO do próximo passo no canto da tela: o mesmo texto, sem abrir o diário, escondido com o diário
//   aberto e numa fala, e no celular fechando numa pílula e abrindo no toque, longe dos botões;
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
  ['a-nossa-vez', 'bilheteria do Cookie'],
  ['presente-cookie', 'bilhete do Cookie'],
  ['presente-mano', 'mesinha do lado da sorveteria'],
  ['presente-estella', 'presente para a Estella'],
  ['presente-josefina', 'estufa do clube'],
  ['presente-noel', 'barraca de sucos do clube'],
  ['presente-capy', 'piscina do clube'],
  ['presente-walter', 'deque'],
  ['presente-gina', 'guarita do portão do clube'],
  ['presente-jean-luc', 'lago do Villa Lobos'],
  ['presente-pelusa', 'janela da sala'],
  ['saco-da-escola', 'saco da turma da escola'],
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

  // o cartãozinho: o texto e se está à vista
  const cartao = () => p.evaluate(() => {
    const c = document.querySelector('.proximo-passo');
    const itens = c.querySelector('.itens');
    return {
      show: c.classList.contains('show'), fechado: c.classList.contains('fechado'), titulo: c.querySelector('b').textContent,
      texto: c.querySelector('.texto').textContent, opacidade: +getComputedStyle(c).opacity,
      itens: itens.hidden ? [] : [...itens.children].map((i) => i.textContent), feitos: itens.querySelectorAll('.feito').length,
    };
  });
  // o cartãozinho segue o diário e a fala a cada QUADRO: espera três quadros de verdade (a sala enfeitada e o parque
  // nevado passam de 700 ms por quadro no navegador de teste) e mais um tico
  const umPouco = async (ms = 700) => {
    // (pelo rAF, e não pela conta de quadros do renderer: com o desenho desligado ela não anda, e cada espera ia ao teto)
    await p.evaluate(() => new Promise((r) => { let n = 0; const f = () => (++n >= 4 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
    await p.waitForTimeout(ms);
  };

  // SEM o Natal (`?semNatal`, desde que ele está ligado no link de sempre): o jogo sem lembrete
  { const sem = new URL(url.href); sem.searchParams.set('semNatal', ''); await p.goto(sem.href); } await pronta();
  const saveDeVerdade = await p.evaluate(() => localStorage.getItem('aristory.save.v1'));
  await abrirDiario();
  ok(await lembrete() === null, 'sem o ?natal, o diário não tem lembrete');
  await fecharDiario();
  await umPouco();
  ok(!(await cartao()).show, 'sem o ?natal, nenhum cartãozinho na tela');

  // COM o ?natal, num save do zero: a fila inteira
  await p.goto(new URL('?natal', url).href); await pronta();
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026')); await p.reload(); await pronta();
  // do zero, o Natal abre no quarto, no pedido do Papita (`scripts/natalPedido.mjs`); feito o pedido, na sala
  ok(await p.evaluate(() => window.jogo.current.def.id) === 'quarto', 'do zero, o Natal abre no quarto (o pedido do Papita no computador)');
  await p.evaluate(() => window.jogo.setFlag('natal:2026:pedido-do-papita'));
  await p.reload(); await pronta();
  ok(await p.evaluate(() => window.jogo.current.def.id) === 'casa', '  e, feito o pedido, na sala com a caixa');
  // O CARTÃOZINHO, logo no começo: o mesmo texto do diário, sem abrir nada
  await umPouco();
  {
    const c = await cartao();
    ok(c.show && c.texto.includes('caixa de enfeites'), `o cartãozinho na tela: "${c.texto}"`);
    await abrirDiario();
    await umPouco(300);
    ok(!(await cartao()).show, '  escondido com o diário aberto');
    await fecharDiario();
    await p.evaluate(() => { window.jogo.say(['Só um teste.']); });
    await p.locator('.dialogue.show').waitFor();
    await umPouco(300);
    ok(!(await cartao()).show, '  escondido durante uma fala');
    // (o primeiro clique pode só terminar de escrever a fala: clica até ela fechar)
    await p.waitForFunction(() => { const d = document.querySelector('.dialogue.show'); d?.click(); return !d; }, null, { polling: 400 });
    await umPouco();
    ok((await cartao()).show, '  e de volta depois dela');
    // as teclas de ajuda somem e o cartão sobe para o canto
    await p.evaluate(() => document.querySelector('.hints').classList.add('hide'));
    await umPouco(500);
    // longe dos botões: nada dele por baixo do menu nem dos botões de girar (no celular)
    const caixas = await p.evaluate(() => {
      const r = (q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return b.width && getComputedStyle(e).display !== 'none' ? b : null; };
      return { c: r('.proximo-passo'), outros: ['.menu-btn', '.girar-btn.esq', '.girar-btn.dir'].map(r).filter(Boolean) };
    });
    const cruza = caixas.outros.some((o) => !(o.left >= caixas.c.right || o.right <= caixas.c.left || o.top >= caixas.c.bottom || o.bottom <= caixas.c.top));
    ok(!cruza, `  o cartão não cruza o menu nem os botões de girar (${Math.round(caixas.c.left)},${Math.round(caixas.c.top)} ${Math.round(caixas.c.width)}×${Math.round(caixas.c.height)})`);
    await foto('cartao-comeco');
  }

  const vistos = [];
  // da decisão na bilheteria ao último presente (docs/NATAL.md §1.8), o passo é a LISTA DE PRESENTES: a conta no
  // título, os dez nomes com o ✓ no diário, e só a conta no cartãozinho do canto
  let naLista = false, dados = 0;
  for (const [flag, trecho] of FILA) {
    await abrirDiario();
    const texto = await lembrete();
    const titulo = naLista && flag !== null ? `Lista de presentes: ${dados} de 10` : 'Natal: próximo passo';
    ok(texto?.includes(titulo) && texto.includes(trecho), `antes de ${flag ?? 'a ceia'}: "${texto?.replace(titulo, `[${titulo}] `)}"`);
    if (naLista && flag !== null) {
      const itens = await p.evaluate(() => [...document.querySelectorAll('.journal .lembrete .itens span')].map((i) => [i.textContent, i.classList.contains('feito')]));
      ok(itens.length === 10 && itens.filter((i) => i[1]).length === dados && itens[0][0].includes('Cookie') && itens[9][0].includes('Pelusa'),
        `  a lista no diário: ${itens.map(([t, f]) => (f ? '✓' : '·') + t.slice(2)).join(' ')}`);
      if (flag === 'presente-cookie' || flag === 'presente-josefina') await foto(`diario-lista-${flag}`);
    }
    ok(!vistos.includes(texto), '  o texto mudou desde o passo anterior');
    vistos.push(texto);
    if (flag === 'presente-josefina' || flag === null) await foto(`diario-${flag ?? 'ceia'}`);
    await fecharDiario();
    if (flag) await p.evaluate((f) => window.jogo.setFlag(f), N + flag);
    if (flag === 'a-nossa-vez') {
      naLista = true;
      // o cartãozinho do canto: a conta no título e o próximo passo, sem as dez linhas
      await umPouco();
      const c = await cartao();
      ok(c.show && c.titulo === 'Lista de presentes: 0 de 10' && c.texto.includes('bilhete do Cookie') && c.itens.length === 0,
        `  o cartãozinho com a lista: "${c.titulo}" / "${c.texto}" / ${c.itens.length} linhas`);
      await foto('cartao-lista');
    }
    if (flag?.startsWith('presente-')) dados++;
    // riscado o Pelusa, a lista acabou: o saco da turma da escola é um passo de sempre
    if (flag === 'presente-pelusa') naLista = false;
  }
  // DEPOIS DA CEIA o lembrete continua até o dia 25 ("depois da ceia, como vou para o dia 25 em si?"), e no dia 25
  // vira uma LISTINHA de seis (a árvore, a turma, a bolinha no par, a guerra, a cabana da Josefina e a apresentação no lago), com o ✓ no que já foi feito
  const TURMA = ['noel', 'corrida', 'irmas', 'gatito', 'fotos', 'tia-liz', 'josefina', 'capy', 'walter'].map((id) => `natal:dia:falou:${id}`);
  const DEPOIS = [
    ['natal:2026:chegada-do-capy', 'Servir o globo do Mano'],
    ['natal:2026:ceia-servida', 'Chamar o Papai Noel'],
    ['natal:2026:presentes-da-escola', 'plaquinha do Villa-Lobos'],
    ['natal:2026:noite-em-casa', 'sofá da sala'],
    ['natal:2026:meia-noite', null],
    ['natal:2026:dia-de-natal', 'árvore grande do cruzamento', 0],
    ['natal-2026-arvore-do-parque', 'cada um da turma', 1],
    [TURMA.slice(0, 4), 'quem falta no parque: a sessão de fotos', 1],
    [TURMA.slice(4), 'jogar no par', 2],
    ['natal-2026-guerra-de-neve', 'campinho de frisbee', 3],
    // as duas que entraram em 2026-12-16, com os nomes do Renan (sem dizer o que tem lá)
    ['natal-2026-guerra-no-campinho', 'construíram uma cabana na beira do rio', 4],
    ['natal:dia:curling:pedra-viva', 'apresentação no lago congelado', 5],
    ['natal-2026-show-no-gelo', 'a turma toda está se juntando em volta da árvore'],   // o dia feito: a foto da turma (fotoNaArvore.ts)
    ['natal:2026:foto-na-arvore', 'A última noite de Natal é em casa, no sofá da sala'],   // e depois da foto, a última noite em casa (fimDoNatal.ts)
  ];
  for (const [flags, trecho, feitos] of DEPOIS) {
    const flag = Array.isArray(flags) ? `${flags.length} conversas` : flags;
    await p.evaluate((fs) => { for (const f of [fs].flat()) window.jogo.setFlag(f); }, flags);
    await abrirDiario();
    const texto = await lembrete();
    if (trecho) ok(texto?.includes(trecho), `com ${flag}: "${texto?.replace('Natal: próximo passo', '')}"`);
    else ok(texto === null, `com ${flag}: nenhum lembrete (${texto})`);
    if (flag.endsWith('chegada-do-capy') || flag.endsWith('dia-de-natal') || flag.endsWith('guerra-de-neve')) await foto(`diario-${flag.split(':').pop()}`);
    await fecharDiario();
    await umPouco();
    const c = await cartao();
    if (trecho) ok(c.show && c.texto.includes(trecho), `  o cartãozinho igual: "${c.texto}"`);
    else ok(!c.show, '  e nenhum cartãozinho');
    if (feitos !== undefined) {
      // (a sétima linha é por fora da conta: os presentes com decoração achados no parque)
      ok(c.titulo === `Dia de Natal: ${feitos} de 6` && c.itens.length === 7 && c.itens[6].includes('Presentes com decoração: 0 de 8') && c.feitos === feitos,
        `  a listinha: "${c.titulo}" · ${c.itens.join(' · ')}`);
      if (flag === 'natal-2026-arvore-do-parque') ok(c.itens[1].includes('(0 de 9)'), '  a turma conta de 0 de 9');
      if (flag === '4 conversas') ok(c.itens[1].includes('(4 de 9)'), `  e conta as conversas: ${c.itens[1]}`);
      const nome = (t) => t.replace(/^[•✓]\s*/, '');
      if (feitos === 4) ok(nome(c.itens[4]) === 'Visite a cabana da Josefina' && nome(c.itens[5]) === 'A apresentação no lago', `  os nomes do Renan: "${c.itens[4]}", "${c.itens[5]}"`);
      if (feitos === 0 || feitos === 3 || feitos === 5) await foto(`cartao-dia-${feitos}`);
    } else if (trecho) ok(c.itens.length === 0, '  sem listinha antes do dia 25');
    if (flag.endsWith('ceia-servida')) {
      await foto('cartao-ceia');
      if (CEL) {
        // no celular ele fecha numa pílula depois de 8 s à vista, e o toque abre de novo
        await p.waitForFunction(() => document.querySelector('.proximo-passo').classList.contains('fechado'), null, { timeout: 20000 })
          .then(() => ok(true, '  no celular, fechou sozinho numa pílula'), () => ok(false, '  no celular, fechou sozinho numa pílula'));
        await foto('cartao-pilula');
        await p.locator('.proximo-passo').tap();
        await umPouco(300);
        ok(!(await cartao()).fechado, '  e o toque abre de novo');
      } else {
        await p.locator('.proximo-passo').click();
        ok((await cartao()).fechado, '  o clique fecha numa pílula');
        await foto('cartao-pilula');
        await p.locator('.proximo-passo').click();
        ok(!(await cartao()).fechado, '  e abre de novo');
      }
    }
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

  // UM SAVE DA ORDEM ANTIGA (até 2026-12-11 o Jean-Luc vinha antes da Gina): o Jean-Luc dado e a Gina não — o
  // lembrete manda à guarita, a guarita oferece o álbum, e a sala ainda não chama o Pelusa
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026')); await p.reload(); await pronta();
  await p.evaluate((fila) => { for (const [f] of fila) { if (f === 'presente-gina') break; if (f) window.jogo.setFlag('natal:2026:' + f); } window.jogo.setFlag('natal:2026:presente-jean-luc'); window.jogo.setFlag('natal:2026:ouviu-a-campainha'); }, FILA);
  await abrirDiario();
  ok((await lembrete())?.includes('álbum da Gina'), `save antigo (Jean-Luc antes da Gina): o lembrete manda à guarita ("${await lembrete()}")`);
  await fecharDiario();
  await p.goto(new URL('?natal&cena=clube', url).href); await pronta();
  ok((await p.evaluate(() => window.jogo.current.world.interactables.map((i) => i.label))).includes('Entregar o álbum da Gina'), '  e a guarita oferece o álbum');
  await p.goto(new URL('?natal&cena=casa', url).href); await pronta();
  await p.waitForTimeout(4000);
  ok(!(await p.evaluate(() => window.avisos.some((t) => t.includes('Pelusa está esperando')))), '  e a sala ainda não chama o Pelusa');

  // O PELUSA ESPERANDO O FLOCO: depois do Jean-Luc (o nono nome), a cortina já aberta
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026')); await p.reload(); await pronta();
  await p.evaluate((fila) => { for (const [f] of fila) if (f && f !== 'presente-pelusa') window.jogo.setFlag('natal:2026:' + f); window.jogo.setFlag('natal:2026:ouviu-a-campainha'); }, FILA);
  await p.goto(new URL('?natal&cena=casa', url).href); await pronta();
  await p.waitForFunction(() => window.avisos.some((t) => t.includes('Pelusa está esperando na janela da sala')), null, { timeout: 60000 }).then(() => ok(true, 'depois do Jean-Luc, a sala avisa que o Pelusa espera na janela'), () => ok(false, 'depois do Jean-Luc, a sala avisa que o Pelusa espera na janela'));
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

  // (sem reabrir o link de sempre: o Natal está ligado nele, e só abrir já grava)
  ok(await p.evaluate((antes) => localStorage.getItem('aristory.save.v1') === antes, saveDeVerdade), 'o save de verdade intacto');
  ok(erros.length === 0, `sem erro de página (${erros.length})`);
} finally {
  await b.close();
}
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
