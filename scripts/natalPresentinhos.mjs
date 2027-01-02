// OS PRESENTINHOS DO PARQUE (docs/NATAL.md §5.9, pedido do Renan, 2026-12-10): seis caixas escondidas pelo
// Villa-Lobos nevado que, abertas, soltam uma decoração de Natal para o quintal e dão R$ 30. E os dois PRESENTES
// DOURADOS (§5.10, 2026-12-11): as caixas raras, maiores, de onde saem o carrossel de cavalinhos e o trenó.
//
//   SO=sem      sem o ?natal e antes da primeira neve: nenhuma caixa
//   SO=parque   ?natal&ate=ceia: as seis no lugar (nada encostando, longe das conversas), o aviso uma vez só, as fotos
//               da câmera de sempre e de perto, e o peso
//   SO=dourado  os dois dourados: abrir pela tecla E, fase por fase com foto (a caixa de perto tremendo, o pulo, o
//               estouro com a tampa no alto, a peça subindo, a vitrine), a peça INTEIRA no quadro e girando, a tampa
//               pousando atrás dela, R$ 30, o baú, a caixa e o colisor sumindo; o segundo, a memória dos dois, recarregar
//   SO=abrir    abrir a primeira pela tecla E, fase por fase com foto (a câmera de cena, a tampa voando, a decoração
//               subindo e se mexendo), R$ 30 na carteira, a decoração no baú, a caixa e o colisor sumindo, recarregar
//               sem repetir nada; abrir as outras cinco, a memória dos seis
//   SO=fim      acabado o Natal, o que ficou fechado vai para o baú sem os reais (uma vez só, sem repetir as abertas),
//               os dois dourados também
//   SO=quintal  as seis decorações postas no quintal pelo decorador (a estrela pendurada no beiral), a pegada medida,
//               fotos de perto e o peso; e as duas grandes (o carrossel e o trenó) num quintal à parte, girando
//
// node scripts/natalPresentinhos.mjs /tmp/npr   (CEL=1 no celular em pé)
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/npr';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = process.env.CEL === '1';
const SO = process.env.SO ? process.env.SO.split(',') : null;
const roda = (parte) => !SO || SO.includes(parte);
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
const abrir = async (q, espera = 1500) => {
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(espera);
};
const foto = async (nome) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}.png` });
};
const SAVE_NATAL = 'aristory.save.v1.natal-2026';
const zerar = async (chave) => {
  await abrir(chave === SAVE_NATAL ? '?natal&cena=quarto' : '?bebito&cena=quarto', 400);
  await p.evaluate((k) => localStorage.removeItem(k), chave);
};
const caixas = () => p.evaluate(() => {
  const r = [];
  window.jogo.current.world.root.traverse((o) => { if (o.userData?.peca === 'presentinho-do-parque' && o.parent?.visible !== false) r.push({ nome: o.name, x: o.position.x, z: o.position.z }); });
  return r;
});
const pontos = () => p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.id?.startsWith('natal:presentinho:') && i.enabled !== false).map((i) => ({ id: i.id, x: i.x, z: i.z })));
const dourados = () => p.evaluate(() => {
  const r = [];
  window.jogo.current.world.root.traverse((o) => { if (o.userData?.peca === 'presente-dourado' && o.parent?.visible !== false) r.push({ nome: o.name, x: o.position.x, z: o.position.z }); });
  return r;
});
const pontosDourados = () => p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.id?.startsWith('natal:presente-dourado:') && i.enabled !== false).map((i) => ({ id: i.id, x: i.x, z: i.z })));
const IDS_RAROS = ['quintal-presente-carrossel', 'quintal-presente-treno'];
const SEIS = [[-10.6, 13.8], [-16.5, -11.5], [-27.5, -11.0], [28.0, 17.0], [-32.0, 3.5], [20.5, -24.0]];
const cxDistancias = (a) => SEIS.map(([x, z]) => Math.hypot(a.x - x, a.z - z));
const IDS = ['quintal-presente-estrela', 'quintal-presente-globo-roda', 'quintal-presente-quebra-nozes-rei', 'quintal-presente-quebra-nozes-soldado', 'quintal-presente-globo-casinha', 'quintal-presente-piramide'];
const noBau = () => p.evaluate(() => window.jogo.decoracoes().filter((d) => d.id.startsWith('quintal-presente-')).map((d) => d.id));
/** encosta na caixa n (do lado da câmera) e aperta o E; espera a caixa sumir */
const abrirCaixa = async (n, fotos = null) => {
  const pt = await p.evaluate((n) => { const it = window.jogo.current.world.interactables.find((i) => i.id === 'natal:presentinho:' + n); return it ? [it.x, it.z] : null; }, n);
  if (!pt) return false;
  // (os avisos já dados: perto da caixa, a fala de quem repara nela brigaria com o E de abrir — ela tem a parte dela)
  await p.evaluate(() => { window.jogo.setFlag('natal:2026:presentinhos:dica'); window.jogo.setFlag('natal:2026:presentes-dourados:dica'); });
  await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 0.75, z + 0.75, Math.PI * 1.25), pt);
  await p.waitForTimeout(600);
  const rotulo = await p.evaluate(() => document.querySelector('.prompt')?.textContent ?? '');
  if (fotos) ok(/Abrir o presentinho/.test(rotulo), `de pé na caixa ${n}, o prompt é o "Abrir o presentinho" (${rotulo.trim()})`);
  await p.keyboard.press('KeyE');
  if (fotos) {
    for (const [nome, cond] of fotos) {
      await p.waitForFunction(cond, n, { timeout: 60000 }).catch(() => {});
      await foto(nome);
    }
  }
  // as falas: passa cada uma até a caixa sumir e a isométrica voltar
  for (let i = 0; i < 240; i++) {
    const r = await p.evaluate((n) => ({ fala: window.jogo.emDialogo(), caixa: !!window.jogo.current.world.root.getObjectByName('presentinho-' + n), cena: window.jogo.emCameraDeCena() }), n);
    if (!r.caixa && !r.cena && !r.fala) return true;
    if (r.fala) { await p.waitForTimeout(700); await p.keyboard.press('KeyE'); }
    await p.waitForTimeout(500);
  }
  throw new Error(`a caixa ${n} não terminou de abrir`);
};

// ============================================================ sem
if (roda('sem')) {
  console.log('— sem o Natal, e antes da primeira neve');
  await abrir('?semNatal&cena=villa-lobos');
  ok((await caixas()).length === 0 && (await pontos()).length === 0, 'sem o ?natal, nenhum presentinho no parque');
  await zerar(SAVE_NATAL);
  await abrir('?natal&cena=villa-lobos');
  ok((await caixas()).length === 0, 'com o ?natal antes da primeira neve, nenhum presentinho');
}

// ============================================================ parque
if (roda('parque')) {
  console.log('— as seis caixas no parque nevado');
  await zerar(SAVE_NATAL);
  await abrir('?natal&ate=ceia&cena=villa-lobos', 500);
  ok(!(await p.evaluate(() => window.jogo.flag('natal:2026:presentinhos:dica'))), 'o aviso ainda não veio no primeiro instante');
  // o aviso vem com ~18 s de JOGO andando solto: a espera é no relógio dele (o navegador do teste anda a menos de 1/10)
  const esperarAviso = async (flag) => {
    const t0 = await p.evaluate(() => window.jogo.elapsed);
    await p.waitForFunction(([f, t]) => window.jogo.flag(f) || window.jogo.elapsed - t > 45, [flag, t0], { timeout: 900000 }).catch(() => {});
  };
  await esperarAviso('natal:2026:presentinhos:dica');
  // (perto de uma caixa, os dois comentam: as falas fecham antes do resto)
  const fecharFalas = () => p.waitForFunction(() => { const d = document.querySelector('.dialogue.show'); if (!d) return true; d.click(); return false; }, null, { polling: 300, timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(600); await fecharFalas();
  const cx = await caixas();
  ok(cx.length === 6, `seis caixas (${cx.map((c) => c.nome).join(', ')})`);
  ok((await pontos()).length === 6, 'seis pontos de "Abrir o presentinho"');
  ok(await p.evaluate(() => window.jogo.flag('natal:2026:presentinhos:dica')), 'o aviso de que existem veio (uma vez só)');
  const dd = await dourados();
  ok(dd.length === 2 && (await pontosDourados()).length === 2, `e os dois dourados, com o "Abrir o presente dourado" (${dd.map((c) => c.nome).join(', ')})`);
  await esperarAviso('natal:2026:presentes-dourados:dica');
  await p.waitForTimeout(600); await fecharFalas();
  ok(await p.evaluate(() => window.jogo.flag('natal:2026:presentes-dourados:dica')), 'e o aviso dos dourados, logo depois');
  ok(dd.every((a) => [...cxDistancias(a)].every((d) => d > 8)), 'cada dourado longe dos presentinhos de papel');
  const encostadas = () => p.evaluate(() => {
    const w = window.jogo.current.world, r = [];
    const nosso = (i) => i.id?.startsWith('natal:presentinho:') || i.id?.startsWith('natal:presente-dourado:');
    for (const it of w.interactables.filter(nosso)) {
      // o dourado abre maior (a peça de quase dois metros, a dupla atrás, a câmera recuada): pede mais folga
      const dourado = it.id.includes('dourado'), folga = dourado ? 2.4 : 0.5, longe = dourado ? 4 : 2.4;
      for (const c of w.colliders) {
        if (c.kind === 'circle') {
          const d = Math.hypot(it.x - c.x, it.z - c.z);
          if (d > 0.01 && d < folga + c.r) r.push(`${it.id} encosta num círculo em ${c.x.toFixed(1)},${c.z.toFixed(1)}`);
          continue;
        }
        const cos = Math.cos(-c.rot), sin = Math.sin(-c.rot), rx = it.x - c.x, rz = it.z - c.z;
        if (Math.abs(rx * cos - rz * sin) < c.hw + folga && Math.abs(rx * sin + rz * cos) < c.hd + folga) r.push(`${it.id} encosta numa caixa em ${c.x.toFixed(1)},${c.z.toFixed(1)}`);
      }
      for (const o of w.interactables) {
        if (o === it || nosso(o) || o.enabled === false) continue;
        if (o.id?.startsWith('natal:bolinha') || o.label === 'Fazer bolinha de neve') continue;
        const d = Math.hypot(o.x - it.x, o.z - it.z);
        if (d < longe) r.push(`${it.id} perto de "${o.label}" (${d.toFixed(1)} m)`);
      }
    }
    return r;
  });
  const enc = await encostadas();
  ok(enc.length === 0, `na ceia, nenhuma caixa encostada nem em cima de outra conversa${enc.length ? ' — ' + enc.join('; ') : ''}`);
  // a câmera de sempre, de longe, com a dupla do lado de cada uma
  for (const c of cx) {
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 1.4, z + 1.2, Math.PI * 1.25), [c.x, c.z]);
    await p.waitForTimeout(900);
    await foto(`parque-${c.nome}`);
  }
  for (const c of dd) {
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 1.8, z - 1.2, -Math.PI * 0.5), [c.x, c.z]);
    await p.waitForTimeout(900);
    await foto(`parque-${c.nome}`);
  }
  // o peso de um dourado: perto dele, com e sem
  await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 1.8, z - 1.2, -Math.PI * 0.5), [dd[0].x, dd[0].z]);
  await p.waitForTimeout(900);
  const pesoDourado = await p.evaluate(async () => {
    const g = window.jogo, l = g.current.world.root.getObjectByName('presente-dourado-1');
    const medir = async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return { ...g.renderer.info.render }; };
    const com = await medir();
    l.visible = false;
    const sem = await medir();
    l.visible = true;
    return { com: com.calls, sem: sem.calls, tri: com.triangles - sem.triangles };
  });
  console.log(`   peso perto do dourado: ${pesoDourado.sem} → ${pesoDourado.com} desenhos (+${pesoDourado.com - pesoDourado.sem}), +${pesoDourado.tri} triângulos`);
  ok(pesoDourado.com - pesoDourado.sem <= 30, 'um dourado custa poucos desenhos');
  // o peso: a vista com as caixas e sem elas
  const peso = await p.evaluate(async () => {
    const g = window.jogo, ls = [];
    g.current.world.root.traverse((o) => { if (o.userData?.peca === 'presentinho-do-parque') ls.push(o); });
    const medir = async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return { ...g.renderer.info.render }; };
    const com = await medir();
    for (const o of ls) o.visible = false;
    const sem = await medir();
    for (const o of ls) o.visible = true;
    return { com: com.calls, sem: sem.calls, tri: com.triangles - sem.triangles };
  });
  console.log(`   peso perto de uma caixa: ${peso.sem} → ${peso.com} desenhos (+${peso.com - peso.sem}), +${peso.tri} triângulos`);
  ok(peso.com - peso.sem <= 30, 'uma caixa custa poucos desenhos');
  // no dia 25 (a turma no parque) e de noite na foto (o tripé e a turma na árvore): ainda livres, e na neve fofa
  for (const ate of ['dia', 'foto']) {
    await zerar(SAVE_NATAL);
    await abrir(`?natal&ate=${ate}&cena=villa-lobos`);
    const e2 = await encostadas();
    ok((await caixas()).length === 6 && (await dourados()).length === 2 && e2.length === 0, `ate=${ate}: as seis e os dois dourados, nenhum encostado nem perto de conversa${e2.length ? ' — ' + e2.join('; ') : ''}`);
    const neve = await p.evaluate(() => {
      const v = window.jogo.current.world.root.userData.vidaNaNeve;
      return v ? window.jogo.current.world.interactables.filter((i) => i.id?.startsWith('natal:presentinho:') || i.id?.startsWith('natal:presente-dourado:')).map((i) => [i.id.split(':').slice(1).join(':'), v.neveEm(i.x, i.z)]) : null;
    });
    if (neve) ok(neve.every(([, n]) => n === 1), `ate=${ate}: todas na neve fofa, nenhuma no caminho varrido (${neve.map(([n, v]) => `${n}:${v}`).join(' ')})`);
    if (ate === 'foto') {
      // nenhuma caixa no quadro da foto da turma (a tomada da lente olha a árvore pela alameda)
      // a lente fica na alameda (x perto de 0, z de 9 a 30) e olha a praça da árvore (raio ~4,6 em volta de 0, 8,8)
      const perto = await p.evaluate(() => window.jogo.current.world.interactables.filter((i) => (i.id?.startsWith('natal:presentinho:') || i.id?.startsWith('natal:presente-dourado:')) && (Math.hypot(i.x, i.z - 8.8) < 9 || (Math.abs(i.x) < 7 && i.z > 8.8 && i.z < 31))).map((i) => i.id));
      ok(perto.length === 0, `nenhuma caixa perto da árvore e da alameda da foto${perto.length ? ' — ' + perto.join(', ') : ''}`);
    }
  }
}

// ============================================================ dourado
if (roda('dourado')) {
  console.log('— os presentes dourados');
  await zerar(SAVE_NATAL);
  await abrir('?natal&ate=ceia&cena=villa-lobos');
  const antes = await p.evaluate(() => window.jogo.carteira());
  /** a peça rara na cena (a que está saindo da caixa) */
  const naCena = (id) => p.evaluate((id) => {
    let a = null;
    window.jogo.current.world.root.traverse((o) => { if (o.userData?.peca === id) a = o; });
    if (!a) return null;
    // a peça INTEIRA na lente: os oito cantos da caixa dela (sem halo nem poça) dentro do quadro
    const cam = window.jogo.cameraDeCena(), V = a.position.constructor;
    a.updateWorldMatrix(true, true);
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    a.traverse((o) => {
      if (!o.isMesh || o.isSprite || (o.renderOrder >= 2 && o.material?.transparent)) return;
      const pos = o.geometry?.attributes?.position;
      if (!pos || o.isInstancedMesh) return;
      const q = new V();
      for (let i = 0; i < pos.count; i += 5) {
        q.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        mn = mn.map((m, k) => Math.min(m, q.getComponent(k)));
        mx = mx.map((m, k) => Math.max(m, q.getComponent(k)));
      }
    });
    let fora = 0;
    if (cam) {
      for (const x of [mn[0], mx[0]]) for (const y of [mn[1], mx[1]]) for (const z of [mn[2], mx[2]]) {
        const v = new V(x, y, z).project(cam);
        fora = Math.max(fora, Math.abs(v.x), Math.abs(v.y));
      }
    }
    const caixa = window.jogo.current.world.root.getObjectByName('presente-dourado-' + (id.includes('treno') ? 2 : 1));
    const tampa = caixa?.getObjectByName('tampa');
    const tw = tampa ? tampa.getWorldPosition(new V()) : null;
    const o = (nome) => a.getObjectByName(nome);
    const pose = {};
    if (o('carrossel-de-cavalinhos')) pose.gira = o('carrossel-de-cavalinhos').rotation.y;
    if (o('lanterna-do-treno-de-ca')) pose.lanterna = o('lanterna-do-treno-de-ca').rotation.z;
    return {
      escala: a.parent.scale.x, y: a.parent.position.y, giro: a.parent.rotation.y, fora, pose,
      camera: cam ? [cam.position.x, cam.position.z] : null,
      tampa: tw && caixa ? [tw.x - caixa.position.x, tw.y, tw.z - caixa.position.z] : null,
      centro: caixa ? [caixa.position.x, caixa.position.z] : null,
    };
  }, id);
  const abrirDourado = async (n, id, fotos) => {
    const pt = await p.evaluate((n) => { const it = window.jogo.current.world.interactables.find((i) => i.id === 'natal:presente-dourado:' + n); return it ? [it.x, it.z] : null; }, n);
    ok(!!pt, `o dourado ${n} no parque`);
    if (!pt) return null;
    // (os avisos já dados: perto da caixa, a fala de quem repara nela brigaria com o E de abrir — ela tem a parte dela)
    await p.evaluate(() => { window.jogo.setFlag('natal:2026:presentinhos:dica'); window.jogo.setFlag('natal:2026:presentes-dourados:dica'); });
    await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 1.1, z + 1.1, Math.PI * 1.25), pt);
    await p.waitForTimeout(600);
    const rotulo = await p.evaluate(() => document.querySelector('.prompt')?.textContent ?? '');
    ok(/Abrir o presente dourado/.test(rotulo), `de pé no dourado ${n}, o prompt é o "Abrir o presente dourado" (${rotulo.trim()})`);
    await p.keyboard.press('KeyE');
    const nome = 'presente-dourado-' + n;
    for (const [f, cond] of fotos) {
      await p.waitForFunction(cond, [nome, id], { timeout: 90000, polling: 50 }).catch(() => console.log(`   (não chegou: ${f})`));
      await foto(f);
    }
    // na vitrine (a fala na tela): a peça inteira no quadro, no ar, girando, e a tampa atrás dela
    const v1 = await naCena(id);
    await p.waitForTimeout(2500);
    const v2 = await naCena(id);
    let r = null;
    if (v1 && v2) {
      ok(v1.escala > 0.95 && v1.y > 0.2, `a peça saiu inteira e flutua (escala ${v1.escala.toFixed(2)}, ${v1.y.toFixed(2)} m do chão)`);
      ok(v1.fora < 0.98, `a peça INTEIRA na lente (o canto mais longe a ${v1.fora.toFixed(2)} da borda, 1 = na borda)`);
      ok(Math.abs(v2.giro - v1.giro) > 0.01, `a peça dá voltas devagar na vitrine (${v1.giro.toFixed(2)} → ${v2.giro.toFixed(2)})`);
      const mexeu = Object.keys(v1.pose).some((k) => v1.pose[k] !== v2.pose[k]);
      ok(mexeu, `e se mexe por dentro (${JSON.stringify(v1.pose)} → ${JSON.stringify(v2.pose)})`);
      if (v1.tampa && v1.camera && v1.centro) {
        // a tampa pousou do lado de LÁ da peça, longe da câmera
        const dc = [v1.camera[0] - v1.centro[0], v1.camera[1] - v1.centro[1]], l = Math.hypot(dc[0], dc[1]);
        const frente = (v1.tampa[0] * dc[0] + v1.tampa[2] * dc[1]) / l;
        ok(frente < -0.6 && v1.tampa[1] < 0.3, `a tampa pousou atrás da peça (${frente.toFixed(2)} m na direção da câmera, ${v1.tampa[1].toFixed(2)} de alto)`);
      }
      r = v1;
    } else ok(false, 'a peça rara apareceu na vitrine');
    for (let i = 0; i < 240; i++) {
      const e = await p.evaluate((nome) => ({ fala: window.jogo.emDialogo(), caixa: !!window.jogo.current.world.root.getObjectByName(nome), cena: window.jogo.emCameraDeCena() }), nome);
      if (!e.caixa && !e.cena && !e.fala) return r;
      if (e.fala) { await p.waitForTimeout(700); await p.keyboard.press('KeyE'); }
      await p.waitForTimeout(400);
    }
    throw new Error(`o dourado ${n} não terminou de abrir`);
  };
  await abrirDourado(1, 'quintal-presente-carrossel', [
    ['dourado-1-perto', ([n]) => { const c = window.jogo.current.world.root.getObjectByName(n)?.getObjectByName('presente-dourado-caixa'); return window.jogo.emCameraDeCena() && !!c && Math.abs(c.rotation.z) > 0.01; }],
    ['dourado-2-pulo', ([n]) => { const c = window.jogo.current.world.root.getObjectByName(n)?.getObjectByName('presente-dourado-caixa'); return !!c && c.position.y > 0.15; }],
    ['dourado-3-estouro', ([n]) => { const t = window.jogo.current.world.root.getObjectByName(n)?.getObjectByName('tampa'); return !!t && t.position.y > 1.2; }],
    ['dourado-4-subindo', ([, id]) => { let a = null; window.jogo.current.world.root.traverse((o) => { if (o.userData?.peca === id) a = o; }); return !!a && a.parent.scale.x > 0.45; }],
    ['dourado-5-vitrine', () => window.jogo.emDialogo()],
  ]);
  ok(await p.evaluate(() => window.jogo.carteira()) - antes === 30, 'R$ 30 na carteira');
  ok(JSON.stringify(await noBau()) === JSON.stringify(['quintal-presente-carrossel']), 'o carrossel no baú do quintal, sem lugar');
  ok(await p.evaluate(() => window.jogo.flag('natal:2026:presente-dourado:1')), 'a flag do dourado 1');
  ok(!(await dourados()).some((c) => c.nome === 'presente-dourado-1'), 'a caixa dourada 1 sumiu');
  ok(await p.evaluate(() => !window.jogo.current.world.colliders.some((c) => c.kind === 'circle' && Math.hypot(c.x + 19, c.z + 25) < 0.05)), 'e o colisor dela também');
  ok(await p.evaluate(() => !window.jogo.emCameraDeCena()), 'a isométrica de volta');
  ok(!(await p.evaluate(() => window.jogo.flag('natal:2026:presentes-dourados'))), 'a memória só com os dois');
  const ali = await p.evaluate(() => window.jogo.playerPosition().clone());
  await p.keyboard.down('KeyW'); await p.waitForTimeout(2500); await p.keyboard.up('KeyW');
  const ca = await p.evaluate(() => window.jogo.playerPosition().clone());
  ok(Math.hypot(ca.x - ali.x, ca.z - ali.z) > 0.15, 'a dupla anda de novo');
  await abrirDourado(2, 'quintal-presente-treno', [['dourado-treno-vitrine', () => window.jogo.emDialogo()]]);
  ok(await p.evaluate(() => window.jogo.carteira()) - antes === 60, 'R$ 60 pelos dois');
  ok(JSON.stringify((await noBau()).sort()) === JSON.stringify([...IDS_RAROS].sort()), 'o carrossel e o trenó no baú');
  ok(await p.evaluate(() => window.jogo.flag('natal:2026:presentes-dourados')), 'a memória dos dois dourados');
  ok((await caixas()).length === 6, 'e os seis presentinhos de papel continuam lá, fechados');
  await abrir('?natal&cena=villa-lobos');
  ok((await dourados()).length === 0 && (await pontosDourados()).length === 0, 'recarregar: nenhum dourado');
  ok(await p.evaluate(() => window.jogo.carteira()) - antes === 60 && (await noBau()).length === 2, 'e nem os reais nem as peças repetem');
}

// ============================================================ abrir
if (roda('abrir')) {
  console.log('— abrir');
  await zerar(SAVE_NATAL);
  await abrir('?natal&ate=ceia&cena=villa-lobos');
  const antes = await p.evaluate(() => window.jogo.carteira());
  await abrirCaixa(1, [
    ['abrir-1-camera', () => window.jogo.emCameraDeCena()],
    ['abrir-2-tampa', (n) => { const t = window.jogo.current.world.root.getObjectByName('presentinho-' + n)?.getObjectByName('tampa'); return !!t && t.position.y > 0.7; }],
    ['abrir-3-subindo', () => { let a = null; window.jogo.current.world.root.traverse((o) => { if (o.userData?.peca === 'quintal-presente-estrela' || o.userData?.peca?.startsWith?.('quintal-presente')) a = o; }); return !!a && a.parent.scale.x > 0.5; }],
    ['abrir-4-fala', () => window.jogo.emDialogo()],
  ]);
  const depois = await p.evaluate(() => window.jogo.carteira());
  ok(depois - antes === 30, `R$ 30 na carteira (${antes} → ${depois})`);
  ok(JSON.stringify(await noBau()) === JSON.stringify(['quintal-presente-estrela']), 'a estrela de papel no baú do quintal, sem lugar');
  ok(await p.evaluate(() => window.jogo.flag('natal:2026:presentinho:1')), 'a flag da caixa 1');
  ok(!(await caixas()).some((c) => c.nome === 'presentinho-1'), 'a caixa 1 sumiu');
  ok(await p.evaluate(() => !window.jogo.current.world.colliders.some((c) => c.kind === 'circle' && Math.hypot(c.x + 10.6, c.z - 13.8) < 0.05)), 'e o colisor dela também');
  ok(await p.evaluate(() => !window.jogo.emCameraDeCena()), 'a isométrica de volta');
  const ali = await p.evaluate(() => window.jogo.playerPosition().clone());
  await p.keyboard.down('KeyW'); await p.waitForTimeout(2500); await p.keyboard.up('KeyW');
  const ca = await p.evaluate(() => window.jogo.playerPosition().clone());
  ok(Math.hypot(ca.x - ali.x, ca.z - ali.z) > 0.15, 'a dupla anda de novo');
  await abrir('?natal&cena=villa-lobos');
  ok((await caixas()).length === 5 && !(await caixas()).some((c) => c.nome === 'presentinho-1'), 'recarregar: cinco caixas, sem a primeira');
  ok(await p.evaluate(() => window.jogo.carteira()) === depois && (await noBau()).length === 1, 'e nem os reais nem a estrela repetem');
  for (const n of [2, 3, 4, 5, 6]) await abrirCaixa(n, [[`abrir-caixa-${n}`, () => window.jogo.emDialogo()]]);
  ok(await p.evaluate(() => window.jogo.carteira()) - antes === 180, 'R$ 180 pelas seis');
  ok(JSON.stringify((await noBau()).sort()) === JSON.stringify([...IDS].sort()), 'as seis decorações no baú, uma de cada');
  ok(await p.evaluate(() => window.jogo.flag('natal:2026:presentinhos')), 'a memória dos seis');
  ok((await caixas()).length === 0 && (await pontos()).length === 0, 'nenhuma caixa sobrando');
}

// ============================================================ fim
if (roda('fim')) {
  console.log('— o fim do Natal');
  await zerar(SAVE_NATAL);
  await abrir('?natal&ate=ceia&cena=villa-lobos');
  await abrirCaixa(2);
  const carteira = await p.evaluate(() => window.jogo.carteira());
  await p.evaluate(() => window.jogo.setFlag('natal:2026:fim'));
  await abrir('?natal&cena=frente-da-casa');
  const ids = await noBau();
  ok(ids.length === 8 && new Set(ids).size === 8, `acabado o Natal, as seis e os dois dourados no baú, sem repetir a aberta (${ids.join(', ')})`);
  ok(IDS_RAROS.every((id) => ids.includes(id)), 'o carrossel e o trenó entre elas');
  ok(await p.evaluate(() => window.jogo.carteira()) === carteira, 'sem reais pelas fechadas');
  await abrir('?natal&cena=frente-da-casa');
  ok((await noBau()).length === 8, 'e recarregar não guarda de novo');
  await abrir('?natal&cena=villa-lobos');
  ok((await caixas()).length === 0 && (await dourados()).length === 0, 'o parque sem caixa nenhuma depois do Natal');
  // um save que acabou o Natal ANTES de os presentinhos existirem (os enfeites da casa já guardados)
  await zerar(SAVE_NATAL);
  await abrir('?natal&cena=quarto');
  await p.evaluate(() => { window.jogo.setFlag('natal:2026:fim'); window.jogo.setFlag('quintal:enfeites-de-natal'); });
  await abrir('?natal&cena=frente-da-casa');
  ok((await noBau()).length === 8, `um save que acabou o Natal antes deles também recebe as oito (${(await noBau()).length})`);
  // e um que acabou o Natal com os seis já guardados, antes de os dourados existirem: só os dois, uma vez
  await zerar(SAVE_NATAL);
  await abrir('?natal&cena=quarto');
  await p.evaluate(() => { const g = window.jogo; g.setFlag('natal:2026:fim'); g.setFlag('quintal:enfeites-de-natal'); for (let n = 1; n <= 6; n++) g.setFlag('natal:2026:presentinho:' + n); });
  await abrir('?natal&cena=frente-da-casa');
  await abrir('?natal&cena=frente-da-casa');
  ok(JSON.stringify((await noBau()).sort()) === JSON.stringify([...IDS_RAROS].sort()), `um save de antes dos dourados recebe os dois, uma vez (${(await noBau()).join(', ')})`);
}

// ============================================================ quintal
if (roda('quintal')) {
  console.log('— as decorações no quintal');
  await zerar('aristory.save.v1.bebito');
  await abrir('?bebito&cena=frente-da-casa');
  await p.evaluate((ids) => {
    const g = window.jogo, l = g.decoracoes();
    let uid = l.reduce((m, d) => Math.max(m, d.uid), 0);
    g.salvarDecoracoes([...l, ...ids.map((id) => ({ uid: ++uid, id, posta: null }))]);
  }, IDS);
  await abrir('?bebito&cena=frente-da-casa');
  const decorador = 'window.jogo.current.world.root.userData.decorador';
  const mirar = (id, x, z, f) => p.evaluate(async ([id, x, z, f, chave]) => {
    const d = eval(chave);
    if (!d.decorando) d.colocar(id);
    window.jogo.debugPlace(x, z, f);
    await new Promise((r) => setTimeout(r, 450));
    return { motivo: document.querySelector('.posicionador .nao-pode')?.textContent?.trim() ?? null };
  }, [id, x, z, f, decorador]);
  const clicar = (b) => p.evaluate(async (b) => { document.querySelector(`.posicionador [data-botao="${b}"]`)?.click(); await new Promise((r) => setTimeout(r, 250)); }, b);
  const res = [];
  for (const [id, x, z, f] of [
    ['quintal-presente-globo-casinha', -1.6, 0.6, Math.PI], ['quintal-presente-globo-roda', -0.3, 0.6, Math.PI],
    ['quintal-presente-quebra-nozes-soldado', 1.0, 0.6, Math.PI], ['quintal-presente-quebra-nozes-rei', 2.3, 0.6, Math.PI],
    ['quintal-presente-piramide', 3.6, 0.6, Math.PI], ['quintal-presente-estrela', -4.0, 0.6, Math.PI / 2],
  ]) {
    const m = await mirar(id, x, z, f);
    await clicar('colocar');
    const pos = await p.evaluate((id) => window.jogo.decoracoes().find((d) => d.id === id && d.posta)?.posta ?? null, id);
    if (await p.evaluate(`${decorador}.decorando`)) await clicar('cancelar');
    res.push({ id, ficou: !!pos, encaixe: pos?.encaixe ?? 'chao', motivo: m.motivo });
  }
  const nao = res.filter((k) => !k.ficou);
  ok(nao.length === 0, `as seis no quintal (${res.map((k) => `${k.id.replace('quintal-presente-', '')}@${k.encaixe}`).join(' · ')})${nao.length ? ' — ' + JSON.stringify(nao) : ''}`);
  // a pegada medida: o vértice mais longe do centro, sem halo nem poça
  const medidas = await p.evaluate((chave) => eval(chave).pecas().filter((k) => k.ficha.id.startsWith('quintal-presente-')).map((k) => {
    let longe = 0, alto = 0;
    const v = k.peca.position.clone();
    k.peca.updateWorldMatrix(true, true);
    k.peca.traverse((o) => {
      if (!o.isMesh || o.isSprite || (o.renderOrder >= 2 && o.material?.transparent)) return; // a poça de luz e o halo não contam
      const pos = o.geometry?.attributes?.position;
      if (!pos) return;
      const q = v.clone();
      const n = o.isInstancedMesh ? o.count : 1;
      for (let j = 0; j < n; j++) {
        const m = o.matrixWorld.clone();
        if (o.isInstancedMesh) { const mi = m.clone(); o.getMatrixAt(j, mi); m.multiply(mi); }
        for (let i = 0; i < pos.count; i += 3) {
          q.fromBufferAttribute(pos, i).applyMatrix4(m);
          longe = Math.max(longe, Math.hypot(q.x - k.peca.position.x, q.z - k.peca.position.z));
          alto = Math.max(alto, q.y - k.peca.position.y);
        }
      }
    });
    return { id: k.ficha.id, raio: k.ficha.raio, longe, alto };
  }), decorador);
  for (const m of medidas) {
    const bom = m.longe <= m.raio * 1.35 + 0.08;
    ok(bom, `${m.id.replace('quintal-presente-', '')}: raio ${m.raio}, vai até ${m.longe.toFixed(2)} m, ${m.alto.toFixed(2)} m de alto`);
  }
  // de perto, cada uma (uma câmera de cena de três-quartos, pela frente e por trás) e de longe, todas
  await p.evaluate(() => window.jogo.debugPlace(1.0, 2.6, Math.PI));
  for (const id of IDS) {
    for (const lado of [1, -1]) {
      await p.evaluate(([id, chave, lado]) => {
        const k = eval(chave).pecas().find((k) => k.ficha.id === id);
        const c = k.peca.getWorldPosition(k.peca.position.clone());
        const caixa = new k.peca.position.constructor();
        const alto = id.includes('estrela') ? -0.45 : id.includes('quebra') || id.includes('piramide') ? 0.68 : 0.46;
        const d = id.includes('quebra') || id.includes('piramide') ? 2.3 : 1.7;
        const giro = k.peca.rotation.y + (lado > 0 ? 0.55 : Math.PI + 0.55);
        caixa.set(c.x + Math.sin(giro) * d, c.y + alto + d * 0.38, c.z + Math.cos(giro) * d);
        window.jogo.setCameraOmbro(caixa, c.clone().setY(c.y + alto), 45);
      }, [id, decorador, lado]);
      await p.waitForTimeout(1500);
      await foto(`quintal-${id.replace('quintal-presente-', '')}${lado < 0 ? '-costas' : ''}`);
    }
  }
  await p.evaluate(() => window.jogo.setCameraOmbro(null));
  // o que mexe continua mexendo DEPOIS da fundir (as peças postas): o queixo, o carrossel, a roda, a neve, a estrela
  const pose = () => p.evaluate((chave) => {
    const r = {};
    for (const k of eval(chave).pecas()) {
      const id = k.ficha.id.replace('quintal-presente-', '');
      const o = (nome) => k.peca.getObjectByName(nome);
      if (o('queixo')) r[id + ':queixo'] = o('queixo').rotation.x;
      if (o('carrossel')) r[id + ':carrossel'] = o('carrossel').rotation.y;
      if (o('roda-do-globo')) r[id + ':roda'] = o('roda-do-globo').rotation.z;
      if (o('neve-do-globo')) { const nv = o('neve-do-globo'), m = nv.matrix.clone(); nv.getMatrixAt(0, m); r[id + ':floco'] = m.elements[13]; }
      if (o('estrela-de-papel')) r[id + ':estrela'] = o('estrela-de-papel').rotation.y;
    }
    return r;
  }, decorador);
  const p1 = await pose();
  await p.waitForTimeout(2500);
  const p2 = await pose();
  const esperados = ['globo-casinha:floco', 'globo-roda:roda', 'globo-roda:floco', 'quebra-nozes-soldado:queixo', 'quebra-nozes-rei:queixo', 'piramide:carrossel', 'estrela:estrela'];
  const parados = esperados.filter((k) => !(k in p1) || p1[k] === p2[k]);
  // o queixo abre em pulsos: se não mexeu nesta janela, mais uma
  // (o queixo mexe 1 s a cada 4,2 s do relógio do jogo, e no navegador sem placa o relógio anda devagar: olha por mais tempo)
  for (let i = 0; i < 50 && parados.some((k) => k.endsWith('queixo')); i++) {
    await p.waitForTimeout(500);
    const p3 = await pose();
    for (const k of [...parados]) if (k.endsWith('queixo') && p3[k] !== p2[k]) parados.splice(parados.indexOf(k), 1);
  }
  ok(parados.length === 0, `postas e fundidas, todas se mexem (${esperados.length - parados.length} de ${esperados.length})${parados.length ? ' — paradas: ' + parados.join(', ') : ''}`);
  await p.evaluate(() => { window.jogo.focusCamera(null); window.jogo.setZoom(7); });
  await p.waitForTimeout(1200);
  await foto('quintal-todas');
  const peso = await p.evaluate(async (chave) => {
    const medir = async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return { ...window.jogo.renderer.info.render }; };
    const pecas = eval(chave).pecas().filter((k) => k.ficha.id.startsWith('quintal-presente-')).map((k) => k.peca);
    const com = await medir();
    for (const o of pecas) o.visible = false;
    const sem = await medir();
    for (const o of pecas) o.visible = true;
    return { com, sem };
  }, decorador);
  console.log(`   peso no quintal (vista de longe): sem as seis ${peso.sem.calls} desenhos e ${peso.sem.triangles} triângulos; com elas ${peso.com.calls} (+${peso.com.calls - peso.sem.calls}) e ${peso.com.triangles} (+${peso.com.triangles - peso.sem.triangles})`);
}

// ============================================================ quintal: as duas grandes
if (roda('quintal')) {
  console.log('— o carrossel e o trenó no quintal');
  await zerar('aristory.save.v1.bebito');
  await abrir('?bebito&cena=frente-da-casa');
  await p.evaluate((ids) => {
    const g = window.jogo, l = g.decoracoes();
    let uid = l.reduce((m, d) => Math.max(m, d.uid), 0);
    g.salvarDecoracoes([...l, ...ids.map((id) => ({ uid: ++uid, id, posta: null }))]);
  }, IDS_RAROS);
  await abrir('?bebito&cena=frente-da-casa');
  // o baú das ferramentas da garagem mostra as duas, com o retrato (é por ele que a dupla chega nelas)
  await p.evaluate(() => window.jogo.debugPlace(-3.95, -4.0, Math.PI));
  await p.evaluate(() => { void window.jogo.current.world.interactables.find((i) => i.id === 'frente:ferramentas').trigger(window.jogo); });
  await p.waitForSelector('.painel-do-quintal.show', { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(1200);
  const noPainel = await p.evaluate((ids) => ids.map((id) => !!document.querySelector(`.painel-do-quintal [data-acao="colocar"][data-id="${id}"]`)), IDS_RAROS);
  ok(noPainel.every(Boolean), `o baú das ferramentas oferece o carrossel e o trenó (${noPainel.join(', ')})`);
  await foto('quintal-bau-das-grandes');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  const decorador = 'window.jogo.current.world.root.userData.decorador';
  const res = [];
  for (const [id, lugares] of [['quintal-presente-carrossel', [[0.2, 1.4], [-2.6, 1.4], [3.2, 1.4]]], ['quintal-presente-treno', [[3.2, 1.4], [-2.6, 1.4], [1.5, -1.5], [0.4, 1.4]]]]) {
    let ficou = null;
    for (const [x, z] of lugares) {
      ficou = await p.evaluate(async ([id, x, z, chave]) => {
        const d = eval(chave);
        if (!d.decorando) d.colocar(id);
        window.jogo.debugPlace(x, z, Math.PI);
        await new Promise((r) => setTimeout(r, 450));
        document.querySelector('.posicionador [data-botao="colocar"]')?.click();
        await new Promise((r) => setTimeout(r, 250));
        return window.jogo.decoracoes().find((k) => k.id === id && k.posta)?.posta ?? null;
      }, [id, x, z, decorador]);
      if (ficou) break;
    }
    if (await p.evaluate(`${decorador}.decorando`)) await p.evaluate(() => document.querySelector('.posicionador [data-botao="cancelar"]')?.click());
    res.push({ id, ficou });
  }
  ok(res.every((k) => k.ficou), `as duas grandes no quintal (${res.map((k) => `${k.id.replace('quintal-presente-', '')}@${k.ficou ? `${k.ficou.x.toFixed(1)},${k.ficou.z.toFixed(1)}` : 'não coube'}`).join(' · ')})`);
  const medidas = await p.evaluate((chave) => eval(chave).pecas().map((k) => {
    let longe = 0, alto = 0;
    k.peca.updateWorldMatrix(true, true);
    k.peca.traverse((o) => {
      if (!o.isMesh || o.isSprite || (o.renderOrder >= 2 && o.material?.transparent)) return;
      const pos = o.geometry?.attributes?.position;
      if (!pos || o.isInstancedMesh) return;
      const q = k.peca.position.clone();
      for (let i = 0; i < pos.count; i += 3) {
        q.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        longe = Math.max(longe, Math.hypot(q.x - k.peca.position.x, q.z - k.peca.position.z));
        alto = Math.max(alto, q.y - k.peca.position.y);
      }
    });
    return { id: k.ficha.id, raio: k.ficha.raio, longe, alto };
  }).filter((m) => m.id.startsWith('quintal-presente-')), decorador);
  for (const m of medidas) ok(m.longe <= m.raio * 1.35 + 0.08, `${m.id.replace('quintal-presente-', '')}: raio ${m.raio}, vai até ${m.longe.toFixed(2)} m, ${m.alto.toFixed(2)} m de alto`);
  // o que mexe, postas e fundidas: o carrossel gira e os cavalinhos sobem e descem; as lanternas, os guizos e as faíscas do trenó
  const pose = () => p.evaluate((chave) => {
    const r = {};
    for (const k of eval(chave).pecas()) {
      const o = (nome) => k.peca.getObjectByName(nome);
      const lote = (nome, i, e) => { const l = o(nome); if (!l) return; const m = l.matrix.clone(); l.getMatrixAt(i, m); r[nome] = +m.elements[e].toFixed(4); };
      if (o('carrossel-de-cavalinhos')) r.gira = +o('carrossel-de-cavalinhos').rotation.y.toFixed(4);
      lote('cavalinhos-corpo', 0, 13);
      if (o('lanterna-do-treno-de-ca')) r.lanterna = +o('lanterna-do-treno-de-ca').rotation.z.toFixed(4);
      lote('guizos-do-treno', 0, 12);
      lote('faiscas-do-treno', 3, 13);
    }
    return r;
  }, decorador);
  const q1 = await pose();
  await p.waitForTimeout(2000);
  const q2 = await pose();
  const chaves = ['gira', 'cavalinhos-corpo', 'lanterna', 'guizos-do-treno', 'faiscas-do-treno'];
  const paradas = chaves.filter((k) => !(k in q1) || q1[k] === q2[k]);
  ok(paradas.length === 0, `postas e fundidas, as duas se mexem${paradas.length ? ' — paradas: ' + paradas.join(', ') : ''}`);
  for (const id of IDS_RAROS) {
    for (const lado of [1, -1]) {
      await p.evaluate(([id, chave, lado]) => {
        const k = eval(chave).pecas().find((k) => k.ficha.id === id);
        if (!k) return;
        const c = k.peca.getWorldPosition(k.peca.position.clone()), cam = c.clone();
        const giro = k.peca.rotation.y + (lado > 0 ? 0.6 : Math.PI + 0.6), d = 3.0, alto = id.includes('carrossel') ? 0.9 : 0.6;
        cam.set(c.x + Math.sin(giro) * d, c.y + alto + 1.0, c.z + Math.cos(giro) * d);
        window.jogo.setCameraOmbro(cam, c.clone().setY(c.y + alto), 45);
      }, [id, decorador, lado]);
      await p.waitForTimeout(1500);
      await foto(`quintal-${id.replace('quintal-presente-', '')}${lado < 0 ? '-costas' : ''}`);
    }
  }
  await p.evaluate(() => window.jogo.setCameraOmbro(null));
  await p.evaluate(() => { window.jogo.focusCamera(null); window.jogo.setZoom(7); });
  await p.waitForTimeout(1200);
  await foto('quintal-as-duas-grandes');
  const peso = await p.evaluate(async (chave) => {
    const medir = async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return { ...window.jogo.renderer.info.render }; };
    const pecas = eval(chave).pecas().filter((k) => k.ficha.id.startsWith('quintal-presente-'));
    const r = {};
    const todas = await medir();
    for (const k of pecas) {
      for (const o of pecas) o.peca.visible = o === k;
      const so = await medir();
      for (const o of pecas) o.peca.visible = false;
      const nada = await medir();
      r[k.ficha.id.replace('quintal-presente-', '')] = `+${so.calls - nada.calls} desenhos, +${so.triangles - nada.triangles} triângulos`;
    }
    for (const o of pecas) o.peca.visible = true;
    r.todas = todas.calls;
    return r;
  }, decorador);
  console.log(`   peso no quintal: ${JSON.stringify(peso)}`);
}

ok(erros.length === 0, `sem erro de página${erros.length ? ' — ' + erros.slice(0, 3).join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
