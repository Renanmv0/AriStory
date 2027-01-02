import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { Bicho } from '../../entities/bichos/Bicho';
import { A, conversa, R, type CameraDePerto, type Fala } from './ajudantes';

/**
 * A CONVERSA DE PERTO com a turma do aeroporto: a dupla se põe DE LADO (ninguém tapa ninguém), quem trabalha se vira
 * para os dois, e a câmera desce até uma tomada em que aparecem os três rostos. No fim tudo volta: a isométrica, o
 * parceiro solto, o bicho de olho no posto.
 */
export interface Prosa {
  bicho: Bicho;
  /** onde ele está, a altura do rosto e para onde olha quando está de serviço */
  x: number; z: number; rosto: number; giro: number;
  /** de que lado dele a dupla se põe (ângulo, 0 é o `+Z`) e a que distância */
  frente: number; longe?: number;
  /** de que lado da linha entre eles fica a câmera (1 é a direita de quem olha dele para a dupla), e a que distância */
  lado: 1 | -1; recuo?: number;
  /** quanto a dupla se vira para a câmera enquanto olha para ele */
  vira?: number;
  /** para onde os dois olham, quando o lugar pede um ponto escrito à mão */
  olham?: readonly [number, number];
  /** a tomada escrita à mão, quando o lugar não deixa a de lado (o balcão do café) */
  tomada?: { de: readonly [number, number, number]; para: readonly [number, number, number]; fov: number; emPe?: readonly [number, number] };
  dupla?: readonly [readonly [number, number], readonly [number, number]];
}

export async function prosaDePerto(g: GameAPI, cam: CameraDePerto, p: Prosa, corpo: () => Promise<void>): Promise<void> {
  const D = p.longe ?? 1.15, u = [Math.sin(p.frente), Math.cos(p.frente)], n = [Math.cos(p.frente) * p.lado, -Math.sin(p.frente) * p.lado], R = p.recuo ?? 2.75;
  // um atrás do outro na linha da conversa, com uma cabeça inteira entre os dois: de lado se veem todos
  const lugar = (d: number, l: number): readonly [number, number] => [p.x + u[0] * d + n[0] * l, p.z + u[1] * d + n[1] * l];
  const [a, b] = p.dupla ?? [lugar(D, -0.05), lugar(D + 0.86, 0.1)];
  // cada um olha para ele, um pouco virado para a câmera: de perfil puro o cabelo tapa o rosto
  const V = p.vira ?? 0.75, vx = p.olham?.[0] ?? p.x + n[0] * V, vz = p.olham?.[1] ?? p.z + n[1] * V, para = (x: number, z: number): number => Math.atan2(vx - x, vz - z);
  g.lockPlayer(true); g.releasePlayer(a[0], a[1], para(a[0], a[1])); g.releaseCompanion(b[0], b[1], para(b[0], b[1])); g.lockPlayer(true); g.holdCompanion(vx, vz);
  p.bicho.encarar(a[0] + n[0] * 0.85, a[1] + n[1] * 0.85); marcar(p.bicho, true);
  const alto = p.rosto * 0.55 + 0.45, meio = lugar(D * 0.52 + 0.3, 0);
  const t = p.tomada ? { de: new THREE.Vector3(...p.tomada.de), para: new THREE.Vector3(...p.tomada.para), fov: p.tomada.fov } : { de: new THREE.Vector3(meio[0] + n[0] * R - u[0] * 0.1, alto + 0.42, meio[1] + n[1] * R - u[1] * 0.1), para: new THREE.Vector3(meio[0], Math.max(alto - 0.3, 0.66), meio[1]), fov: 46 };
  // no celular EM PÉ cabe pouco para os lados: o quadro abre e se centra entre ele e quem joga (o par fica na beira)
  if (innerWidth / innerHeight < 0.8) {
    const [ex, ez] = p.tomada ? p.tomada.emPe ?? [0, 0] : [-u[0] * (D * 0.02 + 0.24), -u[1] * (D * 0.02 + 0.24)];
    t.de.x += ex; t.de.z += ez; t.para.x += ex; t.para.z += ez; t.para.y += 0.12; t.fov = 66;
  }
  try { await cam.ir(t); await corpo(); } finally {
    marcar(p.bicho, false); p.bicho.encarar(p.x + Math.sin(p.giro) * 5, p.z + Math.cos(p.giro) * 5); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  }
}
function marcar(b: Bicho, sim: boolean): void { if ('conversando' in b) (b as unknown as { conversando: boolean }).conversando = sim; }

/** as falas da vez: a primeira conversa uma vez só (a flag), e depois as outras em roda */
export function emRoda(flag: string, primeira: () => Promise<void>, outras: ReadonlyArray<() => Promise<void>>): (g: GameAPI) => Promise<void> {
  let vez = 0;
  return async (g) => { if (!g.flag(flag)) { await primeira(); g.setFlag(flag); return; } await outras[vez++ % outras.length](); };
}
export const TIAO = 'Tião', AGATHA = 'Agatha', FILO = 'Dona Filó', COALA = 'Coala', PREGUICA = 'Dona Preguiça', BENTO = 'Bento', BETO = 'Beto', RAMON = 'Ramón', AMALIA = 'Amália', THEMBA = 'Comandante Themba', CLOTILDE = 'Clotilde', PIBBLE = 'Pibble', CARAMELO = 'Caramelo';
export { A, R, conversa, type Fala };
