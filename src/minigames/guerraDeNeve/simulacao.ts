/**
 * A guerra de neve SEM ninguém olhando: os corpos andados por conta (com as
 * velocidades do motor) e todos os quatro (ou seis) com cérebro. É o que o
 * `scripts/guerraDeNeve.mjs` usa para medir se a partida é justa, e não entra
 * no jogo — lá quem anda é o motor e os bichos.
 */
import { Cerebro, JEITOS, type Intencao, type JeitoNaGuerra } from './cerebro';
import { Partida, type Atleta, type Campo, type EventoDaGuerra, type Time } from './regras';

/** um dado com semente (mulberry32) */
export function dadoComSemente(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Leva o corpo na direção da intenção, com aceleração (como o `Player`) e preso na metade. */
export function moverAtleta(p: Partida, a: Atleta, i: Intencao, jeito: JeitoNaGuerra, dt: number, vel: { x: number; z: number }): void {
  const teto = i.correr ? jeito.correndo : jeito.velocidade;
  let ax = 0, az = 0;
  if (i.andar && p.livre(a)) {
    const dx = i.x - a.x, dz = i.z - a.z, d = Math.hypot(dx, dz);
    if (d > 0.05) {
      // freia chegando, para não passar do ponto
      const quer = Math.min(teto, d * 4);
      ax = (dx / d) * quer - vel.x;
      az = (dz / d) * quer - vel.z;
      a.olhar = Math.atan2(dx, dz);
    }
  } else {
    ax = -vel.x; az = -vel.z;
  }
  const acel = 26 * dt;
  const l = Math.hypot(ax, az);
  if (l > acel) { ax = (ax / l) * acel; az = (az / l) * acel; }
  vel.x += ax; vel.z += az;
  const q0 = p.prender(a.time, a.x + vel.x * dt, a.z + vel.z * dt);
  // as muretas seguram o corpo (no jogo é o colisor, e a cena empurra os bichos)
  const q = p.empurrar(q0.x, q0.z, a.raio);
  a.x = q.x; a.z = q.z;
}

export interface ResultadoDaSimulacao {
  vencedor: Time | null;
  placar: Record<Time, number>;
  /** a duração de cada rodada (s) */
  rodadas: number[];
  jogadas: number;
  acertos: number;
  /** quem acertou quem, para o teste conferir que ninguém acerta o próprio time */
  acertosPorTime: { amigo: number };
  /** algum corpo saiu da sua metade? */
  saiuDaMetade: boolean;
  /** o tempo total (s) */
  tempo: number;
  eventos: number;
  /** a ordem em que cada um saiu, na primeira rodada */
  ordemDeSaida: string[];
  /** da saída do último de `assistindo` (os dois da dupla) até o fim da rodada (s); null se não saíram */
  depoisDeSair: number | null;
  /** bolinhas que bateram numa mureta */
  batidas: number;
  /** muretas que desmancharam */
  desmanchadas: number;
  /** bolinhas feitas abaixado atrás de uma mureta de pé */
  abaixadoAtras: number;
  /** algum corpo ficou dentro de uma mureta de pé? */
  dentroDaMureta: boolean;
}

export interface OpcoesDaSimulacao {
  semente: number;
  /** id → jeito (o nome em `JEITOS` ou o jeito inteiro) */
  times: Array<{ id: string; time: Time; jeito: string | JeitoNaGuerra; altura?: number; raio?: number }>;
  dt?: number;
  rodadasParaVencer?: number;
  campo?: Campo;
  /** teto de tempo (s) */
  teto?: number;
  /** quem, saindo todos, passa a só assistir (a dupla): mede quanto falta dali até o fim */
  assistindo?: string[];
  /** as muretas de neve (`BARRICADAS_DO_CAMPINHO`); sem elas, campo limpo */
  barricadas?: ReadonlyArray<{ x: number; z: number }>;
}

export function simularPartida(op: OpcoesDaSimulacao): ResultadoDaSimulacao {
  const rng = dadoComSemente(op.semente);
  const p = new Partida({ atletas: op.times.map((t) => ({ id: t.id, time: t.time, altura: t.altura, raio: t.raio })), rodadasParaVencer: op.rodadasParaVencer, campo: op.campo, rng, barricadas: op.barricadas });
  const jeitos = new Map(op.times.map((t) => [t.id, typeof t.jeito === 'string' ? JEITOS[t.jeito] : t.jeito]));
  const cerebros = op.times.map((t) => new Cerebro(p, t.id, jeitos.get(t.id)!));
  const vel = new Map(op.times.map((t) => [t.id, { x: 0, z: 0 }]));
  const dt = op.dt ?? 1 / 20;
  const teto = op.teto ?? 600;
  const r: ResultadoDaSimulacao = {
    vencedor: null, placar: p.placar, rodadas: [], jogadas: 0, acertos: 0,
    acertosPorTime: { amigo: 0 }, saiuDaMetade: false, tempo: 0, eventos: 0,
    ordemDeSaida: [], depoisDeSair: null, batidas: 0, desmanchadas: 0, abaixadoAtras: 0, dentroDaMureta: false,
  };
  let saiuTodoMundo: number | null = null;
  let intervalo = 0;
  while (r.tempo < teto) {
    r.tempo += dt;
    if (p.fase === 'intervalo') {
      intervalo -= dt;
      if (intervalo <= 0) {
        p.novaRodada();
        for (const c of cerebros) c.reiniciar();
        for (const v of vel.values()) { v.x = 0; v.z = 0; }
      }
    }
    for (const c of cerebros) {
      const a = p.atleta(c.id);
      if (!a.vivo) continue;
      moverAtleta(p, a, c.pensar(dt), c.jeito, dt, vel.get(c.id)!);
      const q = p.prender(a.time, a.x, a.z);
      if (Math.abs(q.x - a.x) > 1e-6 || Math.abs(q.z - a.z) > 1e-6) r.saiuDaMetade = true;
      const e = p.empurrar(a.x, a.z, a.raio * 0.8);
      if (Math.abs(e.x - a.x) > 1e-6 || Math.abs(e.z - a.z) > 1e-6) r.dentroDaMureta = true;
    }
    const ev: EventoDaGuerra[] = p.passo(dt);
    r.eventos += ev.length;
    for (const e of ev) {
      if (e.tipo === 'soltou') r.jogadas += 1;
      if (e.tipo === 'bateu') r.batidas += 1;
      if (e.tipo === 'desmanchou') r.desmanchadas += 1;
      if (e.tipo === 'abaixou') {
        const a = p.atleta(e.atleta);
        if (p.barricadasDePe().some((b) => b.time === a.time && Math.abs(a.z - b.z) < b.meiaLargura && (a.x - b.x) * p.lado(a.time) > 0 && Math.abs(a.x - b.x) < 1.2)) r.abaixadoAtras += 1;
      }
      if (e.tipo === 'acertou') {
        r.acertos += 1;
        if (p.atleta(e.dono).time === p.atleta(e.atleta).time) r.acertosPorTime.amigo += 1;
        if (p.rodada === 1) r.ordemDeSaida.push(e.atleta);
        if (p.rodada === 1 && saiuTodoMundo === null && op.assistindo?.length && op.assistindo.every((id) => !p.atleta(id).vivo)) saiuTodoMundo = p.tempo;
      }
      if (e.tipo === 'fimDaRodada') {
        if (p.rodada === 1 && saiuTodoMundo !== null) r.depoisDeSair = p.tempo - saiuTodoMundo;
        r.rodadas.push(p.tempo); intervalo = 2;
      }
    }
    if (p.fase === 'fim') break;
  }
  r.vencedor = p.vencedor;
  return r;
}
