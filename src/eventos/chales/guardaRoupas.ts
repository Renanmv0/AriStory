import * as THREE from 'three';
import { ARI, RENAN } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import { RoupasNoArmario, type VaoDeRoupa } from '../../world/chales/guardaRoupas';
import { CONJUNTO_DE_PEIXINHO } from '../../world/itens';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { conversa, suave, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { GANHARAM_OS_ROUPOES, presenteDosRoupoes, roupoesNoCorpo } from './roupoes';

/**
 * O GUARDA-ROUPA DOS CHALÉS (pedido do Renan, 2026-12-28): um no chalé do coração e outro no VIP. É o MESMO de casa
 * (`g.abrirGuardaRoupa()`): as mesmas roupas dos dois, os prêmios e as compras. Na primeira vez, uma conversa rápida com a
 * câmera de perto, e o presente do Seu Aquino (`roupoes.ts`); depois, abre na hora. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export interface GuardaRoupaDoChale {
  id: string; /** onde se fica para abrir */ x: number; z: number; raio: number;
  peca: { group: THREE.Group; dentro: THREE.Group; update(dt: number, perto: boolean): void }; /** a que distância ele nota a dupla */ nota: number; vao: VaoDeRoupa;
  /** a primeira conversa: onde cada um fica, para onde olham e a câmera (o celular em pé tem a dele) */ cena: () => { dupla: ReadonlyArray<readonly [number, number]>; olham: readonly [number, number]; tomada: Tomada };
  falas: readonly Fala[];
  flag: string; memoria: { id: string; title: string; place: string; note: string; icon: string };
}

export function guardaRoupaNoChale(w: WorldBuilder, { cam, t }: { cam: CameraDePerto; t: Relogio }, o: GuardaRoupaDoChale): void {
  const roupas = new RoupasNoArmario(o.peca.dentro, o.vao), meio = o.peca.group.position, doPeixinho = new Set(CONJUNTO_DE_PEIXINHO.map((p) => p.id));
  const vestir = (g: GameAPI): void => {
    // (o conjunto de peixinho não vai no varão: ele tem o gancho dele, que esvazia quando alguém o veste)
    roupas.mostrar([ARI.id, RENAN.id].map((q) => g.wardrobeItems(q).filter((i) => !doPeixinho.has(i.id))));
    const no = roupoesNoCorpo(g); for (const cor of ['azul', 'vermelho'] as const) o.peca.group.traverse((x) => { if (x.name === `peixinho-${cor}`) x.visible = !no[cor]; });
  };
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
      const primeira = !g.flag(o.flag), presente = !g.flag(GANHARAM_OS_ROUPOES); let deRoupao = false;
      if (primeira || presente) {
        const c = o.cena(), [[ax, az], [bx, bz]] = c.dupla, [px, pz] = c.olham, vira = (x: number, z: number): number => Math.atan2(px - x, pz - z), q = c.tomada.de;
        g.lockPlayer(true); g.releasePlayer(ax, az, vira(ax, az)); g.releaseCompanion(bx, bz, vira(bx, bz)); g.lockPlayer(true); g.holdCompanion(px, pz); await cam.ir(c.tomada, 1.2); await t.esperar(0.4);
        if (primeira) {
          // (olhando o armário nas duas primeiras falas; depois viram um para o outro, meio para a câmera)
          await conversa(g, o.falas.slice(0, 2)); const entre = (x: number, z: number): [number, number] => [x + (q.x - x) * 0.4, z + (q.z - z) * 0.4], [vx, vz] = entre(bx, bz), [ux, uz] = entre(ax, az); g.holdCompanion(ux, uz);
          const f0 = vira(ax, az), gira = Math.atan2(Math.sin(Math.atan2(vx - ax, vz - az) - f0), Math.cos(Math.atan2(vx - ax, vz - az) - f0)); await t.durante(0.45, (k) => { g.releasePlayer(ax, az, f0 + gira * suave(k)); g.lockPlayer(true); });
          await conversa(g, o.falas.slice(2)); g.setFlag(o.flag); if (!presente) g.unlock(o.memoria);
        }
        // de frente para a câmera, para mostrar a roupa nova
        if (presente) deRoupao = await presenteDosRoupoes(g, t, () => { vestir(g); g.releasePlayer(ax, az, Math.atan2(q.x - ax, q.z - az)); g.lockPlayer(true); g.releaseCompanion(bx, bz, Math.atan2(q.x - bx, q.z - bz)); g.holdCompanion(q.x, q.z);
          // a tomada dos dois inteiros, da toalha à pantufa
          const mx = (ax + bx) / 2, mz = (az + bz) / 2, dx = q.x - mx, dz = q.z - mz, d = Math.hypot(dx, dz), L = 2.75; cam.cortar({ de: new THREE.Vector3(mx + (dx / d) * L, 1.75, mz + (dz / d) * L), para: new THREE.Vector3(mx, 0.92, mz), fov: 50, fovEmPe: 68, fixa: true });
        });
        await cam.voltar(0.9); g.freeCompanion(); g.lockPlayer(false); if (primeira && presente) g.unlock(o.memoria); // (depois do bilhete, para o aviso não tapar a letra)
      }
      if (deRoupao) return;
      mexeu = g.playerPosition().clone(); g.abrirGuardaRoupa();
    },
  });
}
