import * as THREE from 'three';
import { Caramelo } from '../entities/bichos/aeroportinho/Caramelo';
import { FICHA_DO_POTRINHO, QuatroPatas } from '../entities/bichos/aeroportinho/QuatroPatas';
import type { GameAPI, SceneAmbient, SceneDef } from '../core/types';
import { Vento } from '../core/shaders';
import { CameraDePerto, relogio, ritmoDoAeroporto, suave } from '../eventos/aeroporto/ajudantes';
import { A, CARAMELO as C, R } from '../eventos/aeroporto/prosa';
import { EmCena } from '../eventos/aeroportinho/oCaramelo';
import { CENA_DO_AEROPORTINHO, CENA_DO_TAXI, CENA_DOS_CHALES, CHEGANDO_DE_TAXI, JA_FORAM_DE_TAXI, TAXI_DE_VOLTA } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import { morrosEmVolta } from '../world/aeroportinho/campo';
import { eixo, montarAEstradinha, naBeira, rumo, VOLTA } from '../world/aeroportinho/estradinha';
import { Taxi } from '../world/aeroportinho/taxi';
import { NuvensAoLonge } from '../world/aeroporto/nuvensAoLonge';
import { Particulas } from '../world/particulas';
import { tapeteDeGrama } from '../world/texturasDeChao';

/**
 * A CORRIDA DE TÁXI do aeroportinho aos chalés, e de volta (pedido do Renan, 2026-12-24: "pegarmos um táxi para ir até o
 * chalezinho"). Ninguém dirige aqui: é cena, com o Caramelo no volante e os dois atrás. O azulejo da estrada se repete, então
 * o carro roda enquanto a conversa durar. Na primeira vez a corrida é inteira (a placa, o potrinho, o motor que morre e o
 * segredo dos primos); nas outras, curta. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const AMBIENTE: SceneAmbient = { sky: 0xcfe8f2, fog: 0xd6ebe6, fogNear: 70, fogFar: 158, sunColor: 0xfff0d0, sunIntensity: 1.95, ambientColor: 0xe0f0ec, ambientIntensity: 1.1 };
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), FAIXA = -0.12;
interface Visao { de: THREE.Vector3; para: THREE.Vector3; fov: number; emPe: number; /** a câmera fica no chão, vendo passar */ parada?: boolean }
/** as tomadas, medidas no táxi (`+Z` é a frente, `+X` o lado do Caramelo) */
const VISOES = {
  larga: { de: V(6.6, 3.7, 9.6), para: V(-0.2, 0.9, 1.2), fov: 46, emPe: 62 }, atras: { de: V(-1.9, 2.9, -6.9), para: V(0.2, 1.15, 5), fov: 52, emPe: 66 }, turma: { de: V(-0.55, 1.72, 2.62), para: V(0.06, 1.3, -0.4), fov: 43, emPe: 56 },
  lado: { de: V(-3.7, 1.62, 0.85), para: V(0.1, 1.2, -0.42), fov: 42, emPe: 60 }, ele: { de: V(-0.35, 1.62, 1.95), para: V(0.42, 1.34, 0.2), fov: 44, emPe: 54 }, osDois: { de: V(0.0, 1.62, 1.3), para: V(0.0, 1.36, -0.8), fov: 48, emPe: 62 },
  placa: { de: V(-4.05, 1.3, -3.7), para: V(-1.5, 1.15, 5.0), fov: 46, emPe: 60, parada: true }, corrida: { de: V(-6.4, 1.5, 5.6), para: V(-1.0, 1.0, -0.4), fov: 50, emPe: 86 }, manivela: { de: V(-3.35, 1.3, 4.35), para: V(0.05, 0.95, 1.95), fov: 48, emPe: 62 },
} satisfies Record<string, Visao>;
/** o que o teste lê */
export const depuracaoDoTaxi: { s: number; v: number; ritmo: typeof ritmoDoAeroporto } = { s: 0, v: 0, ritmo: ritmoDoAeroporto };

