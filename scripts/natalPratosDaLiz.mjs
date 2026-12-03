/**
 * OS PRATOS DA TIA LIZ NA CEIA DE NATAL (`eventos/natal/pratosDaTiaLiz.ts`,
 * `scenes/ceiaDeNatal.ts`), no save de teste do Natal (`?natal`):
 *
 * - a MESA: o pan de jamón e a tres leches pousados no tampo da mesa da
 *   família dela (nada abaixo do tampo, nada fora dele), sem prato da mesa por
 *   baixo, e a Tia Liz viva (não fundida como fundo);
 * - as fotos de PERTO dos dois pratos e dela com os dois;
 * - a TRES LECHES: a conversa, a espátula levando o primeiro pedaço ao
 *   pratinho (medido: ele sai do buraco e pousa no prato), a flag e a memória;
 * - o PAN DE JAMÓN: a conversa com a uva-passa;
 * - RECARREGAR: o pedaço continua no pratinho, e a conversa da tres leches
 *   não serve outro.
 *
 * Uso: node scripts/natalPratosDaLiz.mjs /tmp/liz   (CEL=1 no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/liz';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 860 } });
p.setDefaultTimeout(60000);
p.on('pageerror', (e) => erros.push(e.message));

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
    if (!it) throw Error(label);
    g.debugPlace(it.x, it.z);
  }, label);
  await p.waitForFunction((label) => window.jogo.hot?.label === label && !window.jogo.transitioning, label);
  await p.keyboard.press('KeyE');
}
async function passarAte(texto) {
  await p.waitForFunction((t) => {
    const d = document.querySelector('.dialogue.show');
    if (!d) return false;
    if (d.textContent.includes(t)) return true;
    d.click();
    return false;
  }, texto, { polling: 250 });
  await p.waitForTimeout(700);
}
async function terminar() {
  await p.waitForFunction(() => {
    const d = document.querySelector('.dialogue.show');
    if (d) { d.click(); return false; }
    return !window.jogo.player.locked;
  }, undefined, { polling: 300 });
}
async function escolher(nome) {
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  await p.getByRole('button', { name: nome }).click();
}
/** a caixa no mundo de uma peça pela etiqueta, e onde está o pedaço */
const medir = () => p.evaluate(() => {
  const raiz = window.jogo.current.world.root;
  const achar = (peca) => { let r = null; raiz.traverse((o) => { if (o.userData.peca === peca) r = o; }); return r; };
  const bbox = (o) => {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    o.updateWorldMatrix(true, true);
    o.traverse((m) => {
      if (!m.isMesh || !m.geometry?.attributes?.position) return;
      const pos = m.geometry.attributes.position;
      const v = { x: 0, y: 0, z: 0 };
      for (let i = 0; i < pos.count; i += Math.max(1, Math.floor(pos.count / 400))) {
        const e = m.matrixWorld.elements;
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        v.x = e[0] * x + e[4] * y + e[8] * z + e[12];
        v.y = e[1] * x + e[5] * y + e[9] * z + e[13];
        v.z = e[2] * x + e[6] * y + e[10] * z + e[14];
        min[0] = Math.min(min[0], v.x); min[1] = Math.min(min[1], v.y); min[2] = Math.min(min[2], v.z);
        max[0] = Math.max(max[0], v.x); max[1] = Math.max(max[1], v.y); max[2] = Math.max(max[2], v.z);
      }
    });
    return { min, max };
  };
  const bolo = achar('tres-leches-de-natal');
  const pao = achar('pan-de-jamon');
  const pedaco = bolo?.getObjectByName('pedaco');
  const wp = pedaco ? pedaco.getWorldPosition(pedaco.position.clone()) : null;
  const liz = raiz.getObjectByName('ceia-tializ');
  return {
    bolo: bolo ? bbox(bolo) : null,
    pao: pao ? bbox(pao) : null,
    pedacoLocal: pedaco ? [pedaco.position.x, pedaco.position.y, pedaco.position.z] : null,
    pedacoMundo: wp ? [wp.x, wp.y, wp.z] : null,
    lizViva: !!liz?.userData.bicho,
    lizPos: liz ? [liz.position.x, liz.position.z] : null,
  };
});
/** câmera de perto: `alvo` e o deslocamento da câmera */
const olhar = (alvo, d) => p.evaluate(([a, d]) => {
  const V = window.jogo.current.world.root.position.constructor;
  window.jogo.setCameraOmbro(new V(a[0] + d[0], a[1] + d[1], a[2] + d[2]), new V(...a), 40);
}, [alvo, d]);

