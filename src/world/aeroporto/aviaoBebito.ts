import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { hex, por, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { Lote } from '../lojaDeRoupas';
import { sorteio } from '../texturasDeChao';
import { caixa, haste, juntas, pronta, rolo } from './kit';
import { caraDoPibble } from './caraDoPibble';
import { logoDaWMB } from './checkin';
import { letra, pictograma } from './texturasDoAeroporto';

/**
 * =============================================== O AVIÃO DA WMB AIRLINES
 *
 * 27 m de avião de verdade: a fuselagem é uma pele só, de anéis (o nariz arredondado e
 * caído, o corpo reto e a cauda que afina subindo), com a pintura inteira num canvas — as
 * janelas, as portas, as chapas com rebite, o nome dos dois lados. As asas são perfis
 * costurados (raiz, meio, ponta e a pontinha virada), os motores têm as pás e o caracol
 * no miolo, e a cauda leva o coração.
 *
 * O bico fica em `z = 0` olhando para `+Z`; o chão do pátio é `y = 0`.
 */
export const AVIAO = {
  comprimento: 27, raio: 1.8, eixo: 3.35,
  /** a porta da frente, no lado `+X`: a distância do bico, a soleira e o vão */
  porta: { z: -4.6, soleira: 2.62, largura: 1.05, alto: 1.95 },
} as const;

const L = AVIAO.comprimento, R = AVIAO.raio;

/** o raio e o quanto o centro sobe, a `d` metros do bico */
function secao(d: number): { r: number; y: number } {
  const nariz = 4.4, cauda = 17.2;
  if (d < nariz) { const k = d / nariz; return { r: R * Math.pow(1 - Math.pow(1 - k, 2.15), 0.62), y: -0.42 * Math.pow(1 - k, 1.8) }; }
  if (d < cauda) return { r: R, y: 0 };
  const k = (d - cauda) / (L - cauda), r = R * (1 - 0.86 * Math.pow(k, 1.45));
  return { r, y: (R - r) * 0.86 };
}

/** o ponto da pele: `d` do bico, `a` do alto (0) para o lado `+X` (π/2) */
function naPele(d: number, a: number, fora = 0): THREE.Vector3 {
  const s = secao(d); return new THREE.Vector3(Math.sin(a) * (s.r + fora), AVIAO.eixo + s.y + Math.cos(a) * (s.r + fora), -d);
}

function pintura(): THREE.CanvasTexture {
  return texturaDePlaca('aero-pintura-do-aviao', 4096, 1024, (c, w, h) => {
    const X = (d: number): number => d / L * w;
    const rnd = sorteio(207);
    // a altura do canvas é a volta inteira: 0 no alto, π/2 no lado +X, π na barriga, 3π/2 no lado −X
    const Y = (a: number): number => a / (Math.PI * 2) * h;
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    const barriga = hex(P.aeroMarca), claro = hex(P.aeroMarcaClara), coral = hex(P.aeroCoral);
    const lado = (pintar: () => void): void => { c.save(); pintar(); c.restore(); c.save(); c.translate(0, h); c.scale(1, -1); pintar(); c.restore(); };
    lado(() => {
      // a barriga petróleo subindo para a cauda, com a onda clara e a coral por cima
      const onda = (folga: number, cor: string): void => { c.fillStyle = cor; c.beginPath(); c.moveTo(0, Y(2.35) - folga); c.bezierCurveTo(X(7), Y(2.32) - folga, X(12), Y(2.2) - folga, X(17), Y(1.55) - folga); c.bezierCurveTo(X(20), Y(1.1) - folga, X(22), Y(0.4) - folga, X(23.4), -folga); c.lineTo(w, -folga); c.lineTo(w, h / 2 + 2); c.lineTo(0, h / 2 + 2); c.fill(); };
      onda(30, coral); onda(16, claro); onda(0, barriga);
      // as chapas: emendas finas e rebites
      c.fillStyle = 'rgba(60,80,95,0.16)';
      for (let d = 1.8; d < L; d += 1.6) { c.fillRect(X(d), 0, 2, h / 2); for (let y = 6; y < h / 2; y += 12) c.fillRect(X(d) - 6, y, 2.4, 2.4); }
      for (const a of [0.5, 1.05, 1.95]) c.fillRect(0, Y(a), w, 1.6);
      // as janelinhas
      for (let i = 0; i < 27; i++) {
        const d = 6.1 + i * 0.56; if (i === 12 || i === 13) continue;
        const x = X(d), y = Y(1.36), jw = 33, jh = 47;
        c.fillStyle = '#c4d0d8'; c.beginPath(); c.roundRect(x - jw / 2 - 5, y - jh / 2 - 5, jw + 10, jh + 10, 20); c.fill();
        c.fillStyle = '#27404f'; c.beginPath(); c.roundRect(x - jw / 2, y - jh / 2, jw, jh, 16); c.fill();
        const f = rnd(); c.fillStyle = '#f3f1ea'; if (f < 0.42) { c.beginPath(); c.roundRect(x - jw / 2, y - jh / 2, jw, jh * (0.3 + rnd() * 0.45), [16, 16, 2, 2]); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - jw / 2 + 6, y + 4, 5, jh * 0.3);
      }
      // as portas: a da frente, a do meio (de emergência) e a de trás
      c.strokeStyle = 'rgba(50,70,85,0.75)'; c.lineWidth = 4;
      for (const [d, l, a1, a2] of [[-AVIAO.porta.z, AVIAO.porta.largura, 0.86, 1.98], [13.1, 0.62, 1.0, 1.72], [21.6, 0.9, 0.86, 1.8]] as const) { c.beginPath(); c.roundRect(X(d - l / 2), Y(a1), X(l), Y(a2 - a1), 18); c.stroke(); c.fillStyle = 'rgba(50,70,85,0.6)'; c.fillRect(X(d + l / 2) - 34, Y((a1 + a2) / 2), 20, 7); }
      c.fillStyle = '#27404f'; c.beginPath(); c.roundRect(X(-AVIAO.porta.z) - 13, Y(1.2), 26, 30, 10); c.fill();
    });
    // o para-brisa: seis vidros em volta do nariz, pintados por cima dos dois lados
    lado(() => {
      c.fillStyle = '#1f3441';
      const vidro = (p: ReadonlyArray<readonly [number, number]>): void => { c.beginPath(); p.forEach(([d, a], i) => (i ? c.lineTo(X(d), Y(a)) : c.moveTo(X(d), Y(a)))); c.closePath(); c.fill(); };
      vidro([[1.02, 0.05], [1.02, 0.62], [1.9, 0.5], [1.9, 0.05]]); vidro([[1.05, 0.72], [1.2, 1.18], [2.16, 1.02], [1.95, 0.58]]); vidro([[1.35, 1.25], [1.85, 1.36], [2.5, 1.22], [2.32, 1.02]]);
      c.fillStyle = 'rgba(190,230,245,0.4)'; vidro([[1.2, 0.12], [1.2, 0.3], [1.8, 0.24], [1.8, 0.1]]); vidro([[1.3, 0.8], [1.36, 0.94], [2.0, 0.84], [1.92, 0.72]]);
    });
    // o nome: de um lado lê do bico para a cauda; do outro, espelhado, para ler certo também
    const nome = (x: number, y: number): void => { c.save(); c.translate(x, y); c.scale(1, 1); logoDaWMB(c, 0, 0, 108, barriga, coral); c.restore(); };
    nome(X(6.0), Y(0.62));
    c.save(); c.translate(X(6.0) + 620, h - Y(0.62)); c.rotate(Math.PI); nome(0, 0); c.restore();
    for (const s of [0, 1]) { c.save(); if (s) { c.translate(X(3.2), h - Y(1.45)); c.rotate(Math.PI); } else c.translate(X(2.95), Y(1.45)); c.font = letra(30, 800); c.fillStyle = barriga; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PP-A+R', 0, 0); c.restore(); }
  });
}

function fuselagem(): THREE.BufferGeometry {
  const ds: number[] = []; for (let i = 0; i <= 14; i++) ds.push(4.4 * Math.pow(i / 14, 1.7)); for (let d = 6; d < 17.2; d += 2.2) ds.push(d); for (let i = 0; i <= 14; i++) ds.push(17.2 + (L - 17.2) * i / 14);
  const V = 40, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const d of ds) for (let j = 0; j <= V; j++) { const a = j / V * Math.PI * 2, p = naPele(d, a); pos.push(p.x, p.y, p.z); uv.push(d / L, 1 - j / V); }
  for (let i = 0; i < ds.length - 1; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // a costura do alto: as duas pontas do anel com a mesma normal
  const n = g.attributes.normal; for (let i = 0; i < ds.length; i++) { const a = i * (V + 1), b = a + V; const m = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, m.x, m.y, m.z); n.setXYZ(b, m.x, m.y, m.z); }
  return g;
}

export interface Perfil { o: THREE.Vector3; corda: number; grossura: number }
/** ASA COSTURADA: um perfil em gota em cada seção (`o` é o bordo de ataque; a corda vai para `−Z`), `cima` é o rumo da grossura */
export function asa(secoes: readonly Perfil[], cima: THREE.Vector3): THREE.BufferGeometry {
  const forma: Array<readonly [number, number]> = [[0, 0], [0.03, 0.32], [0.12, 0.48], [0.32, 0.5], [0.65, 0.28], [1, 0.02], [0.65, -0.16], [0.32, -0.32], [0.12, -0.36], [0.03, -0.26]];
  const n = forma.length, pos: number[] = [], idx: number[] = [], uv: number[] = [];
  secoes.forEach((s, i) => forma.forEach(([c, g], j) => { const p = s.o.clone().addScaledVector(cima, g * s.grossura); pos.push(p.x, p.y, p.z - c * s.corda); uv.push(c, i / (secoes.length - 1)); void j; }));
  for (let i = 0; i < secoes.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  const f = (secoes.length - 1) * n; for (let j = 1; j < n - 1; j++) { idx.push(f, f + j, f + j + 1); idx.push(0, j + 1, j); }
  let geo: THREE.BufferGeometry = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  geo = geo.toNonIndexed(); geo.computeVertexNormals();
  // a volta certa: a face de cima tem que olhar para `cima`
  const nn = geo.attributes.normal, pp = geo.attributes.position; let soma = 0; const meio = new THREE.Vector3(); for (let i = 0; i < pp.count; i++) meio.add(new THREE.Vector3().fromBufferAttribute(pp, i)); meio.divideScalar(pp.count);
  for (let i = 0; i < pp.count; i++) soma += new THREE.Vector3().fromBufferAttribute(pp, i).sub(meio).dot(cima) * new THREE.Vector3().fromBufferAttribute(nn, i).dot(cima);
  if (soma < 0) for (let i = 0; i < pp.count; i += 3) { const a = new THREE.Vector3().fromBufferAttribute(pp, i + 1), b = new THREE.Vector3().fromBufferAttribute(pp, i + 2); pp.setXYZ(i + 1, b.x, b.y, b.z); pp.setXYZ(i + 2, a.x, a.y, a.z); }
  geo.computeVertexNormals();
  return geo;
}

/**
 * `portaAberta` tira a porta da frente do vão e a encosta na lataria (o corredor acopla ali). `vivo` é o da decolagem:
 * as pás de cada motor (`pas-1`, `pas--1`) e as três pernas do trem (`trem-1`, `trem--1`, `trem-0`) saem em grupos com
 * nome e pivô, para girar e recolher; o do pátio fica parado e junta tudo.
 */
export function aviaoBebito(portaAberta = true, vivo = false): THREE.Group {
  const g = new THREE.Group();
  const parte = (nome: string, x: number, y: number, z: number): { em: THREE.Object3D; x: number; y: number; z: number } => { if (!vivo) return { em: g, x: 0, y: 0, z: 0 }; const o = new THREE.Group(); o.name = nome; o.position.set(x, y, z); g.add(o); return { em: o, x, y, z }; };
  const E = AVIAO.eixo;
  por(g, fuselagem(), toon(0xffffff, { mapa: pintura() }));
  // o bico do radar e a luz da cauda
  por(g, new THREE.SphereGeometry(0.12, 12, 9), P.aeroGrafite, 0, E + secao(L).y, -L + 0.02);
  for (const s of [-1, 1]) {
    const Z = -10.2, y = E - 1.15;
    const pt = (x: number, yy: number, z: number): THREE.Vector3 => new THREE.Vector3(s * x, y + yy, Z + z);
    const cima = new THREE.Vector3(0, 1, 0);
    por(g, asa([{ o: pt(1.0, 0, 1.1), corda: 5.6, grossura: 0.8 }, { o: pt(4.6, 0.32, -1.1), corda: 3.5, grossura: 0.46 }, { o: pt(11.4, 0.98, -4.6), corda: 1.7, grossura: 0.22 }], cima), P.aeroAco);
    // a ponta virada para cima, coral
    por(g, asa([{ o: pt(11.38, 0.98, -4.6), corda: 1.7, grossura: 0.16 }, { o: pt(11.82, 1.55, -5.2), corda: 1.15, grossura: 0.12 }, { o: pt(12.0, 2.5, -5.95), corda: 0.6, grossura: 0.07 }], new THREE.Vector3(-s, 0.25, 0).normalize()), P.aeroCoral);
    // os flapes: três tiras mais escuras no bordo de trás e os carenados
    for (const x of [3.2, 5.9, 8.3]) { const c = por(g, new THREE.CapsuleGeometry(0.1, 1.3, 4, 8).rotateX(Math.PI / 2), P.aeroAluminio, s * x, y + 0.02 + (x - 1) * 0.094 - 0.16, Z - 2.9 - (x - 3) * 0.33); void c; }
    por(g, new THREE.SphereGeometry(0.09, 8, 6), toon(s > 0 ? 0xff5a4f : 0x59e08a, { glow: 0.8 }), s * 11.45, y + 0.98, Z - 4.5);
    // o motor: a nacele torneada, a boca cromada, as pás e o caracol
    const mx = s * 4.7, my = y - 0.72, mz = Z + 1.0;
    const nac = torneado([[0.62, -2.3], [0.72, -2.1], [0.9, -1.2], [0.96, -0.3], [0.94, 0.25], [0.88, 0.42]], 30).rotateX(Math.PI / 2); por(g, nac, toon(P.aeroMarca, { doubleSide: true }), mx, my, mz);
    por(g, new THREE.TorusGeometry(0.85, 0.075, 10, 36), P.inox, mx, my, mz + 0.42);
    por(g, new THREE.CylinderGeometry(0.8, 0.8, 0.02, 30).rotateX(Math.PI / 2), P.aeroPreto, mx, my, mz + 0.0);
    const pas: THREE.BufferGeometry[] = []; for (let i = 0; i < 16; i++) pas.push(new THREE.BoxGeometry(0.17, 0.52, 0.02).rotateY(0.6).translate(0, 0.52, 0).rotateZ(i * Math.PI / 8)); const mo = parte(`pas-${s}`, mx, my, 0); por(mo.em, juntas(pas), P.aeroAluminio, mx - mo.x, my - mo.y, mz + 0.12);
    por(mo.em, new THREE.ConeGeometry(0.24, 0.4, 18).rotateX(Math.PI / 2), P.aeroGrafite, mx - mo.x, my - mo.y, mz + 0.28);
    const caracol: THREE.BufferGeometry[] = []; for (let i = 0; i < 12; i++) { const k = i / 12, a = k * 5.2; caracol.push(new THREE.SphereGeometry(0.024, 6, 5).translate(Math.cos(a) * 0.22 * (1 - k * 0.75), Math.sin(a) * 0.22 * (1 - k * 0.75), 0.1 + k * 0.33)); } por(mo.em, juntas(caracol), 0xffffff, mx - mo.x, my - mo.y, mz + 0.0);
    por(g, torneado([[0, -3.1], [0.16, -2.9], [0.34, -2.2], [0.4, -1.8]], 18).rotateX(Math.PI / 2), toon(P.aeroGrafite, { doubleSide: true }), mx, my, mz);
    por(g, caixa(0.16, 0.75, 2.2, 0.07, 2), P.aeroAco, mx, my + 0.95, mz - 1.35);
    // o estabilizador
    const ty = E + 0.95, tz = -23.1; por(g, asa([{ o: new THREE.Vector3(s * 0.3, ty, tz), corda: 2.6, grossura: 0.3 }, { o: new THREE.Vector3(s * 4.3, ty + 0.42, tz - 1.9), corda: 1.1, grossura: 0.12 }], cima), P.aeroAco);
    // o trem de pouso: a perna, os dois pneus e a tampa
    const gx = s * 1.75, gz = -12.3; const tp = parte(`trem-${s}`, gx, 1.95, gz), Y = -tp.y, X = gx - tp.x, Zt = gz - tp.z; haste(tp.em, P.aeroAluminio, 0.1, 1.7, X, 0.42 + Y, Zt, 10); por(tp.em, caixa(0.06, 0.8, 0.9, 0.03), P.aeroAco, X + s * 0.28, 1.35 + Y, Zt);
    for (const d of [-0.2, 0.2]) { rolo(tp.em, P.aeroBorracha, 0.5, 0.26, 'x', X + d, 0.5 + Y, Zt, 24); rolo(tp.em, P.aeroAluminio, 0.24, 0.28, 'x', X + d, 0.5 + Y, Zt, 14); }
  }
  // o trem da frente
  const tf = parte('trem-0', 0, 1.7, -3.6), tz0 = -3.6 - tf.z; haste(tf.em, P.aeroAluminio, 0.075, 1.3, 0, 0.32 - tf.y, tz0, 10); for (const d of [-0.16, 0.16]) { rolo(tf.em, P.aeroBorracha, 0.34, 0.18, 'x', d, 0.34 - tf.y, tz0, 20); rolo(tf.em, P.aeroAluminio, 0.16, 0.2, 'x', d, 0.34 - tf.y, tz0, 12); } for (const s of [-1, 1]) por(tf.em, caixa(0.04, 0.55, 1.0, 0.02, 1), P.aeroAco, s * 0.4, 1.25 - tf.y, -3.5 - tf.z);
  por(tf.em, new THREE.SphereGeometry(0.08, 10, 8), toon(P.bebitoFarol, { glow: 0.9 }), 0, 1.15 - tf.y, -3.42 - tf.z);
  // o leme: coral, com a CARA DO PIBBLE dos dois lados (pedido do Renan)
  const leme = new THREE.Shape(); leme.moveTo(0, 0); leme.bezierCurveTo(-1.0, 0.25, -1.5, 0.9, -2.5, 2.9); leme.quadraticCurveTo(-3.0, 4.5, -3.3, 4.75); leme.lineTo(-4.7, 4.75); leme.lineTo(-4.35, 0); leme.closePath();
  const gl = new THREE.ExtrudeGeometry(leme, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 3, curveSegments: 10 }); gl.translate(0, 0, -0.05); gl.rotateY(-Math.PI / 2);
  // a forma está no plano XY com o comprimento em −X: o giro põe o comprimento em −Z
  const pintLeme = texturaDePlaca('aero-leme', 1024, 1024, (c, w, h) => { const gr = c.createLinearGradient(0, h, w, 0); gr.addColorStop(0, hex(P.aeroMarca)); gr.addColorStop(0.4, hex(P.aeroMarca)); gr.addColorStop(0.401, hex(P.aeroCoral)); c.fillStyle = gr; c.fillRect(0, 0, w, h); caraDoPibble(c, w * 0.695, h * 0.575, 1.47, 12); });
  const pl = gl.attributes.position, ul = gl.attributes.uv; for (let i = 0; i < pl.count; i++) ul.setXY(i, -pl.getZ(i) / 4.8, pl.getY(i) / 4.8);
  por(g, gl, toon(0xffffff, { mapa: pintLeme }), 0, E + 1.35, -21.3);
  por(g, new THREE.SphereGeometry(0.09, 8, 6), toon(0xff5a4f, { glow: 0.9 }), 0, E + R + 0.05, -11);
  for (const [z, h] of [[-7.5, 0.34], [-14.5, 0.26]] as const) por(g, caixa(0.05, h, 0.34, 0.02, 1), P.aeroAco, 0, E + R + h / 2 - 0.04, z);
  if (portaAberta) {
    // (no `vivo` a porta aberta é um grupo com nome: a cena a mostra quando ela abre, `scenes/aeroportinho.ts`)
    const ab: THREE.Object3D = vivo ? new THREE.Group() : g; if (vivo) { ab.name = 'porta-aberta'; g.add(ab); }
    const po = AVIAO.porta, x = Math.sqrt(R * R - 0.1) + 0.02;
    // o que se vê pela porta: a cabine acesa (a cortina, a cozinha de bordo, a primeira janelinha), a moldura e a porta encostada
    const dentro = texturaDePlaca('aero-dentro-do-aviao', 384, 704, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff3dc'); gr.addColorStop(1, '#e8d9c2'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h * 0.06); c.fillStyle = '#fffbe9'; c.fillRect(w * 0.1, h * 0.07, w * 0.8, h * 0.015);
      c.fillStyle = '#c9d3d8'; c.fillRect(0, h * 0.2, w * 0.4, h * 0.66); for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) { c.fillStyle = '#eef2f4'; c.beginPath(); c.roundRect(10 + x * 72, h * (0.23 + y * 0.2), 64, h * 0.17, 8); c.fill(); c.fillStyle = '#8b9aa3'; c.fillRect(22 + x * 72, h * (0.255 + y * 0.2), 40, 6); }
      c.fillStyle = hex(P.aeroMarca); c.beginPath(); c.moveTo(w * 0.52, h * 0.1); c.lineTo(w, h * 0.1); c.lineTo(w, h * 0.88); c.lineTo(w * 0.7, h * 0.88); c.quadraticCurveTo(w * 0.78, h * 0.5, w * 0.52, h * 0.1); c.fill(); c.strokeStyle = 'rgba(0,30,40,0.35)'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(w * (0.66 + i * 0.1), h * 0.1); c.quadraticCurveTo(w * (0.84 + i * 0.05), h * 0.5, w * (0.78 + i * 0.07), h * 0.88); c.stroke(); }
      c.fillStyle = '#4b606b'; c.fillRect(0, h * 0.87, w, h * 0.13); c.fillStyle = hex(P.aeroCoral); c.fillRect(0, h * 0.87, w, 8); pictograma(c, 'coracao', w * 0.42, h * 0.38, 46, hex(P.aeroCoral), '#fff3dc');
    });
    const vao = por(ab, new THREE.PlaneGeometry(po.largura, po.alto), toon(0xffffff, { mapa: dentro, glow: 0.12 }), R + 0.03, po.soleira + po.alto / 2 - 0.1, po.z); vao.rotation.y = Math.PI / 2;
    por(ab, caixa(0.14, 0.08, po.largura + 0.16, 0.03, 1), P.aeroAluminio, x, po.soleira + po.alto - 0.08, po.z);
    por(ab, caixa(0.12, po.alto + 0.14, 0.08, 0.03, 1), P.aeroAluminio, x - 0.02, po.soleira + po.alto / 2 - 0.1, po.z - po.largura / 2); por(ab, caixa(0.12, po.alto + 0.14, 0.08, 0.03, 1), P.aeroAluminio, x - 0.02, po.soleira + po.alto / 2 - 0.1, po.z + po.largura / 2);
    const f = por(ab, caixa(0.12, po.alto, po.largura, 0.05, 2), P.aeroAco, x + 0.12, po.soleira + po.alto / 2 - 0.1, po.z + po.largura + 0.1); f.rotation.y = 0.08;
  }
  return pronta(g, 'aviao-da-wmb');
}

