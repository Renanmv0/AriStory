/**
 * A BOUTIQUE NO NATAL e A HISTÓRIA DO NOEL (`docs/NATAL.md` §5.13, pedido do Renan, 2026-12-15).
 *
 *  - SEM: sem o `?natal` e antes da primeira neve, a loja e a fachada de sempre (nada de Natal);
 *  - LOJA (`?natal&ate=ceia`): a loja enfeitada por dentro (a árvore no canto, os festões, os bustos de gorro, o
 *    mezanino) e a fachada no parque, com fotos e o peso;
 *  - HISTORIA (`?natal&ate=dia`): o "Feliz Natal, Estella!" na porta, o "Conta!", o FLASHBACK na loja (o filtro
 *    de lembrança forte no começo e desbotando sozinho, a dupla escondida, o Noel falando acelerado, as quatro
 *    provas e a de Papai Noel, a Valentina, o visor e as polaroides), uma foto a cada fase, a volta à calçada, o fim,
 *    a memória e a flag; e recarregar com a Estella de volta ao "Falar com a Estella".
 *
 * Uso: node scripts/natalBoutique.mjs /tmp/nb   (SO=sem|loja|historia; CEL=1 no celular em pé; VEZES=2 acelera;
 *   DBG=1 imprime onde estão o Noel e a Estella a cada plano; PARAR=n para no n-ésimo plano, só para depurar — as
 *   conferências do fim falham com ele)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/nbq';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO ?? '';
const VEZES = Number(process.env.VEZES ?? 2);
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
p.setDefaultTimeout(300000);
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const sufixo = CEL ? '-cel' : '';
const SAVE = 'aristory.save.v1.natal-2026';
const abrir = async (q, limpar = true) => {
  if (limpar && p.url().startsWith(BASE)) await p.evaluate((k) => localStorage.removeItem(k), SAVE);
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(900);
};
const quadros = (n = 3) => p.evaluate((n) => new Promise((r) => {
  let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
}), n);
const foto = async (nome) => { await quadros(3); await p.screenshot({ path: `${OUT}/${nome}${sufixo}.png` }); };
const cena = () => p.evaluate(() => window.jogo.current?.def.id);
const tem = (nome) => p.evaluate((n) => !!window.jogo.current.world.root.getObjectByName(n), nome);
const peso = () => p.evaluate(() => ({ calls: window.jogo.renderer.info.render.calls, tris: window.jogo.renderer.info.render.triangles }));
/** a fala aberta agora ("quem: texto"), sem fechar */
const falaAberta = () => p.evaluate(() => {
  const d = document.querySelector('.dialogue.show');
  if (!d) return null;
  return { quem: d.querySelector('.who')?.textContent ?? '', texto: d.querySelector('.text')?.textContent ?? '', rapida: d.classList.contains('acelerada'), pergunta: !!document.querySelector('.escolhas.show button') };
});
/** fecha a fala aberta (clicando), devolvendo "quem: texto" */
const passarFala = async () => {
  let antes = '', iguais = 0;
  for (let i = 0; i < 40 && iguais < 2; i++) {
    await p.waitForTimeout(250);
    const agora = await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent ?? '');
    iguais = agora && agora === antes ? iguais + 1 : 0;
    antes = agora;
  }
  const f = await p.evaluate(() => {
    const d = document.querySelector('.dialogue.show');
    if (!d || document.querySelector('.escolhas.show button')) return null;
    const r = `${d.querySelector('.who')?.textContent ?? ''}: ${d.querySelector('.text')?.textContent ?? ''}`;
    d.click();
    return r;
  });
  await p.waitForTimeout(200);
  await p.evaluate((f) => {
    const d = document.querySelector('.dialogue.show');
    if (d && f && f.endsWith(d.querySelector('.text')?.textContent ?? '\u0000') && !document.querySelector('.escolhas.show button')) d.click();
  }, f);
  await p.waitForTimeout(200);
  return f;
};
const escolher = (texto) => p.evaluate((t) => {
  const b = [...document.querySelectorAll('.escolhas.show button')].find((x) => x.textContent.includes(t));
  b?.click();
  return !!b;
}, texto);

if (parte('sem')) {
  for (const q of ['?semNatal&cena=lojinha', '?natal&ate=caixa&cena=lojinha']) {
    await abrir(q);
    ok(!(await tem('natal-na-boutique')), `${q}: a loja sem enfeite de Natal`);
  }
  for (const q of ['?semNatal&cena=villa-lobos', '?natal&ate=caixa&cena=villa-lobos']) {
    await abrir(q);
    ok(!(await tem('natal-na-fachada-da-boutique')), `${q}: a fachada sem enfeite de Natal`);
  }
}

