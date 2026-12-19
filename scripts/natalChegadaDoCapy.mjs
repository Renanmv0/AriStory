/**
 * A CHEGADA DO CAPY DE MOTO NA CEIA DE NATAL (`eventos/natal/chegadaDoCapy.ts`, `docs/NATAL.md` §2.0), no save de
 * teste do Natal (`?natal&ate=ceia&cena=ceia-de-natal`):
 *
 * - ela toca SOZINHA na primeira vez que a dupla chega à ceia: o Capy sentado some da mesa, a dupla fica de pé na
 *   frente da festa, presa, e a câmera é a da cena;
 * - o PRELÚDIO (`preludioDaChegada.ts`), plano por plano: o bosque nevado, os dois drifts deitando a moto um
 *   para cada lado (no segundo, o zoom no Capy em câmera lenta), o grampo, o giro visto de cima com o rastro na neve, a empinada e a reta até a alameda — e o
 *   bosque sumindo na emenda;
 * - plano por plano, com o relógio da cena parado para a foto (o gancho `parar`): o farol na alameda, a moto
 *   enfeitada correndo, a lanterna, a derrapagem de lado (a moto deitada e a neve espirrando), o voo (o Capy fora
 *   da moto, lá no alto), o mergulho (de cabeça no montinho, o montinho furado), a saída de costas, a sacudida e o
 *   "tudo bem";
 * - as falas na ordem (a Josefina preocupada, o Flynn e o Rocco achando daora, o Capy, quem joga e o Capy);
 * - no fim: a flag, a memória "De capacete, sempre", a moto estacionada com o capacete no banco, o montinho com o
 *   buraco, a marca da derrapagem, o Capy de volta à mesa, a dupla solta e a isométrica de volta, e o "Rever";
 * - recarregar não toca de novo; o "Rever a chegada do Capy" toca tudo outra vez sem memória nova;
 * - o save de verdade (`aristory.save.v1`) não ganha nada.
 *
 * Uso: node scripts/natalChegadaDoCapy.mjs /tmp/cc   (CEL=1 no celular em pé; SEM_FOTOS=1 só as contas)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/cc';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const FOTOS = process.env.SEM_FOTOS !== '1';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(300000);
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const H = 'window.jogo.current.world.root.userData.chegadaDoCapy';
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
};
const foto = async (nome) => {
  if (!FOTOS) return;
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}.png` });
};
/** o relógio da cena para em `em` (e espera chegar lá) */
const pararEm = async (em) => {
  await p.evaluate(`${H}.parar(${em})`);
  await p.waitForFunction(`${H}.relogio() >= ${em} - 1e-6`);
  await p.waitForTimeout(250);
};
/** o mundo naquele instante */
const medir = () => p.evaluate(() => {
  const g = window.jogo, raiz = g.current.world.root, h = raiz.userData.chegadaDoCapy;
  const capyNaMesa = raiz.getObjectByName('ceia-capy');
  const estacionada = raiz.getObjectByName('moto-de-natal-estacionada');
  const furado = raiz.getObjectByName('montinho-furado');
  const marca = raiz.getObjectByName('marca-da-derrapagem');
  // a moto que anda e o Capy dela: o grupo da moto com o piloto (a peça "moto-do-capy" que não é a estacionada)
  let andando = null, capy = null;
  raiz.traverse((o) => {
    if (o.userData?.peca === 'moto-do-capy' && o !== estacionada) andando = o;
  });
  // o Capy que voa: o da moto que anda enquanto está nela, e depois o que pulou dela (fora da moto estacionada)
  capy = raiz.getObjectByName('capy-da-chegada') ?? null;
  const V = raiz.position.constructor;
  const naTela = (o) => { if (!o) return null; const q = o.getWorldPosition(new V()).project(g.camOmbro ?? g.iso.camera); return Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && q.z < 1; };
  const pos = (o) => { if (!o) return null; const q = o.getWorldPosition(new V()); return [q.x, q.y, q.z]; };
  return {
    tocando: h.tocando(), plano: h.plano(), C: h.relogio(), marcos: h.marcos,
    capyNaMesa: capyNaMesa?.visible ?? null,
    estacionada: estacionada?.visible ?? null,
    capaceteNoBanco: !!estacionada?.getObjectByName('capacete-no-banco')?.visible,
    furado: furado?.visible ?? null,
    marca: marca?.visible ?? null,
    andando: !!andando, motoNaTela: naTela(andando), motoDeita: andando ? andando.rotation.z : null,
    motoEmpina: andando ? andando.rotation.x : null,
    bosque: raiz.getObjectByName('bosque-da-chegada')?.visible ?? null,
    marcaDoPreludio: raiz.getObjectByName('marca-do-preludio')?.geometry?.drawRange?.count ?? null,
    capy: pos(capy), capyNaTela: naTela(capy),
    preso: g.player.locked, camera: !!g.camOmbro,
    dupla: [g.player.object.visible, g.parceiro.object.visible],
    flag: g.flag('natal:2026:chegada-do-capy'), memoria: g.temMemoria('natal-2026-chegada-do-capy'),
    rever: g.current.world.interactables.find((i) => i.label === 'Rever a chegada do Capy')?.enabled ?? null,
  };
});

