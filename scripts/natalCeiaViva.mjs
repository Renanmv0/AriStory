/**
 * A CEIA DE NATAL DE NOITE, CERCADA E VIVA (`docs/NATAL.md` §1.5), no save de teste do Natal
 * (`?natal&ate=presentes&cena=ceia-de-natal`, com a chegada do Capy já vista):
 *
 * - OLHAR: a noite medida (o fundo e a névoa escuros, o luar fraco e do lado da câmera, o céu com a lua e as
 *   estrelas, as poças de luz no chão debaixo das lanternas e dos varais), o peso da isométrica, e as fotos — a
 *   isométrica de sempre (a do print do Renan), girada, de longe, e as tomadas de câmera de cena (a turma, o céu por
 *   cima da roda, as lanternas do caminho de perto).
 *
 * - CERCA (a etapa 2): a cerca, o arco e os enfeites na neve pelo nome; os mourões fora de onde se anda; o vão do
 *   arco e o caminho da moto do Capy livres (raios de cima para baixo); o pisca piscando (a cor de uma lâmpada muda);
 *   e as fotos — a dupla debaixo do arco na isométrica, o arco de dentro e de fora, o trenó, as renas, os bonecos e
 *   os lampiões.
 *
 * - TURMA (a etapa 3): o Cookie, o Tatá e o Dogão de pé nos postos (as cadeiras vazias) e a Gina no arco; e, na hora
 *   da FOTO (o "📷 Reunir a turma" e a noite dos presentes), TODOS NA MESA — o pedido do Renan —, medido em cada
 *   fala, e de volta aos postos depois.
 *
 * - FAZER (a etapa 3): o brigadeirinho do Cookie na mochila, o chocolate quente do Tatá, sentar perto do fogo
 *   (ficar mais um pouco e levantar), a foto no trenó com o flash, e o boneco de neve passo a passo, ficando na neve
 *   ao recarregar; as memórias, e os dois soltos fora dos colisores no fim de cada uma.
 *
 * Uso: node scripts/natalCeiaViva.mjs /tmp/cv   (CEL=1 no celular em pé; SO=olhar|cerca|turma|fazer roda uma parte)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/cv';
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
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(600);
};
const quadros = (n = 2) => p.evaluate((n) => new Promise((r) => {
  let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
}), n);
const foto = async (nome) => { await quadros(3); await p.screenshot({ path: `${OUT}/${nome}${sufixo}.png` }); };
/** a câmera de cena olhando de `de` para `para` */
const camera = (de, para) => p.evaluate(([de, para]) => {
  const V = window.jogo.current.world.root.position.constructor;
  window.jogo.setCameraOmbro(de ? new V(...de) : null, para ? new V(...para) : undefined, 52);
}, [de, para]);
const CEIA = '?natal&ate=presentes&cena=ceia-de-natal';