/** O TRENZINHO DE MALAS: o trator amarelo e `n` vagões cheios (os dois primeiros lugares ficam vagos para as malas da dupla) */
export const TRENZINHO = { vagao: -2.9, passo: 2.5, altoDaPrancha: 0.52 } as const;
export function trenzinhoDeMalas(n = 3): THREE.Group {
  const g = new THREE.Group(); const am = P.aeroAmareloCarrinho;
  por(g, caixa(1.0, 0.5, 1.8, 0.1, 3), am, 0, 0.55, 0); por(g, caixa(1.02, 0.12, 1.82, 0.04), P.aeroGrafite, 0, 0.3, 0); por(g, caixa(0.86, 0.3, 0.55, 0.06, 2), am, 0, 0.86, 0.58);
  por(g, caixa(0.5, 0.1, 0.45, 0.04, 2), P.aeroCourino, 0, 0.86, -0.3); por(g, caixa(0.5, 0.46, 0.1, 0.04, 2), P.aeroCourino, 0, 1.08, -0.54);
  const v = por(g, new THREE.TorusGeometry(0.16, 0.02, 8, 24), P.aeroPreto, 0, 1.16, 0.18); v.rotation.x = -0.9; const co = haste(g, P.aeroPreto, 0.02, 0.32, 0, 0.92, 0.28, 8); co.rotation.x = -0.6;
  for (const s of [-1, 1]) { por(g, new THREE.SphereGeometry(0.07, 10, 8), toon(P.bebitoFarol, { glow: 0.7 }), s * 0.3, 0.78, 0.9); for (const z of [-0.55, 0.55]) { rolo(g, P.aeroBorracha, 0.24, 0.16, 'x', s * 0.46, 0.24, z, 18); rolo(g, P.aeroAluminio, 0.11, 0.18, 'x', s * 0.46, 0.24, z, 10); } }
  haste(g, P.aeroGrafite, 0.02, 0.9, 0.42, 0.8, -0.8, 8); por(g, new THREE.SphereGeometry(0.07, 10, 8), toon(P.bebitoPisca, { glow: 0.9 }), 0.42, 1.74, -0.8);
  const casco = new Lote(juntas([caixa(0.46, 0.6, 0.26, 0.05, 2), ...[-0.12, 0, 0.12].map((x) => caixa(0.03, 0.48, 0.276, 0.012, 1).translate(x, 0, 0))]), toon(0xffffff)), alca = new Lote(juntas([caixa(0.2, 0.03, 0.05, 0.01, 1).translate(0, 0.32, 0), caixa(0.468, 0.608, 0.02, 0.05, 1)]), toon(P.aeroPreto));
  const cores = [0xd9534f, 0x3f7fb5, 0x4b525b, 0x6fb98f, 0xf0a35e, 0x8a6fb0, 0xe7c25a, 0xc2607f]; const rnd = sorteio(88); const q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const z = TRENZINHO.vagao - i * TRENZINHO.passo;
    por(g, caixa(1.1, 0.1, 1.9, 0.03), P.aeroAluminio, 0, TRENZINHO.altoDaPrancha - 0.05, z); haste(g, P.aeroGrafite, 0.03, 0.01, 0, 0.3, z, 6); por(g, new THREE.CylinderGeometry(0.025, 0.025, 0.7, 7).rotateX(Math.PI / 2), P.aeroGrafite, 0, 0.36, z + 1.25);
    for (const s of [-1, 1]) for (const d of [-0.6, 0.6]) { rolo(g, P.aeroBorracha, 0.2, 0.12, 'x', s * 0.42, 0.2, z + d, 16); rolo(g, P.aeroAluminio, 0.09, 0.14, 'x', s * 0.42, 0.2, z + d, 8); }
    for (const s of [-1, 1]) for (const d of [-0.88, 0.88]) haste(g, P.aeroGrafite, 0.02, 1.15, s * 0.5, TRENZINHO.altoDaPrancha, z + d, 6);
    por(g, caixa(1.16, 0.05, 1.94, 0.025), i % 2 ? P.aeroMarca : P.aeroCoral, 0, TRENZINHO.altoDaPrancha + 1.17, z);
    for (let k = 0; k < 6; k++) { if (i === 0 && k < 2) continue; const camada = Math.floor(k / 4), p = new THREE.Vector3(-0.27 + (k % 2) * 0.54, TRENZINHO.altoDaPrancha + 0.14 + camada * 0.28, z - 0.42 + (Math.floor(k / 2) % 2) * 0.84); q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, (rnd() - 0.5) * 0.3)); const cor = cores[Math.floor(rnd() * 8)]; casco.por(null, p, q, 1, cor); alca.por(null, p, q, 1); }
  }
  casco.montar(g); alca.montar(g);
  return pronta(g, 'trenzinho-de-malas');
}

