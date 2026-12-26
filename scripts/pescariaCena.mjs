/**
 * A PESCARIA SEM ANZOL NA TELA (`?aeroporto&chales`, `eventos/chales/pescaria.ts`, `docs/CHALES.md`), com o relógio na mão do
 * teste (só a foto desenha). As contas são do `pescaria.mjs`; aqui é o que se vê:
 *
 *  - `primeira`: a Dona Tora explica, a rodada inteira com o piloto (os peixes sempre DENTRO d'água, menos no pulo da
 *    alegria; o nariz na cestinha na hora da troca; nenhum estalo de peixe, cestinha ou braço), as fichas no save, a
 *    memória, o Gravetinho levando a tralha, e tudo devolvido;
 *  - `manche`: as setas de verdade levam a cestinha para o lado que a tela mostra, o E pergunta e guarda a vara no meio, e
 *    recarregar não perde ficha já pescada; jogando com o Renan.
 *
 * Uso: node scripts/pescariaCena.mjs /tmp/pc   (SO=primeira|manche; CEL=1 no celular em pé; SEM_FOTOS=1)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/pc', URL_ = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', CEL = process.env.CEL === '1', SO = process.env.SO?.split(','), FOTOS = process.env.SEM_FOTOS !== '1';
await mkdir(OUT, { recursive: true });
let falhas = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; };
const navegador = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const pagina = await navegador.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 } : { viewport: { width: 1000, height: 640 } });
const erros = []; pagina.on('pageerror', (e) => erros.push(e.message)); pagina.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text())) erros.push(m.text().slice(0, 300)); });
const abrir = async () => {
  await pagina.goto(`${URL_}/?aeroporto&chales&semChegada&semente=${process.env.SEMENTE ?? (CEL ? 3 : 7)}`, { waitUntil: 'domcontentloaded' }); await pagina.waitForFunction(() => window.jogo?.current?.def?.id === 'chales' && !window.jogo.transitioning, null, { timeout: 60000 });
  await pagina.evaluate(() => {
    const j = window.jogo; j.renderer.setAnimationLoop(null); const desenha = j.renderer.render.bind(j.renderer); let agora = false, passo = 0.05; j.renderer.render = (a, c) => { if (agora) desenha(a, c); else a.updateMatrixWorld(); }; j.clock.getDelta = () => passo;
    window.retratar = () => { agora = true; passo = 0.0001; j.tick(); passo = 0.05; agora = false; }; window.falas = []; window.respostas = []; window.D = window.aristoryAeroporto.chales.pescaria;
    j.say = async (l, q) => { window.falas.push(`${q}: ${l.join(' / ')}`); }; j.wait = async () => {}; j.ask = async (q, op) => { const r = window.respostas.length ? window.respostas.shift() : op.length - 1; window.falas.push(`? ${q} → ${op[r]}`); return r; };
    window.semente = (n) => { let z = n * 7919 + 13; window.D.acaso = () => (z = (z * 16807) % 2147483647) / 2147483647; };
    window.andar = async (n, f) => { for (let i = 0; i < n; i++) { j.tick(); for (let k = 0; k < 5; k++) await 0; if (f?.()) return i; } return n; };
    window.comecar = () => { const i = j.current.world.interactables.find((x) => x.id === 'chales:pescaria'); j.releasePlayer(i.x, i.z, 1.5); j.releaseCompanion(i.x - 0.8, i.z + 0.3, 1.5); window.fim = false; Promise.resolve(i.trigger(j)).then(() => { window.fim = true; }); };
  });
};
const foto = async (nome) => { if (!FOTOS) return; await pagina.evaluate(() => { document.querySelectorAll('.cartao').forEach((x) => x.remove()); window.retratar(); }); await pagina.screenshot({ path: `${OUT}/${nome}${CEL ? '-cel' : ''}.png` }); };
const devolvido = () => pagina.evaluate(() => { const j = window.jogo, i = j.current.world.interactables.find((x) => x.id === 'chales:pescaria'), root = j.current.world.root; return { cam: j.emCameraDeCena(), trava: j.player.locked ?? j.travado ?? false, prompt: i.enabled !== false, vara: root.getObjectByName('vara-de-cestinha').visible, cardume: root.getObjectByName('cardume').visible, placar: !!document.querySelector('.placar-da-pescaria,.dica-da-pescaria,.bolsa-da-sorte'), classe: document.body.classList.contains('pescando'), jogo: !!window.D.jogo, tralha: root.children.filter((c) => c.name.startsWith('tralha-')).length }; });
const inteiro = (d) => !d.cam && d.prompt && !d.vara && !d.cardume && !d.placar && !d.classe && !d.jogo && !d.tralha;

if (!SO || SO.includes('primeira')) {
  await abrir(); await pagina.evaluate(() => { window.semente(Number(new URLSearchParams(location.search).get("semente") ?? 7)); window.D.piloto = 'delicado'; window.comecar(); });
  await pagina.evaluate(() => window.andar(200, () => window.falas.length > 0)); await pagina.evaluate(() => window.andar(3)); await foto('1-dona-tora');
  // a rodada inteira, medida a cada quadro: um peixe só sai da água no pulo; na troca o nariz está na cestinha; nada salta
  const partes = [['encostou', 'trocando', 2], ['sobe', 'sobe', 3], ['pulo', 'feliz', 4]];
  await pagina.evaluate(() => {
    const j = window.jogo, D = window.D, V = j.player.position.constructor; window.M = { fora: 0, longe: 0, salto: 0, saltoDaCesta: 0, braco: 0, trocas: 0, pulos: 0, sumido: 0, onde: '', ondeCesta: '' }; const antes = new Map(), c = new V(), a = new V(); let cestaAntes = null, bracoAntes = null; /* o tranco é a MUDANÇA do passo de um quadro para o outro: subir depressa não é tranco, aparecer noutro lugar é */ const tranco = (g, p) => { const passo = p.clone().sub(g.p), d = g.passo ? passo.distanceTo(g.passo) : 0; g.p.copy(p); g.passo = passo; return d; };
    window.medir = () => {
      const M = window.M, J = D.jogo; if (!J || !D.cardume.group.visible) return; const cesta = j.current.world.root.getObjectByName('cestinha'); cesta.getWorldPosition(c); if (cestaAntes) { const d = tranco(cestaAntes, c); if (d > M.saltoDaCesta) { M.saltoDaCesta = d; M.ondeCesta = `subida ${D.subida.toFixed(2)}, vazia ${J.vazia.toFixed(2)}`; } } else cestaAntes = { p: c.clone() };
      for (const p of J.peixes) { const N = D.cardume.nariz.get(p.n); if (!N) continue; if (p.estado !== 'feliz' && N.y > -0.45) M.fora++; if (p.estado === 'feliz' && p.t > 1.2 && p.t < 1.35) { M.pulos++; if (N.tam < 0.95 || N.y < 0) M.sumido++; } if (p.estado === 'trocando' && p.t > 0.1) { M.trocas++; a.copy(N.p); M.longe = Math.max(M.longe, Math.hypot(a.x - c.x, a.z - c.z)); } const q = antes.get(p.n); if (q) { const d = tranco(q, N.p); if (d > M.salto) { M.salto = d; M.onde = `${p.especie} ${p.estado} ${p.t.toFixed(2)}`; } } else antes.set(p.n, { p: N.p.clone() }); }
      // a perna (reta, sem joelho) nunca entra no tablado: o lado de baixo dela, do quadril ao pé, ou passa por cima da borda ou está na frente dela
      const z = D.noPoco(-2.3, 0), y = D.noPoco(-1.3, 0), ux = y.x - z.x, uz = y.z - z.z; M.naTabua ??= -9; for (const rig of [j.player.rig, j.parceiro.rig]) for (const leg of [rig.legL, rig.legR]) { const casca = leg.children.find((m) => m.geometry?.type === 'CapsuleGeometry'), r = casca.geometry.parameters.radius; leg.updateWorldMatrix(true, false); for (let s = 0; s <= 0.5; s += 0.02) { a.set(0, -s, -r).applyMatrix4(leg.matrixWorld); if ((a.x - z.x) * ux + (a.z - z.z) * uz < 0) M.naTabua = Math.max(M.naTabua, 0.035 - a.y); } }
      const b = j.player.rig.armR?.rotation; if (b) { if (bracoAntes) M.braco = Math.max(M.braco, Math.abs(b.x - bracoAntes.x), Math.abs(b.z - bracoAntes.z)); bracoAntes = { x: b.x, z: b.z }; }
    };
  });
  await pagina.evaluate(() => window.andar(80, () => window.D.jogo && window.D.jogo.t > 0.4)); const inicio = await pagina.evaluate(() => window.jogo.roda().fichas);
  for (const [nome, quando, n] of partes) { await pagina.evaluate((q) => window.andar(900, () => { window.medir(); const J = window.D.jogo; return q === 'sobe' ? window.D.subida > 0.42 : J?.peixes.some((p) => p.estado === q && p.t > (q === 'feliz' ? 1.28 : 0.85)); }), quando); await foto(`${n}-${nome}`); }
  let fichasNaHora = null; await pagina.evaluate(() => window.andar(2600, () => { window.medir(); return window.D.rodadas > 0; })); const r = await pagina.evaluate(() => ({ ...window.M, rodadas: window.D.rodadas })); fichasNaHora = await pagina.evaluate(() => window.jogo.roda().fichas);
  ok(r.rodadas === 1 && r.trocas > 50, 'a rodada começou, trocou cinco migalhas e acabou'); ok(r.fora === 0, 'nenhum peixe fica fora d’água (só no pulo da alegria)'); ok(r.pulos >= 5 && r.sumido === 0, `todo pulo da alegria aparece inteiro (${r.pulos} quadros no alto, ${r.sumido} sumidos)`); ok(r.longe < 0.3, `na troca o nariz está na cestinha (${(r.longe * 100).toFixed(0)} cm, no pior quadro)`);
  ok(r.naTabua < 0 && r.naTabua > -0.2, `a perna passa por cima da borda do tablado, com ${(-r.naTabua * 100).toFixed(1)} cm de folga`); ok(r.salto < 0.1 && r.saltoDaCesta < 0.1, `nenhum tranco: o passo muda no máximo ${(r.salto * 100).toFixed(1)} cm no peixe (${r.onde}) e ${(r.saltoDaCesta * 100).toFixed(1)} cm na cestinha (${r.ondeCesta}), de um quadro de 0,05 s para o outro`); ok(r.braco < 0.25, `o braço de quem pesca não estala (${r.braco.toFixed(2)} rad por passo)`); ok(fichasNaHora > inicio, `as fichas já estão no save quando a rodada acaba (${fichasNaHora})`);
  await pagina.evaluate(() => window.andar(60, () => window.falas.some((f) => f.startsWith('Gravetinho')))); await pagina.evaluate(() => window.andar(3)); await foto('5-gravetinho');
  await pagina.evaluate(() => window.andar(400, () => window.fim)); const f = await pagina.evaluate(() => ({ falas: window.falas, m: window.jogo.save.data.memories?.some?.((x) => (x.id ?? x) === 'chales-pescaria') ?? JSON.stringify(window.jogo.save.data).includes('chales-pescaria'), flag: window.jogo.flag('chales:pescaria'), fim: window.fim }));
  ok(f.falas.filter((x) => x.startsWith('Dona Tora')).length >= 5 && f.flag && f.m, 'a Dona Tora explicou, a flag e a memória "Pescaria sem anzol"'); ok(f.falas.some((x) => x.startsWith('Gravetinho')), 'o Gravetinho levou a tralha'); ok(f.falas.some((x) => /^\? Na cestinha/.test(x)), `o resumo: "${f.falas.find((x) => x.startsWith('? Na'))}"`);
  const d = await devolvido(); ok(f.fim && inteiro(d), `tudo devolvido${inteiro(d) ? '' : ` ${JSON.stringify(d)}`}`); await foto('6-depois');
}