if (parte('olhar')) {
  await abrir(CEIA);
  // a dupla parada no lugar de entrada, a câmera isométrica de sempre
  await p.waitForTimeout(800);
  const noite = await p.evaluate(() => {
    const g = window.jogo, cena = g.scene ?? g.current.world.root.parent;
    let sol = null, amb = null;
    cena.traverse((o) => {
      if (o.isDirectionalLight && !sol) sol = o;
      if ((o.isAmbientLight || o.isHemisphereLight) && !amb) amb = o;
    });
    const fundo = cena.background?.getHex?.() ?? null;
    const lum = (h) => { if (h == null) return null; const r = (h >> 16) & 255, gg = (h >> 8) & 255, b = h & 255; return (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255; };
    const raiz = g.current.world.root;
    const lua = raiz.getObjectByName('ceu-da-ceia');
    const pocas = raiz.getObjectByName('pocas-de-luz-da-ceia');
    return {
      fundo, luzDoFundo: lum(fundo), nevoa: lum(cena.fog?.color?.getHex?.() ?? null),
      sol: sol ? { forca: sol.intensity, dir: sol.position.clone().sub(sol.target.position).normalize().toArray() } : null,
      ambiente: amb ? amb.intensity : null,
      lua: !!lua && lua.visible, escuro: !!raiz.getObjectByName('escuro-da-noite'), pocas: pocas ? (pocas.count ?? pocas.children?.length ?? 1) : 0,
    };
  });
  console.log('a noite:', JSON.stringify(noite));
  ok(noite.luzDoFundo !== null && noite.luzDoFundo < 0.25, `o fundo é de noite (luminância ${noite.luzDoFundo?.toFixed(3)})`);
  ok(noite.nevoa !== null && noite.nevoa < 0.3, `a névoa é de noite (luminância ${noite.nevoa?.toFixed(3)})`);
  ok(noite.sol && noite.sol.dir[2] > 0, 'a luz da festa vem do lado da câmera (de +z), para a frente das mesas não ficar na sombra');
  ok(noite.escuro, 'o escuro da noite em volta da festa (`escuro-da-noite`)');
  ok(!noite.lua, 'na isométrica o céu de cúpula fica escondido (a lua e as estrelas não caem no chão)');
  ok(noite.pocas >= 8, `as poças de luz no chão (${noite.pocas})`);
  // o peso da isométrica: a média de alguns quadros
  const peso = await p.evaluate(async () => {
    const info = window.jogo.renderer.info.render; let c = 0, t = 0;
    for (let i = 0; i < 10; i++) { await new Promise((r) => requestAnimationFrame(r)); c += info.calls; t += info.triangles; }
    return { calls: Math.round(c / 10), triangulos: Math.round(t / 10) };
  });
  console.log('peso da isométrica da ceia:', JSON.stringify(peso));
  await foto('01-iso');
  // A FESTA CLARA E O ESCURO EM VOLTA, medidos na foto (o Renan, 2026-12-04: "a mesa e tudo ficou escuro no geral").
  // A luminância média de um recorte em volta da mesa principal tem que ficar perto da do entardecer de antes
  // (0,632 medido no commit 1bbf42e, no computador): a noite se lê pelo que está em volta, e não por escurecer a festa.
  const brilho = await p.evaluate(async (src) => {
    const cam = window.jogo.iso.camera, V = window.jogo.current.world.root.position.constructor;
    const v = new V(0, 0.8, -1).project(cam);
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const k = img.width / innerWidth;
    // o recorte sempre dentro da foto (no celular em pé a mesa encosta na borda)
    const lum = (x0, y0, w, h) => { x0 = Math.min(Math.max(0, x0), img.width - w); y0 = Math.min(Math.max(0, y0), img.height - h); const d = x.getImageData(x0, y0, w, h).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (d.length / 4) / 255; };
    const mx = (v.x + 1) / 2 * img.width, my = (1 - v.y) / 2 * img.height;
    return { mesa: lum(Math.round(mx - 90 * k), Math.round(my - 60 * k), Math.round(180 * k), Math.round(120 * k)), canto: Math.min(lum(0, 0, Math.round(160 * k), Math.round(120 * k)), lum(0, img.height - Math.round(120 * k), Math.round(120 * k), Math.round(120 * k))) };
  }, 'data:image/png;base64,' + (await p.screenshot()).toString('base64'));
  console.log('a luz na foto:', JSON.stringify(brilho));
  ok(brilho.mesa >= 0.44, `a mesa está clara (luminância ${brilho.mesa.toFixed(3)}; o entardecer de antes dava 0,632)`);
  // no celular em pé o quadro é estreito e quase todo dentro da festa: o escuro em volta só se mede no computador
  if (!CEL) ok(brilho.canto <= 0.4 && brilho.canto < brilho.mesa * 0.8, `em volta está de noite (a neve nos cantos da esquerda, ${brilho.canto.toFixed(3)})`);
  // girada e de longe (as teclas de giro e zoom da câmera isométrica)
  const tamanho = await p.evaluate(() => window.jogo.iso.currentViewSize);
  await p.evaluate((t) => window.jogo.iso.setViewSize(t * 1.7), tamanho); await p.waitForTimeout(1800);
  await foto('02-iso-longe');
  await p.evaluate((t) => { window.jogo.iso.setViewSize(t); window.jogo.iso.rotate(1); window.jogo.iso.rotate(1); }, tamanho); await p.waitForTimeout(1800);
  await foto('03-iso-girada');
  await p.evaluate(() => { window.jogo.iso.rotate(-1); window.jogo.iso.rotate(-1); }); await p.waitForTimeout(1500);
  // as tomadas de câmera de cena: a turma, o céu por cima da roda, o caminho de lanternas
  await camera([0.38, 3.75, 9.33], [0, 1.03, -1.12]); await foto('04-turma');
  await camera([2, 1.6, 6], [-4, 6, -22]); await foto('05-ceu-e-roda');
  ok(await p.evaluate(() => window.jogo.current.world.root.getObjectByName('ceu-da-ceia')?.visible === true), 'na câmera de cena o céu da ceia aparece (a lua e as estrelas)');
  await camera([2.6, 0.9, 7.6], [0, 0.3, 4]); await foto('06-lanternas');
  await camera([-2.2, 1.5, 2.4], [-0.6, 0.9, -1]); await foto('07-mesa-de-perto');
  await camera(null); await quadros(3);
  ok(await p.evaluate(() => window.jogo.current.world.root.getObjectByName('ceu-da-ceia')?.visible === false), 'de volta à isométrica, o céu se esconde de novo');
}

if (parte('cerca')) {
  await abrir(CEIA);
  const pecas = await p.evaluate(() => {
    const raiz = window.jogo.current.world.root;
    const enfeites = [];
    raiz.traverse((o) => { if (Array.isArray(o.userData.enfeites)) enfeites.push(...o.userData.enfeites); });
    const cerca = raiz.getObjectByName('cerca-de-natal');
    // os mourões: o centro de cada cópia, e a distância até o retângulo de andar (x −8..8, z −8..6,3)
    const mouroes = cerca?.getObjectByName('mouroes');
    let perto = Infinity;
    if (mouroes) {
      const m = new mouroes.matrix.constructor(), V = raiz.position.constructor, pos = new V();
      for (let i = 0; i < mouroes.count; i++) {
        mouroes.getMatrixAt(i, m); pos.setFromMatrixPosition(m);
        const dx = Math.max(-8 - pos.x, 0, pos.x - 8), dz = Math.max(-8 - pos.z, 0, pos.z - 6.3);
        perto = Math.min(perto, Math.hypot(dx, dz));
      }
    }
    return {
      cerca: !!cerca, arco: !!raiz.getObjectByName('arco-de-entrada'), placa: (() => { let n = 0; raiz.getObjectByName('arco-de-entrada')?.traverse((c) => { if (c.material?.map && c.material.blending !== 2) n++; }); return n === 2; })(),
      lampadas: cerca?.userData.lampadas ?? 0, mouroes: mouroes?.count ?? 0, perto, enfeites,
    };
  });
  console.log('a cerca:', JSON.stringify(pecas));
  ok(pecas.cerca && pecas.arco && pecas.placa, 'a cerca, o arco e a placa do arco na cena (com as duas faces)');
  ok(pecas.mouroes > 30 && pecas.lampadas > 150, `os mourões (${pecas.mouroes}) e o pisca (${pecas.lampadas} lâmpadas)`);
  ok(pecas.perto >= 0.48, `nenhum mourão dentro de onde se anda (o mais perto a ${pecas.perto.toFixed(2)} m do limite; o corpo tem 0,42)`);
  for (const [nome, n] of [['treno-de-natal', 1], ['bengala-gigante', 2], ['rena-de-luz', 2], ['lampiao-da-ceia', 4], ['boneco-de-neve', 2]]) {
    ok(pecas.enfeites.filter((e) => e === nome).length === n, `${n}× ${nome} na neve`);
  }
  // o vão do arco e o caminho da moto do Capy livres: a caixa de cada malha (e de cada cópia dos lotes) no mundo
  const livre = await p.evaluate(() => {
    const raiz = window.jogo.current.world.root;
    raiz.updateMatrixWorld(true);
    let Box3 = null, M4 = null;
    raiz.traverse((o) => { if (!Box3 && o.geometry) { o.geometry.computeBoundingBox(); Box3 = o.geometry.boundingBox.constructor; M4 = o.matrixWorld.constructor; } });
    const vao = new Box3().set(new raiz.position.constructor(-1.6, 0.06, 6.4), new raiz.position.constructor(1.6, 2.0, 7.2));
    const rua = new Box3().set(new raiz.position.constructor(-0.7, 0.06, 7.4), new raiz.position.constructor(0.7, 2.4, 34));
    const chao = (o) => /^(escuro-da-noite|pocas-de-luz-da-ceia)$/.test(o.name) || o.isPoints || o.material?.blending === 2;
    const bate = [], caixa = new Box3(), m = new M4();
    const ver = (o, b) => {
      if (b.max.y < 0.06) return;
      for (const [nome, alvo] of [['vão do arco', vao], ['caminho da moto', rua]]) if (b.intersectsBox(alvo)) bate.push(`${nome}: ${o.name || o.parent?.name || o.type} (${b.min.x.toFixed(1)}..${b.max.x.toFixed(1)}, y ${b.min.y.toFixed(1)}..${b.max.y.toFixed(1)}, z ${b.min.z.toFixed(1)}..${b.max.z.toFixed(1)})`);
    };
    // (a malha juntada tem a caixa do grupo inteiro: dela se olha vértice por vértice)
    const ponto = new raiz.position.constructor();
    const visivel = (o) => { for (let a = o; a; a = a.parent) if (!a.visible) return false; return true; };
    raiz.traverse((o) => {
      if (!o.isMesh || !visivel(o) || chao(o)) return;
      o.geometry.computeBoundingBox();
      if (o.isInstancedMesh) {
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); ver(o, caixa.copy(o.geometry.boundingBox).applyMatrix4(m)); }
        return;
      }
      caixa.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      if (!caixa.intersectsBox(vao) && !caixa.intersectsBox(rua)) return;
      const pos = o.geometry.getAttribute('position');
      caixa.makeEmpty();
      for (let i = 0; i < pos.count; i++) {
        ponto.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        if (ponto.y > 0.06 && (vao.containsPoint(ponto) || rua.containsPoint(ponto))) caixa.expandByPoint(ponto);
      }
      if (!caixa.isEmpty()) ver(o, caixa);
    });
    return { bate };
  });
  ok(!livre.erro, livre.erro ?? 'os raios de cima para baixo');
  ok(livre.bate?.length === 0, `o vão do arco (abaixo de 2 m) e o caminho da moto livres${livre.bate?.length ? ': ' + livre.bate.slice(0, 6).join('; ') : ''}`);
  // o pisca pisca: a cor de uma lâmpada muda com o tempo
  const cor = () => p.evaluate(() => {
    const l = window.jogo.current.world.root.getObjectByName('pisca-da-cerca');
    return Array.from(l.instanceColor.array.slice(0, 12)).map((x) => x.toFixed(3)).join(',');
  });
  // (no Chromium do teste os quadros são lentos: espera alguns de verdade)
  const antes = await cor(); await quadros(8); await p.waitForTimeout(600); const depois = await cor();
  ok(antes !== depois, 'o pisca da cerca pisca (a cor das lâmpadas muda)');
  // as fotos: a dupla debaixo do arco, na isométrica de sempre, e de longe
  await p.evaluate(() => window.jogo.debugPlace(0.3, 6.1, Math.PI)); await p.waitForTimeout(1500);
  await foto('10-iso-no-arco');
  await p.evaluate(() => window.jogo.debugPlace(-6.5, 5.8, Math.PI * .75)); await p.waitForTimeout(1500);
  await foto('11-iso-no-canto');
  const tamanho = await p.evaluate(() => window.jogo.iso.currentViewSize);
  await p.evaluate((t) => window.jogo.iso.setViewSize(t * 2.2), tamanho); await p.waitForTimeout(1800);
  await foto('12-iso-de-longe');
  await p.evaluate((t) => { window.jogo.iso.setViewSize(t * 1.5); window.jogo.iso.rotate(1); }, tamanho); await p.waitForTimeout(1800);
  await foto('13-iso-girada');
  await p.evaluate((t) => { window.jogo.iso.setViewSize(t); window.jogo.iso.rotate(-1); }, tamanho); await p.waitForTimeout(1500);
  // de perto, pelas câmeras de cena
  await camera([0.5, 1.6, 12.5], [0, 1.6, 6.8]); await foto('14-arco-de-fora');
  await camera([0.6, 1.5, 2.2], [0, 2.1, 6.8]); await foto('15-arco-de-dentro');
  await camera([-3.4, 1.4, 11.2], [-5.4, .45, 8.5]); await foto('16-treno');
  await camera([-1.6, 1.3, 9.6], [-3.3, 1, 7.45]); await foto('17-bengala-e-lampiao');
  await camera([6.6, 1.5, 0.6], [10, .9, -2.6]); await foto('18-renas');
  await camera([4.4, 1.3, 11.2], [6.3, .9, 8.5]); await foto('19-boneco');
  await camera([-7.6, 1.6, 3.2], [-10.2, .9, -.9]); await foto('20-boneco-da-esquerda');
  await camera([7.4, 1.3, 3.6], [8.6, .7, 6.8]); await foto('21-quina-da-cerca');
  await camera(null); await quadros(3);
}

