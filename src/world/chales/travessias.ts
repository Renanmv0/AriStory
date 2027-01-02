import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { fundir, juntarCores } from '../fundir';
import { por, torneado } from '../moveisDaBoutique';
import { Obra, coracao, lampiao } from './construcao';
import { PINTADA, geoPedra, madeira, pedra, pintada, tabua, tora, v3 } from './kit';
import { BARRANCO, EIXO_DA_PONTE, NIVEL, PEDRAS_DE_PULAR, PONTE, S, TOPO_DAS_PEDRAS, arcoDaPonte, naAgua, noRio } from './planta';

/**
 * PARA PASSAR DE UM LADO AO OUTRO: a ponte de madeira em arco, as pedras de pular e o cais da boia. As medidas são da
 * planta (`PONTE`, `PEDRAS_DE_PULAR`): é dela que a cena tira a altura em que se pisa e os colisores.
 */

const FLORES = [P.florDaMataRosa, P.florDaMataBranca, P.florDaMataAmarela, P.florDaMataRosa];

/** onde ficam as duas pilastras da ponte dentro d'água (em `l`) */
export const PILASTRAS_DA_PONTE = [-2.25, 2.25] as const;

/** a PONTE: `x` atravessa o rio, `z` é a largura; o tabuleiro sobe num arco e as grades vão com ele */
export function ponteDosChales(): THREE.Group {
  const o = new Obra(), g = o.group, M = PONTE.meia, L = PONTE.largura / 2, y = (a: number): number => arcoDaPonte(a);
  const tabuas = 50, passo = (M * 2) / tabuas;
  for (let i = 0; i < tabuas; i++) { const a = -M + passo * (i + 0.5), giro = Math.atan2(y(a + 0.1) - y(a - 0.1), 0.2); tabua(g, passo - 0.018, 0.07, L * 2 + ((i * 7) % 5) * 0.018, [P.chaleTabua, P.chaleTabuaClara, P.chaleTora, P.chaleTabua][(i * 5) % 4], a, y(a) - 0.035, 0, [0, 0, giro]); }
  const passos = 12;
  for (const s of [-1, 1]) {
    // a viga curva de cada lado, por baixo, e a grade: pilares, corrimão que acompanha o arco e o X
    for (let i = 0; i < passos; i++) {
      const a = -M + (i / passos) * M * 2, b = -M + ((i + 1) / passos) * M * 2;
      tora(g, v3(a, y(a) - 0.22, s * (L - 0.16)), v3(b, y(b) - 0.22, s * (L - 0.16)), 0.13, P.chaleViga, { gomos: 8, semPontas: i > 0 && i < passos - 1 });
    }
    const n = 10, x = (i: number): number => -M + 0.35 + (i / n) * (M * 2 - 0.7), z = s * (L - 0.06);
    for (let i = 0; i <= n; i++) { const ponta = i === 0 || i === n, p = x(i); tora(g, v3(p, y(p) - 0.25, z), v3(p, y(p) + (ponta ? 1.5 : 0.95), z), ponta ? 0.12 : 0.08, P.chaleTora, { gomos: 9 }); if (ponta) por(g, new THREE.ConeGeometry(0.19, 0.17, 9), P.chaleTelhaVinho, p, y(p) + 1.58, z); }
    for (let i = 0; i < n; i++) {
      const a = x(i), b = x(i + 1), ya = y(a), yb = y(b), sem = { gomos: 7, semPontas: true };
      tora(g, v3(a, ya + 0.88, z), v3(b, yb + 0.88, z), 0.062, P.chaleTabuaClara, sem); tora(g, v3(a, ya + 0.2, z), v3(b, yb + 0.2, z), 0.045, P.chaleTora, sem);
      tora(g, v3(a + 0.05, ya + 0.23, z), v3(b - 0.05, yb + 0.84, z), 0.03, P.chaleTora, { gomos: 5, semPontas: true }); tora(g, v3(a + 0.05, ya + 0.84, z), v3(b - 0.05, yb + 0.23, z), 0.029, P.chaleTora, { gomos: 5, semPontas: true });
    }
    // as jardineiras por fora do corrimão, perto do meio, e o coração no alto do arco
    const q = o.quadro(0, 0, s * (L + 0.02), s > 0 ? 0 : Math.PI);
    for (const a of [-2.9, 0, 2.9]) o.jardineira(q, a, y(a) + 0.8, 1.35, FLORES, a * 3 + s * 7 + 20, 0.02);
    por(g, coracao(0.15, 0.05), P.chalePortaVermelha, 0, y(0) + 1.08, z - 0.025);
    // os lampiões das quatro pontas
    for (const e of [-1, 1]) { const p = e * (M - 0.35), l = lampiao(g, p + e * 0.0, y(p) + 1.42, z + s * 0.24, 0.95, 1.2); tora(g, v3(p, y(p) + 1.4, z), v3(p, y(p) + 1.42, z + s * 0.25), 0.018, P.chaleFerro, { gomos: 5, semPontas: true }); void l; }
  }
  // as duas pilastras: três toras cada uma, abertas embaixo, num ninho de pedra dentro d'água
  for (const a of PILASTRAS_DA_PONTE) {
    for (const z of [-0.8, 0, 0.8]) tora(g, v3(a, NIVEL.alto - 1.0, z * 1.35), v3(a, y(a) - 0.2, z), 0.13, P.chaleToraEscura, { gomos: 9, semPontas: true });
    tora(g, v3(a, 0.1, -1.0), v3(a, 0.1, 1.0), 0.09, P.chaleTora);
    for (const [dx, dz, r] of [[0.3, 0.9, 0.34], [-0.3, 0.6, 0.3], [0.15, -0.9, 0.36], [-0.28, -0.4, 0.28], [0.32, 0.05, 0.27]] as const) pedra(g, r, a * 3 + dz * 5, a + dx, NIVEL.alto - 0.16, dz * 1.25, { achata: 0.72, musgo: 0.6 });
  }
  // as cabeceiras de pedra, no alto de cada margem
  for (const e of [-1, 1]) for (const [dx, dz, r] of [[-0.55, 1.35, 0.42], [0.1, 1.55, 0.36], [-0.55, -1.35, 0.44], [0.12, -1.5, 0.34], [-1.3, 1.42, 0.38], [-1.3, -1.42, 0.36]] as const) pedra(g, r, dz * 7 + e, e * (M + dx), -0.14 + (dx < -1 ? -0.12 : 0), dz, { achata: 0.7, musgo: 0.55 });
  g.position.set(EIXO_DA_PONTE.x, 0, EIXO_DA_PONTE.z); g.rotation.y = EIXO_DA_PONTE.giro;
  return fundir(juntarCores(o.fechar('ponte-dos-chales')));
}

