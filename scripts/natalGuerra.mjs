/**
 * A GUERRA DE NEVE NO CAMPINHO (`eventos/natal/guerraDeNeve.ts`, `docs/NATAL.md` §5.3), com ?natal&ate=dia, NA TELA:
 *
 * - O CONVITE: a Gina na boca do campinho, o "Guerra de neve com a Gina", o "Agora não" que não muda nada;
 * - A ARRUMAÇÃO: o "Bora!", as regras ditas uma vez, a turma nas duas arquibancadas e as coelhinhas em pé, os
 *   times nas metades, o frisbee e as bolinhas soltas de lado, o placar e a câmera com o campo inteiro;
 * - A PARTIDA jogada PELA TELA (o E de verdade, mirando como quem joga), contra o jeito "parado": fazer (abaixa e
 *   levanta com a bolinha), jogar (voa e acerta), quem leva sai para trás da linha, a rodada, o placar, a segunda
 *   rodada, o fim com a memória;
 * - QUEM JOGA LEVA: na revanche, parado, o controle passa para o par ("Agora é com você"), e o T travado;
 * - A VOLTA: "Chega por hoje", todo mundo onde estava (o Flynn e o Rocco na corrida, a turma no lugar), o
 *   frisbee e as bolinhas soltas de volta, a câmera e os limites de sempre;
 * - fotos de cada momento, e o peso da vista com a guerra.
 *
 * Uso: node scripts/natalGuerra.mjs /tmp/ng   (CEL=1 no celular em pé)
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = process.argv[2] ?? '/tmp/ng';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CEL = !!process.env.CEL;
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

await p.goto(`${BASE}/?natal&ate=dia&cena=villa-lobos&em=2.6,-4.6&olhar=1.57`);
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
const ini = await p.evaluate(`(() => { const g = ${G}; const w = window.jogo.current.world; const gina = w.root.children.find((o) => o.userData?.peca === 'girafa'); return { conv: g.convite.enabled, x: g.convite.x, z: g.convite.z, gina: gina ? [gina.position.x, gina.position.z] : null, ativa: g.emJogo() }; })()`);
ok(ini.conv && !ini.ativa, `o convite está na boca do campinho (${ini.x.toFixed(1)}, ${ini.z.toFixed(1)}), a guerra parada`);
ok(ini.gina && Math.hypot(ini.gina[0] - 3.7, ini.gina[1] + 7.4) < 1.5, `a Gina perto do vão do alambrado (${ini.gina?.map((v) => v.toFixed(1))})`);
await p.evaluate(`(() => { const c = ${G}.convite; window.jogo.debugPlace(c.x - 0.3, c.z + 0.4, 3.6); })()`);
await p.waitForFunction(`window.jogo.hot === ${G}.convite`);
await foto('1-convite');
await p.keyboard.press('KeyE');
ok((await falas()) === 'escolha', 'a Gina convida e pergunta');
await escolher('Agora não');
await falas('livre');
ok(!(await p.evaluate(`${G}.emJogo()`)), '"Agora não": nada começa');

// ================================================= a arrumação (contra o jeito parado, partida curta)
await p.evaluate(`(() => { const g = ${G}; g.ajustes.jeitoDeles = g.jeitos.parado; })()`);
await p.waitForFunction(`window.jogo.hot === ${G}.convite`);
await p.keyboard.press('KeyE');
await falas();
await escolher('Bora!');
ok((await falas('rodada')) === 'rodada', 'Bora!: as regras, a arrumação e o "valendo"');
const arr = await p.evaluate(`(() => {
  const g = ${G}, j = window.jogo, w = j.current.world, P = g.partida();
  const bichos = w.root.children.filter((o) => o.userData?.bicho);
  const sentados = bichos.filter((o) => o.position.y > 0.2 && o.position.z < -11.9).map((o) => o.userData.peca);
  const eu = j.playerPosition(), par = j.companionPosition();
  const pos = Object.fromEntries(P.atletas.map((a) => [a.id, [a.x, a.z, a.time]]));
  return { ativa: g.emJogo(), sentados, eu: [eu.x, eu.z], par: [par.x, par.z], pos, placar: !!document.querySelector('.placar.show'), bolinhaSolta: w.root.userData.bolinhasDeNeve.botao.enabled, item: j.getActiveHandItem?.()?.id ?? null };
})()`);
ok(arr.ativa, 'a guerra está em jogo');
ok(arr.sentados.length >= 6, `a turma sentada na arquibancada (${arr.sentados.join(', ')})`);
ok(arr.eu[0] > 18.5 && arr.par[0] > 18.5, `a dupla na metade de cá (${arr.eu.map((v) => v.toFixed(1))} e ${arr.par.map((v) => v.toFixed(1))})`);
ok(arr.pos.flynn[0] < 17.5 && arr.pos.rocco[0] < 17.5, 'o Flynn e o Rocco na metade de lá');
ok(arr.placar, 'o placar na tela');
ok(!arr.bolinhaSolta && arr.item !== 'frisbee', `as bolinhas soltas e o frisbee de lado (item na mão: ${arr.item})`);
await foto('2-arrumados');

// ================================================= jogar pela tela
const B = `${G}.botao`;
const atleta = (id) => p.evaluate(`(() => { const a = ${G}.partida().atleta(${JSON.stringify(id)}); return { ...a }; })()`);
/** aperta o E do jogo de verdade, quando o botão é o prompt da vez */
const apertar = async () => {
  await p.waitForFunction(`window.jogo.hot === ${B} && !window.jogo.player.locked`, null, { timeout: 60000 });
  await p.keyboard.press('KeyE');
};
let fotosDoJogo = 0;
const fotoDoJogo = async (nome) => { if (fotosDoJogo < 12) { fotosDoJogo += 1; await foto(nome); } };
const estadoDoJogo = () => p.evaluate(`(() => { const g = ${G}; const P = g.partida(); return P ? { fase: g.fase(), rfase: P.fase, placar: { ...P.placar }, rodada: P.rodada, eu: window.jogo.playerId(), vivos: P.atletas.filter((a) => a.vivo).map((a) => a.id), bolas: P.bolas.length } : { fase: g.fase() }; })()`);

