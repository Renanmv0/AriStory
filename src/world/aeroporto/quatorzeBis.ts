import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { hex, por, texturaDePlaca } from '../moveisDaBoutique';
import { granito, tramaDeTecido, veioDeMadeira } from '../texturasDeCasa';
import { sorteio } from '../texturasDeChao';
import { caixa, comTextura, haste, impressa, juntas, pronta, rolo } from './kit';
import { escrever, letra } from './texturasDoAeroporto';

/**
 * O 14-BIS em exposição: a réplica do avião do Santos Dumont (1906), a 0,4 do tamanho — as asas em caixa de seda branca
 * com armação de bambu, abertas em V; o corpo comprido com o leme em caixa na PONTA DA FRENTE (ele voava "de ré"); a
 * cestinha de vime onde se pilotava em pé, as rodas de arame, o motor e a hélice atrás (grupo `helice`, que gira).
 * A frente é `+Z`. Colisor da cena: 2,3 × 1,9 (meia largura × meia fundura).
 */
export const BASE_DO_14_BIS = { hw: 2.35, hd: 1.95 } as const;
export class QuatorzeBis {
  readonly group = new THREE.Group();
  private readonly helice = new THREE.Group();
  private vel = 0;
  constructor() {
    const g = this.group;
    const seda = texturaDePlaca('aero-seda', 512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); const rnd = sorteio(14);
      for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(150,120,70,${0.02 + rnd() * 0.04})`; ctx.beginPath(); ctx.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 70, 14 + rnd() * 30, rnd() * 3, 0, 7); ctx.fill(); }
      ctx.strokeStyle = 'rgba(120,90,50,0.3)'; ctx.lineWidth = 2; for (let x = 0; x <= w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); } ctx.setLineDash([5, 6]); for (const y of [10, h - 10]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    });
    const pano = toon(P.aeroSeda, { mapa: seda, doubleSide: true });
    const bambus: THREE.BufferGeometry[] = [], arames: THREE.BufferGeometry[] = [], panos: THREE.BufferGeometry[] = [];
    const vara = (lista: THREE.BufferGeometry[], a: THREE.Vector3, b: THREE.Vector3, r: number, gomos = 7): void => {
      const d = new THREE.Vector3().subVectors(b, a); const c = new THREE.CylinderGeometry(r, r, d.length(), gomos);
      c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); lista.push(c);
    };
    const folha = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3): void => {
      // quatro cantos (a-b embaixo, d-c em cima), em 4 × 2 com uma barriguinha de vento
      const geo = new THREE.PlaneGeometry(1, 1, 4, 2), p = geo.attributes.position, uv = geo.attributes.uv; const n = new THREE.Vector3().crossVectors(new THREE.Vector3().subVectors(b, a), new THREE.Vector3().subVectors(d, a)).normalize();
      for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = uv.getY(i); const q = a.clone().multiplyScalar((1 - u) * (1 - v)).addScaledVector(b, u * (1 - v)).addScaledVector(c, u * v).addScaledVector(d, (1 - u) * v).addScaledVector(n, 0.03 * Math.sin(v * Math.PI)); p.setXYZ(i, q.x, q.y, q.z); }
      geo.computeVertexNormals(); panos.push(geo);
    };
    /** uma CAIXA de asa: do ponto `o`, `l` de comprido no rumo `rumo`, com `n` células, corda `c` (no Z) e altura `h` */
    const asa = (o: THREE.Vector3, rumo: THREE.Vector3, l: number, n: number, c: number, h: number): void => {
      const em = (i: number, y: number, z: number): THREE.Vector3 => o.clone().addScaledVector(rumo, l * i / n).add(new THREE.Vector3(0, y * h, z * c));
      for (let i = 0; i < n; i++) for (const y of [0, 1]) folha(em(i, y, 0), em(i + 1, y, 0), em(i + 1, y, 1), em(i, y, 1));
      for (let i = 0; i <= n; i++) { folha(em(i, 0, 0), em(i, 0, 1), em(i, 1, 1), em(i, 1, 0)); for (const z of [0, 1]) vara(bambus, em(i, 0, z), em(i, 1, z), 0.016); for (const y of [0, 1]) vara(bambus, em(i, y, 0), em(i, y, 1), 0.012); }
      for (const y of [0, 1]) for (const z of [0, 1]) vara(bambus, em(0, y, z), em(n, y, z), 0.018);
      for (let i = 0; i < n; i++) for (const z of [0, 1]) { vara(arames, em(i, 0, z), em(i + 1, 1, z), 0.004, 4); vara(arames, em(i, 1, z), em(i + 1, 0, z), 0.004, 4); }
    };
    const Y = 1.05, za = -1.2;
    for (const s of [-1, 1]) asa(new THREE.Vector3(s * 0.16, Y, za), new THREE.Vector3(s * Math.cos(0.17), Math.sin(0.17), 0), 2.05, 3, 0.95, 0.6);
    // o corpo: a treliça comprida forrada de seda, até o leme da frente
    const f = [new THREE.Vector3(-0.14, Y + 0.1, za + 0.7), new THREE.Vector3(0.14, Y + 0.1, za + 0.7), new THREE.Vector3(0.14, Y + 0.42, za + 0.7), new THREE.Vector3(-0.14, Y + 0.42, za + 0.7)];
    const p = [new THREE.Vector3(-0.07, Y + 0.2, 1.05), new THREE.Vector3(0.07, Y + 0.2, 1.05), new THREE.Vector3(0.07, Y + 0.36, 1.05), new THREE.Vector3(-0.07, Y + 0.36, 1.05)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; folha(f[i], p[i], p[j], f[j]); vara(bambus, f[i], p[i], 0.015); for (let k = 0; k <= 4; k++) vara(bambus, f[i].clone().lerp(p[i], k / 4), f[j].clone().lerp(p[j], k / 4), 0.009, 5); }
    // o leme em caixa, na frente
    asa(new THREE.Vector3(-0.44, Y + 0.02, 1.02), new THREE.Vector3(1, 0, 0), 0.88, 2, 0.52, 0.46);
    // a cestinha de vime, as rodas e o trem
    const vime = comTextura(new THREE.CylinderGeometry(0.17, 0.14, 0.34, 18, 1, true), tramaDeTecido(0.18), P.aeroBambu); vime.material = toon(P.aeroBambu, { mapa: tramaDeTecido(0.18), doubleSide: true }); vime.position.set(0, Y - 0.02, za + 1.12); g.add(vime);
    for (const y of [-0.17, 0, 0.15]) por(g, new THREE.TorusGeometry(y < -0.1 ? 0.143 : y > 0.1 ? 0.172 : 0.158, 0.012, 6, 26), P.aeroRipadoEscuro, 0, Y - 0.02 + y, za + 1.12).rotation.x = Math.PI / 2;
    por(g, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 18), P.aeroRipadoEscuro, 0, Y - 0.19, za + 1.12);
    for (const s of [-1, 1]) {
      const c = new THREE.Vector3(s * 0.34, 0.5, za + 0.62);
      por(g, new THREE.TorusGeometry(0.24, 0.02, 8, 34), P.aeroBorracha, c.x, c.y, c.z).rotation.y = Math.PI / 2; por(g, new THREE.TorusGeometry(0.215, 0.009, 6, 34), P.aeroAluminio, c.x, c.y, c.z).rotation.y = Math.PI / 2; rolo(g, P.boutiqueOuro, 0.022, 0.07, 'x', c.x, c.y, c.z, 10);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; vara(arames, c, c.clone().add(new THREE.Vector3(0, Math.cos(a) * 0.21, Math.sin(a) * 0.21)), 0.0035, 4); }
      for (const z of [za + 0.25, za + 0.95]) vara(bambus, c, new THREE.Vector3(s * 0.16, Y + 0.02, z), 0.014);
    }
    vara(bambus, new THREE.Vector3(-0.36, 0.5, za + 0.62), new THREE.Vector3(0.36, 0.5, za + 0.62), 0.013);
    // o motor de oito cilindros e a hélice, atrás
    por(g, caixa(0.2, 0.17, 0.24, 0.03), P.aeroGrafite, 0, Y + 0.27, za - 0.02); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const m = haste(g, P.boutiqueOuro, 0.028, 0.1, s * 0.09, Y + 0.33, za - 0.11 + i * 0.06, 8); m.rotation.z = -s * 0.7; }
    rolo(g, P.aeroAluminio, 0.018, 0.2, 'z', 0, Y + 0.3, za - 0.22, 8);
    por(g, juntas(panos), pano); por(g, juntas(arames), P.aeroAluminio);
    const b = por(g, juntas(bambus), P.aeroBambu); void b;
    // a base: a pedra, os dois cavaletes e a plaquinha
    const base = comTextura(caixa(4.5, 0.22, 3.7, 0.05, 2), granito(), P.aeroGranito); base.position.y = 0.11; g.add(base);
    por(g, new THREE.BoxGeometry(4.52, 0.05, 3.72), P.aeroGrafite, 0, 0.03, 0);
    for (const [x, z, a] of [[-0.9, za + 0.45, 0.9], [0.9, za + 0.45, 0.9], [0, 1.0, 0.94]] as const) { haste(g, P.aeroGrafite, 0.018, a, x, 0.22, z, 8); por(g, new THREE.CylinderGeometry(0.09, 0.1, 0.02, 16), P.aeroGrafite, x, 0.23, z); }
    const pl = new THREE.Group(); pl.position.set(1.35, 0.22, 1.45); g.add(pl); haste(pl, P.aeroGrafite, 0.03, 0.72, 0, 0, 0, 8);
    const mesa = new THREE.Group(); mesa.position.y = 0.78; mesa.rotation.x = -0.72; pl.add(mesa); const md = comTextura(caixa(0.82, 0.5, 0.04, 0.015), veioDeMadeira(), P.aeroRipadoEscuro); mesa.add(md);
    impressa(mesa, texturaDePlaca('aero-placa-14bis', 512, 300, (ctx, w, h) => {
      ctx.fillStyle = hex(P.aeroSeda); ctx.fillRect(0, 0, w, h); ctx.fillStyle = hex(P.aeroRipadoEscuro); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = letra(70, 900); ctx.fillText('14-BIS', w / 2, 58); ctx.font = letra(27, 700); ctx.fillText('Santos Dumont · Paris, 1906', w / 2, 112);
      ctx.fillRect(w * 0.3, 140, w * 0.4, 3); escrever(ctx, 'voou 60 metros, a 3 do chão,', w / 2, 178, 27, w - 40, 600); escrever(ctx, 'e o mundo inteiro bateu palma', w / 2, 214, 27, w - 40, 600); escrever(ctx, 'favor não pilotar', w / 2, 262, 23, w - 40, 800);
    }), 0.74, 0.43, 0, 0, 0.022);
    pronta(g, 'quatorze-bis');
    const h = this.helice; h.name = 'helice'; h.position.set(0, Y + 0.3, za - 0.33); g.add(h);
    for (const s of [-1, 1]) { const pa = por(h, caixa(0.11, 0.42, 0.018, 0.008, 1), P.aeroRipadoEscuro, 0, s * 0.24, 0); pa.rotation.y = s * 0.45; }
    por(h, new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12).rotateX(Math.PI / 2), P.boutiqueOuro);
  }
  ligar(): void { this.vel = 26; }
  update(dt: number): void { if (this.vel <= 0) return; this.helice.rotation.z += this.vel * dt; this.vel = Math.max(0, this.vel - dt * 4.2); }
}