/** as PEDRAS DE PULAR: chatas em cima (onde se pisa), com o musgo na beira; uma malha, já no lugar do mundo */
export function pedrasDePular(): THREE.Mesh {
  const g = new THREE.Group();
  PEDRAS_DE_PULAR.forEach(([s, l, r], i) => {
    const geo = geoPedra(r * 1.06, 60 + i * 3.7, { achata: 1.05, musgo: 0.4, detalhe: 2, tom: P.chalePedraClara }), p = geo.attributes.position as THREE.BufferAttribute, k = naAgua(s, l);
    // o tampo: tudo o que passaria dele é aparado, com uma barriguinha
    for (let j = 0; j < p.count; j++) if (p.getY(j) > r * 0.42) p.setY(j, r * 0.42 + (p.getY(j) - r * 0.42) * 0.07);
    geo.computeVertexNormals(); por(g, geo, PINTADA(), k.x, TOPO_DAS_PEDRAS - r * 0.45, k.z);
  });
  g.userData.peca = 'pedras-de-pular';
  return fundir(g) as unknown as THREE.Mesh;
}

// ================================================================== o cais da boia

/** o cais: onde ele fica no quadro do rio, e as medidas (a cena tira daqui o piso e os colisores) */
export const CAIS = ((): { s: number; largura: number; fora: number; dentro: number; x: number; z: number; giro: number; ux: number; uz: number } => {
  const p = noRio(S.cais); // atravessa do barranco (`fora`) até dentro d'água (`dentro`), no lado `+l`
  return { s: S.cais, largura: 2.5, fora: p.meia + BARRANCO + 0.7, dentro: p.meia - 1.5, x: p.x, z: p.z, ux: p.nx, uz: p.nz, giro: Math.atan2(-p.nz, p.nx) };
})();

/** a BOIA DE DOIS LUGARES: dois anéis gordos grudados, em gomos amarelos, brancos e coral, com a cordinha em volta */
export const BOIA = { lado: 0.68, raio: 0.62, tubo: 0.25 } as const;
export function boiaDeDois(): THREE.Group {
  const g = new THREE.Group(), pecas: THREE.BufferGeometry[] = [], cores = [P.boiaAmarela, P.boiaBranca, P.boiaCoral, P.boiaBranca];
  g.name = 'boia-de-dois';
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
    const t = new THREE.TorusGeometry(BOIA.raio, BOIA.tubo, 10, 6, Math.PI / 4).rotateX(Math.PI / 2).rotateY((i * Math.PI) / 4).translate(s * BOIA.lado, BOIA.tubo * 0.72, 0);
    pecas.push(pintada(t, cores[(i + (s > 0 ? 0 : 2)) % 4]));
  }
  // o fundinho de rede, e a cordinha em volta com as argolas
  for (const p of pecas) por(g, p, PINTADA());
  for (const s of [-1, 1]) {
    por(g, new THREE.CylinderGeometry(BOIA.raio - 0.16, BOIA.raio - 0.16, 0.03, 16), P.boiaBranca, s * BOIA.lado, 0.05, 0);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 1.5 - Math.PI * 0.75 + (s > 0 ? 0 : Math.PI), b = a + (Math.PI * 1.5) / 7, r = BOIA.raio + BOIA.tubo + 0.02, y = BOIA.tubo * 0.78, m = (a + b) / 2; const c = [v3(s * BOIA.lado + Math.cos(a) * r, y, Math.sin(a) * r), v3(s * BOIA.lado + Math.cos(m) * (r + 0.03), y - 0.07, Math.sin(m) * (r + 0.03)), v3(s * BOIA.lado + Math.cos(b) * r, y, Math.sin(b) * r)]; por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 6, 0.014, 5), P.boiaCoral); }
  }
  return fundir(juntarCores(g));
}