// ---------------------------------------------------------------- a etapa 3: a turma de pé e o que fazer
/** chega no ponto da interação pelo rótulo e aperta o E */
async function usar(label) {
  await p.evaluate((label) => {
    const g = window.jogo;
    const it = g.current.world.interactables.find((i) => i.label === label && i.enabled !== false);
    if (!it) throw Error(label + ' | ' + g.current.world.interactables.map((i) => i.label).join(', '));
    g.debugPlace(it.x, it.z);
  }, label);
  await p.waitForFunction((label) => window.jogo.hot?.label === label && !window.jogo.transitioning && !document.querySelector('.dialogue.show'), label);
  await p.evaluate(() => { window.__ultima = undefined; });
  await p.keyboard.press('KeyE');
  // no navegador de teste o quadro é lento: espera a interação COMEÇAR (uma fala, uma pergunta ou a dupla travada)
  await p.waitForFunction(() => document.querySelector('.dialogue.show') || document.querySelector('.escolhas.show button') || window.jogo.player.locked, null, { polling: 100 });
}
/**
 * joga uma interação até o fim: a cada fala nova chama `naFala(n, texto)` (que pode medir e fotografar) e passa;
 * a cada pergunta escolhe pelo `escolha(pergunta)`, que devolve o texto do botão.
 */
