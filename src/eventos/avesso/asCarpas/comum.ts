import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import { circuloEncosta } from '../../../world/collision';
import type { Interactable } from '../../../world/Interactable';
import type { WorldBuilder } from '../../../world/WorldBuilder';

/** ============================ O QUE AS CENAS DO FINAL DIVIDEM: quem é quem, a hora certa de começar, e o prompt que cede a vez */
export const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** do quadro de um lugar (a frente é o `+Z` dele) para o mundo */
export const noQuadro = (o: { x: number; z: number; giro: number }) => (x: number, y: number, z: number): THREE.Vector3 => v(o.x + Math.cos(o.giro) * x + Math.sin(o.giro) * z, y, o.z - Math.sin(o.giro) * x + Math.cos(o.giro) * z);
export const rumo = (de: { x: number; z: number }, para: { x: number; z: number }): number => Math.atan2(para.x - de.x, para.z - de.z);
export const emPe = (): boolean => innerWidth / innerHeight < 0.8;
export type Dos2 = 'ari' | 'renan';
export const corpoDe = (g: GameAPI, q: Dos2): 'jogador' | 'parceiro' => (g.playerId() === q ? 'jogador' : 'parceiro');
export const ondeEsta = (g: GameAPI, q: Dos2): THREE.Vector3 => (corpoDe(g, q) === 'jogador' ? g.playerPosition() : g.companionPosition());
/** põe o Ari e o Renan, cada um no seu lugar, seja quem for que se joga; `olha` é um ponto para os dois, ou um para cada */
export function por(g: GameAPI, ari: THREE.Vector3, renan: THREE.Vector3, olha: { x: number; z: number }, olhaRenan = olha): void {
  const euSouAri = g.playerId() === 'ari', [eu, ele, oe, ol] = euSouAri ? [ari, renan, olha, olhaRenan] : [renan, ari, olhaRenan, olha];
  g.lockPlayer(true); g.releasePlayer(eu.x, eu.z, rumo(eu, oe)); g.releaseCompanion(ele.x, ele.z, rumo(ele, ol)); g.lockPlayer(true); g.holdCompanion(ol.x, ol.z);
}
/** os dois LADO A LADO de frente para uma direção (`dir`, para onde a câmera vai ficar): quem joga não sai do lugar, e o outro vem para o lado que estiver livre */
export function ladoALado(w: WorldBuilder, g: GameAPI, dir: THREE.Vector3, vao = 0.98): { meio: THREE.Vector3; ari: THREE.Vector3; renan: THREE.Vector3 } {
  const eu = g.playerPosition().clone(), lado = v(dir.z, 0, -dir.x), cabe = (q: THREE.Vector3): boolean => !circuloEncosta(q.x, q.z, 0.34, w.colliders), vagas = [1, -1].map((s) => eu.clone().addScaledVector(lado, s * vao)), par = g.companionPosition(), perto = vagas.sort((a, b) => a.distanceTo(par) - b.distanceTo(par)), ele = perto.find(cabe) ?? perto[0]; const euSouAri = g.playerId() === 'ari';
  return { meio: eu.clone().add(ele).multiplyScalar(0.5), ari: euSouAri ? eu : ele, renan: euSouAri ? ele : eu };
}
export const soltar = (g: GameAPI): void => { g.freeCompanion(); g.lockPlayer(false); };
/** `sim()` é verdade quando quem joga está solto e quieto há um tempinho: é a hora de uma cena começar sozinha sem roubar o passo de ninguém */
export function sossego(g: GameAPI, quanto = 0.8): (dt: number) => boolean {
  let t = 0; const antes = v(99, 0, 99); return (dt) => { const p = g.playerPosition(); if (!g.andandoLivre('jogador') || g.emDialogo() || g.emCameraDeCena() || Math.hypot(p.x - antes.x, p.z - antes.z) > 0.004) t = 0; else t += dt; antes.copy(p); return t > quanto; };
}
/** enquanto o ponto novo está ligado, o de sempre (`id`) fica calado; no resto do tempo, ele é o de sempre */
export function noLugarDe(w: WorldBuilder, id: string, novo: Interactable): (ligado: boolean) => void {
  let velho: Interactable | undefined; return (ligado) => { velho ??= w.interactables.find((q) => q.id === id); novo.enabled = ligado; if (velho) velho.calado = ligado; };
}
