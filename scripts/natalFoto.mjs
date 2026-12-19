/**
 * A FOTO DA TURMA NA ÁRVORE (`eventos/natal/fotoNaArvore.ts`, `docs/NATAL.md` §5.8), no save de teste do Natal:
 *
 * - a NOITE (`?natal&ate=dia`): com cinco de seis, o dia e nenhum tripé; com a sexta feita, quem acompanha repara
 *   no céu, a noite cai em alguns segundos (o céu escurecendo medido), os postes acendem, o Pietro arma o tripé e
 *   espera com a Valentina, o prompt "A foto da turma na árvore" e o lembrete do diário apontando a foto;
 * - a FOTO (`?natal&ate=foto`, de noite desde o começo): a tomada da arrumação, a turma em três fileiras na frente da
 *   árvore (ninguém em cima de ninguém, todo mundo virado para o tripé, os quatro moradores do parque juntos, a dupla
 *   no meio da frente), o timer piscando, o Pietro correndo para a ponta, a tomada da lente, o "Xiiis!", a foto de
 *   verdade e o flash, o cartão (fotografado), a flag, a memória, a conversa de depois com o "bora pra casa", todo
 *   mundo de volta, o tripé guardado, o lembrete da última noite e o sofá da sala oferecendo a última noite;
 * - o DEPOIS: recarregar o parque continua de noite, sem tripé nem prompt; e um save de antes da foto existir que já
 *   ouviu o "bora pra casa" vai direto para a última noite.
 *
 * Uso: node scripts/natalFoto.mjs /tmp/fa   (CEL=1 no celular em pé; SO=noite|foto|depois)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/fa';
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
  // o E segurado por um quadro inteiro (o parque de noite anda a ~1 quadro por segundo no navegador de teste), e de
  // novo se a cena ainda não pegou o jogador
  for (let i = 0; i < 3; i++) {
    await p.keyboard.down('KeyE');
    await p.waitForTimeout(1500);
    await p.keyboard.up('KeyE');
    const pegou = await p.waitForFunction(() => window.jogo.player.locked || document.querySelector('.dialogue.show'), null, { timeout: 30000 }).then(() => true, () => false);
    if (pegou) return;
  }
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
    }, null, { polling: 250, timeout: 600000 }).then((h) => h.jsonValue());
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
          kalam: document.fonts.check('25px Kalam'), meio: [...px].slice(0, 3) };
      });
      console.log(`   o cartão: aberto=${await p.evaluate(() => window.jogo.ui.memoriasOpen)}`);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(400);
      continue;
    }
    // a máquina de escrever: espera a fala terminar de escrever (a 1 quadro por segundo no navegador de teste)
    await p.waitForFunction(() => window.jogo.ui.typing == null, null, { polling: 300, timeout: 120000 }).catch(() => {});
    await p.waitForTimeout(300);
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


const ceuEscuro = () => p.evaluate(() => { const c = window.jogo.scene.background; return c ? (c.r + c.g + c.b) / 3 : 1; });
const estadoDaFoto = () => p.evaluate(() => { const e = window.jogo.current.world.root.userData.fotoNaArvore; return e ? { noite: e.noite, tripe: e.tripe, fase: e.fase, flash: e.flash, foto: e.foto.length, lugares: e.lugares } : null; });
const QUATRO = () => p.evaluate(() => {
  // as seis da listinha (a turma abaixo): a árvore, a bolinha, a guerra, a cabana da Josefina e a apresentação no lago
  for (const f of ['natal-2026-arvore-do-parque', 'natal-2026-guerra-de-neve', 'natal-2026-guerra-no-campinho', 'natal:dia:curling:pedra-viva', 'natal-2026-show-no-gelo']) window.jogo.setFlag(f);
  for (const id of ['noel', 'corrida', 'irmas', 'gatito', 'fotos', 'tia-liz', 'josefina', 'capy', 'walter']) window.jogo.setFlag(`natal:dia:falou:${id}`);
});

// ------------------------------------------------------------ a noite caindo
if (roda('noite')) {
  await limpo('?natal&ate=dia&cena=villa-lobos');
  const dia = await ceuEscuro();
  ok((await estadoDaFoto())?.noite === 0, 'no dia 25 pela metade, é dia');
  ok(!(await estadoDaFoto())?.tripe, '  e nenhum tripé');
  const luzNaNeve = () => p.evaluate(() => {
    const nomes = ['tinta-dos-postes-na-neve', 'luz-dos-postes-na-neve', 'tinta-das-lanternas-na-neve', 'luz-das-lanternas-na-neve', 'tinta-da-arvore-na-neve', 'luz-da-arvore-na-neve'];
    const achadas = nomes.map((n) => window.jogo.current.world.root.getObjectByName(n)).filter(Boolean);
    return { achadas: achadas.length, acesas: achadas.filter((m) => m.visible && m.material.opacity > 0.05).length, q: window.jogo.current.world.root.userData.luzDaNoiteNoParque?.quantas };
  });
  ok((await luzNaNeve()).acesas === 0, '  e nenhuma luz quente na neve (é dia)');
  ok(!(await rotulos()).includes('A foto da turma na árvore'), '  nem a foto');
  await QUATRO();
  const chamou = await p.waitForFunction(() => document.querySelector('.dialogue.show .text')?.textContent?.includes('Tudo feito'), null, { timeout: 150000 }).then(() => true, () => false);
  ok(chamou, 'com a última feita, quem acompanha repara');
  await foto('noite-1-caindo');
  const falas = [];
  for (let i = 0; i < 3; i++) {
    await p.waitForFunction(() => document.querySelector('.dialogue.show') && window.jogo.ui.typing == null, null, { polling: 300, timeout: 150000 }).catch(() => {});
    await p.waitForTimeout(300);
    falas.push(await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent ?? ''));
    await p.evaluate(() => document.querySelector('.dialogue.show')?.click());
  }
  console.log('   ' + falas.join(' | '));
  ok(falas.some((f) => f.includes('anoitecendo')), '  "já tá anoitecendo"');
  ok(falas.some((f) => f.includes('foto da turma')), '  e a Valentina chamando para a foto');
  await p.waitForFunction(() => window.jogo.current.world.root.userData.fotoNaArvore.noite >= 1, null, { timeout: 600000 });
  const noite = await ceuEscuro();
  ok(noite < dia * 0.5, `a noite caiu (o céu de ${dia.toFixed(2)} para ${noite.toFixed(2)})`);
  ok(await p.evaluate(() => (window.jogo.current.world.root.getObjectByName('luzes-dos-postes')?.userData.luzes?.noite ?? 1) === 1), 'os postes acesos');
  const e = await estadoDaFoto();
  ok(e.tripe, 'o tripé armado');
  const nn = await luzNaNeve();
  ok(nn.acesas === 6 && nn.q?.postes > 5 && nn.q?.lanternas > 5, `a luz quente na neve acesa: os postes, as lanternas da beira e a árvore (${JSON.stringify(nn)})`);
  ok((await rotulos()).includes('A foto da turma na árvore'), 'o prompt da foto');
  const l = await lembrete();
  ok(l?.titulo === 'Natal: a foto da turma', `o lembrete aponta a foto (${l?.titulo})`);
  // a Valentina e o Pietro do lado do tripé (andando até lá: até 40 quadros)
  const q0 = await p.evaluate(() => window.jogo.renderer.info.render.frame);
  await p.waitForFunction((q) => window.jogo.renderer.info.render.frame >= q + 40, q0, { timeout: 150000 });
  const perto = await p.evaluate(() => {
    const r = window.jogo.current.world.root;
    const t = r.getObjectByName('camera-no-tripe').position;
    const d = (n) => { let o = null; r.traverse((x) => { if (x.userData?.peca === n && x.userData?.bicho) o = x; }); return o ? Math.hypot(o.position.x - t.x, o.position.z - t.z) : 99; };
    return { valentina: d('valentina'), pietro: d('pietro') };
  });
  console.log('   do tripé:', JSON.stringify(perto));
  ok(perto.valentina < 2 && perto.pietro < 2, '  a Valentina e o Pietro esperando do lado dele');
  await foto('noite-2-iso');
}

// ------------------------------------------------------------ a foto
if (roda('foto')) {
  await limpo('?natal&ate=foto&cena=villa-lobos');
  ok((await estadoDaFoto())?.noite === 1, 'com o dia feito, o parque já abre de noite');
  ok((await ceuEscuro()) < 0.35, `  o céu escuro (${(await ceuEscuro()).toFixed(2)})`);
  await foto('foto-0-iso');
  // com o show visto e o chocolate ainda não tomado, o Jean-Luc espera no banco do ping pong (`chocolateComOJeanLuc.ts`): a foto leva ele mesmo assim
  const choco = await p.evaluate(() => window.jogo.current.world.root.userData.chocolateComOJeanLuc?.jeanLuc() ?? null);
  console.log(`   o Jean-Luc antes da foto: ${JSON.stringify(choco)}`);
  const t0 = Date.now();
  await usar('A foto da turma na árvore');
  const estados = [];
  const { falas, cartao } = await falasAteOFim('foto', async (texto, n) => {
    const e = await estadoDaFoto();
    estados.push(e.fase);
    if (texto.startsWith('Todo mundo na frente')) {
      const lugares = Object.entries(e.lugares);
      let pior = 99, par = '';
      for (let i = 0; i < lugares.length; i++) for (let j = i + 1; j < lugares.length; j++) {
        const d = Math.hypot(lugares[i][1].x - lugares[j][1].x, lugares[i][1].z - lugares[j][1].z);
        if (d < pior) { pior = d; par = `${lugares[i][0]}~${lugares[j][0]}`; }
      }
      console.log(`   ${lugares.length} na foto; os mais perto: ${par} a ${pior.toFixed(2)}`);
      ok(lugares.length >= 16, `a turma inteira na foto (${lugares.map(([k]) => k).join(', ')})`);
      ok(['mano', 'cookie', 'estella'].every((k) => e.lugares[k]), '  com os moradores do parque');
      if (choco?.copia) ok(!!e.lugares['jean-luc'], '  e o Jean-Luc, que esperava o chocolate no banco');
      ok(pior > 0.45, '  ninguém em cima de ninguém');
    }
    if (texto.startsWith('Xiiis')) ok(e.fase === 'xis', 'o "Xiiis!" na tomada da lente');
  });
  falas.forEach((f) => console.log('   ' + f));
  console.log(`   (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  ok(cartao?.titulo === 'A turma toda', `o cartão da foto (${cartao?.titulo})`);
  ok(cartao && cartao.meio.some((c) => c < 235), `  com a foto (${cartao?.meio})`);
  ok(falas.some((f) => f.includes('Lá vou eu')), 'o Pietro aperta o timer e corre');
  ok(falas.some((f) => f.startsWith('Todo mundo: Xiiis')), 'o "Xiiis!" de todo mundo');
  ok(falas.some((f) => f.includes('Bora pra casa')), 'e no fim, o "bora pra casa"');
  ok(await flag('natal:2026:foto-na-arvore'), 'a flag da foto');
  ok(await p.evaluate(() => window.jogo.temMemoria('natal-2026-foto-da-turma')), 'a memória "A foto da turma"');
  const e = await estadoDaFoto();
  ok(!e.tripe, 'o tripé guardado');
  ok(!(await rotulos()).includes('A foto da turma na árvore'), 'sem o prompt');
  const l = await lembrete();
  ok(l?.titulo === 'Natal: a última noite', `o lembrete aponta a última noite (${l?.titulo})`);
  const devolvidos = await p.evaluate(() => {
    const r = window.jogo.current.world.root;
    const onde = (n) => { let o = null; r.traverse((x) => { if (x.userData?.peca === n && x.userData?.bicho) o = x; }); return o?.position; };
    const m = onde('mano'), c = onde('cookie');
    return { mano: m && [m.x, m.z], cookie: c && [c.x, c.z] };
  });
  console.log('   depois:', JSON.stringify(devolvidos));
  await foto('foto-9-depois');
  await abrir('?natal&cena=casa');
  ok((await rotulos()).includes('A última noite de Natal'), 'a sala oferece a última noite');
}

// ------------------------------------------------------------ o peso do tripé (na tela, de noite, com e sem ele)
if (roda('peso')) {
  await limpo('?natal&ate=foto&cena=villa-lobos');
  const medir = async (visivel) => {
    await p.evaluate((v) => { window.jogo.current.world.root.getObjectByName('camera-no-tripe').visible = v; }, visivel);
    const q = await p.evaluate(() => window.jogo.renderer.info.render.frame);
    await p.waitForFunction((q0) => window.jogo.renderer.info.render.frame >= q0 + 3, q, { timeout: 60000 });
    return p.evaluate(() => ({ calls: window.jogo.renderer.info.render.calls, tri: window.jogo.renderer.info.render.triangles }));
  };
  // a dupla do lado do tripé, para ele estar na tela
  await p.evaluate(() => { const t = window.jogo.current.world.root.getObjectByName('camera-no-tripe'); window.jogo.debugPlace?.(t.position.x + 1.5, t.position.z + 1.5); });
  const sem = await medir(false), com = await medir(true);
  console.log(`   sem o tripé: ${sem.calls} desenhos, ${sem.tri} triângulos; com: ${com.calls}, ${com.tri}`);
  // o tripé é juntado por material (`fundir`): uma malha por cor, e cada uma desenha também na sombra
  const malhas = await p.evaluate(() => { let n = 0; window.jogo.current.world.root.getObjectByName('camera-no-tripe').traverse((o) => { if (o.isMesh) n++; }); return n; });
  ok(malhas <= 14, `o tripé juntado: ${malhas} malhas (+${com.calls - sem.calls} desenhos com a sombra, +${com.tri - sem.tri} triângulos)`);
  await foto('peso-tripe');
}

// ------------------------------------------------------------ depois
if (roda('depois')) {
  await limpo('?natal&ate=noite25&cena=villa-lobos');
  const e = await estadoDaFoto();
  ok(e?.noite === 1 && !e.tripe, 'com a foto feita, o parque de noite e sem tripé');
  ok(!(await rotulos()).includes('A foto da turma na árvore'), '  e sem o prompt');
  await foto('depois-iso');
  // o save de antes da foto existir: o "bora pra casa" já dito
  await limpo('?natal&ate=foto&cena=casa');
  ok(!(await rotulos()).includes('A última noite de Natal'), 'antes da foto, o sofá não oferece a última noite');
  await p.evaluate(() => window.jogo.setFlag('natal:2026:bora-pra-casa'));
  await abrir('?natal&cena=casa');
  ok((await rotulos()).includes('A última noite de Natal'), 'save antigo que já ouviu o "bora pra casa": a última noite');
}

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
