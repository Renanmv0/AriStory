/**
 * A GUERRA DE NEVE NO CAMPINHO — as regras, sem navegador (`src/minigames/guerraDeNeve/`,
 * `docs/NATAL.md` §5.3, parte 1). Empacota com o esbuild e roda no Node, como o
 * `portaria.mjs`. O que ele cobra:
 *
 * 1. A BOLINHA: o voo pelo tempo acerta quem está parado de perto, do meio e do
 *    outro lado do campo, igual a 20 e a 60 quadros; meio metro para o lado passa
 *    reto; quem corre é antecipado, e quem para de correr escapa.
 * 2. AS REGRAS: fazer só livre e sem bolinha; jogar só com ela; abaixado não joga;
 *    a bolinha passa pelo próprio time; quem leva sai; o time vazio perde a rodada;
 *    melhor de três; a rodada nova arruma todo mundo; no intervalo ninguém faz.
 * 3. O BALANÇO, em centenas de partidas de quatro contra quatro (como no jogo)
 *    com cérebro em todos: quem joga prestando atenção ganha bem mais da metade;
 *    quem não desvia ganha bem menos (desviar vale); a rodada dura o bastante e
 *    nunca para sempre; ninguém sai da sua metade; ninguém acerta o próprio time;
 *    quem joga não vira o alvo dos quatro; saindo a dupla, o resto não demora;
 *    2 contra 2 também anda; a 20 e a 60 quadros a partida é a mesma conta; a
 *    mesma semente, a mesma partida; e contra o jeito "parado" (o do teste na
 *    tela) a partida é curta e ganha.
 * 3b. OS TIMES SORTEADOS: nas quinze escalações (a dupla e mais dois contra os
 *    outros quatro) com a mira acertada pelo sorteio, quem presta atenção ganha
 *    bem mais da metade em todas e quem não desvia bem menos; sem o acerto o
 *    sorteio pesava; e o sorteio é justo e a revanche não repete os dois.
 *
 * Uso: node scripts/guerraDeNeve.mjs
 */
import { build } from 'esbuild';

const saida = await build({
  stdin: { contents: `export * from './src/minigames/guerraDeNeve/index';`, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node',
});
const G = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);

let falhas = 0;
const ok = (cond, msg) => {
  if (cond) console.log(`  ok  ${msg}`);
  else { falhas += 1; console.log(`  XX  ${msg}`); }
};

const C = G.CAMPO_DO_CAMPINHO;
const nova = (extra = []) => new G.Partida({
  atletas: [{ id: 'eu', time: 'nos' }, { id: 'par', time: 'nos' }, { id: 'flynn', time: 'eles' }, { id: 'rocco', time: 'eles' }, ...extra],
  rng: G.dadoComSemente(1),
});
const por = (p, id, x, z) => { const a = p.atleta(id); a.x = x; a.z = z; };
/** joga e roda até a bolinha acabar; devolve o evento que ela teve */
function arremesso(p, de, ate, dt, cada) {
  const a = p.atleta(de);
  a.comBola = true;
  p.jogar(de, ate);
  let fim = null;
  for (let t = 0; t < 4 && !fim; t += dt) {
    cada?.(t, dt);
    for (const e of p.passo(dt)) if (e.tipo === 'acertou' || e.tipo === 'caiu') fim = e;
  }
  return fim;
}