// ------------------------------------------------------------ do zero, chegando à ceia
await abrir('?natal&cena=quarto');
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
const saveDeVerdade = await p.evaluate(() => localStorage.getItem('aristory.save.v1'));
// o relógio para logo no começo, antes da primeira foto
await p.addInitScript(() => {
  const t = setInterval(() => { const h = window.jogo?.current?.world?.root?.userData?.chegadaDoCapy; if (h) { h.parar(h.marcos.C_INI + .05); clearInterval(t); } }, 2);
});
await abrir('?natal&ate=ceia&cena=ceia-de-natal');
await p.waitForFunction(`${H}?.tocando()`);
let m = await medir();
const K = m.marcos;
ok(m.tocando, 'a chegada toca sozinha na primeira vez na ceia');
ok(m.capyNaMesa === false, 'o Capy sentado sumiu da mesa (ele ainda está chegando)');
ok(m.preso && m.camera, 'a dupla presa e a câmera da cena');
ok(m.estacionada === false && m.furado === false && m.marca === false, 'nada do depois: nem moto estacionada, nem buraco, nem marca');

/*
 * O PRELÚDIO (`eventos/natal/preludioDaChegada.ts`): antes da alameda, o Capy atravessa o bosque nevado dando
 * drifts — duas costuras entre pinheiros, o grampo em volta do pinheiro enfeitado, o giro de 360° no lugar, a
 * empinada e a reta até a alameda. Ele emenda na cena de sempre em C = −0,6, onde o bosque some.
 */
const PRELUDIO = [
  [K.C_INI + .05, 'bosque', 'o bosque nevado, a moto ainda escondida'],
  [K.C_CAMINHO + .5, 'bosque', 'a moto aparecendo entre os pinheiros'],
  [K.C_DRIFT_1, 'drift', 'o primeiro drift, deitada para um lado'],
  [K.C_ZOOM + .25, 'zoom', 'o zoom começando, a câmera na frente dele'],
  [K.C_DRIFT_2, 'zoom', 'o segundo, deitada para o outro: o zoom no Capy, em câmera lenta'],
  [K.C_GRAMPO + .5, 'grampo', 'entrando no grampo do pinheiro enfeitado'],
  [K.C_APICE, 'grampo', 'o ápice do grampo, de lado'],
  [K.C_GIRO + .5, 'giro', 'o giro no lugar, visto de cima'],
  [K.C_GIRO + 1.15, 'giro', 'o giro, meia volta depois'],
  [K.C_EMPINADA, 'empinada', 'a empinada saindo do giro'],
  [K.C_EMPINADA + 1.2, 'perseguicao', 'atrás dela, a caminho da alameda'],
  [K.C_EMENDA - .2, 'perseguicao', 'a reta que emenda na alameda'],
];
let deitas = [];
for (const [i, [em, plano, oque]] of PRELUDIO.entries()) {
  await pararEm(em);
  m = await medir();
  // no zoom, quem tem que estar no quadro é o Capy (fechado nele, a base da moto sai por baixo)
  const noQuadro = plano === 'zoom' ? m.capyNaTela : m.motoNaTela;
  ok(m.plano === plano && m.bosque === true && noQuadro, `${em.toFixed(2)}: ${oque} (plano ${m.plano}, bosque ${m.bosque}, ${plano === 'zoom' ? 'Capy' : 'moto'} no quadro ${noQuadro})`);
  await foto(`p${String(i).padStart(2, '0')}-${plano}`);
  if (i === 2 || i === 4) deitas.push(m.motoDeita);
  if (i === 4) ok(m.capyNaTela, 'no zoom, o Capy no meio do quadro');
  if (i === 7) ok(m.marcaDoPreludio > 0, `o rastro dos pneus desenhado na neve (${m.marcaDoPreludio} vértices)`);
  if (i === 9) ok(m.motoEmpina < -.2, `a roda da frente no ar (${m.motoEmpina.toFixed(2)} rad)`);
}
ok(deitas.length === 2 && Math.abs(deitas[0]) > .4 && Math.abs(deitas[1]) > .4 && Math.sign(deitas[0]) !== Math.sign(deitas[1]),
  `os dois drifts deitam a moto, um para cada lado (${deitas.map((d) => d.toFixed(2)).join(' e ')})`);