if (!SO || SO.includes('manche')) {
  await abrir(); await pagina.evaluate(() => { if (window.jogo.player.name !== 'Renan') window.jogo.swapCharacters(); window.jogo.setFlag('chales:pescaria'); window.semente(11); window.comecar(); }); await pagina.evaluate(() => window.andar(120, () => window.D.jogo && window.D.jogo.t > 0.1));
  const naTela = () => pagina.evaluate(() => { const j = window.jogo, c = j.current.world.root.getObjectByName('cestinha'), v = c.getWorldPosition(c.position.clone()); const cam = j.cameraDaCena?.() ?? j.iso?.ativa ?? null; const V = v.clone(); const k = window.camAtual; if (k) { V.project(k); return [V.x, V.y]; } return [v.x, v.z, cam ? 1 : 0]; });
  await pagina.evaluate(() => { const j = window.jogo, r = j.renderer.render; j.renderer.render = (a, c) => { if (c.isPerspectiveCamera || c.isOrthographicCamera) window.camAtual = c; r(a, c); }; j.tick(); });
  for (const [tecla, eixo, sinal, nome] of [['ArrowRight', 0, 1, 'direita'], ['ArrowUp', 1, 1, 'cima'], ['ArrowLeft', 0, -1, 'esquerda'], ['ArrowDown', 1, -1, 'baixo']]) {
    // (a cestinha volta ao meio, e ninguém pode estar trocando)
    await pagina.evaluate(() => { const J = window.D.jogo; J.trocando = null; J.vazia = 0; for (const p of J.peixes) { p.estado = 'passeando'; p.confianca = 0; } J.cesta.u = J.cesta.v = J.cesta.vu = J.cesta.vv = 0; return window.andar(2); }); const antes = await naTela();
    await pagina.keyboard.down(tecla); await pagina.evaluate(() => window.andar(10)); await pagina.keyboard.up(tecla); const depois = await naTela(), outro = Math.abs(depois[1 - eixo] - antes[1 - eixo]), foi = (depois[eixo] - antes[eixo]) * sinal; ok(foi > 0.03 && outro < foi * 0.6, `${nome}: a cestinha vai para ${nome} na tela (${foi.toFixed(2)}, desvio ${outro.toFixed(2)})`);
  }
  const papeis = await pagina.evaluate(() => ({ joga: window.jogo.player.name })); await foto('7-renan'); ok(papeis.joga === 'Renan', 'jogando com o Renan, é ele quem segura a vara');
  // pesca uma ficha com o piloto, recarrega no meio e ela está lá; e o E guarda a vara
  await pagina.evaluate(() => { window.D.piloto = 'delicado'; }); await pagina.evaluate(() => window.andar(1200, () => window.jogo.roda().fichas > 0)); const tem = await pagina.evaluate(() => window.jogo.roda().fichas); await pagina.evaluate(() => { window.respostas = [0]; window.D.piloto = 'parado'; }); await pagina.evaluate(() => window.andar(30));
  await pagina.keyboard.press('KeyE'); await pagina.evaluate(() => window.andar(6)); const q1 = await pagina.evaluate(() => ({ f: window.falas.filter((x) => x.startsWith('? Guardar')), jogo: !!window.D.jogo, n: window.D.rodadas })); ok(q1.f.length === 1 && q1.jogo && q1.n === 0, `o E pergunta, e "Continuar" continua (${q1.f[0]})`);
  await pagina.keyboard.press('KeyE'); await pagina.evaluate(() => window.andar(400, () => window.fim)); const d = await devolvido(), fim = await pagina.evaluate(() => window.fim); ok(fim && inteiro(d), `"Guardar" fecha a rodada no meio e devolve tudo${inteiro(d) ? '' : ` ${JSON.stringify(d)}`}`);
  await abrir(); const ficou = await pagina.evaluate(() => window.jogo.roda().fichas); ok(tem > 0 && ficou >= tem, `recarregar não perde ficha pescada (${tem} → ${ficou})`);
}
ok(erros.length === 0, erros.length ? `erros: ${erros.slice(0, 3).join(' | ')}` : 'nenhum erro de console');
await navegador.close(); console.log(falhas ? `\n${falhas} FALHA(S)` : '\ntudo certo'); process.exit(falhas ? 1 : 0);
