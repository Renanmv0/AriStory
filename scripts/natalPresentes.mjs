/**
 * A NOITE DOS PRESENTES NA CEIA DE NATAL (`eventos/natal/noiteDosPresentes.ts`,
 * `docs/NATAL.md` §2), no save de teste do Natal (`?natal&ate=presentes`):
 *
 * - a CENA: o "Chamar o Papai Noel" depois do brinde, a cadeira vazia, a
 *   ENTRADA do Noel pela árvore (`entradaDoNoel.ts`, NATAL.md §2.1: o relógio
 *   dela parado em cada momento, com foto — as luzes baixando e a estrela
 *   piscando, a espiada, entalado nos galhos com o saco, a árvore balançando,
 *   o voo, sentado tonto e o "Ho, ho, ho!" com o leque e o confete —, e
 *   depois tudo desfeito: a luz de volta, a árvore e a estrela no lugar, as
 *   peças da cena fora), o palco, os quatro
 *   lotes de presentes (a Tia Liz, as três irmãs, o Flynn e o Rocco, a
 *   Valentina e o Pietro) e o caderno da Estella — uma foto em cada fala;
 * - o DEPOIS: as flags, a memória, os presentes pousados nas mesas (medidos no
 *   tampo), o Noel sentado de Papai Noel, recarregar e tudo continuar;
 * - o CADERNO: a tecla C abre, "Aqui agora" com a turma da ceia, vestir o
 *   Natal na Luna troca na hora (a malha muda), recarregar e ela continua; o
 *   Escape fecha; e o celular (o 📒).
 *
 * Uso: node scripts/natalPresentes.mjs /tmp/np   (SO=cena|caderno|celular; CEL=1 a cena no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/np';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const SO = process.env.SO;
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
let p;
async function nova(cel = false) {
  if (p) await p.context().close();
  const ctx = await browser.newContext(cel ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
  p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => erros.push(e.message));
}
async function abrir(query) {
  await p.goto(new URL(query, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(1500);
}
const foto = async (nome) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}.png` });
};
async function usar(label) {
  await p.evaluate((label) => {
    const g = window.jogo;
    const it = g.current.world.interactables.find((i) => i.label === label);
    if (!it) throw Error(label + ' | ' + g.current.world.interactables.map((i) => i.label).join(', '));
    g.debugPlace(it.x, it.z);
  }, label);
  await p.waitForFunction((label) => window.jogo.hot?.label === label && !window.jogo.transitioning, label);
  await p.keyboard.press('KeyE');
}
async function escolher(nome) {
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  await p.getByRole('button', { name: nome }).click();
}
/** passa as falas, tirando uma foto em cada uma nova; devolve os textos */
async function assistir(prefixo) {
  const vistas = [];
  for (;;) {
    const estado = await p.waitForFunction((n) => {
      const d = document.querySelector('.dialogue.show');
      if (d && d.textContent !== window.__ultima) return { fala: d.querySelector('.text')?.textContent ?? '', quem: d.querySelector('.who')?.textContent ?? '' };
      if (!d && !window.jogo.player.locked) return { fim: true };
      return false;
    }, vistas.length, { polling: 200 }).then((h) => h.jsonValue());
    if (estado.fim) return vistas;
    // espera o texto terminar de escrever
    await p.waitForTimeout(900);
    const atual = await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent ?? '');
    vistas.push(`${estado.quem}: ${atual}`);
    await foto(`${prefixo}-${String(vistas.length).padStart(2, '0')}`);
    await p.evaluate(() => {
      const d = document.querySelector('.dialogue.show');
      window.__ultima = d?.textContent;
      d?.click();
    });
    await p.waitForTimeout(250);
    await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); if (d && d.textContent === window.__ultima) d.click(); });
  }
}
const medir = () => p.evaluate(() => {
  const raiz = window.jogo.current.world.root;
  const noel = raiz.getObjectByName('ceia-noel');
  const mesas = raiz.getObjectByName('presentes-nas-mesas');
  let minY = Infinity, maxY = -Infinity, n = 0;
  mesas?.updateWorldMatrix(true, true);
  mesas?.traverse((m) => {
    if (!m.isMesh) return;
    n++;
    const pos = m.geometry.getAttribute('position');
    const v = new (raiz.position.constructor)();
    for (let i = 0; i < pos.count; i += 3) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y); }
  });
  return {
    noelLook: noel?.userData.figurino?.look ?? 'de-sempre',
    noelVisivel: !!noel?.visible,
    noelY: noel?.position.y,
    mesas: !!mesas, malhas: n, minY, maxY,
    flags: ['natal:2026:presentes-da-escola', 'natal:2026:caderno-de-figurinos', 'figurino:noel:papai-noel'].map((f) => window.jogo.flag(f)),
    memoria: window.jogo.temMemoria('natal-2026-papai-noel'),
    calls: window.jogo.renderer.info.render.calls,
  };
});

