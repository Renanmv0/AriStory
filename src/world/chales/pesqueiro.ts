import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { fundir, juntarCores } from '../fundir';
import { por, torneado } from '../moveisDaBoutique';
import { lampiao } from './construcao';
import { PINTADA, pedra, tabua, tora, v3 } from './kit';
import { BARRANCO, NIVEL, S, naAgua, noRio } from './planta';

/**
 * O PESQUEIRO: um tablado de tábuas na beira do remanso, onde se pesca sem anzol (`eventos/chales/pescaria.ts`). Duas
 * almofadas na ponta, o pote das migalhas, o balde dos achados e o cavalete com as varas — a de cá e as da família dos
 * castores. Fica na margem de quem chega, rio acima da prainha, virado para o largo do lago.
 */
export const PESQUEIRO = ((): { s: number; largura: number; fora: number; dentro: number; x: number; z: number; giro: number; ux: number; uz: number } => {
  const s = S.remanso - 7.6, p = noRio(s); // (`u` aponta para a TERRA: `dentro` é a ponta por cima d'água)
  return { s, largura: 2.7, fora: p.meia + BARRANCO + 0.6, dentro: p.meia - 1.55, x: p.x, z: p.z, ux: -p.nx, uz: -p.nz, giro: Math.atan2(p.nz, -p.nx) };
})();

/** o meio do POÇO, na frente da ponta: o zero das regras (`u` para o meio do rio, `v` rio abaixo) */
export const POCO_DO_PESQUEIRO = ((): { x: number; z: number; nx: number; nz: number; tx: number; tz: number; adiante: number } => { const adiante = 2.3, p = noRio(PESQUEIRO.s), c = naAgua(PESQUEIRO.s, -(PESQUEIRO.dentro - adiante)); return { x: c.x, z: c.z, nx: p.nx, nz: p.nz, tx: p.tx, tz: p.tz, adiante }; })();
/** do quadro do poço para o mundo */
export const doPoco = (u: number, v: number, y = 0, alvo = new THREE.Vector3()): THREE.Vector3 => { const q = POCO_DO_PESQUEIRO; return alvo.set(q.x + q.nx * u + q.tx * v, y, q.z + q.nz * u + q.tz * v); };
/** do tablado (`a` da ponta para a terra, `b` rio ACIMA) para o mundo */
export const noPesqueiro = (a: number, b: number): [number, number] => [PESQUEIRO.x + PESQUEIRO.ux * (PESQUEIRO.dentro + a) - PESQUEIRO.uz * b, PESQUEIRO.z + PESQUEIRO.uz * (PESQUEIRO.dentro + a) + PESQUEIRO.ux * b];
export const TOPO_DO_PESQUEIRO = 0.035;

/** a almofada de quem senta na beira: o gomo costurado e o botão */
function almofada(cor: number, botao: number): THREE.Group {
  const g = new THREE.Group(), geo = torneado([[0.0001, 0], [0.24, 0.005], [0.295, 0.035], [0.3, 0.062], [0.25, 0.1], [0.12, 0.112], [0.0001, 0.094]], 32), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x); if (r > 0.05) { const k = 1 + Math.cos(a * 8) * 0.028; p.setX(i, x * k); p.setZ(i, z * k); if (p.getY(i) > 0.05) p.setY(i, p.getY(i) + Math.abs(Math.cos(a * 4)) * 0.012 * (r / 0.3)); } }
  geo.computeVertexNormals(); por(g, geo, cor); por(g, new THREE.SphereGeometry(0.026, 10, 6).scale(1, 0.5, 1), botao, 0, 0.1, 0);
  return g;
}