// =========================================================== 1. a bolinha
console.log('\n1. a bolinha');
for (const dist of [2.5, 7, 13]) {
  for (const dt of [1 / 20, 1 / 60]) {
    const p = nova();
    const x = C.meio + 1 + Math.max(0, dist - 8); // os dois dentro da sua metade
    por(p, 'eu', x, -4); por(p, 'par', C.fundoNos, 1);
    por(p, 'flynn', x - dist, -4); por(p, 'rocco', C.fundoEles, -10);
    p.passo(dt);
    const e = arremesso(p, 'eu', 'flynn', dt);
    ok(e?.tipo === 'acertou' && e.atleta === 'flynn', `parado a ${dist} m, a ${Math.round(1 / dt)} quadros: acertou (${e?.tipo})`);
  }
}
{
  // o outro lado do campo inteiro, na diagonal: o voo pelo tempo sempre tem solução
  const p = nova();
  por(p, 'eu', C.fundoNos, C.zMax); por(p, 'flynn', C.fundoEles, C.zMin); por(p, 'par', C.fundoNos, C.zMin); por(p, 'rocco', C.fundoEles, C.zMax);
  p.passo(1 / 20);
  const e = arremesso(p, 'eu', 'flynn', 1 / 20);
  ok(e?.tipo === 'acertou', `de quina a quina (${Math.hypot(C.fundoNos - C.fundoEles, C.zMax - C.zMin).toFixed(1)} m): acertou`);
}
for (const dt of [1 / 20, 1 / 60]) {
  // mirado em quem está meio metro para o lado: passa reto
  const p = nova();
  por(p, 'eu', C.meio + 2, -4); por(p, 'flynn', C.meio - 4, -4); por(p, 'par', C.fundoNos, 1); por(p, 'rocco', C.fundoEles, -10);
  p.passo(dt);
  const a = p.atleta('eu');
  a.comBola = true;
  p.jogar('eu', 'flynn');
  let fim = null, primeira = true;
  for (let t = 0; t < 4 && !fim; t += dt) {
    for (const e of p.passo(dt)) {
      if (e.tipo === 'soltou' && primeira) { primeira = false; por(p, 'flynn', C.meio - 4, -4 + 0.55); p.passo(0); }
      if (e.tipo === 'acertou' || e.tipo === 'caiu') fim = e;
    }
  }
  ok(fim?.tipo === 'caiu', `quem sai 55 cm do lugar quando ela sai da mão, a ${Math.round(1 / dt)} quadros: passa reto (${fim?.tipo})`);
}
{
  // quem corre é antecipado...
  const correr = (continua) => {
    const p = nova();
    por(p, 'eu', C.meio + 2, -4); por(p, 'par', C.fundoNos, 1); por(p, 'rocco', C.fundoEles, -10);
    let fz = -7;
    por(p, 'flynn', C.meio - 4, fz);
    for (let i = 0; i < 20; i++) { fz += 4 * 0.05; por(p, 'flynn', C.meio - 4, fz); p.passo(0.05); }
    return arremesso(p, 'eu', 'flynn', 0.05, (t, dt) => {
      const vel = continua || t < 0.3 ? 4 : 0; // ...e quem para de correr assim que ela sai, escapa
      fz += vel * dt; por(p, 'flynn', C.meio - 4, fz);
    });
  };
  ok(correr(true)?.tipo === 'acertou', 'quem corre reto é antecipado: acertou');
  ok(correr(false)?.tipo === 'caiu', 'quem para de correr quando ela sai da mão: escapa');
}

