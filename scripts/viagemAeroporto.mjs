/**
 * A VIAGEM DE CARRO ATÉ O AEROPORTO (docs/VIAGEM-DOS-BEBITOS.md), só no `?aeroporto` (um save à parte) e no preview:
 *
 *   ROTAS   (sem navegador) as duas rotas do aeroporto, 300 sementes cada: a mesma semente dá a mesma rota, a avenida
 *           do terminal é reta, a Dona Preguiça atravessa só na ida, e nenhum coração cai em cima da faixa dela
 *   FORA    com `?bebito` e sem o `?aeroporto`: o aeroporto não entra no menu do carro
 *   IDA     da garagem ao aeroporto com o piloto de teste, pelo menu do carro: a Dona Preguiça na faixa, um avião
 *           POUSANDO e outro DECOLANDO — cada um medido na tela (quanto tempo ele aparece e o tamanho dele) e fotografado em
 *           sequência, com o som e o vento caindo na hora em que ele passa —, sem tropeço nem susto; e a CHEGADA ANIMADA fase por fase até a vaga do coração, com a descoberta
 *           do coração de sol, as malas na mão e a dupla livre
 *   PORTAS  o estacionamento ↔ o saguão, recarregar sem repetir a chegada, e o carro em nenhum outro lugar
 *   VOLTA   do aeroporto para casa: o avião que vem de frente, e o carro de volta à garagem
 *
 * Uso: node scripts/viagemAeroporto.mjs /tmp/va   (SO=rotas|fora|ida|portas|volta; CEL=1 no celular em pé; QUEM=ari|renan dirige)
 */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import ts from 'typescript';

const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173', OUT = process.argv[2] ?? '/tmp/va', CEL = process.env.CEL === '1', QUEM = process.env.QUEM ?? 'ari';
if (new URL(BASE).hostname.endsWith('github.io')) throw Error('Use o preview isolado: o save do site oficial não é de teste.');
const SO = process.env.SO?.split(','), faz = (s) => !SO || SO.includes(s);
const falhas = [], ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas.push(m); };
await mkdir(OUT, { recursive: true });

