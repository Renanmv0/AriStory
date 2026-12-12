/**
 * A GUERRA DE NEVE NO CAMPINHO (`eventos/natal/guerraDeNeve.ts`, `docs/NATAL.md` §5.3), com ?natal&ate=dia, NA TELA:
 * TIME CONTRA TIME — a dupla e mais dois da turma (na primeira partida o Flynn e a Luna; nas revanches, o SORTEIO)
 * contra os outros quatro; quem leva vai para a
 * arquibancada, e o time com o último de pé ganha.
 *
 * - O CONVITE: a Gina na boca do campinho, o "Guerra de neve com a Gina", o "Agora não" que não muda nada;
 * - A ARRUMAÇÃO: o "Bora!", as regras, os oito nas metades, a turma de fora sentada nas arquibancadas, a Gina de
 *   árbitra na risca, as bolinhas soltas e o frisbee de lado, o placar "4 × 4";
 * - A PARTIDA jogada PELA TELA (o E de verdade, mirando como quem joga) contra o jeito "parado", com a pressa do
 *   teste (`ajustes.vezes`): fazer, jogar, quem leva vai para a arquibancada (sentado, ou em pé na ponta), o
 *   placar descendo, o fim com a vitória e a memória;
 * - A REVANCHE com a dupla parada: quem joga leva e o controle passa para o par (o T travado); o par leva e os dois
 *   vão SENTADOS para a arquibancada do time, a guerra segue sem eles até o fim; e mais uma revanche dali, com os
 *   dois de pé de volta no campo (o caminho que poderia não ter saída);
 * - A VOLTA: "Chega por hoje", todo mundo onde estava (o Flynn e o Rocco na corrida, a turma no lugar, a Tia Liz
 *   de pé, os pompons de volta), a dupla de pé, o frisbee na quadra;
 * - fotos de cada momento, e o peso da vista com a guerra.
 *
 * Uso: node scripts/natalGuerra.mjs /tmp/ng   (CEL=1 no celular em pé; VEZES=3 a pressa)
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = process.argv[2] ?? '/tmp/ng';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = !!process.env.CEL;
const VEZES = Number(process.env.VEZES ?? 3);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) falhas.push(msg); };
const erros = [];
const ctx = await browser.newContext(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1000, height: 720 } });
const p = await ctx.newPage();
p.setDefaultTimeout(240000);
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|net::/.test(m.text())) erros.push(m.text()); });

await p.goto(`${BASE}/?natal&semNeveDoGalho&ate=dia&cena=villa-lobos&em=2.6,-4.6&olhar=1.57`);
await p.waitForFunction(() => window.jogo?.current?.world?.root?.userData?.guerraDeNeve && !window.jogo.transitioning);
await p.waitForTimeout(1500);
const G = 'window.jogo.current.world.root.userData.guerraDeNeve';
const foto = async (nome) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.screenshot({ path: `${OUT}/${nome}.png` });
};
/**
 * passa as falas até aparecer a escolha (devolve 'escolha') ou o jogo andar. O clique que passa a fala é
 * ATÔMICO com a pergunta: no mesmo instante em que confere que não há botões, clica — um E no ritmo fixo
 * caía na pergunta que tinha acabado de abrir e respondia sozinho a primeira opção.
 */
const falas = async (ate = 'escolha') => {
  for (let i = 0; i < 160; i++) {
    const s = await p.evaluate(`(() => ({ d: !!document.querySelector('.dialogue.show'), e: !!document.querySelector('.escolhas.show button'), fase: ${G}.fase(), lock: window.jogo.player.locked }))()`);
    if (s.e) return 'escolha';
    if (ate === 'rodada' && s.fase === 'rodada' && !s.d) return 'rodada';
    if (ate === 'livre' && !s.d && !s.lock) return 'livre';
    if (ate === 'fora' && s.fase === 'fora' && !s.d && !s.lock) return 'fora';
    if (s.d) {
      await p.waitForTimeout(700);
      const r = await p.evaluate(() => {
        if (document.querySelector('.escolhas.show button')) return 'escolha';
        document.querySelector('.dialogue.show')?.click();
        return 'ok';
      });
      if (r === 'escolha') return 'escolha';
    }
    await p.waitForTimeout(300);
  }
  return 'nada';
};
const escolher = async (nome) => {
  await p.waitForFunction(() => document.querySelector('.escolhas.show button'));
  const r = await p.evaluate((n) => {
    const b = [...document.querySelectorAll('.escolhas.show button')].find((x) => x.textContent.trim() === n);
    b?.click();
    return !!b;
  }, nome);
  if (!r) throw new Error(`sem a escolha "${nome}"`);
};

