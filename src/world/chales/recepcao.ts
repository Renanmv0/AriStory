import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir, juntarCores } from '../fundir';
import { por, torneado } from '../moveisDaBoutique';
import { novaTextura, sorteio } from '../texturasDeChao';
import { geoBarquinho, papelDoMapa } from './barquinho';
import { coracao, lampiao } from './construcao';
import { corte, tabua, tora, v3 } from './kit';

/**
 * A RECEPÇÃO do Gravetinho, logo depois do pórtico: um balcãozinho que ele mesmo fez, de graveto amarrado com corda, com o
 * tampo de meia tora, a plaquinha que ele escreveu a carvão (do jeito que ele sabe), o sininho, os barquinhos de papel
 * de reserva e o caixote em que ele sobe para aparecer. Olha para o `+Z` do quadro.
 */
export const RECEPCAO = { x: -24.75, z: 18.95, giro: 0.55, meia: 0.82, fundo: 0.27, tampo: 0.68, /** onde ele fica, atrás, e o alto do caixote */ atras: -0.5, caixote: 0.3 } as const;
/** do quadro do balcão (`lado` para a direita dele, `frente` para quem chega) para o mundo */
export const naRecepcao = (lado: number, y: number, frente: number, alvo = new THREE.Vector3()): THREE.Vector3 => { const c = Math.cos(RECEPCAO.giro), s = Math.sin(RECEPCAO.giro); return alvo.set(RECEPCAO.x + c * lado + s * frente, y, RECEPCAO.z - s * lado + c * frente); };

/** a letra dele, traço por traço (num quadradinho de 1 × 1, o `y` para baixo) */
const LETRAS: Record<string, ReadonlyArray<ReadonlyArray<readonly [number, number]>>> = {
  R: [[[0.1, 1], [0.08, 0.02]], [[0.05, 0.06], [0.6, 0.02], [0.78, 0.26], [0.55, 0.5], [0.1, 0.52]], [[0.36, 0.52], [0.84, 1]]],
  E: [[[0.72, 0.04], [0.1, 0.08], [0.12, 0.96], [0.78, 0.92]], [[0.12, 0.5], [0.62, 0.46]]],
  S: [[[0.76, 0.16], [0.46, 0], [0.12, 0.2], [0.3, 0.46], [0.68, 0.58], [0.72, 0.86], [0.4, 1], [0.06, 0.84]]],
  P: [[[0.12, 1], [0.1, 0.02]], [[0.06, 0.05], [0.66, 0.04], [0.8, 0.3], [0.56, 0.54], [0.12, 0.54]]],
  'Ã': [[[0.02, 1], [0.42, 0.04], [0.84, 1]], [[0.18, 0.66], [0.68, 0.62]], [[0.16, -0.14], [0.34, -0.27], [0.52, -0.14], [0.72, -0.27]]],
  C: [[[0.78, 0.14], [0.46, 0], [0.12, 0.28], [0.1, 0.72], [0.42, 1], [0.8, 0.84]]], 'Ç': [[[0.78, 0.14], [0.46, 0], [0.12, 0.28], [0.1, 0.72], [0.42, 1], [0.8, 0.84]], [[0.46, 1.02], [0.56, 1.14], [0.36, 1.24]]],
  O: [[[0.42, 0.02], [0.08, 0.3], [0.1, 0.74], [0.42, 1], [0.78, 0.74], [0.78, 0.28], [0.42, 0.02]]],
};
/** a placa: "RESEPSÃO" a carvão, com uma estrela (`certa`: a do outro lado, `docs/O-AVESSO.md`) */
function placaDaRecepcao(certa = false): THREE.CanvasTexture {
  return novaTextura(`chales-placa-da-recepcao${certa ? '-certa' : ''}`, 1, (c, s) => {
    const rnd = sorteio(913); c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(150,104,60,${0.06 + rnd() * 0.12})`; c.lineWidth = 2 + rnd() * 5; const y = rnd() * s; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(s * 0.3, y + (rnd() - 0.5) * 26, s * 0.7, y + (rnd() - 0.5) * 26, s, y + (rnd() - 0.5) * 12); c.stroke(); }
    // (a placa é 3 vezes mais larga que alta: o desenho nasce achatado no `x`)
    const W = 3, u = s / 3; c.save(); c.scale(1 / W, 1); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = `#${P.carvaoDoCastor.toString(16)}`;
    let x = u * 0.6; for (const [i, l] of [...(certa ? 'RECEPÇÃO' : 'RESEPSÃO')].entries()) {
      const alto = s * (0.4 + (i % 3) * 0.035), larg = s * 0.27, y = s * (0.36 + [0.02, -0.03, 0.03, 0, 0.04, -0.02, 0.03, -0.01][i]), giro = [-0.06, 0.05, -0.03, 0.08, -0.05, 0.04, 0, 0.07][i];
      c.save(); c.translate(x, y); c.rotate(giro); c.lineWidth = s * 0.05; for (const traco of LETRAS[l]) { c.beginPath(); traco.forEach(([a, b], k) => { if (k) c.lineTo(a * larg, b * alto); else c.moveTo(a * larg, b * alto); }); c.stroke(); } c.restore(); x += larg * 1.12;
    }
    c.fillStyle = `#${P.chalePortaVermelha.toString(16)}`; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - 1.5, r = s * (i % 2 ? 0.1 : 0.22); c.lineTo(u * 0.3 + Math.cos(a) * r, s * 0.55 + Math.sin(a) * r); } c.closePath(); c.fill();
    c.restore();
  }, 512);
}

