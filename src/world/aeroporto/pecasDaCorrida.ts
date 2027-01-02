import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../../core/materials';
import type { Pista } from '../../minigames/corridaDeCarrinho';
import { PALETTE as P } from '../../palette';
import { pocaDeLuz } from '../furniture';
import { por, torneado, tubo } from '../moveisDaBoutique';
import { novaTextura, sorteio } from '../texturasDeChao';
import { caixa, haste, pronta } from './kit';

/**
 * AS PEÇAS DA CORRIDA DE CARRINHO (`eventos/aeroporto/corridaDeCarrinho.ts`): a chegada quadriculada e as setas de fita no
 * granito, o cafezinho que dá pressa, a espuma que escapou do banho do Pibble (e a placa de piso molhado, que chegou tarde), a
 * bandeira do juiz, a boia que o Bento pôs de para-choque e os enfeites de campeão que ficam no carrinho de quem ganha.
 */
const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** o quadriculado (dois por dois) */
export const quadriculado = (lado = 0.5): THREE.CanvasTexture => novaTextura(`corrida-quadriculado-${lado}`, lado, (c, s) => { c.fillStyle = css(P.aeroVasoBranco); c.fillRect(0, 0, s, s); c.fillStyle = css(P.aeroPreto); c.fillRect(0, 0, s / 2, s / 2); c.fillRect(s / 2, s / 2, s / 2, s / 2); }, 128);

/** as setas de fita no chão, pela linha da pista: a geometria deitada (`x`, `−z`) para a malha de um `w.patch` */
export function setasDeFita(pista: Pista, passo = 3.2): THREE.BufferGeometry {
  const pos: number[] = [], id: number[] = [], n = Math.round(pista.total / passo), L = 0.34, G = 0.1, V = 0.32;
  for (let i = 0; i < n; i++) {
    const a = pista.em((i + 0.5) * pista.total / n);
    // cada braço da seta é uma fita de quatro cantos, do bico para trás
    for (const s of [1, -1]) { const b = pos.length / 3; for (const [f, l] of [[V, 0], [V - G * 1.5, 0], [-0.06 - G * 1.5, s * L], [-0.06, s * L]] as const) pos.push(a.x + a.tx * f + a.tz * l, -(a.z + a.tz * f - a.tx * l), 0); if (s > 0) id.push(b, b + 1, b + 2, b, b + 2, b + 3); else id.push(b, b + 2, b + 1, b, b + 3, b + 2); }
  }
  // (cada triângulo com a face para cima, seja qual for a volta)
  for (let i = 0; i < id.length; i += 3) { const [a, b, c] = [id[i] * 3, id[i + 1] * 3, id[i + 2] * 3]; if ((pos[b] - pos[a]) * (pos[c + 1] - pos[a + 1]) - (pos[b + 1] - pos[a + 1]) * (pos[c] - pos[a]) < 0) [id[i + 1], id[i + 2]] = [id[i + 2], id[i + 1]]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(id); return g;
}

/** o CAFEZINHO DA DONA FILÓ para viagem, do tamanho da pressa: flutua e gira em cima da pista (a cena anda com o grupo `copo`) */
export function cafezinhoTurbo(): THREE.Group {
  const g = new THREE.Group(), copo = new THREE.Group(); copo.name = 'copo'; copo.position.y = 0.42; g.add(copo);
  por(copo, torneado([[0, 0], [0.105, 0], [0.112, 0.012], [0.15, 0.36], [0.156, 0.372], [0.146, 0.378], [0, 0.378]], 28), P.aeroVasoBranco);
  por(copo, torneado([[0.1245, 0.1], [0.1305, 0.104], [0.1475, 0.268], [0.142, 0.272]], 28), P.aeroCoral);
  por(copo, torneado([[0, 0.37], [0.163, 0.37], [0.168, 0.38], [0.163, 0.396], [0.15, 0.402], [0.143, 0.436], [0.132, 0.442], [0, 0.436]], 28), P.aeroCourino);
  // o raio da pressa nos dois lados da luva
  const r = new THREE.Shape([[0.012, 0.075], [-0.04, -0.008], [-0.006, -0.008], [-0.018, -0.075], [0.042, 0.016], [0.008, 0.016]].map(([x, y]) => new THREE.Vector2(x, y))), geo = new THREE.ExtrudeGeometry(r, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 });
  for (const s of [0, Math.PI]) { const m = por(copo, geo, toon(P.aeroPlaca, { glow: 0.3 }), Math.sin(s) * 0.136, 0.185, Math.cos(s) * 0.136); m.rotation.set(0, s, 0); m.rotateX(0.1); }
  for (const [x, f] of [[-0.03, 0], [0.035, 1.4]] as const) { const v = por(copo, tubo([0, 1, 2, 3, 4].map((k) => [x + Math.sin(k * 1.5 + f) * 0.022, 0.47 + k * 0.045, 0] as const), 0.009, 14, 6), toon(P.aeroVasoBranco, { opacity: 0.7, glow: 0.3 })); v.userData.semSombra = true; }
  const luz = pocaDeLuz(0.62, P.aeroPlaca, 0.5); luz.position.y = 0.02; luz.name = 'luz-do-cafe'; luz.userData.semSombra = true; g.add(luz);
  return pronta(g, 'cafezinho-turbo');
}