// =========================================================== 2. as regras
console.log('\n2. as regras');
{
  const p = nova();
  ok(!p.jogar('eu', 'flynn'), 'sem bolinha não joga');
  ok(p.fazer('eu'), 'livre e sem bolinha: abaixa para fazer');
  ok(!p.fazer('eu'), 'já abaixado: não faz de novo');
  ok(!p.livre(p.atleta('eu')), 'abaixado não está livre (não anda, não desvia)');
  let fez = false;
  for (let t = 0; t < 1 && !fez; t += 0.05) fez = p.passo(0.05).some((e) => e.tipo === 'fez' && e.atleta === 'eu');
  ok(fez && p.atleta('eu').comBola, 'depois do tempo de fazer, a bolinha na mão');
  ok(!p.fazer('eu'), 'com bolinha não faz outra');
  ok(p.jogar('eu', 'flynn') && !p.jogar('eu', 'flynn'), 'joga uma vez só (armando não arma de novo)');
}
{
  // a bolinha passa pelo próprio time
  const p = nova();
  por(p, 'eu', C.meio + 5, -4); por(p, 'par', C.meio + 2.5, -4); por(p, 'flynn', C.meio - 3, -4); por(p, 'rocco', C.fundoEles, 1);
  p.passo(1 / 20);
  const e = arremesso(p, 'eu', 'flynn', 1 / 20);
  ok(e?.tipo === 'acertou' && e.atleta === 'flynn' && p.atleta('par').vivo, 'o par no meio do caminho: a bolinha passa por ele e acerta o Flynn');
}
{
  // quem leva sai; o time vazio perde a rodada; melhor de três
  const p = nova();
  const derrubar = (de, alvo) => {
    const a = p.atleta(de), b = p.atleta(alvo);
    por(p, alvo, b.time === 'eles' ? C.meio - 3 : C.meio + 3, -4);
    por(p, de, a.time === 'eles' ? C.meio - 3 : C.meio + 3, -4 + 0.01);
    // os outros longe da linha
    for (const o of p.atletas) if (o.id !== de && o.id !== alvo && o.vivo) por(p, o.id, o.time === 'eles' ? C.fundoEles : C.fundoNos, o.z > -4 ? 1.5 : -10.5);
    p.passo(1 / 20);
    const ev = [];
    a.comBola = true; p.jogar(de, alvo);
    for (let t = 0; t < 3 && !ev.some((e) => e.tipo === 'acertou' || e.tipo === 'caiu'); t += 1 / 20) ev.push(...p.passo(1 / 20));
    return ev;
  };
  let ev = derrubar('eu', 'flynn');
  const ac = ev.find((e) => e.tipo === 'acertou');
  ok(ac && !p.atleta('flynn').vivo && ac.restam === 1 && p.fase === 'jogando', 'o Flynn levou: saiu, resta o Rocco, o jogo segue');
  ok(!p.fazer('flynn'), 'quem saiu não faz mais bolinha');
  ev = derrubar('par', 'rocco');
  ok(ev.some((e) => e.tipo === 'fimDaRodada' && e.vencedor === 'nos') && p.placar.nos === 1 && p.fase === 'intervalo', 'o Rocco levou: o time deles vazio, a rodada é nossa (1 a 0)');
  ok(!p.fazer('eu'), 'no intervalo ninguém faz bolinha');
  p.novaRodada();
  ok(p.rodada === 2 && p.fase === 'jogando' && p.atletas.every((a) => a.vivo && !a.comBola), 'a rodada 2 começa com todo mundo de pé e de mão vazia');
  const ini = p.atletas.map((a) => p.posicaoInicial(a));
  ok(p.atletas.every((a, i) => a.x === ini[i].x && a.z === ini[i].z), 'e cada um no lugar de começo');
  ok(p.atletas.every((a) => { const q = p.prender(a.time, a.x, a.z); return q.x === a.x && q.z === a.z; }), 'o lugar de começo é dentro da metade de cada um');
  derrubar('eu', 'flynn');
  ev = derrubar('eu', 'rocco');
  ok(ev.some((e) => e.tipo === 'fim' && e.vencedor === 'nos') && p.fase === 'fim' && p.vencedor === 'nos', 'dois a zero: a partida acaba, nossa');
  p.novaRodada();
  ok(p.fase === 'fim', 'depois do fim, não começa outra rodada sozinha');
  const fora = p.atletas.map((a) => p.posicaoDeFora(a));
  ok(fora.every((f, i) => (p.atletas[i].time === 'nos' ? f.x > C.fundoNos : f.x < C.fundoEles)), 'o lugar de quem saiu é atrás da linha de fundo do próprio lado');
}

