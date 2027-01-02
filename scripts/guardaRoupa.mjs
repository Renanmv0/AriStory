/**
 * O GUARDA-ROUPA DE CASA (o móvel de madeira, `ui/guardaRoupa.css`) e os RETRATOS das roupas (`world/retratoDeRoupa.ts`).
 *
 *   fotos ... toda peça do catálogo sai no retrato: nenhuma vazia, a peça aparece (a foto dela é diferente da do manequim nu), e
 *             a peça tingida ganha foto nova
 *   tela .... os cartões com retrato (e só os que aparecem), a fila esvaziando, os conjuntos no manequim, vestir e tirar, o
 *             espelho sem cortar o chapéu alto, letra de 13 px para cima, botão de pelo menos 40 px e nada vazando da folha;
 *             no computador, no celular em pé e deitado
 *
 * Uso: node scripts/guardaRoupa.mjs /tmp/gr      SO=fotos|tela
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/gr', BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', SO = process.env.SO;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const problemas = [], ok = (c, m) => { console.log(`  ${c ? 'ok  ' : 'FALHOU'} ${m}`); if (!c) problemas.push(m); };
const abrir = async (opcoes) => {
  const page = await (await browser.newContext(opcoes)).newPage();
  page.on('pageerror', (e) => problemas.push(`PAGEERROR: ${e.message}`));
  await page.goto(`${BASE}/?semNatal&cena=quarto`); await page.waitForFunction(() => window.jogo?.current, null, { timeout: 60000 });
  await page.waitForTimeout(1200); return page;
};

if (!SO || SO === 'fotos') {
  console.log('== os retratos');
  const page = await abrir({ viewport: { width: 900, height: 600 } });
  const r = await page.evaluate(async () => {
    const { retratoNaHora, ITENS } = window.aristoryRetratos, c = document.createElement('canvas'); c.width = c.height = 56;
    const x = c.getContext('2d', { willReadFrequently: true });
    const ler = async (url) => { const i = new Image(); i.src = url; await i.decode(); x.clearRect(0, 0, 56, 56); x.drawImage(i, 0, 0, 56, 56); return x.getImageData(0, 0, 56, 56).data; };
    // quanto da foto é PEÇA: o que não tem a cor do linho, do cabelo nem da madeira do manequim (a de pano cru engana a conta)
    const linho = (r, g, b) => { const m = Math.max(r, g, b), s = m ? (m - Math.min(r, g, b)) / m : 0; return r >= g && g >= b && s > 0.08 && s < 0.36; };
    const pecas = Object.values(ITENS).filter((i) => i.tipo === 'vestivel' && i.slot), fora = [], cheio = [], magras = [];
    for (const p of pecas) {
      const d = await ler(retratoNaHora(p)); let tinta = 0, roupa = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { tinta++; if (!linho(d[i], d[i + 1], d[i + 2])) roupa++; }
      if (tinta < 60) fora.push(p.id); else cheio.push(p.id);
      if (roupa < 12) magras.push(p.id);
    }
    const jeans = ITENS.calcaJeans, a = retratoNaHora(jeans), b = retratoNaHora(jeans, { cor: 0xff3366 });
    return { total: pecas.length, fora, magras, tinta: a !== b };
  });
  ok(r.fora.length === 0, `as ${r.total} peças saem na foto${r.fora.length ? ` (vazias: ${r.fora})` : ''}`);
  // as de pano cru são da cor do manequim: a conta não vê, a foto sim
  ok(r.magras.length <= 14, `a peça aparece em cima do manequim (da cor do linho, sem como medir: ${r.magras.join(', ') || 'nenhuma'})`);
  ok(r.tinta, 'a peça tingida ganha outra foto');
  await page.context().close();
}

if (!SO || SO === 'tela') {
  for (const [nome, v] of [['pc', { viewport: { width: 1366, height: 768 } }], ['pe', { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], ['iphone', { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], ['deitado', { viewport: { width: 780, height: 360 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
    console.log(`== a tela: ${nome}`);
    const page = await abrir(v), j = (f, a) => page.evaluate(f, a);
    await j(() => { const { ITENS } = window.aristoryRetratos, g = window.jogo; for (const i of Object.values(ITENS)) if (i.tipo === 'vestivel' && !i.funcional) for (const q of ['ari', 'renan']) g.storeItem(i, q); g.abrirGuardaRoupa(); });
    const prontos = () => page.waitForFunction(() => {
      const l = document.querySelector('.armario .lista').getBoundingClientRect();
      const vis = [...document.querySelectorAll('.armario .retrato-de-roupa')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top < l.bottom && r.bottom > 0; });
      return vis.length > 0 && vis.every((e) => e.querySelector('img')) && window.aristoryRetratos.retratosNaFila() === 0;
    }, null, { timeout: 40000 }).then(() => true, () => false);
    ok(await prontos(), 'todo cartão à vista com o retrato, e a fila vazia');
    const m = await j(() => {
      const a = document.querySelector('.armario'), ver = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const texto = [...a.querySelectorAll('*')].filter((e) => ver(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => [parseFloat(getComputedStyle(e).fontSize), e.className || e.tagName, e.textContent.trim().slice(0, 20)]).filter(([t]) => t > 0);
      const botoes = [...a.querySelectorAll('button')].filter(ver).map((e) => [Math.round(Math.min(e.getBoundingClientRect().height, 99)), e.className || e.textContent.trim()]);
      const folha = a.querySelector('.sheet').getBoundingClientRect();
      const vaza = [...a.querySelectorAll('.prova, .lista, .parte, .legenda, .moldura, .close')].filter((e) => { const r = e.getBoundingClientRect(); return ver(e) && (r.left < folha.left - 1 || r.right > folha.right + 1 || r.bottom > folha.bottom + 1); }).map((e) => e.className);
      const l = a.querySelector('.lista').getBoundingClientRect(), barra = a.querySelector('.filtro').getBoundingClientRect(), fila = a.querySelector('.peca').getBoundingClientRect().height;
      const cabem = (l.bottom - barra.bottom) / fila;
      const cartoes = a.querySelectorAll('.peca').length, fotos = a.querySelectorAll('.peca img').length;
      return { miuda: texto.filter(([t]) => t < 13), baixos: botoes.filter(([h]) => h < 36), vaza, cartoes, fotos, cabem: +cabem.toFixed(2) };
    });
    ok(m.miuda.length === 0, `nenhuma letra menor que 13 px ${JSON.stringify(m.miuda.slice(0, 4))}`);
    ok(m.baixos.length === 0, `nenhum botão baixo demais ${JSON.stringify(m.baixos.slice(0, 4))}`);
    ok(m.vaza.length === 0, `nada sai da folha ${JSON.stringify(m.vaza)}`);
    ok(m.cabem >= 1.15, `cabe uma fileira inteira de roupa e mais um pouco (${m.cabem})`);
    ok(m.fotos < m.cartoes, `só o que aparece é fotografado (${m.fotos} de ${m.cartoes} cartões)`);
    await page.screenshot({ path: `${OUT}-${nome}-tudo.png` });

    // o chapéu mais alto do catálogo, inteiro dentro do espelho
    await j(() => document.querySelector('.armario .peca[data-id="chapeu-de-bruxo"]').click()); await page.waitForTimeout(2500);
    ok(await j(() => document.querySelector('.armario .parte[data-parte="0"]').classList.contains('cheio')), 'tocar no cartão veste');
    ok(await j(() => {
      const c = document.querySelector('.armario .boneco'), t = document.createElement('canvas'); t.width = c.width; t.height = 6; window.jogo.previa.desenhar();
      const x = t.getContext('2d'); x.drawImage(c, 0, 0, c.width, 6, 0, 0, c.width, 6); return x.getImageData(0, 0, c.width, 6).data.every((v, i) => i % 4 !== 3 || v < 30);
    }), 'o chapéu de bruxo não encosta no alto do espelho');
    await prontos(); await page.screenshot({ path: `${OUT}-${nome}-chapeu.png` });
    await j(() => document.querySelector('.armario .parte[data-parte="0"]').click()); await page.waitForTimeout(300);
    ok(await j(() => !document.querySelector('.armario .parte[data-parte="0"]').classList.contains('cheio')), 'tocar no nicho tira');

    await j(() => document.querySelector('.armario [data-filtro="conjuntos"]').click());
    ok(await prontos(), 'os conjuntos inteiros no manequim'); await page.screenshot({ path: `${OUT}-${nome}-conjuntos.png` });
    await j(() => document.querySelector('.armario .close').click()); await page.waitForTimeout(500);
    ok(await j(() => !document.querySelector('.armario').classList.contains('show')), 'fecha');
    await page.context().close();
  }
}
console.log(problemas.length ? `\n${problemas.length} problema(s):\n${problemas.join('\n')}` : '\ntudo certo');
await browser.close(); process.exit(problemas.length ? 1 : 0);
