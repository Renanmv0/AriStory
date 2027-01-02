import * as THREE from 'three';
import { Caramelo } from '../../entities/bichos/aeroportinho/Caramelo';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { Taxi } from '../../world/aeroportinho/taxi';
import { DESCIDA, VAGA_DO_TAXI as VT, zDoTaxi } from '../../world/chales/estacionamentoDeTerra';
import { Particulas } from '../../world/particulas';
import type { CameraDePerto, Relogio, Tomada } from '../aeroporto/ajudantes';
import { A, CARAMELO as C, prosaDePerto, R } from '../aeroporto/prosa';
import type { FinalNaVillaKoi } from '../avesso/asCarpas/naVillaKoi';
import { EmCena, type Passo } from '../aeroportinho/oCaramelo';
import { escolherAVolta } from '../bebitoMobile/partida';
import { mapaDoBebitoNestaPagina } from '../BebitoMobile';
import { viagemRapidaLiberada } from '../viagemRapida';
import { CENA_DO_TAXI, CHEGANDO_DE_TAXI, CHEGARAM_NA_CIDADEZINHA, LA_NO_DESTINO, MALAS_DESPACHADAS, TAXI_DE_VOLTA } from '../ViagemDosBebitos';

/**
 * O TÁXI NO ESTACIONAMENTO dos chalés: ele chega pela estradinha, os dois descem e pagam a corrida (um "au": o taxímetro só
 * conta isso). Depois ele fica ali, esperando a volta. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), DELE = { x: VT.x + 0.95, z: VT.z + 1.62, giro: 0.5 };
const PRIMEIRA = 'viagem:pagou-um-au';

export function taxiNoEstacionamento(w: WorldBuilder, { cam, t, final }: { cam: CameraDePerto; t: Relogio; final?: FinalNaVillaKoi | null }): { update(dt: number): void } {
  const taxi = new Taxi(); taxi.comMalas(false); w.add(w.place(taxi.group, VT.x, 0, VT.z, VT.giro)); w.blockBox(VT.x, VT.z, 2.3, 0.95);
  const c = new Caramelo({ minX: -60, maxX: -28, minZ: 14, maxZ: 30 }); c.entrarEmServico(); c.vestir('taxi', true); w.add(c.group); const ele = new EmCena(c, t); w.blockCircle(DELE.x, DELE.z, 0.34);
  const poeira = new Particulas(80, 0.05, 0.7, 6); poeira.malha.userData.semSombra = true; w.root.add(poeira.malha); let primeiro = true, sentado = false, v = 0; const punhos = [V(0, 0, 0), V(0, 0, 0)] as const;
  const dePosto = (): void => { sentado = false; c.sentado = false; c.agarra[0] = c.agarra[1] = null; w.root.add(c.group); ele.por(DELE.x, DELE.z, DELE.giro); };
  const T = { estrada: { de: V(-34.2, 1.55, 25.6), para: V(-45.5, 1.0, 21.8), fov: 50, fovEmPe: 68, fixa: true }, porta: { de: V(-34.6, 1.65, 24.4), deEmPe: V(-32.7, 2.0, 26.0), para: V(-37.9, 0.95, 21.0), fov: 46, fovEmPe: 74, fixa: true }, portico: { de: V(-37.4, 2.1, 24.4), para: V(-27.2, 1.6, 21.2), fov: 48, fovEmPe: 62, fixa: true } } satisfies Record<string, Tomada>;

  const chegar = async (g: GameAPI): Promise<void> => {
    const nova = !g.flag(PRIMEIRA); g.setFlag(CHEGANDO_DE_TAXI, false); g.lockPlayer(true); const zero = V(0, -0.47, 0), ari = g.playerName() === 'Ari'; g.ridePlayer(taxi.assentos.tras[ari ? 0 : 1], zero, 1, 0); g.rideCompanion(taxi.assentos.tras[ari ? 1 : 0], zero, 1, 0); g.poseNoCarro('jogador', 'passageiro'); g.poseNoCarro('parceiro', 'passageiro');
    sentado = true; c.sentado = true; c.tarefa = 'dirigir'; c.pararDeEncarar(); taxi.assentos.motorista.add(c.group); c.group.position.set(0, -0.23, 0); c.group.rotation.set(0, 0, 0); taxi.comMalas(true); taxi.ligado = 1; taxi.sacode = 1; cam.cortar(T.estrada); g.som('motorDoBebito');
    const X0 = -64, dura = nova ? 4.8 : 3.4; let x = X0, ronca = 0; const para = V(-46, 1, 21.8); const por = (q: number): void => { const z = zDoTaxi(q), a = Math.atan2(0.4, zDoTaxi(q + 0.4) - z); taxi.group.position.set(q, 0, z); taxi.group.rotation.y = a; taxi.curva = Math.max(-1, Math.min(1, (Math.atan2(0.4, zDoTaxi(q + 1.8) - zDoTaxi(q + 1.4)) - a) * 5)); }; por(X0);
    await t.durante(dura, (k, dt) => { const q = X0 + (VT.x - X0) * (1 - (1 - k) * (1 - k)); v = (q - x) / Math.max(dt, 1e-3); x = q; por(q); para.set(-46 + 7.4 * k * k, 1.0, 21.8 - 1.2 * k * k); cam.seguir(T.estrada.de, para, innerWidth / innerHeight < 0.8 ? 68 : 50); ronca -= dt; if (ronca <= 0 && k < 0.85) { ronca = 0.95; g.som('motorDoBebito', 1); } if (Math.random() < v * dt * 1.6) { const s = Math.random() < 0.5 ? -1 : 1, a = Math.random(); poeira.emitir({ x: q - 1.7, y: 0.12, z: zDoTaxi(q - 1.7) + s * 0.8, vx: v * 0.12, vy: 0.4 + a * 0.6, vz: s * (0.3 + a * 0.5), vida: 1.3 + a, tamanho: 0.2 + a * 0.3, cor: a > 0.5 ? 0xe2c294 : 0xf0dbb8, gravidade: 0.1, arrasto: 1.4, balanco: 0.2 }); } });
    v = 0; taxi.curva = 0; taxi.group.position.set(VT.x, 0, VT.z); taxi.group.rotation.y = VT.giro; taxi.tranco(0.8); g.som('freadaDoBebito'); await t.esperar(0.5); g.som('motorPipoco'); taxi.ligado = 0; await t.esperar(0.6); g.som('portaDoBebito');
    await g.escurecerTela(true); g.poseNoCarro('jogador', null); g.poseNoCarro('parceiro', null); taxi.comMalas(false); dePosto(); const eu: readonly [number, number] = [DESCIDA.x - 1.15, DESCIDA.z + 0.35], par: readonly [number, number] = [DESCIDA.x - 1.8, DESCIDA.z + 0.98], lado = (x: number, z: number): number => Math.atan2(-35.6 - x, 23.0 - z);
    g.releasePlayer(eu[0], eu[1], lado(eu[0], eu[1])); g.releaseCompanion(par[0], par[1], lado(par[0], par[1])); g.lockPlayer(true); g.holdCompanion(-35.6, 23.0); c.encarar(DELE.x + 0.4, DELE.z + 5); cam.cortar(T.porta); await g.escurecerTela(false);
    const carinho = async (): Promise<void> => { c.tarefa = 'cochichar'; await t.esperar(0.5); c.receberCarinho(); g.som('coracao'); await t.esperar(1.3); c.tarefa = 'esperar'; };
    if (nova) {
      await ele.falas(g, [[C, 'CHEGAMOS! Tirando a hora que parou, foi sem parar!', 'orgulho'], [R, 'Quanto deu?'], [C, 'Deu um AU.', 'esperar'], [A, 'Quanto é um AU?'], [C, '(abaixa a cabeça e espera)', 'cochichar'], [A, 'Ah! Sei quanto é.']]); await carinho(); await ele.falas(g, [[C, '…Pode ficar com o troco.', 'esperar'], [C, 'As malas já foram na frente. O meu primo carregador levou!', 'apontar'], [R, 'Rápido, ele.'], [C, 'O mais rápido da família.', 'orgulho']]); await cam.ir(T.portico, 1.8); await ele.falas(g, [[A, 'Renan, olha essa entrada…'], [R, 'Vamos?']]); g.setFlag(PRIMEIRA);
    } else { await ele.falas(g, [[C, 'Chegamos! Deu um AU.', 'esperar'], [A, 'Vem cá buscar.']]); await carinho(); }
    await cam.voltar(1.4); g.freeCompanion(); g.lockPlayer(false); prompt.enabled = true;
  };

  let papos = 0; const PAPO: ReadonlyArray<readonly Passo[]> = [[[C, 'Eu espero aqui. O taxímetro está desligado. Ele nunca ligou.', 'esperar']], [[C, 'Um castor me pediu carteira de motorista.', 'procurar'], [R, 'E você tem?'], [C, 'Tenho uma de vacinação.', 'orgulho']]];
  const prompt = w.interact({
    id: 'chales:taxi', x: DELE.x - 0.3, z: DELE.z + 0.9, radius: 1.35, label: 'Falar com o Caramelo do táxi', icon: '🚕', highlight: taxi.group, priority: 1,
    onInteract: async (g) => {
      let vai = false, rapida = false; await prosaDePerto(g, cam, { bicho: c, x: DELE.x, z: DELE.z, rosto: 0.98, giro: DELE.giro, frente: -0.75, longe: 1.1, lado: 1 }, async () => { if (await final?.doCaramelo(g, (l) => ele.falas(g, l as readonly Passo[]))) return; await ele.falas(g, PAPO[papos++ % 2]); const pode = viagemRapidaLiberada(g) && mapaDoBebitoNestaPagina(), i = await g.ask('Voltar pro aeroportinho de táxi?', ['Voltar', ...(pode ? ['Viagem rápida'] : []), 'Ficar mais um pouco']); rapida = pode && i === 1; vai = i === 0; if (rapida) await ele.falas(g, [[C, 'Rápida? Eu tenho um primo que conhece um atalho!', 'orgulho']]); else if (vai) await ele.falas(g, [[A, 'Tchau, rio.'], [C, 'Ele volta. Ele só sabe passar.', 'esperar']]); else await ele.falas(g, [[C, 'Isso! Fica! Eu também fico!', 'orgulho']]); }); c.tarefa = 'esperar'; if (rapida) { await escolherAVolta(g); return; } if (!vai) return;
      g.lockPlayer(true); await g.escurecerTela(true); g.setFlag(LA_NO_DESTINO); g.setFlag(CHEGARAM_NA_CIDADEZINHA); g.setFlag(MALAS_DESPACHADAS, false); g.setFlag(TAXI_DE_VOLTA); g.setCameraOmbro(null); g.goTo(CENA_DO_TAXI);
    },
  });
  return { update(dt) {
    if (primeiro) { primeiro = false; if (w.game.flag(CHEGANDO_DE_TAXI)) { prompt.enabled = false; void chegar(w.game); } else dePosto(); }
    taxi.update(dt, v * dt); if (sentado) taxi.punhos.forEach((p, i) => { c.agarra[i] = p.getWorldPosition(punhos[i]); }); c.update(dt); poeira.update(dt);
  } };
}
