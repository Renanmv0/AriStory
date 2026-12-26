/**
 * OS PATINS DE GELO (`world/patinsDeGelo.ts`): o mesmo par, o outro modelo. No gelo o rig calça a bota de lâmina, no
 * chão seco as rodinhas de sempre.
 *
 * Mede: no rinque os dois de bota de lâmina (e nenhuma rodinha à vista), a lâmina pisando no gelo (nem enterrada nem
 * boiando), a pessoa mais baixa que de rodinha, a bota menor que a de rodinha, a perna inteira dentro da bota (o
 * fundo da perna acima da sola e a boca do cano passando a perna com folga), e fora do gelo as rodinhas de volta. Os
 * patins do Mano no gelo (a casquinha do lado de fora). E fotografa de perto, girando, os dois pares.
 *
 * Uso: node scripts/patinsDeGelo.mjs /caminho/prefixo   (CEL=1 no celular em pé)
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? './patinsDeGelo';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium';
const CEL = process.env.CEL === '1';

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const page = await browser.newPage(CEL
  ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }
  : { viewport: { width: 1100, height: 720 } });
const erros = [];
page.on('pageerror', (e) => erros.push('PAGEERROR: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') erros.push('CONSOLE: ' + m.text()); });
let falhas = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? '✓' : '✗'} ${msg}`);
  if (!cond) falhas++;
};

/** o rinque do Mano (o meio da praça de gelo) e um ponto de chão seco do parque */
const RINQUE = [13.8, 20.4];
const SECO = [-20, 1];

await page.goto(`${BASE}/?semNatal&cena=villa-lobos&em=${RINQUE.join(',')}&olhar=0.785`, { waitUntil: 'networkidle' });
await page.waitForTimeout(3000);
await page.evaluate(() => localStorage.removeItem('aristory.save.v1'));

const calcar = (id) => page.evaluate((id) => {
  const j = window.jogo;
  const par = window.aristoryItens[id];
  for (const q of ['ari', 'renan']) {
    for (const v of j.wearables(q)) if (v?.slot === 'pes') j.removeItem(v.id, q);
    j.equipWearable(par, q);
  }
}, id);

/** o que está calçado em cada um, e as medidas */
const medir = () => page.evaluate(() => {
  const j = window.jogo;
  const caixa = (o) => {
    const b = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] };
    o.updateWorldMatrix(true, true);
    o.traverse((n) => {
      if (!n.isMesh || !n.geometry) return;
      const p = n.geometry.attributes.position;
      const m = n.matrixWorld.elements;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const wx = m[0] * x + m[4] * y + m[8] * z + m[12];
        const wy = m[1] * x + m[5] * y + m[9] * z + m[13];
        const wz = m[2] * x + m[6] * y + m[10] * z + m[14];
        b.min[0] = Math.min(b.min[0], wx); b.max[0] = Math.max(b.max[0], wx);
        b.min[1] = Math.min(b.min[1], wy); b.max[1] = Math.max(b.max[1], wy);
        b.min[2] = Math.min(b.min[2], wz); b.max[2] = Math.max(b.max[2], wz);
      }
    });
    return b;
  };
  const deUm = (rig) => {
    const visiveis = [];
    rig.group.traverse((o) => {
      if (o.userData?.patins && o.visible) visiveis.push(o);
    });
    const gelo = visiveis.filter((o) => o.userData.patinsDeGelo);
    const rodas = visiveis.filter((o) => !o.userData.patinsDeGelo);
    const pe = visiveis[0];
    // a perna dentro da bota: o fundo da cápsula (no quadro do pivô) contra a sola, e o raio dela contra a boca do cano
    let pernaFundo = null;
    let pernaRaio = null;
    if (pe) {
      const pivo = pe.parent;
      const perna = pivo.children.find((c) => c.isMesh && c.geometry?.type === 'CapsuleGeometry');
      if (perna) {
        const { radius, height } = perna.geometry.parameters;
        pernaFundo = perna.position.y - height / 2 - radius; // no quadro do pivô
        pernaRaio = radius;
      }
    }
    const b = pe ? caixa(pe) : null;
    return {
      gelo: gelo.length,
      rodas: rodas.length,
      deGeloAgora: rig.patinsDeGeloAgora,
      // a sola da peça no quadro do pivô, e a escala (para voltar à escala nativa)
      peY: pe?.position.y ?? null,
      escala: pe?.scale.x ?? null,
      pernaFundo,
      pernaRaio,
      altura: b ? b.max[1] - b.min[1] : null,
      comprimento: b ? Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]) : null,
      fundoNoMundo: b ? b.min[1] : null,
      corpoY: rig.body.position.y,
    };
  };
  return { ari: deUm(j.player.rig), renan: deUm(j.parceiro.rig), derrapagem: j.player.derrapagem };
});

