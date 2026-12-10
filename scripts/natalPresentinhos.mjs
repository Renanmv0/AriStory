// OS PRESENTINHOS DO PARQUE (docs/NATAL.md §5.9, pedido do Renan, 2026-12-10): seis caixas escondidas pelo
// Villa-Lobos nevado que, abertas, soltam uma decoração de Natal para o quintal e dão R$ 30.
//
//   SO=sem      sem o ?natal e antes da primeira neve: nenhuma caixa
//   SO=parque   ?natal&ate=ceia: as seis no lugar (nada encostando, longe das conversas), o aviso uma vez só, as fotos
//               da câmera de sempre e de perto, e o peso
//   SO=abrir    abrir a primeira pela tecla E, fase por fase com foto (a câmera de cena, a tampa voando, a decoração
//               subindo e se mexendo), R$ 30 na carteira, a decoração no baú, a caixa e o colisor sumindo, recarregar
//               sem repetir nada; abrir as outras cinco, a memória dos seis
//   SO=fim      acabado o Natal, o que ficou fechado vai para o baú sem os reais (uma vez só, sem repetir as abertas)
//   SO=quintal  as seis decorações postas no quintal pelo decorador (a estrela pendurada no beiral), a pegada medida,
//               fotos de perto e o peso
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
const IDS = ['quintal-presente-estrela', 'quintal-presente-globo-roda', 'quintal-presente-quebra-nozes-rei', 'quintal-presente-quebra-nozes-soldado', 'quintal-presente-globo-casinha', 'quintal-presente-piramide'];
const noBau = () => p.evaluate(() => window.jogo.decoracoes().filter((d) => d.id.startsWith('quintal-presente-')).map((d) => d.id));
/** encosta na caixa n (do lado da câmera) e aperta o E; espera a caixa sumir */
const abrirCaixa = async (n, fotos = null) => {
  const pt = await p.evaluate((n) => { const it = window.jogo.current.world.interactables.find((i) => i.id === 'natal:presentinho:' + n); return it ? [it.x, it.z] : null; }, n);
  if (!pt) return false;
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
  await abrir('?cena=villa-lobos');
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
  await p.waitForFunction(() => window.jogo.flag('natal:2026:presentinhos:dica'), null, { timeout: 120000 }).catch(() => {});
  const cx = await caixas();
  ok(cx.length === 6, `seis caixas (${cx.map((c) => c.nome).join(', ')})`);
  ok((await pontos()).length === 6, 'seis pontos de "Abrir o presentinho"');
  ok(await p.evaluate(() => window.jogo.flag('natal:2026:presentinhos:dica')), 'o aviso de que existem veio (uma vez só)');
  const encostadas = () => p.evaluate(() => {
    const w = window.jogo.current.world, r = [];
    for (const it of w.interactables.filter((i) => i.id?.startsWith('natal:presentinho:'))) {
      for (const c of w.colliders) {
        if (c.kind === 'circle') {
          const d = Math.hypot(it.x - c.x, it.z - c.z);
          if (d > 0.01 && d < 0.5 + c.r) r.push(`${it.id} encosta num círculo em ${c.x.toFixed(1)},${c.z.toFixed(1)}`);
          continue;
        }
        const cos = Math.cos(-c.rot), sin = Math.sin(-c.rot), rx = it.x - c.x, rz = it.z - c.z;
        if (Math.abs(rx * cos - rz * sin) < c.hw + 0.5 && Math.abs(rx * sin + rz * cos) < c.hd + 0.5) r.push(`${it.id} encosta numa caixa em ${c.x.toFixed(1)},${c.z.toFixed(1)}`);
      }
      for (const o of w.interactables) {
        if (o === it || o.id?.startsWith('natal:presentinho:') || o.enabled === false) continue;
        if (o.id?.startsWith('natal:bolinha') || o.label === 'Fazer bolinha de neve') continue;
        const d = Math.hypot(o.x - it.x, o.z - it.z);
        if (d < 2.4) r.push(`${it.id} perto de "${o.label}" (${d.toFixed(1)} m)`);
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
    ok((await caixas()).length === 6 && e2.length === 0, `ate=${ate}: as seis, nenhuma encostada nem perto de conversa${e2.length ? ' — ' + e2.join('; ') : ''}`);
    const neve = await p.evaluate(() => {
      const v = window.jogo.current.world.root.userData.vidaNaNeve;
      return v ? window.jogo.current.world.interactables.filter((i) => i.id?.startsWith('natal:presentinho:')).map((i) => [i.id.split(':')[2], v.neveEm(i.x, i.z)]) : null;
    });
    if (neve) ok(neve.every(([, n]) => n === 1), `ate=${ate}: todas na neve fofa, nenhuma no caminho varrido (${neve.map(([n, v]) => `${n}:${v}`).join(' ')})`);
    if (ate === 'foto') {
      // nenhuma caixa no quadro da foto da turma (a tomada da lente olha a árvore pela alameda)
      // a lente fica na alameda (x perto de 0, z de 9 a 30) e olha a praça da árvore (raio ~4,6 em volta de 0, 8,8)
      const perto = await p.evaluate(() => window.jogo.current.world.interactables.filter((i) => i.id?.startsWith('natal:presentinho:') && (Math.hypot(i.x, i.z - 8.8) < 9 || (Math.abs(i.x) < 7 && i.z > 8.8 && i.z < 31))).map((i) => i.id));
      ok(perto.length === 0, `nenhuma caixa perto da árvore e da alameda da foto${perto.length ? ' — ' + perto.join(', ') : ''}`);
    }
  }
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
  ok(ids.length === 6 && new Set(ids).size === 6, `acabado o Natal, as seis no baú, sem repetir a aberta (${ids.join(', ')})`);
  ok(await p.evaluate(() => window.jogo.carteira()) === carteira, 'sem reais pelas fechadas');
  await abrir('?natal&cena=frente-da-casa');
  ok((await noBau()).length === 6, 'e recarregar não guarda de novo');
  await abrir('?natal&cena=villa-lobos');
  ok((await caixas()).length === 0, 'o parque sem caixa nenhuma depois do Natal');
  // um save que acabou o Natal ANTES de os presentinhos existirem (os enfeites da casa já guardados)
  await zerar(SAVE_NATAL);
  await abrir('?natal&cena=quarto');
  await p.evaluate(() => { window.jogo.setFlag('natal:2026:fim'); window.jogo.setFlag('quintal:enfeites-de-natal'); });
  await abrir('?natal&cena=frente-da-casa');
  ok((await noBau()).length === 6, `um save que acabou o Natal antes deles também recebe as seis (${(await noBau()).length})`);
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
  if (parados.some((k) => k.endsWith('queixo'))) { await p.waitForTimeout(4000); const p3 = await pose(); for (const k of [...parados]) if (k.endsWith('queixo') && p3[k] !== p2[k]) parados.splice(parados.indexOf(k), 1); }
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

ok(erros.length === 0, `sem erro de página${erros.length ? ' — ' + erros.slice(0, 3).join(' | ') : ''}`);
await browser.close();
if (falhas.length) { console.log(`\n${falhas.length} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
