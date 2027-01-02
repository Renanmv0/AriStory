import * as THREE from 'three';
import { ARI, RENAN } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';

/** ============================ OS AJUDANTES DAS CENAS DO AEROPORTO: o relógio, a câmera que desliza, a conversa e o sentar */

export const A = ARI.name;
export const R = RENAN.name;
export type Fala = readonly [string, string];
export async function conversa(g: GameAPI, falas: readonly Fala[]): Promise<void> { for (const [quem, texto] of falas) await g.say([texto], quem); }
export const suave = (t: number): number => t * t * (3 - 2 * t);

/** o ritmo das cenas (o teste acelera por aqui) */
export const ritmoDoAeroporto = { vezes: 1 };

export interface Relogio {
  esperar(s: number): Promise<void>;
  /** roda `f(k)` de 0 a 1 durante `s` segundos do JOGO e resolve no fim */
  durante(s: number, f: (k: number, dt: number) => void): Promise<void>;
}
/** `pressa` é o ritmo de UMA cena por cima do de todas (quem segura o E na roda d'água) */
export function relogio(w: WorldBuilder, pressa: () => number = () => 1): Relogio {
  const tarefas: Array<{ t: number; s: number; f: (k: number, dt: number) => void; pronto: () => void }> = [];
  w.onUpdate((quadro) => {
    const dt = quadro * ritmoDoAeroporto.vezes * pressa();
    for (let i = tarefas.length - 1; i >= 0; i--) {
      const x = tarefas[i]; x.t += dt; const k = Math.min(1, x.t / x.s); x.f(k, dt);
      if (k >= 1) { tarefas.splice(i, 1); x.pronto(); }
    }
  });
  const durante: Relogio['durante'] = (s, f) => new Promise((pronto) => { tarefas.push({ t: 0, s: Math.max(0.01, s), f, pronto }); });
  return { durante, esperar: (s) => durante(s, () => {}) };
}

export interface Tomada { de: THREE.Vector3; para: THREE.Vector3; fov?: number; /** a lente no celular em pé, quando a de sempre corta alguém */ fovEmPe?: number; /** outro lugar para a câmera no celular em pé */ deEmPe?: THREE.Vector3; /** não recua no celular em pé (atrás da lente tem alguém) */ fixa?: boolean }

/**
 * A CÂMERA DE PERTO: nasce no enquadramento da isométrica e desliza até a tomada; `voltar`
 * desliza de volta e devolve a isométrica. No celular em pé a tomada recua sozinha.
 */