/** a poça de ESPUMA do banho do Pibble, com a borda irregular, as bolotas e umas bolhas grandes */
export function pocaDeEspuma(semente: number, raio = 0.82): THREE.Group {
  const g = new THREE.Group(), r = sorteio(semente), borda = Array.from({ length: 9 }, () => 0.82 + r() * 0.3), beira = (a: number): number => { const u = ((a / (Math.PI * 2)) % 1 + 1) % 1 * 9, i = Math.floor(u), k = u - i, e = k * k * (3 - 2 * k); return raio * (borda[i % 9] * (1 - e) + borda[(i + 1) % 9] * e); };
  const agua = new THREE.CircleGeometry(1, 54), p = agua.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); p.setXY(i, Math.cos(a) * beira(a) * 1.08, Math.sin(a) * beira(a) * 1.08); } agua.rotateX(-Math.PI / 2);
  const molhado = por(g, agua, toon(P.jatoAgua, { opacity: 0.45, glow: 0.1 }), 0, 0.008, 0); molhado.userData.semSombra = true;
  const bolas: THREE.BufferGeometry[] = []; for (let i = 0; i < 74; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * beira(a) * 0.93, t = 0.05 + (1 - d / raio) * 0.05 + r() * 0.05, b = new THREE.SphereGeometry(t, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); b.scale(1.15, 0.85, 1.15); b.translate(Math.cos(a) * d, 0.004, Math.sin(a) * d); bolas.push(b); }
  por(g, mergeGeometries(bolas) as THREE.BufferGeometry, toon(P.espumaDeSabao, { glow: 0.12 }));
  const grandes: THREE.BufferGeometry[] = []; for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), d = raio * (0.2 + r() * 0.6), t = 0.05 + r() * 0.05; grandes.push(new THREE.SphereGeometry(t, 14, 10).translate(Math.cos(a) * d, 0.1 + r() * 0.05, Math.sin(a) * d)); }
  const m = por(g, mergeGeometries(grandes) as THREE.BufferGeometry, toon(P.aeroVidro, { opacity: 0.45, glow: 0.35 })); m.userData.semSombra = true; return pronta(g, 'poca-de-espuma');
}

/** a plaquinha amarela de PISO MOLHADO, com o porquinho escorregando */
export function placaDePisoMolhado(): THREE.Group {
  const g = new THREE.Group(), arte = novaTextura('corrida-piso-molhado', 1, (c, s) => {
    c.fillStyle = css(P.aeroPlaca); c.fillRect(0, 0, s, s); c.fillStyle = css(P.aeroPlacaTinta); c.textAlign = 'center'; c.font = `800 ${s * 0.135}px Nunito, Arial, sans-serif`; c.fillText('CUIDADO', s / 2, s * 0.17); c.font = `800 ${s * 0.092}px Nunito, Arial, sans-serif`; c.fillText('PISO MOLHADO', s / 2, s * 0.9);
    c.save(); c.translate(s * 0.5, s * 0.5); c.rotate(-0.45); c.beginPath(); c.ellipse(0, 0, s * 0.15, s * 0.1, 0, 0, 7); c.fill(); c.beginPath(); c.arc(s * 0.17, -s * 0.07, s * 0.075, 0, 7); c.fill(); c.beginPath(); c.moveTo(s * 0.12, -s * 0.12); c.lineTo(s * 0.13, -s * 0.2); c.lineTo(s * 0.18, -s * 0.14); c.fill(); c.lineWidth = s * 0.042; c.lineCap = 'round'; c.strokeStyle = c.fillStyle;
    for (const [x, y, u, v] of [[-0.08, 0.06, -0.2, 0.13], [-0.04, 0.08, -0.07, 0.22], [0.06, -0.06, 0.02, -0.2], [0.08, 0.05, 0.2, 0.12]]) { c.beginPath(); c.moveTo(x * s, y * s); c.lineTo(u * s, v * s); c.stroke(); } c.restore();
    c.lineWidth = s * 0.02; for (const x of [0.24, 0.42, 0.6]) { c.beginPath(); c.moveTo(x * s, s * 0.76); c.quadraticCurveTo((x + 0.05) * s, s * 0.71, (x + 0.1) * s, s * 0.76); c.quadraticCurveTo((x + 0.15) * s, s * 0.81, (x + 0.2) * s, s * 0.76); c.stroke(); }
  }, 256);
  for (const s of [0, Math.PI]) { const f = new THREE.Group(); f.rotation.order = 'YXZ'; f.rotation.set(-0.24, s, 0); f.position.set(0, 0, Math.cos(s) * 0.15); g.add(f); por(f, caixa(0.36, 0.62, 0.022, 0.04, 2), P.aeroPlaca, 0, 0.31, 0); const m = por(f, new THREE.PlaneGeometry(0.31, 0.44), toon(0xffffff, { mapa: arte }), 0, 0.34, 0.0135); m.geometry.attributes.uv.needsUpdate = true; }
  por(g, caixa(0.2, 0.05, 0.06, 0.02, 2), P.aeroPreto, 0, 0.6, 0); return pronta(g, 'piso-molhado');
}