// ================================================= o convite
const NOMES = { flynn: 'Flynn', rocco: 'Rocco', luna: 'Luna', sol: 'Sol', estrella: 'Estrella', liz: 'Tia Liz', ari: 'Ari', renan: 'Renan' };
const ini = await p.evaluate(`(() => {
  const g = ${G}, E = g.elenco;
  const todos = { gina: E.gina, flynn: E.flynn, rocco: E.rocco, liz: E.liz, noel: E.noel, gatito: E.gatito, valentina: E.valentina, pietro: E.pietro, josefina: E.josefina, capy: E.capy, walter: E.walter, luna: E.coelhas[0], sol: E.coelhas[1], estrella: E.coelhas[2] };
  const pos = Object.fromEntries(Object.entries(todos).map(([k, b]) => [k, [b.group.position.x, b.group.position.y, b.group.position.z]]));
  return { colisores: window.jogo.current.world.colliders.length, conv: g.convite.enabled, x: g.convite.x, z: g.convite.z, pos, ativa: g.emJogo() };
})()`);
ok(ini.conv && !ini.ativa, `o convite está na boca do campinho (${ini.x.toFixed(1)}, ${ini.z.toFixed(1)}), a guerra parada`);
ok(Math.hypot(ini.pos.gina[0] - ini.x, ini.pos.gina[2] - ini.z) < 2.5, `a Gina perto do convite (${[ini.pos.gina[0], ini.pos.gina[2]].map((v) => v.toFixed(1))})`);
await p.evaluate(`(() => { const c = ${G}.convite; window.jogo.debugPlace(c.x - 0.3, c.z + 0.4, 3.6); })()`);
await p.waitForFunction(`window.jogo.hot === ${G}.convite`);
await foto('1-convite');
await p.keyboard.press('KeyE');
ok((await falas()) === 'escolha', 'a Gina convida e pergunta');
await escolher('Agora não');
await falas('livre');
ok(!(await p.evaluate(`${G}.emJogo()`)), '"Agora não": nada começa');

// ================================================= a arrumação (contra o jeito parado)
// a primeira partida com os times da primeira versão (é nela que as muretas e o abrigo do par foram medidos); as
// revanches vêm do SORTEIO de verdade
await p.evaluate(`(() => { const g = ${G}; g.ajustes.jeitoDeles = g.jeitos.parado; g.ajustes.vezes = ${VEZES}; g.ajustes.times = { nos: ['flynn', 'luna'], eles: ['rocco', 'sol', 'estrella', 'liz'] }; })()`);
await p.waitForFunction(`window.jogo.hot === ${G}.convite`);
await p.keyboard.press('KeyE');
await falas();
await escolher('Bora!');
ok((await falas('rodada')) === 'rodada', 'Bora!: as regras, a arrumação e o "valendo"');
const FORA = ['gatito', 'walter', 'noel', 'josefina', 'capy', 'pietro', 'valentina'];
const arr = await p.evaluate(`(() => {
  const g = ${G}, j = window.jogo, w = j.current.world, P = g.partida(), E = g.elenco;
  const fora = { gatito: E.gatito, walter: E.walter, noel: E.noel, josefina: E.josefina, capy: E.capy, pietro: E.pietro, valentina: E.valentina };
  const sentados = Object.entries(fora).filter(([, b]) => b.group.position.y > 0.2 && b.group.position.z < g.bancoZ + 1.2).map(([k]) => k);
  const atl = P.atletas.map((a) => ({ id: a.id, time: a.time, x: a.x, z: a.z }));
  return { ativa: g.emJogo(), sentados, atl, gina: [E.gina.group.position.x, E.gina.group.position.z], arbitra: g.arbitra,
    placar: document.querySelector('.placar.show')?.textContent ?? null, bolinhaSolta: w.root.userData.bolinhasDeNeve.botao.enabled, item: j.getActiveHandItem?.()?.id ?? null,
    pompons: E.coelhas.map((c) => c.pompons.every((p) => !p.visible)) };
})()`);
ok(arr.ativa, 'a guerra está em jogo');
ok(arr.atl.length === 8, `oito no campo (${arr.atl.map((a) => a.id).join(', ')})`);
const MEIO = 18;
ok(arr.atl.every((a) => (a.time === 'nos' ? a.x > MEIO : a.x < MEIO)), 'cada time na sua metade');
ok(arr.sentados.length === FORA.length, `a turma de fora sentada na arquibancada (${arr.sentados.join(', ')})`);
ok(Math.hypot(arr.gina[0] - arr.arbitra.x, arr.gina[1] - arr.arbitra.z) < 0.3, 'a Gina de árbitra na risca do meio');
ok(/4\s*×\s*4/.test(arr.placar ?? ''), `o placar dos de pé (${arr.placar?.replace(/\s+/g, ' ')})`);
ok(!arr.bolinhaSolta && arr.item !== 'frisbee', `as bolinhas soltas e o frisbee de lado (item na mão: ${arr.item})`);
ok(arr.pompons.every(Boolean), 'as coelhinhas sem os pompons (a pata é da bolinha)');
// os TIMES SORTEADOS: a dupla e mais dois contra os outros quatro, e cada um no lugar de fora do lado dele
const T = await p.evaluate(`(() => { const g = ${G}, w = window.jogo.current.world, P = g.partida();
  const livre = (q) => !w.colliders.some((k) => (k.kind === 'circle' ? Math.hypot(q.x - k.x, q.z - k.z) < k.r + 0.2 : Math.abs(q.x - k.x) < k.hw + 0.2 && Math.abs(q.z - k.z) < k.hd + 0.2));
  const t = g.times();
  const emPe = ['flynn', 'rocco', 'liz'].map((id) => ({ id, l: g.lugares[id] })).filter((x) => x.l && x.l.fila === undefined);
  return { nos: [...t.nos], eles: [...t.eles], doLado: P.atletas.map((a) => a.id + ':' + a.time), presos: emPe.filter((x) => !livre(x.l)).map((x) => x.id),
    lados: Object.entries(g.lugares).map(([id, l]) => ({ id, nos: t.nos.includes(id), x: l.x })),
    placar: document.querySelector('.placar.show')?.textContent ?? '' };
})()`);
console.log(`  (primeira partida: ${T.nos.map((id) => NOMES[id]).join(' e ')} com a dupla; ${T.eles.map((id) => NOMES[id]).join(', ')} do outro lado)`);
ok(T.nos.length === 2 && T.eles.length === 4 && new Set([...T.nos, ...T.eles]).size === 6, 'o sorteio: dois com a dupla, quatro do outro lado, os seis no campo');
ok(T.nos.every((id) => T.doLado.includes(id + ':nos')) && T.eles.every((id) => T.doLado.includes(id + ':eles')), 'cada sorteado no time que caiu');
ok(T.lados.length === 6 && T.lados.every((l) => (l.nos ? l.x > 18 : l.x < 18)), 'o lugar de fora de cada um na arquibancada do time dele');
ok(!T.presos.length, `quem fica de pé fora do campo não para dentro de um colisor${T.presos.length ? ` (${T.presos})` : ''}`);
ok(T.eles.some((id) => T.placar.includes(NOMES[id])), `o placar com o nome do time de lá (${T.placar.replace(/\s+/g, ' ')})`);
await foto('2-arrumados');

