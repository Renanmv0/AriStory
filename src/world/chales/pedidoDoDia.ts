import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../../core/materials';
import type { Peca } from '../../eventos/chales/pedidoDoDia/pedidos';
import { PALETTE as P } from '../../palette';
import { fundir, juntarCores } from '../fundir';
import { macia, por } from '../moveisDaBoutique';
import { geoBarquinho, papelDoMapa } from './barquinho';
import { geoPedra, madeira, pedra, tabua, tora, v3 } from './kit';

/**
 * AS COISAS DO PEDIDO DO DIA (`eventos/chales/pedidoDoDia/`): a caixinha de recados da entrada, com a bandeirinha que sobe quando
 * tem recado novo, e tudo o que os moradores perdem, esquecem ou mandam entregar. Cada coisa tem a base no chão e olha para `+Z`;
 * são maiores que as de verdade (uns 1,4×): na câmera do resort, óculos do tamanho certo é um cisco.
 */
const tubo = (pai: THREE.Object3D, cor: number, pts: ReadonlyArray<readonly [number, number, number]>, r: number, segs = 14, lados = 7, fecha = false): THREE.Mesh => por(pai, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => v3(x, y, z)), fecha), segs, r, lados, fecha), cor, 0, 0, 0);
const giro = <T extends THREE.Object3D>(m: T, x = 0, y = 0, z = 0): T => { m.rotation.set(x, y, z); return m; };
/** uma tela pequena desenhada uma vez só */
const telas = new Map<string, THREE.CanvasTexture>();
function tela(nome: string, l: number, a: number, pinta: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = telas.get(nome); if (t) return t; const c = document.createElement('canvas'); c.width = l; c.height = a; pinta(c.getContext('2d')!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; telas.set(nome, t); return t;
}
const css = (n: number): string => `#${new THREE.Color(n).getHexString()}`;
/** um peixinho de perfil, no papel ou no pano */
export function peixinho(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string, olho = '#3a2c28'): void {
  c.save(); c.translate(x, y); c.fillStyle = cor; c.beginPath(); c.ellipse(0, 0, r, r * 0.6, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-r * 0.75, 0); c.lineTo(-r * 1.55, -r * 0.55); c.quadraticCurveTo(-r * 1.25, 0, -r * 1.55, r * 0.55); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-r * 0.2, -r * 0.5); c.quadraticCurveTo(r * 0.05, -r * 1.05, r * 0.3, -r * 0.48); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(r * 0.5, -r * 0.12, r * 0.2, 0, 7); c.fill(); c.fillStyle = olho; c.beginPath(); c.arc(r * 0.55, -r * 0.12, r * 0.11, 0, 7); c.fill();
  c.strokeStyle = olho; c.lineWidth = Math.max(1, r * 0.07); c.beginPath(); c.arc(r * 0.62, r * 0.1, r * 0.17, 0.3, 2.2); c.stroke(); c.restore();
}

