// A beira do rio do Villa-Lobos (`world/beiraDoRio.ts`, NATAL.md §5.12): a margem torta e a passarela, que ficam o
// ano inteiro. Mede por onde a dupla ANDA, varrendo o mapa (o navegador do teste roda a poucos quadros, e andar de
// verdade não cobre a beira inteira):
//  - COM ÁGUA (o jogo de sempre, e o Natal antes do dia 25 e depois dele): nenhum ponto pisável dentro do rio fora da
//    passarela; a passarela alcançável pelo gramado (e de volta); as pontas e os vãos das escadas fechados;
//  - CONGELADO (o dia 25): o gelo alcançável pelas duas escadas, e nada além das cordas de bandeirinhas (norte e sul).
// E as fotos: a isométrica girada (Q e R) e no celular em pé.
//
// node scripts/beiraDoRio.mjs /tmp/br     (SO=agua|gelo|fotos; CEL=1 só as fotos no celular)
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = process.argv[2] ?? '/tmp/beira-do-rio';
await mkdir(OUT, { recursive: true });
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const SO = (process.env.SO ?? 'agua,gelo,fotos').split(',');
const CEL = process.env.CEL === '1';
const SAVE = 'aristory.save.v1.natal-2026';

const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const p = await browser.newPage(CEL
  ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }
  : { viewport: { width: 1150, height: 820 } });
const erros = [];
p.on('pageerror', (e) => erros.push(e.message));
let falhas = 0;
const ok = (c, msg) => { console.log(`${c ? '✓' : '✗'} ${msg}`); if (!c) falhas++; };

const abrir = async (q) => {
  if (p.url().startsWith(BASE)) await p.evaluate((k) => localStorage.removeItem(k), SAVE);
  await p.goto(new URL(q, BASE).href, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.jogo?.current && !window.jogo.transitioning);
  await p.waitForTimeout(1200);
};

/** o mapa de onde se anda, varrido a partir da borda leste (o meio do parque), com o raio da dupla */
const varrer = () => p.evaluate(() => {
  const w = window.jogo.current.world;
  const cols = w.colliders, bd = w.bounds, R = 0.42;
  const encosta = (x, z) => {
    if (x < bd.minX + R || x > bd.maxX - R || z < bd.minZ + R || z > bd.maxZ - R) return true;
    for (const k of cols) {
      if (k.kind === 'circle') { if (Math.hypot(x - k.x, z - k.z) < R + k.r) return true; continue; }
      const cs = Math.cos(-k.rot), sn = Math.sin(-k.rot), rx = x - k.x, rz = z - k.z;
      const lx = rx * cs - rz * sn, lz = rx * sn + rz * cs;
      const dx = lx - Math.max(-k.hw, Math.min(k.hw, lx)), dz = lz - Math.max(-k.hd, Math.min(k.hd, lz));
      if (dx * dx + dz * dz < R * R) return true;
    }
    return false;
  };
  // só os colisores da faixa da beira contam no laço (o mapa inteiro tem centenas)
  const X0 = -78, X1 = -40, Z0 = -16, Z1 = 34, S = 0.2;
  const perto = cols.filter((k) => k.x > X0 - 8 && k.x < X1 + 8 && k.z > Z0 - 8 && k.z < Z1 + 8);
  const cols0 = cols; w.colliders = perto;
  const NX = Math.round((X1 - X0) / S), NZ = Math.round((Z1 - Z0) / S);
  const livre = new Uint8Array(NX * NZ), vis = new Uint8Array(NX * NZ);
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) livre[i * NZ + j] = encosta(X0 + i * S, Z0 + j * S) ? 0 : 1;
  w.colliders = cols0;
  const fila = [];
  for (let j = 0; j < NZ; j++) { const k = (NX - 1) * NZ + j; if (livre[k]) { vis[k] = 1; fila.push(k); } }
  while (fila.length) {
    const k = fila.pop(); const i = Math.floor(k / NZ), j = k % NZ;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + a, jj = j + b;
      if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue;
      const kk = ii * NZ + jj;
      if (livre[kk] && !vis[kk]) { vis[kk] = 1; fila.push(kk); }
    }
  }
  const pontos = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) if (vis[i * NZ + j]) pontos.push([+(X0 + i * S).toFixed(2), +(Z0 + j * S).toFixed(2)]);
  return pontos;
});

// as contas de `world/beiraDoRio.ts`, repetidas aqui de propósito (o teste confere a peça contra a regra)
const beira = (z) => -59 + 0.42 * Math.sin(z * 0.19 + 1.1) + 0.22 * Math.sin(z * 0.47 + 2.3) + 0.1 * Math.sin(z * 1.13 + 0.4);
const DECK = { x: -59.3, meia: 1.1, z0: -9, z1: 24 };
const noDeck = (x, z) => Math.abs(x - DECK.x) <= DECK.meia + 0.05 && z >= DECK.z0 - 0.05 && z <= DECK.z1 + 0.05;
const ESCADAS = [1.5, 16];
const alcanca = (pts, x, z, raio = 0.5) => pts.some(([a, b]) => Math.hypot(a - x, b - z) <= raio);

