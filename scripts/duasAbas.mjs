/**
 * DUAS ABAS DO JOGO no mesmo aparelho (`SaveState.outraAbaGravou`), no save de teste do `?aeroporto`:
 * a aba nova ganha fichas, a velha tenta gravar por trás e NÃO apaga nada; voltar para a velha recarrega com o progresso
 * novo, e aí é a outra que passa a ser a velha. Uma aba sozinha nunca recarrega.
 *
 * Uso: node scripts/duasAbas.mjs
 */
import { chromium } from 'playwright';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', K = 'aristory.save.v1.aeroporto';
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; };
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const c = await b.newContext({ viewport: { width: 500, height: 400 } });
const pronta = (p) => p.waitForFunction(() => window.jogo?.current?.def?.id === 'chales' && !window.jogo.transitioning && !window.velha, null, { timeout: 60000 });
const abre = async () => { const p = await c.newPage(); await p.goto(`${BASE}/?aeroporto&chales&semChegada`, { waitUntil: 'domcontentloaded' }); await pronta(p); await marca(p); return p; };
const marca = (p) => p.evaluate(() => { window.velha = true; window.jogo.renderer.render = () => {}; });
const disco = (p) => p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); return { fichas: d.roda?.fichas ?? 0, flags: Object.keys(d.flags).filter((f) => f.startsWith('teste:')) }; }, K);
/** o toque de quem voltou para a aba: ela recarrega, e a nova aparece */
const toca = async (p) => { await p.bringToFront(); await p.mouse.click(250, 200).catch(() => {}); await pronta(p); };
const recarregou = (p) => p.evaluate(() => !window.velha);

const a = await abre(); await a.mouse.click(250, 200); await a.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); }); await a.waitForTimeout(600); ok(!(await recarregou(a)), 'uma aba sozinha não recarrega');
const n = await abre(); await n.evaluate(() => window.jogo.ganharFichas(9)); await a.waitForTimeout(400);
await a.evaluate(() => window.jogo.setFlag('teste:por-tras')); let d = await disco(n); ok(d.fichas === 9 && !d.flags.length, `a aba velha não grava por cima da nova (${d.fichas} fichas)`);
await toca(a); const f = await a.evaluate(() => window.jogo.roda().fichas); ok(await recarregou(a) && f === 9, `voltar para a velha traz o progresso novo (${f} fichas)`); await marca(a);
await a.evaluate(() => { window.jogo.ganharFichas(2); window.jogo.setFlag('teste:na-primeira'); }); await n.waitForTimeout(400); await n.evaluate(() => window.jogo.setFlag('teste:na-outra')); d = await disco(a); ok(d.fichas === 11 && d.flags.join() === 'teste:na-primeira', `e agora quem parou de gravar foi a outra (${d.fichas} fichas)`);
await b.close(); if (falhas) { console.log(`${falhas} falha(s)`); process.exit(1); } console.log('duas abas: tudo certo');
