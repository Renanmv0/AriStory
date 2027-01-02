/**
 * O CURLING NO RIO CONGELADO — as regras, sem navegador (`src/minigames/curling/`, `docs/NATAL.md` §5.12).
 * Empacota com o esbuild e roda no Node, como o `guerraDeNeve.mjs`. O que ele cobra:
 *
 * 1. A FÍSICA: a pedra com a força da marca chega no botão (reta, sem efeito); com efeito ela curva para o lado do
 *    giro, pouco no começo e mais no fim; varrida vai mais longe e mais reta; o mesmo lance a 20 e a 60 quadros para
 *    no MESMO lugar; a batida tira a pedra do botão e a de trás fica perto (a quantidade de movimento conserva); a
 *    pedra larga sai pela borda, a curta sai no hog, a forte demais sai pelo fundo.
 * 2. A CONTA: ninguém na casa; a melhor do time e quantas ganham da melhor do outro; a pedra encostando no anel conta.
 * 3. A PARTIDA: quatro pedras para cada um, alternando, o martelo com a dupla no primeiro end, quem marca começa o
 *    seguinte, o end extra no empate e o fim.
 * 4. O CÉREBRO DO ROCCO: com a casa vazia ele coloca na casa; com a pedra da dupla no botão, ele tira; e escolhe
 *    depressa.
 * 5. O BALANÇO, em dezenas de partidas: quem joga com cuidado (o erro de mira e de força de quem joga pela tela)
 *    ganha mais vezes do que perde, mas não sempre; quem joga de qualquer jeito perde quase sempre.
 *
 * Uso: node scripts/curling.mjs   (PARTIDAS=40 muda o tamanho do balanço)
 */
import { build } from 'esbuild';

