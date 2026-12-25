/**
 * O LAGO CONGELADO do dia de Natal (`docs/NATAL.md` §5.11, ideia do Renan, 2026-12-14): no dia 25 o lago do
 * Villa-Lobos amanhece de gelo (`GeloDoLago` em `core/shaders.ts`, ligado em `scenes/villaLobos.ts`).
 *
 *  - SEM: sem o `?natal`, ANTES do dia 25 (nevando, `ate=ceia`) e DEPOIS do Natal (`ate=fim`), a água de sempre:
 *    o material da água, o anel de colisores da beira e as brincadeiras de água ligadas;
 *  - GELO (`?natal&ate=dia`): o gelo no lugar da água, o lago andável (o gelo varrido atrás de ponto preso, e só
 *    o trapiche, o tronco e o taboal seguram), a cerca do trapiche ainda fechada, o chão escorregando em cima do
 *    gelo (e o rinque do Mano também, com a camada ligada), os patins riscando o gelo do LAGO (e não o do rinque),
 *    a primeira volta do rinque sem disparar no lago, as brincadeiras de água paradas (a pedrinha, a ponta, o
 *    mouse), os bichos de verão recolhidos (ninféias, libélulas, tigres-d'água), o peso e as fotos.
 *
 * Uso: node scripts/natalLago.mjs /tmp/nl   (SO=sem|gelo roda uma parte; CEL=1 no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/nl';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO ?? '';
const parte = (n) => !SO || SO.split(',').includes(n);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(240000);
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const sufixo = CEL ? '-cel' : '';
const SAVE = 'aristory.save.v1.natal-2026';
/** abre a página num save do Natal limpo (o `ate=fim` de antes deixaria o Natal acabado) */
const abrir = async (q) => {
  if (p.url().startsWith(BASE)) await p.evaluate((k) => localStorage.removeItem(k), SAVE);
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(900);
};
const quadros = (n = 3) => p.evaluate((n) => new Promise((r) => {
  let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
}), n);
const foto = async (nome) => { await quadros(3); await p.screenshot({ path: `${OUT}/${nome}${sufixo}.png` }); };

/** o estado do lago: o material, os colisores da beira, as brincadeiras de água e os bichos de verão */
const estado = () => p.evaluate(() => {
  const w = window.jogo.current.world;
  const malha = w.root.getObjectByName('agua-do-lago');
  const t = malha.userData.teste;
  const agua = t.agua;
  // os colisores redondos do anel: a 0,6 da beira para dentro d'água, raio 0,9
  const anel = w.colliders.filter((c) => c.kind === 'circle' && Math.abs(c.r - 0.9) < 1e-6 && Math.abs(agua.fundura(c.x, c.z) - 0.6) < 0.05).length;
  const it = (id) => w.interactables.find((i) => i.id === id);
  return {
    gelo: !!malha.userData.geloDoLago,
    material: malha.material === agua.material ? 'agua' : malha.material === malha.userData.geloDoLago?.material ? 'gelo' : 'outro',
    anel,
    ninfeias: t.ninfeias.grupo.visible,
    libelulas: t.libelulas.grupo.visible,
    tigres: t.tigres.some((x) => x.group.visible),
    gestosDeAgua: t.patos.every((x) => x.gestosDeAgua),
    ponta: it('lago:ponta')?.enabled ?? null,
  };
});

/* ================================================================== SEM: a água de sempre */
if (parte('sem')) {
  for (const [q, quando] of [
    ['?semNatal&cena=villa-lobos', 'sem o ?natal'],
    ['?natal&ate=ceia&cena=villa-lobos', 'antes do dia 25 (já nevando)'],
    ['?natal&ate=fim&cena=villa-lobos', 'depois do Natal'],
  ]) {
    await abrir(q);
    const e = await estado();
    ok(!e.gelo && e.material === 'agua', `${quando}: a água de sempre (material ${e.material})`);
    ok(e.anel >= 50, `${quando}: o anel da beira segura (${e.anel} colisores)`);
    ok(e.ninfeias && e.libelulas && e.tigres && e.gestosDeAgua, `${quando}: ninféias, libélulas, tigres-d'água e o mergulho dos patos`);
    ok(e.ponta === true, `${quando}: a ponta do trapiche oferece o pé na água e a moedinha`);
  }
}

