/**
 * O FIM DO NATAL (`eventos/natal/fimDoNatal.ts`, `docs/NATAL.md` §5.7), no save de teste do Natal:
 *
 * - ANTES: no dia 25 com a listinha pela metade, a casa é a de dia e o sofá é o de sempre;
 * - o PARQUE: com a última coisa do dia feita, quem acompanha chama para casa (uma vez só);
 * - a ÚLTIMA NOITE (`?natal&ate=noite25`): o lembrete "a última noite", a sala de noite com a canção de sininhos,
 *   o sofá oferecendo "A última noite de Natal" e o quarto de noite (a cama ainda a de sempre);
 * - a CENA: os dois de roupa de Natal SEM as botinas, sentados com a manta, a conversa do dia, a foto (a tela de
 *   verdade, com o flash) e o CARTÃO com a mensagem do Renan (o título, a foto lida, a letra Kalam carregada), a
 *   flag e o lembrete "o fim", uma foto em cada fala;
 * - o FIM: a cama do quarto ("Dormir: o fim do Natal"), o "Ainda não" sem mudar nada, dormir, a flag do fim, a
 *   roupa de antes de volta, a memória, a manhã de dia e nenhum lembrete;
 * - o DEPOIS: o Villa-Lobos, o clube e o quintal sem neve e sem enfeite, com a música de sempre, a casa de volta ao
 *   normal (nada de Natal na sala) e os enfeites dela no baú do quintal, um de cada; e o atalho `ate=fim` dando o
 *   mesmo.
 *
 * Uso: node scripts/natalFinal.mjs /tmp/nf   (CEL=1 no celular em pé; SO=antes|parque|cena|fim|depois)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/nf';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO ? process.env.SO.split(',') : null;
const roda = (parte) => !SO || SO.includes(parte);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(180000);
p.on('pageerror', (e) => erros.push(e.message));
const SAVE = 'aristory.save.v1.natal-2026';
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(1500);
};
const limpo = async (q) => {
  await abrir('?natal&cena=quarto');
  await p.evaluate((k) => localStorage.removeItem(k), SAVE);
  await abrir(q);
};
const foto = async (nome) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}.png` });
};
const clima = () => p.evaluate(() => window.jogo.climaDaMusica);
const rotulos = () => p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.enabled !== false).map((i) => i.label));
const flag = (f) => p.evaluate((f) => window.jogo.flag(f), f);
const lembrete = () => p.evaluate(() => { const l = window.jogo.ui?.lembrete?.(); return l ? { titulo: l.titulo, texto: l.texto } : null; });
const roupa = (quem) => p.evaluate((quem) => window.jogo.wearables(quem).filter(Boolean).map((r) => r.id), quem);
const nome = (n) => p.evaluate((n) => !!window.jogo.current.world.root.getObjectByName(n), n);
async function usar(label) {
  await p.evaluate((label) => {
    const it = window.jogo.current.world.interactables.find((i) => i.label === label && i.enabled !== false);
    if (!it) throw Error(label);
    window.jogo.debugPlace(it.x, it.z);
  }, label);
  await p.waitForFunction((label) => window.jogo.hot?.label === label && !window.jogo.transitioning, label);
  await p.keyboard.press('KeyE');
}
async function escolher(nomeDoBotao) {
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  await p.getByRole('button', { name: nomeDoBotao }).click();
}
/** passa as falas até a dupla andar de novo; `aoFalar` vê cada uma, e o cartão (o quadro) é fotografado e fechado */
async function falasAteOFim(prefixo, aoFalar = async () => {}) {
  const falas = [];
  let n = 0;
  let cartao = null;
  for (;;) {
    const r = await p.waitForFunction(() => {
      if (document.querySelector('.memorias.show')) return { cartao: true };
      const d = document.querySelector('.dialogue.show');
      if (d && d.textContent !== window.__ultima) return { fala: true };
      if (!d && !window.jogo.player.locked && !window.jogo.transitioning) return { fim: true };
      return false;
    }, null, { polling: 250 }).then((h) => h.jsonValue());
    if (r.fim) break;
    if (r.cartao) {
      // a foto assim que o véu acaba de entrar (a pintura corre a cada quadro)
      await p.waitForFunction(() => getComputedStyle(document.querySelector('.memorias')).opacity === '1');
      await p.waitForTimeout(400);
      await foto(`${prefixo}-cartao`);
      cartao = await p.evaluate(() => {
        const cv = document.querySelector('.memorias .quadro');
        const c = cv.getContext('2d');
        const px = c.getImageData(Math.floor(cv.width * 0.5), Math.floor(cv.height * 0.33), 1, 1).data;
        return { titulo: document.querySelector('.memorias h2')?.textContent ?? '', legenda: document.querySelector('.memorias .legenda')?.textContent ?? '',
          fecharNaTela: (() => { const r = document.querySelector('.memorias .close').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })(),
          kalam: document.fonts.check('25px Kalam'), meio: [...px].slice(0, 3) };
      });
      console.log(`   o cartão: aberto=${await p.evaluate(() => window.jogo.ui.memoriasOpen)}`);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(400);
      continue;
    }
    await p.waitForTimeout(700);
    // a fala termina de escrever antes de ser lida (num navegador lento, o "Xiiis!" saía pela metade)
    await p.waitForFunction(() => window.jogo.ui?.typing == null, null, { timeout: 30000 }).catch(() => {});
    const fala = await p.evaluate(() => ({ quem: document.querySelector('.dialogue.show .who')?.textContent ?? '', texto: document.querySelector('.dialogue.show .text')?.textContent ?? '' }));
    falas.push(`${fala.quem}: ${fala.texto}`);
    n++;
    await aoFalar(fala.texto, n);
    await foto(`${prefixo}-${String(n).padStart(2, '0')}`);
    await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); window.__ultima = d?.textContent; d?.click(); });
    await p.waitForTimeout(250);
  }
  return { falas, cartao };
}