if (parte('loja')) {
  await abrir('?semNatal&cena=lojinha');
  await foto('loja-antes');
  const antes = await peso();
  await abrir('?natal&ate=ceia&cena=lojinha');
  ok(await tem('natal-na-boutique'), 'desde a primeira neve: a loja enfeitada');
  ok(await tem('pinheiro-de-natal'), 'o pinheiro no canto do fundo');
  const figueiraEscondida = await p.evaluate(() => {
    let n = 0;
    window.jogo.current.world.root.traverse((o) => { if (o.userData.peca === 'figueira' && !o.visible) n++; });
    return n;
  });
  ok(figueiraEscondida === 2, `as duas figueiras dão lugar às árvores (${figueiraEscondida})`);
  await foto('loja-natal');
  const depois = await peso();
  console.log(`  peso do térreo: ${antes.calls} → ${depois.calls} desenhos, ${antes.tris} → ${depois.tris} triângulos`);
  // de perto: a árvore e o caixa; o pódio de gorro; o cantinho com o festão
  for (const [nome, x, z, zoom] of [['arvore', 5.2, -2.8, 5], ['podio', 5.0, 2.6, 4.5], ['cantinho', -4.6, 2.6, 5.5]]) {
    await p.evaluate(([x, z, zoom]) => { window.jogo.debugPlace(x, z); window.jogo.setZoom(zoom); }, [x, z, zoom]);
    await p.waitForTimeout(500);
    await foto(`loja-perto-${nome}`);
  }
  // o mezanino (o gancho do andar)
  const subiu = await p.evaluate(() => {
    const w = window.jogo.current.world;
    const sup = w.root.getObjectByName('natal-no-mezanino');
    return !!sup;
  });
  ok(subiu, 'o mezanino enfeitado');
  await abrir('?natal&ate=ceia&cena=villa-lobos');
  ok(await tem('natal-na-fachada-da-boutique'), 'a fachada enfeitada no parque');
  await p.evaluate(() => { window.jogo.debugPlace(-31.2, -15.2); window.jogo.setZoom(9); });
  await p.waitForTimeout(600);
  await foto('fachada');
  await p.evaluate(() => { window.jogo.setZoom(5.5); });
  await p.waitForTimeout(400);
  await foto('fachada-perto');
}

/** os looks do Noel no caderno de figurinos (a tecla C), e o caderno fechado de novo */
async function looksDoNoel() {
  await p.keyboard.press('KeyC');
  await p.waitForSelector('.caderno-de-figurinos.show', { timeout: 10000 });
  const looks = await p.$$eval('.caderno-de-figurinos [data-pessoa="noel"] [data-acao="look"]', (e) => e.map((x) => x.dataset.look));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  return looks;
}
const PROVAS = ['prova:rena', 'prova:elfo', 'prova:presente', 'prova:arvore'];

