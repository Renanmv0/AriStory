/**
 * O APP DOS CÓDIGOS do computador do quarto (`ui/appSecreto.ts`, `eventos/codigos/`).
 *
 * - REGRAS (sem navegador): as memórias que o código do Natal dá são as mesmas das cenas (id, título e legenda), e nenhum
 *   código está escrito no repositório;
 * - NATAL, num save com o evento esperando: a notificação não tranca o computador, o ícone, o código errado sem mexer em
 *   nada, o certo contando o que falta, "Agora não", usar (a história acabada, as roupas dos dois, as memórias, o baú, os
 *   reais, o caderno, sem lembrete), usar de novo, e DESFAZER (o progresso igual ao de antes);
 * - HALLOWEEN: as fantasias e as coroas nos dois, sem religar o evento.
 *
 * Os códigos não moram no repositório (ele é público): CODIGO_NATAL e CODIGO_HALLOWEEN vêm do ambiente; sem eles, só as REGRAS
 * e o código errado. SO=regras|natal|halloween; SEMENTE=save.json; CEL=1 no celular em pé; CEL=deitado
 * Uso: CODIGO_NATAL="…" CODIGO_HALLOWEEN="…" node scripts/codigos.mjs /tmp/cod
 */
import { execSync } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { readdirSync, readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import ts from 'typescript';

const OUT = process.argv[2] ?? './cod', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL, SO = process.env.SO?.split(',');
const NATAL = process.env.CODIGO_NATAL, HALLOWEEN = process.env.CODIGO_HALLOWEEN, SAVE = 'aristory.save.v1';
const faz = (q) => !SO || SO.includes(q), falhas = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); };
await mkdir(OUT, { recursive: true });

if (faz('regras')) {
  const saida = await build({ entryPoints: ['src/eventos/codigos/memoriasDoNatal.ts'], bundle: true, write: false, format: 'esm' });
  const { MEMORIAS_DO_NATAL } = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
  const minhas = new Map(MEMORIAS_DO_NATAL.map((m) => [m.id, m])), nasCenas = new Set(), diferentes = [];
  for (const f of [...readdirSync('src/eventos/natal').map((x) => `src/eventos/natal/${x}`), 'src/scenes/ceiaDeNatal.ts'].filter((x) => x.endsWith('.ts'))) {
    const sf = ts.createSourceFile(f, readFileSync(f, 'utf8'), 99, true), consts = {};
    const cada = (n, faca) => { faca(n); ts.forEachChild(n, (q) => cada(q, faca)); };
    cada(sf, (n) => { if (ts.isVariableDeclaration(n) && n.initializer && ts.isStringLiteral(n.initializer)) consts[n.name.getText()] = n.initializer.text; });
    const valor = (e) => (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e) ? e.text : consts[e.getText()] ?? null);
    cada(sf, (n) => {
      if (!ts.isCallExpression(n) || !n.expression.getText().endsWith('unlock') || !n.arguments[0] || !ts.isObjectLiteralExpression(n.arguments[0])) return;
      const o = Object.fromEntries(n.arguments[0].properties.map((p) => [p.name.getText(), p.initializer ? valor(p.initializer) : null])), m = minhas.get(o.id); nasCenas.add(o.id);
      if (!m || ['title', 'place', 'icon', 'note'].some((k) => o[k] !== null && o[k] !== m[k])) diferentes.push(`${f}: ${o.id}`);
    });
  }
  ok(!diferentes.length && nasCenas.size === minhas.size, `as ${minhas.size} memórias do código são as mesmas das cenas${diferentes.length ? ` (${diferentes.join('; ')})` : ''}`);
  const escrito = [NATAL, HALLOWEEN].filter(Boolean).some((c) => { try { execSync(`git grep -qiF --untracked -- ${JSON.stringify(c)}`); return true; } catch { return false; } });
  ok(!escrito, 'nenhum código escrito no repositório');
}
if (!faz('natal') && !faz('halloween')) process.exit(falhas.length ? 1 : 0);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const erros = [], semente = process.env.SEMENTE ? await readFile(process.env.SEMENTE, 'utf8') : null;
const nova = async () => {
  const tela = CEL === 'deitado' ? { width: 844, height: 390 } : CEL ? { width: 390, height: 844 } : { width: 1100, height: 720 };
  const ctx = await browser.newContext({ viewport: tela, ...(CEL ? { hasTouch: true, isMobile: true } : {}) }), p = await ctx.newPage(); p.setDefaultTimeout(40000);
  p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
  if (semente) await ctx.addInitScript(([k, s]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, s); }, [SAVE, semente]);
  await p.goto(new URL('/?cena=quarto', BASE).href, { waitUntil: 'domcontentloaded' }); await pronto(p); return p;
};
const pronto = async (p) => { await p.waitForFunction(() => window.jogo?.current?.def?.id === 'quarto' && !window.jogo.transitioning); await p.waitForTimeout(300); };
const save = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), SAVE);
const foto = (p, n) => p.screenshot({ path: `${OUT}/${n}${CEL ? `-${CEL === 'deitado' ? 'deitado' : 'cel'}` : ''}.png` });
/** senta no computador como quem joga: o prompt, a pergunta da notificação (se houver) e as falas da primeira vez */
const computador = async (p) => {
  await p.evaluate(() => { const j = window.jogo, w = j.current.world, i = [...w.interactables].filter((q) => q.enabled && ['quarto:mesa', 'natal:pedido'].includes(q.id)).sort((a, b) => b.priority - a.priority)[0]; window.qualFoi = i.id; void i.trigger(j); });
  for (let i = 0; i < 80 && !(await p.evaluate(() => !!document.querySelector('.painel-do-quintal.show'))); i++) {
    await p.evaluate(() => { const b = [...document.querySelectorAll('.escolhas button')].find((q) => /Usar o computador/.test(q.textContent)); if (b) b.click(); else document.querySelector('.dialogue')?.click(); }); await p.waitForTimeout(150);
  }
  return p.evaluate(() => window.qualFoi);
};
const digitar = async (p, texto) => { await p.fill('.app-secreto input', texto); await p.press('.app-secreto input', 'Enter'); await p.waitForFunction(() => ['nega', 'abre'].includes(document.querySelector('.app-secreto').dataset.cara)); return p.evaluate(() => document.querySelector('.app-secreto').dataset.cara); };
const falaInteira = async (p, trecho) => { await p.waitForFunction((t) => document.querySelector('.app-secreto .fala')?.textContent.includes(t) && !document.querySelector('.app-secreto .resto')?.textContent, trecho); };
const cabe = (p) => p.evaluate(() => { const v = document.querySelector('.app-secreto .visor').getBoundingClientRect(), fora = [...document.querySelectorAll('.app-secreto .visor :is(svg.cadeado, h3, p, form, ul, button, .barra)')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && (r.bottom > v.bottom + 1 || r.right > v.right + 1 || r.top < v.top - 1); }); return fora.map((e) => e.className?.baseVal ?? e.className ?? e.tagName); });

