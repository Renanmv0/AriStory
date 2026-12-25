/**
 * O PROVADOR DE NATAL do Villa-Lobos (docs/NATAL.md §5.14).
 *
 *   - SEM: sem o ?natal, e com ele antes da primeira neve, nada de provador;
 *   - PARQUE: com a neve (?natal&ate=dia) o provador no lugar, de frente para o largo, o colisor (a dupla não
 *     atravessa o tablado, e o ponto do prompt fica fora dele), nada do parque escondido atrás dele (nenhuma
 *     interação nem personagem no ponto cego da câmera de sempre), o pisca piscando, o peso;
 *   - PROMPT: andar até a frente dá o "Trocar de fantasia", e o E abre o guarda-roupa nos 👗 Conjuntos, no conjunto inteiro;
 *   - FOTOS: a câmera de sempre com a dupla do lado, e de perto (frente, três-quartos, lado, alto, dentro).
 *
 * node scripts/natalProvador.mjs /tmp/npv   (SO=sem|parque|prompt|fotos; CEL=1 no celular em pé)
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/npv';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO ?? '';
const parte = (n) => !SO || SO.split(',').includes(n);

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
const erros = [];
p.on('pageerror', (e) => erros.push(String(e)));
p.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|net::/.test(m.text())) erros.push(m.text()); });
const problemas = [];
const ok = (cond, msg) => { console.log(`  ${cond ? 'ok  ' : 'FALHA'} ${msg}`); if (!cond) problemas.push(msg); };
const espera = (ms) => p.waitForTimeout(ms);
const j = (f, a) => p.evaluate(f, a);
const foto = (n) => p.screenshot({ path: `${OUT}-${n}.png` });

const abrir = async (q) => {
  await p.goto(`${BASE}/?semNatal&${q}`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.jogo?.current?.world, null, { timeout: 120000 });
  await espera(2500);
};
const provador = () => j(() => {
  let prov = null;
  window.jogo.current.world.root.traverse((o) => { if (o.userData?.peca === 'provador-de-natal') prov = o; });
  if (!prov) return null;
  const caixa = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  prov.updateWorldMatrix(true, true);
  prov.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const pos = o.geometry.attributes.position;
    const v = o.position.clone();
    for (let i = 0; i < pos.count; i += 3) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      for (const [k, c] of [[0, 'x'], [1, 'y'], [2, 'z']]) { caixa.min[k] = Math.min(caixa.min[k], v[c]); caixa.max[k] = Math.max(caixa.max[k], v[c]); }
    }
  });
  return { x: prov.position.x, z: prov.position.z, giro: prov.rotation.y, caixa };
});

// ============================================== sem neve, nada
if (parte('sem')) {
  console.log('\nsem: o parque de sempre');
  await abrir('cena=villa-lobos');
  ok(!(await provador()), 'sem o ?natal, nenhum provador');
  await abrir('natal&ate=ceia&cena=villa-lobos');
    const temCeia = await provador();
  // o ?natal&ate=ceia já tem a primeira neve: o provador aparece desde ela
  ok(!!temCeia, 'desde a primeira neve (antes do dia 25) o provador está lá');
  // sem fantasia nenhuma: o provador abre o guarda-roupa de sempre e avisa
  await j(() => window.jogo.debugPlace(-5.3, 30.4, -Math.PI / 2));
  await espera(900);
  await p.keyboard.press('KeyE');
  await espera(1200);
  const vazio = await j(() => ({
    filtro: document.querySelector('.armario .lista')?.dataset.filtro ?? null,
    aviso: [...document.querySelectorAll('.toast, [class*="toast"]')].map((t) => t.textContent).join(' '),
  }));
  ok(vazio.filtro === 'tudo' && /Nenhuma fantasia/.test(vazio.aviso), `sem fantasia nenhuma, abre no Tudo com o aviso (${vazio.filtro}; ${vazio.aviso.trim().slice(0, 60)})`);
  await foto('sem-fantasia');
  await p.keyboard.press('Escape');
}

// ============================================== o provador no parque
if (parte('parque') || parte('prompt') || parte('fotos')) {
  await abrir('natal&ate=dia&cena=villa-lobos');
}
if (parte('parque')) {
  console.log('\nparque: o lugar, o colisor e o ponto cego');
  const pv = await provador();
  ok(!!pv, 'com a neve, o provador está no parque');
  ok(pv && Math.abs(pv.x + 7.5) < 0.01 && Math.abs(pv.z - 30.4) < 0.01 && Math.abs(pv.giro - Math.PI / 2) < 0.01, `no lugar, de frente para o largo (${pv?.x}, ${pv?.z}, ${pv?.giro?.toFixed(2)})`);
  const c = pv.caixa;
  ok(c.min[1] > -0.06 && c.max[1] < 3.7, `dos pés à estrela (${c.min[1].toFixed(2)} a ${c.max[1].toFixed(2)} m)`);
  ok(c.max[2] < 32.2, `não passa do muro do fundo (até z ${c.max[2].toFixed(2)})`);
  // o colisor: pontos do tablado bloqueados; a frente do degrau livre
  const bloqueado = await j(() => {
    const w = window.jogo.current.world;
    // a mesma conta do `circuloEncosta` (world/collision.ts), com o raio da dupla
    const dentro = (x, z) => w.colliders.some((c) => {
      if (c.kind === 'circle') return Math.hypot(x - c.x, z - c.z) < 0.42 + c.r;
      const cos = Math.cos(-c.rot), sin = Math.sin(-c.rot), rx = x - c.x, rz = z - c.z;
      const lx = rx * cos - rz * sin, lz = rx * sin + rz * cos;
      const dx = lx - Math.max(-c.hw, Math.min(c.hw, lx)), dz = lz - Math.max(-c.hd, Math.min(c.hd, lz));
      return dx * dx + dz * dz < 0.42 * 0.42;
    });
    return { meio: dentro(-7.5, 30.4), canto: dentro(-6.6, 29.6), frente: dentro(-5.5, 30.4), largo: dentro(-3.2, 30.4) };
  });
  ok(bloqueado.meio && bloqueado.canto && !bloqueado.frente && !bloqueado.largo, `o colisor cobre o tablado e deixa a frente livre (${JSON.stringify(bloqueado)})`);
  // o ponto cego: nada que se procura atrás dele (de 0 a 1,6 × a altura, na diagonal da câmera de sempre)
  const atras = await j(([px, pz, alto]) => {
    const w = window.jogo.current.world;
    const d = Math.SQRT1_2;
    const sombra = (x, z) => {
      // o quanto o ponto está atrás do provador na direção (−X, −Z) e o quanto para o lado
      const dx = x - px, dz = z - pz;
      const fundo = -(dx * d + dz * d), lado = Math.abs(dx * d - dz * d);
      return fundo > 0 && fundo < alto * 1.6 && lado < 1.6;
    };
    const its = (w.interactables ?? []).filter((it) => it.enabled !== false && it.id !== 'natal:provador' && sombra(it.x, it.z)).map((it) => it.id ?? it.label);
    const bichos = [];
    w.root.traverse((o) => { if (o.userData?.bicho && sombra(o.position.x, o.position.z)) bichos.push(o.userData.peca ?? o.name); });
    return { its, bichos };
  }, [pv.x, pv.z, pv.caixa.max[1]]);
  ok(atras.its.length === 0 && atras.bichos.length === 0, `nada do parque no ponto cego dele (${JSON.stringify(atras)})`);
  // o pisca pisca: a cor de um halo muda com o tempo
  const piscou = await j(async () => {
    let lote = null;
    window.jogo.current.world.root.traverse((o) => { if (o.name === 'halos-do-provador') lote = o; });
    if (!lote) return null;
    const ler = () => { const c = lote.instanceColor.array; return [...c.slice(0, 30)].reduce((a, b) => a + b, 0); };
    const a = ler();
    await new Promise((r) => setTimeout(r, 1500));
    return Math.abs(ler() - a);
  });
  ok(piscou !== null && piscou > 0.01, `o pisca-pisca pisca (${piscou?.toFixed?.(3)})`);
  // o peso: com e sem o provador, na vista da entrada
  await j(() => window.jogo.debugPlace(-4.6, 30.0, -Math.PI / 2));
  await espera(1500);
  const peso = await j(async () => {
    const jg = window.jogo;
    let prov = null;
    jg.current.world.root.traverse((o) => { if (o.userData?.peca === 'provador-de-natal') prov = o; });
    const quadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r({ ...jg.renderer.info.render }))));
    const com = await quadro();
    prov.visible = false;
    const sem = await quadro();
    prov.visible = true;
    return { com: [com.calls, com.triangles], sem: [sem.calls, sem.triangles] };
  });
  console.log(`  peso da vista: sem o provador ${peso.sem[0]} desenhos / ${peso.sem[1]} triângulos; com ${peso.com[0]} / ${peso.com[1]}`);
  ok(peso.com[0] - peso.sem[0] <= 40, `o provador pesa poucos desenhos (+${peso.com[0] - peso.sem[0]})`);
}

// ============================================== o prompt abre o 🎃
if (parte('prompt')) {
  console.log('\nprompt: trocar de fantasia');
  await j(() => {
    const jg = window.jogo;
    for (const id of ['capa-de-vampiro', 'chapeu-de-abobora']) { const it = window.aristoryItens[id]; if (it) jg.ganharPeca(it); }
    for (const pecas of Object.values(window.aristoryConjuntosPorId).slice(0, 3)) for (const id of pecas) jg.ganharPeca(window.aristoryItens[id]);
  });
  await j(() => window.jogo.debugPlace(-5.3, 30.4, -Math.PI / 2));
  await espera(900);
  const rotulo = await j(() => document.querySelector('.prompt.show .label')?.textContent ?? '');
  ok(/Trocar de fantasia/.test(rotulo), `de frente para o degrau, o prompt "Trocar de fantasia" (${rotulo.trim().slice(0, 40)})`);
  await foto('prompt');
  await p.keyboard.press('KeyE');
  await espera(1200);
  const painel = await j(() => ({
    aberto: !!document.querySelector('.armario') && document.querySelector('.armario').offsetParent !== null,
    filtro: document.querySelector('.armario .lista')?.dataset.filtro ?? null,
    modo: document.querySelector('.armario .lista')?.dataset.modo ?? null,
    cartoes: [...document.querySelectorAll('.armario .lista .conjunto')].filter((c) => c.offsetParent !== null).length,
  }));
  ok(painel.aberto && painel.filtro === 'conjuntos' && painel.modo === 'inteira' && painel.cartoes >= 3, `o E abre o guarda-roupa nos Conjuntos, no conjunto inteiro (${JSON.stringify(painel)})`);
  await foto('painel');
  // vestir uma fantasia inteira ali e ver no parque
  await j(() => document.querySelector('.armario .lista .conjunto')?.click());
  await espera(700);
  await p.keyboard.press('Escape');
  await espera(900);
  await foto('vestido-no-parque');
}

// ============================================== as fotos
if (parte('fotos')) {
  console.log('\nfotos');
  for (const [x, z, n] of [[-4.6, 30.0, 'iso'], [-1.5, 26.5, 'iso-entrada']]) {
    await j(([x, z]) => window.jogo.debugPlace(x, z, -Math.PI / 2), [x, z]);
    await espera(1600);
    await foto(n);
  }
  // girando a câmera (Q): o provador visto dos outros lados da isométrica
  await j(() => window.jogo.debugPlace(-4.6, 30.0, -Math.PI / 2));
  for (let i = 1; i <= 3; i++) {
    await p.keyboard.press('KeyQ');
    await espera(1400);
    await foto(`iso-giro${i}`);
  }
  for (let i = 1; i <= 3; i++) await p.keyboard.press('KeyR');
  // a dupla longe, para não ficar na frente das fotos de perto
  await j(() => window.jogo.debugPlace(-1.5, 24, 0));
  await espera(800);
  const tomadas = [['frente', 0, 4.6, 1.6, 1.45], ['tresquartos', 0.7, 4.4, 1.9, 1.45], ['lado', -1.35, 4.6, 1.7, 1.45],
    ['alto', 0.4, 5.2, 4.2, 1.45], ['dentro', 0, 2.2, 1.2, 1.2], ['telhado', 0.3, 2.4, 3.6, 2.7]];
  for (const [n, giro, d, alt, mira] of tomadas) {
    await j(([giro, d, alt, mira]) => {
      const a = Math.PI / 2 + giro;
      const V = window.jogo.player.rig.group.position.constructor;
      window.jogo.setCameraOmbro(new V(-7.5 + Math.sin(a) * d, alt, 30.4 + Math.cos(a) * d), new V(-7.5, mira, 30.4), 45);
    }, [giro, d, alt, mira]);
    await espera(1400);
    await foto(`perto-${n}`);
  }
  await j(() => window.jogo.setCameraOmbro(null));
}

// ============================================== acabado o Natal (por último: o fim fica no save de teste)
if (parte('sem')) {
  console.log('\nfim: depois do Natal');
  await abrir('natal&ate=fim&cena=villa-lobos');
  ok(!(await provador()), 'acabado o Natal, o provador vai embora com a neve');
}

console.log(erros.length ? '\nERROS:\n' + erros.join('\n') : '\nsem erros');
await browser.close();
if (problemas.length || erros.length) {
  console.log('FALHOU:\n- ' + problemas.join('\n- '));
  process.exit(1);
}
console.log('tudo certo');
