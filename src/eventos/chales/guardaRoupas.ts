import * as THREE from 'three';
import { ARI, RENAN } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import { RoupasNoArmario, type VaoDeRoupa } from '../../world/chales/guardaRoupas';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { conversa, suave, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../aeroporto/ajudantes';

/**
 * O GUARDA-ROUPA DOS CHALÉS (pedido do Renan, 2026-12-28): um no chalé do coração e outro no VIP. É o MESMO de casa
 * (`g.abrirGuardaRoupa()`): as mesmas roupas dos dois, os prêmios e as compras. Na primeira vez, uma conversa rápida com a
 * câmera de perto; depois, abre na hora. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export interface GuardaRoupaDoChale {
  id: string; /** onde se fica para abrir */ x: number; z: number; raio: number;
  peca: { group: THREE.Group; dentro: THREE.Group; update(dt: number, perto: boolean): void }; /** a que distância ele nota a dupla */ nota: number; vao: VaoDeRoupa;
  /** a primeira conversa: onde cada um fica, para onde olham e a câmera (o celular em pé tem a dele) */ cena: () => { dupla: ReadonlyArray<readonly [number, number]>; olham: readonly [number, number]; tomada: Tomada };
  falas: readonly Fala[];
  flag: string; memoria: { id: string; title: string; place: string; note: string; icon: string };
}

export function guardaRoupaNoChale(w: WorldBuilder, { cam, t }: { cam: CameraDePerto; t: Relogio }, o: GuardaRoupaDoChale): void {
  const roupas = new RoupasNoArmario(o.peca.dentro, o.vao), meio = o.peca.group.position, vestir = (g: GameAPI): void => roupas.mostrar([g.wardrobeItems(ARI.id), g.wardrobeItems(RENAN.id)]);
  // a roupa que saiu do armário sai do varão: refaz quando a dupla volta a andar (com o painel aberto ninguém anda)
  let montou = false, mexeu: THREE.Vector3 | null = null;
  w.onUpdate((dt) => {
    const g = w.game, p = g.playerPosition(); if (!montou) { montou = true; vestir(g); }
    if (mexeu && Math.hypot(p.x - mexeu.x, p.z - mexeu.z) > 0.05) { mexeu = null; vestir(g); }
    o.peca.update(dt, Math.hypot(p.x - meio.x, p.z - meio.z) < o.nota);
  });
  w.interact({
    id: o.id, x: o.x, z: o.z, radius: o.raio, label: 'Abrir o guarda-roupa', icon: '👕',
    onInteract: async (g) => {
      if (!g.flag(o.flag)) {
        const c = o.cena(), [[ax, az], [bx, bz]] = c.dupla, [px, pz] = c.olham, vira = (x: number, z: number): number => Math.atan2(px - x, pz - z);
        g.lockPlayer(true); g.releasePlayer(ax, az, vira(ax, az)); g.releaseCompanion(bx, bz, vira(bx, bz)); g.lockPlayer(true); g.holdCompanion(px, pz); await cam.ir(c.tomada, 1.2); await t.esperar(0.4);
        // (olhando o armário nas duas primeiras falas; depois viram um para o outro, meio para a câmera)
        await conversa(g, o.falas.slice(0, 2)); const q = c.tomada.de, entre = (x: number, z: number): [number, number] => [x + (q.x - x) * 0.4, z + (q.z - z) * 0.4], [vx, vz] = entre(bx, bz), [ux, uz] = entre(ax, az); g.holdCompanion(ux, uz);
        const f0 = vira(ax, az), gira = Math.atan2(Math.sin(Math.atan2(vx - ax, vz - az) - f0), Math.cos(Math.atan2(vx - ax, vz - az) - f0)); await t.durante(0.45, (k) => { g.releasePlayer(ax, az, f0 + gira * suave(k)); g.lockPlayer(true); });
        await conversa(g, o.falas.slice(2)); await cam.voltar(0.9); g.freeCompanion(); g.lockPlayer(false); g.setFlag(o.flag); g.unlock(o.memoria);
      }
      mexeu = g.playerPosition().clone(); g.abrirGuardaRoupa();
    },
  });
}
