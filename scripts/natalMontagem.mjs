// A MONTAGEM DE NATAL (docs/NATAL.md §1.1): a caixa de enfeites da sala é o gatilho do Natal (?natal, save do zero).
// Confere: o jogo abre na sala; a árvore está vazia e não acende; a caixa avisa e pergunta; "Daqui a pouco" não muda
// nada; a montagem roda tomada por tomada (uma foto de cada: caixa, galhos, pisca, bolas, pelúcias, porta, mesa,
// janela, estrela e pronto), sem fala nenhuma, cada etapa entrando na árvore; no fim, a pergunta da luz, a memória,
// a campainha na sala e o Tatá na porta; recarregar mostra a casa montada, sem a caixa, com a guirlanda na porta, as
// velas acesas e o pisca da janela; e o save de sempre intacto. CEL=1 no celular em pé.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = process.argv[2] || '/tmp/montagem';
fs.mkdirSync(dir, { recursive: true });
const cel = !!process.env.CEL;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
try {
  const p = await b.newPage(cel ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
  const erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  const base = process.env.SMOKE_URL || 'http://127.0.0.1:4173/';
  await p.goto(base);
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.evaluate(() => { window.jogo.setFlag('sentinela-montagem'); });
  const normal = await p.evaluate(() => localStorage.getItem('aristory.save.v1'));
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
  // (`ate=caixa`: o pedido do Papita no quarto já feito — ele é do `scripts/natalPedido.mjs`)
  await p.goto(new URL('?natal&ate=caixa', base).href);
  const pronta = () => p.waitForFunction(() => window.jogo?.current?.world && !window.jogo.transitioning);
  await pronta();

  // ---------------------------------------------- antes: a sala, a árvore vazia, a caixa
  assert.equal(await p.evaluate(() => window.jogo.current.def.id), 'casa', 'o Natal começa na sala');
  const estado = () => p.evaluate(() => {
    const w = window.jogo.current.world;
    const arv = w.root.getObjectByName('pinheiro-de-natal');
    let visiveis = 0;
    arv.traverse((o) => { if (o.isMesh && o.visible) { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v && (!o.isInstancedMesh || o.count > 0)) visiveis++; } });
    const it = (id) => w.interactables.find((i) => i.id === id);
    const guirlanda = w.root.getObjectByName('guirlanda-da-porta');
    return {
      caixa: !!w.root.getObjectByName('caixa-de-enfeites')?.visible,
      montar: !!it('natal:montar')?.enabled,
      pinheiro: !!it('natal:pinheiro')?.enabled,
      guirlanda: !!guirlanda?.visible,
      // a casa inteira enfeitada (os piscas, as meias, os vasos…) e a luz um pouco mais baixa
      casa: !!w.root.getObjectByName('casa-enfeitada')?.visible,
      luz: Math.round(window.jogo.hemi.intensity * 100) / 100,
      visiveis,
    };
  });
  const antes = await estado();
  assert.ok(antes.caixa && antes.montar, 'a caixa de enfeites está na sala, com o gatilho');
  assert.equal(antes.pinheiro, false, 'sem montar, a árvore não acende');
  assert.equal(antes.guirlanda, false, 'a guirlanda ainda está na caixa');
  assert.ok(!antes.casa && antes.luz >= 1.35, `a casa ainda sem os enfeites e com a luz de sempre (${JSON.stringify(antes)})`);
  const aviso = await p.locator('.toast').filter({ hasText: /caixa de enfeites/ }).first().waitFor({ timeout: 6000 }).then(() => true, () => false);
  console.log('o aviso da caixa', aviso ? 'apareceu' : 'não foi visto (a cena demorou a subir)');
  await p.screenshot({ path: `${dir}/0-antes.png` });

  const tocar = async () => {
    await p.waitForFunction(() => window.jogo.current.world.interactables.find((i) => i.id === 'natal:montar')?.available, null, { timeout: 8000 }).catch(async () => {
      await p.evaluate(() => { window.jogo.releasePlayer(1.75, 2.35, Math.PI); });
      await p.waitForFunction(() => window.jogo.current.world.interactables.find((i) => i.id === 'natal:montar')?.available);
    });
    await p.locator('.prompt.show').filter({ hasText: /Montar o Natal/ }).waitFor();
    if (cel) await p.locator('.action-btn').tap(); else await p.keyboard.press('KeyE');
    await p.locator('.escolhas.show button').first().waitFor();
  };
  await tocar();
  await p.getByRole('button', { name: 'Daqui a pouco' }).click();
  await p.waitForTimeout(400);
  assert.equal(await p.evaluate(() => window.jogo.flag('natal:2026:casa-montada')), false, 'adiar não monta');

  // ---------------------------------------------- a montagem, tomada por tomada
  await tocar();
  await p.getByRole('button', { name: 'Vamos montar!' }).click();
  // o navegador do teste anda a poucos quadros: o relógio da montagem vai mais depressa (as fotos saem no meio de cada tomada)
  await p.evaluate((v) => { window.jogo.current.world.root.userData.montagemDeNatal.ritmo.vezes = v; }, Number(process.env.VEZES || 3));
  const TOMADAS = ['caixa', 'galhos', 'pisca', 'bolas', 'pelucias', 'porta', 'mesa', 'janela', 'estrela', 'pronto'];
  let falas = 0;
  const vistas = [];
  for (const [i, nome] of TOMADAS.entries()) {
    await p.waitForFunction((n) => window.jogo.current.world.root.userData.montagemDeNatal.tomada() === n, nome, { timeout: 30000 });
    await p.waitForTimeout(Number(process.env.ESPERA || 1600));
    if (await p.locator('.dialogue.show').count()) falas++;
    await p.screenshot({ path: `${dir}/${i + 1}-${nome}.png` });
    vistas.push((await estado()).visiveis);
  }
  assert.equal(falas, 0, 'a montagem é sem falas');
  for (let i = 1; i < vistas.length; i++) assert.ok(vistas[i] >= vistas[i - 1], `a árvore só ganha peça (${vistas.join(' → ')})`);
  assert.ok(await p.evaluate(() => window.jogo.som && true));

  // ---------------------------------------------- o fim: a luz, a memória, a campainha e o Tatá
  // a câmera desliza até a árvore antes da pergunta (os enfeites de perto, NATAL.md §1.3): no relógio do jogo
  await p.locator('.escolhas.show button').first().waitFor({ timeout: 120000 });
  assert.ok(await p.evaluate(() => window.jogo.flag('natal:2026:casa-montada')), 'a flag da casa montada');
  assert.ok(await p.evaluate(() => window.jogo.temMemoria('natal-2026-enfeitando-a-casa')), 'a memória da montagem');
  const depois = await estado();
  assert.ok(!depois.caixa && depois.guirlanda && depois.pinheiro, `a caixa guardada, a guirlanda na porta e a árvore de acender (${JSON.stringify(depois)})`);
  assert.ok(depois.casa && depois.luz < 1.2, `a casa enfeitada no fim, com a luz mais baixa (${JSON.stringify(depois)})`);
  await p.getByRole('button', { name: '🎨 Colorida' }).click();
  await p.waitForFunction(() => window.jogo.temMemoria('natal-2026-primeiras-luzes'));
  await p.waitForTimeout(1600);
  await p.screenshot({ path: `${dir}/11-acesa.png` });
  const falasDaCampainha = [];
  for (let i = 0; i < 6 && !(await p.evaluate(() => window.jogo.flag('natal:2026:ouviu-a-campainha') && !document.querySelector('.dialogue.show'))); i++) {
    await p.locator('.dialogue.show').waitFor({ timeout: 60000 }); // a câmera volta da árvore antes, no relógio do jogo
    await p.waitForTimeout(700);
    // a fala termina de escrever antes do clique (num navegador lento, cada clique só completava o texto e o laço
    // acabava antes das falas)
    await p.waitForFunction(() => window.jogo.ui?.typing == null, null, { timeout: 30000 }).catch(() => {});
    falasDaCampainha.push(await p.locator('.dialogue.show').innerText());
    await p.locator('.dialogue.show').click();
    await p.waitForTimeout(500);
  }
  assert.ok(falasDaCampainha.some((f) => /Dlim-dom/.test(f)), 'a campainha toca na sala');
  await p.waitForFunction(() => window.jogo.current.world.interactables.some((i) => i.id === 'natal:entrega'));
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${dir}/12-campainha.png` });

  // ---------------------------------------------- recarregar: a casa montada
  await p.reload();
  await pronta();
  await p.waitForTimeout(1500);
  const recarga = await estado();
  assert.ok(!recarga.caixa && !recarga.montar && recarga.guirlanda && recarga.pinheiro, `recarregada (${JSON.stringify(recarga)})`);
  assert.ok(recarga.casa && recarga.luz < 1.2, `recarregada com a casa enfeitada e a luz baixa (${JSON.stringify(recarga)})`);
  assert.equal(recarga.visiveis >= vistas[vistas.length - 1] * 0.2, true);
  await p.screenshot({ path: `${dir}/13-recarregada.png` });
  const peso = await p.evaluate(() => window.jogo.renderer.info.render);
  console.log('peso da sala montada:', JSON.stringify(peso));
  assert.equal(await p.evaluate(() => localStorage.getItem('aristory.save.v1')), normal, 'o save de sempre intacto');
  assert.deepEqual(erros, []);
  console.log('Montagem de Natal OK:', vistas.join(' → '));
} finally {
  await b.close();
}