export class CameraDePerto {
  /** o que está na tela agora (para um balão saber onde cabe) */
  readonly vista = { de: new THREE.Vector3(), para: new THREE.Vector3(0, 0, 1), fov: 50 };
  private agora: Tomada | null = null;
  constructor(private readonly g: GameAPI, private readonly t: Relogio) {}
  private isometrica(): Tomada {
    const p = this.g.playerPosition(), a = this.g.anguloDaCamera(), alvo = new THREE.Vector3(p.x, 1.1, p.z);
    const d = 14, alto = Math.sin(0.6) * d, chao = Math.cos(0.6) * d;
    return { de: alvo.clone().add(new THREE.Vector3(Math.sin(a) * chao, alto, Math.cos(a) * chao)), para: alvo, fov: 58 };
  }
  private vez = 0;
  private enquadrar(para: Tomada): Tomada {
    const estreita = innerWidth / innerHeight < 0.8 ? 1.4 : 1;
    const olho = para.para.clone().add((estreita > 1 && para.deEmPe ? para.deEmPe : para.de).clone().sub(para.para).multiplyScalar(para.fixa ? 1 : estreita));
    return { de: olho, para: para.para.clone(), fov: (estreita > 1 ? para.fovEmPe : undefined) ?? para.fov ?? 50 };
  }
  private mostrar(a: Tomada): void { this.g.setCameraOmbro(a.de, a.para, a.fov ?? 50); this.vista.de.copy(a.de); this.vista.para.copy(a.para); this.vista.fov = a.fov ?? 50; }
  /** o CORTE seco: a tomada nova já neste quadro (e o deslize que estava no meio do caminho para) */
  cortar(para: Tomada): void { this.vez++; this.agora = this.enquadrar(para); this.mostrar(this.agora); }
  /** o DESLIZE até a tomada */
  async ir(para: Tomada, s = 1.3): Promise<void> {
    const de: Tomada = this.agora ? { de: this.vista.de.clone(), para: this.vista.para.clone(), fov: this.vista.fov } : this.isometrica(), alvo = this.enquadrar(para), vez = ++this.vez; this.agora = alvo;
    const d = new THREE.Vector3(), p = new THREE.Vector3();
    await this.t.durante(s, (k) => { if (vez !== this.vez) return; const q = suave(k); this.g.setCameraOmbro(d.lerpVectors(de.de, alvo.de, q), p.lerpVectors(de.para, alvo.para, q), this.vista.fov = (de.fov ?? 58) + ((alvo.fov ?? 50) - (de.fov ?? 58)) * q); this.vista.de.copy(d); this.vista.para.copy(p); });
  }
  /** a TURBULÊNCIA: a tomada que está na tela treme por `s` segundos (e o que mais a cena mexer junto, com a força 0 a 1) */
  async tremer(s: number, forca = 1, junto?: (k: number) => void): Promise<void> {
    const a = this.agora; if (!a) return; let u = 0; const de = new THREE.Vector3(), para = new THREE.Vector3(), vez = this.vez;
    await this.t.durante(s, (k, dt) => { if (vez !== this.vez) return; u += dt; const q = Math.sin(k * Math.PI) * forca, y = (Math.sin(u * 17) + Math.sin(u * 27.3)) * 0.028 * q; de.copy(a.de); de.y += y; para.copy(a.para); para.y -= y * 0.6; para.x += Math.sin(u * 21) * 0.018 * q; this.g.setCameraOmbro(de, para, a.fov, Math.sin(u * 13) * 0.02 * q); junto?.(q * Math.sin(u * 19)); });
    if (vez === this.vez) this.g.setCameraOmbro(a.de, a.para, a.fov);
  }
  /** a câmera que a cena leva quadro a quadro (o passeio pelo mural); o `voltar` sai de onde ela parou */
  seguir(de: THREE.Vector3, para: THREE.Vector3, fov = 50): void { this.vista.de.copy(de); this.vista.para.copy(para); this.vista.fov = fov; this.g.setCameraOmbro(this.vista.de, this.vista.para, fov); }
  async voltar(s = 1.0): Promise<void> { if (!this.agora) return; await this.ir({ ...this.isometrica() }, s); this.agora = null; this.g.setCameraOmbro(null); }
}

export interface Assento { x: number; z: number; rot: number; assento: number; meia: number; falas: readonly Fala[]; label?: string; icon?: string; id: string; alvo?: THREE.Object3D; raio?: number; frente?: number; zoom?: number }
/** SENTAR os dois lado a lado (`rot` é para onde olham); o par escolhe quando levantar */
export function sentarAqui(w: WorldBuilder, a: Assento): void {
  const ancora = new THREE.Object3D(); ancora.position.set(a.x, 0, a.z); ancora.rotation.y = a.rot + Math.PI; w.root.add(ancora);
  const foco = new THREE.Object3D(); foco.position.set(a.x, 0.9, a.z); w.root.add(foco);
  const y = a.assento - 0.53 + 0.06;
  let vez = 0;
  w.interact({
    id: a.id, x: a.x + Math.sin(a.rot) * 0.5, z: a.z + Math.cos(a.rot) * 0.5, radius: a.raio ?? 1.6, label: a.label ?? 'Sentar um pouquinho', icon: a.icon ?? '🪑', highlight: a.alvo,
    onInteract: async (g) => {
      g.lockPlayer(true);
      g.ridePlayer(ancora, new THREE.Vector3(-a.meia, y, 0.02), 1, Math.PI);
      g.rideCompanion(ancora, new THREE.Vector3(a.meia, y, 0.02), 1, Math.PI);
      g.setSitting(true); g.focusCamera(foco);
      await g.wait(0.5);
      await conversa(g, [a.falas[(vez * 2) % a.falas.length], a.falas[(vez * 2 + 1) % a.falas.length]]); vez++;
      while (await g.ask('Ficar mais um pouco?', ['Ficar', 'Levantar']) === 0) await g.wait(3.5);
      g.setSitting(false); g.focusCamera(null);
      const f = a.frente ?? 1.2, fx = Math.sin(a.rot), fz = Math.cos(a.rot);
      g.releasePlayer(a.x + fx * f - fz * 0.45, a.z + fz * f + fx * 0.45, a.rot);
      g.releaseCompanion(a.x + fx * f + fz * 0.45, a.z + fz * f - fx * 0.45, a.rot);
      g.lockPlayer(false);
    },
  });
}
