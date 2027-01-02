import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fofo } from './papaiNoel';

/*
 * O POSTE DE NATAL: a guirlanda com bolinhas e laço no alto da coluna do
 * `poste()` (`world/mobiliarioDoParque.ts`) e a fita de bengala enrolando a
 * coluna. Nasceu no dia de Natal do Villa Lobos e foi para o kit quando o
 * clube ganhou os postes enfeitados também (os dois usam o mesmo poste).
 * Contrato: no referencial do pé do poste (a cena copia a posição e o giro dele).
 */

/** a guirlanda e a fita de bengala de UM poste (no referencial do pé dele) */
export function enfeiteDoPoste(): THREE.Group {
  const g = new THREE.Group();
  const verde = toon(P.guirlandaDoPoste);
  const coroa = new THREE.Mesh(fofo(new THREE.TorusGeometry(0.2, 0.075, 8, 22), 0.025, 20, 3), verde);
  coroa.rotation.x = Math.PI / 2;
  coroa.position.y = 1.62;
  g.add(coroa);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), toon(i % 2 ? P.bolaDourada : P.bolaVermelha));
    bola.position.set(Math.cos(a) * 0.21, 1.66, Math.sin(a) * 0.21);
    g.add(bola);
  }
  // o laço vermelho na frente da guirlanda (olhando a câmera)
  const fita = toon(P.fitaDeBengala);
  for (const lado of [-1, 1] as const) {
    const volta = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 12), fita);
    volta.position.set(0.17 + lado * 0.06, 1.56, 0.17);
    volta.rotation.set(0, Math.PI / 4, lado * 0.5);
    volta.scale.set(1, 0.7, 0.6);
    g.add(volta);
  }
  // a fita enrolando a coluna, de cima a baixo, como uma bengala
  const pontos: THREE.Vector3[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80, a = t * Math.PI * 2 * 5;
    pontos.push(new THREE.Vector3(Math.cos(a) * 0.088, 0.72 + t * 0.78, Math.sin(a) * 0.088));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 160, 0.014, 5, false), fita));
  return g;
}

