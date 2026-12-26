/**
 * AS NOITES DE NATAL DO LADO DE FORA e o DIA 25 SEM NINGUÉM EM DOIS LUGARES (docs/NATAL.md §5.16).
 *
 * - NOITE: na véspera (?natal&ate=noite, de volta da ceia) e na última noite (?natal&ate=noite25), o jardim da casa,
 *   o quarto, o parque e o clube estão de noite como a sala (o céu escuro, as poças na neve, as janelas acesas no
 *   jardim), com a música de sininhos no jardim e no quarto; no dia 25 pela metade, de dia; antes da ceia, de dia.
 * - DIA: no dia 25 a turma está no Villa-Lobos — o Gatito não está também lavando o ônibus na escola (nem com
 *   ?gatitoLavando), e a coqueteleira, a boia, a bandeja e as plaquinhas ficam caladas no clube e na estufa (o dono
 *   falava sem estar ali); antes do dia 25 elas continuam lá.
 *
 * Uso: node scripts/natalNoiteLaFora.mjs /caminho/pasta   (SO=noite|dia; CEL=1 as fotos no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/nlf';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const SO = process.env.SO ? process.env.SO.split(',') : null;
const roda = (parte) => !SO || SO.includes(parte);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [], erros = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };

/** cada página nasce num navegador limpo: o `ate=` monta a etapa do zero */
async function abrir(q) {
  const ctx = await browser.newContext(process.env.CEL === '1'
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 760 } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => erros.push(`${q}: ${e.message}`));
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(1200);
  return p;
}
const olhar = (p) => p.evaluate(() => {
  const j = window.jogo, w = j.current.world, c = j.scene.background;
  let acesas = 0;
  w.root.traverse((o) => { if (o.isMesh && o.material?.emissiveIntensity >= 0.7 && o.material.color?.getHex?.() === 0xfff0cc) acesas++; });
  return {
    claro: c?.isColor ? (c.r + c.g + c.b) / 3 : 1, sol: j.sun.intensity, musica: j.climaDaMusica, acesas,
    pocas: ['tinta-dos-postes-na-neve', 'tinta-da-arvore-na-neve'].some((n) => w.root.getObjectByName(n)?.visible),
    ids: w.interactables.filter((i) => i.enabled !== false).map((i) => i.id),
  };
});

if (roda('noite')) {
  for (const [ate, nome] of [['noite', 'a véspera'], ['noite25', 'a última noite']]) {
    for (const cena of ['frente-da-casa', 'quarto', 'villa-lobos', 'clube']) {
      const p = await abrir(`?natal&ate=${ate}&cena=${cena}`);
      const r = await olhar(p);
      ok(r.claro < 0.25 && r.sol < 1.2, `${nome}, ${cena}: de noite (o fundo ${r.claro.toFixed(2)}, o sol ${r.sol})`);
      if (cena !== 'quarto') ok(r.pocas, '  as poças de luz quente na neve');
      if (cena === 'frente-da-casa') ok(r.acesas > 0, `  as janelas das casas acesas (${r.acesas} malhas)`);
      if (cena === 'frente-da-casa' || cena === 'quarto') ok(r.musica === 'noite-de-natal', `  a música de sininhos (${r.musica})`);
      await p.screenshot({ path: `${OUT}/${ate}-${cena}.png` });
      await p.context().close();
    }
  }
  for (const [ate, nome] of [['ceia', 'antes da ceia'], ['dia', 'o dia 25 pela metade']]) {
    for (const cena of ['frente-da-casa', 'quarto', 'clube']) {
      const p = await abrir(`?natal&ate=${ate}&cena=${cena}`);
      const r = await olhar(p);
      ok(r.claro > 0.5 && !r.pocas && r.musica !== 'noite-de-natal', `${nome}, ${cena}: de dia (${r.claro.toFixed(2)})`);
      await p.context().close();
    }
  }
}

if (roda('dia')) {
  const DOS_PRESENTES = { clube: ['natal:coqueteleira', 'natal:boia-do-capy', 'natal:bandeja-do-walter'], estufa: ['natal:placas-das-mudas'] };
  for (const [cena, ids] of Object.entries(DOS_PRESENTES)) {
    for (const [ate, tem] of [['ceia', true], ['dia', false]]) {
      const p = await abrir(`?natal&ate=${ate}&cena=${cena}`);
      const r = await olhar(p);
      const la = ids.filter((id) => r.ids.includes(id));
      // (o Noel e o Capy de antes do dia 25 atendem por um prompt só: basta algum deles)
      ok(tem ? la.length > 0 : la.length === 0, `${ate === 'dia' ? 'no dia 25' : 'antes dele'}, ${cena}: o rever dos presentes ${tem ? 'lá' : 'calado'} (${la.join(', ') || 'nenhum'})`);
      await p.context().close();
    }
  }
  for (const [ate, tem] of [['ceia', true], ['dia', false]]) {
    const p = await abrir(`?natal&ate=${ate}&cena=quarto`);
    await p.evaluate(() => window.jogo.setFlag('gatito-conhecido'));
    await p.goto(new URL('?natal&cena=escola-patio&gatitoLavando', BASE).href);
    await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
    const la = await p.evaluate(() => !!window.jogo.current.world.root.userData.gatitoLavando);
    ok(la === tem, `${ate === 'dia' ? 'no dia 25' : 'antes dele'}, o Gatito ${tem ? 'pode estar lavando o ônibus' : 'não está na escola: está no parque'}`);
    await p.context().close();
  }
}

ok(!erros.length, `nenhum erro no console${erros.length ? ': ' + erros.slice(0, 4).join(' | ') : ''}`);
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
