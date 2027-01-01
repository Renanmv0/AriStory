import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, flat, toon } from '../../../core/materials';
import { PALETTE as P } from '../../../palette';

/**
 * OS COGUMELINHOS DA VILLA KOISA (`docs/O-AVESSO.md`, §7): quinze cogumelos de dois palmos, com pé, meia e joelho, e muito tímidos.
 *
 * Olhou para eles, são cogumelos. Virou as costas, eles vêm atrás na ponta do pé, em fila, e a fila cresce. Nenhum deles alcança
 * ninguém nem quer nada: só querem ver. Os gestos: congelar no meio do passo (e balançar até afundar na terra), espiar por baixo do
 * chapéu, cochichar com o do lado, tropeçar na fila e espirrar pó de luz.
 *
 * Não são `Bicho`: andam pelo RASTRO de quem joga (que é chão de andar), e são lotes — quinze bonecos em sete desenhos por quadro.
 */
const N = 15, ALTO = 0.5;
const CHAPEU = [P.avessoChapeu, P.avessoChapeuRosa, P.avessoChapeuAzul], LUZ = [P.avessoAceso, P.avessoAcesoRosa, P.avessoAcesoAzul];
const pinta = (g: THREE.BufferGeometry, cor: number, f = 1): THREE.BufferGeometry => { const q = g.index ? g.toNonIndexed() : g, n = q.getAttribute('position').count, a = new Float32Array(n * 3), c = new THREE.Color(cor).multiplyScalar(f); for (let i = 0; i < n; i++) c.toArray(a, i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; };
const girado = (p: ReadonlyArray<readonly [number, number]>, n: number): THREE.LatheGeometry => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);

// as peças (a origem do corpo é o quadril; a do chapéu, o pescoço; a da perna, o alto dela)
function corpo(): THREE.BufferGeometry {
  const q = [pinta(girado([[0.0001, -0.02], [0.07, -0.015], [0.098, 0.03], [0.1, 0.075], [0.085, 0.13], [0.072, 0.17], [0.0001, 0.18]], 18), P.avessoCara), pinta(new THREE.TorusGeometry(0.081, 0.014, 6, 20).rotateX(Math.PI / 2).translate(0, 0.15, 0), P.avessoPe)];
  for (const s of [-1, 1]) q.push(pinta(new THREE.SphereGeometry(1, 10, 7).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(s * 0.062, 0.066, 0.077), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * 0.66, 0)), new THREE.Vector3(0.017, 0.011, 0.005))), P.koiBochecha));
  q.push(pinta(new THREE.TorusGeometry(0.012, 0.0032, 5, 9, Math.PI).rotateZ(Math.PI).translate(0, 0.07, 0.1), P.avessoSapato)); return mergeGeometries(q);
}
function chapeu(cor: number): THREE.BufferGeometry {
  const q = [pinta(girado([[0.168, 0.004], [0.18, 0.016], [0.174, 0.05], [0.15, 0.1], [0.108, 0.146], [0.052, 0.172], [0.0001, 0.178]], 24), cor), pinta(girado([[0.07, 0.02], [0.168, 0.004]], 24), P.avessoLamela)], eixo = new THREE.Vector3(0, 0, 1), Q = new THREE.Quaternion();
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.06 + (i % 3) * 0.035 : 0, y = 0.178 - Math.pow(r / 0.18, 2.1) * 0.13, n = new THREE.Vector3(Math.cos(a) * r * 1.5, 0.16, Math.sin(a) * r * 1.5).normalize(), e = 0.016 + ((i * 5) % 3) * 0.005; q.push(pinta(new THREE.SphereGeometry(1, 9, 6).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), Q.setFromUnitVectors(eixo, n), new THREE.Vector3(e, e, e * 0.4))), P.avessoLamela)); }
  return mergeGeometries(q);
}
function perna(): THREE.BufferGeometry {
  const q = [pinta(new THREE.CylinderGeometry(0.019, 0.017, 0.05, 9).translate(0, -0.02, 0), P.avessoCara), pinta(new THREE.SphereGeometry(0.0215, 9, 7).translate(0, -0.043, 0.002), P.avessoCara)]; // (a coxa e o joelho)
  for (let i = 0; i < 4; i++) q.push(pinta(new THREE.CylinderGeometry(0.0225, 0.0225, 0.014, 10).translate(0, -0.06 - i * 0.0138, 0), i % 2 ? 0xffffff : P.avessoMeia)); q.push(pinta(new THREE.TorusGeometry(0.021, 0.0055, 5, 12).rotateX(Math.PI / 2).translate(0, -0.053, 0), 0xffffff));
  q.push(pinta(new THREE.SphereGeometry(1, 12, 8).scale(0.029, 0.021, 0.044).translate(0, -0.117, 0.014), P.avessoSapato)); return mergeGeometries(q);
}
function olho(): THREE.BufferGeometry { return mergeGeometries([pinta(new THREE.SphereGeometry(1, 12, 9).scale(0.0135, 0.02, 0.006), P.koiOlho), pinta(new THREE.SphereGeometry(1, 8, 6).scale(0.0048, 0.0058, 0.003).translate(0.004, 0.0075, 0.005), 0xffffff)]); }
const PERNA = 0.136;

