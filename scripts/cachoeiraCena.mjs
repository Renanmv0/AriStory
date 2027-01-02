/**
 * A CACHOEIRA ACIMA NA TELA (`?aeroporto`, `eventos/chales/cachoeira/`, `docs/CHALES.md`), com o relógio na mão do teste (só a
 * foto desenha). As contas do jogo são do `cachoeira.mjs`; aqui é o que se vê e o que se aperta:
 *
 *  - `fora`: sem o ?aeroporto a cena não existe, e o save de verdade não muda;
 *  - `pe`: o pé da subida no rio de baixo: a pedra, a primeira conversa, a ida;
 *  - `jogar`: teclas de verdade (e o dedo, com CEL=1): pular, ir de lado, segurar, cair, "De novo!", "Chega por hoje", a
 *    volta ao resort com a conversa, a memória, a tabuinha com o recorde e as fichas no save;
 *  - `subir`: o robô bom sobe por um tempo longo, medido a cada quadro: nenhum estalo de corpo nem de câmera, os dois sempre na
 *    tela, nenhum lote estourado;
 *  - `lugares`: uma foto e o peso em cada altura.
 *
 * Uso: node scripts/cachoeiraCena.mjs /tmp/cc   (SO=…; CEL=1 no celular em pé; SEM_FOTOS=1; SEMENTE=7; QUEM=renan)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/cc', URL_ = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), FOTOS = process.env.SEM_FOTOS !== '1', SEMENTE = Number(process.env.SEMENTE ?? 7), QUEM = process.env.QUEM;
await mkdir(OUT, { recursive: true });
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; }, roda = (p) => !SO || SO.includes(p);
const navegador = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const erros = [];
const nova = async () => { const c = await navegador.newContext(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 } : { viewport: { width: 1100, height: 700 } }), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); }); return p; };
/** abre e pega o relógio: `andar(n)` dá n passos de 1/20 s sem desenhar */
const segurar = (p) => p.evaluate(() => {
  const j = window.jogo; j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false; window.passo = 0.05; j.renderer.render = (a, c) => { window.camera = c; if (agora) desenha(a, c); else a.updateMatrixWorld(); }; j.clock.getDelta = () => window.passo;
  window.retratar = () => { agora = true; const q = window.passo; window.passo = 0.0001; j.tick(); window.passo = q; agora = false; }; window.falas = []; window.para = 0; window.solta = () => {}; j.say = async (l, q) => { window.falas.push(`${q}: ${l.join(' / ')}`); if (window.para === window.falas.length) await new Promise((r) => { window.solta = () => { window.para = 0; r(); }; }); }; j.wait = async () => {};
  window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); for (let k = 0; k < 5; k++) await 0; if (f?.()) return i; } return n; }; window.S = window.aristoryAeroporto.subida;
});
const abrir = async (p, extra, cena) => { await p.goto(`${URL_}/?aeroporto${extra}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction((c) => window.jogo?.current?.def?.id === c && !window.jogo.transitioning, cena, { timeout: 60000 }); await segurar(p); };
/** a troca de cena usa o relógio da parede: dá passos até ela acabar */
const ate = async (p, f, arg, s = 20) => { const fim = Date.now() + s * 1000; while (Date.now() < fim) { if (await p.evaluate(f, arg)) return true; await p.evaluate(() => window.andar(3)); await p.waitForTimeout(25); } return false; };
const naCena = (p, c) => ate(p, (x) => window.jogo.current?.def?.id === x && !window.jogo.transitioning, c);
const foto = async (p, nome) => { if (!FOTOS) return; await p.evaluate(() => { document.querySelectorAll('.scene-card, .toast').forEach((x) => x.classList.remove("show")); window.retratar(); }); await p.screenshot({ path: `${OUT}/${nome}${CEL ? '-cel' : ''}.png` }); };
const semear = (p, s) => p.evaluate((n) => { window.S.semente = n; }, s);

if (roda('fora')) {
  const p = await nova(); await p.goto(`${URL_}/?semNatal&semViagem&cena=cachoeira-acima`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  const r = await p.evaluate(() => ({ cena: window.jogo?.current?.def?.id ?? 'nenhuma', save: localStorage.getItem('aristory.save.v1') ?? '' })); ok(r.cena !== 'cachoeira-acima' && !/cachoeira/.test(r.save), `sem o ?aeroporto a cena não existe e o save de verdade não fala dela`); erros.length = 0; await p.context().close();
}

if (roda('pe') || roda('jogar')) {
  const p = await nova(); await abrir(p, '&chales&semChegada', 'chales'); if (QUEM === 'renan') await p.evaluate(() => { if (window.jogo.player.name !== 'Renan') window.jogo.swapCharacters(); });
  if (roda('pe')) {
    // (que dá para CHEGAR andando do pórtico até aqui quem mede é a varredura do `chales.mjs`, SO=andar)
    const v = await p.evaluate(() => window.jogo.current.world.interactables.filter((i) => ['chales:subir-a-cachoeira', 'chales:pedra-da-carpa'].includes(i.id)).map((i) => i.id)); ok(v.length === 2, 'o "Subir a cachoeira" e a pedra estão no pé da subida');
    await p.evaluate(() => { const j = window.jogo; j.releasePlayer(-1.6, 34.0, 2); j.releaseCompanion(-2.6, 33.6, 2); return window.andar(30); }); await foto(p, 'pe-1-chegando');
    await p.evaluate(() => { const i = window.jogo.current.world.interactables.find((x) => x.id === 'chales:pedra-da-carpa'); window.fim = false; window.para = 2; Promise.resolve(i.trigger(window.jogo)).then(() => { window.fim = true; }); return window.andar(300, () => window.falas.length > 1); }); await p.evaluate(() => window.andar(30)); await foto(p, 'pe-2-pedra'); await p.evaluate(() => window.solta());
    await p.evaluate(() => window.andar(300, () => window.fim)); const r = await p.evaluate(() => ({ f: window.falas.length, cam: window.jogo.emCameraDeCena(), flag: window.jogo.flag('chales:pedra-da-carpa') })); ok(r.f === 5 && !r.cam && r.flag, 'a pedra conta a lenda, e a câmera volta');
  }
  // ---- a primeira vez: a conversa e a ida
  await p.evaluate(() => { const j = window.jogo; j.save.data.roda = undefined; j.releasePlayer(-0.6, 34.2, 1.5); j.releaseCompanion(-1.6, 33.8, 1.5); window.falas = []; window.para = 4; return window.andar(3); }); await semear(p, SEMENTE);
  const temPrompt = await p.evaluate(() => document.querySelector('.prompt, #prompt, .interacao')?.textContent ?? ''); await p.keyboard.press('KeyE'); await p.evaluate(() => window.andar(200, () => window.falas.length > 3)); await p.evaluate(() => window.andar(20)); await foto(p, 'pe-3-primeira'); await p.evaluate(() => window.solta()); const foi = await naCena(p, 'cachoeira-acima'); const falasDaIda = await p.evaluate(() => window.falas.length);
  ok(foi && falasDaIda === 8, `o E começa a primeira conversa (${falasDaIda} falas${temPrompt ? `, "${temPrompt.trim().slice(0, 30)}"` : ''}) e leva para a subida`);
  if (roda('jogar') && foi) {
    await segurarDeNovo(p); await ate(p, () => window.S.fase === 'subindo'); await p.evaluate(() => window.andar(20)); await foto(p, 'jogar-1-comeco'); const est = () => p.evaluate(() => { const c = window.S.jogo; return { r: c.eu.em.r, x: c.x(c.eu.em), comecou: c.comecou, m: c.metros, fase: window.S.fase, partidas: window.S.partidas, dica: document.querySelector('.dica-da-cachoeira:not(.some)')?.textContent ?? '' }; });
    const e0 = await est(); ok(e0.r === 0 && !e0.comecou && e0.dica.length > 5, `parada esperando o primeiro toque, com a dica ("${e0.dica}")`);
    // o gesto de verdade
    const cx = CEL ? 200 : 550, cy = CEL ? 560 : 420, cdp = CEL ? await p.context().newCDPSession(p) : null;
    const dedo = async (dx, dy) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] }); if (dx || dy) for (const k of [0.4, 0.8, 1]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + dx * k, y: cy + dy * k }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    const faz = { cima: () => (CEL ? dedo(0, 0) : p.keyboard.press('ArrowUp')), esquerda: () => (CEL ? dedo(-60, 4) : p.keyboard.press('ArrowLeft')), direita: () => (CEL ? dedo(60, -4) : p.keyboard.press('KeyD')) };
    const livres = await p.evaluate(() => { const c = window.S.jogo, f = c.gera.em(0), k = Math.round(c.x(c.eu.em) / 1.3) + 3; return { esquerda: k > 0 && !f.fechadas[k - 1], direita: k < 6 && !f.fechadas[k + 1] }; });
    for (const d of ['esquerda', 'direita']) { const a = await est(); await faz[d](); await p.evaluate(() => window.andar(14)); const b = await est(), quer = d === 'esquerda' ? -1 : 1; ok(livres[d] ? (b.x - a.x) * quer > 0.6 : true, `${CEL ? 'arrastar' : 'a seta'} para a ${d}: ${(b.x - a.x).toFixed(2)} m${livres[d] ? '' : ' (casa fechada)'}`); }
    let subiu = 0; for (let i = 0; i < 12 && subiu < 2; i++) { const a = await est(); if (a.fase !== 'subindo') break; await faz.cima(); await p.evaluate(() => window.andar(12)); const b = await est(); if (b.r > a.r) subiu++; } const e1 = await est(); ok(subiu >= 2 && e1.comecou, `${CEL ? 'tocar' : 'a seta para cima'} sobe (fileira ${e1.r})`); await foto(p, 'jogar-2-subindo');
    // parado, a espuma chega: os dois caem, e o resultado aparece
    await p.evaluate(() => { document.querySelector('canvas')?.focus(); }); const caiu = await ate(p, () => window.S.fase === 'caindo' || window.S.fase === 'conta', null, 25); await p.evaluate(() => window.andar(16)); await foto(p, 'jogar-3-caindo'); const painel = await ate(p, () => !!document.querySelector('.fim-da-cachoeira .de-novo')); await p.waitForTimeout(500); await p.evaluate(() => window.andar(10)); await foto(p, 'jogar-4-resultado');
    const res = await p.evaluate(() => ({ t: document.querySelector('.fim-da-cachoeira')?.innerText.replace(/\s+/g, ' ') ?? '', fichas: window.jogo.roda().fichas, rec: window.jogo.stat('cachoeira.recorde'), cabe: (() => { const c = document.querySelector('.fim-da-cachoeira .cartao')?.getBoundingClientRect(); return !!c && c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight; })() }));
    ok(caiu && painel && res.cabe, `parados, a espuma pega: "${res.t.slice(0, 90)}…", inteiro na tela`); ok(res.fichas >= 1, `a queda paga ficha (${res.fichas})`);
    if (CEL) await p.tap('.fim-da-cachoeira .de-novo'); else await p.keyboard.press('Space'); const outra = await ate(p, () => window.S.partidas === 2 && window.S.fase === 'subindo'); ok(outra, '"De novo!" começa outra na hora');
    // a segunda com o robô bom, até passar da pista e do recorde; depois ele para
    await p.evaluate(() => { const s = window.S.subida; window.S.piloto = 'bom'; s.piloto = null; window.S.semente = 11; s.preparar(); }); const passou = await ate(p, () => window.S.jogo.metros >= 40 || window.S.fase !== 'subindo', null, 40); await p.evaluate(() => { window.S.piloto = null; window.S.subida.piloto = null; }); const alto = await p.evaluate(() => window.S.jogo.metros);
    // (fechar o jogo AGORA, no meio da subida, não perde nada: o que foi ganho já está no disco)
    const meio = await p.evaluate(() => { const c = window.S.jogo, d = JSON.parse(localStorage.getItem('aristory.save.v1.aeroporto')), q = c.premio(); return { disco: d.roda.fichas, deve: q.caminho + q.altura + q.recorde, rec: d.stats['cachoeira.recorde'], placar: Number(document.querySelector('.placar-da-cachoeira .fichas')?.textContent) }; }); ok(meio.deve > 0 && meio.disco >= res.fichas + meio.deve && meio.placar >= meio.deve && meio.rec >= 12, `no meio da subida as fichas já estão guardadas (${res.fichas} antes, ${meio.deve} nesta, ${meio.disco} no disco; o placar diz ${meio.placar})`); await ate(p, () => !!document.querySelector('.fim-da-cachoeira .chega'), null, 40); await p.waitForTimeout(500);
    ok(passou && alto > 5, `com o robô bom, ${alto} m`); await foto(p, 'jogar-5-recorde'); if (CEL) await p.tap('.fim-da-cachoeira .chega'); else await p.click('.fim-da-cachoeira .chega'); const voltou = await naCena(p, 'chales'); await p.evaluate(() => { window.falas = []; window.para = 3; }); await ate(p, () => window.falas.length > 2, null, 10); await p.evaluate(() => window.andar(20)); await foto(p, 'jogar-6-de-volta'); await p.evaluate(() => window.solta()); await ate(p, () => window.jogo.flag('chales:cachoeira') && !window.jogo.emCameraDeCena(), null, 20);
    const f = await p.evaluate(() => { const j = window.jogo, q = j.player.position; return { falas: window.falas.length, mem: JSON.stringify(j.save.data).includes('chales-cachoeira'), rec: j.stat('cachoeira.recorde'), pista: [j.flag('chales:pista-cachoeira'), j.flag('chales:pista-cachoeira-conversa')], em: [+q.x.toFixed(1), +q.z.toFixed(1)], classe: document.body.classList.contains('subindo'), placar: !!document.querySelector('.placar-da-cachoeira'), cam: j.emCameraDeCena(), preso: j.player.locked ?? false }; });
    ok(voltou && f.falas >= 5 && f.mem, `de volta na beira: ${f.falas} falas e a memória`); ok(f.rec >= alto && !f.classe && !f.placar && !f.cam, `o recorde ficou (${f.rec} m) e a tela está limpa`); ok(f.pista[0] === f.pista[1], `a pista do hóspede: ${f.pista[0] ? 'vista, e os dois estranharam' : 'ainda não vista'}`);
    const bolsa = await p.evaluate(() => ({ na: document.querySelector('.bolsa-da-sorte b')?.textContent, f: window.jogo.roda().fichas })); ok(Number(bolsa.na) === bolsa.f, `na volta a bolsa aparece no alto com o total (${bolsa.na} fichas)`); await p.evaluate(() => window.andar(40)); await foto(p, 'jogar-7-tabuinha'); const antes = f.em; await p.keyboard.down('KeyA'); await p.evaluate(() => window.andar(12)); await p.keyboard.up('KeyA'); const d = await p.evaluate(() => [window.jogo.player.position.x, window.jogo.player.position.z]); ok(Math.hypot(d[0] - antes[0], d[1] - antes[1]) > 0.4, 'e a dupla está solta para andar');
    // recarregar não repete a conversa, e o recorde continua na tabuinha
    await abrir(p, '&chales&semChegada&em=-0.7,34.2', 'chales'); await p.evaluate(() => window.andar(40)); const g = await p.evaluate(() => ({ f: window.falas.length, r: window.jogo.stat('cachoeira.recorde'), fichas: window.jogo.roda().fichas })); ok(g.f === 0 && g.r === f.rec && g.fichas >= 1, `recarregar não repete nada (recorde ${g.r} m, ${g.fichas} fichas)`);
  }
  await p.context().close();
}
/** depois da troca de cena o relógio continua na mão (o gancho é do jogo, e não da cena); só o `S` é religado */
async function segurarDeNovo(p) { await p.evaluate(() => { window.S = window.aristoryAeroporto.subida; }); }

if (roda('subir')) {
  const p = await nova(); await abrir(p, '&cachoeira', 'cachoeira-acima'); await ate(p, () => window.S.fase === 'subindo');
  const r = await p.evaluate(async (sementes) => {
    const j = window.jogo, D = window.S, S = D.subida, V = j.player.position.constructor, M = { corpo: 0, ondeC: '', camera: 0, ondeK: '', fora: 0, foraOnde: '', lotes: new Set(), quadros: 0, carpas: 0, dragoes: 0, resgates: 0, metros: [] }, a = new V();
    window.passo = 1 / 30; for (const s of sementes) {
      D.piloto = 'bom'; D.semente = s; D.comeca = 0; S.preparar(); let antes = null, velAntes = [], foraAntes = [], camAntes = null, velCam = null, voo = null;
      for (let q = 0; q < 1500 && D.fase === 'subindo'; q++) {
        await window.andar(1); M.quadros++; const c = D.jogo, o = S.corpos.onde, k = window.camera; if (c.voo && voo !== c.voo) { if (c.voo.tipo === 'dragao') M.dragoes++; else M.carpas++; } voo = c.voo;
        if (antes) for (let i = 0; i < 2; i++) { const v = [o[i].x - antes[i][0], o[i].y - antes[i][1], o[i].z - antes[i][2]], w = velAntes[i], d = c.voo && w ? Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]) : Math.hypot(...v), e = (i ? c.par : c.eu).estado; velAntes[i] = v; if (e !== 'fora' && foraAntes[i] !== 'fora' && d > M.corpo) { M.corpo = d; M.ondeC = `${i ? 'par' : 'eu'} ${e}${c.voo ? ' voando' : ''} na fileira ${c.eu.em.r}, semente ${s}`; } }
        foraAntes = [c.eu.estado, c.par.estado]; antes = o.map((q2) => [q2.x, q2.y, q2.z]); if (k) { const e = k.position; if (camAntes) { const v = [e.x - camAntes[0], e.y - camAntes[1], e.z - camAntes[2]], d = velCam ? Math.hypot(v[0] - velCam[0], v[1] - velCam[1], v[2] - velCam[2]) : 0; velCam = v; if (d > M.camera && S.treme < 0.05) { M.camera = d; M.ondeK = `fileira ${c.eu.em.r}${c.voo ? ' voando' : ''}`; } } camAntes = [e.x, e.y, e.z]; a.copy(o[0]).y += 0.8; a.project(k); if (Math.abs(a.x) > 0.97 || Math.abs(a.y) > 0.97) { M.fora++; M.foraOnde = `${a.x.toFixed(2)},${a.y.toFixed(2)} fileira ${c.eu.em.r}`; } }
        if (q % 20 === 0) j.current.world.root.traverse((m) => { if (m.isInstancedMesh && m.count && m.name && m.count >= m.instanceMatrix.count && /^(folhas-no-ar|quem)/.test(m.name) === false) M.lotes.add(`${m.name}:${m.count}`); });
      }
      M.metros.push(D.jogo.metros);
    }
    return { ...M, lotes: [...M.lotes] };
  }, CEL ? [SEMENTE] : [SEMENTE, 23, 51]);
  ok(r.metros.every((m) => m > 25), `o robô bom subiu ${r.metros.join(', ')} m (${r.carpas} carpas, ${r.dragoes} dragões, ${r.quadros} quadros)`); ok(r.corpo < 0.72, `nenhum estalo: o corpo pula no máximo ${(r.corpo * 100).toFixed(0)} cm num trinta avos de segundo (${r.ondeC})`); ok(r.camera < 0.25, `a câmera não dá tranco: o passo dela muda no máximo ${(r.camera * 100).toFixed(0)} cm (${r.ondeK})`); ok(r.fora === 0, `quem joga está sempre na tela${r.fora ? ` (${r.fora} quadros fora: ${r.foraOnde})` : ''}`); console.log(`  lotes no teto: ${r.lotes.join(', ') || 'nenhum'}`); await p.context().close();
}

if (roda('lugares')) {
  const p = await nova(); await abrir(p, '&cachoeira', 'cachoeira-acima'); await ate(p, () => window.S.fase === 'subindo'); const pesos = [];
  for (const [nome, r, voo] of [['mata', 0], ['bambu', 26], ['tarde', 48], ['noite', 74], ['aurora', 108], ['nuvens', 142], ['carpa', 30, 'carpa'], ['dragao', 60, 'dragao']]) {
    await p.evaluate(async ([r, voo, s]) => { const D = window.S, S = D.subida; D.piloto = null; D.semente = s; D.comeca = r; window.passo = 0.05; S.preparar(); S.placar?.dizer(null); await window.andar(14); if (voo) { D.jogo.voar(voo); await window.andar(24); } }, [r, voo, SEMENTE]); await foto(p, `lugar-${nome}`); const q = await p.evaluate(() => { const i = window.jogo.renderer.info.render; return [i.calls, i.triangles]; }); pesos.push(q[0]); console.log(`  ${nome}: ${q[0]} desenhos, ${Math.round(q[1] / 1000)} mil triângulos`);
  }
  if (FOTOS) ok(Math.max(...pesos) < 330, `o lugar mais pesado desenha ${Math.max(...pesos)} vezes por quadro`); await p.context().close();
}

await navegador.close(); ok(!erros.length, `nenhum erro no console${erros.length ? `: ${[...new Set(erros)].slice(0, 3).join(' | ')}` : ''}`);
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