if (!SO || SO === 'cena') {
  await nova(!!process.env.CEL);
  await abrir('?natal&cena=quarto');
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
  await abrir('?natal&ate=presentes&cena=ceia-de-natal');
  ok(await p.evaluate(() => window.jogo.current.def.id === 'ceia-de-natal'), 'a ceia abre pelo atalho ?natal&ate=presentes');
  await p.evaluate(() => window.jogo.debugPlace(0, 3.2));
  await p.waitForTimeout(800);
  await foto('00-antes');
  let m = await medir();
  ok(!m.mesas && m.noelLook === 'de-sempre' && !m.noelVisivel, 'antes da noite: nada nas mesas, e a cadeira do Noel vazia (ele só aparece quando chamam o Papai Noel)');
  ok(m.flags.every((f) => !f), 'antes da noite: nenhuma flag da noite');
  console.log('   desenhos por quadro antes:', m.calls);
  await usar('Chamar o Papai Noel');
  await escolher('🎅 Chamar o Papai Noel');
  // ---- a ENTRADA, momento por momento (o relógio dela para antes de passar a primeira fala)
  await p.waitForFunction(() => document.querySelector('.dialogue.show')?.textContent.includes('Cadê ele'));
  await p.waitForTimeout(900);
  const luzDaFesta = await p.evaluate(() => window.jogo.hemi.intensity);
  const cade = await p.evaluate(() => `${document.querySelector('.dialogue.show .who')?.textContent}: ${document.querySelector('.dialogue.show .text')?.textContent}`);
  await foto('cena-00-cade');
  const MOMENTOS = [
    [1.6, 'a-show'], [3.4, 'b-espiada'], [5.25, 'c-entalado'], [6.25, 'd-balanca'], [7.6, 'e-voo'], [9.6, 'f-tonto'], [11.7, 'g-ho'],
  ];
  await p.evaluate((q) => { const h = window.jogo.current.world.root.userData.entradaDoNoel; h.parar(q); h.ritmo.vezes = 4; }, MOMENTOS[0][0]);
  await p.evaluate(() => { window.__ultima = document.querySelector('.dialogue.show')?.textContent; document.querySelector('.dialogue.show').click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); if (d?.textContent.includes('Cadê')) d.click(); });
  const naEntrada = {};
  for (const [q, nome] of MOMENTOS) {
    await p.evaluate((q) => window.jogo.current.world.root.userData.entradaDoNoel.parar(q), q);
    await p.waitForFunction((q) => Math.abs(window.jogo.current.world.root.userData.entradaDoNoel.relogio() - q) < 1e-6, q);
    await p.waitForTimeout(250);
    naEntrada[nome] = await p.evaluate(() => {
      const g = window.jogo, raiz = g.current.world.root, h = raiz.userData.entradaDoNoel;
      const arvore = raiz.getObjectByName('arvore-do-noel'), estrela = raiz.getObjectByName('estrela-da-arvore-do-noel');
      const cf = raiz.getObjectByName('confete-do-noel');
      return { plano: h.plano(), noel: h.noel(), luz: g.hemi.intensity, giro: 2 * Math.acos(Math.min(1, Math.abs(arvore.quaternion.w))), estrela: estrela.scale.x, confete: !!cf?.visible };
    });
    console.log(`   ${nome} (${q}):`, JSON.stringify(naEntrada[nome]));
    await foto(`entrada-${nome}`);
  }
  const E = naEntrada;
  ok(E['a-show'].plano === 'show' && !E['a-show'].noel.visivel && E['a-show'].luz < luzDaFesta * .4 && E['a-show'].estrela > 1.3,
    `o show: as luzes da festa baixam (${E['a-show'].luz.toFixed(2)} de ${luzDaFesta.toFixed(2)}), a estrela pisca (${E['a-show'].estrela.toFixed(2)}) e o Noel ainda não apareceu`);
  ok(E['b-espiada'].noel.visivel, 'ele espia de trás da árvore');
  ok(E['c-entalado'].plano === 'entalado' && E['c-entalado'].noel.cena === 'entalado', 'entalado nos galhos, de perto');
  ok(E['d-balanca'].plano === 'arvore-balanca' && E['d-balanca'].giro > .02, `a árvore inteira balança com o puxão (${E['d-balanca'].giro.toFixed(3)} rad)`);
  ok(E['e-voo'].noel.cena === 'voando' && E['e-voo'].noel.y > .9, `escapa voando (y ${E['e-voo'].noel.y.toFixed(2)})`);
  ok(E['f-tonto'].noel.cena === 'tonto' && E['f-tonto'].noel.y < .5, 'cai sentado, tonto');
  ok(E['g-ho'].plano === 'ho-ho-ho' && E['g-ho'].confete && E['g-ho'].luz > E['a-show'].luz, 'o "Ho, ho, ho!" de pé, com o confete e as luzes subindo');
  await p.evaluate(() => window.jogo.current.world.root.userData.entradaDoNoel.parar(null));
  await p.waitForFunction(() => document.querySelector('.dialogue.show')?.textContent.includes('Ho, ho, ho! Feliz'));
  await p.waitForTimeout(900);
  const ho = await p.evaluate(() => `${document.querySelector('.dialogue.show .who')?.textContent}: ${document.querySelector('.dialogue.show .text')?.textContent}`);
  await foto('cena-00-ho');
  // ---- a CAMINHADA até o palco, com a câmera indo junto: em cada ponto, nada entre a câmera e ele
  await p.evaluate(() => { window.__ultima = document.querySelector('.dialogue.show')?.textContent; document.querySelector('.dialogue.show').click(); });
  const PONTOS = [[-5.05, -0.35, '1-barraquinha'], [-4.7, 1.3, '2-do-lado-da-moto'], [-4.6, 3.7, '3-atras-da-moto'], [-2.4, 3.55, '4-chegando'], [-1.95, 1.62, '5-palco']];
  for (const [x, z, nome] of PONTOS) {
    // a cada quadro, o Noel não pode estar DENTRO de um colisor (a moto, a mesa, a barraquinha, o montinho)
    await p.waitForFunction(([x, z]) => {
      const mundo = window.jogo.current.world, n = mundo.root.getObjectByName('ceia-noel');
      const q = n.getWorldPosition(new (n.position.constructor)());
      for (const c of mundo.colliders) {
        let dentro;
        if (c.kind === 'circle') dentro = Math.hypot(q.x - c.x, q.z - c.z) < c.r;
        else { const dx = q.x - c.x, dz = q.z - c.z, co = Math.cos(-(c.rot ?? 0)), se = Math.sin(-(c.rot ?? 0)); dentro = Math.abs(dx * co - dz * se) < c.hw && Math.abs(dx * se + dz * co) < c.hd; }
        if (dentro) (window.__atravessou ??= []).push(`${c.kind}@${c.x.toFixed(2)},${c.z.toFixed(2)}`);
      }
      return Math.hypot(q.x - x, q.z - z) < 0.45;
    }, [x, z], { polling: 'raf' });
    const tapa = await p.evaluate(() => {
      const g = window.jogo, raiz = g.current.world.root, n = raiz.getObjectByName('ceia-noel');
      const cam = g.camOmbro ?? g.iso.camera, V = n.position.constructor;
      const de = cam.getWorldPosition(new V()), alvo = n.getWorldPosition(new V()); alvo.y += 0.55;
      const dir = alvo.clone().sub(de); const dist = dir.length(); dir.normalize();
      const R = new g.apontador.raio.constructor(de, dir, 0.05, dist - 0.45); R.camera = cam;
      const doNoel = (o) => { for (let a = o; a; a = a.parent) if (a === n || a.name === 'saco-de-presentes') return true; return false; };
      const naTela = alvo.clone().project(cam);
      const tapa = R.intersectObject(raiz, true)
        .filter((i) => i.object.visible && !i.object.isSprite && !i.object.isPoints && i.object.material && !i.object.material.transparent && !doNoel(i.object))
        .slice(0, 3).map((i) => `${i.object.name || i.object.parent?.name || '?'}@${i.distance.toFixed(2)}`);
      return { tapa, naTela: [naTela.x, naTela.y].map((c) => +c.toFixed(2)) };
    });
    ok(!tapa.tapa.length && tapa.naTela.every((c) => Math.abs(c) < 0.6),
      `a caminhada, ${nome}: a câmera vai junto, ele no meio da tela (${tapa.naTela}) e nada entre ela e o Noel (${tapa.tapa.join(', ') || 'livre'})`);
    await foto(`caminhada-${nome}`);
  }
  const atravessou = await p.evaluate(() => [...new Set(window.__atravessou ?? [])]);
  ok(!atravessou.length, `a caminhada não atravessa nada: dá a volta na moto do Capy (${atravessou.join(' ') || 'nenhum colisor'})`);
  await p.waitForTimeout(500);
  await foto('caminhada-6-saco');
  const falas = [cade, ho, ...(await assistir('cena'))];
  const desfeito = await p.evaluate(() => {
    const raiz = window.jogo.current.world.root;
    const arvore = raiz.getObjectByName('arvore-do-noel'), estrela = raiz.getObjectByName('estrela-da-arvore-do-noel');
    return { luz: window.jogo.hemi.intensity, giro: 2 * Math.acos(Math.min(1, Math.abs(arvore.quaternion.w))), estrela: estrela.scale.x, pecas: ['pivo-do-noel', 'confete-do-noel'].filter((n) => raiz.getObjectByName(n)) };
  });
  ok(Math.abs(desfeito.luz - luzDaFesta) < .01 && desfeito.giro < 1e-4 && Math.abs(desfeito.estrela - 1) < 1e-4 && !desfeito.pecas.length,
    `depois da entrada: a luz da festa de volta (${desfeito.luz.toFixed(2)}), a árvore e a estrela no lugar, e as peças da cena fora (${desfeito.pecas.join(', ') || 'nenhuma'})`);
  falas.forEach((f) => console.log('   ' + f));
  ok(falas.length >= 14, `a noite tem as falas todas (${falas.length})`);
  await p.waitForTimeout(800);
  m = await medir();
  ok(m.flags.every(Boolean), 'depois: as flags da noite, do caderno e do look do Noel');
  ok(m.memoria, 'a memória "O saco do Papai Noel" entrou no diário');
  ok(m.mesas && m.malhas > 0, `os presentes ficaram nas mesas (${m.malhas} malhas)`);
  ok(m.minY > 0.6 - 0.004 && m.maxY < 0.8, `os presentes pousam no tampo (de ${m.minY.toFixed(3)} a ${m.maxY.toFixed(3)})`);
  ok(m.noelLook === 'papai-noel' && m.noelVisivel && Math.abs(m.noelY - 0.635) < 0.02, `o Noel voltou para a cadeira de Papai Noel (y ${m.noelY?.toFixed(3)})`);
  ok(await p.evaluate(() => !window.jogo.current.world.root.getObjectByName('saco-de-presentes')), 'o saco e os embrulhos saíram de cena');
  // a turma da escola volta a dormir: um só de cada, o de fundo, à vista
  const turma = await p.evaluate(() => ['luna', 'sol', 'estrella', 'flynn', 'rocco', 'valentina', 'pietro'].map((id) => {
    const achados = [];
    window.jogo.current.world.root.traverse((o) => { if (o.name === 'ceia-' + id) achados.push(o); });
    return `${id}:${achados.length}:${achados.every((o) => o.visible && o.userData.fundo)}`;
  }));
  ok(turma.every((t) => t.endsWith(':1:true')), `a turma da escola volta a ser fundo, um de cada e à vista (${turma.join(' ')})`);
  await p.evaluate(() => window.jogo.debugPlace(0, 3.2));
  await p.waitForTimeout(1200);
  m = await medir();
  await foto('90-depois');
  console.log('   desenhos por quadro depois, na mesma vista:', m.calls);
  await abrir('?natal&cena=ceia-de-natal');
  const r = await medir();
  ok(r.mesas && r.noelLook === 'papai-noel', 'recarregando: os presentes nas mesas e o Noel de Papai Noel');
  ok(await p.evaluate(() => window.jogo.current.world.interactables.some((i) => i.label === 'Rever o brinde da turma')), 'a mesa volta a oferecer o brinde');
  await p.evaluate(() => window.jogo.debugPlace(0, 3.2));
  await p.waitForTimeout(800);
  await foto('91-recarregado');
}

