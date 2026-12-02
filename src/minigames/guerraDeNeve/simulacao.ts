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
  const q = p.prender(a.time, a.x + vel.x * dt, a.z + vel.z * dt);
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
}

export interface OpcoesDaSimulacao {
  semente: number;
  /** id → jeito (o nome em `JEITOS` ou o jeito inteiro) */
  times: Array<{ id: string; time: Time; jeito: string | JeitoNaGuerra; altura?: number }>;
  dt?: number;
  rodadasParaVencer?: number;
  campo?: Campo;
  /** teto de tempo (s) */
  teto?: number;
}

export function simularPartida(op: OpcoesDaSimulacao): ResultadoDaSimulacao {
  const rng = dadoComSemente(op.semente);
  const p = new Partida({ atletas: op.times.map((t) => ({ id: t.id, time: t.time, altura: t.altura })), rodadasParaVencer: op.rodadasParaVencer, campo: op.campo, rng });
  const jeitos = new Map(op.times.map((t) => [t.id, typeof t.jeito === 'string' ? JEITOS[t.jeito] : t.jeito]));
  const cerebros = op.times.map((t) => new Cerebro(p, t.id, jeitos.get(t.id)!));
  const vel = new Map(op.times.map((t) => [t.id, { x: 0, z: 0 }]));
  const dt = op.dt ?? 1 / 20;
  const teto = op.teto ?? 600;
  const r: ResultadoDaSimulacao = {
    vencedor: null, placar: p.placar, rodadas: [], jogadas: 0, acertos: 0,
    acertosPorTime: { amigo: 0 }, saiuDaMetade: false, tempo: 0, eventos: 0,
  };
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
    }
    const ev: EventoDaGuerra[] = p.passo(dt);
    r.eventos += ev.length;
    for (const e of ev) {
      if (e.tipo === 'soltou') r.jogadas += 1;
      if (e.tipo === 'acertou') {
        r.acertos += 1;
        if (p.atleta(e.dono).time === p.atleta(e.atleta).time) r.acertosPorTime.amigo += 1;
      }
      if (e.tipo === 'fimDaRodada') { r.rodadas.push(p.tempo); intervalo = 2; }
    }
    if (p.fase === 'fim') break;
  }
  r.vencedor = p.vencedor;
  return r;
}