// ------------------------------------------------------------ antes: o dia 25 pela metade
if (roda('antes')) {
  await limpo('?natal&ate=dia&cena=casa');
  const l = await lembrete();
  ok(l?.titulo?.startsWith('Dia de Natal:'), `no dia 25 pela metade, a listinha (${l?.titulo})`);
  ok((await rotulos()).includes('Sentar no sofá'), 'o sofá é o de sempre');
  ok(!(await rotulos()).includes('A última noite de Natal'), 'e não oferece a última noite');
  ok((await clima()) === 'casa', `a casa de dia, com a música dela (${await clima()})`);
}

// ------------------------------------------------------------ o parque: a última coisa feita chama para a foto da turma (natalFoto.mjs)
if (roda('parque')) {
  await limpo('?natal&ate=dia&cena=villa-lobos');
  await p.evaluate(() => {
    for (const f of ['natal-2026-arvore-do-parque', 'natal-2026-guerra-de-neve', 'natal-2026-guerra-no-campinho', 'natal:dia:curling:pedra-viva']) window.jogo.setFlag(f);
    for (const id of ['noel', 'corrida', 'irmas', 'gatito', 'fotos', 'tia-liz', 'josefina', 'capy', 'walter']) window.jogo.setFlag(`natal:dia:falou:${id}`);
  });
  const q0 = await p.evaluate(() => window.jogo.renderer.info.render.frame);
  await p.waitForFunction((q) => window.jogo.renderer.info.render.frame >= q + 40, q0, { timeout: 150000 });
  ok(!(await p.evaluate(() => !!document.querySelector('.dialogue.show'))), 'com cinco de seis, ninguém chama');
  await p.evaluate(() => window.jogo.setFlag('natal-2026-show-no-gelo'));
  // 1,5 s de relógio do jogo com a dupla solta (o parque no navegador de teste anda a ~1 quadro por segundo)
  const chamou = await p.waitForFunction(() => document.querySelector('.dialogue.show .text')?.textContent?.includes('Tudo feito'), null, { timeout: 150000 }).then(() => true, () => false);
  ok(chamou, 'com a sexta feita (a apresentação no lago), quem acompanha chama para a foto da turma');
  await foto('parque-tudo-feito');
  for (let i = 0; i < 2; i++) { await p.evaluate(() => document.querySelector('.dialogue.show')?.click()); await p.waitForTimeout(500); }
  await abrir('?natal&cena=villa-lobos');
  const q1 = await p.evaluate(() => window.jogo.renderer.info.render.frame);
  await p.waitForFunction((q) => window.jogo.renderer.info.render.frame >= q + 40, q1, { timeout: 150000 });
  ok(!(await p.evaluate(() => !!document.querySelector('.dialogue.show'))), 'e só uma vez (voltando ao parque, nada)');
}