/** de perto, pela câmera de cena: os dois pés de quem, de quatro lados (frente, lado, costas, o outro lado) */
const fotoDePerto = async (nome, quem = 'player') => {
  for (const [k, ang] of [['frente', 0], ['lado', Math.PI / 2], ['costas', Math.PI], ['outro-lado', -Math.PI / 2]]) {
    await page.evaluate(([quem, ang]) => {
      const j = window.jogo;
      const rig = (quem === 'player' ? j.player : j.parceiro).rig;
      const V = rig.group.position.constructor;
      const pes = [];
      rig.group.traverse((o) => { if (o.userData?.patins && o.visible) pes.push(o.getWorldPosition(new V())); });
      const meio = pes.reduce((a, p) => a.add(p), new V()).multiplyScalar(1 / pes.length);
      meio.y += 0.16;
      // o ângulo conta a partir da frente de quem calça
      const giro = rig.group.rotation.y + ang;
      const de = new V(meio.x + Math.sin(giro) * 0.95, meio.y + 0.32, meio.z + Math.cos(giro) * 0.95);
      j.setCameraOmbro(de, meio, 40);
    }, [quem, ang]);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}-${nome}-${k}.png` });
  }
  await page.evaluate(() => window.jogo.setCameraOmbro(null));
  await page.waitForTimeout(300);
};

// ----------------------------------------------------- 1. no rinque, os patins da lojinha
await calcar('patins');
await page.waitForTimeout(1500);
const noGelo = await medir();
console.log('no gelo:', JSON.stringify(noGelo));
for (const q of ['ari', 'renan']) {
  const m = noGelo[q];
  ok(m.gelo === 2 && m.rodas === 0 && m.deGeloAgora, `${q}: no rinque, os dois pés de bota de lâmina e nenhuma rodinha à vista`);
  // a perna: o fundo dela acima de onde a bota começa por dentro (0,094 nativo), e o raio dela cabendo na boca (0,07)
  const fundoNaBota = (m.pernaFundo - m.peY) / m.escala;
  ok(fundoNaBota > 0.095, `${q}: o fundo da perna fica DENTRO da bota, acima da sola (a ${fundoNaBota.toFixed(3)} nativo; a bota começa em 0,094)`);
  ok(m.pernaRaio / m.escala < 0.068, `${q}: a perna (raio ${(m.pernaRaio / m.escala).toFixed(4)} nativo) passa na boca do cano (meia largura 0,075) com folga`);
}
ok(noGelo.derrapagem > 0.5, `o rinque é piso escorregadio (${noGelo.derrapagem.toFixed(2)})`);
await page.screenshot({ path: `${OUT}-rinque.png` });
await fotoDePerto('lojinha-ari', 'player');
await fotoDePerto('lojinha-renan', 'parceiro');

// ----------------------------------------------------- 2. fora do gelo, as rodinhas de volta
await page.goto(`${BASE}/?semNatal&cena=villa-lobos&em=${SECO.join(',')}&olhar=0.785`, { waitUntil: 'networkidle' });
await page.waitForTimeout(3000);
const noSeco = await medir();
console.log('no seco:', JSON.stringify(noSeco));
for (const q of ['ari', 'renan']) {
  const s = noSeco[q];
  const g = noGelo[q];
  ok(s.rodas === 2 && s.gelo === 0 && !s.deGeloAgora, `${q}: no chão seco, as rodinhas de volta`);
  ok(g.altura < s.altura * 0.95, `${q}: a bota de gelo é mais baixa que a de rodinha (${g.altura.toFixed(3)} contra ${s.altura.toFixed(3)} m)`);
  ok(g.comprimento < s.comprimento, `${q}: e mais curta (${g.comprimento.toFixed(3)} contra ${s.comprimento.toFixed(3)} m)`);
  ok(g.corpoY < s.corpoY - 0.02, `${q}: de lâmina a pessoa sobe menos (corpo a ${g.corpoY.toFixed(3)} contra ${s.corpoY.toFixed(3)})`);
  ok(Math.abs(s.fundoNoMundo) < 0.02, `${q}: a rodinha pisa no chão (${s.fundoNoMundo.toFixed(3)})`);
}
await page.screenshot({ path: `${OUT}-seco.png` });
await fotoDePerto('rodinha-ari', 'player');

// ----------------------------------------------------- 3. os patins do Mano, no gelo
await page.goto(`${BASE}/?semNatal&cena=villa-lobos&em=${RINQUE.join(',')}&olhar=0.785`, { waitUntil: 'networkidle' });
await page.waitForTimeout(3000);
await calcar('patins-mano');
await page.waitForTimeout(1500);
const mano = await medir();
ok(mano.ari.gelo === 2 && mano.renan.gelo === 2, 'os patins do Mano: de bota de lâmina no rinque');
// a lâmina pisa no gelo: o fundo dela perto do chão do rinque (o mesmo nos dois)
ok(Math.abs(mano.ari.fundoNoMundo - noGelo.ari.fundoNoMundo) < 0.01, `a lâmina na mesma altura nos dois pares (${mano.ari.fundoNoMundo.toFixed(3)})`);
ok(Math.abs(noGelo.ari.fundoNoMundo) < 0.03, `a lâmina pisa no gelo (o fundo dela a ${noGelo.ari.fundoNoMundo.toFixed(3)} do chão)`);
await fotoDePerto('mano-ari', 'player');
await fotoDePerto('mano-renan', 'parceiro');
await page.evaluate(() => window.jogo.iso.setViewSize(4.2));
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}-mano-dupla.png` });

// ----------------------------------------------------- 4. andando no gelo
await page.keyboard.down('KeyD');
for (let i = 0; i < 3; i++) {
  await page.waitForTimeout(450);
  await page.evaluate(() => window.jogo.iso.setViewSize(3.6));
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}-patinando-${i}.png` });
}
await page.keyboard.up('KeyD');

console.log(erros.length ? erros.join('\n') : 'console limpo');
if (erros.length) falhas++;
console.log(falhas ? `${falhas} falha(s)` : 'tudo certo');
await browser.close();
process.exit(falhas ? 1 : 0);