/** a BANDEIRADA: o cabo de madeira e o pano quadriculado ondulando, com a origem na mão (o pé do cabo) */
export function bandeiraQuadriculada(alto = 0.62): THREE.Group {
  const g = new THREE.Group(); haste(g, P.aeroRipado, 0.011, alto, 0, 0, 0, 10); por(g, new THREE.SphereGeometry(0.02, 12, 8), P.boutiqueOuro, 0, alto, 0);
  const l = 0.4, a = 0.28, geo = new THREE.PlaneGeometry(l, a, 16, 3), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + l / 2; p.setZ(i, Math.sin(u * 15) * 0.026 * Math.min(1, u * 6)); uv.setXY(i, u, p.getY(i) + a / 2); } geo.translate(l / 2 + 0.008, alto - a / 2 - 0.02, 0); geo.computeVertexNormals();
  por(g, geo, toon(0xffffff, { mapa: quadriculado(0.14), doubleSide: true })); g.name = 'bandeirada'; return g;
}

/** a boia de rosquinha que o Bento amarrou na frente do carrinho dos dois ("é o airbag") */
export function boiaDeParaChoque(): THREE.Group {
  const g = new THREE.Group(), r = sorteio(31); por(g, new THREE.TorusGeometry(0.19, 0.075, 14, 40), P.turistaPalha); const c = por(g, new THREE.TorusGeometry(0.19, 0.0775, 14, 40), P.portariaChiclete, 0, 0, 0.01); c.scale.set(0.985, 0.985, 0.96);
  const cores = [P.aeroPlaca, P.aeroMarcaClara, P.aeroVasoBranco, P.aeroCoral]; for (let i = 0; i < 22; i++) { const a = i * 2.4, b = (r() - 0.5) * 1.5, d = 0.19 + Math.sin(b) * 0.079, m = por(g, new THREE.CapsuleGeometry(0.006, 0.022, 2, 6), cores[i % 4], Math.cos(a) * d, Math.sin(a) * d, 0.01 + Math.cos(b) * 0.077); m.rotation.z = r() * 3; }
  for (const s of [-1, 1]) por(g, tubo([[s * 0.2, 0.0, 0.06], [s * 0.27, 0.0, 0], [s * 0.24, -0.02, -0.13]], 0.009, 10, 6), P.tiaoCouroEscuro); return pronta(g, 'boia-de-para-choque');
}

/** os enfeites de CAMPEÃO, no carrinho de quem ganhou a corrida: a roseta do 1º no cestinho e a bandeirinha no mastro (no quadro do carrinho) */
export function enfeitesDeCampeao(): THREE.Group {
  const g = new THREE.Group(), ro = new THREE.Group(); ro.position.set(0, 0.845, -0.246); g.add(ro); const N = 14, f = new THREE.Shape(); for (let i = 0; i <= N * 6; i++) { const a = i / (N * 6) * Math.PI * 2, d = 0.092 + Math.cos(a * N) * 0.009; if (i) f.lineTo(Math.cos(a) * d, Math.sin(a) * d); else f.moveTo(d, 0); }
  const fita = new THREE.Shape([[-0.02, 0], [0.02, 0], [0.024, -0.15], [0, -0.128], [-0.024, -0.15]].map(([x, y]) => new THREE.Vector2(x, y))), tira = new THREE.ExtrudeGeometry(fita, { depth: 0.005, bevelEnabled: false }); for (const s of [-1, 1]) por(ro, tira, s > 0 ? P.aeroMarca : P.aeroCoral, s * 0.034, -0.05, s * 0.002).rotation.z = s * 0.24;
  por(ro, new THREE.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 }), P.aeroCoral, 0, 0, 0.008); por(ro, new THREE.CylinderGeometry(0.066, 0.066, 0.012, 36).rotateX(Math.PI / 2), P.boutiqueOuro, 0, 0, 0.028);
  const um = novaTextura('corrida-primeiro', 1, (c, s) => { c.fillStyle = css(P.aeroVasoBranco); c.fillRect(0, 0, s, s); c.fillStyle = css(P.aeroMarca); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${s * 0.6}px Nunito, Arial, sans-serif`; c.fillText('1º', s * 0.52, s * 0.54); }, 128); por(ro, new THREE.CircleGeometry(0.054, 32), toon(0xffffff, { mapa: um }), 0, 0, 0.0355);
  const b = bandeiraQuadriculada(0.5); b.name = ''; b.scale.setScalar(0.8); b.position.set(0.31, 1.0, -0.5); b.rotation.set(-0.12, Math.PI / 2 + 0.5, 0); g.add(b); return pronta(g, 'enfeites-de-campeao');
}
