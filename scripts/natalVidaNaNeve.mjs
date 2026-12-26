/**
 * A VIDA NA NEVE (`eventos/natal/vidaNaNeve.ts`, `docs/NATAL.md` §5.4), com ?natal&ate=dia:
 *
 * - CHÃO: a neve de pisar perguntada por um raio (o gramado nevado sim; o caminho varrido, a praça, o lago não);
 * - PEGADAS: a dupla anda seis metros na neve fofa e deixa a fila de pisadas (os dois), elas somem devagar, e no
 *   caminho varrido ninguém deixa marca; a turma também pisa (patinha);
 * - BAFO: a fumacinha sai da boca dos dois e da turma (os bichos com cabeça achada), com foto de perto;
 * - GALHO: passar rente às árvores derruba o pó de neve (o "pof"), e a neve na cabeça: cai, fica no cocuruto, a
 *   pessoa se sacode e o par ri; com foto de cada momento;
 * - PESO: os desenhos a mais por quadro (as cinco malhas da vida na neve);
 * - CLUBE: a mesma vida no clube nevado (o gramado sim, o deque e a piscina não);
 * - SEM NEVE: sem o ?natal o parque não tem nada disto.
 *
 * Uso: node scripts/natalVidaNaNeve.mjs /tmp/vn   (SO=chao|pegadas|bafo|galho|peso|clube|sem; CEL=1 no celular em pé)
 */
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = process.argv[2] ?? '/tmp/vn';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = !!process.env.CEL;
const SO = process.env.SO ? process.env.SO.split(',') : null;
const parte = (n) => !SO || SO.includes(n);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const ctx = await browser.newContext(CEL ? { ...devices['iPhone 13'] } : { viewport: { width: 640, height: 640 } });
const p = await ctx.newPage();
p.setDefaultTimeout(240000);
p.on('pageerror', (e) => erros.push(e.message));

const V = 'window.jogo.current.world.root.userData.vidaNaNeve';
const abrir = async (url, comVida = true) => {
  await p.goto(`${BASE}/${url}`);
  await p.waitForFunction(() => window.jogo?.current?.world && !window.jogo.transitioning);
  if (comVida) await p.waitForFunction(`!!${V}`);
  await p.waitForTimeout(1200);
};
/** espera o jogo desenhar `n` quadros (o relógio do teste é lento: tudo que anda espera quadro) */
const quadros = async (n = 1) => {
  const f0 = await p.evaluate(() => window.jogo.renderer.info.render.frame);
  await p.waitForFunction((f) => window.jogo.renderer.info.render.frame >= f, f0 + n);
};
const estado = () => p.evaluate(`(() => { const v = ${V}; return { pegadas: v.pegadas, sapatos: v.sapatos.vivas, patinhas: v.patinhas.vivas, bolinhas: v.bolinhas, bafos: { ...v.bafos }, bichos: v.bichosRespirando, galhos: v.galhos, quedas: v.quedas, naCabeca: v.naCabeca }; })()`);
const camera = (de, para, fov = 45) => p.evaluate(([de, para, fov]) => {
  const Vc = window.jogo.playerPosition().constructor;
  window.jogo.setCameraOmbro(new Vc(...de), new Vc(...para), fov);
}, [de, para, fov]);
/** um trecho reto de `metros` em +X onde o chão é todo do jeito pedido (1 neve, 0 sem), longe de galho */
const trecho = (forca, metros, longe = 4) => p.evaluate(`(() => { const v = ${V}; const r = window.jogo.current.world.root;
  const galhos = r.children.filter(c => c.userData.peca === 'arvore' || c.userData.peca === 'poste').map(c => c.position);
  for (let z = 30; z > -30; z -= 0.5) for (let x = -40; x < 40; x += 0.5) {
    let ok = true;
    for (let i = 0; i <= ${metros} * 2 && ok; i++) for (const dz of [-0.2, 0.2, -1.6, -0.8]) if (v.neveEm(x + i * 0.5, z + dz) !== ${forca}) ok = false;
    if (!ok) continue;
    if (galhos.some(g => Math.hypot(g.x - (x + ${metros} / 2), g.z - z) < ${longe} + ${metros} / 2)) continue;
    return { x, z };
  }
  return null; })()`);
/** anda os dois em +X, um passo de 25 cm por quadro (o `debugPlace` leva o par junto) */
const andar = async (de, metros) => {
  for (let i = 0; i <= metros * 4; i++) {
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, Math.PI / 2), [de.x + i * 0.25, de.z]);
    await quadros(1);
  }
};