/** o SININHO de balcão: a cuia de latão num pé de casca de noz, com o botão */
function sininho(): THREE.Group {
  const g = new THREE.Group(); g.name = 'sininho';
  por(g, torneado([[0.0001, 0], [0.075, 0], [0.083, 0.012], [0.07, 0.022], [0.0001, 0.024]], 22), P.chaleViga);
  por(g, torneado([[0.074, 0.024], [0.079, 0.03], [0.072, 0.056], [0.05, 0.08], [0.02, 0.091], [0.0001, 0.093]], 24), toon(P.chaleLatao, { glow: 0.12 }));
  por(g, new THREE.CylinderGeometry(0.007, 0.007, 0.022, 7), P.chaleLatao, 0, 0.1, 0); por(g, new THREE.SphereGeometry(0.015, 10, 8), P.chaleLatao, 0, 0.114, 0);
  return g;
}

/** o balcão inteiro, no quadro dele */
export function recepcaoDoGravetinho(certa = false): THREE.Group {
  const g = new THREE.Group(), { meia: M, fundo: F, tampo: H } = RECEPCAO, rnd = sorteio(227); g.userData.peca = 'recepcao-do-gravetinho';
  // os quatro pés (os de trás sobem: é neles que pendura o lampião e a cordinha de folhas)
  for (const s of [-1, 1]) { tora(g, v3(s * (M - 0.06), -0.06, F - 0.05), v3(s * (M - 0.05), H - 0.02, F - 0.05), 0.05, P.casacaClara, { comCasca: true, gomos: 9 }); tora(g, v3(s * (M - 0.06), -0.06, -F + 0.05), v3(s * (M + 0.02), 1.98 + (s > 0 ? 0.12 : 0), -F + 0.05), 0.046, P.casacaClara, { r2: 0.034, comCasca: true, gomos: 9 }); }
  // a frente de graveto em pé, cada um de um tamanho, com a ponta roída (e a corda que segura todos)
  const n = 17; for (let i = 0; i < n; i++) { const x = -M + 0.13 + (i / (n - 1)) * (M * 2 - 0.26), r = 0.026 + rnd() * 0.014, alto = H - 0.066 - rnd() * 0.035, z = F + 0.004 + (i % 2) * 0.018; tora(g, v3(x + (rnd() - 0.5) * 0.02, 0.015 + rnd() * 0.03, z), v3(x + (rnd() - 0.5) * 0.045, alto, z), r, [P.gravetoMarrom, P.gravetoCinza, P.casacaClara][Math.floor(rnd() * 3)], { r2: r * 0.86, gomos: 7, semPontas: true }); por(g, new THREE.ConeGeometry(r * 0.88, 0.05, 7), P.roidoClaro, x, alto + 0.012, z); }
  for (const y of [0.17, 0.49]) for (const d of [0, 0.03]) por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_q, i) => v3(-M + 0.07 + (i / 12) * (M * 2 - 0.14), y + d + Math.sin(i * 2.2) * 0.006, F + 0.05 + (i % 2) * 0.012))), 36, 0.0115, 5), P.margemAreia);
  // o tampo: duas meias toras com a casca na beira
  for (const [z, w, cor] of [[-0.145, 0.29, P.chaleTabua], [0.155, 0.305, P.chaleTabuaClara]] as const) { tabua(g, M * 2 + 0.16 - (z > 0 ? 0 : 0.05), 0.062, w, cor, 0, H, z); }
  tora(g, v3(-M - 0.075, H - 0.004, F + 0.045), v3(M + 0.075, H - 0.004, F + 0.045), 0.036, P.casacaClara, { comCasca: true, gomos: 8 });
  // a placa, pregada torta
  const placa = new THREE.Group(); placa.position.set(-0.02, 0.335, F + 0.085); placa.rotation.z = -0.045; g.add(placa);
  por(placa, new THREE.BoxGeometry(1.0, 0.27, 0.028), P.chaleTabuaClara); const frente = por(placa, new THREE.PlaneGeometry(0.985, 0.255), toon(P.chaleTabuaClara, { mapa: placaDaRecepcao(certa) }), 0, 0, 0.0195); frente.userData.semSombra = true;
  for (const s of [-1, 1]) por(placa, new THREE.SphereGeometry(0.016, 8, 6), P.chaleFerro, s * 0.455, 0.09, 0.018);
  // o caixote em que ele sobe
  for (let i = 0; i < 3; i++) for (const [x, z, giro] of [[0, 0.17, 0], [0, -0.17, 0], [0.21, 0, Math.PI / 2], [-0.21, 0, Math.PI / 2]] as const) tabua(g, giro ? 0.318 : 0.44, 0.084, 0.022, [P.chaleTabua, P.chaleTabuaClara, P.chaleTora][(i + (giro ? 1 : 0)) % 3], x, 0.048 + i * 0.094, RECEPCAO.atras + z, [0, giro, 0]);
  for (let i = 0; i < 3; i++) tabua(g, 0.462, 0.022, 0.12, P.chaleTabuaClara, 0, RECEPCAO.caixote - 0.011, RECEPCAO.atras - 0.125 + i * 0.125);
  // em cima: o sininho, os três barquinhos de reserva, as bolotas num copinho e a ficha de inscrição de casca
  const sino = sininho(); sino.position.set(0.36, H + 0.031, 0.16); g.add(sino);
  for (const [x, z, giro, tam] of [[-0.6, 0.06, 0.5, 0.25], [-0.36, -0.08, -0.35, 0.21], [-0.4, 0.17, 1.1, 0.17]] as const) { const b = por(g, geoBarquinho(tam, 14), papelDoMapa(), x, H + 0.032, z); b.rotation.y = giro; }
  por(g, torneado([[0.0001, 0], [0.05, 0], [0.058, 0.09], [0.05, 0.09], [0.0001, 0.055]], 14), P.chaleTelhaClara, 0.64, H + 0.031, -0.08); for (let i = 0; i < 4; i++) { const a = i * 1.7; por(g, new THREE.SphereGeometry(0.019, 8, 6).scale(1, 1.25, 1), P.gravetoMarrom, 0.64 + Math.cos(a) * 0.024, H + 0.118 + (i % 2) * 0.012, -0.08 + Math.sin(a) * 0.024); por(g, new THREE.SphereGeometry(0.0205, 8, 4, 0, Math.PI * 2, 0, 1.3), P.chaleViga, 0.64 + Math.cos(a) * 0.024, H + 0.126 + (i % 2) * 0.012, -0.08 + Math.sin(a) * 0.024); }
  // a rodela com o coração, encostada no pé alto, e a cordinha de folhas de um pé ao outro
  por(g, new THREE.CylinderGeometry(0.085, 0.085, 0.024, 16).rotateX(Math.PI / 2), corte(), M + 0.005, 1.42, -F + 0.11); por(g, coracao(0.042, 0.008), P.chalePortaVermelha, M + 0.005, 1.42, -F + 0.1225);
  const corda = new THREE.CatmullRomCurve3([v3(-M - 0.01, 1.93, -F + 0.05), v3(-0.42, 1.81, -F + 0.07), v3(0.02, 1.78, -F + 0.075), v3(0.46, 1.85, -F + 0.07), v3(M + 0.015, 2.03, -F + 0.05)]); por(g, new THREE.TubeGeometry(corda, 30, 0.008, 5), P.margemAreia);
  const bico = (cor: number, t: number): void => { const p = corda.getPoint(t), f = new THREE.Shape(); f.moveTo(0, 0); f.bezierCurveTo(0.055, -0.035, 0.05, -0.1, 0, -0.145); f.bezierCurveTo(-0.05, -0.1, -0.055, -0.035, 0, 0); const q = new THREE.ShapeGeometry(f, 6), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, -Math.abs(a.getX(i)) * 0.4); q.computeVertexNormals(); const m = por(g, q, toon(cor, { doubleSide: true }), p.x, p.y, p.z + 0.006); m.rotation.set(0.1, Math.sin(t * 40) * 0.5, Math.sin(t * 23) * 0.16); };
  for (let i = 0; i < 11; i++) bico([P.leafMid, P.castorFolha, P.florDaMataAmarela, P.leafDark, P.boinhaCoral][i % 5], (i + 0.75) / 11.6);
  lampiao(g, -M - 0.01, 1.74, -F + 0.13, 0.78, 1.0);
  return fundir(juntarCores(g));
}