// a AMOSTRA de cada quadro: ninguém dentro de uma mureta de pé, e o par se abrigando, fazendo e jogando de lá
await p.evaluate(`(() => {
  const g = ${G}, j = window.jogo, E = g.elenco;
  const A = window.__amostra = { pior: 0, quem: null, dentro: [], abrigou: 0, fezAbrigado: 0, jogouDoAbrigo: 0, quadros: 0, estado: {} };
  const corpos = () => ({ flynn: E.flynn.group.position, rocco: E.rocco.group.position, liz: E.liz.group.position,
    luna: E.coelhas[0].group.position, sol: E.coelhas[1].group.position, estrella: E.coelhas[2].group.position,
    [j.playerId()]: j.playerPosition(), [j.companionId()]: j.companionPosition() });
  const olhar = () => {
    const P = g.partida();
    if (P && g.emJogo()) {
      A.quadros += 1;
      for (const [quem, c] of Object.entries(corpos())) {
        for (const b of P.barricadas) {
          if (b.vida <= 0) continue;
          const pen = Math.min(b.meiaEspessura + 0.3 - Math.abs(c.x - b.x), b.meiaLargura + 0.3 - Math.abs(c.z - b.z));
          if (pen > A.pior) { A.pior = pen; A.quem = quem + ' em ' + c.x.toFixed(2) + ',' + c.z.toFixed(2); }
          if (Math.abs(c.x - b.x) < b.meiaEspessura && Math.abs(c.z - b.z) < b.meiaLargura && c.y < 0.3) A.dentro.push(quem);
        }
      }
      const idPar = j.companionId(), cer = g.cerebros.get(idPar), a = P.atleta(idPar);
      if (cer && a && a.vivo) {
        const e = A.estado[idPar] ?? (A.estado[idPar] = { abrigado: false, comBola: false });
        const abr = cer.abrigoAtual != null || a.abrigo != null; // o cérebro larga o abrigoAtual ao abaixar; o atleta guarda a.abrigo até jogar
        if (abr && !e.abrigado) A.abrigou += 1;
        if (abr && a.comBola && !e.comBola) A.fezAbrigado += 1;
        if (e.comBola && e.abrigado && !a.comBola) A.jogouDoAbrigo += 1;
        e.abrigado = abr || (e.abrigado && a.comBola); e.comBola = a.comBola;
      }
    }
    requestAnimationFrame(olhar);
  };
  requestAnimationFrame(olhar);
})()`);
const amostra = () => p.evaluate(() => ({ ...window.__amostra, dentro: [...new Set(window.__amostra.dentro)] }));
// os lugares de começo da partida, longe das muretas
const comeco = await p.evaluate(`(() => { const P = ${G}.partida(); return P.atletas.map((a) => ({ id: a.id, ...P.posicaoInicial(a) })).filter((a) => P.barricadas.some((b) => Math.abs(a.x - b.x) < b.meiaEspessura + 0.45 && Math.abs(a.z - b.z) < b.meiaLargura + 0.45)).map((a) => a.id); })()`);
ok(!comeco.length, `ninguém começa encostado numa mureta${comeco.length ? ` (${comeco})` : ''}`);