if (faz('natal')) {
  const p = await nova(), antes = await save(p), qual = await computador(p);
  ok(!!qual, `dá para usar o computador (${qual === 'natal:pedido' ? 'com a notificação do Natal esperando' : 'no meio do Natal'})`); await p.waitForTimeout(300); await foto(p, '1-area-de-trabalho');
  await p.click('.icone.secreto'); await falaInteira(p, 'código?'); await foto(p, '2-aberto'); ok(!(await cabe(p)).length, `tudo cabe na janela (${await cabe(p)})`);
  ok((await digitar(p, 'abacaxi')) === 'nega', 'código errado: ele nega'); await p.waitForTimeout(900); await foto(p, '3-errado');
  ok(!(await save(p)) || !Object.keys((await save(p)).flags).some((f) => f.startsWith('codigo:')), 'e nada muda no save');
  if (NATAL) {
    ok((await digitar(p, `  ${NATAL.toUpperCase().replace(/ /g, '-')} `)) === 'abre', 'código certo, com maiúscula e traço'); await p.waitForTimeout(900);
    const linhas = await p.evaluate(() => [...document.querySelectorAll('.app-secreto li')].map((l) => l.innerText.replace(/\s+/g, ' '))); console.log('  ', linhas.join(' | ')); await foto(p, '4-certo'); ok(!(await cabe(p)).length, `a lista cabe (${await cabe(p)})`); if (CEL !== 'deitado') ok(await p.evaluate(() => { const u = document.querySelector('.app-secreto ul'); return u.scrollHeight <= u.clientHeight + 1; }), 'a lista inteira aparece sem rolar');
    await p.click('.app-secreto .nao'); await p.waitForSelector('.app-secreto input'); ok(!(await save(p)).flags['codigo:natal-2026'], '"Agora não" não muda nada');
    const partida = await p.evaluate(() => window.jogo.save.emTexto()), roupa = (s) => s.premios.length; await digitar(p, NATAL); await p.click('.app-secreto .sim'); await p.waitForTimeout(1100); await foto(p, '5-entregando');
    const jaGravou = await save(p); ok(jaGravou.flags['natal:2026:fim'] === true, 'o save já mudou antes de a animação acabar'); await p.keyboard.press('Escape'); ok(await p.evaluate(() => !!document.querySelector('.app-secreto')), 'o Escape não fecha no meio da entrega');
    await p.waitForSelector('.app-secreto.pronto'); await falaInteira(p, 'Pronto'); await foto(p, '6-pronto'); await p.click('.app-secreto .sim'); await p.waitForTimeout(800); await pronto(p);
    const s = await save(p), ids = s.memories.map((m) => m.id), a0 = JSON.parse(partida);
    await p.waitForTimeout(700); await p.evaluate(() => window.jogo.ui.toggleJournal?.()); const estado = await p.evaluate(() => ({ prompts: [...window.jogo.current.world.interactables].filter((i) => i.enabled).map((i) => i.id), cartao: [document.querySelector('.proximo-passo'), document.querySelector('.journal .lembrete')].filter((e, i) => (i ? !e.hidden : e.classList.contains('show')) && /Natal/.test(e.textContent)).map((e) => e.className), fala: window.jogo.emDialogo() }));
    ok(!estado.prompts.some((i) => i.startsWith('natal:')) && !estado.cartao.length && !estado.fala, `o quarto de sempre, sem o passo do Natal nem a campainha (${estado.prompts.filter((i) => i.startsWith('natal:'))} ${estado.cartao})`); await p.waitForTimeout(1200); await p.evaluate(() => window.jogo.ui.closeJournal()); await p.waitForTimeout(700); await foto(p, '7-quarto');
    ok(ids.filter((i) => /^natal/.test(i)).length === 42, `as memórias no diário (${ids.length - a0.memories.length} novas)`); ok(new Set(s.premios).size === s.premios.length && `${roupa(s) - roupa(a0)}` === (linhas.join(' ').match(/(\d+) roupa/)?.[1] ?? '0'), `as roupas (${roupa(s) - roupa(a0)} novas)`);
    const peca = (quem, id) => JSON.stringify(s.inventarios[quem]).includes(`"${id}"`); ok(s.premios.filter((i) => !a0.premios.includes(i)).every((i) => peca('ari', i) && peca('renan', i)), 'cada peça nos dois');
    ok(s.carteira - a0.carteira === 240, `R$ ${s.carteira - a0.carteira} dos presentinhos`); ok(s.decoracoes.length - a0.decoracoes.length === 16, `${s.decoracoes.length - a0.decoracoes.length} enfeites no baú`);
    ok(s.flags['natal:2026:caderno-de-figurinos'] && s.flags['natal:2026:historia-do-noel'], 'o caderno de figurinos completo');
    await computador(p); await p.click('.icone.secreto'); await p.waitForSelector('.app-secreto .desfazer'); await digitar(p, NATAL); await falaInteira(p, 'Esse já foi'); ok(true, 'usar de novo não faz nada');
    await p.click('.app-secreto .desfazer'); await p.waitForTimeout(300); await foto(p, '8-desfazer'); ok(!(await cabe(p)).length, `a pergunta de desfazer cabe (${await cabe(p)})`);
    const recarrega = p.waitForNavigation({ waitUntil: 'domcontentloaded' }); await p.click('.app-secreto .perigo'); await recarrega; await pronto(p);
    const v = await save(p), limpo = (o) => JSON.stringify({ ...o, scene: '', flags: Object.fromEntries(Object.entries(o.flags).filter(([k]) => !/^(jardim|lab)/.test(k)).sort()) }); ok(limpo(v) === limpo(a0), 'desfeito: o progresso é o de antes do código'); void antes;
    await computador(p); await p.click('.icone.secreto'); await p.waitForSelector('.app-secreto input'); ok(!(await p.$('.app-secreto .desfazer')), 'e não há mais o que desfazer');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(!(await p.$('.painel-do-quintal.show')), 'o Escape fecha');
  } else console.log('· sem CODIGO_NATAL: só o código errado');
  await p.context().close();
}
if (faz('halloween') && HALLOWEEN) {
  const p = await nova(); await computador(p); await p.click('.icone.secreto'); await p.waitForSelector('.app-secreto input'); const a = JSON.parse(await p.evaluate(() => window.jogo.save.emTexto()));
  const cara = await digitar(p, HALLOWEEN); await p.waitForTimeout(800); await foto(p, 'h-certo');
  if (cara === 'nega') { await falaInteira(p, 'Esse já foi'); ok(true, 'este save já tem tudo do Halloween'); } else {
    await p.click('.app-secreto .sim'); await p.waitForSelector('.app-secreto.pronto'); await p.click('.app-secreto .sim'); await p.waitForTimeout(800); await pronto(p); const s = await save(p);
    ok(s.premios.length - a.premios.length > 0 && s.premios.length <= a.premios.length + 44, `${s.premios.length - a.premios.length} peças do Halloween`);
    ok(!Object.keys(s.flags).some((f) => f.startsWith('halloween:') && !a.flags[f]) && s.memories.length === a.memories.length, 'o evento continua fora do jogo'); ok(!s.flags['natal:2026:fim'] || a.flags['natal:2026:fim'], 'e o Natal continua onde estava');
    await p.evaluate(() => window.jogo.abrirArmario?.()); await p.waitForTimeout(700); await foto(p, 'h-armario');
  }
  await p.context().close();
}
ok(!erros.length, `nenhum erro de console ${erros.slice(0, 3).join(' | ')}`); await browser.close();
console.log(falhas.length ? `\n${falhas.length} FALHARAM:\n- ${falhas.join('\n- ')}` : '\ntudo certo'); process.exit(falhas.length ? 1 : 0);
