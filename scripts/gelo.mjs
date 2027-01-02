/**
 * A PRAÇA DE GELO do quiosque do Mano, no Villa-Lobos.
 *
 * Duas coisas para conferir aqui, e as duas precisam de olho na foto:
 *
 *  1. A ARENA ESTÁ LIVRE. O quiosque foi para a ponta de -Z e as quatro
 *     mesinhas ficam nos quadrantes da frente. Se alguma peça voltar para o
 *     meio, a praça deixa de ser praça.
 *  2. O GUARDA-SOL NÃO TAPA A MESA. Ele é baixo (2,05 no topo) exatamente por
 *     isso: a câmera olha em 34°, e lona alta come o tampo e a cadeira de quem
 *     está atrás dela.
 *
 * O que dá para medir sem olho, o teste mede: as peças que têm que estar na
 * cena, e o console limpo.
 *
 * Uso: node scripts/gelo.mjs /caminho/prefixo
 */
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? './gelo';
const BASE = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 820 } });
const erros = [];
page.on('pageerror', (e) => erros.push('PAGEERROR: ' + e.message));

const poses = [
  // a praça inteira, no enquadramento com que o jogo nasce
  ['toda', 'em=13.8,20.4&olhar=3.14'],
  // de quem entra pelo vão da borda, vindo do portão do parque
  ['entrada', 'em=13.8,26&olhar=3.14'],
  // de perto: a mesinha, o boneco de neve e o cristal
  ['mesas', 'em=16.6,23.8&olhar=3.14&zoom=7'],
];
for (const [nome, query] of poses) {
  await page.goto(`${BASE}/?semNatal&cena=villa-lobos&${query}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${OUT}-${nome}.png` });
  // uma volta de câmera: o lado de trás das peças só aparece girando
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}-${nome}-giro.png` });
}

/** quantas cópias de cada peça a cena montou */
const contagem = await page.evaluate(() => {
  const conta = {};
  window.jogo.scene.traverse((o) => {
    const p = o.userData?.peca;
    if (p) conta[p] = (conta[p] ?? 0) + 1;
    // as cadeirinhas entram na mesa sem etiqueta (a fundir() junta o ferro
    // delas com o da mesa): quem as marca é o `userData.cadeirinha`
    if (o.userData?.cadeirinha) conta.cadeirinha = (conta.cadeirinha ?? 0) + 1;
  });
  return conta;
});

const ESPERADO = {
  sorveteria: 1,
  'mesa-de-sorveteria': 4,
  // duas por mesinha
  cadeirinha: 8,
  'poste-de-gelo': 3,
  'boneco-de-neve': 1,
  'cristal-de-gelo': 4,
  // um banco de neve só, dando a volta (o vão da porta fica no meio da frente)
  'borda-de-gelo': 1,
};
for (const [peca, quantas] of Object.entries(ESPERADO)) {
  if ((contagem[peca] ?? 0) !== quantas) {
    erros.push(`${peca}: esperava ${quantas}, achei ${contagem[peca] ?? 0}`);
  }
}

console.log('peças:', Object.entries(ESPERADO).map(([p]) => `${p}=${contagem[p] ?? 0}`).join(' · '));

/* ==================================================================== *
 *                    2. A MESINHA: sentar, pedir e comer
 *
 * O que este pedaço prova, e nenhuma foto provaria sozinha:
 *  - o prompt da mesinha existe e senta os dois (os dois ficam `riding`);
 *  - o Mano SAI DO POSTO e vai até a mesa (a distância dele ao posto passa
 *    de 2 em algum momento);
 *  - ele volta com a BANDEJA visível — é a viagem de ida e volta ao quiosque;
 *  - as duas casquinhas terminam UMA EM CADA MÃO, e a memória entra;
 *  - e ele VOLTA para o posto no fim. Largar o bicho na mesa seria pior do
 *    que não ter serviço de mesa nenhum: a coleira dele é menor que o passo
 *    do cérebro, então ele ficaria plantado ali para sempre.
 * ==================================================================== */

/** tem que bater com o `MANO` da cena */
const POSTO = { x: 14.7, z: 17.8 };
/** a mesinha da frente, à direita — a que fica mais perto da entrada */
const MESA = { x: 16.6, z: 23.8 };

const oMano = () => page.evaluate(() => {
  let m = null;
  window.jogo.scene.traverse((o) => {
    if (!m && o.userData?.peca === 'mano') m = o;
  });
  if (!m) return null;
  const bandeja = m.getObjectByName('bandeja-do-mano');
  return { x: m.position.x, z: m.position.z, giro: m.rotation.y, bandeja: !!bandeja?.visible };
});

await page.goto(`${BASE}/?semNatal&cena=villa-lobos`, { waitUntil: 'networkidle' });
await page.waitForTimeout(2400);
await page.evaluate(() => localStorage.removeItem('aristory.save.v1'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(3200);
// o áudio só acorda no primeiro clique, e sem isso a cena roda muda
await page.mouse.click(600, 400);
await page.waitForTimeout(500);

await page.evaluate(
  ([x, z]) => window.jogo.debugPlace(x, z, Math.PI),
  [MESA.x, MESA.z + 1.7],
);
await page.waitForTimeout(1000);
const promptDaMesa = await page.locator('.prompt.show .label').textContent().catch(() => null);

await page.keyboard.press('KeyE');
await page.waitForTimeout(1600);
const sentaram = await page.evaluate(() => window.jogo.player.riding && window.jogo.parceiro.riding);
await page.screenshot({ path: `${OUT}-sentados.png` });

/**
 * A cutscene inteira, tecla a tecla, AMOSTRANDO O MANO a cada volta.
 *
 * A escolha do pedido é o segundo botão ("O que o Mano escolher"): é o caminho
 * que exercita os dois sabores novos, chocolate e limão. A seta anda uma vez para a direita
 * e o E confirma.
 */
let longeDoPosto = 0;
let viuBandeja = false;
let escolheu = false;
let fotografou = false;
let comendo = false;
/**
 * SÃO MUITAS VOLTAS de propósito. A cutscene tem quatro viagens do Mano (ele
 * vem, volta ao quiosque, vem de novo, volta ao posto) e no Chromium por
 * software o tempo de jogo corre a um terço do relógio: em menos que isto a
 * foto pega o pinguim no meio do caminho e a entrega nunca acontece.
 */
// 800 VOLTAS (eram 200): o parque ficou mais pesado para o renderizador por
// software, o tempo de jogo passou a correr a ~15% do relógio, e com 200 a
// entrega nunca chegava — o teste acusava a dupla travada com a cena no
// meio. O laço sai sozinho quando a dupla levanta.
for (let i = 0; i < 800; i++) {
  const m = await oMano();
  if (m) {
    longeDoPosto = Math.max(longeDoPosto, Math.hypot(m.x - POSTO.x, m.z - POSTO.z));
    if (m.bandeja) viuBandeja = true;
    if (m.bandeja && !fotografou) {
      fotografou = true;
      await page.screenshot({ path: `${OUT}-bandeja.png` });
    }
  }
  // a foto do momento em que os dois estão comendo: sentados E com casquinha
  if (!comendo && (await page.evaluate(() => window.jogo.player.riding && !!window.jogo.getActiveHandItem('ari')))) {
    comendo = true;
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}-comendo.png` });
  }
  if (!escolheu && (await page.locator('.escolhas.show button').count()) > 0) {
    escolheu = true;
    await page.screenshot({ path: `${OUT}-pedido.png` });
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(250);
  }
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(450);
  if (i > 40 && !(await page.evaluate(() => window.jogo.player.locked))) break;
}
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}-em-pe.png` });

const fim = await page.evaluate(() => ({
  maoDoAri: window.jogo.getActiveHandItem('ari')?.id ?? null,
  maoDoRenan: window.jogo.getActiveHandItem('renan')?.id ?? null,
  memorias: (JSON.parse(localStorage.getItem('aristory.save.v1') ?? '{}').memories ?? []).map((m) => m.id),
}));
/**
 * A VOLTA DELE AO POSTO é assíncrona de propósito — a cena não espera o Mano
 * para deixar os dois comerem —, então o teste espera aqui. São 6 unidades a
 * 1,45 por segundo de jogo, e o relógio de jogo corre a um terço do de parede
 * neste renderizador: daí os 30 s de paciência.
 */
let distanciaDoPosto = 99;
for (let i = 0; i < 90; i++) {
  const m = await oMano();
  distanciaDoPosto = m ? Math.hypot(m.x - POSTO.x, m.z - POSTO.z) : 99;
  if (distanciaDoPosto < 0.5) break;
  await page.waitForTimeout(1000);
}

if (promptDaMesa !== 'Sentar na mesinha') erros.push(`prompt da mesinha: "${promptDaMesa}"`);
if (!sentaram) erros.push('os dois não sentaram na mesinha');
if (!escolheu) erros.push('a escolha do pedido não apareceu');
if (longeDoPosto < 2) erros.push(`o Mano não saiu do posto (máximo ${longeDoPosto.toFixed(2)})`);
if (!viuBandeja) erros.push('a bandeja nunca apareceu — ele não foi buscar');
if (!fim.maoDoAri?.startsWith('sorvete')) erros.push(`mão do Ari: ${fim.maoDoAri}`);
if (!fim.maoDoRenan?.startsWith('sorvete')) erros.push(`mão do Renan: ${fim.maoDoRenan}`);
if (!comendo) erros.push('a foto de comer sentado não saiu — ninguém comeu na mesa');
if (!fim.memorias.includes('mesinha-do-gelo')) erros.push('a memória do serviço de mesa não entrou');
if (distanciaDoPosto > 0.6) erros.push(`o Mano não voltou pro posto (ficou a ${distanciaDoPosto.toFixed(2)})`);

console.log('mesinha:', promptDaMesa, '· sentaram:', sentaram, '· pedido escolhido:', escolheu);
console.log('  o Mano foi até', longeDoPosto.toFixed(2), 'do posto · bandeja:', viuBandeja,
  '· voltou a', distanciaDoPosto.toFixed(2));
console.log('  nas mãos:', fim.maoDoAri, '+', fim.maoDoRenan, '· memórias:', fim.memorias.join(', '));

/* ==================================================================== *
 *                        3. O GELO ESCORREGA
 *
 * A medida é o DESLIZE DEPOIS DE SOLTAR A TECLA: empurra por um tempo fixo,
 * solta, e mede o quanto a dupla ainda anda sozinha. No gelo tem que ser
 * vários múltiplos do que anda na grama — na grama o atrito para a pessoa em
 * um quarto de segundo.
 * ==================================================================== */

/**
 * ESPERA EM TEMPO DE JOGO. O navegador do teste chegou a rodar o jogo a 5% do
 * relógio de parede (o parque ficou mais pesado e a máquina mais lenta): um
 * empurrão de 2,4 s de parede virava um décimo de segundo de jogo, a dupla
 * mal saía do lugar no gelo e o teste acusava "o gelo não escorrega" — na
 * versão antiga e na nova, com o mesmo número. Esperando pelo relógio do
 * jogo, a medida é da física, seja qual for a velocidade da máquina.
 */
const esperarJogo = async (segundos) => {
  const t0 = await page.evaluate(() => window.jogo.elapsed);
  for (let i = 0; i < 1500 && (await page.evaluate(() => window.jogo.elapsed)) - t0 < segundos; i++) {
    await page.waitForTimeout(200);
  }
};

const onde = () => page.evaluate(() => {
  const p = window.jogo.playerPosition();
  return [p.x, p.z, window.jogo.player.derrapagem];
});

/**
 * Empurra por um tempo fixo, solta, e mede o quanto a dupla ainda anda sozinha.
 *
 * O EMPURRÃO É LONGO (3 s de relógio, cerca de 1 s de jogo) porque no gelo a
 * aceleração é 28% da de terra firme: com um toque curto os dois mal saem do
 * lugar e a medida compararia velocidades diferentes em vez de atritos.
 *
 * A TECLA É `S`, que na câmera padrão empurra na diagonal `+X/+Z`. Os dois
 * pontos de partida foram escolhidos com pista livre nessa direção: no gelo,
 * do canto de trás até o meio do rinque, entre as quatro mesinhas; na grama, o
 * meio do campinho de frisbee, que é a maior área vazia do parque.
 */
const medirDeslize = async (x, z) => {
  await page.evaluate(([px, pz]) => window.jogo.debugPlace(px, pz, Math.PI), [x, z]);
  await page.waitForTimeout(2200);
  await page.keyboard.down('KeyS');
  /*
   * 0,8 s DE JOGO DE EMPURRÃO, e 0,2 de medida: a conta com que o teste foi
   * calibrado (2,4 s de parede quando o jogo rodava a um terço). Mais que
   * isso, a dupla de patins chega na mesinha de (16,6; 23,8), que fica bem na
   * diagonal da corrida, e a medida pega a batida em vez da velocidade.
   */
  await esperarJogo(0.8);
  // a velocidade de cruzeiro, medida com a tecla AINDA apertada (metros por
  // segundo de jogo)
  const [vx, vz] = await onde();
  const tv = await page.evaluate(() => window.jogo.elapsed);
  await esperarJogo(0.2);
  const [wx, wz] = await onde();
  const velocidade = Math.hypot(wx - vx, wz - vz) / ((await page.evaluate(() => window.jogo.elapsed)) - tv);
  /**
   * O PRIMEIRO PONTO É LIDO DEPOIS DE SOLTAR, e não antes: entre a leitura e o
   * `keyboard.up` passa uma ida e volta de `page.evaluate`, e nessa fresta a
   * dupla ainda está sendo empurrada. Medindo antes, o empurrão entrava na
   * conta do deslize e os dois pisos davam o mesmo número.
   *
   * E A JANELA É LARGA (4 s de relógio). Na grama o atrito para a dupla em um
   * quarto de segundo de jogo; no gelo ela ainda está andando três segundos
   * depois. É essa diferença que o teste mede.
   */
  await page.keyboard.up('KeyS');
  const [ax, az, derrapagem] = await onde();
  /*
   * A JANELA É EM TEMPO DE JOGO (3,5 s do relógio interno), e não de parede.
   * Eram 4 s de parede, escritos quando o jogo corria a um terço do relógio
   * aqui; com o parque mais pesado ele passou a correr a ~15%, os 4 s viraram
   * 0,6 s de jogo — a grama parava inteira dentro da janela e o gelo era
   * cortado no meio do deslize. Medindo no relógio do jogo, o teste mede a
   * física, seja qual for a velocidade da máquina.
   */
  const t0 = await page.evaluate(() => window.jogo.elapsed);
  for (let i = 0; i < 200 && (await page.evaluate(() => window.jogo.elapsed)) - t0 < 3.5; i++) {
    await page.waitForTimeout(200);
  }
  const [bx, bz] = await onde();
  return { deslize: Math.hypot(bx - ax, bz - az), velocidade, derrapagem };
};

/** quantos pixels a dupla já riscou no gelo (a tela dos riscos do shader) */
const riscado = () => page.evaluate(() => {
  let gelo = null;
  window.jogo.scene.traverse((o) => { if (o.userData?.geloDoRinque) gelo = o.userData.geloDoRinque; });
  if (!gelo) return -1;
  const { width, height } = gelo.tela;
  const px = gelo.tela.getContext('2d').getImageData(0, 0, width, height).data;
  let n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i] > 20) n++;
  return n;
});

const noGelo = await medirDeslize(10.5, 17.5);
// descalço ninguém risca: o pé escorrega, não crava
const riscosDescalco = await riscado();
const naGrama = await medirDeslize(18, -4.5);
await page.screenshot({ path: `${OUT}-deslize.png` });

if (noGelo.derrapagem < 0.9) erros.push(`no gelo a derrapagem ficou em ${noGelo.derrapagem.toFixed(2)}`);
if (naGrama.derrapagem > 0.1) erros.push(`na grama a derrapagem ficou em ${naGrama.derrapagem.toFixed(2)}`);
if (noGelo.deslize < naGrama.deslize * 2.5) {
  erros.push(`o gelo não escorrega: ${noGelo.deslize.toFixed(2)} contra ${naGrama.deslize.toFixed(2)} na grama`);
}
console.log('deslize depois de soltar a tecla — gelo:', noGelo.deslize.toFixed(2),
  '· grama:', naGrama.deslize.toFixed(2));

/* ==================================================================== *
 *                  4. DE PATINS, o gelo vira pista
 *
 * Descalço no gelo a pessoa escorrega: o pé patina no lugar e ela quase não
 * sai do lugar. De patins a lâmina crava de lado — a aceleração volta, o
 * freio existe e o teto de velocidade sobe. É essa diferença que se mede
 * aqui, no MESMO ponto de partida e com o MESMO empurrão.
 * ==================================================================== */

await page.evaluate(() => {
  const par = window.aristoryItens['patins'];
  window.jogo.equipWearable(par, 'ari');
  window.jogo.equipWearable(par, 'renan');
});
await page.waitForTimeout(800);

// a primeira volta de patins no gelo tem conversa e memória próprias: o teste
// dispara, vence as falas e confere que a lembrança entrou
await page.evaluate(([x, z]) => window.jogo.debugPlace(x, z, Math.PI), [10.5, 17.5]);
await page.waitForTimeout(1500);
await page.keyboard.down('KeyS');
await page.waitForTimeout(4000);
await page.keyboard.up('KeyS');
await page.screenshot({ path: `${OUT}-patinando.png` });
for (let i = 0; i < 12; i++) {
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(450);
}
const noCorpo = await page.evaluate(() => ({
  patinando: window.jogo.player.rig.patinandoAgora,
  parceiroDePatins: window.jogo.parceiro.patins,
  memorias: (JSON.parse(localStorage.getItem('aristory.save.v1') ?? '{}').memories ?? []).map((m) => m.id),
}));

/* ------------------------------------------------------------------ *
 * 4b. O MANO VÊ A DUPLA PATINANDO
 *
 * Ele vira para acompanhar, bate as asas e fala. Na PRIMEIRA vez ele para a
 * dupla de verdade (uma conversa e a flag `mano-viu-patinar`); nas outras é
 * só um grito de toast, que não pode travar quem está patinando.
 *
 * Esta parte roda ANTES da medida de velocidade de propósito: com a primeira
 * conversa já gasta, as passadas seguintes não travam o jogador e a medida sai
 * limpa.
 * ------------------------------------------------------------------ */
await page.evaluate(([x, z]) => window.jogo.debugPlace(x, z, Math.PI), [10.5, 17.5]);
await page.waitForTimeout(1500);
let maiorGiro = 0;
await page.keyboard.down('KeyS');
for (let i = 0; i < 8; i++) {
  await page.waitForTimeout(450);
  const m = await oMano();
  if (m) maiorGiro = Math.max(maiorGiro, Math.abs(m.giro));
}
await page.keyboard.up('KeyS');
await page.screenshot({ path: `${OUT}-mano-ve.png` });
for (let i = 0; i < 16; i++) {
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(450);
}
const viuPatinar = await page.evaluate(
  () => (JSON.parse(localStorage.getItem('aristory.save.v1') ?? '{}').flags ?? {})['mano-viu-patinar'] === true,
);

/**
 * E A SEGUNDA PASSADA, que já é só o grito.
 *
 * ANTES DELA, UM MINUTO PARADO: entre um grito e outro ele espera 6,5 segundos
 * DE JOGO, e neste renderizador por software um segundo de jogo leva quase
 * oito de relógio. Sem a espera, a segunda passada cai dentro do intervalo do
 * primeiro grito e o teste conclui que a reação não existe.
 */
await esperarJogo(7);
await page.evaluate(([x, z]) => window.jogo.debugPlace(x, z, Math.PI), [10.5, 17.5]);
await page.waitForTimeout(1500);
/**
 * O GRITO É AMOSTRADO DURANTE A PASSADA, e não depois: o toast some sozinho
 * depois de alguns segundos, e medir no fim pega a tela ja limpa.
 */
const avisos = new Set();
let travou = false;
await page.keyboard.down('KeyS');
const tPassada = await page.evaluate(() => window.jogo.elapsed);
for (let i = 0; i < 400 && (i < 14 || (await page.evaluate(() => window.jogo.elapsed)) - tPassada < 1.4); i++) {
  await page.waitForTimeout(450);
  for (const t of await page.locator('.toast').allTextContents()) avisos.add(t);
  travou = travou || (await page.evaluate(() => window.jogo.player.locked));
}
await page.keyboard.up('KeyS');
// o sorvete da mesinha derrete durante esta janela e também vira toast: o que
// interessa é se ALGUM deles é o grito do pinguim
const grito = [...avisos].find((t) => /Mano:/.test(t)) ?? [...avisos].join(' | ');

if (!viuPatinar) erros.push('o Mano não reagiu à primeira passada de patins');
if (maiorGiro < 0.2) erros.push(`o Mano não virou para olhar (giro máximo ${maiorGiro.toFixed(2)})`);
if (!/Mano:/.test(grito)) erros.push(`a segunda passada não rendeu grito: "${grito}"`);
if (travou) erros.push('o grito do Mano travou o jogador — ele só pode parar a dupla na primeira vez');
console.log('o Mano vendo patinar — primeira conversa:', viuPatinar,
  '· giro máximo:', maiorGiro.toFixed(2), '· grito:', JSON.stringify(grito));

const dePatins = await medirDeslize(10.5, 17.5);
/*
 * DE PATINS A LÂMINA RISCA: a tela dos riscos tem que ter ganhado traço (as
 * passadas acima, de um lado e do outro). E a foto de perto, para ver o
 * zigue-zague no gelo.
 */
const riscosDePatins = await riscado();
await page.evaluate(() => window.jogo.setZoom(5));
await page.waitForTimeout(4000);
await page.screenshot({ path: `${OUT}-riscos.png` });
if (riscosDescalco !== 0) erros.push(`descalço riscou o gelo (${riscosDescalco} pixels)`);
if (riscosDePatins < 200) erros.push(`de patins o gelo não ganhou risco (${riscosDePatins} pixels)`);
console.log('riscos no gelo — descalço:', riscosDescalco, '· de patins:', riscosDePatins);

if (!noCorpo.patinando) erros.push('os patins não entraram no corpo');
if (!noCorpo.parceiroDePatins) erros.push('o parceiro ficou sem patins — ele não acompanha');
if (!noCorpo.memorias.includes('patinar-no-gelo')) erros.push('a memória de patinar no gelo não entrou');
if (dePatins.velocidade < noGelo.velocidade * 1.35) {
  erros.push(`de patins não anda mais rápido no gelo: ${dePatins.velocidade.toFixed(2)} contra ${noGelo.velocidade.toFixed(2)} descalço`);
}
console.log('no gelo, velocidade de cruzeiro — descalço:', noGelo.velocidade.toFixed(2),
  '· de patins:', dePatins.velocidade.toFixed(2),
  '· deslize de patins:', dePatins.deslize.toFixed(2));

console.log(erros.length ? 'ERROS:\n' + erros.join('\n') : 'praça montada, mesa servida, gelo escorregando');
await browser.close();
process.exit(erros.length ? 1 : 0);
