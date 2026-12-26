/**
 * O DIA DE NATAL NO VILLA-LOBOS (`eventos/natal/noParque.ts`, `docs/NATAL.md` §5),
 * no save de teste do Natal (`?natal&ate=dia`):
 *
 * - SEM O DIA: antes da meia-noite (`ate=noite`) o parque é o de sempre (nenhuma
 *   árvore grande, ninguém da turma a mais);
 * - a ÁRVORE: no meio da praça do cruzamento, com o colisor, as luzes piscando
 *   (a cor muda de um quadro para o outro); e a SOMBRA dela na câmera de sempre:
 *   nenhum ponto de conversa e nenhum personagem do parque fica atrás dela
 *   (medido: o raio de cada um até a câmera não passa por dentro dos andares);
 * - a TURMA: cada um no parque, de gorro e cachecol (o Noel de Papai Noel), a
 *   corrida andando em volta da árvore, as conversas de cada um;
 * - a memória "Natal no Villa-Lobos" pela árvore;
 * - o CLUBE e a ESCOLA vazios no dia;
 * - as fotos de longe e de perto, e o peso.
 *
 * Uso: node scripts/natalDia.mjs /tmp/nd   (CEL=1 no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/nd';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const p = await browser.newPage(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1150, height: 820 } });
p.setDefaultTimeout(180000);
p.on('pageerror', (e) => erros.push(e.message));
const abrir = async (q) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(1500);
};
const foto = async (nome) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}.png` });
};
const TURMA = ['noel', 'flynn', 'rocco', 'luna', 'sol', 'estrella', 'gatito', 'valentina', 'pietro', 'tia-liz', 'girafa', 'josefina', 'capy', 'garcom-canino'];
const quem = () => p.evaluate((turma) => {
  const r = {};
  const visitar = (o) => {
    if (o.userData?.fundo) return;
    const b = o.userData?.bicho;
    if (b && b.group === o && turma.includes(o.userData.peca) && o.visible) r[o.userData.peca] = { x: o.position.x, z: o.position.z, look: o.userData.figurino?.look ?? 'de-sempre' };
    o.children.forEach(visitar);
  };
  visitar(window.jogo.current.world.root);
  return r;
}, TURMA);

// ------------------------------------------------------------ sem o dia
await abrir('?natal&cena=quarto');
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
await abrir('?natal&ate=noite&cena=villa-lobos');
// desde a primeira neve (pedido do Renan: "andando dando os presentes antes da ceia, não tem a grande árvore de Natal
// no meio"), o parque já está enfeitado: a árvore, os postes, as bengalas e os enfeites da beira; a turma, só no dia 25
ok(await p.evaluate(() => { const r = window.jogo.current.world.root; return !!r.getObjectByName('arvore-de-natal-do-parque') && !!r.getObjectByName('bengalas-do-caminho'); }),
  'antes do dia 25, já nevado: a árvore grande e as bengalas');
ok(Object.keys(await quem()).length <= 3, 'e a turma não está no parque');
ok(await p.evaluate(() => { const r = window.jogo.current.world.root; const n = r.userData.neveDoParque; return !!n && n.trocados > 0 && n.nevados > 0 && !!r.getObjectByName('enfeites-da-beira'); }),
  'o chão de neve, a neve em cima, os flocos e os enfeites da beira');
ok(await p.evaluate(() => !window.jogo.current.world.interactables.some((i) => i.id?.startsWith('natal:dia:arvore'))), 'o "Olhar a árvore" é só do dia 25');
const sombraAntes = await sombraDaArvore();
ok(sombraAntes.escondidos.length === 0, `antes do dia, a árvore não tapa nenhum dos ${sombraAntes.n} pontos na câmera de sempre${sombraAntes.escondidos.length ? ': ' + sombraAntes.escondidos.join('; ') : ''}`);
await foto('00-nevado-antes-do-dia');
// antes da PRIMEIRA NEVE (um save do Natal do zero), o parque de sempre
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));
await abrir('?natal&cena=villa-lobos');
ok(await p.evaluate(() => { const r = window.jogo.current.world.root; return !r.userData.neveDoParque && !r.getObjectByName('flocos-de-neve') && !r.getObjectByName('enfeites-da-beira') && !r.getObjectByName('arvore-de-natal-do-parque'); }),
  'antes da primeira neve, nada de neve: nem chão, nem flocos, nem árvore, nem enfeites da beira');
// NO MEIO DOS PRESENTES (o convite da Gina feito, ninguém presenteado ainda): a árvore já no cruzamento, e ela não
// tapa ninguém que espera presente (a Estella, o Mano, o Cookie, o Jean-Luc…)
await p.evaluate(() => {
  for (const f of ['natal:2026:casa-montada', 'natal:2026:luzes-acesas', 'natal:2026:vestiram-os-presentes', 'natal:2026:convite-da-gina']) window.jogo.setFlag(f);
});
await abrir('?natal&cena=villa-lobos');
ok(await p.evaluate(() => !!window.jogo.current.world.root.getObjectByName('arvore-de-natal-do-parque')), 'no meio dos presentes, a árvore grande já no cruzamento');
{
  const s = await sombraDaArvore();
  ok(s.escondidos.length === 0, `e ela não tapa nenhum dos ${s.n} pontos (quem espera presente) na câmera de sempre${s.escondidos.length ? ': ' + s.escondidos.join('; ') : ''}`);
  await p.evaluate(() => window.jogo.debugPlace(0, 18));
  await p.waitForTimeout(1400);
  await foto('00b-no-meio-dos-presentes');
}
await p.evaluate(() => localStorage.removeItem('aristory.save.v1.natal-2026'));

// ------------------------------------------------------------ o dia
await abrir('?natal&ate=dia&cena=villa-lobos');
const arv = await p.evaluate(() => {
  const a = window.jogo.current.world.root.getObjectByName('arvore-de-natal-do-parque');
  return a ? { x: a.position.x, z: a.position.z } : null;
});
ok(!!arv, `a árvore grande no cruzamento (${arv?.x}, ${arv?.z})`);
const t = await quem();
const faltam = TURMA.filter((e) => !t[e]);
ok(faltam.length === 0, `a turma toda no parque${faltam.length ? ' (faltam ' + faltam.join(', ') + ')' : ''}`);
const semRoupa = Object.entries(t).filter(([e, v]) => v.look !== (e === 'noel' ? 'papai-noel' : e === 'valentina' ? 'valentina:natal' : 'natal'));
ok(semRoupa.length === 0, `todos de gorro e cachecol, o Noel de Papai Noel${semRoupa.length ? ': ' + semRoupa.map(([e, v]) => e + '=' + v.look).join(', ') : ''}`);

// a neve (o pedido do Renan: "deixe a neve com uma textura bem feita e deixe nevando")
const neve = await p.evaluate(async () => {
  const r = window.jogo.current.world.root;
  const n = r.userData.neveDoParque;
  if (!n) return null;
  const t0 = n.flocos.tempo;
  await new Promise((ok) => setTimeout(ok, 2500));
  const chao = {};
  r.traverse((o) => { if (o.userData.neve) chao[o.userData.neve] = (chao[o.userData.neve] ?? 0) + 1; });
  // a turma e a mesa da Tia Liz sem neve em cima
  const nevado = (o) => { let s = false; o.traverse((m) => { if (m.isMesh && !Array.isArray(m.material) && m.material.customProgramCacheKey?.() === 'neve-em-cima') s = true; }); return s; };
  const VIVOS = ['pato-do-lago', 'patinho', 'garca', 'tigre-dagua', 'ninfeias', 'mesinha-de-xadrez', 'barraca-iglu', 'mesa-de-sorveteria'];
  const turmaNevada = r.children.filter((o) => (o.userData.bicho || VIVOS.includes(o.userData.peca) || o.userData.pingpong) && nevado(o)).map((o) => o.userData.peca ?? o.name);
  const bancos = r.children.filter((o) => o.userData.peca === 'banco-de-praca');
  const arvores = r.children.filter((o) => o.userData.peca === 'arvore');
  const e = r.userData.enfeitesDaBeira;
  return {
    chao, nevados: n.nevados, materiais: n.materiaisNevados, andou: n.flocos.tempo - t0,
    turmaNevada, bancos: bancos.filter(nevado).length + '/' + bancos.length, arvores: arvores.filter(nevado).length + '/' + arvores.length,
    flocos: r.getObjectByName('flocos-de-neve')?.visible, enfeites: e?.quantos, ceu: '#' + window.jogo.scene.background?.getHexString?.(),
  };
});
ok(!!neve, 'o parque nevado no dia');
ok(neve.chao.fofa >= 10 && neve.chao.polvilho >= 3, `o chão trocado pela neve (fofa ${neve.chao.fofa}, varrido ${neve.chao.polvilho})`);
ok(neve.flocos && neve.andou > 0, `nevando: os flocos caem (${neve.andou.toFixed(2)} s de neve em 2,5 s; o navegador do teste anda a poucos quadros)`);
ok(neve.nevados > 300, `a neve em cima das coisas (${neve.nevados} malhas, ${neve.materiais} materiais)`);
ok(neve.bancos.split('/')[0] === neve.bancos.split('/')[1] && neve.arvores.split('/')[0] === neve.arvores.split('/')[1], `bancos ${neve.bancos} e árvores ${neve.arvores} nevados`);
ok(neve.turmaNevada.length === 0, `ninguém da turma, nem bicho do lago, nem mesa de jogo com neve em cima${neve.turmaNevada.length ? ': ' + neve.turmaNevada.join(', ') : ''}`);
const nEnf = neve.enfeites ? Object.values(neve.enfeites).reduce((a, b) => a + b, 0) : 0;
ok(nEnf >= 25 && Object.values(neve.enfeites).every((n) => n > 0), `os enfeites na beira dos caminhos (${JSON.stringify(neve.enfeites)})`);
// nenhum enfeite em cima do caminho, de ninguém, nem de ponto de conversa
const naBeira = await p.evaluate(() => {
  const w = window.jogo.current.world;
  const lugares = w.root.userData.enfeitesDaBeira.lugares;
  const pertoDeConversa = lugares.filter((l) => w.interactables.some((it) => Math.hypot(it.x - l.x, it.z - l.z) < 1.3)).length;
  return { pertoDeConversa };
});
ok(naBeira.pertoDeConversa === 0, 'nenhum enfeite colado num ponto de conversa');
ok(neve.ceu === '#d9e4ee', `o céu de inverno (${neve.ceu})`);

// as luzes piscando
const cor = () => p.evaluate(() => { const l = window.jogo.current.world.root.getObjectByName('luzes-da-arvore'); return Array.from(l.instanceColor.array.slice(0, 30)).map((n) => n.toFixed(2)).join(','); });
const c1 = await cor();
await p.waitForTimeout(1500);
ok((await cor()) !== c1, 'as luzinhas da árvore piscam');

// a corrida andando
const antes = (await quem()).flynn;
// em quadros, e não em segundos: o relógio do jogo anda no máximo 1/20 s por quadro, e o navegador do teste é lento
const q0 = await p.evaluate(() => window.jogo.renderer.info.render.frame);
await p.waitForFunction((q) => window.jogo.renderer.info.render.frame >= q + 30, q0, { timeout: 120000 });
const depois = (await quem()).flynn;
ok(Math.hypot(depois.x - antes.x, depois.z - antes.z) > 0.3, 'o Flynn corre em volta da árvore');
const dist = Math.hypot(depois.x - arv.x, depois.z - arv.z);
ok(dist > 2.6 && dist < 4.3, `na pista em volta do canteiro (a ${dist.toFixed(2)} m do centro)`);

// a sombra da árvore na câmera de sempre: o raio de cada ponto até a câmera não entra nos andares
const sombra = await sombraDaArvore();
async function sombraDaArvore() { return p.evaluate(() => {
  const g = window.jogo, cam = g.iso.camera;
  const V = cam.position.constructor;
  const d = cam.getWorldDirection(new V()).multiplyScalar(-1);
  const a = g.current.world.root.getObjectByName('arvore-de-natal-do-parque');
  const E = 1.15;  // ESCALA_DA_ARVORE
  const ANDARES = [[0.95, 1.78, 1.35], [1.62, 1.5, 1.25], [2.28, 1.24, 1.15], [2.9, 0.98, 1.05], [3.48, 0.74, 0.95], [4.02, 0.5, 0.92]].map(([y, r, h]) => [y * E, r * E, h * E]);
  const dentro = (x, y, z) => {
    const r0 = Math.hypot(x - a.position.x, z - a.position.z);
    if (y < 0.45 * E && r0 < 1.95 * E) return true;
    return ANDARES.some(([y0, r, h]) => y >= y0 && y <= y0 + h && r0 < r * (1 - (y - y0) / h));
  };
  const pontos = [];
  for (const it of g.current.world.interactables) if (it.enabled !== false && !it.id?.startsWith('natal:dia:arvore')) pontos.push([it.label, it.x, 0.9, it.z]);
  g.current.world.root.traverse((o) => { if (o.userData?.bicho?.group === o && o.visible) pontos.push([o.userData.peca, o.position.x, 0.8, o.position.z]); });
  const escondidos = [];
  for (const [nome, x, y, z] of pontos) {
    for (let t = 0.05; t < 14; t += 0.05) {
      if (dentro(x + d.x * t, y + d.y * t, z + d.z * t)) { escondidos.push(`${nome} (${x.toFixed(1)}, ${z.toFixed(1)})`); break; }
    }
  }
  return { escondidos, n: pontos.length, dir: [d.x, d.y, d.z].map((n) => n.toFixed(2)).join(',') };
}); }
// (a corrida passa atrás da árvore de propósito: ela dá a volta nela)
const escondidos = sombra.escondidos.filter((e) => !/^(flynn|rocco|Torcer)/.test(e));
ok(escondidos.length === 0, `a árvore não tapa nenhum dos ${sombra.n} pontos na câmera de sempre${escondidos.length ? ': ' + escondidos.join('; ') : ''}`);

// fotos: de longe (a câmera de sempre, de alguns lugares) e de perto
for (const [nome, x, z] of [['01-chegando-pelo-sul', 0, 18], ['02-no-cruzamento', 4.5, 13.5], ['03-do-lado-da-loja', -6, 9], ['04-praca-da-roda', -2, -9], ['05-piquenique', -5, 18], ['06-o-noel', 1.5, 1.0]]) {
  await p.evaluate(([x, z]) => window.jogo.debugPlace(x, z), [x, z]);
  await p.waitForTimeout(1400);
  await foto(nome);
}
const perto = async (nome, alvo, d) => {
  await p.evaluate(([a, d]) => { const V = window.jogo.current.world.root.position.constructor; window.jogo.setCameraOmbro(new V(a[0] + d[0], a[1] + d[1], a[2] + d[2]), new V(...a), 45); }, [alvo, d]);
  await p.waitForTimeout(1000);
  await foto(nome);
};
await perto('10-arvore-inteira', [arv.x, 2.8, arv.z], [6.5, 2.5, 6.5]);
await perto('11-arvore-de-perto', [arv.x, 1.3, arv.z], [2.6, 0.6, 2.6]);
await perto('12-estrela', [arv.x, 5.2, arv.z], [1.8, 0.4, 1.8]);
const tt = await quem();
await perto('13-irmas', [tt.sol.x, 0.6, tt.sol.z], [2.2, 1.2, 3.2]);
await perto('14-fotos', [tt.valentina.x + 0.7, 0.8, tt.valentina.z + 0.5], [2.2, 1.0, 2.6]);
await perto('15-tia-liz', [tt['tia-liz'].x, 1.0, tt['tia-liz'].z], [1.8, 0.8, 2.4]);
await perto('16-corrida', [arv.x, 0.8, arv.z], [4.8, 2.2, 4.8]);
await perto('17-noel', [tt.noel.x, 0.8, tt.noel.z], [1.4, 0.7, 2.2]);
// nenhum poste entre a câmera de sempre e quem está no parque (o Renan achou o Noel atrás de um, 2026-12-16):
// o poste tapa quem fica atrás dele na diagonal da câmera, pelo desvio (x − z)/√2 e a 6 m no máximo
const postesNaFrente = await p.evaluate((tt) => {
  const postes = window.jogo.current.world.root.children.filter((o) => o.userData?.peca === 'poste').map((o) => o.position);
  const r = [];
  for (const [quem, q] of Object.entries(tt)) {
    for (const po of postes) {
      const lado = Math.abs((po.x - po.z) - (q.x - q.z)) / Math.SQRT2;
      const frente = ((po.x + po.z) - (q.x + q.z)) / Math.SQRT2;
      if (lado < 0.6 && frente > 0 && frente < 6) r.push(`${quem} atrás do poste (${po.x}, ${po.z})`);
    }
  }
  return r;
}, tt);
ok(postesNaFrente.length === 0, `nenhum poste tapando a turma na câmera de sempre${postesNaFrente.length ? ': ' + postesNaFrente.join('; ') : ''}`);
await p.evaluate(() => window.jogo.setCameraOmbro(null));
const peso = await p.evaluate(() => { window.jogo.debugPlace(4.5, 13.5); return null; });
await p.waitForTimeout(1500);
const calls = await p.evaluate(() => window.jogo.renderer.info.render.calls);
console.log(`   desenhos por quadro, no cruzamento: ${calls}`);

// as conversas
const rotulos = await p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.id?.startsWith('natal:dia:')).map((i) => i.label));
ok(rotulos.length >= 11, `as conversas do dia (${rotulos.join(' · ')})`);
async function usar(id) {
  await p.evaluate((id) => { const it = window.jogo.current.world.interactables.find((i) => i.id === id); window.jogo.debugPlace(it.x, it.z); }, id);
  await p.waitForFunction((id) => window.jogo.hot?.id === id && !window.jogo.transitioning, id);
  await p.keyboard.press('KeyE');
}
async function terminar(fotoNome) {
  let n = 0;
  await p.waitForFunction(() => document.querySelector('.dialogue.show'));
  for (;;) {
    const fim = await p.waitForFunction(() => {
      const d = document.querySelector('.dialogue.show');
      // a pergunta do fim (a das irmãs: ver a apresentação agora?): "Daqui a pouco" (o show é o natalCoelhas.mjs)
      if (document.querySelector('.escolhas.show button')) return 'escolha';
      if (d && d.textContent !== window.__ultima) return 'fala';
      if (!d && !window.jogo.player.locked) return 'fim';
      return false;
    }, null, { polling: 250 }).then((h) => h.jsonValue());
    if (fim === 'fim') return;
    if (fim === 'escolha') {
      await p.waitForTimeout(500);
      await p.evaluate(() => { const bs = [...document.querySelectorAll('.escolhas.show button')]; bs[bs.length - 1]?.click(); });
      await p.waitForTimeout(400);
      continue;
    }
    await p.waitForTimeout(700);
    if (fotoNome && n === 0) await foto(fotoNome);
    n++;
    await p.evaluate(() => { const d = document.querySelector('.dialogue.show'); window.__ultima = d?.textContent; d?.click(); });
  }
}
await usar('natal:dia:arvore');
// a árvore de perto: a câmera passeia em volta dela antes da primeira fala (o passeio é medido no natalArvore.mjs);
// o navegador do teste anda a poucos quadros, então o relógio do passeio vai mais depressa
await p.evaluate(() => { window.jogo.current.world.root.userData.arvoreDePerto.ritmo.vezes = 6; });
await p.waitForFunction(() => document.querySelector('.dialogue.show'), null, { timeout: 600000 });
await terminar('20-olhar-a-arvore');
ok(await p.evaluate(() => window.jogo.temMemoria('natal-2026-arvore-do-parque')), 'a memória "Natal no Villa-Lobos"');
for (const id of ['tia-liz', 'irmas', 'noel']) {
  await usar(`natal:dia:${id}`);
  await terminar(`21-conversa-${id}`);
  ok(true, `a conversa ${id} vai até o fim`);
}

// o clube e a escola vazios
await abrir('?natal&cena=clube');
const noClube = await p.evaluate(() => { const r = []; window.jogo.current.world.root.traverse((o) => { if (o.userData?.bicho?.group === o && o.visible) r.push(o.userData.peca); }); return r; });
ok(!['girafa', 'capy', 'noel', 'josefina'].some((e) => noClube.includes(e)), `o clube vazio no dia (${noClube.join(', ') || 'ninguém'})`);
await abrir('?natal&cena=escola');
const naEscola = await p.evaluate(() => { const r = []; window.jogo.current.world.root.traverse((o) => { if (o.userData?.bicho?.group === o && o.visible) r.push(o.userData.peca); }); return r; });
ok(!['gatito', 'valentina', 'tia-liz', 'flynn'].some((e) => naEscola.includes(e)), `a escola vazia no dia (${naEscola.join(', ') || 'ninguém'})`);

ok(erros.length === 0, `nenhum erro de página${erros.length ? ': ' + erros.join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