export type GestoDoCogumelinho = 'nada' | 'tropeca' | 'espirra' | 'espia' | 'cochicha';
interface Um { x: number; z: number; y: number; giro: number; /** 0 enterrado feito cogumelo, 1 em pé nas pernas */ pe: number; /** olhos abertos */ olho: number; passo: number; anda: number; /** o lugar na fila (−1: ainda plantado) */ fila: number; gesto: GestoDoCogumelinho; g: number; fase: number; /** o susto: o tanto que ainda balança congelado */ gela: number; espera: number; tam: number;
  /** quem manda nele: a vida (segue quem vira as costas), a `cena` (vai aonde mandam, mesmo olhado), ou ninguém (`some`) */ modo: 'vida' | 'cena' | 'some'; /** (na cena) para onde corre, a quantos por segundo */ alvo: { x: number; z: number; v: number; chegou?: () => void } | null; /** (na cena) em pé, de olho aberto, e para onde olha parado */ quer: { pe: number; olho: number; encara: number | null }; /** (na cena) a altura é da cena, e não do piso */ noAlto: boolean }
export type Cogumelinho = Um;
export interface QuemOlha { x: number; z: number; giro: number }

export class Cogumelinhos {
  readonly group = new THREE.Group(); readonly todos: Um[] = [];
  private readonly corpos: THREE.InstancedMesh; private readonly chapeus: THREE.InstancedMesh[]; private readonly pernas: THREE.InstancedMesh; private readonly olhos: THREE.InstancedMesh; private readonly halos: THREE.InstancedMesh; private readonly po: THREE.InstancedMesh; private readonly sombra: THREE.InstancedMesh;
  private readonly grao: Array<{ x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; v: number }> = []; private qualGrao = 0;
  private readonly rastro: Array<{ x: number; z: number }> = []; private t = 0; private chama = 0; private semOlhar = 0; private proximoGesto = 3;
  /** a cena manda: todos plantados e de olho fechado (`quietos`), ou a vida deles */ quietos = false;
  /** quem ouve: a cena liga no som */ aoSoar: ((som: 'passinho' | 'plantou' | 'espirro' | 'cochicho' | 'tropeco', longe: number) => void) | null = null;
  private readonly M = new THREE.Matrix4(); private readonly B = new THREE.Matrix4(); private readonly L = new THREE.Matrix4(); private readonly Q = new THREE.Quaternion(); private readonly E = new THREE.Euler(0, 0, 0, 'YXZ'); private readonly p = new THREE.Vector3(); private readonly s = new THREE.Vector3(1, 1, 1); private readonly c = new THREE.Color();
  constructor(private readonly canteiros: ReadonlyArray<readonly [number, number]>, private readonly piso: (x: number, z: number) => number, /** os que são da roda: plantados no lugar, sem vida própria */ daRoda: ReadonlyArray<{ x: number; z: number }> = []) {
    const n = N + daRoda.length;
    const g = this.group; g.name = 'cogumelinhos'; const cv = toon(0xffffff, { corPorVertice: true });
    const lote = (geo: THREE.BufferGeometry, m: THREE.Material, n: number, sombra = true): THREE.InstancedMesh => { const l = new THREE.InstancedMesh(geo, m, n); l.frustumCulled = false; l.castShadow = sombra; if (!sombra) l.userData.semSombra = true; g.add(l); return l; };
    this.corpos = lote(corpo(), cv, n); this.chapeus = CHAPEU.map((c) => lote(chapeu(c), toon(0xffffff, { corPorVertice: true, glow: 0.08 }), Math.ceil(n / 3))); this.pernas = lote(perna(), cv, n * 2, false); this.olhos = lote(olho(), cv, n * 2, false);
    this.halos = lote(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.8), n, false); this.halos.renderOrder = 6; this.sombra = lote(new THREE.CircleGeometry(0.15, 16).rotateX(-Math.PI / 2), flat(P.avessoEscuro, 0.3), n, false); this.sombra.renderOrder = 4;
    this.po = lote(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.95), 60, false); this.po.renderOrder = 7; for (let i = 0; i < 60; i++) { this.grao.push({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, t: 1, v: 1 }); this.po.setColorAt(i, this.c.setScalar(0)); }
    for (let i = 0; i < n; i++) { const fixo = daRoda[i - N], [cx, cz] = canteiros[i % canteiros.length], k = Math.floor(i / canteiros.length), a = i * 2.4 + k, r = 0.4 + k * 0.3; this.todos.push({ x: fixo ? fixo.x : cx + Math.cos(a) * r, z: fixo ? fixo.z : cz + Math.sin(a) * r, y: 0, giro: fixo ? Math.PI / 4 : a, pe: 0, olho: 0, passo: i, anda: 0, fila: -1, gesto: 'nada', g: 0, fase: (i % N) * 1.37, gela: 0, espera: 0, tam: 0.88 + ((i * 7) % 5) * 0.06, modo: fixo ? 'cena' : 'vida', alvo: null, quer: { pe: 0, olho: 0, encara: null }, noAlto: false }); this.halos.setColorAt(i, this.c.setHex(LUZ[i % 3]).multiplyScalar(0.3)); }
    for (const u of this.todos) u.y = piso(u.x, u.z); this.escrever();
  }
  /** quantos vêm na fila */
  get naFila(): number { let n = 0; for (const u of this.todos) if (u.fila >= 0) n++; return n; }
  /** o mais perto de (x, z), ou `null` além de `raio` */
  maisPerto(x: number, z: number, raio: number): Um | null { let m: Um | null = null, d = raio; for (const u of this.todos) { const q = u.modo === 'vida' ? Math.hypot(u.x - x, u.z - z) : 99; if (q < d) { d = q; m = u; } } return m; }
  gesto(u: Um, q: GestoDoCogumelinho): void { u.gesto = q; u.g = 0; if (q === 'tropeca') this.aoSoar?.('tropeco', this.longe(u)); if (q === 'cochicha') this.aoSoar?.('cochicho', this.longe(u)); }
  /** o pó de luz do espirro */
  espirrar(u: Um): void { this.aoSoar?.('espirro', this.longe(u)); const c = this.c.setHex(LUZ[this.todos.indexOf(u) % 3]), y = u.y + 0.24 * u.tam; for (let i = 0; i < 22; i++) { const k = (this.qualGrao = (this.qualGrao + 1) % 60), g = this.grao[k], a = u.giro + (Math.random() - 0.5) * 1.3, f = 0.5 + Math.random() * 1.1; g.x = u.x + Math.sin(u.giro) * 0.1; g.z = u.z + Math.cos(u.giro) * 0.1; g.y = y; g.vx = Math.sin(a) * f; g.vz = Math.cos(a) * f; g.vy = 0.3 + Math.random() * 0.9; g.t = 0; g.v = 0.9 + Math.random() * 0.9; this.po.setColorAt(k, c); } this.po.instanceColor!.needsUpdate = true; }
  /** os que têm vida própria voltam para os canteiros (a dupla não está olhando) */
  semear(): void { this.todos.forEach((u, i) => { if (u.modo !== 'vida' || u.fila >= 0) return; const [cx, cz] = this.canteiros[i % this.canteiros.length], k = Math.floor(i / this.canteiros.length), a = i * 2.4 + k, r = 0.4 + k * 0.3; u.x = cx + Math.cos(a) * r; u.z = cz + Math.sin(a) * r; u.y = this.piso(u.x, u.z); u.giro = a; u.pe = u.olho = u.anda = 0; }); this.rastro.length = 0; }
  /** a cena assume um deles: parado onde está (ou em `x`, `z`), plantado e de olho fechado, até mandarem */
  assumir(u: Um, x = u.x, z = u.z): void { u.modo = 'cena'; u.fila = -1; u.x = x; u.z = z; u.y = this.piso(x, z); u.alvo = null; u.quer = { pe: 0, olho: 0, encara: null }; u.gesto = 'nada'; u.g = 0; u.gela = 0; u.noAlto = false; this.renumerar(); }
  correr(u: Um, x: number, z: number, v = 2.6, chegou?: () => void): void { u.alvo = { x, z, v, chegou }; u.quer.pe = 1; u.quer.olho = 1; }
  /** volta à vida dele, e já na fila de quem passa */
  seguirADupla(u: Um): void { u.modo = 'vida'; u.alvo = null; u.noAlto = false; u.fila = this.naFila; u.espera = 0.3; }
  /** quem está na fila, do primeiro ao último */
  get aFila(): Um[] { return this.todos.filter((u) => u.fila >= 0).sort((a, b) => a.fila - b.fila); }
  /** esquece a fila e o rastro (a dupla mudou de lugar de uma vez) */
  dispersar(): void { this.rastro.length = 0; }
  private ouvinte = { x: 0, z: 0 }; private longe(u: Um): number { return Math.hypot(u.x - this.ouvinte.x, u.z - this.ouvinte.z); }

  update(dt: number, quem: QuemOlha): void {
    this.t += dt; this.ouvinte = quem; const R = this.rastro, ult = R[0];
    if (!ult || Math.hypot(quem.x - ult.x, quem.z - ult.z) > 0.16) { if (ult && Math.hypot(quem.x - ult.x, quem.z - ult.z) > 3) R.length = 0; R.unshift({ x: quem.x, z: quem.z }); if (R.length > 130) R.pop(); }
    const sx = Math.sin(quem.giro), sz = Math.cos(quem.giro); let alguemVisto = false;
    const ve = (u: Um): boolean => { const dx = u.x - quem.x, dz = u.z - quem.z, d = Math.hypot(dx, dz); return d < 11 && (d < 0.7 || (dx * sx + dz * sz) / d > 0.12); };
    // quem está de costas chama: um de cada vez, o mais perto, entra na fila (e só espera o próximo depois que um veio)
    for (const u of this.todos) if (ve(u) && u.fila >= 0) alguemVisto = true; this.semOlhar = alguemVisto ? 0 : this.semOlhar + dt;
    if (!this.quietos && (this.chama -= dt) <= 0) { this.chama = 0.1; let m: Um | null = null, d = 6.5; for (const u of this.todos) if (u.modo === 'vida' && u.fila < 0 && !ve(u)) { const q = this.longe(u); if (q < d && q > 1.2) { d = q; m = u; } } if (m && R.length > 12) { this.chama = 1.1; m.fila = this.naFila; m.espera = 0.5; } }
    // um gesto de vez em quando
    if (!this.quietos && (this.proximoGesto -= dt) <= 0) { this.proximoGesto = 2.4 + Math.random() * 3; const quais = this.todos.filter((u) => u.modo === 'vida' && u.gesto === 'nada' && this.longe(u) < 9); if (quais.length) { const u = quais[Math.floor(Math.random() * quais.length)]; if (u.anda > 0.6) this.gesto(u, 'tropeca'); else if (u.pe < 0.1) this.gesto(u, Math.random() < 0.4 ? 'espirra' : Math.random() < 0.6 ? 'espia' : 'cochicha'); } }
    let andou = 0, acc = 0; const naVez = 3.1;
    for (const u of this.todos) {
      if (u.modo !== 'vida') { if (u.modo === 'cena') this.naCena(u, dt, () => andou++ < 2); continue; }
      const visto = this.quietos || ve(u), antes = u.pe; let quer = 0; u.gela = Math.max(0, u.gela - dt); u.espera = Math.max(0, u.espera - dt);
      if (u.gesto !== 'nada') { const dura = { tropeca: 1.5, espirra: 1.7, espia: 2.2, cochicha: 2.4 }[u.gesto], g0 = u.g; u.g += dt / dura; if (u.gesto === 'espirra' && g0 < 0.62 && u.g >= 0.62) this.espirrar(u); if (u.g >= 1) { u.gesto = 'nada'; u.g = 0; } }
      if (u.fila >= 0 && !this.quietos) {
        if (visto) { if (u.pe > 0.5 && u.gela <= 0 && u.espera <= 0) { u.gela = 0.42 + (u.fila % 3) * 0.12; u.espera = 1.0 + (u.fila % 4) * 0.22; } u.anda *= Math.exp(-dt * 26); if (u.gela > 0) quer = 1; }
        else if (this.semOlhar > 0.35 + (u.fila % 5) * 0.16 || u.pe > 0.5) quer = 1;
        // o ponto do rastro que é o dele
        if (!visto && u.pe > 0.85 && u.gesto !== 'tropeca') {
          const alvo = naVez + u.fila * 0.56; acc = 0; let i = 1; for (; i < R.length; i++) { const k = Math.hypot(R[i].x - R[i - 1].x, R[i].z - R[i - 1].z); if (acc + k >= alvo) break; acc += k; }
          const q = R[Math.min(i, R.length - 1)], dx = q.x - u.x, dz = q.z - u.z, d = Math.hypot(dx, dz), h = this.todos.find((c) => c.fila === u.fila - 1), hx = h ? h.x - u.x : 9, hz = h ? h.z - u.z : 9, dh = Math.hypot(hx, hz), atras = dh < 0.46 && (hx * dx + hz * dz) > 0, v = d > 0.25 && !atras ? Math.min(3.1, 0.55 + d * 1.15) : 0;
          // (o da frente caiu: quem vem correndo atrás cai também, em dominó)
          if (h && h.gesto === 'tropeca' && h.g < 0.45 && h.g > 0.1 && dh < 0.8 && u.anda > 0.5 && u.gesto === 'nada') this.gesto(u, 'tropeca');
          let deu = 0; const x0 = u.x, z0 = u.z; u.anda += ((v > 0 ? 1 : 0) - u.anda) * (1 - Math.exp(-dt * 9));
          if (v > 0) { const a = Math.atan2(dx, dz); let g = a - u.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); u.giro += g * (1 - Math.exp(-dt * 9)); const passo = deu = Math.min(d, v * dt); u.x += (dx / d) * passo; u.z += (dz / d) * passo; const p0 = Math.floor(u.passo / Math.PI); u.passo += passo * 15 + dt * 3; if (Math.floor(u.passo / Math.PI) !== p0 && andou++ < 2) this.aoSoar?.('passinho', this.longe(u)); }
          else { let g = Math.atan2(quem.x - u.x, quem.z - u.z) - u.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); u.giro += g * (1 - Math.exp(-dt * 4)); }
          // ninguém passa por dentro de ninguém
          for (const c of this.todos) if (c !== u && c.modo !== 'some' && c.fila !== u.fila) { const ex = u.x - c.x, ez = u.z - c.z, e = Math.hypot(ex, ez); if (e < 0.4 && e > 0.001) { const k = Math.min(0.4 - e, Math.max(deu, dt * 0.5)); u.x += (ex / e) * k; u.z += (ez / e) * k; } }
          const foi = Math.hypot(u.x - x0, u.z - z0), teto = 3.8 * dt; if (foi > teto) { u.x = x0 + ((u.x - x0) * teto) / foi; u.z = z0 + ((u.z - z0) * teto) / foi; }
          u.y += (this.piso(u.x, u.z) - u.y) * (1 - Math.exp(-dt * 14));
          // (quem passa do fim do rastro desiste e planta onde está)
          if (d > 15) { u.fila = -1; quer = 0; this.renumerar(); }
        } else if (!visto) u.anda *= Math.exp(-dt * 8);
      }
      u.pe += (quer - u.pe) * (1 - Math.exp(-dt * (quer ? 9 : 13))); if (antes > 0.5 && u.pe <= 0.5) this.aoSoar?.('plantou', this.longe(u));
      const abre = u.fila >= 0 && !visto && u.pe > 0.4 ? 1 : u.gela > 0 ? 1 : u.gesto === 'espia' ? Math.sin(u.g * Math.PI) * 1.2 : u.gesto === 'cochicha' ? 0.7 : u.gesto === 'espirra' && u.g < 0.62 ? 1 : 0; u.olho += (Math.min(1, abre) - u.olho) * (1 - Math.exp(-dt * 16));
    }
    for (let i = 0; i < 60; i++) { const g = this.grao[i]; if (g.t >= 1) { this.po.setMatrixAt(i, this.M.makeScale(0.0001, 0.0001, 0.0001)); continue; } g.t += dt / g.v; g.vy -= dt * 0.9; const f = Math.exp(-dt * 1.6); g.vx *= f; g.vz *= f; g.vy *= f; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; const e = 0.16 * Math.sin(Math.min(1, g.t * 1.2 + 0.1) * Math.PI) + 0.0001; this.po.setMatrixAt(i, this.M.makeScale(e, e, e).setPosition(g.x, g.y, g.z)); } this.po.instanceMatrix.needsUpdate = true;
    this.escrever();
  }
  /** quem a cena comanda: corre, chega, planta ou fica olhando */
  private naCena(u: Um, dt: number, soa: () => boolean): void {
    if (u.gesto !== 'nada') { const dura = { tropeca: 1.5, espirra: 1.7, espia: 2.2, cochicha: 2.4 }[u.gesto], g0 = u.g; u.g += dt / dura; if (u.gesto === 'espirra' && g0 < 0.62 && u.g >= 0.62) this.espirrar(u); if (u.g >= 1) { u.gesto = 'nada'; u.g = 0; } }
    const a = u.alvo, antes = u.pe; let rumo = u.quer.encara;
    if (a) { const dx = a.x - u.x, dz = a.z - u.z, d = Math.hypot(dx, dz); if (u.pe > 0.7) { const passo = Math.min(d, a.v * dt); if (d > 0.001) { u.x += (dx / d) * passo; u.z += (dz / d) * passo; rumo = Math.atan2(dx, dz); } const p0 = Math.floor(u.passo / Math.PI); u.passo += passo * 15 + dt * 3; if (Math.floor(u.passo / Math.PI) !== p0 && soa()) this.aoSoar?.('passinho', this.longe(u)); u.anda += (1 - u.anda) * (1 - Math.exp(-dt * 12)); } if (d < 0.03) { u.alvo = null; a.chegou?.(); } } else u.anda *= Math.exp(-dt * 11);
    if (rumo !== null) { const g = Math.atan2(Math.sin(rumo - u.giro), Math.cos(rumo - u.giro)); u.giro += g * (1 - Math.exp(-dt * 10)); } if (!u.noAlto) u.y += (this.piso(u.x, u.z) - u.y) * (1 - Math.exp(-dt * 14));
    u.pe += (u.quer.pe - u.pe) * (1 - Math.exp(-dt * (u.quer.pe > u.pe ? 9 : 13))); if (antes > 0.5 && u.pe <= 0.5) this.aoSoar?.('plantou', this.longe(u)); const olho = Math.max(u.quer.olho, u.gesto === 'espia' ? Math.sin(u.g * Math.PI) * 1.2 : 0); u.olho += (Math.min(1, olho) - u.olho) * (1 - Math.exp(-dt * 16));
  }
  private renumerar(): void { let n = 0; for (const u of [...this.todos].sort((a, b) => a.fila - b.fila)) if (u.fila >= 0) u.fila = n++; }

  private escrever(): void {
    const { M, B, L, Q, E, p, s, t } = this; let io = 0;
    this.todos.forEach((u, i) => {
      const e = u.modo === 'some' ? 0.0001 : u.tam * (ALTO / 0.48), pe = u.pe, anda = u.anda * pe, fase = u.passo, treme = u.gela > 0 ? Math.sin(t * 46) * 0.05 * u.gela : 0; let frente = 0.16 * anda, lado = Math.sin(fase) * 0.11 * anda + treme, sobe = Math.abs(Math.sin(fase)) * 0.026 * anda, torce = 0, achata = 1, tampa = 0, chLado = 0;
      const g = u.g; if (u.gesto === 'tropeca') { const q = g < 0.22 ? g / 0.22 : g < 0.66 ? 1 : 1 - (g - 0.66) / 0.34; frente += 1.42 * q * q * (3 - 2 * q); sobe += Math.sin(Math.min(1, g / 0.22) * Math.PI) * 0.06; } else if (u.gesto === 'espirra') { const puxa = Math.sin(Math.min(1, g / 0.58) * Math.PI / 2) * (g < 0.58 ? 1 : 0), solta = g >= 0.58 ? Math.exp(-(g - 0.58) * 9) : 0; frente += -0.3 * puxa + 0.5 * solta; achata = 1 + 0.12 * puxa - 0.16 * solta; tampa = 0.05 * puxa; } else if (u.gesto === 'espia') { const q = Math.sin(g * Math.PI); tampa = 0.045 * q; chLado = -0.42 * q; torce = Math.sin(g * Math.PI * 4) * 0.45 * q; } else if (u.gesto === 'cochicha') { const q = Math.sin(g * Math.PI); lado += 0.34 * q; torce = 0.8 * q + Math.sin(t * 19) * 0.05 * q; tampa = 0.02 * q; }
      if (pe < 0.5) lado += Math.sin(t * 1.1 + u.fase) * 0.025 * (1 - pe); // (plantado, ele balança que nem planta)
      const quadril = (PERNA * pe - 0.012 * (1 - pe)) * e + sobe; p.set(u.x, u.y + quadril, u.z); B.compose(p, Q.setFromEuler(E.set(frente, u.giro, lado)), s.set(e, e * achata, e));
      this.corpos.setMatrixAt(i, M.copy(B).multiply(L.makeRotationY(torce)));
      // o chapéu: enterrado, ele cobre os olhos; o passo o sacode um tico depois do corpo
      const ch = 0.142 - 0.03 * (1 - pe) * (1 - u.olho) + tampa; L.compose(p.set(0, ch, -0.004), Q.setFromEuler(E.set(-0.1 * anda + 0.05 * Math.sin(fase * 2 - 0.9) * anda, torce, chLado + Math.sin(fase - 0.7) * 0.1 * anda)), s.set(1, 1, 1)); this.chapeus[i % 3].setMatrixAt(Math.floor(i / 3), M.copy(B).multiply(L));
      for (const l of [-1, 1]) {
        const q = Math.sin(fase + (l > 0 ? 0 : Math.PI)), ergue = Math.max(0, q) * anda, dobra = -0.95 * ergue + 0.35 * Math.max(0, -q) * anda; L.compose(p.set(l * 0.044, 0.004 + ergue * 0.035, 0), Q.setFromEuler(E.set(dobra, 0, 0)), s.setScalar(Math.max(0.0001, pe))); this.pernas.setMatrixAt(i * 2 + (l > 0 ? 1 : 0), M.copy(B).multiply(L));
        const pisca = Math.sin(t * 0.9 + u.fase * 3) > 0.985 ? 0.12 : 1, ab = Math.max(0.06, u.olho * pisca); L.makeRotationY(torce); M.copy(B).multiply(L); L.compose(p.set(l * 0.034, 0.096, 0.0885), Q.setFromEuler(E.set(-0.14, l * 0.36, 0)), s.set(1, ab, u.olho < 0.03 ? 0.5 : 1)); this.olhos.setMatrixAt(io++, M.multiply(L));
      }
      const h = 0.62 * e; this.halos.setMatrixAt(i, M.makeScale(h, h, h).setPosition(u.x, u.y + quadril + (0.13 + 0.13 * (1 - pe)) * e, u.z)); this.sombra.setMatrixAt(i, M.makeScale(e, 1, e).setPosition(u.x, u.y + 0.022, u.z));
    });
    for (const l of [this.corpos, ...this.chapeus, this.pernas, this.olhos, this.halos, this.sombra]) l.instanceMatrix.needsUpdate = true;
  }
}