// ------------------------------------------------------------ chegar na ceia
await abrir('?natal&cena=quarto');
await p.evaluate(() => { window.jogo.setFlag('natal:2026:presente-pelusa'); window.jogo.setFlag('natal:2026:chegada-do-capy'); });
await abrir('?natal&cena=ceia-de-natal');
ok(await p.evaluate(() => window.jogo.current.def.id === 'ceia-de-natal'), 'a ceia abre no save de teste do Natal');
let m = await medir();
ok(!!m.bolo && !!m.pao, 'a tres leches e o pan de jamón estão na cena');
ok(m.lizViva, 'a Tia Liz está viva na mesa (não virou fundo)');
const TAMPO = 0.603;
ok(m.bolo && m.bolo.min[1] > TAMPO - 0.004 && m.bolo.min[1] < TAMPO + 0.02, `a travessa pousa no tampo (pé em ${m.bolo?.min[1].toFixed(3)})`);
ok(m.pao && m.pao.min[1] > TAMPO - 0.004 && m.pao.min[1] < TAMPO + 0.02, `a tábua pousa no tampo (pé em ${m.pao?.min[1].toFixed(3)})`);
// o tampo da mesa da frente à esquerda: x de −5,575 a −0,325, z de −3,695 a −2,905
const dentro = (b) => b.min[0] > -5.575 && b.max[0] < -0.325 && b.min[2] > -3.695 && b.max[2] < -2.905;
ok(m.bolo && dentro(m.bolo), `a tres leches cabe no tampo (x ${m.bolo?.min[0].toFixed(2)}…${m.bolo?.max[0].toFixed(2)}, z ${m.bolo?.min[2].toFixed(2)}…${m.bolo?.max[2].toFixed(2)})`);
ok(m.pao && dentro(m.pao), `o pan de jamón cabe no tampo (x ${m.pao?.min[0].toFixed(2)}…${m.pao?.max[0].toFixed(2)}, z ${m.pao?.min[2].toFixed(2)}…${m.pao?.max[2].toFixed(2)})`);
ok(m.bolo && m.pao && m.bolo.max[0] < m.pao.min[0], 'um prato não entra no outro');
ok(m.lizPos && m.bolo.max[0] > m.lizPos[0] - 0.3 && m.pao.min[0] < m.lizPos[0] + 0.3, 'os dois ficam na frente da Tia Liz, um de cada lado');
await foto('ceia');

// ------------------------------------------------------------ de perto
const meio = (b) => [(b.min[0] + b.max[0]) / 2, b.min[1] + 0.06, (b.min[2] + b.max[2]) / 2];
await olhar(meio(m.bolo), [0.05, 0.42, 0.62]);
await foto('tres-leches-de-perto');
await olhar(meio(m.bolo), [0.55, 0.22, 0.42]);
await foto('tres-leches-de-lado');
await olhar(meio(m.pao), [-0.05, 0.38, 0.62]);
await foto('pan-de-jamon-de-perto');
await olhar(meio(m.pao), [0.55, 0.16, 0.35]);
await foto('pan-de-jamon-o-corte');
await olhar([m.lizPos[0], 0.85, m.lizPos[1] + 0.3], [0.15, 0.55, 2.4]);
await foto('tia-liz-com-os-pratos');
await p.evaluate(() => window.jogo.setCameraOmbro(null));

// ------------------------------------------------------------ a tres leches
const antes = m.pedacoLocal;
await usar('Provar os pratos da Tia Liz');
await escolher('🍰 A tres leches');
await passarAte('Guardei o primeiro pedaço');
await foto('conversa-tia-liz');
await passarAte('O pão de ló passa');
await foto('conversa-o-bolo');
await passarAte('bolo que chora');
await foto('conversa-o-pedaco-servido');
m = await medir();
const andou = Math.hypot(m.pedacoLocal[0] - antes[0], m.pedacoLocal[2] - antes[2]);
ok(andou > 0.15, `o pedaço saiu do buraco e foi para o pratinho (andou ${andou.toFixed(2)} m)`);
ok(m.pedacoMundo[1] > TAMPO && m.pedacoMundo[1] < TAMPO + 0.03, `o pedaço pousa no pratinho (y ${m.pedacoMundo[1].toFixed(3)})`);
await terminar();
ok(await p.evaluate(() => window.jogo.flag('natal:2026:tres-leches-servida')), 'a flag do primeiro pedaço ficou');
ok(await p.evaluate(() => window.jogo.temMemoria('natal-2026-tres-leches')),
  'a memória "Bolo que chora" entrou no diário');

// ------------------------------------------------------------ o pan de jamón
await usar('Provar os pratos da Tia Liz');
await escolher('🥖 O pan de jamón');
await passarAte('A massa é enrolada');
await foto('conversa-o-pan-de-jamon');
await passarAte('Uva-passa no pão de presunto');
await passarAte('finjo que não vi');
await terminar();
ok(true, 'a conversa do pan de jamón vai até o fim');

// ------------------------------------------------------------ recarregar
await abrir('?natal&cena=ceia-de-natal');
const depois = await medir();
ok(Math.hypot(depois.pedacoLocal[0] - m.pedacoLocal[0], depois.pedacoLocal[2] - m.pedacoLocal[2]) < 0.01, 'recarregando, o pedaço continua no pratinho');
await usar('Provar os pratos da Tia Liz');
await escolher('🍰 A tres leches');
await passarAte('esperando o próximo pedaço');
ok(true, 'a segunda vez ela não serve outro: lembra do buraco');
await terminar();

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) {
  console.log(`\n${falhas.length} falha(s)`);
  process.exit(1);
}
console.log('\ntudo certo');