if (!SO || SO === 'caderno') {
  await nova();
  await abrir('?natal&cena=ceia-de-natal');
  if (!(await p.evaluate(() => window.jogo.flag('natal:2026:caderno-de-figurinos')))) {
    await p.evaluate(() => { localStorage.removeItem('aristory.save.v1.natal-2026'); });
    await abrir('?natal&ate=presentes&cena=ceia-de-natal');
    await p.evaluate(() => { window.jogo.setFlag('natal:2026:caderno-de-figurinos'); });
    await abrir('?natal&cena=ceia-de-natal');
  }
  await p.evaluate(() => window.jogo.debugPlace(-3.5, -2.0));
  await p.waitForTimeout(600);
  await p.keyboard.press('KeyC');
  await p.waitForSelector('.caderno-de-figurinos.show');
  ok(true, 'a tecla C abre o caderno');
  const aqui = await p.$$eval('.caderno-de-figurinos .pessoa.aqui b', (e) => e.map((x) => x.textContent));
  ok(aqui.includes('Mano') && aqui.includes('Noel') && aqui.includes('Tia Liz'), `"Aqui agora" tem a turma viva da ceia (${aqui.join(', ')})`);
  await foto('c1-caderno');
  const antes = await p.evaluate(() => { let n = 0; window.jogo.current.world.root.getObjectByName('ceia-mano').traverse(() => n++); return n; });
  await p.click('.caderno-de-figurinos [data-quem="mano"][data-look="natal"]');
  await p.waitForTimeout(400);
  const depois = await p.evaluate(() => { let n = 0; window.jogo.current.world.root.getObjectByName('ceia-mano').traverse(() => n++); return n; });
  ok(depois > antes, `vestir o Natal no Mano troca na hora (${antes} → ${depois} objetos)`);
  ok(await p.evaluate(() => window.jogo.flag('figurino:mano:natal')), 'e fica guardado no save');
  await p.evaluate(() => { const V = window.jogo.current.world.root.position.constructor; const l = window.jogo.current.world.root.getObjectByName('ceia-mano').position; window.jogo.setCameraOmbro(new V(l.x + 0.3, 1.55, l.z + 1.5), new V(l.x, 1.05, l.z), 40); });
  await p.waitForTimeout(300);
  await foto('c2-mano-de-natal');
  await p.keyboard.press('Escape');
  const fechou = await p.waitForFunction(() => !document.querySelector('.caderno-de-figurinos.show'), null, { timeout: 8000 }).then(() => true, () => false);
  ok(fechou, 'o Escape fecha o caderno');
  await p.evaluate(() => window.jogo.setCameraOmbro(null));
  await abrir('?natal&cena=ceia-de-natal');
  ok(await p.evaluate(() => window.jogo.current.world.root.getObjectByName('ceia-mano').userData.figurino?.look === 'natal'), 'recarregando, o Mano continua de Natal');
  await p.keyboard.press('KeyC');
  await p.waitForSelector('.caderno-de-figurinos.show');
  await p.click('.caderno-de-figurinos [data-quem="mano"][data-look="de-sempre"]');
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => !window.jogo.flag('figurino:mano:natal') && !window.jogo.current.world.root.getObjectByName('ceia-mano').userData.figurino), '"De sempre" tira a roupa e a flag');
  await p.keyboard.press('KeyC');
}

