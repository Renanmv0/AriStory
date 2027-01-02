/**
 * O PEDIDO DO PAPITA, a abertura do Natal (`eventos/natal/pedidoDeNatal.ts`, `docs/NATAL.md` §1.0), no save de
 * teste do Natal (`?natal`, do zero):
 *
 * - o jogo abre no QUARTO do Ari (e não na sala), e a cena roda sozinha: o Ari sentado na cadeira da escrivaninha,
 *   o Renan de pé do lado, a câmera de cena;
 * - a tela do monitor é a vitrine de Natal do Papita, e a setinha marca o que o Ari escolhe a cada fala ("esse, esse
 *   e esse": três; depois mais três; a árvore; as pelúcias — os oito), e o "Pedido feito!";
 * - nenhuma janela do computador abre (o painel da área de trabalho continua fechado);
 * - as falas na ordem, a campainha, a flag, a memória "O carrinho de Natal", e a casa: a dupla na sala, com a caixa
 *   de enfeites e o gatilho "Montar o Natal juntos" — dali em diante, a montagem de sempre (`natalMontagem.mjs`);
 * - recarregar abre na sala (a cena não repete), sem o `?natal` o quarto de sempre, e o save de verdade intacto;
 * - jogando com o Renan (T antes), o Ari continua na cadeira e o Renan de pé.
 *
 * Uso: node scripts/natalPedido.mjs /tmp/pd   (CEL=1 no celular em pé; SO=cena|renan|fora)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/pd';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO;
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(120000);
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const SAVE = 'aristory.save.v1.natal-2026';
const pronta = () => p.waitForFunction(() => window.jogo?.current?.world && !window.jogo.transitioning);
const abrir = async (q) => { await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' }); await pronta(); };
const foto = async (nome) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}${CEL ? '-cel' : ''}.png` });
};
const H = (k) => p.evaluate((k) => {
  const h = window.jogo.current.world.root.userData.pedidoDeNatal;
  if (!h) return null;
  if (k === 'compras') return { escolhidos: [...h.tela.compras.escolhidos], pedido: h.tela.compras.pedido, estado: h.tela.estado, tomada: h.estado.tomada };
  return h.estado.tomada;
}, k);
/** a próxima fala aberta, já escrita inteira: quem fala e o texto */
const proximaFala = async () => {
  await p.waitForFunction(() => document.querySelector('.dialogue.show') && !window.jogo.transitioning, null, { timeout: 30000 });
  // a máquina de escrever acabou (com a máquina cheia, "o texto parou de crescer" lia a fala pela metade)
  await p.waitForFunction(() => document.querySelector('.dialogue.show .text')?.textContent && window.jogo.ui.typing == null, null, { timeout: 60000 });
  return p.evaluate(() => {
    const d = document.querySelector('.dialogue.show');
    return { quem: d.querySelector('.who')?.textContent?.trim() ?? '', texto: d.querySelector('.text')?.textContent?.trim() ?? '' };
  });
};
/** fecha a fala (já escrita inteira) e espera ela sumir ou trocar */
const fecharFala = async () => {
  const antes = await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent);
  await p.evaluate(() => document.querySelector('.dialogue.show')?.click());
  await p.waitForFunction((t) => !document.querySelector('.dialogue.show') || document.querySelector('.dialogue.show .text').textContent !== t, antes, { timeout: 5000 }).catch(() => {});
};
/** a pessoa (e a pose) de cada um agora */
const dupla = () => p.evaluate(() => {
  const g = window.jogo;
  const pos = (o) => { const v = o.getWorldPosition(new o.position.constructor()); return { x: +v.x.toFixed(2), y: +v.y.toFixed(2), z: +v.z.toFixed(2) }; };
  const ariJoga = g.playerId() === 'ari';
  const ari = ariJoga ? g.player : g.parceiro, renan = ariJoga ? g.parceiro : g.player;
  return { ari: pos(ari.object), renan: pos(renan.object), ariCarro: ari.rig.noCarro, renanCarro: renan.rig.noCarro, camera: !!g.camOmbro };
});