// ================================================= as muretas de neve (duas de cada lado)
const mur = await p.evaluate(`(() => {
  const g = ${G}, w = window.jogo.current.world, P = g.partida();
  return { vis: g.muretas.group.visible, n: P.barricadas.length, vidas: P.barricadas.map((b) => b.vida),
    col: g.colisoresDasMuretas.map((c) => !!c && w.colliders.includes(c)), blocos: P.barricadas.map((_, i) => g.muretas.blocosDePe(i)) };
})()`);
ok(mur.vis && mur.n === 4, `as quatro muretas de pé no campinho (${mur.n})`);
ok(mur.col.every(Boolean), 'cada mureta com o seu colisor');
ok(mur.blocos.every((b) => b === mur.blocos[0] && b > 10), `os blocos de neve inteiros (${mur.blocos.join(', ')})`);
// a dupla não atravessa a mureta: empurrada contra ela, para antes
{
  const M = await p.evaluate(`(() => { const b = ${G}.partida().barricadas.find((x) => x.time === 'nos'); return { x: b.x, z: b.z }; })()`);
  await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 1.2, z, -Math.PI / 2), [M.x, M.z]);
  await p.keyboard.down('ArrowLeft'); await p.keyboard.down('ArrowUp');
  // anda ATÉ PARAR (esbarrou ou atravessou), e não um tempo cravado
  let x0 = 99, parado = 0;
  for (let k = 0; k < 200 && parado < 4; k++) {
    await p.waitForTimeout(250);
    const x = await p.evaluate(() => window.jogo.playerPosition().x);
    parado = Math.abs(x - x0) < 0.005 ? parado + 1 : 0;
    x0 = x;
  }
  await p.keyboard.up('ArrowLeft'); await p.keyboard.up('ArrowUp');
  const eu = await p.evaluate(() => window.jogo.playerPosition());
  // quem estava no caminho (o par ou um bicho encostado na mureta também segura)
  const noCaminho = await p.evaluate(`(() => { const j = window.jogo, E = ${G}.elenco, e = j.playerPosition();
    const c = { par: j.companionPosition(), flynn: E.flynn.group.position, luna: E.coelhas[0].group.position };
    return Object.entries(c).filter(([, q]) => Math.hypot(q.x - e.x, q.z - e.z) < 1.0 && q.x < e.x).map(([k]) => k); })()`);
  const naFace = Math.abs(eu.x - (M.x + 0.2 + 0.42)) < 0.08;
  ok(eu.x > M.x + 0.2 + 0.34 && (naFace || noCaminho.length > 0), `quem joga anda até a mureta e para nela, sem atravessar (x ${eu.x.toFixed(2)}, a face em ${(M.x + 0.2).toFixed(2)}${naFace ? '' : `; parou antes, em ${noCaminho}`})`);
  await p.evaluate(([x, z]) => window.jogo.debugPlace(x + 3, z + 1.5, -Math.PI / 2), [M.x, M.z]);
}
// bolinhas de lá na mureta de cá: cada uma leva um pedaço, e a quarta desmancha
const bater = async (i) => p.evaluate(`(() => {
  const g = ${G}, P = g.partida(), b = P.barricadas[${i}];
  const de = b.time === 'nos' ? -1 : 1;
  P.bolas.push({ id: 9000 + P.bolas.length, time: b.time === 'nos' ? 'eles' : 'nos', dono: b.time === 'nos' ? 'rocco' : 'flynn',
    x: b.x + de * 2.2, y: 0.55, z: b.z + 0.3, vx: -de * 11, vy: 1.2, vz: 0, idade: 0, morta: false, alvo: null });
  return b.vida;
})()`);
const ALVO = await p.evaluate(`${G}.partida().barricadas.findIndex((x) => x.time === 'nos')`);
await bater(ALVO);
await p.waitForFunction(`${G}.partida().barricadas[${ALVO}].vida === 3`, null, { timeout: 30000 }).catch(() => {});
await p.waitForTimeout(120);
const b1 = await p.evaluate(`(() => { const g = ${G}; return { vida: g.partida().barricadas[${ALVO}].vida, pe: g.muretas.blocosDePe(${ALVO}), chao: g.muretas.pedacosNoChao(${ALVO}) }; })()`);
ok(b1.vida === 3 && b1.pe === mur.blocos[ALVO] - 1, `a primeira bolinha derruba um bloco (vida ${b1.vida}, de pé ${b1.pe})`);
await foto('2b-bolinha-na-mureta');
for (const v of [2, 1, 0]) {
  await bater(ALVO);
  await p.waitForFunction(`${G}.partida().barricadas[${ALVO}].vida === ${v}`, null, { timeout: 30000 }).catch(() => {});
}
await p.waitForTimeout(150);
await foto('2c-mureta-desmanchando');
const b4 = await p.evaluate(`(() => { const g = ${G}, w = window.jogo.current.world; return { vida: g.partida().barricadas[${ALVO}].vida, pe: g.muretas.blocosDePe(${ALVO}), col: g.colisoresDasMuretas[${ALVO}], outras: g.colisoresDasMuretas.filter((c, i) => i !== ${ALVO} && c && w.colliders.includes(c)).length }; })()`);
ok(b4.vida === 0 && b4.pe === 0, `a quarta desmancha a mureta (de pé: ${b4.pe})`);
ok(!b4.col && b4.outras === 3, 'o colisor dela sai, e as outras três continuam');
await p.waitForTimeout(2500);
await foto('2d-mureta-desmanchada');

