/**
 * O CLUBE NO NATAL (`eventos/natal/noClube.ts`, `docs/NATAL.md` §1.7), no save de teste do Natal:
 *
 * - SEM O NATAL (o save de verdade) e ANTES DA PRIMEIRA NEVE (`?natal` do zero): o clube de sempre — nada de neve,
 *   nada de enfeite, e a dupla de roupa de banho;
 * - COM NEVE (`?natal&ate=ceia&cena=clube`): o chão trocado (a grama e o deque com a marca `chaoDaCena`), a neve em
 *   cima das coisas, a piscina e as mesas limpas, o céu de inverno e os flocos, o vapor subindo da água, a árvore
 *   grande com colisor e a SOMBRA dela (nenhum ponto de conversa atrás dela na câmera de sempre), os piscas
 *   piscando, nenhum enfeite em cima de interação, os prompts dos presentes ainda lá, e a ROUPA por pessoa (de
 *   roupa na neve; quem entra na água vai para o banho, e volta ao sair);
 * - as FOTOS (a entrada, a piscina, o Mania, a guarita, a árvore, o gramado, a dupla nadando, girada) e o PESO.
 *
 * Uso: node scripts/natalClube.mjs /tmp/nc   (CEL=1 no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/nclube';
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
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(180000);
p.on('pageerror', (e) => erros.push(e.message));
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(1500);
};
const foto = async (nome) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}.png` });
};
const estado = () => p.evaluate(() => {
  const j = window.jogo, r = j.current.world.root;
  return {
    natal: !!r.userData.natalNoClube,
    neve: !!r.userData.neve,
    flocos: !!r.getObjectByName('flocos-de-neve'),
    arvore: !!r.getObjectByName('arvore-de-natal-do-parque'),
    malhas: (() => { let n = 0; r.traverse((o) => { if (o.isMesh) n++; }); return n; })(),
    trajes: [j.player.rig.traje, j.parceiro.rig.traje],
    ceu: '#' + j.scene.background?.getHexString?.(),
  };
});

// ------------------------------------------------------------ sem o Natal (o save de verdade só é LIDO)
await abrir('?semNatal&cena=clube');
let e = await estado();
ok(!e.natal && !e.neve && !e.flocos && !e.arvore, 'sem o ?natal, o clube de sempre: nada de neve nem enfeite');
ok(e.trajes.every((t) => t === 'banho'), `e a dupla de roupa de banho (${e.trajes})`);
const malhasDeSempre = e.malhas;

// ------------------------------------------------------------ antes da primeira neve
await abrir('?natal&cena=quarto');
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
await abrir('?natal&cena=clube');
e = await estado();
ok(!e.natal && !e.neve && !e.flocos && !e.arvore, 'no ?natal antes da primeira neve, o clube de sempre');
ok(e.trajes.every((t) => t === 'banho'), `de roupa de banho (${e.trajes})`);
ok(e.malhas === malhasDeSempre, `com as mesmas malhas (${e.malhas} e ${malhasDeSempre})`);
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));

// ------------------------------------------------------------ com neve
await abrir('?natal&ate=ceia&cena=clube');
e = await estado();
ok(e.natal && e.neve && e.flocos && e.arvore, 'com neve: o clube enfeitado, nevado e nevando');
ok(e.trajes.every((t) => t === 'normal'), `a dupla de roupa de sempre na neve (${e.trajes})`);
ok(e.ceu === '#d9e4ee', `o céu de inverno (${e.ceu})`);

const neve = await p.evaluate(async () => {
  const w = window.jogo.current.world, r = w.root;
  const n = r.userData.neve, c = r.userData.natalNoClube;
  const chao = {};
  r.traverse((o) => { if (o.userData.neve) chao[o.userData.neve] = (chao[o.userData.neve] ?? 0) + 1; });
  const nevado = (o) => { let s = false; o.traverse((m) => { if (m.isMesh && !Array.isArray(m.material) && m.material.customProgramCacheKey?.() === 'neve-em-cima') s = true; }); return s; };
  const chaoDaCena = []; r.traverse((o) => { if (o.userData.chaoDaCena) chaoDaCena.push(!!o.userData.neve); });
  // o que NÃO pode ter neve em cima: a turma e o que se usa (as mesas, as espreguiçadeiras, a piscina)
  const sujos = r.children.filter((o) => (o.userData.bicho || /^(espreguicadeira|mesa|boia|trampolim|escada-da-piscina)/.test(o.userData.peca ?? '')) && nevado(o)).map((o) => o.userData.peca ?? o.name);
  // o vapor sobe
  const vapor = r.getObjectByName('vapor-da-piscina');
  const m0 = Array.from(vapor.instanceMatrix.array.slice(0, 48));
  await new Promise((ok) => setTimeout(ok, 1500));
  const m1 = Array.from(vapor.instanceMatrix.array.slice(0, 48));
  // os piscas piscam
  const pisca = r.getObjectByName('pisca-do-clube');
  const cor = () => Array.from(pisca.instanceColor.array.slice(0, 60)).map((x) => x.toFixed(2)).join(',');
  const c0 = cor();
  await new Promise((ok) => setTimeout(ok, 1200));
  // os enfeites do gramado longe das interações
  const lugares = r.userData.natalNoClube.enfeites.lugares;
  const colados = lugares.filter((l) => w.interactables.some((it) => Math.hypot(it.x - l.x, it.z - l.z) < 1.3)).length;
  // a árvore tem colisor
  const a = r.getObjectByName('arvore-de-natal-do-parque');
  const colisor = w.colliders.some((k) => k.kind === 'circle' && Math.hypot(k.x - a.position.x, k.z - a.position.z) < 0.1 && k.r > 1.2);
  return {
    trocados: n.trocados, nevados: n.nevados, chao, chaoDaCena, sujos,
    vaporAnda: m0.some((v, i) => Math.abs(v - m1[i]) > 1e-4), piscaPisca: cor() !== c0, luzes: c.luzes,
    enfeites: lugares.length, colados, colisor,
    guardaSois: c.guardaSois.filter((o) => o.visible).length + '/' + c.guardaSois.length,
    its: w.interactables.map((i) => i.id ?? i.label),
  };
});
ok(neve.chaoDaCena.length >= 2 && neve.chaoDaCena.every(Boolean), `a grama e o deque (o chão furado da piscina) trocados pela neve (${neve.chaoDaCena})`);
ok((neve.chao.fofa ?? 0) >= 1 && (neve.chao.polvilho ?? 0) >= 1, `o chão: neve fofa e varrida (${JSON.stringify(neve.chao)})`);
ok(neve.nevados > 300, `a neve em cima das coisas (${neve.nevados} malhas)`);
ok(neve.sujos.length === 0, `nada de neve na turma, nas mesas, nas espreguiçadeiras e na piscina${neve.sujos.length ? ': ' + neve.sujos.join(', ') : ''}`);
ok(neve.vaporAnda, 'o vapor sobe da piscina aquecida');
ok(neve.piscaPisca && neve.luzes > 150, `os piscas dos prédios e do muro piscam (${neve.luzes} lâmpadas)`);
ok(neve.guardaSois.startsWith('0/') && !neve.guardaSois.endsWith('/0'), `os guarda-sóis abertos fechados para a neve (${neve.guardaSois} abertos)`);
ok(neve.colisor, 'a árvore grande tem colisor');
ok(neve.enfeites >= 10 && neve.colados === 0, `os enfeites do gramado (${neve.enfeites}), nenhum colado numa interação`);
for (const id of ['clube:portaria', 'natal:bandeja-do-walter', 'natal:boia-do-capy', 'clube:noel', 'door:estufa:do-jardim', 'clube:josefina'])
  ok(neve.its.includes(id), `o ponto ${id} continua lá`);

// a sombra da árvore na câmera de sempre: nenhum ponto de conversa, nenhum bicho atrás dela
const sombra = await p.evaluate(() => {
  const g = window.jogo, cam = g.iso.camera;
  const V = cam.position.constructor;
  const d = cam.getWorldDirection(new V()).multiplyScalar(-1);
  const a = g.current.world.root.getObjectByName('arvore-de-natal-do-parque');
  const E = a.scale.x * 1.15;  // a árvore do clube é a do parque (escala 1,15) encolhida
  const ANDARES = [[0.95, 1.78, 1.35], [1.62, 1.5, 1.25], [2.28, 1.24, 1.15], [2.9, 0.98, 1.05], [3.48, 0.74, 0.95], [4.02, 0.5, 0.92]].map(([y, r, h]) => [y * E, r * E, h * E]);
  const dentro = (x, y, z) => {
    const r0 = Math.hypot(x - a.position.x, z - a.position.z);
    if (y < 0.45 * E && r0 < 1.95 * E) return true;
    return ANDARES.some(([y0, r, h]) => y >= y0 && y <= y0 + h && r0 < r * (1 - (y - y0) / h));
  };
  const pontos = [];
  for (const it of g.current.world.interactables) if (it.enabled !== false) pontos.push([it.id ?? it.label, it.x, 0.9, it.z]);
  g.current.world.root.traverse((o) => { if (o.userData?.bicho?.group === o && o.visible) pontos.push([o.userData.peca, o.position.x, 0.8, o.position.z]); });
  const escondidos = [];
  for (const [nome, x, y, z] of pontos) {
    for (let t = 0.05; t < 14; t += 0.05) if (dentro(x + d.x * t, y + d.y * t, z + d.z * t)) { escondidos.push(`${nome} (${x.toFixed(1)}, ${z.toFixed(1)})`); break; }
  }
  return { escondidos, n: pontos.length };
});
ok(sombra.escondidos.length === 0, `a árvore não tapa nenhum dos ${sombra.n} pontos na câmera de sempre${sombra.escondidos.length ? ': ' + sombra.escondidos.join('; ') : ''}`);

// a roupa por pessoa: quem entra na água vai para o banho; quem fica na neve, de roupa
await p.evaluate(() => { const j = window.jogo; j.parceiro.teleport(11, 6, 0); j.holdCompanion(11, 6); j.player.teleport(0, -3, 0); });
await p.waitForTimeout(2500);
e = await estado();
ok(e.trajes[0] === 'banho' && e.trajes[1] === 'normal', `quem entra na piscina vai de banho, o outro continua de roupa (${e.trajes})`);
await foto('07-nadando');
await p.evaluate(() => { const j = window.jogo; j.player.teleport(10, 5, 0); j.freeCompanion(); });
await p.waitForTimeout(2500);
e = await estado();
ok(e.trajes.every((t) => t === 'normal'), `e ao sair, a roupa de volta (${e.trajes})`);

// as fotos
for (const [nome, x, z] of [['01-entrada', -21, 7], ['02-guarita', -18, 6], ['03-mania', -14, -4], ['04-piscina', 0, 8], ['05-arvore', 21, 11], ['06-gramado', -4, 14], ['08-vestiario', 14, -10]]) {
  await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z), [x, z]);
  await p.waitForTimeout(1300);
  await foto(nome);
}
const peso = await p.evaluate(() => window.jogo.renderer.info.render);
console.log(`   peso na vista do vestiário: ${peso.calls} desenhos, ${peso.triangles} triângulos`);
await p.evaluate(() => { window.jogo.debugPlace(-21, 7); });
await p.waitForTimeout(1300);
const pesoEntrada = await p.evaluate(() => window.jogo.renderer.info.render);
console.log(`   peso na entrada: ${pesoEntrada.calls} desenhos, ${pesoEntrada.triangles} triângulos`);
// girada
await p.evaluate(() => window.jogo.debugPlace(4, 10));
await p.keyboard.press('KeyQ');
await p.waitForTimeout(1500);
await foto('09-girada');

ok(erros.length === 0, `sem erros no console${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`);
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