if (parte('historia')) {
  await abrir('?natal&ate=dia&cena=villa-lobos');
  const antes = await looksDoNoel();
  ok(antes.length > 1 && PROVAS.every((l) => !antes.includes(l)), `antes da história, o caderno sem as provas do Noel (${antes.join(', ')})`);
  await p.evaluate(() => window.jogo.debugPlace(-31.6, -16.5, -Math.PI / 2));
  await p.waitForTimeout(700);
  const rotulo = await p.evaluate(() => window.jogo.current.world.interactables.find((i) => i.id === 'parque:estella')?.label);
  ok(rotulo === 'Feliz Natal, Estella!', `na porta, no dia 25: "${rotulo}"`);
  await foto('porta-dia25');
  await p.keyboard.press('KeyE');
  const falas = [];
  for (let i = 0; i < 12; i++) {
    const f = await falaAberta();
    if (f?.pergunta) break;
    const r = await passarFala();
    if (r) falas.push(r);
  }
  ok(falas[0]?.includes('Feliz Natal, Estella!'), `o feliz Natal abre a conversa (${falas[0]})`);
  ok(await escolher('Conta!'), 'a pergunta "Conta!"');
  falas.push(await passarFala());
  // a fala da Estella antes da troca pode ainda estar na tela: passa o que sobrar até a loja subir
  let sobrou = 0;
  let naLoja = false;
  for (let i = 0; i < 60 && !naLoja; i++) {
    naLoja = await p.evaluate(() => window.jogo.current?.def.id === 'lojinha' && !!window.jogo.current.world.root.userData.flashbackDoNoel);
    if (naLoja) break;
    if (await falaAberta()) { await passarFala(); sobrou += 1; } else await p.waitForTimeout(1500);
  }
  if (sobrou) console.log(`  (passou ${sobrou} fala(s) que sobraram antes da troca)`);
  if (!naLoja) {
    const estado = await p.evaluate(() => ({
      cena: window.jogo.current?.def.id,
      fala: document.querySelector('.dialogue.show .text')?.textContent ?? null,
      veu: document.querySelector('.veil')?.className ?? null,
    }));
    console.log('  a loja não subiu:', JSON.stringify(estado));
  }
  await p.waitForFunction(() => window.jogo.current?.def.id === 'lojinha' && window.jogo.current.world.root.userData.flashbackDoNoel, null, { timeout: 60000 });
  await p.evaluate((v) => { window.jogo.current.world.root.userData.flashbackDoNoel.vezes = v; }, VEZES);
  await quadros(4);
  const lembranca = await p.evaluate(() => window.jogo.efeitosDeTela());
  ok(lembranca.passes.includes('lembranca') && lembranca.lembranca > 0.9, `o filtro de flashback no começo (força ${lembranca.lembranca})`);
  const dupla = await p.evaluate(() => ({ eu: window.jogo.player.object.visible, ele: window.jogo.companionObject.visible }));
  ok(!dupla.eu && !dupla.ele, 'a dupla escondida no flashback');
  await foto('flash-00-lembranca');
  // o resto da cena: passa as falas e fotografa cada fase nova e as primeiras fotos do visor
  const DEBUG = !!process.env.DBG;
  const fases = new Set();
  const planos = new Set();
  const foraDoEspelho = [];
  let fotosVistas = 0, desbotou = false, rapidas = 0, faseAnt = '';
  const doNoel = [];
  for (let i = 0; i < 1500; i++) {
    if ((await cena()) !== 'lojinha') break;
    const e = await p.evaluate(() => {
      const f = window.jogo.current.world.root.userData.flashbackDoNoel;
      const ef = window.jogo.efeitosDeTela();
      if (!f) return null;
      const n = f.noel.group.position;
      // o espelho do mezanino (a planta da loja: x 3,4, z −4,4)
      return {
        fase: f.fase, fotos: f.fotos, prova: f.prova, lembranca: ef.lembranca, passes: ef.passes, plano: f.plano, andar: f.andar,
        noel: { y: n.y, aoEspelho: Math.hypot(n.x - 3.4, n.z + 4.4) }, ex: f.estella.group.position.x,
        dbg: `noel ${n.x.toFixed(2)},${n.z.toFixed(2)} ry ${f.noel.group.rotation.y.toFixed(2)} | estella ${f.estella.group.position.x.toFixed(2)},${f.estella.group.position.z.toFixed(2)} ry ${f.estella.group.rotation.y.toFixed(2)} pai ${f.estella.group.parent?.type} alvo ${Math.atan2(n.x - f.estella.group.position.x, n.z - f.estella.group.position.z).toFixed(2)} cabeca ${(() => { const c = f.estella.group.getObjectByName('cabeca-da-estella'); if (!c) return '?'; const v = c.getWorldPosition(c.position.clone()); const o = f.estella.group.getWorldPosition(c.position.clone()); return `${(v.x - o.x).toFixed(2)},${(v.z - o.z).toFixed(2)}`; })()}`,
      };
    });
    if (!e) break;
    if (!e.passes.includes('lembranca')) desbotou = true;
    if (e.fase !== faseAnt) {
      faseAnt = e.fase;
      fases.add(e.fase);
      await p.waitForTimeout(500);
      await foto(`flash-${String(fases.size).padStart(2, '0')}-${e.fase}`);
    }
    if (e.plano && !planos.has(e.plano)) {
      planos.add(e.plano);
      if (DEBUG) console.log('   ', e.plano, e.dbg);
      if (process.env.PARAR && planos.size >= Number(process.env.PARAR)) break;
      await p.waitForTimeout(350);
      await foto(`plano-${String(planos.size).padStart(2, '0')}-${e.plano}`);
    }
    // a subida da Estella na escada: uma foto no meio e outra perto do fim (a de começo é a do plano)
    if (e.plano === 'estella-na-escada') {
      for (const [nome, ate] of [['escada-meio', -0.5], ['escada-fim', -1.6]]) {
        if (e.ex < ate && !planos.has(nome)) { planos.add(nome); await foto(`plano-${nome}`); }
      }
    }
    if (e.fotos > fotosVistas) {
      fotosVistas = e.fotos;
      if (!(e.andar === 1 && e.noel.y > 3.5 && e.noel.aoEspelho < 2.2)) foraDoEspelho.push(`${e.fotos}: andar ${e.andar}, y ${e.noel.y.toFixed(2)}, ${e.noel.aoEspelho.toFixed(2)} m do espelho`);
      if ([1, 3, 6, 9, 13].includes(e.fotos)) await foto(`flash-foto-${String(e.fotos).padStart(2, '0')}-${e.prova}`);
    }
    const f = await falaAberta();
    // (a volta ao parque já pode ter começado: a fala de lá é do fim, e não daqui)
    if (f && (await cena()) !== 'lojinha') break;
    if (f) {
      if (f.quem === 'Noel') { doNoel.push(f); if (f.rapida) rapidas++; }
      await passarFala();
    } else await p.waitForTimeout(200);
  }
  console.log(`  fases: ${[...fases].join(' → ')}`);
  ok(['escada', 'rena', 'elfo', 'valentina', 'presente', 'arvore', 'ideia', 'tres-dias', 'sessao-final', 'saida'].every((f) => fases.has(f)), 'as fases todas, em ordem');
  console.log(`  planos: ${[...planos].join(' · ')}`);
  ok(planos.size >= 14 && ['estella-na-escada', 'valentina-na-escada', 'escada-ao-contrario', 'espelho', 'reacao', 'holandes', 'foto-anjinho', 'foto-espelho'].every((n) => planos.has(n)),
    `a direção de câmera: ${planos.size} planos, com os gags (a escada, o espelho, a reação, o holandês, o anjinho)`);
  ok(foraDoEspelho.length === 0, `toda foto no mezanino, na frente do espelho${foraDoEspelho.length ? ` (${foraDoEspelho.join('; ')})` : ''}`);
  ok(fotosVistas >= 15, `a sessão de fotos (${fotosVistas} cliques)`);
  ok(desbotou, 'o filtro de flashback desbotou e saiu da fila');
  ok(doNoel.length > 0 && rapidas === doNoel.length, `o Noel fala sempre acelerado (${rapidas} de ${doNoel.length})`);
  await p.waitForFunction(() => window.jogo.current?.def.id === 'villa-lobos' && !window.jogo.transitioning, null, { timeout: 120000 });
  await p.waitForTimeout(800);
  const visor = await p.evaluate(() => document.querySelector('.visor-de-foto')?.classList.contains('show'));
  ok(!visor, 'o visor fecha na volta ao parque');
  await foto('volta-calcada');
  const fim = [];
  for (let i = 0; i < 12; i++) {
    const r = await passarFala();
    if (!r) break;
    fim.push(r);
  }
  ok(fim[0]?.includes('E foi assim'), `a Estella fecha a história (${fim[0]})`);
  await p.waitForTimeout(500);
  const salvo = await p.evaluate(() => ({ flag: window.jogo.flag('natal:2026:historia-do-noel'), mem: window.jogo.save?.memorias?.includes?.('natal-historia-do-noel') ?? null }));
  ok(salvo.flag, 'a flag da história');
  const rot2 = await p.evaluate(() => window.jogo.current.world.interactables.find((i) => i.id === 'parque:estella')?.label);
  ok(rot2 === 'Falar com a Estella', `depois, a Estella de sempre ("${rot2}")`);
  await abrir('?natal&cena=villa-lobos', false);
  const rot3 = await p.evaluate(() => window.jogo.current.world.interactables.find((i) => i.id === 'parque:estella')?.label);
  ok(rot3 === 'Falar com a Estella', `recarregando, não repete ("${rot3}")`);
  // as roupas que ele provou viram opção no caderno de figurinos (pedido do Renan)
  const depois = await looksDoNoel();
  ok(PROVAS.every((l) => depois.includes(l)), `depois da história, as quatro provas no caderno do Noel (${depois.join(', ')})`);
  // e vestem nele na hora, que ele está no parque no dia 25
  await p.evaluate(() => {
    let n = null;
    window.jogo.current.world.root.traverse((o) => { if (!n && o.userData.peca === 'noel') n = o; });
    window.jogo.debugPlace(n.position.x + 1.6, n.position.z + 1.6, 0);
  });
  for (const look of PROVAS) {
    await p.keyboard.press('KeyC');
    await p.waitForSelector('.caderno-de-figurinos.show');
    await p.click(`.caderno-de-figurinos [data-pessoa="noel"] [data-look="${look}"]`);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(500);
    const vestido = await p.evaluate(() => {
      let n = null;
      window.jogo.current.world.root.traverse((o) => { if (!n && o.userData.peca === 'noel') n = o; });
      window.jogo.focusCamera(n);
      window.jogo.setZoom(3.2);
      return n.userData.figurino?.look ?? 'de-sempre';
    });
    ok(vestido === look, `o Noel veste ${look} pelo caderno (${vestido})`);
    await p.waitForTimeout(700);
    await foto(`caderno-${look.replace('prova:', '')}`);
  }
}

ok(erros.length === 0, `sem erros de console${erros.length ? `: ${erros.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