// ------------------------------------------------------------ a última noite
let roupaDeAntes = null;
if (roda('cena') || roda('fim')) {
  await limpo('?natal&ate=noite25&cena=quarto');
  roupaDeAntes = { ari: await roupa('ari'), renan: await roupa('renan') };
  ok((await clima()) === 'noite-de-natal', `o quarto de noite toca a canção de sininhos (${await clima()})`);
  ok((await rotulos()).includes('Deitar na cama') && !(await rotulos()).includes('Dormir: o fim do Natal'), 'antes da foto, a cama é a de sempre');
  await foto('00-quarto-de-noite');
  await abrir('?natal&cena=casa');
  const l = await lembrete();
  ok(l?.titulo === 'Natal: a última noite', `o lembrete aponta a última noite (${l?.titulo}: ${l?.texto})`);
  ok((await clima()) === 'noite-de-natal', `a sala de noite toca a canção de sininhos (${await clima()})`);
  await p.waitForFunction(() => window.jogo.current.world.interactables.some((i) => i.label === 'A última noite de Natal'), null, { timeout: 15000 });
  ok(true, 'o sofá oferece "A última noite de Natal"');
  await p.evaluate(() => window.jogo.debugPlace(1.4, 2.6));
  await p.waitForTimeout(900);
  await foto('01-sala-de-noite');

  await usar('A última noite de Natal');
  await escolher('Daqui a pouco');
  await p.waitForTimeout(600);
  ok(!(await flag('natal:2026:foto-dos-dois')) && !(await p.evaluate(() => window.jogo.player.locked)), 'o "Daqui a pouco" não muda nada');

  await usar('A última noite de Natal');
  await escolher('🎄 Ficar no sofá');
  let manta = false, semBotas = false, flash = false, fotoTam = 0;
  const { falas, cartao } = await falasAteOFim('cena', async (texto) => {
    if (texto.startsWith('Pronto')) {
      manta = await p.evaluate(() => window.jogo.current.world.root.userData.ultimaNoite?.manta === true);
      const a = await roupa('ari'), r = await roupa('renan');
      semBotas = a.includes('casaco-estrela') || a.some((id) => id.includes('estrela'));
      semBotas = semBotas && !a.some((id) => id.includes('botina')) && !r.some((id) => id.includes('botina')) && r.some((id) => id.includes('rena'));
      console.log(`   roupa na cena: ${a.join(',')} | ${r.join(',')}`);
    }
    if (texto.startsWith('Deixa eu ver')) {
      fotoTam = await p.evaluate(() => window.jogo.current.world.root.userData.ultimaNoite?.foto?.length ?? 0);
    }
  });
  // o flash: visto no quadro da foto (o estado fica ligado ~0,7 s depois do "Xiiis!")
  flash = fotoTam > 0;
  falas.forEach((f) => console.log('   ' + f));
  ok(manta, 'a manta no colo dos dois');
  ok(semBotas, 'os dois de roupa de Natal, sem as botinas');
  ok(falas.some((f) => f.includes('Xiiis')), 'o "Xiiis!"');
  ok(fotoTam > 20000, `a foto é a tela de verdade (${fotoTam} caracteres de jpeg)`);
  ok(flash, 'e o flash depois dela');
  ok(!!cartao, 'o cartão abriu');
  ok(cartao?.titulo === 'Feliz Natal', `  com o título (${cartao?.titulo})`);
  ok(cartao?.kalam === true, '  e a letra do Renan carregada (Kalam)');
  ok(cartao && cartao.meio.some((c) => c < 235), `  com a foto no meio (o pixel do meio da polaroid: ${cartao?.meio})`);
  ok(cartao?.fecharNaTela, '  com o "fechar" inteiro na tela');
  ok(falas.findIndex((f) => f.includes('eu choro')) < falas.findIndex((f) => f.includes('Bora dormir')) && falas.some((f) => f.includes('eu choro')), 'o Ari reage ao cartão antes do "bora dormir"');
  ok(await flag('natal:2026:foto-dos-dois'), 'a flag da foto');
  // o cartão no quadro de memórias, para reler, com a foto de verdade guardada neste aparelho
  ok(await p.evaluate(() => Object.keys(localStorage).some((k) => k.endsWith('.nossa-foto') && localStorage.getItem(k).startsWith('data:image/jpeg'))), 'a cópia da foto no aparelho');
  await p.evaluate(() => window.jogo.abrirMemoria('cartao-do-renan'));
  await p.waitForFunction(() => document.querySelector('.memorias.show h2')?.textContent === 'O cartão do Renan', null, { timeout: 10000 }).catch(() => {});
  await p.waitForTimeout(900);
  ok(await p.evaluate(() => document.querySelector('.memorias.show h2')?.textContent === 'O cartão do Renan'), 'o cartão se relê no quadro de memórias');
  await foto('cena-91-cartao-no-quadro');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  const l2 = await lembrete();
  ok(l2?.titulo === 'Natal: o fim', `o lembrete aponta a cama (${l2?.titulo}: ${l2?.texto})`);
  ok((await rotulos()).includes('Sentar no sofá'), 'o sofá volta a ser sofá');
  ok(await p.evaluate(() => !window.jogo.current.world.root.userData.ultimaNoite?.manta), 'sem a manta');
  await foto('cena-90-depois');
  await abrir('?natal&cena=casa');
  ok(!(await rotulos()).includes('A última noite de Natal'), 'recarregando, o sofá não oferece de novo');
  ok((await clima()) === 'noite-de-natal', '  e a sala continua de noite');
}