if (!SO || SO === 'celular') {
  await nova(true);
  await abrir('?natal&cena=ceia-de-natal');
  if (!(await p.evaluate(() => window.jogo.flag('natal:2026:caderno-de-figurinos')))) {
    await abrir('?natal&ate=presentes&cena=ceia-de-natal');
    await p.evaluate(() => window.jogo.setFlag('natal:2026:caderno-de-figurinos'));
    await abrir('?natal&cena=ceia-de-natal');
  }
  const tem = await p.evaluate(() => window.jogo.flag('natal:2026:caderno-de-figurinos'));
  if (tem) {
    ok(await p.isVisible('.caderno-touch'), 'no celular, o 📒 aparece');
    await p.tap('.caderno-touch');
    await p.waitForSelector('.caderno-de-figurinos.show');
    await foto('m1-caderno-no-celular');
    const caixa = await p.$eval('.caderno-de-figurinos .caderno', (e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; });
    ok(caixa[0] > caixa[2] * 0.4 && caixa[1] <= caixa[2], `a gaveta fica na metade de baixo (${caixa.map(Math.round).join(', ')})`);
    await p.tap('.caderno-de-figurinos .fechar');
    ok(await p.waitForFunction(() => !document.querySelector('.caderno-de-figurinos.show'), null, { timeout: 8000 }).then(() => true, () => false), 'o ✕ fecha');
  } else console.log('   (o celular precisa do caderno: rode antes SO=cena)');
}

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