async function ate(o) {
  const vistas = [];
  for (let volta = 0; volta < 400; volta++) {
    const e = await p.waitForFunction(() => {
      const bot = document.querySelector('.escolhas.show button');
      if (bot) return { pergunta: (document.querySelector('.dialogue.show')?.textContent ?? '') + ' ' + (document.querySelector('.escolhas.show')?.textContent ?? '') };
      const d = document.querySelector('.dialogue.show');
      if (d && d.textContent !== window.__ultima) return { fala: d.textContent };
      if (!d && !window.jogo.player.locked) return { fim: true };
      return false;
    }, null, { polling: 150 }).then((h) => h.jsonValue());
    if (process.env.DEBUG) console.log('  ·', JSON.stringify(e).slice(0, 140));
    if (e.fim) {
      // entre a pergunta fechar e a cena travar a dupla há um instante solto: o fim só vale se continuar
      await p.waitForTimeout(2500);
      const ainda = await p.evaluate(() => !document.querySelector('.dialogue.show') && !document.querySelector('.escolhas.show button') && !window.jogo.player.locked);
      if (ainda) return vistas;
      continue;
    }
    if (e.pergunta !== undefined) {
      const nome = o.escolha(e.pergunta);
      await p.getByRole('button', { name: nome, exact: true }).click();
      await p.waitForTimeout(300);
      continue;
    }
    await p.waitForTimeout(700);
    const texto = await p.evaluate(() => document.querySelector('.dialogue.show .text')?.textContent ?? '');
    vistas.push(texto);
    if (o.naFala) await o.naFala(vistas.length, texto);
    await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); window.__ultima = d?.textContent; d?.click(); });
    await p.waitForTimeout(220);
    await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); if (d && d.textContent === window.__ultima) d.click(); });
  }
  throw Error('a interação não acabou');
}
/** chama `fn` de tempos em tempos SEM sobrepor (no navegador de teste uma chamada pode levar segundos); `parar()` espera a última */
function espiar(fn, ms = 200) {
  let vivo = true;
  const laco = (async () => { while (vivo) { try { await fn(); } catch { /* a página pode estar ocupada */ } await new Promise((r) => setTimeout(r, ms)); } })();
  return { parar: async () => { vivo = false; await laco; } };
}
const turma = () => p.evaluate(() => {
  const t = window.jogo.current.world.root.userData.turmaDePe;
  return { naMesa: t.naMesa(), dePe: t.dePe(), gina: t.gina() };
});
const perto = (a, b, tol = 0.05) => Math.abs(a.x - b.x) < tol && Math.abs(a.z - b.z) < tol;
const GINA_NA_MESA = { x: -4.18 - 0.36, z: -1.38 }, GINA_NO_ARCO = { x: -2.45, z: 5.55 };
/** de pé e nos postos: os modelos de pé à vista, as cadeiras deles vazias, a Gina no arco */
function nosPostos(t, quando) {
  ok(!t.naMesa && t.dePe.length === 3 && t.dePe.every((d) => d.visivel && !d.sentado),
    `${quando}: o Cookie, o Tatá e o Dogão de pé nos postos, as cadeiras deles vazias (${JSON.stringify(t.dePe.map((d) => [d.id, d.visivel, d.sentado]))})`);
  ok(perto(t.gina, GINA_NO_ARCO), `${quando}: a Gina no arco (${t.gina.x.toFixed(2)}, ${t.gina.z.toFixed(2)})`);
}
/** a FOTO: todos na mesa — o pedido do Renan */
function todosNaMesa(t, quando) {
  ok(t.naMesa && t.dePe.every((d) => !d.visivel && d.sentado),
    `${quando}: TODOS NA MESA — os de pé escondidos e cada um sentado na cadeira dele (${JSON.stringify(t.dePe.map((d) => [d.id, d.visivel, d.sentado]))})`);
  ok(perto(t.gina, GINA_NA_MESA), `${quando}: a Gina ao lado da mesa (${t.gina.x.toFixed(2)}, ${t.gina.z.toFixed(2)})`);
}

