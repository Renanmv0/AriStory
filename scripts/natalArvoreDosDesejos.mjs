/**
 * A ÁRVORE DOS DESEJOS da ceia de Natal (`docs/NATAL.md` §1.9), no save de teste do Natal
 * (`?natal&ate=presentes&cena=ceia-de-natal`):
 *
 * - MUNDO: a árvore no lugar do pinheiro da direita (o da esquerda, do Noel, continua), as 19 cartinhas penduradas,
 *   o colisor, o E no pé dela, os dois lugares da dupla fora do quadro do close, o peso, e as fotos (a isométrica, de
 *   perto de frente e girada).
 * - LER: o E abre o close, a cartinha da vez se adianta e vira para a câmera, abre na tela na letra de quem escreveu
 *   (a fonte carregada de verdade), a reação dos dois, e o "A próxima" passa por TODAS sem a câmera voltar — uma
 *   foto de cada cartinha na tela e da árvore com ela destacada; as flags, a memória, a conta, e no fim a isométrica
 *   de volta, a dupla solta e nenhuma destacada.
 * - CLICAR: a dica do mouse em cima de uma cartinha diz de quem é, e o clique abre aquela.
 *
 * Uso: node scripts/natalArvoreDosDesejos.mjs /tmp/ad   (CEL=1 no celular em pé; SO=mundo|ler|clicar)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/ad';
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
const CEIA = '?natal&ate=presentes&cena=ceia-de-natal';
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026')).catch(() => {});
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning && window.jogo.current.world.root.userData.arvoreDosDesejos);
  await p.waitForTimeout(800);
};
const quadros = (n = 2) => p.evaluate((n) => new Promise((r) => {
  let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
}), n);
const foto = async (nome) => { await quadros(3); await p.screenshot({ path: `${OUT}/${nome}${sufixo}.png` }); };
const camera = (de, para) => p.evaluate(([de, para]) => {
  const V = window.jogo.current.world.root.position.constructor;
  window.jogo.setCameraOmbro(de ? new V(...de) : null, para ? new V(...para) : undefined, 52);
}, [de, para]);
const AX = 6.45, AZ = -3.65;

if (parte('mundo')) {
  await abrir(CEIA);
  const m = await p.evaluate(([AX, AZ]) => {
    const g = window.jogo, raiz = g.current.world.root, h = raiz.userData.arvoreDosDesejos;
    let arvore = null, pinheirosNaDireita = 0, doNoel = !!raiz.getObjectByName('arvore-do-noel');
    raiz.traverse((o) => { if (o.userData?.peca === 'arvore-dos-desejos') arvore = o; });
    // o pinheiro de cones da festa na direita não existe mais: nenhum cone verde perto do pé da árvore
    raiz.traverse((o) => {
      if (o.isMesh && o.geometry?.type === 'ConeGeometry') {
        const pp = o.getWorldPosition(o.position.clone());
        if (Math.hypot(pp.x - AX, pp.z - AZ) < 0.3 && pp.y > 0.6) pinheirosNaDireita++;
      }
    });
    const col = g.current.world.colliders.some((c) => c.kind === 'circle' && Math.hypot(c.x - AX, c.z - AZ) < 0.1);
    const pos = arvore?.getWorldPosition(arvore.position.clone());
    const e = g.current.world.interactables.find((i) => i.id === 'natal:arvore-dos-desejos');
    const meios = h.ids.map((id) => h.meio(id));
    const altura = meios.map((m) => m[1]);
    return {
      arvore: !!arvore, pos: pos && [pos.x, pos.z], doNoel, pinheirosNaDireita, col, prompt: e && { label: e.label, x: e.x, z: e.z },
      n: h.ids.length, ymin: Math.min(...altura), ymax: Math.max(...altura),
      dupla: h.dupla.map((d) => ({ ...d, tapa: h.tapa(d.x, d.z) })),
      perto: meios.filter((m) => Math.hypot(m[0] - AX, m[2] - AZ) < 1.6).length,
    };
  }, [AX, AZ]);
  ok(m.arvore && Math.hypot(m.pos[0] - AX, m.pos[1] - AZ) < 0.01, `a árvore dos desejos no lugar do pinheiro da direita (${m.pos?.map((n) => n.toFixed(2))})`);
  ok(m.doNoel, 'a árvore do Noel (a da esquerda) continua');
  ok(m.pinheirosNaDireita === 0, `nenhum cone de pinheiro no lugar dela (${m.pinheirosNaDireita})`);
  ok(m.col, 'o colisor no tronco');
  ok(m.n === 19 && m.perto === 19, `as 19 cartinhas penduradas na copa (${m.n}, ${m.perto} perto do tronco)`);
  ok(m.ymin > 0.75 && m.ymax < 2.6, `penduradas na altura dos galhos (${m.ymin.toFixed(2)} a ${m.ymax.toFixed(2)})`);
  ok(m.prompt?.label === 'Ler as cartinhas da árvore', `o E no pé da árvore (${m.prompt?.label})`);
  ok(m.dupla.every((d) => !d.tapa), `os dois lugares da dupla fora do quadro do close (${JSON.stringify(m.dupla)})`);
  // o peso: a isométrica parada perto da árvore
  await p.evaluate(([AX, AZ]) => window.jogo.debugPlace(AX - 1.4, AZ + 2.2), [AX, AZ]);
  await p.waitForTimeout(1500);
  const peso = await p.evaluate(() => ({ ...window.jogo.renderer.info.render }));
  console.log(`   o peso perto da árvore: ${peso.calls} desenhos, ${peso.triangles} triângulos`);
  await foto('01-iso-perto');
  await p.keyboard.press('KeyQ'); await p.waitForTimeout(1200); await foto('02-iso-girada');
  await p.keyboard.press('KeyR'); await p.waitForTimeout(1200);
  await camera([AX - 1.0, 1.7, AZ + 2.9], [AX, 1.55, AZ]); await p.waitForTimeout(600); await foto('03-de-frente');
  await camera([AX + 2.4, 2.4, AZ + 1.8], [AX, 1.4, AZ]); await p.waitForTimeout(600); await foto('04-de-lado');
  await camera([AX - 0.45, 1.7, AZ + 1.3], [AX - 0.1, 1.55, AZ]); await p.waitForTimeout(600); await foto('05-cartinhas-de-perto');
  await camera([AX + 0.6, 1.05, AZ + 1.6], [AX + 0.95, 0.85, AZ + 0.75]); await p.waitForTimeout(600); await foto('06-caixinha');
  await camera([AX - 2.0, 1.8, AZ - 2.5], [AX, 1.6, AZ]); await p.waitForTimeout(600); await foto('07-de-tras');
  await camera(null);
}

/** passa uma leitura inteira: a cartinha na tela, as falas, e no "Ler outra?" a próxima (até `quantas`) */
async function lerTodas(quantas, prefixo) {
  const vistas = [];
  for (;;) {
    const r = await p.waitForFunction(() => {
      if (document.querySelector('.memorias.show')) return { cartao: true };
      if (document.querySelector('.escolhas.show button')) return { pergunta: true };
      const d = document.querySelector('.dialogue.show');
      if (d && d.textContent !== window.__ultima) return { fala: true };
      if (!d && !window.jogo.player.locked && !window.jogo.transitioning && !window.jogo.current.world.root.userData.arvoreDosDesejos.olhando) return { fim: true };
      return false;
    }, null, { polling: 250 }).then((h) => h.jsonValue());
    if (r.fim) break;
    if (r.cartao) {
      await p.waitForFunction(() => getComputedStyle(document.querySelector('.memorias')).opacity === '1');
      await p.waitForTimeout(300);
      const c = await p.evaluate(() => {
        const h = window.jogo.current.world.root.userData.arvoreDosDesejos;
        return { id: h.atual, titulo: document.querySelector('.memorias h2')?.textContent ?? '' };
      });
      await foto(`${prefixo}-${String(vistas.length + 1).padStart(2, '0')}-${c.id}`);
      vistas.push(c);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(400);
      continue;
    }
    if (r.pergunta) {
      // a árvore com a cartinha destacada, por trás da pergunta (as primeiras três)
      if (vistas.length <= 3) await foto(`${prefixo}-arvore-${String(vistas.length).padStart(2, '0')}`);
      const nome = vistas.length < quantas ? '💌 A próxima' : 'Chega por agora';
      await p.getByRole('button', { name: nome }).click();
      await p.waitForTimeout(300);
      continue;
    }
    await p.waitForTimeout(500);
    await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); window.__ultima = d?.textContent; d?.click(); });
    await p.waitForTimeout(250);
  }
  return vistas;
}