// ------------------------------------------------------------ o fim: a cama do quarto
if (roda('fim')) {
  await abrir('?natal&cena=quarto');
  ok((await rotulos()).includes('Dormir: o fim do Natal'), 'a cama oferece "Dormir: o fim do Natal"');
  ok(!(await rotulos()).includes('Deitar na cama'), '  no lugar do "Deitar na cama"');
  await usar('Dormir: o fim do Natal');
  await escolher('Ainda não');
  await p.waitForTimeout(600);
  ok(!(await flag('natal:2026:fim')), 'o "Ainda não" não acaba nada');
  await usar('Dormir: o fim do Natal');
  await escolher('Dormir');
  const { falas } = await falasAteOFim('fim');
  falas.forEach((f) => console.log('   ' + f));
  ok(falas.some((f) => f.includes('Boa noite, princeso')), 'o boa noite');
  ok(falas.some((f) => f.includes('Vai pro quintal')), 'de manhã, os enfeites vão para o baú do quintal');
  ok(await flag('natal:2026:fim'), 'a flag do fim do Natal');
  ok(await p.evaluate(() => window.jogo.temMemoria('natal-2026-nosso-primeiro-natal')), 'a memória "Nosso primeiro Natal"');
  const a = await roupa('ari'), r = await roupa('renan');
  ok(JSON.stringify(a) === JSON.stringify(roupaDeAntes.ari) && JSON.stringify(r) === JSON.stringify(roupaDeAntes.renan), `a roupa de antes de volta (${a.join(',')} | ${r.join(',')})`);
  ok((await lembrete()) === null, 'nenhum lembrete do Natal');
  ok((await rotulos()).includes('Deitar na cama'), 'a cama de sempre');
  ok((await clima()) !== 'noite-de-natal', `de manhã, a música de sempre (${await clima()})`);
  await foto('fim-90-manha');
}

// ------------------------------------------------------------ depois: a cidade e a casa sem o Natal, os enfeites no baú
async function depois(prefixo) {
  await abrir('?natal&cena=villa-lobos');
  ok(!(await nome('arvore-de-natal-do-parque')) && !(await nome('flocos-de-neve')) && !(await nome('enfeites-da-beira')), `${prefixo}: o Villa-Lobos sem árvore, sem neve e sem enfeite`);
  ok((await clima()) === 'villa-lobos', `  com a música de sempre (${await clima()})`);
  await foto(`${prefixo}-parque`);
  await abrir('?natal&cena=clube');
  ok(!(await nome('pisca-do-clube')) && !(await nome('vapor-da-piscina')) && !(await nome('flocos-de-neve')), `${prefixo}: o clube de sempre`);
  await abrir('?natal&cena=frente-da-casa');
  ok(!(await nome('flocos-de-neve')), `${prefixo}: o quintal sem neve`);
  const noBau = await p.evaluate(() => window.jogo.decoracoes().filter((d) => d.id.startsWith('quintal-natal-') && !d.posta).map((d) => d.id));
  ok(noBau.length === 8, `${prefixo}: os 8 enfeites da casa no baú do quintal (${noBau.length})`);
  await abrir('?natal&cena=casa');
  const natalNaSala = await p.evaluate(() => {
    const achados = [];
    window.jogo.current.world.root.traverse((o) => { if (/natal|pinheiro|casa-enfeitada|guirlanda|meia-de-natal|bico-de-papagaio|casinha-de-biscoito/.test(o.name + ' ' + (o.userData?.peca ?? ''))) achados.push(o.name || o.userData.peca); });
    const pontos = window.jogo.current.world.interactables.filter((i) => /natal|perto:/.test(i.id ?? '')).map((i) => i.id);
    return { achados, pontos };
  });
  ok(natalNaSala.achados.length === 0 && natalNaSala.pontos.length === 0, `${prefixo}: a casa de volta ao normal, sem nada de Natal (${[...natalNaSala.achados, ...natalNaSala.pontos].join(', ') || 'nada'})`);
  ok((await clima()) === 'casa', `  de dia, com a música da casa (${await clima()})`);
  await foto(`${prefixo}-casa`);
}
if (roda('depois')) {
  if (roda('fim')) await depois('depois');
  await limpo('?natal&ate=fim&cena=casa');
  await depois('atalho');
}

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