const FALAS = [
  ['Ari', 'quero esse, esse e esse', [1, 2, 3], 'fala-1-esse-esse-e-esse'],
  ['Renan', 'Só três?', null, null],
  ['Ari', 'Esse… esse… e esse também', [1, 2, 3, 4, 5, 6], 'fala-3-mais-tres'],
  ['Renan', 'E a árvore', null, 'fala-4-de-lado'],
  ['Ari', 'A árvore! Claro', null, null],
  ['Renan', 'turma inteira em pelúcia', [0, 1, 2, 3, 4, 5, 6], 'fala-6-a-arvore'],
  ['Ari', 'Eu quero todos', null, null],
  ['Renan', 'coisinha minha', 'pedido', 'fala-8-pedido-feito'],
  ['Ari', 'curiosidade', null, null],
  ['Campainha', 'Dlim-dom', null, 'fala-10-campainha'],
  ['Ari', 'Já?!', null, null],
  ['Renan', 'Bora abrir lá na sala', null, null],
];

const cena = async (comoRenan) => {
  const sufixo = comoRenan ? '-renan' : '';
  // o save de verdade não pode ganhar nada
  await abrir('/?semNatal');
  await p.evaluate(() => window.jogo.setFlag('sentinela-pedido'));
  const normal = await p.evaluate(() => localStorage.getItem('aristory.save.v1'));
  await p.evaluate((k) => localStorage.removeItem(k), SAVE);
  await abrir('?natal');
  ok(await p.evaluate(() => window.jogo.current.def.id) === 'quarto', `${sufixo || 'o Ari'}: o Natal do zero abre no quarto do Ari`);
  if (comoRenan) {
    // troca antes de a cena começar (ela espera ~1 s)
    await p.evaluate(() => window.jogo.swapCharacters());
  }
  ok(await p.evaluate(() => !!window.jogo.current.world.root.userData.pedidoDeNatal), '  a cena do pedido está montada');
  // o GATILHO: nada começa sozinho — o "plim" da notificação, e ela piscando no monitor
  await p.waitForTimeout(2500);
  const antes = await p.evaluate(() => {
    const g = window.jogo, w = g.current.world, h = w.root.userData.pedidoDeNatal;
    return { dialogo: !!document.querySelector('.dialogue.show'), camera: !!g.camOmbro, travado: g.player.locked,
      aviso: h.tela.aviso, estado: h.tela.estado, toast: document.body.innerText.includes('notificação do Papita'),
      gatilho: !!w.interactables.find((i) => i.id === 'natal:pedido')?.enabled };
  });
  ok(!antes.dialogo && !antes.camera && !antes.travado, `  a cena NÃO começa sozinha (${JSON.stringify(antes)})`);
  ok(antes.aviso && antes.estado === 'area-de-trabalho' && antes.gatilho, '  a notificação do Papita piscando no monitor, e o prompt no computador');
  ok(antes.toast, '  o aviso "Plim! Uma notificação do Papita…"');
  // a dupla vai até o computador: o prompt é o do Natal (por cima do "Usar o computador")
  // (de perto, a dupla longe do monitor: o balão da notificação e a bolinha no ícone)
  await p.evaluate(() => {
    const g = window.jogo, V = g.player.object.position.constructor;
    g.debugPlace?.(0.6, 3.2, -Math.PI / 2);
    g.setCameraOmbro(new V(-2.1, 1.35, 2.05), new V(-3.65, 1.08, 2.0), 40);
  });
  await p.waitForTimeout(700);
  await foto('00-notificacao' + sufixo);
  await p.evaluate(() => { window.jogo.setCameraOmbro(null); window.jogo.debugPlace?.(-2.0, 2.0, -Math.PI / 2); });
  await p.waitForTimeout(400);
  await p.waitForFunction(() => window.jogo.current.world.interactables.find((i) => i.id === 'natal:pedido')?.available, null, { timeout: 8000 });
  const prompt = await p.evaluate(() => document.querySelector('.prompt')?.textContent ?? document.querySelector('[class*=prompt]')?.textContent ?? '');
  ok(prompt.includes('Ver a notificação'), `  o prompt no computador: "${prompt.trim()}"`);
  await foto('00-prompt' + sufixo);
  if (CEL) await p.locator('.action-btn').tap(); else await p.keyboard.press('KeyE');
  // a notificação não tranca o computador: dá para ver ela ou só usar a área de trabalho
  const opcao = p.locator('.escolhas button', { hasText: 'Ver a notificação' });
  await opcao.waitFor(); ok(await p.locator('.escolhas button', { hasText: 'Usar o computador' }).count() === 1, '  e o computador de sempre continua à mão');
  await opcao.click();
  let n = 0;
  for (const [quem, trecho, marcados, nomeFoto] of FALAS) {
    const f = await proximaFala();
    ok(f.texto.includes(trecho) && f.quem.includes(quem), `  ${++n}. ${f.quem}: "${f.texto}"`);
    if (n === 1) {
      const d = await dupla();
      ok(d.camera, '  a câmera de cena');
      ok(d.ariCarro === 'dirigindo' && !d.renanCarro, `  o Ari sentado com as mãos no teclado, o Renan de pé (${JSON.stringify(d)})`);
      ok(Math.hypot(d.ari.x + 2.71, d.ari.z - 2.0) < 0.1, '  o Ari na cadeira da escrivaninha');
      ok(Math.hypot(d.renan.x + 2.85, d.renan.z - 0.95) < 0.1, '  o Renan de pé do lado, perto da janela');
      ok(await p.evaluate(() => !document.querySelector('.computador.show, .area-de-trabalho.show, .painel-do-computador.show')), '  nenhuma janela do computador aberta');
    }
    // a setinha termina de marcar o que a fala diz
    if (marcados) {
      await p.waitForFunction(() => !window.jogo.current.world.root.userData.pedidoDeNatal.tela.compras.andando, null, { timeout: 15000 });
      await p.waitForTimeout(250);
      const c = await H('compras');
      if (marcados === 'pedido') ok(c.pedido && c.escolhidos.length === 8, `  o "Pedido feito!" na tela, com os oito (${JSON.stringify(c)})`);
      else ok(JSON.stringify([...c.escolhidos].sort()) === JSON.stringify(marcados), `  marcados na tela: ${JSON.stringify(c.escolhidos)} (tomada ${c.tomada})`);
    }
    if (nomeFoto) await foto(nomeFoto + sufixo);
    await fecharFala();
  }
  // a troca para a sala
  await p.waitForFunction(() => window.jogo.current.def.id === 'casa' && !window.jogo.transitioning, null, { timeout: 20000 });
  await pronta();
  await p.waitForTimeout(800);
  const sala = await p.evaluate(() => {
    const g = window.jogo, w = g.current.world;
    const it = w.interactables.find((i) => i.id === 'natal:montar');
    return {
      flag: g.flag('natal:2026:pedido-do-papita'),
      memoria: g.save?.data?.memorias?.includes?.('natal-2026-pedido-do-papita') ?? JSON.stringify(localStorage.getItem('aristory.save.v1.natal-2026')).includes('natal-2026-pedido-do-papita'),
      caixa: !!w.root.getObjectByName('caixa-de-enfeites')?.visible,
      gatilho: !!it?.enabled,
      camera: !!g.camOmbro,
      travado: g.player.locked,
      noCarro: [g.player.rig.noCarro, g.parceiro.rig.noCarro],
    };
  });
  ok(sala.flag && sala.memoria, '  a flag e a memória "O carrinho de Natal"');
  ok(sala.caixa && sala.gatilho, '  na sala: a caixa de enfeites com o "Montar o Natal juntos"');
  ok(!sala.camera && !sala.travado && !sala.noCarro[0] && !sala.noCarro[1], `  a isométrica de volta, a dupla solta e de pé (${JSON.stringify(sala)})`);
  await foto('sala-com-a-caixa' + sufixo);
  // recarregar: a cena não repete
  await abrir('?natal');
  ok(await p.evaluate(() => window.jogo.current.def.id) === 'casa', '  recarregar abre na sala (a cena não repete)');
  await abrir('?natal&cena=quarto');
  await p.waitForTimeout(2000);
  ok(await p.evaluate(() => !window.jogo.current.world.root.userData.pedidoDeNatal && !document.querySelector('.dialogue.show')), '  e o quarto, depois, sem a cena');
  await abrir('/?semNatal');
  ok(await p.evaluate(() => localStorage.getItem('aristory.save.v1')) === normal, '  o save de verdade intacto');
};

if (!SO || SO === 'cena') await cena(false);
if (!SO || SO === 'renan') await cena(true);
if (!SO || SO === 'fora') {
  // sem o ?natal: o quarto de sempre, sem cena
  await abrir('?semNatal&cena=quarto');
  await p.waitForTimeout(2200);
  ok(await p.evaluate(() => !window.jogo.current.world.root.userData.pedidoDeNatal && !window.jogo.camOmbro && !document.querySelector('.dialogue.show')),
    'sem o ?natal: o quarto de sempre, sem a cena');
}

ok(erros.length === 0, `sem erros no console${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