// ================================================= jogar pela tela
const B = `${G}.botao`;
const atleta = (id) => p.evaluate(`(() => { const a = ${G}.partida().atleta(${JSON.stringify(id)}); return { ...a }; })()`);
const apertar = async () => {
  await p.waitForFunction(`window.jogo.hot === ${B} && !window.jogo.player.locked`, null, { timeout: 60000 });
  await p.keyboard.press('KeyE');
};
let fotosDoJogo = 0;
const fotoDoJogo = async (nome) => { if (fotosDoJogo < 12) { fotosDoJogo += 1; await foto(nome); } };
const estadoDoJogo = () => p.evaluate(`(() => { const g = ${G}; const P = g.partida(); return P ? { fase: g.fase(), rfase: P.fase, vencedor: P.vencedor, eu: window.jogo.playerId(), vivos: P.atletas.filter((a) => a.vivo).map((a) => a.id), sentada: g.duplaSentada() } : { fase: g.fase() }; })()`);
const vistos = { abaixou: false, naMao: false, noAr: false };
const jogarAte = async (cond, teto = 500) => {
  for (let volta = 0; volta < teto; volta++) {
    if (erros.length) throw new Error(`erro na página: ${erros[0]}`);
    const s = await estadoDoJogo();
    if (cond(s)) return s;
    if (s.fase !== 'rodada') { await p.waitForTimeout(400); continue; }
    const eu = await atleta(s.eu);
    if (!eu.vivo || s.sentada) { await p.waitForTimeout(300); continue; }
    if (!eu.comBola && eu.fazendo <= 0) {
      await apertar().catch(() => {});
      if (!vistos.abaixou) { await p.waitForTimeout(150); await fotoDoJogo('3-abaixando'); vistos.abaixou = true; }
      await p.waitForFunction(`(() => { const P = ${G}.partida(); if (!P) return true; const a = P.atleta(${JSON.stringify(s.eu)}); return a.comBola || !a.vivo || P.fase !== 'jogando'; })()`, null, { timeout: 60000 }).catch(() => {});
      if (!vistos.naMao) { vistos.naMao = true; await p.waitForTimeout(200); await fotoDoJogo('4-com-a-bolinha'); }
      continue;
    }
    if (eu.comBola && eu.armando <= 0) {
      const alvo = await p.evaluate(`(() => { const P = ${G}.partida(); const a = P.atleta(${JSON.stringify(s.eu)}); const v = P.vivosDo('eles').sort((x, y) => Math.hypot(x.x - a.x, x.z - a.z) - Math.hypot(y.x - a.x, y.z - a.z))[0]; return v ? { x: v.x, z: v.z, id: v.id } : null; })()`);
      if (!alvo) continue;
      await p.evaluate(([x, z]) => window.jogo.mirarJogador({ x, z }), [alvo.x, alvo.z]);
      await p.waitForFunction(`${B}.label.includes(${JSON.stringify(NOMES[alvo.id])})`, null, { timeout: 30000 }).catch(() => {});
      await p.evaluate(() => window.jogo.mirarJogador(null));
      await apertar().catch(() => {});
      if (!vistos.noAr) {
        await p.waitForFunction(`${G}.noAr.size > 0`, null, { timeout: 20000 }).catch(() => {});
        vistos.noAr = true; await fotoDoJogo('5-no-ar');
      }
      await p.waitForFunction(`(() => { const P = ${G}.partida(); if (!P) return true; const a = P.atleta(${JSON.stringify(s.eu)}); return !a.comBola || !a.vivo; })()`, null, { timeout: 30000 }).catch(() => {});
      continue;
    }
    await p.waitForTimeout(200);
  }
  return estadoDoJogo();
};

// a primeira saída: alguém de lá leva e vai para a arquibancada
const primeiro = await jogarAte((s) => s.vivos && T.eles.some((id) => !s.vivos.includes(id)));
const quemSaiu = await p.evaluate(`(() => { const P = ${G}.partida(); return P.atletas.filter((a) => !a.vivo).map((a) => a.id); })()`);
ok(primeiro.vivos?.length < 8, `alguém levou (fora: ${quemSaiu})`);
const placar1 = await p.evaluate(() => document.querySelector('.placar.show')?.textContent ?? '');
ok(!/4\s*×\s*4/.test(placar1), `o placar desceu (${placar1.replace(/\s+/g, ' ')})`);
await p.waitForTimeout(800);
await fotoDoJogo('6-saindo');
// quem saiu chega à arquibancada (um bicho: sentado, ou de pé na ponta)
const saiu = quemSaiu.find((id) => !['ari', 'renan'].includes(id));
if (saiu) {
  const chegou = await p.waitForFunction(`(() => { const g = ${G}; const s = g.saindo.get(${JSON.stringify(saiu)}); return !s || s.chegou; })()`, null, { timeout: 120000 }).then(() => true).catch(() => false);
  const onde = await p.evaluate(`(() => { const g = ${G}, E = g.elenco; const b = { flynn: E.flynn, rocco: E.rocco, liz: E.liz, luna: E.coelhas[0], sol: E.coelhas[1], estrella: E.coelhas[2] }[${JSON.stringify(saiu)}]; return [b.group.position.x, b.group.position.y, b.group.position.z]; })()`);
  ok(chegou && onde[2] < arr.atl[0].z + 0 && onde[2] < -10.5, `${NOMES[saiu]} foi para a arquibancada (${onde.map((v) => v.toFixed(2))})`);
  await fotoDoJogo('7-na-arquibancada');
}
const fim = await jogarAte((s) => s.fase === 'fim' || s.rfase === 'fim', 800);
ok(fim.fase === 'fim' || fim.rfase === 'fim', `a partida acabou (vencedor: ${fim.vencedor}, de pé: ${fim.vivos})`);
ok(fim.vencedor === 'nos', 'contra o jeito parado, o nosso time ganha');
{
  const A = await amostra();
  ok(!A.dentro.length && A.pior < 0.12, `na partida, ninguém dentro de uma mureta (${A.quadros} quadros; o mais fundo: ${A.pior.toFixed(2)} m, ${A.quem})${A.dentro.length ? ` — DENTRO: ${A.dentro}` : ''}`);
}
await falas();
await foto('8-fim');
const mem = await p.evaluate(() => window.jogo.flag?.('natal-2026-guerra-no-campinho'));
ok(!!mem, 'a memória "Guerra de neve no campinho"');
// o PRÊMIO da primeira vitória: o kit de boneco de neve no guarda-roupa dos dois, uma vez só
const KIT = ['cartola-de-boneco-de-neve', 'barriga-de-boneco-de-neve', 'calca-de-neve', 'botinha-de-neve', 'luvinhas-de-floco', 'cachecol-de-boneco-de-neve'];
const kit = () => p.evaluate((ids) => { const j = window.jogo; const de = (q) => ids.filter((id) => j.wardrobeItems(q).some((i) => i.id === id)).length;
  return { flag: !!j.flag('natal:dia:guerra-kit-de-neve'), ari: de('ari'), renan: de('renan'), premios: ids.filter((id) => (j.save.premios ?? []).includes(id)).length }; }, KIT);