const saida = await build({
  stdin: { contents: `export * from './src/minigames/curling/index';`, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node',
});
const C = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
const { PISTA, FISICA } = C;

let falhas = 0;
const ok = (cond, msg) => {
  if (cond) console.log(`  ok  ${msg}`);
  else { falhas += 1; console.log(`  XX  ${msg}`); }
};
const f2 = (n) => n.toFixed(2);

/** lança uma pedra sozinha e devolve onde ela parou */
function lancarSo(lance, { varrer = 0, dt = 1 / 60, antes = [] } = {}) {
  const g = new C.Gelo();
  for (const [t, x, s] of antes) g.por(t, 0, x, s);
  const p = g.lancar('nos', 0, lance);
  p.varrer = varrer;
  const eventos = [];
  let t = 0, meio = null;
  while (g.andando() && t < 40) {
    eventos.push(...g.passo(dt));
    t += dt;
    if (!meio && p.s > PISTA.botao / 2) meio = { x: p.x, s: p.s };
  }
  eventos.push(...g.cobrarHog());
  return { g, p, eventos, t, meio };
}

// =========================================================== 1. a física
console.log('\n1. a física');
{
  const reta = lancarSo({ mira: 0, forca: C.FORCA_DA_CASA, giro: 0 });
  ok(Math.abs(reta.p.s - PISTA.botao) < 0.08 && Math.abs(reta.p.x) < 1e-6, `a força da marca leva a pedra reta ao botão (s=${f2(reta.p.s)}, ${f2(reta.t)} s)`);
  ok(reta.t > 4.5 && reta.t < 8, `e a viagem dura o bastante para varrer (${f2(reta.t)} s)`);
  ok(C.FORCA_DA_CASA > 0.25 && C.FORCA_DA_CASA < 0.5, `a marca fica no terço de baixo da barra (${f2(C.FORCA_DA_CASA)})`);
  const dir = lancarSo({ mira: 0, forca: C.FORCA_DA_CASA, giro: 1 });
  const esq = lancarSo({ mira: 0, forca: C.FORCA_DA_CASA, giro: -1 });
  ok(dir.p.x > 0.5 && dir.p.x < 1.4, `com efeito para a direita ela curva para a direita (${f2(dir.p.x)} m)`);
  ok(Math.abs(esq.p.x + dir.p.x) < 1e-6, `e para a esquerda, o mesmo tanto para o outro lado (${f2(esq.p.x)} m)`);
  ok(Math.abs(dir.meio.x) < dir.p.x * 0.3, `quase reta no começo e curvando no fim (no meio: ${f2(dir.meio.x)} m)`);
  const varrida = lancarSo({ mira: 0, forca: C.FORCA_DA_CASA, giro: 1 }, { varrer: 1 });
  ok(varrida.p.s > dir.p.s + 1.2, `varrida vai mais longe (${f2(varrida.p.s)} contra ${f2(dir.p.s)})`);
  // a mesma distância: varrida (mais fraca) e sem varrer, para comparar a curva
  const curta = lancarSo({ mira: 0, forca: C.FORCA_DA_CASA - 0.09, giro: 1 }, { varrer: 1 });
  ok(curta.p.x < dir.p.x * 0.85, `e varrida curva menos (${f2(curta.p.x)} contra ${f2(dir.p.x)}, s=${f2(curta.p.s)})`);
  // A BARRA DE QUEM JOGA (pedido do Renan: a força era difícil demais de acertar). A barra não é a força: o trecho da
  // casa ocupa metade dela, a barra anda reto, e o mesmo atraso no E mexe bem menos na parada.
  ok(C.forcaDaBarra(0) === 0 && C.forcaDaBarra(1) === 1, 'a barra vai da força 0 à 1');
  let sobe = true;
  for (let b = 0.01; b <= 1; b += 0.01) if (C.forcaDaBarra(b) <= C.forcaDaBarra(b - 0.01)) sobe = false;
  ok(sobe, 'mais barra, mais força (sempre)');
  ok(Math.abs(C.forcaDaBarra(C.BARRA_DA_CASA) - C.FORCA_DA_CASA) < 1e-9, `a marquinha na barra (${f2(C.BARRA_DA_CASA)}) solta a força da casa`);
  ok(Math.abs(C.posicaoDaBarra(C.VOLTA_DA_BARRA / 4) - 0.5) < 1e-9 && Math.abs(C.posicaoDaBarra(C.VOLTA_DA_BARRA / 2) - 1) < 1e-9
    && Math.abs(C.posicaoDaBarra(C.VOLTA_DA_BARRA)) < 1e-9, 'a barra sobe e desce reto');
  // o atraso de um décimo de segundo no E, na marquinha: quanto a parada mexe agora e quanto mexia antes
  const passo = 2 / C.VOLTA_DA_BARRA * 0.1;
  const tarde = lancarSo({ mira: 0, forca: C.forcaDaBarra(C.BARRA_DA_CASA + passo), giro: 0 }).p.s;
  const cedo = lancarSo({ mira: 0, forca: C.forcaDaBarra(C.BARRA_DA_CASA - passo), giro: 0 }).p.s;
  // antes: a barra era a força, num cosseno de 2,1 s (o mais rápido dele passava bem na casa)
  const cosAntes = 1 - 2 * C.FORCA_DA_CASA, velAntes = 0.5 * Math.sqrt(1 - cosAntes * cosAntes) * 2 * Math.PI / 2.1;
  const tardeAntes = lancarSo({ mira: 0, forca: C.FORCA_DA_CASA + velAntes * 0.1, giro: 0 }).p.s;
  const cedoAntes = lancarSo({ mira: 0, forca: C.FORCA_DA_CASA - velAntes * 0.1, giro: 0 }).p.s;
  ok(tarde - PISTA.botao < 1 && PISTA.botao - cedo < 1,
    `um décimo de segundo de erro no E mexe menos de 1 m na parada (${f2(cedo)} a ${f2(tarde)}; antes ${f2(cedoAntes)} a ${f2(tardeAntes)})`);
  ok(C.forcaDaBarra(0.13) > 0.12 && C.forcaDaBarra(0.13) < 0.2, `as guardas continuam embaixo da barra (0,13 → ${f2(C.forcaDaBarra(0.13))})`);
  ok(C.forcaDaBarra(0.95) > 0.85, `e as batidas fortes no alto (0,95 → ${f2(C.forcaDaBarra(0.95))})`);
  const a20 = lancarSo({ mira: 0.03, forca: 0.44, giro: -1 }, { dt: 1 / 20 });
  const a60 = lancarSo({ mira: 0.03, forca: 0.44, giro: -1 }, { dt: 1 / 60 });
  ok(a20.p.x === a60.p.x && a20.p.s === a60.p.s, `o mesmo lance a 20 e a 60 quadros para no mesmo lugar (${f2(a60.p.x)}, ${f2(a60.p.s)})`);
  // a batida
  const bat = lancarSo({ mira: 0, forca: 0.85, giro: 0 }, { antes: [['eles', 0, PISTA.botao]] });
  const alvo = bat.g.pedras[0];
  ok(bat.eventos.some((e) => e.tipo === 'batida'), 'a pedra bate na do botão');
  ok(alvo.fora, `e tira ela da casa (${alvo.fora ? 'fora' : f2(alvo.s)})`);
  ok(!bat.p.fora && Math.abs(bat.p.s - PISTA.botao) < 0.6, `e a que bateu fica perto do botão (s=${f2(bat.p.s)})`);
  {
    const g = new C.Gelo();
    const parada = g.por('eles', 0, 0.12, 10);
    const vem = g.lancar('nos', 0, { mira: 0, forca: 0.6, giro: 0 });
    // quase encostando: o passo que bate é o primeiro (o freio de um passinho só não conta)
    vem.s = 10 - 2 * PISTA.raioDaPedra + 0.01; vem.x = 0;
    const antes = vem.vs + parada.vs;
    let bateu = false;
    for (let i = 0; i < 4 && !bateu; i++) bateu = g.passo(1 / 240).some((e) => e.tipo === 'batida');
    const depois = vem.vs + parada.vs;
    ok(bateu && Math.abs(depois - antes) < 0.05 && parada.vx > 0, `de raspão: a de trás vai para o lado, e o movimento conserva (${f2(antes)} → ${f2(depois)})`);
  }
  const larga = lancarSo({ mira: 0.16, forca: 0.6, giro: 1 });
  ok(larga.p.fora && larga.eventos.some((e) => e.tipo === 'fora' && e.por === 'borda'), 'a pedra larga sai pela borda');
  const fraca = lancarSo({ mira: 0, forca: 0, giro: 1 });
  ok(fraca.p.fora && fraca.eventos.some((e) => e.tipo === 'fora' && e.por === 'hog'), `a fraca não passa o hog e sai (s=${f2(fraca.p.s)})`);
  const forte = lancarSo({ mira: 0, forca: 1, giro: 1 });
  ok(forte.p.fora && forte.eventos.some((e) => e.tipo === 'fora' && e.por === 'fundo'), 'a forte demais passa o fundo e sai');
}

// =========================================================== 2. a conta
console.log('\n2. a conta');
{
  const g = new C.Gelo();
  ok(C.pontuar(g.pedras).time === null, 'ninguém na casa: ninguém marca');
  g.por('nos', 0, 0.1, PISTA.botao);
  g.por('nos', 1, -0.6, PISTA.botao + 0.2);
  g.por('eles', 0, 0.9, PISTA.botao);
  g.por('nos', 2, 1.3, PISTA.botao);
  let c = C.pontuar(g.pedras);
  ok(c.time === 'nos' && c.pontos === 2, `a melhor é da dupla, e duas ganham da melhor da Cabana (${c.time} ${c.pontos})`);
  const h = new C.Gelo();
  h.por('eles', 0, 0, PISTA.botao + C.RAIO_DA_CASA + PISTA.raioDaPedra - 0.01);
  c = C.pontuar(h.pedras);
  ok(c.time === 'eles' && c.pontos === 1, 'a pedra encostando no anel de fora conta');
  const k = new C.Gelo();
  k.por('eles', 0, 0, PISTA.botao + C.RAIO_DA_CASA + PISTA.raioDaPedra + 0.01);
  ok(C.pontuar(k.pedras).time === null, 'e a que não encosta, não');
}

// =========================================================== 3. a partida
console.log('\n3. a partida');
{
  const p = new C.Partida();
  const ordem = [];
  while (p.vez()) {
    const v = p.vez();
    ordem.push(v.time[0]);
    p.lancar({ mira: 0, forca: 0, giro: 1 }); // todas curtas: ninguém marca
    p.gelo.ateParar();
    p.fecharOLance();
  }
  ok(ordem.join('') === 'enenenen', `oito pedras, alternando, a Cabana primeiro e o martelo com a dupla (${ordem.join('')})`);
  ok(p.historico[0].time === null && !p.acabou, 'ninguém marcou: o end conta zero e a partida segue');
  p.novoEnd();
  ok(p.vez().time === 'eles', 'ninguém marcou: a ordem continua');
  // um end em que a dupla marca
  const q = new C.Partida();
  q.gelo.por('nos', 9, 0, PISTA.botao);
  while (q.vez()) { q.lancar({ mira: 0, forca: 0, giro: 1 }); q.gelo.ateParar(); q.fecharOLance(); }
  ok(q.placar.nos === 1, `a dupla marcou 1 (${q.placar.nos} × ${q.placar.eles})`);
  q.novoEnd();
  ok(q.vez().time === 'nos', 'quem marcou começa o end seguinte (o martelo vai para a Cabana)');
  q.gelo.por('eles', 9, 0, PISTA.botao);
  let fim;
  while (q.vez()) { q.lancar({ mira: 0, forca: 0, giro: 1 }); q.gelo.ateParar(); fim = q.fecharOLance(); }
  ok(!fim.fimDaPartida && q.placar.nos === 1 && q.placar.eles === 1, 'empatou em dois ends: vem o end extra');
  q.novoEnd();
  ok(q.endExtra, 'o terceiro é o extra');
  q.gelo.por('nos', 9, 0, PISTA.botao);
  while (q.vez()) { q.lancar({ mira: 0, forca: 0, giro: 1 }); q.gelo.ateParar(); fim = q.fecharOLance(); }
  ok(fim.fimDaPartida && q.vencedor() === 'nos', `e o extra decide (${q.placar.nos} × ${q.placar.eles})`);
}

// =========================================================== 4. o cérebro do Rocco
console.log('\n4. o cérebro do Rocco');
{
  let dentro = 0, tirou = 0, tempo = 0;
  const N = 20;
  for (let i = 0; i < N; i++) {
    const rng = C.dadoComSemente(100 + i);
    const p = new C.Partida({ primeiro: 'eles' });
    const t0 = performance.now();
    const plano = C.escolherLance(p, rng);
    tempo += performance.now() - t0;
    const pedra = p.lancar(plano.lance);
    pedra.varrer = plano.varrer;
    p.gelo.ateParar();
    p.fecharOLance();
    if (C.naCasa(pedra)) dentro++;
    // a dupla no botão: ele tira?
    const q = new C.Partida({ primeiro: 'nos' });
    q.lancar({ mira: 0, forca: C.FORCA_DA_CASA, giro: 0 });
    q.gelo.ateParar();
    q.fecharOLance();
    const plano2 = C.escolherLance(q, rng);
    const p2 = q.lancar(plano2.lance);
    p2.varrer = plano2.varrer;
    q.gelo.ateParar();
    q.fecharOLance();
    if (C.pontuar(q.gelo.pedras).time !== 'nos') tirou++;
  }
  ok(dentro >= N * 0.8, `casa vazia: ele coloca na casa (${dentro} de ${N})`);
  ok(tirou >= N * 0.5, `a dupla no botão: ele tira ou passa a frente (${tirou} de ${N})`);
  ok(tempo / (2 * N) < 400, `e pensa depressa (${(tempo / (2 * N)).toFixed(0)} ms por lance)`);
}

// =========================================================== 5. o balanço
console.log('\n5. o balanço');
{
  const N = Number(process.env.PARTIDAS ?? 30);
  /** quem joga pela tela: a mira no manche e a força na barra erram mais que o Rocco */
  const CUIDADOSO = { erroMira: 0.011, erroForca: 0.045, varre: true };
  const QUALQUER = { erroMira: 0.05, erroForca: 0.2, varre: false };
  const jogar = (jeitoNos, semente) => {
    const rng = C.dadoComSemente(semente);
    const p = new C.Partida();
    while (!p.acabou) {
      if (!p.vez()) p.novoEnd();
      const v = p.vez();
      const plano = C.escolherLance(p, rng, v.time === 'nos' ? jeitoNos : C.JEITO_DO_ROCCO);
      const pedra = p.lancar(plano.lance);
      pedra.varrer = plano.varrer;
      p.gelo.ateParar();
      p.fecharOLance();
    }
    return p;
  };
  const conta = (jeito, base) => {
    let v = 0, d = 0, e = 0, ends = 0;
    for (let i = 0; i < N; i++) {
      const p = jogar(jeito, base + i);
      ends += p.historico.length;
      const w = p.vencedor();
      if (w === 'nos') v++; else if (w === 'eles') d++; else e++;
    }
    return { v, d, e, ends: ends / N };
  };
  const t0 = performance.now();
  const bom = conta(CUIDADOSO, 1000);
  console.log(`      com cuidado: ${bom.v} vitórias, ${bom.d} derrotas, ${bom.e} empates (${bom.ends.toFixed(1)} ends por partida)`);
  ok(bom.v > bom.d, 'quem joga com cuidado ganha mais vezes do que perde');
  ok(bom.v < N * 0.9, 'mas não sempre: o Rocco ganha algumas');
  const ruim = conta(QUALQUER, 2000);
  console.log(`      de qualquer jeito: ${ruim.v} vitórias, ${ruim.d} derrotas, ${ruim.e} empates`);
  ok(ruim.v < N * 0.3, 'quem joga de qualquer jeito perde quase sempre');
  console.log(`      (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
}

console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
