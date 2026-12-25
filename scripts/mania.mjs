/**
 * O Mania de Churrasco: a porta de serviço do clube e o restaurante por dentro.
 *
 * O que este teste guarda:
 * - a porta de serviço fica na parede do FUNDO do restaurante, escondida, como
 *   o Renan pediu. A parede do fundo é ponto cego da câmera isométrica (o
 *   prédio tem 5,5 e a 34° engole quase 4 m atrás de si) e AQUI ISSO É A
 *   GRAÇA: a porta é para ser descoberta girando a câmera ou dando a volta;
 * - o prédio fica SÓLIDO o tempo todo, inclusive com a dupla atrás dele. Já
 *   existiu aqui um prédio que ficava translúcido nessa hora, e o Renan cortou:
 *   entregava o segredo. Esta asserção existe para ninguém trazer de volta;
 * - entrar leva para a cena nova, e a conversa da descoberta acontece uma vez;
 * - o restaurante tem as DUAS salas: a cozinha (grelha, fogão, pia, bancadas) e
 *   o salão (mesas e bar), com o balcão de passagem entre elas;
 * - o balcão de passagem SEGURA: cozinha e salão são separados de verdade, e só
 *   se atravessa pelo vão de serviço. É a peça em que o minijogo vai pendurar;
 * - a porta de volta devolve a dupla para o lado de fora, no clube.
 *
 * Uso: node scripts/mania.mjs /caminho/prefixo
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? './mania';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1250, height: 900 } });
const erros = [];
page.on('pageerror', (e) => erros.push('PAGEERROR: ' + e.message));

await page.goto(`${BASE}/?semNatal&cena=clube`, { waitUntil: 'networkidle' });
await page.waitForTimeout(2600);
await page.evaluate(() => localStorage.removeItem('aristory.save.v1'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(3400);

const cena = () => page.evaluate(() => window.jogo.current?.def?.id ?? null);
const onde = () =>
  page.evaluate(() => [
    +window.jogo.player.object.position.x.toFixed(2),
    +window.jogo.player.object.position.z.toFixed(2),
  ]);

/**
 * Larga a dupla num ponto e empurra para o lado pedido ATÉ ELA PARAR: ou
 * porque `chegou(pos)` (atravessou), ou porque esbarrou em alguma coisa e não
 * sai do lugar há 1,5 s, ou porque passou de `maxSegundos`.
 *
 * NÃO É POR TEMPO FIXO, e já foi. O passo do jogo é limitado a 1/20 s, então
 * no Chromium sem placa de vídeo (a 2 quadros por segundo) a dupla anda bem
 * menos por segundo de relógio que no celular — com 4 s fixos ela nem
 * chegava ao balcão, e o "o balcão segura" passava sem ela ter encostado
 * nele. Andando até parar, o teste vale em qualquer máquina.
 */
const empurrar = async (x, z, teclas, chegou, maxSegundos = 40) => {
  await page.evaluate(([px, pz]) => window.jogo.debugPlace(px, pz, 0), [x, z]);
  await page.waitForTimeout(600);
  for (const t of teclas) await page.keyboard.down(t);
  const inicio = Date.now();
  let ultimo = await onde();
  let paradoDesde = Date.now();
  while (Date.now() - inicio < maxSegundos * 1000) {
    await page.waitForTimeout(500);
    const agora = await onde();
    if (chegou(agora)) break;
    if (Math.hypot(agora[0] - ultimo[0], agora[1] - ultimo[1]) > 0.02) {
      ultimo = agora;
      paradoDesde = Date.now();
    } else if (Date.now() - paradoDesde > 1500) {
      break;
    }
  }
  for (const t of teclas) await page.keyboard.up(t);
  await page.waitForTimeout(300);
  return onde();
};