// ------------------------------------------------------------------ o parque nevado
if (['chao', 'pegadas', 'bafo', 'galho', 'peso'].some(parte)) {
  await abrir('?natal&ate=dia&cena=villa-lobos&em=-9,26');

  if (parte('chao')) {
    const c = await p.evaluate(`(() => { const v = ${V}; return { neve: v.neveEm(-9, 26), caminho: v.neveEm(1, 20), praca: v.neveEm(0, -16.5), lago: v.neveEm(-22, 12) }; })()`);
    ok(c.neve === 1 && c.caminho === 0 && c.praca === 0 && c.lago === 0, `a neve de pisar: gramado ${c.neve}, caminho ${c.caminho}, praça ${c.praca}, lago ${c.lago}`);
    const e = await estado();
    ok(e.galhos > 40, `${e.galhos} árvores e postes derrubam neve`);
  }

  if (parte('pegadas')) {
    const neve = await trecho(1, 6);
    ok(!!neve, `um trecho de neve fofa para andar (${JSON.stringify(neve)})`);
    await p.evaluate(`${V}.ritmo.vezes = 1`);
    const antes = (await estado()).sapatos;
    await andar(neve, 6);
    let e = await estado();
    const novas = e.sapatos - antes;
    ok(novas >= 18, `os dois andando 6 m na neve deixam ${novas} pisadas de bota`);
    await camera([neve.x + 3.4, 4.6, neve.z + 4.4], [neve.x + 3.4, 0, neve.z - 0.6], 42);
    await quadros(2);
    await p.screenshot({ path: `${OUT}/pegadas-1-de-perto.png` });
    await p.evaluate(() => window.jogo.setCameraOmbro(null));
    await quadros(2);
    await p.screenshot({ path: `${OUT}/pegadas-2-isometrica.png` });

    // no caminho varrido, nada
    const caminho = await trecho(0, 3, 2);
    ok(!!caminho, `um trecho de caminho varrido (${JSON.stringify(caminho)})`);
    const antesDoCaminho = (await estado()).sapatos;
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, Math.PI / 2), [caminho.x, caminho.z]);
    await quadros(2);
    // o par vem 1,2 m atrás e 40 cm de lado: só o que joga é medido (ele anda na faixa varrida)
    await andar(caminho, 3);
    e = await estado();
    ok(e.sapatos - antesDoCaminho <= 6, `no caminho varrido quase ninguém deixa marca (${e.sapatos - antesDoCaminho} pisadas, só do par que pisa na beira)`);

    // somem devagar: aceleradas, viram nada
    await p.evaluate(`${V}.ritmo.vezes = 60`);
    await p.waitForFunction(`${V}.sapatos.vivas === 0`, null, { timeout: 120000 }).catch(() => {});
    e = await estado();
    ok(e.sapatos === 0, `as pegadas somem com o tempo (${e.sapatos} ainda à vista)`);
    await p.evaluate(`${V}.ritmo.vezes = 1`);
  }

  if (parte('bafo')) {
    const neve = await trecho(1, 2);
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, Math.PI / 2), [neve.x, neve.z]);
    await quadros(3);
    const c = await p.evaluate(() => { const a = window.jogo.cabecaDe('jogador'); return { x: a.x, y: a.y, z: a.z }; });
    await camera([c.x + 1.0, c.y + 0.25, c.z + 2.2], [c.x + 0.45, c.y - 0.05, c.z], 38);
    await quadros(2);
    const antes = (await estado()).bafos.dupla;
    await p.evaluate(`${V}.bafejar('jogador')`);
    await quadros(2);
    await p.screenshot({ path: `${OUT}/bafo-1-dupla.png` });
    await quadros(2);
    await p.screenshot({ path: `${OUT}/bafo-2-dupla.png` });
    let e = await estado();
    ok(e.bafos.dupla > antes && e.bolinhas > 0, `o bafo da dupla sai (${e.bafos.dupla - antes} bafos, ${e.bolinhas} bolinhas no ar)`);

    // a turma respira (procurada de tempos em tempos)
    await p.waitForFunction(`${V}.bichosRespirando >= 5`, null, { timeout: 120000 }).catch(() => {});
    e = await estado();
    ok(e.bichos >= 5, `${e.bichos} da turma com boca achada`);
    const bicho = await p.evaluate(() => {
      const r = window.jogo.current.world.root;
      const lista = [];
      r.traverse((x) => { const b = x.userData.bicho; if (b && x === b.group && b.cabecaDoBicho && x.visible) lista.push(b); });
      const b = lista.find((b) => b.group.userData.peca === 'gina') ?? lista[0];
      const cab = b.cabecaDoBicho.getWorldPosition(b.group.position.clone());
      const f = new cab.constructor(0, 0, 1).transformDirection(b.cabecaDoBicho.matrixWorld);
      return { nome: b.group.userData.peca, x: cab.x, y: cab.y, z: cab.z, fx: f.x, fz: f.z };
    });
    await camera([bicho.x + bicho.fx * 1.4 + bicho.fz * 2.2, bicho.y + 0.3, bicho.z + bicho.fz * 1.4 - bicho.fx * 2.2], [bicho.x + bicho.fx * 0.5, bicho.y - 0.1, bicho.z + bicho.fz * 0.5], 40);
    await quadros(2);
    const antesT = (await estado()).bafos.turma;
    await p.evaluate(`${V}.bafejar('turma')`);
    await quadros(3);
    await p.screenshot({ path: `${OUT}/bafo-3-${bicho.nome}.png` });
    e = await estado();
    ok(e.bafos.turma > antesT, `a turma solta o bafo (${e.bafos.turma - antesT}; foto de ${bicho.nome})`);
    await p.evaluate(() => window.jogo.setCameraOmbro(null));
  }

  if (parte('galho')) {
    // passando rente a árvores de verdade (o sorteio: três quartos das vezes), até uma derrubar
    await p.evaluate(`${V}.ritmo.vezes = 8`);
    const arvores = await p.evaluate(() => window.jogo.current.world.root.children.filter((c) => c.userData.peca === 'arvore').map((c) => ({ x: c.position.x, z: c.position.z })).filter((a) => Math.abs(a.x) < 36 && Math.abs(a.z) < 26).slice(0, 12));
    const quedas0 = (await estado()).quedas;
    // chega ANDANDO (um passo de 25 cm por quadro, na diagonal): pulo de lugar não derruba
    for (const a of arvores) {
      for (let i = 0; i <= 10; i++) {
        const k = 3 - i * 0.25;
        await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, -3 * Math.PI / 4), [a.x + k * 0.72, a.z + k * 0.72]);
        await quadros(1);
      }
      await quadros(2);
      if ((await estado()).quedas > quedas0) break;
    }
    let e = await estado();
    ok(e.quedas > quedas0, `passar andando rente às árvores derruba a neve (${e.quedas - quedas0} queda)`);
    // pulo de lugar (a cena que reposiciona) não derruba, nem sem sorteio e sem espera
    await p.evaluate(`${V}.ritmo.sempreCai = true`);
    const pulo0 = (await estado()).quedas;
    for (const a of arvores.slice(-4)) {
      await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 3, z + 3, Math.PI / 4), [a.x, a.z]);
      await quadros(2);
      await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 0.55, z + 0.55, Math.PI / 4), [a.x, a.z]);
      await quadros(3);
    }
    ok((await estado()).quedas === pulo0, 'aparecer do lado da árvore (sem andar) não derruba');
    // travado numa cena, também não
    await p.evaluate(() => window.jogo.lockPlayer(true));
    const travado0 = (await estado()).quedas;
    const t = arvores[arvores.length - 1];
    for (let i = 0; i <= 10; i++) {
      const k = 3 - i * 0.25;
      await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, -3 * Math.PI / 4), [t.x + k * 0.72, t.z + k * 0.72]);
      await quadros(1);
    }
    ok((await estado()).quedas === travado0, 'travado numa cena, passar rente não derruba');
    await p.evaluate(() => window.jogo.lockPlayer(false));
    // e a prova de que a régua mede: solto, andando, sem sorteio, cai
    const solto0 = (await estado()).quedas;
    for (let i = 0; i <= 10; i++) {
      const k = 3 - i * 0.25;
      await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, -3 * Math.PI / 4), [t.x + k * 0.72, t.z + k * 0.72]);
      await quadros(1);
    }
    ok((await estado()).quedas > solto0, 'solto, a mesma passada derruba');
    await p.evaluate(`${V}.ritmo.sempreCai = false`);
    await p.evaluate(`${V}.ritmo.vezes = 1`);

    // na cabeça
    const a = arvores[0];
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 1.1, z + 1.1, Math.PI / 4), [a.x, a.z]);
    await quadros(4);
    const cab = await p.evaluate(() => { const c = window.jogo.cabecaDe('jogador'); return { x: c.x, y: c.y, z: c.z }; });
    await camera([cab.x + 3.2, cab.y + 1.4, cab.z + 3.6], [cab.x - 0.3, cab.y + 0.1, cab.z - 0.3], 46);
    await quadros(2);
    // a passada solta de antes pode ter posto neve na cabeça de alguém: espera ela ser sacudida antes de contar
    await p.waitForFunction(`${V}.montinho('jogador') === null && ${V}.montinho('parceiro') === null`, null, { timeout: 120000 });
    const naCabeca0 = (await estado()).naCabeca;
    await p.evaluate(`${V}.derrubar('jogador', true)`);
    await quadros(2);
    await p.screenshot({ path: `${OUT}/galho-1-caindo.png` });
    await p.waitForFunction(`${V}.montinho('jogador') === 'em-cima'`);
    await quadros(1);
    const onde = await p.evaluate(() => {
      const t = window.jogo.cocurutoDe('jogador');
      const m = window.jogo.current.world.root.children.find((c) => c.name === 'neve-na-cabeca' && c.visible);
      return m ? { d: Math.hypot(m.position.x - t.x, m.position.z - t.z), dy: m.position.y - t.y } : null;
    });
    ok(!!onde && onde.d < 0.05 && onde.dy < 0 && onde.dy > -0.15, `o montinho pousa no cocuruto (${JSON.stringify(onde)})`);
    await p.screenshot({ path: `${OUT}/galho-2-na-cabeca.png` });
    await p.waitForFunction(`${V}.montinho('jogador') === null`);
    await quadros(1);
    await p.screenshot({ path: `${OUT}/galho-3-sacudindo.png` });
    await quadros(2);
    await p.screenshot({ path: `${OUT}/galho-4-sacudindo.png` });
    e = await estado();
    // >= : o par, seguindo quem joga até a árvore, também pode passar rente e levar a dele (o sorteio de verdade)
    ok(e.naCabeca >= naCabeca0 + 1, `a neve caiu na cabeça e foi sacudida (${e.naCabeca - naCabeca0} vez(es))`);
    await p.evaluate(() => window.jogo.setCameraOmbro(null));
  }

  if (parte('peso')) {
    await p.evaluate(() => window.jogo.debugPlace(-9, 26));
    await quadros(4);
    // com e sem, alternados quadro a quadro (a turma anda e os flocos mudam: medidas longe uma da outra variam
    // uns desenhos); o peso é a mediana das diferenças
    const NOMES = ['pegadas', 'nuvem-de-particulas', 'neve-na-cabeca'];
    const medir = async (ver) => {
      await p.evaluate(([nomes, ver]) => { for (const c of window.jogo.current.world.root.children) if (nomes.includes(c.name)) { if (!('eraVisivel' in c.userData)) c.userData.eraVisivel = c.visible; c.visible = ver && c.userData.eraVisivel; } }, [NOMES, ver]);
      await quadros(1);
      return p.evaluate(() => ({ ...window.jogo.renderer.info.render }));
    };
    const difs = [];
    let com = null;
    let sem = null;
    for (let i = 0; i < 5; i++) {
      com = await medir(true);
      sem = await medir(false);
      difs.push(com.calls - sem.calls);
    }
    await p.evaluate(() => { for (const c of window.jogo.current.world.root.children) if ('eraVisivel' in c.userData) { c.visible = c.userData.eraVisivel; delete c.userData.eraVisivel; } });
    difs.sort((a, b) => a - b);
    const peso = difs[2];
    // (as nuvens do show do Jean-Luc têm o mesmo nome: ficam de fora pela etiqueta)
    const malhas = await p.evaluate((nomes) => window.jogo.current.world.root.children.filter((c) => nomes.includes(c.name) && !c.userData.doShow).length, NOMES);
    ok(malhas === 5 && peso <= 5, `o peso: ${malhas} malhas, +${peso} desenhos por quadro (${sem.calls} → ${com.calls}), ${sem.triangles} → ${com.triangles} triângulos`);
  }
}