if (SO.includes('agua')) {
  for (const q of ['?semNatal&cena=villa-lobos', '?natal&ate=ceia&cena=villa-lobos', '?natal&ate=fim&cena=villa-lobos']) {
    await abrir(q);
    const pts = await varrer();
    const naAgua = pts.filter(([x, z]) => x < beira(z) - 0.3 && !noDeck(x, z));
    ok(naAgua.length === 0, `${q}: nenhum ponto pisável dentro do rio fora da passarela (${naAgua.length}${naAgua.length ? ': ' + JSON.stringify(naAgua.slice(0, 5)) : ''})`);
    const deck = pts.filter(([x, z]) => noDeck(x, z));
    ok(alcanca(pts, DECK.x, 5) && alcanca(pts, DECK.x, -8) && alcanca(pts, DECK.x, 23), `${q}: a passarela alcançável de ponta a ponta (${deck.length} pontos nela)`);
    // nada passa do guarda-corpo para o lado da água, nem nos vãos das escadas (com água, eles fecham)
    const alemDoCorrimao = pts.filter(([x, z]) => z > DECK.z0 && z < DECK.z1 && x < DECK.x - DECK.meia - 0.05);
    ok(alemDoCorrimao.length === 0, `${q}: nada além do guarda-corpo, nem nos vãos das escadas (${alemDoCorrimao.length})`);
  }
}

if (SO.includes('gelo')) {
  const q = '?natal&ate=dia&cena=villa-lobos';
  await abrir(q);
  const pts = await varrer();
  const noGelo = pts.filter(([x, z]) => x < beira(z) - 0.3 && !noDeck(x, z));
  ok(noGelo.length > 1000, `no dia 25 o gelo do rio é pisável (${noGelo.length} pontos)`);
  for (const ez of ESCADAS) ok(alcanca(pts, DECK.x - DECK.meia - 0.6, ez, 0.5), `no dia 25 a escada de z ${ez} desce até o gelo`);
  ok(alcanca(pts, -66, 5) && alcanca(pts, -72, 20), 'no dia 25 o meio e a outra margem do rio alcançáveis');
  const fora = noGelo.filter(([, z]) => z < -7.6 || z > 26.6);
  ok(fora.length === 0, `no dia 25 nada além das cordas do norte e do sul (${fora.length}${fora.length ? ': ' + JSON.stringify(fora.slice(0, 5)) : ''})`);
  // onde se faz bolinha de neve (`naNeve` das bolinhas): a areia nevada e o gramado sim; a passarela, o gelo do rio,
  // a pista de curling e o assoalho da cabana não
  const neve = await p.evaluate(([b10]) => {
    const b = window.jogo.current.world.root.userData.bolinhasDeNeve;
    return { areia: b.naNeve(b10 + 1.2, 10), gramado: b.naNeve(-47, 12), passarela: b.naNeve(-59.3, 5), gelo: b.naNeve(-66, 5), pista: b.naNeve(-52.2, 15), cabana: b.naNeve(-49.2, -3.5) };
  }, [beira(10)]);
  ok(neve.areia && neve.gramado && !neve.passarela && !neve.gelo && !neve.pista && !neve.cabana, `bolinha de neve na areia e no gramado, e não na passarela, no gelo, na pista nem na cabana (${JSON.stringify(neve)})`);
}

if (SO.includes('fotos')) {
  const sufixo = CEL ? '-cel' : '';
  for (const [nome, q] of [['agua', '?semNatal&cena=villa-lobos&em=-52,2&zoom=20'], ['natal', '?natal&ate=dia&cena=villa-lobos&em=-52,2&zoom=20']]) {
    await abrir(q);
    await p.screenshot({ path: `${OUT}/${nome}-iso${sufixo}.png` });
    for (const [giro, tecla] of [['q', 'KeyQ'], ['r', 'KeyR']]) {
      await p.keyboard.press(tecla);
      await p.waitForTimeout(1600);
      await p.screenshot({ path: `${OUT}/${nome}-giro-${giro}${sufixo}.png` });
      await p.keyboard.press(tecla === 'KeyQ' ? 'KeyR' : 'KeyQ');
      await p.waitForTimeout(1200);
    }
  }
  // o canto de trás da boutique, onde a sebe fecha o ponto cego
  await abrir('?semNatal&cena=villa-lobos&em=-50,-9&zoom=20');
  await p.screenshot({ path: `${OUT}/sebe${sufixo}.png` });
}

ok(erros.length === 0, `sem erros na página (${erros.slice(0, 2).join(' | ')})`);
await browser.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