// =========================================================== 2b. as barricadas
console.log('\n2b. as barricadas de neve');
const MURO = G.BARRICADAS_DO_CAMPINHO;
const comMuro = (alt, raio) => new G.Partida({
  atletas: [{ id: 'eu', time: 'nos' }, { id: 'par', time: 'nos' }, { id: 'alvo', time: 'eles', altura: alt, raio }, { id: 'rocco', time: 'eles' }],
  rng: G.dadoComSemente(3), barricadas: MURO,
});
/** quem joga do outro lado, a `dist` de quem está atrás da mureta de lá; devolve o evento da bolinha */
function contraOMuro(alt, raio, dist, dt, abaixado) {
  const p = comMuro(alt, raio);
  const m = p.barricadas.find((b) => b.time === 'eles');
  const alvo = p.atleta('alvo');
  const q = p.abrigoAtras(m, alvo);
  por(p, 'alvo', q.x, q.z); por(p, 'rocco', C.fundoEles, 1.5);
  por(p, 'eu', q.x + dist, q.z); por(p, 'par', C.fundoNos, 1.5);
  p.passo(dt);
  if (abaixado) alvo.fazendo = 9; // abaixado o tempo todo (no jogo, 0,75 s: a mira é na hora de soltar)
  let fim = null;
  const a = p.atleta('eu');
  a.comBola = true; p.jogar('eu', 'alvo');
  for (let t = 0; t < 4 && !fim; t += dt) for (const e of p.passo(dt)) if (e.tipo === 'acertou' || e.tipo === 'caiu' || e.tipo === 'bateu') fim = e;
  return { fim, p, m };
}
{
  let todos = true, detalhe = [];
  for (const [nome, alt, raio] of [['gente', 1.75, 0.32], ['coelha', 1.4, 0.22], ['Rocco', 2.05, 0.3]]) {
    for (const dist of [4, 6, 9]) for (const dt of [1 / 20, 1 / 60]) {
      const { fim } = contraOMuro(alt, raio, dist, dt, true);
      if (fim?.tipo !== 'bateu') { todos = false; detalhe.push(`${nome} a ${dist} m, ${Math.round(1 / dt)} q: ${fim?.tipo}`); }
    }
  }
  ok(todos, `abaixado atrás da mureta, a bolinha bate nela (gente, coelha e Rocco; 4, 6 e 9 m; 20 e 60 quadros)${detalhe.length ? ' — ' + detalhe.join(', ') : ''}`);
}
{
  let todos = true, detalhe = [];
  for (const [nome, alt, raio] of [['gente', 1.75, 0.32], ['Rocco', 2.05, 0.3]]) {
    for (const dist of [4, 6, 9]) for (const dt of [1 / 20, 1 / 60]) {
      const { fim } = contraOMuro(alt, raio, dist, dt, false);
      if (fim?.tipo !== 'acertou') { todos = false; detalhe.push(`${nome} a ${dist} m, ${Math.round(1 / dt)} q: ${fim?.tipo}`); }
    }
  }
  ok(todos, `de pé atrás dela, o peito passa da mureta e a bolinha acerta (gente e Rocco)${detalhe.length ? ' — ' + detalhe.join(', ') : ''}`);
}
{
  // quatro bolinhas desmancham; a quinta pega quem estava atrás
  const p = comMuro(1.75, 0.32);
  const m = p.barricadas.find((b) => b.time === 'eles');
  const alvo = p.atleta('alvo');
  const q = p.abrigoAtras(m, alvo);
  por(p, 'alvo', q.x, q.z); por(p, 'rocco', C.fundoEles, 1.5); por(p, 'eu', q.x + 6, q.z); por(p, 'par', C.fundoNos, 1.5);
  p.passo(1 / 20);
  const tiros = [];
  for (let i = 0; i < 5; i++) {
    alvo.fazendo = 9;
    const a = p.atleta('eu'); a.comBola = true; p.jogar('eu', 'alvo');
    const ev = [];
    for (let t = 0; t < 4 && !ev.some((e) => e.tipo === 'acertou' || e.tipo === 'caiu' || e.tipo === 'bateu'); t += 1 / 20) ev.push(...p.passo(1 / 20));
    tiros.push(ev);
  }
  const bateu = tiros.map((ev) => ev.find((e) => e.tipo === 'bateu'));
  ok(bateu.slice(0, 4).every((e, i) => e && e.restam === 3 - i), `cada bolinha leva um pedaço (${bateu.slice(0, 4).map((e) => e?.restam).join(', ')})`);
  ok(tiros[3].some((e) => e.tipo === 'desmanchou') && m.vida === 0 && !p.barricadasDePe().includes(m), 'na quarta, ela desmancha');
  ok(tiros[4].some((e) => e.tipo === 'acertou' && e.atleta === 'alvo'), 'e a quinta pega quem estava atrás dela');
  ok(p.empurrar(m.x, m.z, 0.3).x === m.x, 'desmanchada, ela não segura mais ninguém');
  p.atletas.forEach((a) => { if (a.id !== 'alvo') a.vivo = false; });
  p.novaRodada();
  ok(p.barricadas.every((b) => b.vida === G.BARRICADA.VIDA), 'a rodada nova levanta as muretas de novo');
}
{
  // a bolinha do próprio time passa por cima da mureta de quem joga
  const p = comMuro(1.75, 0.32);
  const m = p.barricadas.find((b) => b.time === 'nos');
  const eu = p.atleta('eu');
  const q = p.abrigoAtras(m, eu);
  por(p, 'eu', q.x, q.z); por(p, 'alvo', C.meio - 3, q.z); por(p, 'par', C.fundoNos, 1.5); por(p, 'rocco', C.fundoEles, 1.5);
  p.passo(1 / 20);
  const e = arremesso(p, 'eu', 'alvo', 1 / 20);
  ok(e?.tipo === 'acertou', `de pé atrás da própria mureta, joga por cima dela (${e?.tipo})`);
}
{
  const p = comMuro(1.75, 0.32);
  const m = p.barricadas[0];
  const dentro = p.empurrar(m.x + 0.05, m.z + 0.1, 0.3);
  ok(Math.abs(dentro.x - m.x) >= m.meiaEspessura + 0.3 - 1e-9 || Math.abs(dentro.z - m.z) >= m.meiaLargura + 0.3 - 1e-9, 'quem cai dentro dela é empurrado para fora');
  const passa = p.contornar(m.x - 2, m.z, m.x + 2, m.z + 0.3, 0.3);
  ok(passa && Math.abs(passa.z - m.z) > m.meiaLargura && Math.sign(passa.x - m.x) === -1, 'o caminho reto por dentro dela vira um desvio pela ponta, do lado de onde se vem');
  ok(p.contornar(m.x - 2, m.z + 3, m.x + 2, m.z + 3, 0.3) === null, 'o caminho que não passa nela não muda');
}