/** vence o diálogo que estiver aberto */
const venceAFala = async (voltas = 16) => {
  const ditas = [];
  for (let i = 0; i < voltas; i++) {
    if (!(await page.locator('.dialogue.show').count())) break;
    const t = await page.locator('.dialogue .text').textContent().catch(() => '');
    if (t) ditas.push(t);
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(650);
  }
  return ditas;
};

/**
 * A menor opacidade de qualquer malha do prédio do restaurante.
 *
 * Ficam de fora o que é transparente DE PROPÓSITO desde a reforma: o vidro
 * das janelas (`userData.vidro`) e a luz pintada e a fumaça (`semSombra`).
 * O que o teste guarda é a parede não desbotar — e é ela que conta.
 */
const opacidadeDoPredio = () =>
  page.evaluate(() => {
    let predio = null;
    window.jogo.scene.traverse((o) => {
      if (!predio && o.userData?.peca === 'restaurante-do-clube') predio = o;
    });
    if (!predio) return null;
    let op = 1;
    predio.traverse((o) => {
      if (o.isMesh && o.material && !o.userData.vidro && !o.userData.semSombra) {
        op = Math.min(op, o.material.opacity ?? 1);
      }
    });
    return +op.toFixed(2);
  });

// ------------------------------------------- 1. achar a porta e entrar
// o prédio é sólido de longe E com a dupla atrás dele: o esconderijo é o ponto
await page.evaluate(() => window.jogo.debugPlace(0, 6, 0));
await page.waitForTimeout(1600);
const opacidadeLonge = await opacidadeDoPredio();

await page.evaluate(() => window.jogo.debugPlace(-14.6, -18.9, Math.PI));
await page.waitForTimeout(1800);
const opacidadeAtras = await opacidadeDoPredio();
const promptDaPorta = await page.locator('.prompt .label').textContent().catch(() => '');
await page.screenshot({ path: `${OUT}-porta.png` });

await page.keyboard.press('KeyE');
await page.waitForTimeout(900);
const descoberta = await venceAFala();
await page.waitForTimeout(2600);
const cenaDepois = await cena();
await page.screenshot({ path: `${OUT}-dentro.png` });

// -------------------------------------- 2. o que existe dentro do salão
const inventario = await page.evaluate(() => {
  const contar = (nome) => {
    let n = 0;
    window.jogo.scene.traverse((o) => {
      if (o.userData?.peca === nome) n += 1;
    });
    return n;
  };
  return {
    churrasqueira: contar('churrasqueira'),
    fogao: contar('fogao-industrial'),
    pia: contar('pia-industrial'),
    bancadas: contar('bancada-inox'),
    passagem: contar('balcao-de-passagem'),
    bebidas: contar('estante-de-bebidas'),
    colisores: window.jogo.current.world.colliders.length,
  };
});

// ------------------------------- 3. o balcão separa a cozinha do salão
/**
 * Do salão, andando para o fundo em cima do balcão de passagem, ninguém
 * atravessa: o balcão vai de `x = -11,5` a `-2` em `z = -2`. Pelo vão de
 * serviço (`x` entre -2 e 0), a mesma caminhada passa.
 */
// as duas caminhadas param ao entrar na cozinha (z < -2,7) ou ao esbarrar.
// Antes eram 4 s e 9 s cravados — e com 5 s o teste já tinha acusado um vão
// fechado que estava aberto: a dupla só não tinha chegado ainda
const naCozinha = ([, pz]) => pz < -2.7;
const noBalcao = await empurrar(-7, 1.4, ['KeyW', 'KeyD'], naCozinha);
const peloVao = await empurrar(-0.9, 1.4, ['KeyW', 'KeyD'], naCozinha);
await page.screenshot({ path: `${OUT}-cozinha.png` });

// ------------------------------------------------- 4. a porta de volta
await page.evaluate(() => window.jogo.debugPlace(-10.4, -5, -Math.PI / 2));
await page.waitForTimeout(1200);
const promptDeVolta = await page.locator('.prompt .label').textContent().catch(() => '');
await page.keyboard.press('KeyE');
await page.waitForTimeout(3000);
const cenaDeVolta = await cena();
const ondeVoltou = await onde();