// ------------------------------------------------------------------ o clube nevado
if (parte('clube')) {
  await abrir('?natal&ate=ceia&cena=clube');
  const c = await p.evaluate(`(() => { const v = ${V}; const r = window.jogo.current.world.root;
    let grama = null, outro = null;
    for (let z = -20; z < 20 && !(grama && outro); z += 0.5) for (let x = -20; x < 20; x += 0.5) { const n = v.neveEm(x, z); if (n === 1 && !grama) grama = { x, z }; if (n === 0 && !outro) outro = { x, z }; }
    return { grama, outro, galhos: v.galhos }; })()`);
  ok(!!c.grama && !!c.outro, `no clube a neve de pisar existe e o resto não (${JSON.stringify(c)})`);
  await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z, Math.PI / 2), [c.grama.x, c.grama.z]);
  await andar(c.grama, 2);
  const e = await estado();
  ok(e.sapatos > 0, `no clube também ficam pegadas (${e.sapatos})`);
}

// ------------------------------------------------------------------ sem neve
if (parte('sem')) {
  await abrir('?semNatal&cena=villa-lobos', false);
  const tem = await p.evaluate(() => !!window.jogo.current.world.root.userData.vidaNaNeve || window.jogo.current.world.root.children.some((c) => c.name === 'pegadas'));
  ok(!tem, 'sem o ?natal o parque não tem pegada, bafo nem neve de galho');
}

ok(erros.length === 0, `sem erro na página (${erros.slice(0, 3).join(' | ')})`);
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