const k1 = await kit();
ok(k1.flag && k1.ari === 6 && k1.renan === 6 && k1.premios === 6, `ganhando, o kit de boneco de neve vai para o guarda-roupa dos dois (Ari ${k1.ari}/6, Renan ${k1.renan}/6, anotado ${k1.premios}/6)`);
// a pergunta termina de escrever antes de ser lida (num navegador lento, saía só "Mais")
await p.waitForFunction(() => window.jogo.ui?.typing == null, null, { timeout: 30000 }).catch(() => {});
const pergunta = await p.evaluate(() => document.body.innerText);
ok(/1 a 0/.test(pergunta), `"Mais uma?" com a conta do dia (${(pergunta.match(/Mais uma\?[^)]*\)/) ?? [''])[0]})`);

// ================================================= revanche: a dupla parada leva, troca, e senta
await p.evaluate(`(() => { const g = ${G}; g.ajustes.jeitoDeles = null; g.ajustes.jeitoDoPar = g.jeitos.parado; g.ajustes.times = null; })()`);
await escolher('Revanche!');
ok((await falas('rodada')) === 'rodada', 'a revanche começa');
const T2 = await p.evaluate(`(() => { const t = ${G}.times(); return { nos: [...t.nos], eles: [...t.eles] }; })()`);
ok(!T2.nos.every((id) => T.nos.includes(id)), `a revanche sorteia outro time (${T2.nos.map((id) => NOMES[id]).join(' e ')} com a dupla)`);
{
  const L = await p.evaluate(`(() => { const g = ${G}, w = window.jogo.current.world, P = g.partida(), t = g.times();
    const livre = (q) => !w.colliders.some((k) => (k.kind === 'circle' ? Math.hypot(q.x - k.x, q.z - k.z) < k.r + 0.2 : Math.abs(q.x - k.x) < k.hw + 0.2 && Math.abs(q.z - k.z) < k.hd + 0.2));
    return { certo: [...t.nos].every((id) => P.atleta(id)?.time === 'nos') && [...t.eles].every((id) => P.atleta(id)?.time === 'eles'),
      lados: Object.entries(g.lugares).every(([id, l]) => (t.nos.includes(id) ? l.x > 18 : l.x < 18)),
      presos: ['flynn', 'rocco', 'liz'].filter((id) => g.lugares[id] && g.lugares[id].fila === undefined && !livre(g.lugares[id])),
      placar: document.querySelector('.placar.show')?.textContent ?? '' }; })()`);
  ok(L.certo && L.lados, 'no sorteio, cada um no time e com o lugar de fora do lado em que caiu');
  ok(!L.presos.length, `no sorteio, quem fica de pé fora do campo não para dentro de um colisor${L.presos.length ? ` (${L.presos})` : ''}`);
  ok(T2.eles.some((id) => L.placar.includes(NOMES[id])), `o placar com o time de lá do sorteio (${L.placar.replace(/\s+/g, ' ')})`);
}
const reerguidas = await p.evaluate(`(() => { const g = ${G}, w = window.jogo.current.world, P = g.partida(); return { vidas: P.barricadas.map((b) => b.vida), col: g.colisoresDasMuretas.filter((c) => c && w.colliders.includes(c)).length, pe: P.barricadas.map((_, i) => g.muretas.blocosDePe(i)) }; })()`);
ok(reerguidas.vidas.every((v) => v === 4) && reerguidas.col === 4 && reerguidas.pe.every((b) => b === mur.blocos[0]), `na revanche as muretas de pé outra vez (blocos: ${reerguidas.pe.join(', ')})`);
const antes = await p.evaluate(() => window.jogo.playerId());
const par0 = await p.evaluate(() => window.jogo.companionId());
await p.waitForFunction(`(() => { const P = ${G}.partida(); return P && (!P.atleta(${JSON.stringify(antes)}).vivo || P.fase === 'fim'); })()`, null, { timeout: 400000 }).catch(() => {});
const levou = await p.evaluate(`(() => { const P = ${G}.partida(); return { vivo: P.atleta(${JSON.stringify(antes)}).vivo, par: P.atleta(${JSON.stringify(par0)}).vivo }; })()`);
ok(!levou.vivo, 'parado, quem joga leva uma bolinha');
await p.waitForTimeout(300);
await foto('9-levou');
if (levou.par) {
  await p.waitForFunction(`window.jogo.playerId() !== ${JSON.stringify(antes)}`, null, { timeout: 60000 }).catch(() => {});
  const depois = await p.evaluate(() => window.jogo.playerId());
  // o par também pode levar no 0,7 s antes da troca: aí os dois saem juntos (o caminho de sentar, conferido abaixo)
  const parLevouAntes = depois === antes && !(await p.evaluate(`${G}.partida().atleta(${JSON.stringify(par0)}).vivo`));
  if (parLevouAntes) console.log('  (o par levou também, antes da troca: os dois saem juntos)');
  ok(depois !== antes || parLevouAntes, `o controle passou para o par (${antes} → ${depois})`);
  await p.keyboard.press('KeyT');
  await p.waitForTimeout(600);
  ok((await p.evaluate(() => window.jogo.playerId())) === depois, 'o T não troca de volta durante a guerra');
  await p.waitForTimeout(1200);
  await foto('10-agora-e-com-voce');
}
// os dois fora: sentados na arquibancada do time, e a guerra segue sem eles
await p.waitForFunction(`(() => { const g = ${G}; return g.duplaSentada() || g.fase() === 'fim'; })()`, null, { timeout: 400000 }).catch(() => {});
const sent = await p.evaluate(`(() => { const g = ${G}, j = window.jogo; const a = j.playerPosition(), b = j.companionPosition(); return { sentada: g.duplaSentada(), fase: g.fase(), eu: [a.x, a.y, a.z], par: [b.x, b.y, b.z], botao: g.botao.enabled, hot: j.hot === g.botao, banco: g.assentosDaDupla }; })()`);
if (sent.fase !== 'fim' || sent.sentada) {
  ok(sent.sentada, 'os dois fora: a dupla vai sentar na arquibancada');
  ok(sent.eu[2] < -11 && sent.par[2] < -11 && sent.eu[0] > 18 && sent.par[0] > 18, `sentados na arquibancada do nosso lado (${sent.eu.map((v) => v.toFixed(1))} e ${sent.par.map((v) => v.toFixed(1))})`);
  ok(!sent.hot, 'sentados, o botão da bolinha não aparece');
  await p.waitForTimeout(1500);
  await foto('11-torcendo-da-arquibancada');
}
const fimR = await p.waitForFunction(`${G}.fase() === 'fim'`, null, { timeout: 600000 }).then(() => true).catch(() => false);
ok(fimR, 'sem a dupla, a guerra vai até o fim sozinha');
const vR = await p.evaluate(`${G}.partida()?.vencedor`);
console.log(`  (revanche: vitória ${vR === 'nos' ? 'do nosso time' : 'do outro time'})`);
await falas();
await foto('12-fim-da-revanche');