// ------------------------------------------------------------------ as rotas
if (faz('rotas')) {
  const codigo = ts.transpileModule(await readFile(new URL('../src/eventos/bebitoMobile/rota.ts', import.meta.url), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  const { gerarRota, eixoDaRota, AVENIDA_DO_AEROPORTO: AV } = await import('data:text/javascript;base64,' + Buffer.from(codigo).toString('base64'));
  let vao = 1e9;
  for (const sentido of ['casa-aeroporto', 'aeroporto-casa']) for (let semente = 1; semente <= 300; semente++) {
    const r = gerarRota(semente, sentido), indo = sentido === 'casa-aeroporto', L = r.comprimento;
    assert.deepEqual(r, gerarRota(semente, sentido), 'a mesma semente dá a mesma rota');
    for (let z = 0; z <= AV.comprimento - 10; z += 7) { const e = eixoDaRota(r, indo ? L - z : z); assert.ok(Math.abs(e.x) < 0.01 && Math.abs(e.inclina) < 0.001, `${sentido} ${semente}: a avenida é reta (a ${z} m do fim: ${e.x})`); }
    const faixa = r.eventos.filter((e) => e.tipo === 'preguica');
    assert.equal(faixa.length, indo ? 1 : 0, `${sentido} ${semente}: a Dona Preguiça`);
    if (indo) assert.ok(Math.abs(L - faixa[0].s - AV.faixaDaPreguica) < 0.01 && r.coracoes.every((c) => c.s <= faixa[0].s - 8 || c.s >= faixa[0].s + 4), `${sentido} ${semente}: nenhum coração na faixa`);
    const s = r.eventos.map((e) => e.s).sort((a, b) => a - b);
    for (let i = 1; i < s.length; i++) vao = Math.min(vao, s[i] - s[i - 1]);
    assert.ok(r.coracoes.every((c) => c.s < L && Math.abs(c.l) <= 2.6));
  }
  ok(vao > 25, `ROTAS: 600 rotas do aeroporto (determinismo, a avenida reta, a faixa sem coração); o menor vão entre dois eventos é de ${vao.toFixed(0)} m`);
}
if (!['fora', 'ida', 'portas', 'volta'].some(faz)) { process.exit(falhas.length ? 1 : 0); }

// ------------------------------------------------------------------ o navegador
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const erros = [];
const p = await (await b.newContext(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1000, height: 620 } })).newPage();
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) erros.push(m.text()); });
await p.route(/fonts\.g/, (r) => r.abort());
/** desenhar custa caro no navegador do teste: só se desenha na hora da foto */
const desenho = (ligado) => p.evaluate((ligado) => { const r = window.jogo.renderer; window.renderNormal ??= r.render.bind(r); r.render = ligado ? window.renderNormal : (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; }, ligado);
const pausa = (parado) => p.evaluate((parado) => {
  const m = window.aristoryBebitoMobile, a = window.aristoryAeroporto;
  if (parado) { window.guardadas = [m.viagem.vezes, m.ritmoDoPresente.vezes, a.ritmo.vezes]; m.viagem.vezes = m.ritmoDoPresente.vezes = a.ritmo.vezes = 0; } else if (window.guardadas) { [m.viagem.vezes, m.ritmoDoPresente.vezes, a.ritmo.vezes] = window.guardadas; window.guardadas = null; }
}, parado);
let n = 0;
const foto = async (nome) => {
  await pausa(true); await desenho(true);
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
  await p.screenshot({ path: `${OUT}/${String(++n).padStart(2, '0')}-${nome}${CEL ? '-cel' : ''}.png` });
  const i = await p.evaluate(() => { const r = window.jogo.renderer.info.render; return [r.calls, r.triangles]; });
  await desenho(false); await pausa(false);
  return i;
};
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current?.world && !window.jogo.transitioning, null, { timeout: 60000 });
  await robo();
};
/** passa as falas e escolhe pelo nome (`quer`); sem nome à vista, a última opção */
const robo = () => p.evaluate(() => {
  const j = window.jogo; window.robo = { quer: [], falas: [], opcoes: [] }; clearInterval(window.roboT);
  window.roboT = setInterval(() => {
    if (window.robo.quieto) return;
    // o mapa de destinos (`ui/mapaDoBebito.ts`): risca o lugar, dá o volante a quem dirige e parte
    const mapa = document.querySelector('.mapa-do-bebito.pronto:not(.partindo):not(.saindo)');
    if (mapa) { for (const q of window.robo.quer.splice(0)) (mapa.querySelector(`[data-lugar=${{ Aeroporto: 'aeroporto', 'Casa do Ari': 'casa' }[q]}]`) ?? [...mapa.querySelectorAll('[data-quem]')].find((b) => b.textContent.trim() === q))?.click(); mapa.querySelector('.mb-placa').click(); return; }
    const d = document.querySelector('.dialogue.show'); if (!d) return;
    const bs = [...d.querySelectorAll('.escolhas.show button')];
    if (bs.length) { if (j.ui.typing != null) { d.click(); return; } window.robo.opcoes.push(bs.map((x) => x.textContent.trim())); const i = window.robo.quer.findIndex((q) => bs.some((x) => x.textContent.trim() === q)); const bt = i >= 0 ? bs.find((x) => x.textContent.trim() === window.robo.quer[i]) : bs.at(-1); if (i >= 0) window.robo.quer.splice(i, 1); bt.click(); return; }
    const t = d.querySelector('.text').textContent; if (j.ui.typing == null && window.robo.falas.at(-1) !== t) window.robo.falas.push(t); d.click();
  }, 60);
});
const tocar = (id, quer = []) => p.evaluate(([id, quer]) => { const j = window.jogo, it = j.current.world.interactables.find((i) => i.id === id); if (!it) throw Error('sem ' + id); window.robo.quer = quer; window.fim = false; j.debugPlace(it.x, it.z, 0); void Promise.resolve(it.trigger(j)).then(() => { window.fim = true; }); }, [id, quer]);
const ate = (f, a, teto = 90000) => p.waitForFunction(f, a, { timeout: teto, polling: 100 }).then(() => true, () => false);
const naCena = (c, teto) => ate((c) => window.jogo.current?.def?.id === c && !window.jogo.transitioning, c, teto);
const pressa = (v) => p.evaluate((v) => { const m = window.aristoryBebitoMobile; m.viagem.vezes = m.ritmoDoPresente.vezes = window.aristoryAeroporto.ritmo.vezes = v; m.viagem.piloto = 'bom'; }, v);
const livre = () => p.evaluate(() => { const j = window.jogo, w = j.current.world, bate = (q) => w.colliders.some((c) => { if (c.kind === 'circle') return Math.hypot(q.x - c.x, q.z - c.z) < c.r + 0.3; const co = Math.cos(-c.rot), s = Math.sin(-c.rot), rx = q.x - c.x, rz = q.z - c.z, dx = Math.max(0, Math.abs(rx * co - rz * s) - c.hw), dz = Math.max(0, Math.abs(rx * s + rz * co) - c.hd); return Math.hypot(dx, dz) < 0.3; }); return !j.player.locked && !j.player.riding && !j.parceiro.riding && !j.emCameraDeCena() && !bate(j.playerPosition()) && !bate(j.companionPosition()); });
const VAGA = await (async () => { const s = await readFile(new URL('../src/world/aeroporto/estacionamentoPremium.ts', import.meta.url), 'utf8'); const m = s.match(/coracao: \{ x: (-?[\d.]+), z: (-?[\d.]+)/); return { x: Number(m[1]), z: Number(m[2]) }; })();

/** anota, a cada quadro, o tamanho de cada avião na tela (0 fora dela), com o tempo do mundo da viagem */
const vigiarAvioes = () => p.evaluate(() => {
  const v = window.avioes = { pouso: { visto: 0, maior: 0, linha: [] }, decolagem: { visto: 0, maior: 0, linha: [] }, distancia: 1e9, toasts: [], falas: [], sons: {}, passou: null, tapado: 0 };
  new MutationObserver((ms) => { for (const m of ms) for (const x of m.addedNodes) if (x.classList?.contains('toast')) v.toasts.push(x.textContent); }).observe(document.body, { childList: true, subtree: true });
  const A = window.jogo.current.world.root.userData.novidadesDaViagem.aeroporto, a = A.avioes, P = window.jogo.playerPosition().constructor, q = new P(), o = new P();
  // a hora de cada som e de cada fala, e a que distância do carro o avião está quando o vento dele bate
  const adiante = () => { const e = window.aristoryBebitoMobile.viagem.estado; return a.pouso.pose.z - A.z(e.s); };
  const som = a.aoSoar, passa = a.aoPassar, dizer = window.jogo.toast.bind(window.jogo);
  a.aoSoar = (n) => { v.sons[n] = { t: a.relogios.pouso, falta: a.falta }; som?.(n); };
  a.aoPassar = () => { v.passou = { t: a.relogios.pouso, metros: adiante() }; passa?.(); };
  window.jogo.toast = (x, i) => { v.falas.push([+a.relogios.pouso.toFixed(2), x]); dizer(x, i); };
  let antes = null; clearInterval(window.avioesT);
  window.avioesT = setInterval(() => {
    const j = window.jogo, cam = j.camOmbro; if (!cam || j.current.def.id !== 'viagem-de-carro') return;
    cam.updateMatrixWorld();
    if (a.pousando && a.relogios.pouso > 0 && a.relogios.pouso < 1.9 && window.aristoryBebitoMobile.viagem.estado.aviso) v.tapado++;
    for (const [nome, av, ligado, relogio] of [['pouso', a.pouso, a.pousando, a.relogios.pouso], ['decolagem', a.decolagem, a.decolando, a.relogios.decolagem]]) {
      if (!ligado || !av.group.visible) continue;
      // o corpo do avião: o nariz, a cauda e as pontas das asas, projetados
      av.group.updateWorldMatrix(true, false); let x0 = 9, x1 = -9, y0 = 9, y1 = -9, frente = 0;
      for (const [x, y, z] of [[0, 2, 13], [0, 6, -13], [12, 2, 0], [-12, 2, 0], [0, 2, 0]]) { q.set(x, y, z).applyMatrix4(av.group.matrixWorld); o.copy(q).applyMatrix4(cam.matrixWorldInverse); if (o.z > -1) continue; frente++; q.project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
      const dentro = frente === 5 && Math.max(x0, -1) < Math.min(x1, 1) && Math.max(y0, -1) < Math.min(y1, 1);
      const parte = dentro ? (Math.min(x1, 1) - Math.max(x0, -1)) / (x1 - x0) : 0, tam = dentro && parte > 0.5 ? (Math.min(x1, 1) - Math.max(x0, -1)) / 2 : 0, r = v[nome];
      if (r.antes !== undefined && tam > 0.03) r.visto += Math.max(0, relogio - r.antes);
      r.antes = relogio; r.maior = Math.max(r.maior, tam);
      if (!r.linha.length || relogio - r.linha.at(-1)[0] > 0.5) r.linha.push([+relogio.toFixed(1), +tam.toFixed(2)]);
    }
  }, 30);
  void antes;
});

/** a viagem inteira com o piloto de teste; `marcos` são as fotos: um nome e uma condição lida na página */
async function percorrer(sentido, marcos) {
  ok(await naCena('viagem-de-carro') && await ate(() => window.aristoryBebitoMobile.viagem.estado), `${sentido}: a estrada abriu`);
  await desenho(false); await vigiarAvioes(); await pressa(3);
  const rota = await p.evaluate(() => { const r = window.aristoryBebitoMobile.viagem.rota; return { sentido: r.sentido, eventos: r.eventos.map((e) => `${e.tipo}@${Math.round(e.s)}`), encontro: r.encontro?.personagem ?? 'ninguém' }; });
  ok(rota.sentido === sentido, `${sentido}: ${rota.eventos.join(' ')} | encontro: ${rota.encontro}`);
  const feitos = new Set(); let e = null; const t0 = Date.now();
  while (Date.now() - t0 < 240000) {
    const v = await p.evaluate((marcos) => {
      const m = window.aristoryBebitoMobile.viagem, a = window.jogo.current.world.root.userData.novidadesDaViagem?.aeroporto;
      if (window.jogo.current.def.id !== 'viagem-de-carro' || !a) return null;
      const s = m.estado.s, pouso = a.avioes.relogios.pouso, sobe = a.avioes.relogios.decolagem, z = a.z(s);
      return { s, tropecos: m.estado.tropecos, sustos: m.estado.sustos, vistos: { ...m.estado.vistos }, quais: marcos.filter(([, f]) => new Function('s', 'z', 'pouso', 'sobe', `return ${f}`)(s, z, pouso, sobe)).map(([k]) => k) };
    }, marcos);
    if (!v) break;
    e = v;
    for (const k of v.quais) if (!feitos.has(k)) { feitos.add(k); const [des, tri] = await foto(k); console.log(`  foto ${k} (s ${v.s.toFixed(0)}): ${des} desenhos, ${Math.round(tri / 1000)} mil triângulos`); break; }
    await p.waitForTimeout(40);
  }
  ok(e && e.tropecos === 0 && e.sustos === 0, `${sentido}: sem tropeço e sem susto (${e?.tropecos} e ${e?.sustos}); vistos: ${Object.keys(e?.vistos ?? {}).join(', ')}`);
  ok(marcos.every(([k]) => feitos.has(k)), `${sentido}: todas as fotos saíram (${[...feitos].join(', ')})`);
  return p.evaluate(() => { clearInterval(window.avioesT); return window.avioes; });
}
/** o vento e o auge do som caem na hora em que o avião passa pelo carro, e não numa hora marcada */
const naHora = (a) => ok(a.passou && Math.abs(a.passou.metros) < 12 && a.sons.aviaoPassando?.falta > 2 && a.sons.aviaoPassando.falta < 2.8, `ele passa pelo carro na hora do vento (a ${a.passou?.metros.toFixed(1)} m) e no auge do som (que começa ${a.sons.aviaoPassando?.falta.toFixed(1)} s antes)`);
const conta = (r) => `${r.visto.toFixed(1)} s na tela, até ${(r.maior * 100).toFixed(0)}% da largura`;

// ------------------------------------------------------------------ fora do ambiente de teste
if (faz('fora')) {
  await abrir('/?bebito&semMapa&semCarroPorDentro&semHalloween&cena=frente-da-casa');
  await p.evaluate(() => { for (const f of ['bebito:surpresa', 'bebito:renan-saiu', 'bebito:ganhou', 'escola-aberta']) window.jogo.setFlag(f); window.jogo.goTo('casa'); });
  await naCena('casa'); await p.evaluate(() => window.jogo.goTo('frente-da-casa')); await naCena('frente-da-casa');
  await tocar('frente:sair-de-carro', ['Agora não']); await ate(() => window.fim);
  const o = await p.evaluate(() => window.robo.opcoes[0]);
  ok(o?.includes('Escola do Gatito') && !o.includes('Aeroporto'), `sem a viagem na página, o menu do carro não fala de aeroporto: ${o?.join(' / ')}`);
}

// ------------------------------------------------------------------ a ida, da garagem até a vaga do coração
if (faz('ida')) {
  await abrir('/?aeroporto&semCarroPorDentro&cena=frente-da-casa');
  await p.evaluate(() => { const j = window.jogo; for (const f of ['bebito:surpresa', 'bebito:renan-saiu', 'bebito:ganhou', 'viagem:capy-convidou']) j.setFlag(f); for (const f of ['parque', 'clube', 'aeroporto']) j.setFlag(`bebito:carro-no-${f}`, false); j.setFlag('bebito:carro-na-escola', false); if (j.playerId() !== 'ari') j.swapCharacters(); j.goTo('casa'); });
  await naCena('casa'); await p.evaluate(() => window.jogo.goTo('frente-da-casa')); await naCena('frente-da-casa');
  const nome = QUEM === 'ari' ? 'Ari' : 'Renan';
  await tocar('frente:sair-de-carro', ['Aeroporto', nome]);
  const a = await percorrer('casa-aeroporto', [
    ['expressa', 's > 540'], ['avenida', 'z < 330'], ['preguica', 'z < 240 && pouso > -4.6'], ['pouso-1', 'pouso > -2.2'], ['pouso-2', 'pouso > -0.7'], ['pouso-3', 'pouso > 0.9'], ['pouso-4', 'pouso > 2.6'],
    ['decola-1', 'sobe > 13'], ['decola-2', 'sobe > 16'], ['decola-3', 'sobe > 18.5'], ['decola-4', 'sobe > 21'], ['decola-5', 'sobe > 23.5'], ['terminal', 'z < 30'],
  ]);
  ok(a.pouso.visto > 5 && a.pouso.maior > 0.25, `o avião POUSANDO: ${conta(a.pouso)}`);
  ok(a.decolagem.visto > 5 && a.decolagem.maior > 0.12, `o avião DECOLANDO: ${conta(a.decolagem)}`);
  naHora(a);
  const jaFoi = a.falas.find(([, x]) => /Já pousou/.test(x)), olha = a.falas.find(([, x]) => /Olha, Tiquinho/.test(x));
  ok(!a.tapado && jaFoi?.[0] > a.sons.pneuNaPista?.t && olha?.[0] < jaFoi[0], `o alto da tela livre enquanto ele passa, e o "Já pousou" só com ele no chão (os pneus aos ${a.sons.pneuNaPista?.t.toFixed(1)} s, a fala aos ${jaFoi?.[0]} s)`);
  console.log('  a decolagem na tela, de meio em meio segundo:', a.decolagem.linha.map(([t, k]) => `${t}s ${Math.round(k * 100)}%`).join(' · '));
  console.log('  o que a carona disse:', a.toasts.filter((t) => /:/.test(t)).join(' | '));
  // a chegada animada
  ok(await naCena('estacionamento-do-aeroporto'), 'a viagem termina no estacionamento'); await desenho(false); await pressa(3);
  const fases = []; const t0 = Date.now(); let falas = 0;
  await p.evaluate(() => { window.robo.falas = []; });
  while (Date.now() - t0 < 150000) {
    const c = await p.evaluate(() => { const c = window.jogo.scene.getObjectByName('bebito-mobile'); return { fase: c?.userData.chegada?.fase, falas: window.robo.falas.length, solto: !window.jogo.player.locked && !window.jogo.emCameraDeCena() }; });
    if (c.fase && !fases.includes(c.fase)) { fases.push(c.fase); if (!/devolvendo|concluida/.test(c.fase)) await foto(`chegada-${c.fase}`); }
    if (c.falas > falas) { falas = c.falas; if (falas === 2 || falas === 4) await foto(`coracao-${falas}`); }
    if (c.fase === 'concluida' && c.solto && falas >= 5) break;
    await p.waitForTimeout(60);
  }
  // (as malas aparecem no quadro seguinte ao que solta a dupla)
  await p.waitForFunction(() => { const m = window.aristoryAeroporto.estacionamento.malas; return m?.pecas.ari.visible && m.pecas.renan.visible; }, null, { timeout: 15000 }).catch(() => {});
  const f = await p.evaluate(() => { const j = window.jogo, c = j.scene.getObjectByName('bebito-mobile'), ds = window.aristoryAeroporto.estacionamento; return { x: c.position.x, z: c.position.z, quem: c.userData.chegada.motorista, falas: window.robo.falas, la: j.flag('bebito:carro-no-aeroporto'), parque: j.flag('bebito:carro-no-parque'), viajar: j.current.world.interactables.find((i) => i.id === 'aeroporto:bebito-mobile').enabled, memorias: ['de-bebito-ao-aeroporto', 'vaga-do-coracao-no-aeroporto'].map((m) => j.temMemoria(m)), malas: [ds.malas?.pecas.ari, ds.malas?.pecas.renan].every((m) => m?.visible) }; });
  ok(['apresentando', 'abrindo', 'entrando', 'estacionando', 'descendo'].every((x) => fases.includes(x)), `a chegada fase por fase: ${fases.join(' → ')}`);
  ok(Math.abs(f.x - VAGA.x) < 0.05 && Math.abs(f.z - VAGA.z) < 0.05 && f.quem === QUEM && f.la && !f.parque && f.viajar, `o carro na vaga do coração (${f.x.toFixed(2)}, ${f.z.toFixed(2)}), dirigido por ${f.quem}, e morando no aeroporto`);
  ok(f.falas.length >= 5 && f.memorias.every(Boolean) && f.malas, `o coração de sol: ${f.falas.length} falas, as duas memórias (${f.memorias.join(', ')}) e as malas na mão (${f.malas})`);
  await p.waitForTimeout(500); ok(await livre(), 'a dupla solta e fora dos colisores'); await foto('livres');
}

// ------------------------------------------------------------------ as portas, e recarregar
if (faz('portas')) {
  await abrir('/?aeroporto&estacionamento');
  await p.evaluate(() => { const j = window.jogo; j.setFlag('viagem:quase-saiu'); });
  const porta = await p.evaluate(() => window.jogo.current.world.interactables.find((i) => i.label === 'Entrar no aeroporto')?.id);
  await tocar(porta); ok(await naCena('aeroporto'), 'a porta do terminal leva ao saguão'); await robo(); await p.waitForTimeout(600); ok(await livre(), 'no saguão a dupla nasce solta, dentro da porta'); await foto('no-saguao');
  await tocar('aeroporto:rua', ['Sair']); ok(await naCena('estacionamento-do-aeroporto'), 'e a porta da rua devolve ao estacionamento'); await robo(); await p.waitForTimeout(600); ok(await livre(), 'na calçada do terminal a dupla nasce solta'); await foto('na-calcada');
  const aqui = () => p.evaluate(() => { const c = window.jogo.scene.getObjectByName('bebito-mobile'); return c ? { x: c.position.x, z: c.position.z, fase: c.userData.chegada?.fase ?? null } : null; });
  let c = await aqui(); ok(c && c.fase === null && Math.abs(c.x - VAGA.x) < 0.05, 'o Bebito continua na vaga do coração');
  await p.evaluate(() => window.jogo.save.persist?.()); await p.waitForTimeout(300);
  await abrir('/?aeroporto'); // (o atalho simples abre no saguão, e o carro fica onde a dupla o deixou)
  ok(await p.evaluate(() => window.jogo.current.def.id) === 'aeroporto' && await p.evaluate(() => window.jogo.flag('bebito:carro-no-aeroporto')), 'recarregar abre o saguão, com o carro lá fora');
  await p.evaluate(() => window.jogo.goTo('estacionamento-do-aeroporto', 'do-saguao')); await naCena('estacionamento-do-aeroporto'); c = await aqui(); ok(c && c.fase === null, 'e a chegada não se repete');
  const fora = []; for (const cena of ['frente-da-casa', 'villa-lobos', 'clube', 'escola-patio']) { await p.evaluate((c) => window.jogo.goTo(c), cena); await naCena(cena); if (await aqui()) fora.push(cena); }
  ok(fora.length === 0, `o carro não aparece em mais nenhum lugar${fora.length ? ': ' + fora.join(', ') : ''}`);
}

// ------------------------------------------------------------------ a volta para casa
if (faz('volta')) {
  await abrir('/?aeroporto&estacionamento');
  await tocar('aeroporto:bebito-mobile', ['Casa do Ari', 'Renan']);
  const a = await percorrer('aeroporto-casa', [['saindo', 's > 14'], ['de-frente-1', 'pouso > -6'], ['de-frente-2', 'pouso > -3.4'], ['de-frente-3', 'pouso > -1.8'], ['de-frente-4', 'pouso > 0.8'], ['de-frente-5', 'pouso > 2'], ['de-frente-6', 'pouso > 2.9'], ['portal', 's > 330'], ['expressa', 's > 470']]);
  const o = await p.evaluate(() => window.robo.opcoes[0] ?? null);
  ok(a.pouso.visto > 4 && a.pouso.maior > 0.2, `o avião que vem DE FRENTE: ${conta(a.pouso)}`); void o;
  naHora(a);
  ok(await naCena('frente-da-casa', 120000), 'a volta termina na frente de casa');
  await p.waitForTimeout(800); await ate(() => !window.jogo.player.locked, null, 60000);
  const c = await p.evaluate(() => ({ carro: !!window.jogo.scene.getObjectByName('bebito-mobile'), la: window.jogo.flag('bebito:carro-no-aeroporto') }));
  ok(c.carro && !c.la, 'e o carro voltou para a garagem');
}

ok(await p.evaluate(() => localStorage.getItem('aristory.save.v1')) === null, 'o save de verdade ficou intacto');
ok(erros.length === 0, `sem erro de página${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`);
await b.close();
console.log(falhas.length ? `\n${falhas.length} FALHA(S):\n- ${falhas.join('\n- ')}` : '\nViagem ao aeroporto: tudo passou.');
process.exit(falhas.length ? 1 : 0);