/** A ESTEIRA que sobe até o porão do avião (o carrinho com a rampa) */
export function esteiraDoPorao(): THREE.Group {
  const g = new THREE.Group();
  por(g, caixa(0.95, 0.35, 2.4, 0.06), P.aeroAmareloCarrinho, 0, 0.5, 0); for (const s of [-1, 1]) for (const z of [-0.8, 0.8]) rolo(g, P.aeroBorracha, 0.25, 0.16, 'x', s * 0.44, 0.25, z, 16);
  const r = new THREE.Group(); r.position.set(0, 1.35, 0); r.rotation.x = 0.36; g.add(r);
  por(r, caixa(0.8, 0.16, 5.2, 0.05), P.aeroGrafite, 0, 0, 0); por(r, new THREE.BoxGeometry(0.62, 0.02, 5.1), P.aeroBorracha, 0, 0.085, 0); for (let i = 0; i < 14; i++) por(r, new THREE.BoxGeometry(0.62, 0.03, 0.04), P.aeroAluminio, 0, 0.09, -2.4 + i * 0.37);
  for (const s of [-1, 1]) por(r, caixa(0.06, 0.24, 5.2, 0.02, 1), P.aeroAmareloCarrinho, s * 0.38, 0.06, 0);
  haste(g, P.aeroAluminio, 0.05, 0.9, 0.3, 0.6, -0.7, 8); haste(g, P.aeroAluminio, 0.05, 0.9, -0.3, 0.6, -0.7, 8);
  return pronta(g, 'esteira-do-porao');
}