// =========================================================== 3. o balanço
console.log('\n3. o balanço (time contra time, como no jogo: a dupla, o Flynn e a Luna contra o Rocco, a Sol, a Estrella e a Tia Liz)');
const NOS = ['eu', 'par', 'flynn', 'luna'];
const TIMES = (eu, eles = null) => [
  { id: 'eu', time: 'nos', jeito: eu }, { id: 'par', time: 'nos', jeito: 'par' },
  { id: 'flynn', time: 'nos', jeito: 'flynn', altura: 1.95 }, { id: 'luna', time: 'nos', jeito: 'luna', altura: 1.4, raio: 0.22 },
  { id: 'rocco', time: 'eles', jeito: eles ?? 'rocco', altura: 2.05 }, { id: 'sol', time: 'eles', jeito: eles ?? 'sol', altura: 1.35, raio: 0.22 },
  { id: 'estrella', time: 'eles', jeito: eles ?? 'estrella', altura: 1.45, raio: 0.22 }, { id: 'liz', time: 'eles', jeito: eles ?? 'liz', altura: 1.6, raio: 0.36 },
];
function rodar(times, n = 300, extra = {}) {
  const r = { vitorias: 0, rodadas: [], jogadas: 0, acertos: 0, amigo: 0, saiu: false, semFim: 0, partidas: [], euPrimeiro: 0, depois: [], batidas: 0, desmanchadas: 0, abaixadoAtras: 0, dentro: false };
  for (let s = 1; s <= n; s++) {
    const x = G.simularPartida({ semente: s, times, rodadasParaVencer: 1, assistindo: ['eu', 'par'], barricadas: MURO, ...extra });
    r.partidas.push(x);
    if (x.vencedor === 'nos') r.vitorias += 1;
    if (!x.vencedor) r.semFim += 1;
    r.rodadas.push(...x.rodadas); r.jogadas += x.jogadas; r.acertos += x.acertos; r.amigo += x.acertosPorTime.amigo;
    r.saiu ||= x.saiuDaMetade;
    r.batidas += x.batidas; r.desmanchadas += x.desmanchadas; r.abaixadoAtras += x.abaixadoAtras; r.dentro ||= x.dentroDaMureta;
    if (x.ordemDeSaida.find((id) => NOS.includes(id)) === 'eu') r.euPrimeiro += 1;
    if (x.depoisDeSair !== null) r.depois.push(x.depoisDeSair);
  }
  r.rodadas.sort((a, b) => a - b);
  r.depois.sort((a, b) => a - b);
  r.med = r.rodadas[r.rodadas.length >> 1];
  r.max = r.rodadas.at(-1);
  r.pct = (r.vitorias / n) * 100;
  return r;
}
const piloto = rodar(TIMES('piloto'));
const distraido = rodar(TIMES('distraido'));
console.log(`      (quem presta atenção: ${piloto.pct.toFixed(0)}% de vitórias, rodada de ${piloto.med.toFixed(1)} s no meio e ${piloto.max.toFixed(1)} s no máximo, ${(piloto.acertos / piloto.jogadas * 100).toFixed(0)}% das bolinhas acertam)`);
console.log(`      (quem não desvia: ${distraido.pct.toFixed(0)}%, rodada de ${distraido.med.toFixed(1)} s)`);
ok(piloto.pct >= 60 && piloto.pct <= 88, `quem joga prestando atenção ganha bem mais da metade, sem ser de graça (${piloto.pct.toFixed(0)}%)`);
// com as muretas, parte das bolinhas bate nelas — em quem desvia e em quem não desvia: o
// piso de quem não desvia subiu (era ~41% sem elas), e o que vale é a diferença
ok(distraido.pct <= piloto.pct - 15 && distraido.pct <= 60 && distraido.pct >= 20, `quem não desvia ganha bem menos, mas o time segura um pouco (${distraido.pct.toFixed(0)}%)`);
ok(piloto.semFim === 0 && distraido.semFim === 0, 'toda partida acaba');
ok(piloto.med >= 10 && piloto.med <= 40, `a rodada dura o bastante para ter jogo (${piloto.med.toFixed(1)} s no meio)`);
ok(piloto.max <= 90 && distraido.max <= 90, `nenhuma rodada se arrasta: o cansaço acaba com o empate (máx. ${Math.max(piloto.max, distraido.max).toFixed(1)} s)`);
ok(!piloto.saiu && !distraido.saiu, 'ninguém sai da sua metade');
ok(!piloto.dentro && !distraido.dentro, 'ninguém atravessa uma mureta');
console.log(`      (muretas: ${(piloto.abaixadoAtras / piloto.partidas.length).toFixed(1)} bolinhas feitas atrás delas, ${(piloto.batidas / piloto.partidas.length).toFixed(1)} bolinhas nelas e ${(piloto.desmanchadas / piloto.partidas.length).toFixed(2)} desmanchadas por partida)`);
ok(piloto.abaixadoAtras / piloto.partidas.length >= 2, 'a turma usa as muretas para fazer a bolinha');
ok(piloto.batidas / piloto.partidas.length >= 1.5 && piloto.desmanchadas > 0, 'elas seguram bolinhas de verdade, e às vezes desmancham');
ok(piloto.amigo === 0 && distraido.amigo === 0, 'ninguém acerta o próprio time');
const acerto = piloto.acertos / piloto.jogadas;
ok(acerto > 0.12 && acerto < 0.45, `nem toda bolinha acerta, nem quase nenhuma (${(acerto * 100).toFixed(0)}%)`);
ok(piloto.euPrimeiro / piloto.partidas.length <= 0.4, `quem joga não vira o alvo de todo mundo: sai primeiro do time em ${(piloto.euPrimeiro / piloto.partidas.length * 100).toFixed(0)}% (um em quatro seria 25%)`);
{
  const d = [...piloto.depois, ...distraido.depois].sort((a, b) => a - b);
  ok(d[d.length >> 1] <= 20 && d.at(-1) <= 75, `saindo os dois da dupla, o resto da rodada não demora (${d[d.length >> 1].toFixed(1)} s no meio, ${d.at(-1).toFixed(1)} s no máximo, em ${d.length} partidas)`);
}
{
  const dois = rodar([{ id: 'eu', time: 'nos', jeito: 'piloto' }, { id: 'par', time: 'nos', jeito: 'par' }, { id: 'flynn', time: 'eles', jeito: 'flynn' }, { id: 'rocco', time: 'eles', jeito: 'rocco' }], 150);
  ok(dois.semFim === 0 && !dois.saiu && dois.amigo === 0 && dois.pct >= 55, `2 contra 2 também anda (${dois.pct.toFixed(0)}%, rodada de ${dois.med.toFixed(1)} s)`);
}
{
  const fino = rodar(TIMES('piloto'), 300, { dt: 1 / 60 });
  ok(Math.abs(fino.pct - piloto.pct) <= 12, `a 60 quadros, a mesma conta (${fino.pct.toFixed(0)}% contra ${piloto.pct.toFixed(0)}%)`);
}
{
  const a = G.simularPartida({ semente: 42, times: TIMES('piloto'), rodadasParaVencer: 1, barricadas: MURO });
  const b = G.simularPartida({ semente: 42, times: TIMES('piloto'), rodadasParaVencer: 1, barricadas: MURO });
  ok(JSON.stringify(a) === JSON.stringify(b), 'a mesma semente, a mesma partida');
}
{
  const contra = rodar(TIMES('piloto', 'parado'), 100);
  const tempos = contra.partidas.map((x) => x.tempo).sort((a, b) => a - b);
  ok(contra.pct >= 95 && tempos[tempos.length >> 1] < 30, `contra o jeito "parado" (o do teste na tela), a partida é curta e ganha (${contra.pct.toFixed(0)}%, ${tempos[tempos.length >> 1].toFixed(0)} s)`);
}