if (parte('turma')) {
  await abrir(CEIA);
  nosPostos(await turma(), 'ao chegar');
  // a dupla perto da feira, a isométrica de sempre
  await p.evaluate(() => window.jogo.debugPlace(4.6, 2.6, 0.8));
  await foto('30-feira-iso');
  await p.evaluate(() => window.jogo.debugPlace(0, 4.5, 3.1));
  await foto('31-entrada-iso');
  // o brinde: "📷 Reunir a turma"
  await usar('Chamar o Papai Noel');
  let medida = false;
  await ate({
    escolha: (q) => (q.includes('📷 Reunir a turma') && !medida ? '📷 Reunir a turma' : 'Ficar na festa'),
    naFala: async (n) => {
      if (n === 1) { todosNaMesa(await turma(), 'na foto do brinde'); medida = true; }
      await foto(`32-brinde-${String(n).padStart(2, '0')}`);
    },
  });
  ok(medida, 'o brinde foi jogado');
  await p.waitForTimeout(400);
  nosPostos(await turma(), 'depois do brinde');
  await foto('33-depois-do-brinde');
  // a noite dos presentes: a outra foto da turma
  await usar('Chamar o Papai Noel');
  let naNoite = 0;
  await ate({
    escolha: (q) => (q.includes('🎅 Chamar o Papai Noel') ? '🎅 Chamar o Papai Noel' : 'Ficar na festa'),
    naFala: async (n) => {
      const t = await turma();
      if (t.naMesa && t.dePe.every((d) => !d.visivel && d.sentado) && perto(t.gina, GINA_NA_MESA)) naNoite++;
      if (n === 1 || n % 3 === 0) await foto(`34-presentes-${String(n).padStart(2, '0')}`);
    },
  }).then((falas) => ok(naNoite === falas.length && falas.length > 3, `na noite dos presentes, todos na mesa em TODAS as ${falas.length} falas (${naNoite})`));
  await p.waitForTimeout(400);
  nosPostos(await turma(), 'depois dos presentes');
}