// ------------------------------------------------------------------ a caixinha de recados
export interface CaixaDeRecados { group: THREE.Group; /** 0 abaixada, 1 de pé: tem recado que ninguém leu */ update(dt: number, novo: boolean): void }
export function caixaDeRecados(): CaixaDeRecados {
  const g = new THREE.Group(), fixo = new THREE.Group(); g.userData.peca = 'caixa-de-recados'; g.name = 'caixa-de-recados'; g.add(fixo);
  // o poste roído embaixo (foi um castor que fez), as pedras do pé e um tufinho de cogumelos
  tora(fixo, v3(0, -0.15, 0), v3(0.02, 1.0, 0), 0.085, P.chaleTora, { r2: 0.07 }); por(fixo, new THREE.CylinderGeometry(0.066, 0.092, 0.12, 9), P.roidoClaro, 0, 0.3, 0); por(fixo, new THREE.CylinderGeometry(0.09, 0.066, 0.1, 9), P.roidoClaro, 0, 0.19, 0);
  for (const [x, z, r, s] of [[0.16, 0.08, 0.13, 21], [-0.15, 0.1, 0.11, 24], [0.02, -0.17, 0.12, 27], [-0.05, 0.2, 0.08, 29]] as const) pedra(fixo, r, s, x, 0, z, { achata: 0.7, musgo: 0.6 });
  // a casinha: o corpo de tábuas, o telhadinho de duas águas, a boca de coração
  tabua(fixo, 0.62, 0.05, 0.42, P.chaleTabua, 0, 1.0, 0); for (const s of [-1, 1]) tabua(fixo, 0.045, 0.36, 0.36, P.chaleTabuaClara, s * 0.255, 1.2, 0); tabua(fixo, 0.5, 0.36, 0.04, P.chaleTabuaClara, 0, 1.2, -0.16);
  const frente = new THREE.Shape(); frente.moveTo(-0.23, 0); frente.lineTo(0.23, 0); frente.lineTo(0.23, 0.34); frente.lineTo(0, 0.53); frente.lineTo(-0.23, 0.34); frente.closePath();
  const fenda = new THREE.Path(); fenda.moveTo(-0.15, 0.2); fenda.lineTo(0.15, 0.2); fenda.lineTo(0.15, 0.255); fenda.lineTo(-0.15, 0.255); fenda.closePath(); frente.holes.push(fenda);
  por(fixo, new THREE.ExtrudeGeometry(frente, { depth: 0.035, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.007, bevelSegments: 2 }), madeira(P.chaleTabuaClara), 0, 1.02, 0.145);
  por(fixo, new THREE.PlaneGeometry(0.4, 0.2), P.chaleTora, 0, 1.23, 0.135);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) giro(por(fixo, macia(0.17, 0.03, 0.52, 0.012), i % 2 ? P.recadoTelha : P.chalePortaVermelha, s * (0.31 - i * 0.115), 1.395 + i * 0.094, 0.0), 0, 0, -s * 0.69);
  por(fixo, new THREE.CylinderGeometry(0.028, 0.028, 0.54, 8).rotateX(Math.PI / 2), P.chaleTora, 0, 1.63, 0);
  const cor = new THREE.Shape(); cor.moveTo(0, -0.05); cor.bezierCurveTo(-0.085, 0.01, -0.05, 0.075, 0, 0.035); cor.bezierCurveTo(0.05, 0.075, 0.085, 0.01, 0, -0.05); por(fixo, new THREE.ExtrudeGeometry(cor, { depth: 0.012, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 8 }), P.chalePortaVermelha, 0, 1.4, 0.186);
  // a plaquinha pendurada
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.15), toon(0xffffff, { mapa: tela('recados', 264, 90, (c) => { c.fillStyle = css(P.hinokiClaro); c.fillRect(0, 0, 264, 90); c.fillStyle = css(P.ofuroPlaca); c.textAlign = 'center'; c.font = '900 50px Nunito, "Trebuchet MS", sans-serif'; c.fillText('RECADOS', 132, 63); }) })); placa.position.set(0, 0.9, 0.09); placa.userData.semSombra = true;
  tabua(fixo, 0.48, 0.18, 0.03, P.hinoki, 0, 0.9, 0.07); g.add(placa); fundir(juntarCores(fixo));
  // o recado aparecendo pela fenda, e a bandeirinha
  const papel = new THREE.Group(); papel.name = 'recado-novo'; papel.position.set(0.0, 1.245, 0.2); papel.rotation.x = -0.5; g.add(papel); por(papel, new THREE.BoxGeometry(0.25, 0.006, 0.2), P.recadoPapel, 0, 0, 0.02); fundir(papel);
  const haste = new THREE.Group(); haste.name = 'bandeirinha'; haste.position.set(0.295, 1.16, 0.05); g.add(haste); por(haste, new THREE.CylinderGeometry(0.014, 0.014, 0.4, 7), P.chaleLatao, 0, 0.2, 0); por(haste, new THREE.SphereGeometry(0.03, 10, 8), P.chaleLatao, 0, 0, 0);
  const b = new THREE.Shape(); b.moveTo(0, 0); b.lineTo(0.2, 0.0); b.lineTo(0.15, 0.065); b.lineTo(0.2, 0.13); b.lineTo(0, 0.13); b.closePath(); por(haste, new THREE.ExtrudeGeometry(b, { depth: 0.014, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 }).translate(0, 0.265, -0.007), P.chalePortaVermelha, 0, 0, 0); fundir(juntarCores(haste));
  let k = 0, v = 0, t = 0;
  return {
    group: g,
    update(dt, novo) {
      // (uma mola: a bandeira passa um tico do ponto e volta; de pé, dá um aceno de vez em quando)
      t += dt; const alvo = novo ? 1 : 0; for (let resta = Math.min(dt, 0.1); resta > 0; resta -= 1 / 120) { const h = Math.min(resta, 1 / 120); v += (-190 * (k - alvo) - 13 * v) * h; k += v * h; }
      const aceno = novo ? Math.max(0, Math.sin(t * 1.3)) ** 12 * Math.sin(t * 17) * 0.16 : 0; haste.rotation.z = -Math.PI / 2 * (1 - k) + aceno; papel.visible = novo; papel.position.z = 0.2 + (novo ? Math.sin(t * 2.2) * 0.008 : 0);
    },
  };
}