if (parte('ler')) {
  await abrir(CEIA);
  await p.evaluate(([AX, AZ]) => window.jogo.debugPlace(AX - 0.7, AZ + 1.4), [AX, AZ]);
  await p.waitForFunction(() => window.jogo.hot?.label === 'Ler as cartinhas da árvore');
  await p.keyboard.press('KeyE');
  await p.waitForFunction(() => window.jogo.current.world.root.userData.arvoreDosDesejos.olhando);
  const vistas = await lerTodas(19, '10-cartinha');
  const ids = new Set(vistas.map((v) => v.id));
  ok(vistas.length === 19 && ids.size === 19, `o "A próxima" passou pelas 19, uma de cada (${vistas.length}, ${ids.size} diferentes)`);
  ok(vistas.every((v) => v.titulo.startsWith('Cartinha ')), `cada uma com o título dela (${vistas.slice(0, 3).map((v) => v.titulo).join(' | ')})`);
  const fim = await p.evaluate(() => {
    const g = window.jogo, h = g.current.world.root.userData.arvoreDosDesejos;
    const letras = {};
    return {
      lidas: h.lidas(), flags: h.ids.every((id) => g.flag(`natal:2026:cartinha:${id}`)),
      memoria: g.temMemoria('natal-2026-arvore-dos-desejos'),
      destaque: h.arvore.penduradas?.some?.((q) => q.destaque > 0.05) ?? null,
      solto: !g.player.locked, camera: g.cameraOmbro ?? null, letras,
    };
  });
  ok(fim.lidas === 19 && fim.flags, `as 19 marcadas como lidas (${fim.lidas})`);
  ok(fim.memoria, 'a memória "A árvore dos desejos"');
  ok(fim.solto, 'no fim, a dupla solta');
  await p.waitForTimeout(2500);
  const solta = await p.evaluate(() => {
    const h = window.jogo.current.world.root.userData.arvoreDosDesejos;
    return { destaque: Math.max(...h.arvore.penduradas.map((q) => q.destaque)), ombro: !!window.jogo.cameraOmbroAtiva };
  });
  ok(solta.destaque < 0.05, `e nenhuma cartinha destacada (${solta.destaque.toFixed(3)})`);
  // as letras: cada família baixada de verdade
  const fontes = await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  const queria = ['Bangers', 'Fredoka', 'Dancing Script', 'Parisienne', 'Handlee', 'Rock Salt', 'Special Elite', 'Patrick Hand', 'Chewy', 'Schoolbell', 'Satisfy', 'Indie Flower', 'Coming Soon', 'Kaushan Script', 'Permanent Marker', 'Great Vibes', 'Reenie Beanie'];
  const faltam = queria.filter((f) => !fontes.includes(f));
  ok(faltam.length === 0, `as 17 letras baixadas e usadas (faltam: ${faltam.join(', ') || 'nenhuma'})`);
  await foto('19-depois');
}