/** o tablado, no quadro dele: `x` da água para a terra, `z` rio acima */
export function pesqueiro(): THREE.Group {
  const g = new THREE.Group(), { fora, dentro, largura } = PESQUEIRO, m = largura / 2, n = 17, w = (fora - dentro) / n;
  g.userData.peca = 'pesqueiro';
  for (let i = 0; i < n; i++) tabua(g, w - 0.02, 0.07, largura + ((i * 5) % 4) * 0.035 - 0.04, [P.chaleTabuaClara, P.chaleTabua, P.chaleTora, P.chaleTabuaClara][(i * 3) % 4], dentro + w * (i + 0.5), 0, ((i * 7) % 3 - 1) * 0.012);
  for (const s of [-1, 1]) {
    tora(g, v3(dentro + 0.02, -0.125, s * (m - 0.26)), v3(fora, -0.125, s * (m - 0.26)), 0.09, P.chaleViga);
    tora(g, v3(dentro + 0.3, -1.7, s * (m - 0.12)), v3(dentro + 0.3, -0.05, s * (m - 0.12)), 0.1, P.chaleTora);
    // os postes da beira (só dali para trás: na ponta se senta), a corda que cede e as pedras do pé
    for (const [x, alto] of [[dentro + 1.15, 0.62], [dentro + 2.7, 0.62]] as const) { tora(g, v3(x, -1.5, s * (m + 0.03)), v3(x, alto, s * (m + 0.03)), 0.085, P.chaleTora); por(g, new THREE.CylinderGeometry(0.098, 0.098, 0.045, 10), P.boiaBranca, x, alto - 0.13, s * (m + 0.03)); }
    por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(dentro + 1.15, 0.49, s * (m + 0.03)), v3(dentro + 1.93, 0.29, s * (m + 0.05)), v3(dentro + 2.7, 0.49, s * (m + 0.03))]), 16, 0.026, 6), P.margemAreia);
    pedra(g, 0.3, 700 + s * 3, dentro + 1.72, NIVEL.alto - 0.02, s * (m + 0.2), { musgo: 0.5 }); pedra(g, 0.2, 711 + s, dentro + 1.42, NIVEL.alto - 0.05, s * (m + 0.36), { musgo: 0.3 });
  }
  // as duas almofadas na ponta
  for (const [z, cor, botao] of [[-0.46, P.boiaCoral, P.boiaBranca], [0.46, P.chalePortaAzul, P.boiaBranca]] as const) { const q = almofada(cor, botao); q.position.set(dentro + 0.31, 0.035, z); q.scale.y = 1.25; g.add(q); }
  // o pote das migalhas (barro, com a tampa de pano), do lado de quem ajuda
  por(g, torneado([[0.0001, 0], [0.1, 0], [0.15, 0.05], [0.162, 0.13], [0.13, 0.21], [0.112, 0.235], [0.128, 0.26], [0.1, 0.262], [0.09, 0.22], [0.0001, 0.2]], 22), P.chaleTelhaClara, dentro + 0.36, 0.035, 1.02);
  por(g, new THREE.TorusGeometry(0.155, 0.012, 6, 24).rotateX(Math.PI / 2), P.boiaBranca, dentro + 0.36, 0.17, 1.02);
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.02 + (i % 3) * 0.028; por(g, new THREE.IcosahedronGeometry(0.036 + (i % 2) * 0.008, 0), i % 3 ? P.miolinho : P.miolinhoCasca, dentro + 0.36 + Math.cos(a) * r, 0.262 + (i % 2) * 0.012, 1.02 + Math.sin(a) * r); }
  // o balde dos achados, do lado de quem pesca
  const bx = dentro + 0.42, bz = -1.03;
  por(g, torneado([[0.0001, 0], [0.125, 0], [0.165, 0.27], [0.176, 0.285], [0.158, 0.285], [0.15, 0.25], [0.0001, 0.2]], 22), P.tralhaLata, bx, 0.035, bz);
  for (const y of [0.08, 0.2]) por(g, new THREE.TorusGeometry(0.128 + y * 0.14, 0.008, 5, 24).rotateX(Math.PI / 2), P.chalePortaAzul, bx, 0.035 + y, bz);
  por(g, new THREE.TorusGeometry(0.17, 0.009, 5, 20, Math.PI).rotateX(-1.05), P.chaleFerro, bx, 0.32, bz);
  // o cavalete, já na terra: três varas de bambu encostadas (a do meio é a pequena, do Gravetinho)
  const cx = fora - 0.45, cz = m + 0.28;
  for (const x of [cx - 0.62, cx + 0.62]) tora(g, v3(x, -0.1, cz), v3(x, 1.12, cz), 0.055, P.chaleTora);
  tora(g, v3(cx - 0.76, 1.02, cz), v3(cx + 0.76, 1.02, cz), 0.045, P.chaleTabuaClara); tora(g, v3(cx - 0.7, 0.2, cz + 0.02), v3(cx + 0.7, 0.2, cz + 0.02), 0.035, P.chaleTora);
  for (const [dx, alto, pende] of [[-0.4, 2.0, 0.16], [0.02, 1.35, -0.1], [0.4, 2.1, 0.12]] as const) {
    const a = v3(cx + dx, 0.0, cz - 0.2), b = v3(cx + dx + pende, alto, cz + 0.02 + alto * 0.05); tora(g, a, b, 0.024, P.bambu, { r2: 0.011, gomos: 7, semPontas: false });
    for (let k = 1; k < 6; k++) { const q = a.clone().lerp(b, k / 6); por(g, new THREE.SphereGeometry(0.027 - k * 0.0022, 8, 5).scale(1, 0.45, 1), P.bambuNo, q.x, q.y, q.z); }
    por(g, new THREE.TorusGeometry(0.05, 0.02, 6, 12, Math.PI * 1.1).translate(0, 0, 0), P.vimeEscuro, cx + dx + 0.012, 0.34, cz - 0.14);
    const c = por(g, torneado([[0.0001, 0], [0.05, 0.005], [0.082, 0.05], [0.09, 0.08], [0.076, 0.08], [0.0001, 0.02]], 14), P.vimeClaro, cx + dx + 0.012, 0.24, cz - 0.17); c.rotation.x = 0.1;
  }
  // o lampião no canto de trás, para o fim da tarde
  tora(g, v3(fora - 0.35, -0.1, -(m + 0.12)), v3(fora - 0.35, 1.55, -(m + 0.12)), 0.065, P.chaleTora); lampiao(g, fora - 0.35, 1.62, -(m + 0.12), 0.9, 1.1);
  g.position.set(PESQUEIRO.x, 0, PESQUEIRO.z); g.rotation.y = PESQUEIRO.giro;
  void PINTADA;
  return fundir(juntarCores(g));
}
