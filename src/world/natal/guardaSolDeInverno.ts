import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fioDePisca, type FioDePisca } from './piscaDeFora';

/*
 * O GUARDA-SOL FECHADO DE INVERNO (o clube no Natal, `eventos/natal/noClube.ts`):
 * o `parasol()` da beira da piscina fechado para a neve — a lona recolhida em
 * gomos em volta da haste, presa pela tira, com a faixa branca da barra
 * aparecendo embaixo, um chapeuzinho de neve no alto e o pisca-pisca enrolado
 * da barra até a ponta. As mesmas medidas do aberto (a base de concreto, a
 * haste de 2,4 e a ponta dourada em 2,62): o colisor da cena continua valendo.
 *
 * Contrato: base em `y = 0`, centrado na haste. O pisca volta em `pisca` (o
 * fio, para a cena juntar num lote, e as lâmpadas, para um `Pisca` só), no
 * espaço da peça; nada de colisor.
 */

/** o perfil da lona recolhida: [raio, altura], de baixo (a barra) para cima (onde as varetas se juntam) */
const PERFIL: Array<[number, number]> = [
  [0.045, 1.3], [0.11, 1.36], [0.135, 1.48], [0.15, 1.7], [0.17, 1.95], [0.175, 2.12],
  [0.15, 2.3], [0.1, 2.46], [0.05, 2.56],
];
const GOMOS = 8;

/** os gomos: a lona dobrada entre as varetas (o raio afunda entre uma e outra) */
function amassar(geo: THREE.BufferGeometry, quanto: number): void {
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const k = 1 - quanto * Math.abs(Math.sin(a * GOMOS * 0.5));
    pos.setXYZ(i, x * k, pos.getY(i), z * k);
  }
  geo.computeVertexNormals();
}

/** a lona entre `de` e `ate` (alturas), afastada `folga` para fora (a faixa e a neve vestem a lona por cima) */
function torneado(de: number, ate: number, folga: number, voltas = 24): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const raio = (y: number): number => {
    for (let i = 0; i < PERFIL.length - 1; i++) {
      const [r0, y0] = PERFIL[i], [r1, y1] = PERFIL[i + 1];
      if (y >= y0 && y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
    }
    return PERFIL[PERFIL.length - 1][0];
  };
  const n = Math.max(3, Math.ceil((ate - de) / 0.04));
  for (let i = 0; i <= n; i++) {
    const y = de + ((ate - de) * i) / n;
    pts.push(new THREE.Vector2(raio(y) + folga, y));
  }
  return new THREE.LatheGeometry(pts, voltas);
}

export interface GuardaSolDeInverno {
  group: THREE.Group;
  pisca: FioDePisca;
}

export function guardaSolDeInverno(cor: number = P.fabricRed): GuardaSolDeInverno {
  const g = new THREE.Group();
  g.userData.peca = 'guarda-sol-de-inverno';
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 12), toon(P.concrete));
  base.position.y = 0.06;
  g.add(base);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 8), toon(P.wood));
  haste.position.y = 1.25;
  g.add(haste);

  // a lona recolhida, em gomos
  const lona = torneado(PERFIL[0][1], PERFIL[PERFIL.length - 1][1], 0);
  amassar(lona, 0.22);
  g.add(new THREE.Mesh(lona, toon(cor)));
  // a faixa branca da barra, que fica embaixo quando a lona fecha
  const faixa = torneado(1.33, 1.47, 0.012);
  amassar(faixa, 0.22);
  g.add(new THREE.Mesh(faixa, toon(0xffffff)));
  // a tira que segura a lona fechada, com o botão
  const tira = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.018, 6, 22), toon(0xffffff));
  tira.rotation.x = Math.PI / 2;
  tira.position.y = 1.9;
  tira.scale.set(0.98, 0.98, 1);
  g.add(tira);
  const botao = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), toon(P.gold));
  botao.position.set(0, 1.9, 0.178);
  g.add(botao);

  // o chapéu de neve: veste o alto da lona e escorre em pontas desiguais pelos gomos
  const neve = torneado(2.24, 2.58, 0.014);
  const pos = neve.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 2.27) continue;
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    pos.setY(i, y - 0.05 - 0.07 * Math.max(0, Math.sin(a * 3 + 0.6)) - 0.03 * Math.sin(a * 7));
  }
  amassar(neve, 0.2);
  g.add(new THREE.Mesh(neve, toon(P.neveFofa)));
  const topo = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), toon(P.neveFofa));
  topo.scale.set(1, 0.6, 1);
  topo.position.y = 2.6;
  g.add(topo);
  const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), toon(P.gold));
  ponta.position.y = 2.68;
  g.add(ponta);

  // o pisca enrolado da barra até o alto, esticado na lona
  const pregos: THREE.Vector3[] = [];
  const voltas = 3.2;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const y = 1.4 + t * 0.85;
    const a = t * voltas * Math.PI * 2;
    // o raio da lona naquela altura, um fio por fora
    const r = (y < 1.7 ? 0.15 : y < 2.12 ? 0.175 : 0.16) + 0.02;
    pregos.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const pisca = fioDePisca(pregos, { caida: 0, cada: 0.16, raio: 0.008, pende: 0 });
  return { group: g, pisca };
}