const noDiario = await page.evaluate(() =>
  (JSON.parse(localStorage.getItem('aristory.save.v1') ?? '{}').memories ?? [])
    .some((m) => m.id === 'porta-dos-fundos'),
);

// ------------------------------------------------------------------ relatório
console.log('0. prédio · opacidade longe:', opacidadeLonge, '· atrás dele:', opacidadeAtras);
console.log('1. prompt da porta:', JSON.stringify(promptDaPorta), '· cena depois:', cenaDepois);
for (const f of descoberta) console.log('   ', f);
console.log('2. dentro:', JSON.stringify(inventario));
console.log('3. balcão segura em', JSON.stringify(noBalcao),
  '· pelo vão passa para', JSON.stringify(peloVao));
console.log('4. volta:', JSON.stringify(promptDeVolta), '→', cenaDeVolta, JSON.stringify(ondeVoltou));
console.log('   memória da porta no diário:', noDiario);
console.log(erros.length ? 'ERROS:\n' + erros.join('\n') : 'sem erros');

const problemas = [];
if (erros.length) problemas.push('erros de console');
if (!/fundos/i.test(promptDaPorta ?? '')) problemas.push('o prompt da porta de serviço não apareceu');
if (opacidadeLonge !== 1) problemas.push(`o prédio não está sólido de longe (${opacidadeLonge})`);
if (opacidadeAtras !== 1) {
  problemas.push(`o prédio ficou translúcido com a dupla atrás dele (${opacidadeAtras}) — ` +
    'a porta dos fundos é para ser descoberta jogando, não entregue por um efeito');
}
if (cenaDepois !== 'mania-de-churrasco') problemas.push(`a porta não levou para dentro (caiu em ${cenaDepois})`);
if (!descoberta.length) problemas.push('a conversa da descoberta não aconteceu');
if (inventario.churrasqueira !== 1) problemas.push('a churrasqueira não está na cozinha');
if (inventario.fogao !== 1) problemas.push('o fogão não está na cozinha');
if (inventario.pia !== 1) problemas.push('a pia não está na cozinha');
if (inventario.bancadas < 2) problemas.push('faltam bancadas na cozinha');
if (inventario.passagem < 3) problemas.push('faltam trechos de balcão (passagem, lateral e bar)');
if (inventario.bebidas !== 1) problemas.push('o bar não tem a estante de bebidas');
// o balcão está em z = -2 e tem 0,5 de meia-espessura; o corpo tem 0,42 de raio
if (noBalcao[1] < -1.1) problemas.push(`o balcão de passagem deixou passar (foi até z ${noBalcao[1]})`);
// e ela tem que ter CHEGADO nele: parada longe do balcão, o "segura" não prova nada
if (noBalcao[1] > -0.9) problemas.push(`a dupla nem chegou ao balcão de passagem (parou em z ${noBalcao[1]})`);
if (peloVao[1] > -2.6) problemas.push(`o vão de serviço não deixa entrar na cozinha (parou em z ${peloVao[1]})`);
if (!/clube/i.test(promptDeVolta ?? '')) problemas.push('o prompt de voltar pro clube não apareceu');
if (cenaDeVolta !== 'clube') problemas.push(`a volta não levou para o clube (caiu em ${cenaDeVolta})`);
// a entrada 'dos-fundos-do-restaurante' devolve a dupla atrás do prédio, não na frente
if (cenaDeVolta === 'clube' && ondeVoltou[1] > -17)
  problemas.push(`a volta não caiu atrás do restaurante (z ${ondeVoltou[1]})`);
if (!noDiario) problemas.push('a memória da porta dos fundos não entrou no diário');

await browser.close();
if (problemas.length) {
  console.log('FALHOU:\n- ' + problemas.join('\n- '));
  process.exit(1);
}
process.exit(0);