/** o cone de pista */
export function cones(lugares: ReadonlyArray<readonly [number, number]>): THREE.Group {
  const g = new THREE.Group(); const u = new THREE.Quaternion();
  const c = new Lote(juntas([torneado([[0, 0.58], [0.04, 0.58], [0.15, 0.05]].reverse() as [number, number][], 14), caixa(0.4, 0.05, 0.4, 0.02, 1).translate(0, 0.025, 0)]), toon(P.aeroCoral)), f = new Lote(torneado([[0.112, 0.24], [0.082, 0.38]], 14), toon(0xffffff));
  for (const [x, z] of lugares) { c.por(null, new THREE.Vector3(x, 0, z), u, 1); f.por(null, new THREE.Vector3(x, 0.002, z), u, 1.03); }
  c.montar(g); f.montar(g); return pronta(g, 'cones-de-pista');
}

/** A TORRE DE CONTROLE: o fuste canelado, a taça e a cabine de vidro inclinado, com a antena e a luz vermelha */
export function torreDeControle(): THREE.Group {
  const g = new THREE.Group();
  por(g, caixa(9, 3.4, 7, 0.15, 2), P.aeroParede, 0, 1.7, 0); por(g, caixa(9.2, 0.3, 7.2, 0.1), P.aeroMarca, 0, 3.4, 0); for (let i = 0; i < 7; i++) por(g, caixa(0.9, 1.1, 0.06, 0.04, 1), P.aeroTela, -3.6 + i * 1.2, 1.9, 3.5);
  const fuste: Array<[number, number]> = [[1.75, 3.4], [1.45, 6], [1.35, 12], [1.7, 14], [2.9, 15.2], [3.1, 15.6], [3.1, 15.9]]; por(g, torneado(fuste, 24), P.aeroAco);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; por(g, new THREE.BoxGeometry(0.12, 8.4, 0.12), P.aeroAluminio, Math.cos(a) * 1.44, 8.2, Math.sin(a) * 1.44); }
  for (let i = 0; i < 3; i++) por(g, new THREE.TorusGeometry(1.5 - i * 0.03, 0.07, 8, 30).rotateX(Math.PI / 2), P.aeroCoral, 0, 12.4 + i * 0.35, 0);
  por(g, torneado([[2.6, 15.9], [3.15, 17.9]], 12), toon(P.aeroTela, { doubleSide: true })); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.0; const m = por(g, new THREE.BoxGeometry(0.1, 2.08, 0.1), P.aeroAco, Math.sin(a) * 2.9, 16.9, Math.cos(a) * 2.9); m.rotation.order = 'YXZ'; m.rotation.set(0.27, a, 0); }
  por(g, torneado([[0, 18.5], [2.6, 18.4], [3.4, 18.05], [3.4, 17.85], [3.1, 17.85]].reverse() as [number, number][], 24), P.aeroAco); por(g, new THREE.TorusGeometry(3.25, 0.04, 6, 36).rotateX(Math.PI / 2), P.aeroAluminio, 0, 16.4, 0);
  haste(g, P.aeroAluminio, 0.06, 3, 0.6, 18.4, 0, 8); por(g, new THREE.SphereGeometry(0.16, 10, 8), toon(0xff5a4f, { glow: 1 }), 0.6, 21.5, 0); por(g, new THREE.SphereGeometry(0.55, 18, 12), P.aeroTaxi, -1.1, 18.85, 0.3);
  return pronta(g, 'torre-de-controle');
}