// ------------------------------------------------------------------ as coisas
const OURO = (): number => P.ursaoOuro;
const FAZ: Readonly<Record<Peca, (g: THREE.Group, i: number) => void>> = {
  oculos: (g) => {
    // os de roer: redondos, de armação grossa, com um remendo de fita no meio e a pontinha roída
    for (const s of [-1, 1]) { por(g, new THREE.TorusGeometry(0.13, 0.021, 9, 26), P.castorNariz, s * 0.155, 0.17, 0); por(g, new THREE.CircleGeometry(0.12, 22), toon(P.aquarioLuz, { opacity: 0.45, glow: 0.25 }), s * 0.155, 0.17, 0.004).userData.semSombra = true; tubo(g, P.castorNariz, [[s * 0.285, 0.2, 0], [s * 0.3, 0.2, -0.12], [s * 0.29, 0.19, -0.25], [s * 0.275, 0.1, -0.31]], 0.017); por(g, new THREE.SphereGeometry(0.022, 8, 6), P.roidoClaro, s * 0.275, 0.1, -0.31); }
    tubo(g, P.castorNariz, [[-0.035, 0.18, 0], [0, 0.205, 0.012], [0.035, 0.18, 0]], 0.018); giro(por(g, new THREE.CylinderGeometry(0.028, 0.028, 0.04, 9), 0xfff6e4, 0, 0.203, 0.01), 0, 0, Math.PI / 2);
  },
  marmita: (g) => {
    // três andares de lata, com a alça e o paninho xadrez amarrado
    for (let i = 0; i < 3; i++) { por(g, new THREE.CylinderGeometry(0.19, 0.185, 0.105, 24), i % 2 ? P.marmitaLata : P.marmitaVerde, 0, 0.06 + i * 0.115, 0); por(g, new THREE.TorusGeometry(0.19, 0.011, 6, 26).rotateX(Math.PI / 2), P.chaleLatao, 0, 0.115 + i * 0.115, 0); }
    por(g, new THREE.SphereGeometry(0.19, 22, 8, 0, 7, 0, Math.PI / 2).scale(1, 0.32, 1), P.marmitaVerde, 0, 0.35, 0); por(g, new THREE.SphereGeometry(0.03, 10, 8), P.chaleLatao, 0, 0.42, 0);
    tubo(g, P.chaleTora, [[-0.215, 0.06, 0], [-0.225, 0.32, 0], [-0.15, 0.5, 0], [0, 0.55, 0], [0.15, 0.5, 0], [0.225, 0.32, 0], [0.215, 0.06, 0]], 0.014, 26);
    por(g, new THREE.TorusGeometry(0.196, 0.026, 7, 24).rotateX(Math.PI / 2), P.castorLenco, 0, 0.22, 0); for (const s of [-1, 1]) giro(por(g, new THREE.SphereGeometry(1, 10, 7).scale(0.075, 0.04, 0.03), P.castorLenco, s * 0.055, 0.225, 0.215), 0, 0, s * 0.45);
  },
  cone: (g) => {
    por(g, macia(0.4, 0.045, 0.4, 0.018), P.castorCapacete, 0, 0.022, 0); const y = (k: number): number => 0.045 + k * 0.5, r = (k: number): number => 0.145 - k * 0.112;
    for (const [a, b, cor] of [[0, 0.3, P.coneLaranja], [0.3, 0.48, 0xfffaf0], [0.48, 0.68, P.coneLaranja], [0.68, 0.82, 0xfffaf0], [0.82, 1, P.coneLaranja]] as const) por(g, new THREE.CylinderGeometry(r(b), r(a), 0.5 * (b - a), 20, 1, b < 1), cor, 0, y((a + b) / 2), 0);
    // (a mordidinha: todo mundo da família prova tudo)
    por(g, new THREE.SphereGeometry(0.03, 8, 6), P.roidoClaro, 0.055, 0.44, 0.045);
  },
  colher: (g) => {
    const c = new THREE.SphereGeometry(1, 20, 12).scale(0.105, 0.03, 0.145), p = c.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.105, z = p.getZ(i) / 0.145, k = Math.max(0, 1 - x * x - z * z); if (p.getY(i) > 0) p.setY(i, p.getY(i) - k * 0.042); } c.computeVertexNormals();
    por(g, c, madeira(P.roidoClaro), 0, 0.05, 0.27); tubo(g, P.roidoClaro, [[0, 0.055, 0.15], [0, 0.07, -0.05], [0, 0.06, -0.26], [0, 0.055, -0.38]], 0.024, 16, 8); por(g, new THREE.SphereGeometry(0.036, 10, 8), P.roidoClaro, 0, 0.055, -0.39);
    por(g, new THREE.SphereGeometry(1, 12, 6).scale(0.06, 0.014, 0.08), P.barroMolhado, 0.01, 0.048, 0.28); tubo(g, P.castorLenco, [[-0.03, 0.06, -0.33], [0, 0.1, -0.335], [0.03, 0.06, -0.33]], 0.009, 8, 5);
  },
  lenco: (g, i) => {
    // um pano caído, com as pontas viradas: cada um de uma cor
    const cor = [P.castorFolha, P.castorCapacete, P.castorLenco][i % 3], q = new THREE.PlaneGeometry(0.58, 0.58, 14, 14).rotateX(-Math.PI / 2), p = q.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), b = Math.hypot(x, z); p.setXYZ(k, x * (1 - b * 0.35), 0.05 + Math.sin(x * 13 + i) * 0.022 + Math.cos(z * 11 + x * 6) * 0.024 + b * b * 0.36, z * (1 - b * 0.3)); } q.computeVertexNormals();
    por(g, q, toon(0xffffff, { doubleSide: true, mapa: tela(`lenco-${i % 3}`, 128, 128, (c) => { c.fillStyle = css(cor); c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.strokeRect(9, 9, 110, 110); c.fillStyle = 'rgba(255,255,255,.85)'; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { c.beginPath(); c.arc(28 + a * 24, 28 + b * 24, 4.6, 0, 7); c.fill(); } }) }), 0, 0, 0).rotation.y = 0.5 + i;
    por(g, new THREE.CylinderGeometry(0.016, 0.022, 0.17, 7).rotateZ(1.4), P.roidoClaro, 0.18, 0.14, 0.1); // (o pregador veio junto)
  },
  pao: (g) => {
    // o pão de mel em forma de peixe, de cobertura, na bandejinha com o paninho
    por(g, new THREE.CylinderGeometry(0.29, 0.25, 0.03, 26), P.hinokiClaro, 0, 0.015, 0); por(g, new THREE.CylinderGeometry(0.26, 0.26, 0.012, 26), 0xfffaf0, 0, 0.036, 0);
    const f = (k: number): THREE.Shape => { const s = new THREE.Shape(); s.moveTo(0.21 * k, 0); s.bezierCurveTo(0.17 * k, 0.13 * k, -0.02, 0.15 * k, -0.1 * k, 0.045 * k); s.lineTo(-0.21 * k, 0.12 * k); s.quadraticCurveTo(-0.165 * k, 0, -0.21 * k, -0.12 * k); s.lineTo(-0.1 * k, -0.045 * k); s.bezierCurveTo(-0.02, -0.15 * k, 0.17 * k, -0.13 * k, 0.21 * k, 0); return s; };
    por(g, new THREE.ExtrudeGeometry(f(1), { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.016, bevelSegments: 3, curveSegments: 10 }).rotateX(-Math.PI / 2), P.paoDeMel, 0, 0.058, 0); por(g, new THREE.ExtrudeGeometry(f(0.86), { depth: 0.014, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2), P.castorPeloEscuro, 0.004, 0.126, 0);
    por(g, new THREE.SphereGeometry(0.02, 9, 7), 0xfffaf0, 0.12, 0.156, -0.045); por(g, new THREE.SphereGeometry(0.011, 8, 6), P.castorNariz, 0.124, 0.17, -0.043); tubo(g, 0xfffaf0, [[0.165, 0.152, 0.0], [0.15, 0.155, 0.032], [0.115, 0.155, 0.045]], 0.007, 8, 5); for (const x of [0.03, -0.03]) tubo(g, 0xfffaf0, [[x, 0.153, -0.055], [x + 0.022, 0.155, 0], [x, 0.153, 0.055]], 0.006, 8, 5);
  },
  barco: (g) => { const m = por(g, geoBarquinho(0.72), papelDoMapa(), 0, 0.02, 0); m.rotation.set(0.05, 0.3, 0.12); const v = new THREE.Group(); v.position.set(0, 0.24, 0); g.add(v); tubo(v, P.gravetoMarrom, [[0, -0.05, 0], [0, 0.24, 0]], 0.009, 4, 5); por(v, new THREE.PlaneGeometry(0.17, 0.12).translate(0.09, 0, 0), toon(P.chalePortaVermelha, { doubleSide: true }), 0, 0.18, 0); },
  pedrinha: (g, i) => {
    if (i % 3 === 0) { por(g, new THREE.OctahedronGeometry(0.16, 0).scale(1, 1.25, 0.9), toon(P.pedraMagica, { glow: 0.35 }), 0, 0.17, 0).rotation.y = 0.5; por(g, new THREE.OctahedronGeometry(0.075, 0).scale(1, 1.3, 1), toon(P.pedraMagica, { glow: 0.35 }), 0.15, 0.08, 0.06).rotation.y = 1.1; }
    else if (i % 3 === 1) { por(g, new THREE.SphereGeometry(0.15, 22, 16), P.koiCreme, 0, 0.145, 0); por(g, new THREE.TorusGeometry(0.151, 0.012, 6, 30).rotateX(1.2), P.unicornioRosa, 0, 0.145, 0); por(g, new THREE.SphereGeometry(0.03, 8, 6), 0xffffff, -0.05, 0.235, 0.09); }
    else { const q = mergeVertices(geoPedra(0.17, 412, { achata: 0.85, musgo: 0 }).deleteAttribute('uv')); por(g, q, toon(0xffffff, { corPorVertice: true }), 0, 0.02, 0); for (const s of [-1, 1]) por(g, new THREE.SphereGeometry(0.014, 7, 5), P.castorNariz, s * 0.045, 0.15, 0.135); tubo(g, P.castorNariz, [[-0.03, 0.115, 0.15], [0, 0.1, 0.155], [0.03, 0.115, 0.15]], 0.006, 6, 5); }
  },
  monoculo: (g) => {
    por(g, new THREE.TorusGeometry(0.15, 0.021, 9, 30), OURO(), 0, 0.17, 0); por(g, new THREE.CircleGeometry(0.14, 24), toon(P.aquarioLuz, { opacity: 0.42, glow: 0.3 }), 0, 0.17, 0.003).userData.semSombra = true; por(g, new THREE.TorusGeometry(0.03, 0.009, 6, 12), OURO(), 0.165, 0.2, 0);
    tubo(g, OURO(), [[0.19, 0.2, 0], [0.27, 0.07, 0.03], [0.33, 0.015, 0.12], [0.24, 0.015, 0.22], [0.1, 0.015, 0.2]], 0.01, 24, 5); por(g, new THREE.SphereGeometry(0.02, 8, 6), OURO(), 0.1, 0.018, 0.2);
  },
  memorando: (g) => {
    const m = por(g, macia(0.42, 0.012, 0.3, 0.005), 0xfffaf0, 0, 0.02, 0); m.rotation.x = 0; const f = por(g, new THREE.PlaneGeometry(0.4, 0.28).rotateX(-Math.PI / 2), toon(0xffffff, { mapa: tela('memorando', 400, 280, (c) => { c.fillStyle = '#eef6f4'; c.fillRect(0, 0, 400, 280); c.fillStyle = 'rgba(90,170,190,.22)'; for (const [x, y, r] of [[330, 60, 46], [60, 230, 34], [210, 250, 22]] as const) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = css(P.chalePortaVermelha); c.textAlign = 'center'; c.font = '900 52px Nunito, sans-serif'; c.save(); c.translate(200, 118); c.rotate(-0.07); c.fillText('URGENTE', 0, 0); c.lineWidth = 5; c.strokeStyle = css(P.chalePortaVermelha); c.strokeRect(-138, -52, 276, 72); c.restore(); peixinho(c, 208, 205, 34, css(P.koiLaranja)); }) }), 0, 0.0275, 0); f.userData.semSombra = true;
  },
  gravata: (g) => {
    const s = new THREE.Shape(); s.moveTo(-0.055, 0.02); s.lineTo(0.055, 0.02); s.lineTo(0.115, 0.44); s.lineTo(0, 0.56); s.lineTo(-0.115, 0.44); s.closePath(); const q = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); const uv = q.attributes.uv as THREE.BufferAttribute, p = q.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 2.6 + 0.5, 1 - p.getY(i) * 1.75);
    const pano = toon(0xffffff, { mapa: tela('gravata', 256, 256, (c) => { c.fillStyle = css(P.gravataDePeixinhos); c.fillRect(0, 0, 256, 256); for (let a = 0; a < 5; a++) for (let b = 0; b < 6; b++) peixinho(c, 26 + a * 52 + (b % 2) * 26, 20 + b * 44, 14, [css(P.koiLaranja), css(P.castorCapacete), '#fffaf0'][(a + b) % 3]); }) });
    const corpo = new THREE.Group(); corpo.rotation.set(-Math.PI / 2 + 0.06, 0, 0.3); corpo.position.set(0.02, 0.05, 0.24); g.add(corpo); por(corpo, q, pano, 0, 0, 0).rotation.z = 0; const no = por(corpo, macia(0.15, 0.11, 0.06, 0.024), pano, 0, -0.03, 0.012); no.rotation.z = 0.06;
    tubo(g, P.gravataDePeixinhos, [[-0.03, 0.05, 0.26], [-0.2, 0.04, 0.3], [-0.27, 0.05, 0.46], [-0.08, 0.06, 0.54], [0.12, 0.05, 0.48], [0.13, 0.045, 0.32], [0.04, 0.05, 0.26]], 0.017, 34, 6);
  },
  folha: (g, i) => {
    const q = new THREE.PlaneGeometry(0.44, 0.58, 6, 8).rotateX(-Math.PI / 2), p = q.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k); p.setY(k, 0.02 + Math.max(0, x * 0.9 + z * 0.7 - 0.12) ** 2 * 1.8 + Math.max(0, -x * 0.8 - z * 0.6 - 0.14) ** 2 * 1.4); } q.computeVertexNormals();
    por(g, q, toon(0xffffff, { doubleSide: true, mapa: tela(`folha-${i % 3}`, 264, 348, (c) => {
      c.fillStyle = '#fffdf4'; c.fillRect(0, 0, 264, 348); c.fillStyle = css(P.castorNariz); c.font = '800 21px Nunito, sans-serif'; c.fillText(['GRÁFICO 1', 'GRÁFICO 2', 'GRÁFICO 3'][i % 3], 20, 36); c.fillRect(20, 46, 224, 3);
      if (i % 3 === 0) { peixinho(c, 140, 170, 66, css(P.koiLaranja)); peixinho(c, 82, 280, 24, css(P.unicornioRosa)); peixinho(c, 190, 290, 20, css(P.ofuroAguaFunda)); }
      else if (i % 3 === 1) { peixinho(c, 140, 200, 68, css(P.ofuroAguaFunda)); c.fillStyle = css(P.castorNariz); c.fillRect(122, 122, 92, 12); c.fillRect(142, 68, 54, 56); c.fillStyle = css(P.chalePortaVermelha); c.fillRect(142, 108, 54, 10); }
      else { c.fillStyle = css(P.chalePortaVermelha); c.beginPath(); c.moveTo(150, 150); c.lineTo(20, 120); c.lineTo(8, 250); c.lineTo(140, 210); c.closePath(); c.fill(); peixinho(c, 158, 178, 60, css(P.castorCapacete)); c.fillStyle = css(P.castorCapacete); c.strokeStyle = css(P.castorNariz); c.lineWidth = 6; c.beginPath(); c.arc(188, 170, 21, 0, 7); c.stroke(); c.font = '900 26px Nunito, sans-serif'; c.fillStyle = css(P.castorNariz); c.fillText('SUPER-N!', 76, 310); }
    }) }), 0, 0, 0);
  },
};
/** a coisa pronta, com as cores juntas (`i` escolhe a variação: qual lenço, qual pedra, qual folha) */
export function coisaDoPedido(peca: Peca, i = 0): THREE.Group { const g = new THREE.Group(), q = new THREE.Group(); g.name = `pedido-${peca}`; g.userData.peca = `pedido-${peca}`; FAZ[peca](q, i); g.add(fundir(juntarCores(q))); return g; }