/** o CAIS: `x` vai do barranco para dentro d'água (negativo é a água), com o cavalete das boias e a escadinha */
export function caisDaBoia(): THREE.Group {
  const g = new THREE.Group(), { fora, dentro, largura } = CAIS, m = largura / 2, n = 15, w = (fora - dentro) / n;
  g.userData.peca = 'cais-da-boia';
  for (let i = 0; i < n; i++) tabua(g, w - 0.018, 0.07, largura + ((i * 7) % 4) * 0.03, [P.chaleTabua, P.chaleTabuaClara, P.chaleTora][(i * 5) % 3], dentro + w * (i + 0.5), 0.0, 0);
  for (const s of [-1, 1]) {
    tora(g, v3(dentro - 0.05, -0.12, s * (m - 0.2)), v3(fora, -0.12, s * (m - 0.2)), 0.09, P.chaleViga);
    for (const [x, alto] of [[dentro + 0.12, 1.0], [dentro + 1.9, 0.72], [dentro + 3.4, 0.72]] as const) { tora(g, v3(x, -1.6, s * (m + 0.02)), v3(x, alto, s * (m + 0.02)), 0.095, P.chaleTora); por(g, new THREE.CylinderGeometry(0.105, 0.105, 0.05, 10), P.boiaBranca, x, alto - 0.14, s * (m + 0.02)); }
    // a corda que cede de poste a poste
    for (const [a, b, ya, yb] of [[dentro + 0.12, dentro + 1.9, 0.86, 0.58], [dentro + 1.9, dentro + 3.4, 0.58, 0.58]] as const) por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(a, ya, s * (m + 0.02)), v3((a + b) / 2, (ya + yb) / 2 - 0.2, s * (m + 0.02)), v3(b, yb, s * (m + 0.02))]), 10, 0.022, 6), P.margemAreia);
  }
  // o cavalete com as boias de reserva penduradas, do lado de quem chega
  const cx = fora - 0.75, z = -m - 0.5; for (const x of [cx - 0.95, cx + 0.95]) { tora(g, v3(x, -0.05, z - 0.22), v3(x, 1.5, z), 0.06, P.chaleTora); tora(g, v3(x, -0.05, z + 0.22), v3(x, 1.5, z), 0.06, P.chaleTora); } tora(g, v3(cx - 1.15, 1.48, z), v3(cx + 1.15, 1.48, z), 0.065, P.chaleTabuaClara);
  for (const [dx, a, b] of [[-0.48, P.boiaCoral, P.boiaBranca], [0.5, P.boiaAmarela, P.chalePortaAzul]] as const) for (let i = 0; i < 8; i++) por(g, pintada(new THREE.TorusGeometry(0.4, 0.13, 8, 5, Math.PI / 4).rotateZ((i * Math.PI) / 4), i % 2 ? a : b), PINTADA(), cx + dx, 0.98, z + 0.13);
  // o balde com os remos de mão e a toalha
  por(g, torneado([[0.0001, 0], [0.15, 0], [0.19, 0.34], [0.17, 0.34], [0.0001, 0.04]], 14), P.chalePortaAzul, cx + 1.5, 0.0, z + 0.1);
  for (const [dx, r] of [[0, 0.12], [0.07, -0.14]] as const) { tora(g, v3(cx + 1.5 + dx, 0.08, z + 0.1), v3(cx + 1.5 + dx + r, 0.72, z + 0.06), 0.02, P.chaleTabuaClara, { gomos: 6 }); por(g, new THREE.SphereGeometry(0.1, 8, 6).scale(0.75, 1.25, 0.22), P.boiaCoral, cx + 1.5 + dx + r * 1.15, 0.84, z + 0.055); }
  g.position.set(CAIS.x, 0, CAIS.z); g.rotation.y = CAIS.giro;
  return fundir(juntarCores(g));
}
void toon; void madeira;