// a revanche saindo da arquibancada: a dupla volta a jogar (nada de ficar sentado para sempre)
await p.evaluate(`(() => { const g = ${G}; g.ajustes.jeitoDeles = g.jeitos.parado; g.ajustes.jeitoDoPar = null; })()`);
await escolher('Revanche!');
ok((await falas('rodada')) === 'rodada', 'mais uma revanche, saindo da arquibancada');
const deNovo = await p.evaluate(`(() => { const g = ${G}, j = window.jogo; const a = j.playerPosition(), b = j.companionPosition(); return { sentada: g.duplaSentada(), eu: [a.x, a.y, a.z], par: [b.x, b.y, b.z], lock: j.player.locked, vivos: g.partida().vivosDo('nos').length }; })()`);
ok(!deNovo.sentada && deNovo.eu[1] < 0.05 && deNovo.par[1] < 0.05 && deNovo.eu[0] > 18 && deNovo.par[0] > 18 && deNovo.eu[2] > -11 && deNovo.par[2] > -11, `os dois de pé de volta no campo (${deNovo.eu.map((v) => v.toFixed(1))} e ${deNovo.par.map((v) => v.toFixed(1))})`);
ok(deNovo.vivos === 4, 'o time inteiro de pé outra vez');
await p.waitForFunction(`window.jogo.hot === ${G}.botao && !window.jogo.player.locked`, null, { timeout: 60000 }).catch(() => {});
ok(await p.evaluate(`window.jogo.hot === ${G}.botao && !window.jogo.player.locked`), 'quem joga anda e o botão da bolinha volta');
await foto('12b-de-volta-ao-campo');
const fimR2 = await jogarAte((s) => s.fase === 'fim' || s.rfase === 'fim', 800);
ok(fimR2.fase === 'fim' || fimR2.rfase === 'fim', `a terceira partida acabou (vencedor: ${fimR2.vencedor})`);
await falas();
{
  const k3 = await kit();
  const dobrado = await p.evaluate((ids) => ['ari', 'renan'].some((q) => window.jogo.wardrobeItems(q).filter((i) => ids.includes(i.id)).length > ids.length), KIT);
  ok(fimR2.vencedor !== 'nos' || (k3.ari === 6 && k3.renan === 6 && !dobrado), 'ganhando de novo, o kit não vem dobrado');
}