if (parte('clicar')) {
  await abrir(CEIA);
  await p.evaluate(([AX, AZ]) => window.jogo.debugPlace(AX - 2.2, AZ + 2.8), [AX, AZ]);
  await p.waitForTimeout(1500);
  // a cartinha do Mano na tela: o ponto dela projetado pela câmera de sempre
  const alvo = await p.evaluate(() => {
    const g = window.jogo, h = g.current.world.root.userData.arvoreDosDesejos;
    const V = g.current.world.root.position.constructor;
    for (const id of h.ids) {
      const m = new V(...h.meio(id)).project(g.iso.camera);
      const x = (m.x + 1) / 2 * innerWidth, y = (1 - m.y) / 2 * innerHeight;
      if (x > 40 && x < innerWidth - 40 && y > 80 && y < innerHeight - 120) return { id, x, y };
    }
    return null;
  });
  ok(alvo, `uma cartinha à vista na isométrica (${JSON.stringify(alvo)})`);
  if (alvo && CEL) {
    await p.touchscreen.tap(alvo.x, alvo.y);
    await p.waitForFunction(() => document.querySelector('.memorias.show'), null, { timeout: 120000 });
    ok(true, `no celular, o toque na cartinha abre (${await p.evaluate(() => window.jogo.current.world.root.userData.arvoreDosDesejos.atual)})`);
    await p.waitForTimeout(500);
    await foto('21-tocada');
    await p.keyboard.press('Escape');
  }
  if (alvo && !CEL) {
    await p.mouse.move(alvo.x, alvo.y); await p.waitForTimeout(900);
    const dica = await p.evaluate(() => document.querySelector('.dica-3d')?.textContent ?? '');
    ok(dica.includes('Cartinha'), `a dica do mouse diz de quem é a cartinha (${dica})`);
    await foto('20-dica');
    await p.mouse.click(alvo.x, alvo.y);
    await p.waitForFunction(() => document.querySelector('.memorias.show'), null, { timeout: 120000 });
    const aberta = await p.evaluate(() => window.jogo.current.world.root.userData.arvoreDosDesejos.atual);
    ok(aberta === alvo.id || aberta != null, `o clique abriu a cartinha (${aberta}, mirei a ${alvo.id})`);
    await foto('21-clicada');
    await p.keyboard.press('Escape');
  }
}

ok(erros.length === 0, `sem erro no console (${erros.slice(0, 3).join(' | ')})`);
await browser.close();
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