if (parte('fazer')) {
  /** FAZER=doce,chocolate,fogo,treno,boneco roda só algumas */
  const faz = (n) => !process.env.FAZER || process.env.FAZER.split(',').includes(n);
  await abrir(CEIA);
  const memoria = (id) => p.evaluate((id) => window.jogo.temMemoria(id), id);
  const momento = () => p.evaluate(() => window.jogo.current.world.root.userData.coisasDaCeia.estado.momento);
  const fora = () => p.evaluate(() => {
    const g = window.jogo, w = g.current.world;
    // dentro de um colisor (o círculo, ou a caixa girada no quadro dela), com folga de 0,3
    const livre = (q) => !w.colliders.some((k) => {
      if (k.kind === 'circle') return Math.hypot(q.x - k.x, q.z - k.z) < k.r + 0.3;
      const dx = q.x - k.x, dz = q.z - k.z, c = Math.cos(k.rot ?? 0), s = Math.sin(k.rot ?? 0);
      return Math.abs(dx * c - dz * s) < k.hw + 0.3 && Math.abs(dx * s + dz * c) < k.hd + 0.3;
    });
    return { jogador: livre(g.player.position), par: livre(g.parceiro.position), travado: g.player.locked };
  });

  if (faz('doce')) {
  // o brigadeirinho do Cookie: um para cada um, na mochila
  await usar('Pegar um brigadeirinho');
  await ate({ escolha: () => 'Ficar', naFala: async (n) => { if (n === 1) await foto('40-cookie'); } });
  await p.waitForTimeout(1200);
  const doces = await p.evaluate(() => (localStorage.getItem('aristory.save.v1.natal-2026') ?? '').match(/docinho-cookie/g)?.length ?? 0);
  ok(doces >= 2, `um brigadeirinho do Cookie para cada um, na mochila (${doces} no save)`);

  }
  if (faz('chocolate')) {
  // o chocolate quente do Tatá
  await usar('Tomar um chocolate quente');
  await ate({ escolha: () => 'Ficar', naFala: async (n) => { await foto(`41-chocolate-${String(n).padStart(2, '0')}`); } });
  ok(await memoria('natal-2026-chocolate-quente'), 'a memória "Chocolate quente" no quadro');
  const depoisDoChocolate = await fora();
  ok(depoisDoChocolate.jogador && depoisDoChocolate.par && !depoisDoChocolate.travado, `depois do chocolate, os dois soltos fora dos colisores (${JSON.stringify(depoisDoChocolate)})`);

  }
  if (faz('fogo')) {
  // sentar perto do fogo: fica uma vez e levanta
  await usar('Sentar perto do fogo');
  let ficou = 0;
  await ate({
    escolha: (q) => (q.includes('Levantar') && ficou++ === 0 ? 'Ficar' : 'Levantar'),
    naFala: async (n) => { if (n === 1) { ok((await momento()) === 'fogueira', 'sentados no tronco da fogueira'); await foto('42-fogueira'); } },
  });
  ok(ficou >= 2, 'o "Ficar mais um pouco" voltou depois de ficar');
  ok(await memoria('natal-2026-perto-do-fogo'), 'a memória "Perto do fogo"');
  const depoisDoFogo = await fora();
  ok(depoisDoFogo.jogador && depoisDoFogo.par && !depoisDoFogo.travado, `levantando do tronco, fora dos colisores (${JSON.stringify(depoisDoFogo)})`);

  }
  if (faz('treno')) {
  // a foto no trenó: o "Xiiis" e o flash
  const flashAntes = await p.evaluate(() => window.jogo.audio.contagem.get('fotoFlash') ?? 0);
  await usar('Tirar uma foto no trenó');
  let viuFlash = false;
  const espiaFlash = espiar(async () => { if ((await momento()) === 'treno:flash' && !viuFlash) { viuFlash = true; await foto('44-treno-flash'); } }, 100);
  await ate({ escolha: () => 'Ficar', naFala: async (n) => { await foto(`43-treno-${String(n).padStart(2, '0')}`); } });
  await espiaFlash.parar();
  const flashDepois = await p.evaluate(() => window.jogo.audio.contagem.get('fotoFlash') ?? 0);
  ok(flashDepois > flashAntes, `o flash da foto no trenó (fotoFlash ${flashAntes} → ${flashDepois})`);
  ok(await memoria('natal-2026-foto-no-treno'), 'a memória "Foto no trenó"');
  const depoisDoTreno = await fora();
  ok(depoisDoTreno.jogador && depoisDoTreno.par && !depoisDoTreno.travado, `depois da foto, fora dos colisores (${JSON.stringify(depoisDoTreno)})`);

  }
  if (faz('boneco')) {
  // o boneco de neve: as bolas rolando, empilhadas, e ele fica
  ok(!(await p.evaluate(() => !!window.jogo.current.world.root.userData.coisasDaCeia.boneco())), 'antes, nenhum boneco da dupla');
  await usar('Fazer um boneco de neve');
  const passos = new Set();
  const espiaBoneco = espiar(async () => {
    const m = await momento();
    if (m.startsWith('boneco:') && !passos.has(m)) { passos.add(m); await foto(`45-boneco-${m.split(':')[1]}`); }
  }, 150);
  await ate({ escolha: () => 'Ficar', naFala: async () => {} });
  await espiaBoneco.parar();
  ok(['boneco:base', 'boneco:meio', 'boneco:cabeca', 'boneco:pronto'].every((m) => passos.has(m)), `as bolas rolando e empilhando (${[...passos].join(', ')})`);
  ok(await memoria('natal-2026-boneco-da-ceia'), 'a memória do boneco de neve da dupla');
  await p.evaluate(() => window.jogo.debugPlace(4.2, 2.6, 0.8));
  await foto('46-boneco-iso');
  console.log('  (recarregando)');
  await abrir(CEIA);
  console.log('  (aberta)');
  const ficouNaNeve = await p.evaluate(() => {
    const raiz = window.jogo.current.world.root;
    return { gancho: !!raiz.userData.coisasDaCeia.boneco(), peca: !!raiz.getObjectByName('boneco-da-ceia'),
      rotulo: window.jogo.current.world.interactables.some((i) => i.label === 'Olhar o boneco de vocês') };
  });
  ok(ficouNaNeve.gancho && ficouNaNeve.peca && ficouNaNeve.rotulo, `recarregando, o boneco continua na neve (${JSON.stringify(ficouNaNeve)})`);
  }
}

console.log(erros.length ? `erros no console:\n  ${erros.join('\n  ')}` : 'sem erros no console');
if (erros.length) falhas.push('erros no console');
await browser.close();
if (falhas.length) { console.log(`\nFALHOU (${falhas.length}):\n  ${falhas.join('\n  ')}`); process.exit(1); }
console.log('\nA ceia viva OK');