{
  const A = await amostra();
  // (contado nas três: com o sorteio, a primeira partida pode acabar antes de o par precisar de abrigo)
  ok(A.abrigou > 0 && A.fezAbrigado > 0 && A.jogouDoAbrigo > 0, `o par se abriga atrás da mureta, faz a bolinha e joga de lá (${A.abrigou} abrigos, ${A.fezAbrigado} feitas, ${A.jogouDoAbrigo} jogadas, nas três partidas)`);
  ok(!A.dentro.length && A.pior < 0.12, `nas três partidas (e na ida à arquibancada), ninguém dentro de uma mureta (${A.quadros} quadros; o mais fundo: ${A.pior.toFixed(2)} m, ${A.quem})${A.dentro.length ? ` — DENTRO: ${A.dentro}` : ''}`);
}
// peso da vista com a guerra
const peso = await p.evaluate(() => ({ ...window.jogo.renderer.info.render }));
console.log(`  peso com a guerra: ${peso.calls} desenhos, ${peso.triangles} triângulos`);

// ================================================= a volta
await escolher('Chega por hoje');
ok((await falas('fora')) === 'fora', 'chega por hoje: a guerra acaba');
await p.waitForTimeout(1500);
const volta = await p.evaluate(`(() => {
  const g = ${G}, j = window.jogo, E = g.elenco;
  const todos = { gina: E.gina, flynn: E.flynn, rocco: E.rocco, liz: E.liz, noel: E.noel, gatito: E.gatito, valentina: E.valentina, pietro: E.pietro, josefina: E.josefina, capy: E.capy, walter: E.walter, luna: E.coelhas[0], sol: E.coelhas[1], estrella: E.coelhas[2] };
  const pos = Object.fromEntries(Object.entries(todos).map(([k, b]) => [k, [b.group.position.x, b.group.position.y, b.group.position.z]]));
  return { ativa: g.emJogo(), pos, placar: !!document.querySelector('.placar.show'), conv: g.convite.enabled, sentado: j.player.sitting ?? null,
    pompons: E.coelhas.map((c) => c.pompons.every((p) => p.visible)), liz: E.liz.curva, eu: [j.playerPosition().x, j.playerPosition().y, j.playerPosition().z] };
})()`);
ok(!volta.ativa && volta.conv && !volta.placar, 'o parque voltou a ser o parque (convite de volta, sem placar)');
ok(volta.eu[1] < 0.05 && volta.eu[2] > -10, `a dupla de pé fora da arquibancada (${volta.eu.map((v) => v.toFixed(1))})`);
ok(Math.hypot(volta.pos.flynn[0], volta.pos.flynn[2] - 8.8) < 7 && Math.hypot(volta.pos.rocco[0], volta.pos.rocco[2] - 8.8) < 7, `o Flynn e o Rocco de volta à corrida da árvore (${[volta.pos.flynn[0], volta.pos.flynn[2]].map((v) => v.toFixed(1))})`);
const longe = Object.keys(ini.pos).filter((k) => !['flynn', 'rocco'].includes(k) && Math.hypot(volta.pos[k][0] - ini.pos[k][0], volta.pos[k][2] - ini.pos[k][2]) > 1.6);
ok(!longe.length, `a turma de volta onde estava${longe.length ? ` (longe: ${longe.map((k) => `${k} ${[volta.pos[k][0], volta.pos[k][2]].map((v) => v.toFixed(1))} era ${[ini.pos[k][0], ini.pos[k][2]].map((v) => v.toFixed(1))}`).join('; ')})` : ''}`);
ok(Object.keys(ini.pos).every((k) => volta.pos[k][1] < 0.3 || ini.pos[k][1] > 0.2), 'ninguém ficou sentado no ar');
ok(volta.pompons.every(Boolean), 'os pompons de volta nas coelhinhas');
const semMuretas = await p.evaluate(`(() => { const g = ${G}, w = window.jogo.current.world; return { vis: g.muretas.group.visible, col: g.colisoresDasMuretas.filter((c) => c && w.colliders.includes(c)).length, n: w.colliders.length }; })()`);
ok(!semMuretas.vis && semMuretas.col === 0 && semMuretas.n === ini.colisores, `as muretas recolhidas, sem colisor sobrando (${semMuretas.n} colisores, antes ${ini.colisores})`);
ok(volta.liz === 0, 'a Tia Liz de pé');
await foto('13-de-volta');
await p.evaluate(() => window.jogo.debugPlace(12, -4, 1.57));
await p.waitForTimeout(1500);
const fr = await p.evaluate(() => window.jogo.getActiveHandItem?.()?.id ?? null);
ok(fr === 'frisbee', `na quadra, o frisbee de volta (${fr})`);

console.log(`\nerros de console: ${erros.length}`);
erros.slice(0, 5).forEach((e) => console.log('  ' + e));
ok(!erros.length, 'sem erro de console');
await browser.close();
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