ok(m.estacionada === false && m.furado === false && m.marca === false && m.capyNaMesa === false, 'no prelúdio, nada do depois e o Capy fora da mesa');

const PLANOS = [
  [-.3, 'longe', 'o farol lá longe, na alameda'],
  [.9, 'longe', 'chegando pela alameda'],
  [1.7, 'lado', 'a moto enfeitada correndo, de lado'],
  [2.3, 'lanterna', 'passando pelas lanternas'],
  [2.8, 'derrapagem', 'a derrapagem: a moto de lado'],
  [3.15, 'derrapagem', 'a neve espirrando'],
  [K.C_SALTO + .25, 'voo', 'o Capy sai voando'],
  [K.C_SALTO + .55, 'voo', 'no alto'],
  [K.C_IMPACTO + .4, 'pof', 'de cabeça no montinho'],
  [K.C_IMPACTO + 1.2, 'montinho', 'esperneando'],
];
for (const [i, [em, plano, oque]] of PLANOS.entries()) {
  await pararEm(em);
  m = await medir();
  ok(m.plano === plano, `${em.toFixed(2)}: ${oque} (plano ${m.plano})`);
  await foto(`${String(i).padStart(2, '0')}-${plano}`);
  if (i === 0) ok(m.bosque === false, 'da emenda em diante o bosque do prelúdio sumiu (a cena de sempre)');
  if (i === 2) ok(m.motoNaTela && m.capyNaTela, 'a moto e o Capy no quadro');
  if (i === 4) ok(m.motoDeita < -.7, `deitada na derrapagem (${m.motoDeita.toFixed(2)} rad)`);
  if (i === 7) ok(m.capy && m.capy[1] > 1.8 && m.capyNaTela, `o Capy no ar, no quadro (${m.capy?.[1].toFixed(2)} m)`);
  if (i === 8) ok(m.furado === true && m.capy && Math.hypot(m.capy[0] + 6.2, m.capy[2] - 2.5) < 1.4, `o montinho furado e o Capy dentro dele, pelo buraco do lado (${m.furado}, ${m.capy?.map((x) => x.toFixed(2))})`);
}
ok(m.dupla.every(Boolean), 'a dupla continua em cena');
// a turma de pé da ceia viva (NATAL.md §1.5) volta à mesa enquanto a chegada toca: nenhum plano ganha gente nova
const turmaNaMesa = () => p.evaluate(() => window.jogo.current.world.root.userData.turmaDePe?.naMesa() ?? null);
ok(await turmaNaMesa() === true, 'durante a chegada, a turma toda na mesa (ninguém de pé nos planos)');

// ------------------------------------------------------------ as falas
await p.evaluate(`${H}.parar(null)`);
const ditas = [];
const ESPERADAS = ['Josefina', 'Flynn', 'Rocco', 'Capy', 'Capy', null, 'Capy'];
let saiu = false;
while (await p.evaluate(`${H}.tocando()`)) {
  const d = p.locator('.dialogue.show');
  if (await d.count()) {
    const quem = (await d.locator('.who').innerText().catch(() => '')).trim();
    const plano = await p.evaluate(`${H}.plano()`);
    ditas.push(quem);
    await p.waitForTimeout(600);
    // a fala termina de escrever antes do clique (num navegador lento, o primeiro clique só completava o texto, e a
    // mesma fala era contada duas vezes)
    await p.waitForFunction(() => window.jogo.ui?.typing == null, null, { timeout: 30000 }).catch(() => {});
    await foto(`f${ditas.length}-${plano}`);
    await d.click();
    await p.waitForTimeout(300);
  } else {
    const C = await p.evaluate(`${H}.relogio()`);
    if (!saiu && C > K.C_SAI && C < K.C_SAI + .3) {
      saiu = true;
      for (const [em, nome] of [[K.C_SAI + .45, 'saindo'], [K.C_SACODE + .5, 'sacudindo'], [K.C_TUDO_BEM + .45, 'tudo-bem']]) {
        await pararEm(em);
        const q = await medir();
        ok(q.plano === nome, `${em.toFixed(2)}: ${nome} (plano ${q.plano})`);
        if (nome !== 'saindo') ok(q.capy && Math.abs(q.capy[1]) < .15 && Math.hypot(q.capy[0] + 4.6, q.capy[2] - 4.5) < .3 && q.capyNaTela, `de pé no chão, fora do montinho, no quadro (${q.capy?.map((x) => x.toFixed(2))})`);
        await foto(`s-${nome}`);
      }
      await p.evaluate(`${H}.parar(null)`);
    }
    await p.waitForTimeout(80);
  }
}
const nomeDeQuemJoga = await p.evaluate(() => window.jogo.playerName());
ok(ditas.length === ESPERADAS.length && ESPERADAS.every((q, i) => (q ?? nomeDeQuemJoga) === ditas[i]), `as falas na ordem (${ditas.join(', ')})`);
ok(saiu, 'o Capy sai do montinho entre as falas');