const vistos = { abaixou: false, naMao: false, noAr: false, acerto: false, saindo: false };
const jogarAte = async (cond, teto = 400) => {
  for (let volta = 0; volta < teto; volta++) {
    const s = await estadoDoJogo();
    if (cond(s)) return s;
    if (s.fase !== 'rodada') { await p.waitForTimeout(400); const r = await falas('rodada'); if (r === 'escolha') return s; continue; }
    const eu = await atleta(s.eu);
    if (!eu.vivo) { await p.waitForTimeout(300); continue; }
    if (!eu.comBola && eu.fazendo <= 0) {
      await apertar().catch(() => {});
      if (!vistos.abaixou) { await p.waitForTimeout(200); await fotoDoJogo('3-abaixando'); vistos.abaixou = true; }
      await p.waitForFunction(`(() => { const P = ${G}.partida(); if (!P) return true; const a = P.atleta(${JSON.stringify(s.eu)}); return a.comBola || !a.vivo || P.fase !== 'jogando'; })()`, null, { timeout: 60000 }).catch(() => {});
      if (!vistos.naMao) { vistos.naMao = true; await p.waitForTimeout(300); await fotoDoJogo('4-com-a-bolinha'); }
      continue;
    }
    if (eu.comBola && eu.armando <= 0) {
      // mira no mais perto de lá, como quem joga
      const alvo = await p.evaluate(`(() => { const P = ${G}.partida(); const a = P.atleta(${JSON.stringify(s.eu)}); const v = P.vivosDo('eles').sort((x, y) => Math.hypot(x.x - a.x, x.z - a.z) - Math.hypot(y.x - a.x, y.z - a.z))[0]; return v ? { x: v.x, z: v.z, id: v.id } : null; })()`);
      if (!alvo) continue;
      await p.evaluate(([x, z]) => window.jogo.mirarJogador({ x, z }), [alvo.x, alvo.z]);
      await p.waitForFunction(`${B}.label.includes(${JSON.stringify(alvo.id === 'flynn' ? 'Flynn' : 'Rocco')})`, null, { timeout: 30000 }).catch(() => {});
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

// a primeira saída: espera alguém de lá levar, e fotografa indo para trás da linha
const primeiro = await jogarAte((s) => s.vivos && s.vivos.length < 4);
const saindo = await p.evaluate(`[...${G}.saindo.keys()]`);
ok(primeiro.vivos?.length < 4, `alguém levou (de pé: ${primeiro.vivos})`);
await p.waitForTimeout(1200);
await fotoDoJogo('6-saindo');
const fim1 = await jogarAte((s) => s.fase === 'intervalo' || (s.placar && s.placar.nos + s.placar.eles >= 1));
ok(fim1.placar && fim1.placar.nos + fim1.placar.eles >= 1, `a primeira rodada acabou (${JSON.stringify(fim1.placar)})`);
await p.waitForTimeout(600);
await foto('7-fim-da-rodada');
const fim = await jogarAte((s) => s.fase === 'fim');
ok(fim.fase === 'fim', `a partida acabou (${JSON.stringify(fim.placar)})`);
const ganhou = fim.placar && fim.placar.nos > fim.placar.eles;
ok(ganhou, 'contra o jeito parado, a dupla ganha');
await falas();
await foto('8-fim');
const mem = await p.evaluate(() => window.jogo.save?.data?.flags?.['natal-2026-guerra-no-campinho'] ?? window.jogo.flag?.('natal-2026-guerra-no-campinho'));
ok(!!mem, 'a memória "Guerra de neve no campinho"');

// ================================================= revanche: quem joga leva e passa o controle
await p.evaluate(`(() => { const g = ${G}; g.ajustes.jeitoDeles = null; })()`);
await escolher('Revanche!');
ok((await falas('rodada')) === 'rodada', 'a revanche começa');
const antes = await p.evaluate(() => window.jogo.playerId());
// o Flynn e o Rocco jogam bem; quem joga fica parado até levar
await p.waitForFunction(`(() => { const P = ${G}.partida(); return P && !P.atleta(${JSON.stringify(antes)}).vivo; })()`, null, { timeout: 200000 }).catch(() => {});
const levou = await p.evaluate(`(() => { const P = ${G}.partida(); return { vivo: P.atleta(${JSON.stringify(antes)}).vivo, par: P.atleta(window.jogo.companionId()).vivo }; })()`);
ok(!levou.vivo, 'parado, quem joga leva uma bolinha');
await p.waitForTimeout(300);
await foto('9-levou');
if (levou.par) {
  await p.waitForFunction(`window.jogo.playerId() !== ${JSON.stringify(antes)}`, null, { timeout: 30000 }).catch(() => {});
  const depois = await p.evaluate(() => window.jogo.playerId());
  ok(depois !== antes, `o controle passou para o par (${antes} → ${depois})`);
  await p.keyboard.press('KeyT');
  await p.waitForTimeout(600);
  ok((await p.evaluate(() => window.jogo.playerId())) === depois, 'o T não troca de volta durante a guerra');
  await p.waitForTimeout(1500);
  await foto('10-agora-e-com-voce');
}
// acaba logo: quem sobrou do lado de lá passa a não desviar
await p.evaluate(`(() => { const g = ${G}; for (const id of ['flynn', 'rocco']) g.cerebros.get(id).jeito = g.jeitos.parado; g.ajustes.jeitoDeles = g.jeitos.parado; })()`);
const fimR = await jogarAte((s) => s.fase === 'fim', 600);
ok(fimR.fase === 'fim', `a revanche acabou (${JSON.stringify(fimR.placar)})`);
await falas();

// ================================================= a volta
await escolher('Chega por hoje');
ok((await falas('fora')) === 'fora', 'chega por hoje: a guerra acaba');
await p.waitForTimeout(1500);
const volta = await p.evaluate(`(() => {
  const g = ${G}, j = window.jogo, w = j.current.world;
  const pega = (n) => w.root.children.find((o) => o.userData?.peca === n);
  const fl = pega('flynn'), ro = pega('rocco'), noel = pega('noel'), gina = pega('girafa');
  return { ativa: g.emJogo(), fl: [fl.position.x, fl.position.z], ro: [ro.position.x, ro.position.z], noel: [noel.position.x, noel.position.y, noel.position.z], gina: [gina.position.x, gina.position.z], placar: !!document.querySelector('.placar.show'), conv: g.convite.enabled, eu: j.playerPosition().x };
})()`);
ok(!volta.ativa && volta.conv && !volta.placar, 'o parque voltou a ser o parque (convite de volta, sem placar)');
ok(Math.hypot(volta.fl[0], volta.fl[1] - 8.8) < 6 && Math.hypot(volta.ro[0], volta.ro[1] - 8.8) < 6, `o Flynn e o Rocco de volta à corrida da árvore (${volta.fl.map((v) => v.toFixed(1))})`);
ok(volta.noel[1] < 0.05 && Math.hypot(volta.noel[0] - 3.2, volta.noel[2] - 5.2) < 1.5, 'o Noel de volta ao lado da árvore, de pé');
ok(Math.hypot(volta.gina[0] - 3.7, volta.gina[1] + 7.4) < 1.5, 'a Gina de volta na boca do campinho');
await foto('11-de-volta');
// os limites de sempre: dá para entrar na quadra (o frisbee volta)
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