// =========================================================== 3b. o sorteio dos times
console.log('\n3b. os times sorteados (a dupla e mais dois contra os outros quatro), com a mira acertada pelo sorteio');
{
  const ALT = { flynn: [1.95, 0.3], luna: [1.4, 0.22], rocco: [2.05, 0.3], sol: [1.35, 0.22], estrella: [1.45, 0.22], liz: [1.6, 0.36] };
  /** a escalação do jogo: a dupla no meio do time dela, e cada bicho com a mira do sorteio */
  const sorteados = (nos, eu, acerto = true) => {
    const eles = G.SORTEADOS.filter((id) => !nos.includes(id));
    const k = acerto ? G.miraDoSorteio(nos) : 1;
    const bicho = (id, time) => ({ id, time, jeito: G.comMira(G.JEITOS[id], time === 'nos' ? 1 / k : k), altura: ALT[id][0], raio: ALT[id][1] });
    return [
      bicho(nos[0], 'nos'),
      { id: 'eu', time: 'nos', jeito: eu === 'piloto' ? G.comMira(G.JEITOS.piloto, 1) : eu },
      { id: 'par', time: 'nos', jeito: G.comMira(G.JEITOS.par, 1 / k) },
      bicho(nos[1], 'nos'),
      ...eles.map((id) => bicho(id, 'eles')),
    ];
  };
  const pares = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) pares.push([G.SORTEADOS[i], G.SORTEADOS[j]]);
  ok(pares.length === 15, 'quinze jeitos de sortear os dois do lado da dupla');
  const N = 160;
  const linhas = [];
  let somaP = 0, somaD = 0, minP = 100, maxP = 0, semFim = 0, amigo = 0, saiu = false;
  for (const nos of pares) {
    const p = rodar(sorteados(nos, 'piloto'), N);
    const d = rodar(sorteados(nos, 'distraido'), N);
    somaP += p.pct; somaD += d.pct; minP = Math.min(minP, p.pct); maxP = Math.max(maxP, p.pct);
    semFim += p.semFim + d.semFim; amigo += p.amigo + d.amigo; saiu ||= p.saiu || d.saiu;
    linhas.push(`${nos.join('+').padEnd(15)} mira ${G.miraDoSorteio(nos).toFixed(2)}  atenção ${p.pct.toFixed(0).padStart(3)}%  sem desviar ${d.pct.toFixed(0).padStart(3)}%`);
  }
  for (const l of linhas) console.log(`      ${l}`);
  const mP = somaP / pares.length, mD = somaD / pares.length;
  ok(minP >= 52 && maxP <= 85, `todo sorteio é justo para quem presta atenção (de ${minP.toFixed(0)}% a ${maxP.toFixed(0)}%)`);
  ok(mP >= 60 && mP <= 80, `na média, quem presta atenção ganha bem mais da metade (${mP.toFixed(0)}%)`);
  ok(mD <= mP - 12, `quem não desvia ganha bem menos na média (${mD.toFixed(0)}%)`);
  ok(semFim === 0 && amigo === 0 && !saiu, 'em todo sorteio a partida acaba, ninguém acerta o próprio time nem sai da metade');
  {
    // sem o acerto, o sorteio pesava: é ele que nivela
    const ruim = rodar(sorteados(['rocco', 'liz'], 'piloto', false), N).pct;
    const bom = rodar(sorteados(['luna', 'estrella'], 'piloto', false), N).pct;
    const ruimC = rodar(sorteados(['rocco', 'liz'], 'piloto'), N).pct;
    const bomC = rodar(sorteados(['luna', 'estrella'], 'piloto'), N).pct;
    ok(Math.abs(bomC - ruimC) < Math.abs(bom - ruim) - 15, `o acerto de mira nivela o sorteio (sem ele ${ruim.toFixed(0)}% a ${bom.toFixed(0)}%, com ele ${ruimC.toFixed(0)}% a ${bomC.toFixed(0)}%)`);
  }
  {
    // o sorteio: cada um cai do lado da dupla, e a revanche nunca repete os dois
    const rng = G.dadoComSemente(7);
    const vezes = Object.fromEntries(G.SORTEADOS.map((id) => [id, 0]));
    let anterior = null, repetiu = 0, torto = 0;
    for (let i = 0; i < 3000; i++) {
      const t = G.sortearTimes(rng, anterior);
      if (t.nos.length !== 2 || t.eles.length !== 4 || new Set([...t.nos, ...t.eles]).size !== 6) torto += 1;
      if (anterior && t.nos.every((id) => anterior.nos.includes(id))) repetiu += 1;
      for (const id of t.nos) vezes[id] += 1;
      anterior = t;
    }
    const v = Object.values(vezes);
    ok(torto === 0, 'todo sorteio tem dois de um lado, quatro do outro, e os seis');
    ok(repetiu === 0, 'a revanche nunca repete os dois do lado da dupla');
    ok(Math.min(...v) > 800 && Math.max(...v) < 1200, `cada um cai do lado da dupla mais ou menos um terço das vezes (${v.join(', ')} em 3000)`);
  }
}

console.log(falhas ? `\n${falhas} FALHA(S)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