/* ================================================================== GELO: o dia 25 */
if (parte('gelo')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  const e = await estado();
  ok(e.gelo && e.material === 'gelo', `no dia 25 o lago é gelo (material ${e.material})`);
  ok(e.anel === 0, `o anel da beira não segura no gelo (${e.anel} colisores)`);
  ok(!e.ninfeias && !e.libelulas && !e.tigres, 'ninféias, libélulas e tigres-d\'água recolhidos para o inverno');
  ok(!e.gestosDeAgua, 'no gelo os patos não mergulham');
  ok(e.ponta === false, 'a ponta do trapiche sem o pé na água e sem a moedinha');

  // o lago varrido atrás de ponto preso: só o trapiche, o tronco e o taboal seguram
  const varre = await p.evaluate(() => {
    const w = window.jogo.current.world;
    const gelo = w.root.getObjectByName('agua-do-lago').userData.geloDoLago;
    const t = w.root.getObjectByName('agua-do-lago').userData.teste;
    const quemBate = (x, z, r = 0.42) => w.colliders.filter((c) => {
      if (c.kind === 'circle') return Math.hypot(x - c.x, z - c.z) < r + c.r;
      const cos = Math.cos(-c.rot), sin = Math.sin(-c.rot), rx = x - c.x, rz = z - c.z;
      const lx = rx * cos - rz * sin, lz = rx * sin + rz * cos;
      const dx = lx - Math.max(-c.hw, Math.min(c.hw, lx)), dz = lz - Math.max(-c.hd, Math.min(c.hd, lz));
      return dx * dx + dz * dz < r * r;
    });
    const bate = (x, z, r = 0.42) => quemBate(x, z, r).length > 0;
    let total = 0, presos = 0, fora = 0; const quem = [];
    for (let x = -30; x <= -12; x += 0.5) for (let z = 2; z <= 20; z += 0.5) {
      if (gelo.fundura(x, z) < 0.3) continue;
      total++;
      const batem = quemBate(x, z);
      if (!batem.length) continue;
      presos++;
      // o que está na beira (a pedra, o arbusto da margem) pode avançar um palmo sobre o gelo
      if (batem.every((c) => gelo.fundura(c.x, c.z) < 0.15)) continue;
      // preso perto do trapiche, do tronco ou de um tufo é de propósito
      const l = t.trapiche.noTrapiche(x, z);
      const noTrapiche = Math.abs(l.x) < 3.2 && l.z > -1.5 && l.z < 6.5;
      const noTronco = Math.hypot(x - t.tronco.x, z - t.tronco.z) < 2.4;
      const noTufo = t.tufos.some((f) => Math.hypot(x - f.x, z - f.z) < f.raio + 0.6);
      if (!noTrapiche && !noTronco && !noTufo) { fora++; if (quem.length < 8) quem.push(`(${x}, ${z})`); }
    }
    // a cerca do trapiche: o meio dele, de lado, continua fechado para quem vem do gelo
    const lado = t.trapiche.doTrapiche(1.15, 4.4);
    return { total, presos, fora, quem, cercaFechada: bate(lado.x, lado.z, 0.3) };
  });
  ok(varre.total > 500 && varre.presos / varre.total < 0.2, `o gelo se pisa: ${varre.total - varre.presos} de ${varre.total} pontos livres`);
  ok(varre.fora === 0, `nada plantado no gelo segura, fora o trapiche, o tronco e o taboal (${varre.fora} ${varre.quem.join(' ')})`);
  ok(varre.cercaFechada, 'a cerca do trapiche continua fechada pelo lado do gelo');

  // o chão escorrega em cima do gelo do lago, e não na neve da beira
  const derrapa = async (x, z) => {
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, 0), [x, z]);
    // 1,5 s de RELÓGIO DE JOGO (o navegador do teste anda a poucos quadros: a derrapagem entra interpolada)
    const t0 = await p.evaluate(() => window.jogo.elapsed);
    for (let i = 0; i < 200 && (await p.evaluate(() => window.jogo.elapsed)) - t0 < 1.5; i++) await p.waitForTimeout(150);
    return p.evaluate(() => window.jogo.player.derrapagem);
  };
  const noLago = await derrapa(-21, 9);
  const naNeve = await derrapa(-21, -1.2);
  const noRinque = await derrapa(12.5, 20.5);
  ok(noLago > 0.9, `no gelo do lago o chão escorrega (derrapagem ${noLago.toFixed(2)})`);
  ok(naNeve < 0.1, `na neve fora do lago, não (derrapagem ${naNeve.toFixed(2)})`);
  ok(noRinque > 0.9, `o rinque do Mano continua escorregando (derrapagem ${noRinque.toFixed(2)})`);

  // de patins o lago ganha risco (no gelo DELE), e a primeira volta do rinque não dispara no lago
  const riscos = () => p.evaluate(() => {
    const tela = (g) => {
      const { width, height } = g.tela;
      const px = g.tela.getContext('2d').getImageData(0, 0, width, height).data;
      let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 20) n++; return n;
    };
    let rinque = null;
    window.jogo.scene.traverse((o) => { if (o.userData?.geloDoRinque) rinque = o.userData.geloDoRinque; });
    return { lago: tela(window.jogo.current.world.root.getObjectByName('agua-do-lago').userData.geloDoLago), rinque: rinque ? tela(rinque) : -1 };
  });
  const antes = await riscos();
  await p.evaluate(() => { const par = window.aristoryItens['patins']; window.jogo.equipWearable(par, 'ari'); window.jogo.equipWearable(par, 'renan'); });
  await p.evaluate(() => window.jogo.debugPlace(-17, 8, 0));
  await p.waitForTimeout(900);
  // 1,2 s de RELÓGIO DE JOGO por lado: em tempo de parede o navegador do teste quase não patinava e o risco saía ralo
  for (const k of ['KeyS', 'KeyA', 'KeyW', 'KeyD']) {
    const t0 = await p.evaluate(() => window.jogo.elapsed);
    await p.keyboard.down(k);
    await p.waitForFunction((t) => window.jogo.elapsed - t > 1.2, t0, { timeout: 120000 });
    await p.keyboard.up(k);
  }
  await p.waitForTimeout(1200);
  const depois = await riscos();
  ok(depois.lago - antes.lago > 100, `de patins o gelo do lago ganhou risco (${depois.lago - antes.lago} pixels)`);
  ok(depois.rinque === antes.rinque, 'e o gelo do rinque não (o risco vai para o gelo de onde se patina)');
  ok(!(await p.evaluate(() => window.jogo.flag('patinou-no-gelo'))), 'a primeira volta do rinque do Mano não dispara no lago');
  await p.evaluate(() => window.jogo.iso.setViewSize(7));
  await p.waitForTimeout(900);
  await foto('patinando');

  // o peso e as fotos da isométrica (perto, de longe e girada)
  await p.evaluate(() => { window.jogo.debugPlace(-21, 11, Math.PI * 1.25); window.jogo.iso.setViewSize(16); });
  await p.waitForTimeout(1500);
  await quadros(4);
  const peso = await p.evaluate(() => ({ ...window.jogo.renderer.info.render }));
  console.log(`  peso da vista do lago inteiro: ${peso.calls} desenhos, ${peso.triangles} triângulos`);
  await foto('lago-inteiro');
  await p.evaluate(() => window.jogo.iso.setViewSize(9));
  await p.waitForTimeout(900);
  await foto('lago-perto');
  await p.keyboard.press('KeyQ');
  await p.waitForTimeout(1500);
  await foto('lago-girado');
}

ok(erros.length === 0, `sem erro de console (${erros.slice(0, 3).join(' | ')})`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