// ------------------------------------------------------------ o depois
await p.waitForFunction(() => !window.jogo.player.locked);
await p.waitForTimeout(800);
m = await medir();
ok(m.flag && m.memoria, 'a flag e a memória "De capacete, sempre"');
ok(m.estacionada && m.capaceteNoBanco && m.furado && m.marca, 'a moto estacionada (capacete no banco), o buraco no montinho e a marca no chão');
ok(m.capyNaMesa === true && !m.andando, 'o Capy de volta à mesa, e a moto que anda saiu de cena');
ok(!m.preso && !m.camera, 'a dupla solta e a isométrica de volta');
ok(await turmaNaMesa() === false, 'depois da chegada, quem fica de pé volta ao posto');
ok(m.rever === true, 'o "Rever a chegada do Capy" aparece');
await foto('90-depois');
const peso = await p.evaluate(() => window.jogo.renderer.info.render);
console.log(`   peso na isométrica de volta: ${peso.calls} desenhos, ${peso.triangles} triângulos`);

// ------------------------------------------------------------ recarregar
await abrir('?natal&cena=ceia-de-natal');
await p.waitForTimeout(1500);
m = await medir();
ok(!m.tocando && !m.preso, 'recarregando, a chegada não toca de novo');
ok(m.estacionada && m.furado && m.capyNaMesa, 'recarregando: a moto, o buraco e o Capy na mesa');
await p.evaluate(() => {
  const g = window.jogo, it = g.current.world.interactables.find((i) => i.label === 'Rever a chegada do Capy');
  g.debugPlace(it.x, it.z);
});
await p.waitForFunction(() => window.jogo.hot?.label === 'Rever a chegada do Capy');
await foto('91-rever');
await p.evaluate(`${H}.ritmo.vezes = 4`);
if (CEL) await p.locator('.action-btn').tap(); else await p.keyboard.press('KeyE');
await p.waitForFunction(`${H}.tocando()`);
// o relógio parado pelo script do começo (que roda de novo a cada página aberta) é solto aqui
await p.evaluate(`${H}.parar(null)`);
ok(true, 'o "Rever" toca tudo de novo');
for (const fim = Date.now() + 180000; await p.evaluate(`${H}.tocando()`);) {
  if (Date.now() > fim) {
    console.log('   travou no Rever:', await p.evaluate(`JSON.stringify({ plano: ${H}.plano(), relogio: ${H}.relogio(), fala: document.querySelector('.dialogue')?.className, quem: document.querySelector('.dialogue .who')?.textContent })`));
    await foto('92-travou'); break;
  }
  const d = p.locator('.dialogue.show');
  if (await d.count()) { await d.click(); await p.waitForTimeout(250); } else await p.waitForTimeout(80);
}
await p.waitForFunction(() => !window.jogo.player.locked);
m = await medir();
ok(m.estacionada && m.capyNaMesa && !m.camera, 'depois do "Rever", tudo no lugar outra vez');
const memorias = await p.evaluate(() => window.jogo.save?.memorias?.filter?.((x) => x === 'natal-2026-chegada-do-capy').length ?? 1);
ok(memorias <= 1, 'sem memória repetida');
ok(await p.evaluate((antes) => localStorage.getItem('aristory.save.v1') === antes, saveDeVerdade), 'o save de verdade intacto');
ok(erros.length === 0, `sem erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\nA chegada do Capy OK');