export const estradinhaDoTaxi: SceneDef = {
  id: CENA_DO_TAXI,
  name: 'A estradinha',
  subtitle: 'logo ali',
  ambient: AMBIENTE,
  musica: () => 'aeroportinho',
  spawn: { x: eixo(6), z: 6, facing: 0 },
  build(w) {
    const g = w.game, vento = new Vento(), t = relogio(w), cam = new CameraDePerto(g, t); w.setBounds(-60, -20, 60, VOLTA + 40); w.ground({ width: 720, depth: 1080, color: P.grass, textura: tapeteDeGrama(9), pedaco: [18, 18] }); const estrada = montarAEstradinha(w, vento), morros = morrosEmVolta(0, 0, 8), nuvens = new NuvensAoLonge(5, 331); w.root.add(morros, nuvens.group);
    const taxi = new Taxi(); taxi.comMalas(true); taxi.sacode = 1; taxi.ligado = 1; w.add(taxi.group); const solto = { minX: -40, maxX: 40, minZ: -400, maxZ: 600 };
    const ele = new Caramelo(solto); ele.entrarEmServico(); ele.vestir('taxi', true); const cena = new EmCena(ele, t); w.add(ele.group);
    const potro = new QuatroPatas(solto, FICHA_DO_POTRINHO); potro.entrarEmServico(); w.add(potro.group); potro.group.visible = false; let doPotro: { z: number; l: number; v: number } | null = null;
    const poeira = new Particulas(110, 0.05, 0.7, 6); poeira.malha.userData.semSombra = true; w.root.add(poeira.malha); let voltas = 0, solta = 0;
    // ---------------------------------------------------------------- o carro na conta da pista, e a câmera nele
    let z = 6, v = 7, alvoV = 7, primeiro = true, visao: Visao = VISOES.larga, ate = 0, dura = 0, antes: Visao | null = null, preso = 0; const de = V(0, 0, 0), para = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0);
    const cortar = (q: Visao, em = z): void => { antes = null; visao = q; preso = em; }, deslizar = (q: Visao, s: number): void => { antes = visao; visao = q; ate = 0; dura = s; };
    const naVisao = (q: Visao, onde: number, alvoDe: THREE.Vector3, alvoPara: THREE.Vector3): void => { const r = rumo(onde), c = Math.cos(r), s = Math.sin(r), x = eixo(onde) + c * FAIXA, zz = onde - s * FAIXA; for (const [p, o] of [[q.de, alvoDe], [q.para, alvoPara]] as const) o.set(x + c * p.x + s * p.z, p.y, zz - s * p.x + c * p.z); };
    const sentar = (): void => { ele.sentado = true; ele.tarefa = 'dirigir'; ele.pararDeEncarar(); taxi.assentos.motorista.add(ele.group); ele.group.position.set(0, -0.23, 0); ele.group.rotation.set(0, 0, 0); };
    const mudarDeLugar = (): void => { const zero = V(0, -0.47, 0); g.ridePlayer(taxi.assentos.tras[g.playerName() === 'Ari' ? 0 : 1], zero, 1, 0); g.rideCompanion(taxi.assentos.tras[g.playerName() === 'Ari' ? 1 : 0], zero, 1, 0); g.poseNoCarro('jogador', 'passageiro'); g.poseNoCarro('parceiro', 'passageiro'); };
    const punhos = [V(0, 0, 0), V(0, 0, 0)] as const;

    w.onUpdate((dt) => {
      if (primeiro) { primeiro = false; g.lockPlayer(true); mudarDeLugar(); sentar(); void viagem(g); }
      vento.tique(dt); v += (alvoV - v) * (1 - Math.exp(-dt * (alvoV < v ? 1.7 : 1.1))); if (alvoV === 0 && v < 0.05) v = 0; z += v * dt; if (z >= VOLTA) { z -= VOLTA; preso -= VOLTA; voltas++; if (doPotro) doPotro.z -= VOLTA; if (potro.group.visible) potro.group.position.z -= VOLTA; }
      const r = rumo(z), x = eixo(z) + Math.cos(r) * FAIXA; taxi.group.position.set(x, 0, z - Math.sin(r) * FAIXA); taxi.group.rotation.y = r; taxi.curva = Math.max(-1, Math.min(1, (rumo(z + 5) - r) * 6)); taxi.update(dt, v * dt); estrada.update(dt, z); depuracaoDoTaxi.s = z + voltas * VOLTA; depuracaoDoTaxi.v = v;
      if (ele.sentado) taxi.punhos.forEach((p, i) => { ele.agarra[i] = p.getWorldPosition(punhos[i]); }); else ele.agarra[0] = ele.agarra[1] = null; ele.update(dt);
      if (doPotro) { doPotro.z += doPotro.v * dt; const [px, pz] = naBeira(doPotro.z, doPotro.l); potro.seguir(px, pz, 20); potro.group.position.set(px, 0, pz); potro.group.rotation.y = rumo(doPotro.z); } if (potro.group.visible) potro.update(dt);
      // a poeira sai das rodas de trás, no referencial da corrida (a emenda do azulejo não faz ela pular)
      solta += v * dt; while (solta > 0.42) { solta -= 0.42; const s = Math.random() < 0.5 ? -1 : 1, q = Math.random(); poeira.emitir({ x: taxi.group.position.x + Math.cos(r) * s * 0.8 - Math.sin(r) * 1.6, y: 0.12, z: taxi.group.position.z - Math.sin(r) * s * 0.8 - Math.cos(r) * 1.6 + voltas * VOLTA, vx: s * 0.3 + (q - 0.5) * 0.5, vy: 0.35 + q * 0.6, vz: v * 0.16, vida: 1.3 + q, tamanho: 0.2 + q * 0.3, cor: q > 0.5 ? 0xe2c294 : 0xf0dbb8, gravidade: 0.1, arrasto: 1.3, balanco: 0.2 }); } poeira.malha.position.z = -voltas * VOLTA; poeira.update(dt);
      const onde = visao.parada ? preso : z; naVisao(visao, onde, de, para); if (antes) { ate = Math.min(1, ate + dt / dura); const k = suave(ate); naVisao(antes, z, a, b); de.lerpVectors(a, de, k); para.lerpVectors(b, para, k); if (ate >= 1) antes = null; } const emPe = innerWidth / innerHeight < 0.8; cam.seguir(de, para, emPe ? visao.emPe : visao.fov);
      morros.position.set(0, 0, z); nuvens.group.visible = true; nuvens.update(dt, 0, z);
    });
    // ---------------------------------------------------------------- a viagem
    const motor = (): void => { void (async () => { for (;;) { if (v > 1.2) g.som('motorDoBebito', 1); await t.esperar(1.15); if (acabou) return; } })(); }; let acabou = false;
    /** espera o carro chegar num ponto do azulejo (no máximo uma volta inteira) */
    const passar = async (alvo: number): Promise<void> => { const s0 = z + voltas * VOLTA, falta = ((alvo - z) % VOLTA + VOLTA) % VOLTA; while (z + voltas * VOLTA < s0 + falta) await t.esperar(0.05); };
    const proximaPlaca = (folga: number): number => { const p = estrada.placas.map((q) => ((q - folga - z) % VOLTA + VOLTA) % VOLTA); return estrada.placas[p.indexOf(Math.min(...p))] - folga; };
    /** a placa no canto da tela, e o táxi passando por ela */
    const aPlaca = async (): Promise<void> => { const p = proximaPlaca(9); await passar(p); cortar(VISOES.placa, z + 9); await t.esperar(3.1); };
    const soltarOPotro = (): void => { potro.group.visible = true; potro.tarefa = 'solto'; doPotro = { z: z - 13, l: -3.4, v: v + 3.4 }; }, emparelhar = (): void => { if (doPotro) doPotro.v = alvoV + 0.15; }, disparar = (): void => { if (doPotro) doPotro.v = alvoV + 4.2; }, guardarOPotro = (): void => { potro.group.visible = false; doPotro = null; };
    const chegar = async (q: GameAPI, volta: boolean): Promise<void> => { await q.escurecerTela(true); acabou = true; q.poseNoCarro('jogador', null); q.poseNoCarro('parceiro', null); q.setCameraOmbro(null); q.setFlag(JA_FORAM_DE_TAXI); if (volta) { q.setFlag(TAXI_DE_VOLTA, false); q.goTo(CENA_DO_AEROPORTINHO, 'taxi'); } else { q.setFlag(CHEGANDO_DE_TAXI); q.goTo(CENA_DOS_CHALES, 'do-taxi'); } };

    const viagem = async (q: GameAPI): Promise<void> => {
      motor(); const volta = q.flag(TAXI_DE_VOLTA), primeira = !q.flag(JA_FORAM_DE_TAXI) && !volta; cortar(VISOES.larga); await t.esperar(primeira ? 3.4 : 2.4);
      if (!primeira) {
        cortar(VISOES.turma); await cena.falas(q, volta ? [[C, 'E aí? Gostaram de lá?', 'dirigir'], [A, 'Eu moraria naquele chalé.'], [R, 'Você diz isso de todo lugar que tem cama.'], [C, 'O meu primo do aeroporto falou que vocês voltam.', 'dirigir'], [A, 'O teu primo é muito esperto.']] : [[C, 'Chalés, né? Eu decorei o caminho: é reto.', 'dirigir'], [A, 'E a curva?'], [C, 'A curva é reta com vontade.', 'dirigir']]);
        soltarOPotro(); cortar(VISOES.corrida); await t.esperar(3.3); emparelhar(); g.som('cascos'); await cena.falas(q, [[A, 'Olha o ônibus!'], [R, 'Hoje ele está no horário.']]); disparar(); cortar(VISOES.atras); await t.esperar(2.6); guardarOPotro(); await chegar(q, volta); return;
      }
      // ---- as boas-vindas, e o mato
      cortar(VISOES.turma); await cena.falas(q, [[C, 'Bem-vindos ao táxi! Tem laranja no porta-malas. Tem um pneu também.', 'dirigir'], [R, 'Obrigado, a gente acabou de comer.'], [C, 'À esquerda, mato. À direita, mato.', 'dirigir'], [A, 'E lá na frente?'], [C, 'Surpresa!', 'dirigir']]); cortar(VISOES.atras); await t.esperar(1.9); cortar(VISOES.ele); await cena.falas(q, [[C, '(É mato.)', 'dirigir']]);
      // ---- a placa
      await aPlaca(); cortar(VISOES.osDois); await cena.falas(q, [[R, 'A gente já passou por essa placa?'], [C, 'É outra! É igual, mas é outra.', 'dirigir']]); cortar(VISOES.atras); await aPlaca(); cortar(VISOES.osDois); await cena.falas(q, [[A, 'Renan. Tem a mesma laranja embaixo.'], [R, 'Eu vi.']]);
      // ---- o potrinho
      soltarOPotro(); cortar(VISOES.corrida); await t.esperar(1.6); g.som('cascos'); await t.esperar(1.7); emparelhar(); await cena.falas(q, [[A, 'A gente tá sendo ultrapassado por um cavalo!']]); disparar(); g.som('cascos'); await t.esperar(1.0); cortar(VISOES.ele); await cena.falas(q, [[C, 'Aquele? Aquele é o ônibus.', 'dirigir']]); cortar(VISOES.atras); await t.esperar(2.4); guardarOPotro();
      // ---- a família
      cortar(VISOES.turma); await cena.falas(q, [[A, 'A tua família é grande, né?'], [C, 'Enorme! Tem o da torre, o das malas, o da alfândega, o do café…', 'dirigir'], [R, 'E mora todo mundo onde?'], [C, 'Numa casinha. Pequenininha.', 'dirigir'], [R, 'Cabe todo mundo?'], [C, 'Cabe certinho.', 'dirigir']]);
      // ---- o motor morre, e ele desce para girar a manivela
      cortar(VISOES.larga); g.som('motorPipoco'); taxi.tranco(1.1); await t.esperar(0.45); alvoV = 0; taxi.ligado = 0; taxi.tranco(-0.9); g.som('motorPipoco'); await t.esperar(2.6); cortar(VISOES.turma); await cena.falas(q, [[C, 'Ele faz isso. Ele gosta de pensar um pouquinho.', 'dirigir'], [C, 'Eu vou chamar o meu primo mecânico!', 'dirigir']]);
      await q.escurecerTela(true); ele.sentado = false; ele.agarra[0] = ele.agarra[1] = null; taxi.group.add(ele.group); ele.group.position.set(0.0, 0, 2.62); ele.group.rotation.set(0, Math.PI, 0); ele.tarefa = 'manivela'; for (let i = 0; i < 12; i++) ele.update(0.05); cortar(VISOES.manivela); await q.escurecerTela(false); for (let i = 0; i < 3; i++) { g.som('manivela', i); await t.esperar(0.75); }
      cortar(VISOES.osDois); await cena.falas(q, [[A, 'Renan. É ele, né?'], [R, 'É ele.'], [A, 'Em todos.'], [R, 'A gente conta que já sabe?'], [A, '…Nunca.']]); cortar(VISOES.manivela); g.som('manivela', 1); await t.esperar(0.7); g.som('motorPipoco'); taxi.ligado = 1; taxi.tranco(1); ele.tarefa = 'orgulho'; await t.esperar(0.4); await cena.falas(q, [[C, 'PEGOU!', 'orgulho']]);
      await q.escurecerTela(true); sentar(); for (let i = 0; i < 12; i++) ele.update(0.05); alvoV = 7; v = 4; cortar(VISOES.turma); await q.escurecerTela(false); await t.esperar(0.6); await cena.falas(q, [[C, 'O meu primo mecânico deu um jeito!', 'dirigir'], [A, 'Fala pra ele que ele é o melhor mecânico que eu já vi.'], [C, '…', 'dirigir'], [C, 'Ele vai ficar tão feliz.', 'dirigir']]); q.som('coracao');
      q.unlock({ id: 'viagem-taxi', title: 'A família do Caramelo', place: 'A estradinha', note: 'O da torre, o das malas, o da alfândega, o do café, o do táxi e o mecânico. Moram todos numa casinha, e cabe certinho.', icon: '🚕' });
      deslizar(VISOES.larga, 3.2); await t.esperar(3.4); await cena.falas(q, [[R, 'Escuta. É água?'], [A, 'É o rio! A gente chegou!']]); await chegar(q, false);
    };
  },
};
