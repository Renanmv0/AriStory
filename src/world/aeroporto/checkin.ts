import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { hex, por, texturaDePlaca, tubo } from '../moveisDaBoutique';
import { Lote } from '../lojaDeRoupas';
import { granito, inoxEscovado } from '../texturasDeCasa';
import { sorteio } from '../texturasDeChao';
import { caixa, comTextura, haste, juntas, pronta, rolo, tela } from './kit';
import { borrachaDaEsteira, escrever, letra, pictograma, ripado, silhuetaDeAviao, type Pictograma } from './texturasDoAeroporto';

/**
 * ================================================== O CHECK-IN
 *
 * A ilha de balcões da WMB Airlines com a esteira que leva as malas para trás da parede, os
 * totens de fazer check-in sozinho, o despacho automático, a fila de fita, a máquina de
 * embrulhar mala e os carrinhos. Tudo olha para `+Z`.
 */

const tom = (n: number): string => hex(n);

// ---------------------------------------------------------------- as telas

/** a PATINHA da companhia (a almofada e os quatro dedos), de raio `r` */
export function patinha(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string): void {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = cor;
  ctx.beginPath(); ctx.moveTo(0, -r * 0.12); ctx.bezierCurveTo(r * 0.5, -r * 0.12, r * 0.78, r * 0.42, r * 0.5, r * 0.66); ctx.bezierCurveTo(r * 0.3, r * 0.82, r * 0.14, r * 0.62, 0, r * 0.62); ctx.bezierCurveTo(-r * 0.14, r * 0.62, -r * 0.3, r * 0.82, -r * 0.5, r * 0.66); ctx.bezierCurveTo(-r * 0.78, r * 0.42, -r * 0.5, -r * 0.12, 0, -r * 0.12); ctx.fill();
  for (const [dx, dy, g] of [[-0.68, -0.18, -0.45], [-0.26, -0.6, -0.14], [0.26, -0.6, 0.14], [0.68, -0.18, 0.45]] as const) { ctx.beginPath(); ctx.ellipse(dx * r, dy * r, r * 0.19, r * 0.27, g, 0, 7); ctx.fill(); }
  ctx.restore();
}

/**
 * o logotipo da WMB AIRLINES ("Wash My Belly": o nome é do Renan, 2026-12-22, do meme do pibble): a cauda do avião com a
 * patinha, as três letras e o "airlines" miúdo
 */
export function logoDaWMB(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, cor: string, destaque: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = destaque;
  ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(h * 0.62, h); ctx.lineTo(h * 1.02, 0); ctx.lineTo(h * 0.58, 0); ctx.closePath(); ctx.fill();
  patinha(ctx, h * 0.55, h * 0.54, h * 0.23, '#ffffff');
  ctx.fillStyle = cor; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = letra(h * 0.86, 900);
  ctx.fillText('WMB', h * 1.12, h * 0.85);
  const w = ctx.measureText('WMB').width;
  ctx.font = letra(h * 0.44, 700);
  ctx.fillText('airlines', h * 1.12 + w + h * 0.1, h * 0.85);
  ctx.restore();
}

export function telaDoBalcao(n: number, fala: string, detalhe: string, cor: number = P.aeroMarca): THREE.CanvasTexture {
  return texturaDePlaca(`aero-balcao:${n}:${fala}:${detalhe}`, 512, 224, (ctx, w, h) => {
    ctx.fillStyle = tom(cor); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.moveTo(w * 0.62, h); ctx.lineTo(w * 0.84, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.fill();
    logoDaWMB(ctx, 24, 20, 48, '#ffffff', tom(P.aeroCoral));
    ctx.fillStyle = tom(P.aeroPlaca); ctx.beginPath(); ctx.roundRect(w - 122, 16, 104, 104, 16); ctx.fill();
    ctx.fillStyle = tom(P.aeroPlacaTinta); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = letra(78, 900); ctx.fillText(String(n), w - 70, 73);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; escrever(ctx, fala, 26, 134, 46, w - 170, 900);
    ctx.globalAlpha = 0.85; escrever(ctx, detalhe, 26, 184, 29, w - 52, 700);
  });
}

function telaDoTotem(): THREE.CanvasTexture {
  return texturaDePlaca('aero-totem', 384, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, tom(P.aeroMarca)); g.addColorStop(1, tom(P.aeroTela));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    logoDaWMB(ctx, 34, 26, 44, '#ffffff', tom(P.aeroCoral));
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    escrever(ctx, 'Oi! Vamos viajar?', w / 2, 118, 38, w - 40, 900);
    const botoes: ReadonlyArray<readonly [Pictograma, string, number]> = [['decolagem', 'Fazer check-in', P.aeroCoral], ['mala', 'Etiqueta de mala', P.aeroMarcaClara], ['info', 'Meu assento', P.aeroMarcaClara]];
    botoes.forEach(([p, t, c], i) => {
      const y = 160 + i * 96;
      ctx.fillStyle = tom(c); ctx.beginPath(); ctx.roundRect(30, y, w - 60, 80, 18); ctx.fill();
      pictograma(ctx, p, 44, y + 12, 56, '#ffffff', tom(c));
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; escrever(ctx, t, 112, y + 42, 32, w - 156, 800);
    });
    ctx.textAlign = 'center'; ctx.globalAlpha = 0.75; escrever(ctx, 'Toque para começar', w / 2, 474, 24, w - 60, 700);
  });
}

function telaDoDespacho(): THREE.CanvasTexture {
  return texturaDePlaca('aero-despacho', 384, 300, (ctx, w, h) => {
    ctx.fillStyle = tom(P.aeroTela); ctx.fillRect(0, 0, w, h);
    logoDaWMB(ctx, 26, 20, 38, '#ffffff', tom(P.aeroCoral));
    pictograma(ctx, 'mala', w / 2 - 54, 76, 108, tom(P.aeroTelaClara), tom(P.aeroTela));
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    escrever(ctx, 'Ponha a mala deitada', w / 2, 216, 32, w - 30, 900);
    ctx.globalAlpha = 0.8; escrever(ctx, 'rodinhas para fora', w / 2, 256, 24, w - 40, 700);
  });
}

// ---------------------------------------------------------------- a esteira e as malas dos outros

/** as malas de todo mundo: o casco (cor por cópia) e os detalhes escuros, deitadas ou em pé */
function geosDaMalaComum(): { casco: THREE.BufferGeometry; resto: THREE.BufferGeometry } {
  const casco = [caixa(0.46, 0.6, 0.26, 0.05, 2).translate(0, 0.38, 0)];
  for (let i = 0; i < 5; i++) casco.push(caixa(0.03, 0.48, 0.276, 0.012, 1).translate(-0.14 + i * 0.07, 0.38, 0));
  const resto = [caixa(0.468, 0.608, 0.02, 0.05, 1).translate(0, 0.38, 0), caixa(0.18, 0.025, 0.045, 0.01, 1).translate(0, 0.7, 0.04), caixa(0.24, 0.03, 0.05, 0.01, 1).translate(0, 0.69, -0.07)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) resto.push(new THREE.CylinderGeometry(0.03, 0.03, 0.045, 10).rotateZ(Math.PI / 2).translate(sx * 0.17, 0.03, sz * 0.08), caixa(0.05, 0.04, 0.03, 0.01, 1).translate(sx * 0.17, 0.065, sz * 0.08));
  return { casco: juntas(casco), resto: juntas(resto) };
}

const CORES_DE_MALA = [0xd9534f, 0x3f7fb5, 0x4b525b, 0x6fb98f, 0xf0a35e, 0x8a6fb0, 0xe7c25a, 0xc2607f];

/**
 * A ESTEIRA: a lona anda pelo `offset` da textura e as malas de todo mundo passam, uma
 * depois da outra, entrando pela cortina de tiras. Corre em X; `sentido` é para onde.
 */
export class EsteiraDeMalas {
  readonly group = new THREE.Group();
  private readonly lona: THREE.Texture;
  private readonly casco: THREE.InstancedMesh;
  private readonly resto: THREE.InstancedMesh;
  private readonly passo: number;
  private anda = 0;
  /** metros por segundo */
  velocidade = 0.55;
  private readonly giros: number[] = [];
  constructor(private readonly comprimento: number, private readonly sentido: 1 | -1 = 1, n = 7, private readonly y = 0.42) {
    const g = this.group;
    const inox = inoxEscovado();
    const L = comprimento;
    for (const s of [-1, 1]) {
      const b = comTextura(caixa(L, 0.16, 0.07, 0.02), inox, P.inox); b.position.set(0, y, s * 0.42); g.add(b);
      por(g, new THREE.BoxGeometry(L, 0.03, 0.02), P.aeroGrafite, 0, y - 0.05, s * 0.462);
    }
    for (let i = 0; i <= Math.round(L / 2); i++) for (const s of [-1, 1]) por(g, new THREE.BoxGeometry(0.08, y, 0.08), P.aeroGrafite, -L / 2 + 0.2 + i * (L - 0.4) / Math.round(L / 2), y / 2 - 0.02, s * 0.32);
    por(g, new THREE.BoxGeometry(L - 0.02, 0.1, 0.76), P.aeroGrafite, 0, y - 0.06, 0);
    pronta(g, 'esteira-de-malas');
    this.lona = borrachaDaEsteira().clone();
    this.lona.needsUpdate = true;
    this.lona.repeat.set(1, L / 0.5);
    this.lona.rotation = Math.PI / 2;
    const fita = por(g, new THREE.PlaneGeometry(L, 0.78).rotateX(-Math.PI / 2), toon(P.aeroBorracha, { mapa: this.lona }), 0, y + 0.035, 0);
    fita.name = 'lona';
    this.lona.repeat.set(L / 0.5, 1);
    this.lona.rotation = 0;
    const uv = fita.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v, u); }
    this.lona.repeat.set(1, L / 0.5);
    const { casco, resto } = geosDaMalaComum();
    this.casco = new THREE.InstancedMesh(casco, toon(0xffffff), n);
    this.resto = new THREE.InstancedMesh(resto, toon(P.aeroPreto), n);
    const rnd = sorteio(515);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) { this.casco.setColorAt(i, c.setHex(CORES_DE_MALA[i % CORES_DE_MALA.length])); this.giros.push((rnd() - 0.5) * 0.5); }
    for (const m of [this.casco, this.resto]) { m.frustumCulled = false; m.name = 'malas'; g.add(m); }
    this.passo = L / n;
    this.update(0);
  }
  update(dt: number): void {
    this.anda = (this.anda + dt * this.velocidade) % this.comprimento;
    this.lona.offset.y = -this.sentido * (this.anda / 0.5) % 1;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1);
    this.giros.forEach((giro, i) => {
      const d = (this.anda + i * this.passo) % this.comprimento;
      const x = this.sentido * (d - this.comprimento / 2);
      // deitada: a frente para cima
      e.set(-Math.PI / 2, 0, giro + (i % 3 === 0 ? 0 : Math.PI / 2));
      q.setFromEuler(e);
      p.set(-this.sentido * -1 * 0 + x, this.y + 0.18, 0).add(new THREE.Vector3(0, -0.38, 0).applyQuaternion(q));
      m.compose(p, q, um);
      this.casco.setMatrixAt(i, m);
      this.resto.setMatrixAt(i, m);
    });
    this.casco.instanceMatrix.needsUpdate = true;
    this.resto.instanceMatrix.needsUpdate = true;
  }
}

/** a boca da esteira na parede: a moldura de inox e a cortina de tiras de borracha (olhando para `+Z`) */
export function bocaDaEsteira(): THREE.Group {
  const g = new THREE.Group();
  const inox = inoxEscovado();
  for (const [w, h, x, y] of [[0.12, 1.0, -0.56, 0.92], [0.12, 1.0, 0.56, 0.92], [1.24, 0.12, 0, 1.44]] as const) {
    const m = comTextura(caixa(w, h, 0.18, 0.02), inox, P.inox); m.position.set(x, y, 0.05); g.add(m);
  }
  por(g, new THREE.BoxGeometry(1.02, 0.94, 0.03), P.aeroPreto, 0, 0.93, -0.04);
  for (let i = 0; i < 9; i++) por(g, caixa(0.105, 0.9, 0.014, 0.005, 1), i % 2 ? P.aeroBorracha : P.aeroGrafite, -0.44 + i * 0.11, 0.95, 0.03 + (i % 2) * 0.016);
  return pronta(g, 'boca-da-esteira');
}

// ---------------------------------------------------------------- a ilha de balcões

/** as medidas que a cena usa: o passo entre balcões, a frente (z), a balança e a esteira de trás */
export const BALCAO = { passo: 2.35, frente: 0.42, balanca: 0.86, fundo: -2.05 } as const;

/** a ILHA com `n` balcões (o 1 à esquerda), o pórtico com as telas e as entradas de mala; a esteira é à parte */
export function ilhaDeCheckin(n: number, falas: ReadonlyArray<readonly [string, string]>): THREE.Group {
  const g = new THREE.Group();
  const inox = inoxEscovado(), pedra = granito(), madeira = ripado();
  const L = n * BALCAO.passo;
  const lona = borrachaDaEsteira();
  const cadeiras = { assento: [] as THREE.BufferGeometry[] };
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * BALCAO.passo;
    const q = new THREE.Group(); q.position.x = x; g.add(q);
    // o balcão, à esquerda do passo: 1,35 de largo
    const bx = -0.42;
    const frente = por(q, new THREE.PlaneGeometry(1.3, 0.72), toon(P.aeroRipado, { mapa: madeira }), bx, 0.55, BALCAO.frente + 0.002);
    const uv = frente.geometry.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 1.3, uv.getY(k) * 0.72);
    por(q, caixa(1.36, 0.98, 0.5, 0.03), P.aeroParede, bx, 0.5, BALCAO.frente - 0.253);
    por(q, new THREE.BoxGeometry(1.3, 0.13, 0.46), P.aeroGrafite, bx, 0.065, BALCAO.frente - 0.25);
    por(q, new THREE.BoxGeometry(1.34, 0.035, 0.012), toon(P.aeroMarcaClara, { glow: 0.7 }), bx, 0.955, BALCAO.frente + 0.004);
    const tampo = comTextura(caixa(1.46, 0.05, 0.4, 0.02), pedra, P.aeroGranito); tampo.position.set(bx, 1.105, BALCAO.frente - 0.1); q.add(tampo);
    por(q, caixa(1.4, 0.1, 0.3, 0.02), P.aeroParede, bx, 1.03, BALCAO.frente - 0.14);
    // a mesa de trabalho, mais baixa, com teclado, impressora de cartão e telefone
    por(q, caixa(1.34, 0.045, 0.62, 0.015), P.aeroRipado, bx, 0.8, BALCAO.frente - 0.76);
    for (const s of [-1, 1]) por(q, new THREE.BoxGeometry(0.05, 0.78, 0.55), P.aeroParede, bx + s * 0.64, 0.39, BALCAO.frente - 0.77);
    por(q, caixa(0.46, 0.29, 0.03, 0.015), P.aeroPreto, bx + 0.12, 1.14, BALCAO.frente - 0.52).rotation.x = 0.1;
    haste(q, P.aeroGrafite, 0.02, 0.2, bx + 0.12, 0.82, BALCAO.frente - 0.53, 8);
    por(q, caixa(0.24, 0.015, 0.16, 0.006, 1), P.aeroGrafite, bx + 0.12, 0.83, BALCAO.frente - 0.55);
    por(q, caixa(0.42, 0.02, 0.15, 0.008, 1), P.aeroGrafite, bx + 0.12, 0.835, BALCAO.frente - 0.85);
    for (let r = 0; r < 3; r++) por(q, new THREE.BoxGeometry(0.38, 0.008, 0.03), P.aeroAluminio, bx + 0.12, 0.848, BALCAO.frente - 0.81 - r * 0.042);
    por(q, caixa(0.26, 0.15, 0.24, 0.02), P.aeroGrafite, bx - 0.45, 0.9, BALCAO.frente - 0.7);
    por(q, new THREE.BoxGeometry(0.15, 0.09, 0.006), P.aeroTaxi, bx - 0.45, 1.0, BALCAO.frente - 0.64).rotation.x = -0.5;
    // em cima do tampo: a plaquinha, a caneta na correntinha e o potinho de etiquetas
    por(q, caixa(0.2, 0.13, 0.02, 0.01, 1), P.aeroCoral, bx - 0.42, 1.195, BALCAO.frente - 0.08).rotation.x = -0.22;
    haste(q, P.aeroGrafite, 0.03, 0.025, bx + 0.5, 1.13, BALCAO.frente - 0.05, 10);
    por(q, new THREE.CylinderGeometry(0.007, 0.007, 0.15, 6), P.aeroMarca, bx + 0.52, 1.21, BALCAO.frente - 0.05).rotation.z = -0.4;
    haste(q, P.aeroMarcaClara, 0.045, 0.09, bx + 0.32, 1.13, BALCAO.frente - 0.08, 12, 0.05);
    for (let k = 0; k < 4; k++) por(q, new THREE.BoxGeometry(0.03, 0.12, 0.003), k % 2 ? P.aeroTaxi : P.aeroPlaca, bx + 0.31 + k * 0.012, 1.22, BALCAO.frente - 0.08).rotation.z = -0.3 + k * 0.2;
    // a cadeira de trás do balcão
    cadeiras.assento.push(caixa(0.44, 0.08, 0.42, 0.03).translate(x + bx, 0.56, BALCAO.frente - 1.3), caixa(0.42, 0.46, 0.07, 0.03).translate(x + bx, 0.88, BALCAO.frente - 1.52));
    haste(q, P.aeroAluminio, 0.03, 0.46, bx, 0.08, BALCAO.frente - 1.3, 8);
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; por(q, caixa(0.25, 0.03, 0.04, 0.01, 1), P.aeroGrafite, bx + Math.cos(a) * 0.12, 0.06, BALCAO.frente - 1.3 + Math.sin(a) * 0.12).rotation.y = -a; }
    // a entrada de mala, à direita: a balança de inox e a rampa de borracha até a esteira
    const mx = BALCAO.balanca - 0.1;
    for (const s of [-1, 1]) { const l = comTextura(caixa(0.05, 0.42, 2.42, 0.015), inox, P.inox); l.position.set(mx + s * 0.37, 0.25, -0.78); q.add(l); }
    por(q, new THREE.BoxGeometry(0.7, 0.26, 2.36), P.aeroGrafite, mx, 0.15, -0.78);
    const fita = por(q, new THREE.PlaneGeometry(0.68, 2.36).rotateX(-Math.PI / 2), toon(P.aeroBorracha, { mapa: lona }), mx, 0.285, -0.78);
    const uf = fita.geometry.attributes.uv;
    for (let k = 0; k < uf.count; k++) uf.setXY(k, uf.getX(k) * 0.68, uf.getY(k) * 2.36);
    const chapa = comTextura(caixa(0.66, 0.03, 0.74, 0.01), inox, P.inox); chapa.position.set(mx, 0.296, 0.0); q.add(chapa);
    // o mostrador do peso virado para a fila
    haste(q, P.aeroGrafite, 0.025, 0.72, mx - 0.42, 0.42, BALCAO.frente - 0.12, 8);
    por(q, caixa(0.3, 0.17, 0.08, 0.02), P.aeroPreto, mx - 0.34, 1.23, BALCAO.frente - 0.1);
    tela(q, visor('23.0 kg'), 0.25, 0.11, mx - 0.34, 1.235, BALCAO.frente - 0.058);
    por(q, new THREE.BoxGeometry(0.72, 0.02, 0.05), P.aeroPlaca, mx, 0.3, 0.41);
  }
  por(g, juntas(cadeiras.assento), P.aeroMarca);
  // O PÓRTICO DAS TELAS, atrás dos balcões: dois pés, a viga em treliça e uma tela por balcão
  const zp = BALCAO.frente - 1.95;
  const alto = 2.62;
  for (let i = 0; i <= n; i += 2) haste(g, P.aeroAco, 0.06, alto + 0.42, -L / 2 + Math.min(i, n) * BALCAO.passo + (i === 0 ? 0.06 : i >= n ? -0.06 : 0), 0, zp - 0.12, 12);
  for (const y of [alto + 0.44, alto - 0.32]) rolo(g, P.aeroAco, 0.045, L, 'x', 0, y, zp - 0.12, 10);
  const zig: THREE.BufferGeometry[] = [];
  const passos = n * 4;
  for (let i = 0; i < passos; i++) {
    const a = new THREE.Vector3(-L / 2 + i * L / passos, i % 2 ? alto + 0.44 : alto - 0.32, zp - 0.12), b = new THREE.Vector3(-L / 2 + (i + 1) * L / passos, i % 2 ? alto - 0.32 : alto + 0.44, zp - 0.12);
    const d = new THREE.Vector3().subVectors(b, a);
    const c = new THREE.CylinderGeometry(0.02, 0.02, d.length(), 6);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, a.z);
    zig.push(c);
  }
  por(g, juntas(zig), P.aeroAluminio);
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * BALCAO.passo;
    por(g, caixa(1.98, 0.88, 0.12, 0.035), P.aeroPreto, x, alto + 0.05, zp);
    const [f, d] = falas[i % falas.length];
    tela(g, telaDoBalcao(i + 1, f, d, i === 0 ? P.aeroCoral : P.aeroMarca), 1.88, 0.8, x, alto + 0.05, zp + 0.064);
  }
  return pronta(g, 'ilha-de-checkin');
}

/** um visor de LED vermelho de balança */
export function visor(texto: string): THREE.CanvasTexture {
  return texturaDePlaca(`aero-visor:${texto}`, 192, 84, (ctx, w, h) => {
    ctx.fillStyle = '#180c0c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ff5b45'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 38px "Courier New", monospace'; ctx.fillText(texto, w / 2, h / 2 + 3, w - 14);
  });
}

// ---------------------------------------------------------------- os totens

/** o TOTEM de check-in: o pé de lâmina, a tela inclinada, o leitor de passaporte e o cartão saindo da impressora */
export function totemDeCheckin(): THREE.Group {
  const g = new THREE.Group();
  por(g, caixa(0.72, 0.05, 0.56, 0.02), P.aeroGrafite, 0, 0.025, 0);
  por(g, caixa(0.5, 1.02, 0.2, 0.06, 3), P.aeroAco, 0, 0.54, -0.06);
  por(g, new THREE.BoxGeometry(0.03, 0.86, 0.205), toon(P.aeroMarcaClara, { glow: 0.7 }), -0.19, 0.53, -0.055);
  // a cabeça inclinada
  const c = new THREE.Group(); c.position.set(0, 1.27, 0.0); c.rotation.x = -0.34; g.add(c);
  por(c, caixa(0.64, 0.8, 0.12, 0.05, 3), P.aeroAco, 0, 0, 0);
  por(c, caixa(0.57, 0.73, 0.02, 0.03, 2), P.aeroPreto, 0, 0, 0.056);
  tela(c, telaDoTotem(), 0.51, 0.67, 0, 0, 0.0675);
  // a bandeja: o leitor (vidro com a luz verde) e a fenda do cartão
  por(g, caixa(0.56, 0.07, 0.26, 0.025), P.aeroGrafite, 0, 0.88, 0.14);
  por(g, new THREE.BoxGeometry(0.22, 0.008, 0.15), toon(0x7be8b4, { glow: 0.55 }), -0.13, 0.917, 0.16);
  por(g, new THREE.BoxGeometry(0.19, 0.01, 0.03), P.aeroPreto, 0.14, 0.917, 0.15);
  const cartao = por(g, new THREE.BoxGeometry(0.16, 0.15, 0.004), P.aeroTaxi, 0.14, 0.975, 0.15); cartao.rotation.x = -0.12;
  por(g, new THREE.BoxGeometry(0.16, 0.034, 0.006), P.aeroCoral, 0.14, 1.03, 0.143).rotation.x = -0.12;
  // a bandeirinha de cima
  haste(g, P.aeroAluminio, 0.016, 0.36, 0, 1.6, -0.14, 8);
  por(g, caixa(0.62, 0.24, 0.05, 0.03, 2), P.aeroPlaca, 0, 2.04, -0.14);
  tela(g, faixaDoTotem(), 0.56, 0.18, 0, 2.04, -0.112);
  return pronta(g, 'totem-de-checkin');
}
function faixaDoTotem(): THREE.CanvasTexture {
  return texturaDePlaca('aero-faixa-totem', 336, 108, (ctx, w, h) => {
    ctx.fillStyle = tom(P.aeroPlaca); ctx.fillRect(0, 0, w, h);
    pictograma(ctx, 'decolagem', 12, 14, 80, tom(P.aeroPlacaTinta), tom(P.aeroPlaca));
    ctx.fillStyle = tom(P.aeroPlacaTinta); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; escrever(ctx, 'Check-in', 104, h / 2 + 2, 54, w - 116, 900);
  });
}

/** O DESPACHO AUTOMÁTICO: a esteira de inox com a balança, o arco que lê a etiqueta e a tela (a mala entra por `+Z`) */
export const DESPACHO = { largura: 1.5, frente: 1.05, lona: 0.4 } as const;
export function despachoAutomatico(numero: number): THREE.Group {
  const g = new THREE.Group();
  const inox = inoxEscovado();
  for (const s of [-1, 1]) {
    const l = comTextura(caixa(0.12, 0.62, 2.9, 0.03), inox, P.inox); l.position.set(-0.22 + s * 0.46, 0.31, -0.4); g.add(l);
    por(g, new THREE.BoxGeometry(0.03, 0.03, 2.8), toon(P.aeroMarcaClara, { glow: 0.75 }), -0.22 + s * 0.385, 0.585, -0.4);
  }
  por(g, new THREE.BoxGeometry(0.82, 0.36, 2.86), P.aeroGrafite, -0.22, 0.2, -0.4);
  const fita = por(g, new THREE.PlaneGeometry(0.78, 2.84).rotateX(-Math.PI / 2), toon(P.aeroBorracha, { mapa: borrachaDaEsteira() }), -0.22, DESPACHO.lona, -0.4);
  const uv = fita.geometry.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.78, uv.getY(k) * 2.84);
  // o arco do leitor
  for (const s of [-1, 1]) por(g, caixa(0.13, 1.5, 0.5, 0.05, 3), P.aeroAco, -0.22 + s * 0.52, 0.76, -0.75);
  por(g, caixa(1.17, 0.26, 0.5, 0.06, 3), P.aeroAco, -0.22, 1.56, -0.75);
  por(g, new THREE.BoxGeometry(0.9, 0.03, 0.03), toon(P.aeroCoral, { glow: 0.9 }), -0.22, 1.42, -0.5);
  por(g, caixa(0.3, 0.2, 0.02, 0.03, 1), P.aeroPlaca, -0.22, 1.565, -0.49);
  tela(g, numeroGrande(numero), 0.26, 0.17, -0.22, 1.565, -0.476);
  // a cortina de tiras no fundo do arco
  for (let i = 0; i < 7; i++) por(g, caixa(0.11, 0.96, 0.012, 0.004, 1), i % 2 ? P.aeroBorracha : P.aeroGrafite, -0.55 + i * 0.112, 0.92, -0.9 - (i % 2) * 0.014);
  // o poste da tela, à direita, com o leitor de mão pendurado
  por(g, caixa(0.36, 1.02, 0.2, 0.05, 3), P.aeroAco, 0.6, 0.51, 0.5);
  const c = new THREE.Group(); c.position.set(0.6, 1.24, 0.54); c.rotation.x = -0.36; g.add(c);
  por(c, caixa(0.5, 0.42, 0.08, 0.04, 2), P.aeroAco, 0, 0, 0);
  tela(c, telaDoDespacho(), 0.43, 0.335, 0, 0, 0.0425);
  por(g, caixa(0.06, 0.16, 0.06, 0.02), P.aeroCoral, 0.6, 0.84, 0.63);
  por(g, tubo([[0.6, 0.76, 0.63], [0.63, 0.62, 0.68], [0.56, 0.5, 0.66], [0.6, 0.42, 0.61]], 0.009, 14, 5), P.aeroPreto);
  return pronta(g, 'despacho-automatico');
}
function numeroGrande(n: number): THREE.CanvasTexture {
  return texturaDePlaca(`aero-numero:${n}`, 128, 84, (ctx, w, h) => {
    ctx.fillStyle = tom(P.aeroPlaca); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = tom(P.aeroPlacaTinta); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = letra(70, 900); ctx.fillText(String(n), w / 2, h / 2 + 4);
  });
}

// ---------------------------------------------------------------- a fila, a plastificadora, os carrinhos

/** A FILA DE FITA: um poste em cada ponto e a fita da companhia de um ao outro (`null` quebra a linha) */
export function filaDeFitas(pontos: ReadonlyArray<readonly [number, number] | null>): THREE.Group {
  const g = new THREE.Group();
  const poste = juntas([
    new THREE.CylinderGeometry(0.17, 0.18, 0.025, 20).translate(0, 0.0125, 0), new THREE.CylinderGeometry(0.06, 0.15, 0.03, 20).translate(0, 0.04, 0),
    new THREE.CylinderGeometry(0.026, 0.026, 0.84, 12).translate(0, 0.45, 0), new THREE.CylinderGeometry(0.042, 0.042, 0.13, 14).translate(0, 0.9, 0), new THREE.SphereGeometry(0.036, 10, 6, 0, 7, 0, Math.PI / 2).translate(0, 0.965, 0),
  ]);
  const lote = new Lote(poste, toon(P.aeroGrafite));
  const nada = new THREE.Quaternion();
  const fitas: THREE.BufferGeometry[] = [], filetes: THREE.BufferGeometry[] = [];
  pontos.forEach((p, i) => {
    if (!p) return;
    lote.por(null, new THREE.Vector3(p[0], 0, p[1]), nada, 1);
    const b = pontos[i + 1];
    if (!b) return;
    const dx = b[0] - p[0], dz = b[1] - p[1], L = Math.hypot(dx, dz);
    for (const [lista, a, e] of [[fitas, 0.06, 0.012], [filetes, 0.014, 0.016]] as const) lista.push(new THREE.BoxGeometry(L - 0.06, a, e).rotateY(-Math.atan2(dz, dx)).translate((p[0] + b[0]) / 2, 0.905, (p[1] + b[1]) / 2));
  });
  lote.montar(g);
  if (fitas.length) { por(g, juntas(fitas), P.aeroMarca); por(g, juntas(filetes), P.aeroCoral); }
  return pronta(g, 'fila-de-fitas');
}

/** A MÁQUINA DE EMBRULHAR MALA: o prato gira (grupo `prato`) e a torre desce com o filme verde (grupo `rolo-de-filme`) */
export class Plastificadora {
  readonly group = new THREE.Group();
  readonly prato = new THREE.Group();
  readonly rolo = new THREE.Group();
  private readonly filme: THREE.Mesh;
  girando = 0;
  constructor() {
    const g = this.group;
    const inox = inoxEscovado();
    const b = comTextura(caixa(1.9, 0.18, 1.1, 0.05), inox, P.inox); b.position.y = 0.09; g.add(b);
    por(g, new THREE.BoxGeometry(1.92, 0.05, 1.12), P.aeroPlaca, 0, 0.06, 0);
    haste(g, P.aeroGrafite, 0.4, 0.05, 0.3, 0.18, 0, 28);
    por(g, caixa(0.26, 1.95, 0.3, 0.04), P.aeroMarca, -0.68, 1.12, -0.1);
    por(g, new THREE.BoxGeometry(0.05, 1.6, 0.02), P.aeroPreto, -0.62, 1.12, 0.055);
    por(g, caixa(0.36, 0.3, 0.12, 0.03), P.aeroGrafite, -0.68, 1.35, 0.14);
    for (const [x, c] of [[-0.76, 0x59c26b], [-0.68, P.aeroPlaca], [-0.6, P.aeroCoral]] as const) por(g, new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12).rotateX(Math.PI / 2), toon(c, { glow: 0.35 }), x, 1.3, 0.21);
    por(g, caixa(1.72, 0.44, 0.08, 0.04, 2), P.aeroGrafite, 0, 2.32, -0.12);
    tela(g, letreiroDoFilme(), 1.62, 0.35, 0, 2.32, -0.077);
    for (const x of [-0.1, 0.72]) haste(g, P.aeroAluminio, 0.02, 0.14, x, 2.0, -0.12, 6);
    haste(g, P.aeroGrafite, 0.03, 1.94, 0.86, 0.18, -0.4, 8);
    // o rolo reserva no chão, ao lado
    for (let i = 0; i < 3; i++) { haste(g, P.aeroFilme, 0.11, 0.42, 0.72 + (i % 2) * 0.02, 0.18, 0.36 - i * 0.26, 16); haste(g, P.aeroRipado, 0.045, 0.46, 0.72 + (i % 2) * 0.02, 0.18, 0.36 - i * 0.26, 10); }
    pronta(g, 'plastificadora');
    this.prato.name = 'prato'; this.prato.position.set(0.2, 0.235, 0);
    const disco = comTextura(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 30), inox, P.inox); disco.position.y = 0.0; this.prato.add(disco);
    for (let i = 0; i < 4; i++) por(this.prato, new THREE.BoxGeometry(0.3, 0.008, 0.03), P.aeroCoral, Math.cos(i * Math.PI / 2) * 0.22, 0.022, Math.sin(i * Math.PI / 2) * 0.22).rotation.y = -i * Math.PI / 2;
    g.add(this.prato);
    this.rolo.name = 'rolo-de-filme'; this.rolo.position.set(-0.5, 0.75, 0.14);
    haste(this.rolo, P.aeroFilme, 0.075, 0.42, 0, -0.21, 0, 16); haste(this.rolo, P.aeroRipado, 0.03, 0.5, 0, -0.25, 0, 8);
    por(this.rolo, new THREE.BoxGeometry(0.2, 0.05, 0.05), P.aeroAluminio, -0.09, 0.25, -0.05); por(this.rolo, new THREE.BoxGeometry(0.2, 0.05, 0.05), P.aeroAluminio, -0.09, -0.25, -0.05);
    g.add(this.rolo);
    this.filme = por(g, new THREE.PlaneGeometry(0.62, 0.38), toon(P.aeroFilme, { opacity: 0.55, doubleSide: true }), -0.16, 0.75, 0.2);
    this.filme.rotation.y = -0.12; this.filme.visible = false; this.filme.name = 'filme'; this.filme.userData.semSombra = true;
  }
  /** `k` de 0 a 1: quanto do embrulho já foi (o rolo sobe acompanhando) */
  passo(dt: number, k: number, ligada: boolean): void {
    this.girando += ((ligada ? 5.2 : 0) - this.girando) * Math.min(1, dt * 4);
    this.prato.rotation.y += this.girando * dt;
    this.rolo.position.y = 0.5 + k * 0.5;
    this.filme.position.y = this.rolo.position.y;
    this.filme.visible = ligada;
  }
}
function letreiroDoFilme(): THREE.CanvasTexture {
  return texturaDePlaca('aero-letreiro-filme', 640, 138, (ctx, w, h) => {
    ctx.fillStyle = tom(P.aeroFilme); ctx.fillRect(0, 0, w, h);
    pictograma(ctx, 'mala', 20, 20, 98, tom(P.aeroMarca), tom(P.aeroFilme));
    ctx.fillStyle = tom(P.aeroMarca); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    escrever(ctx, 'Embrulha Mala', 140, 54, 66, w - 160, 900);
    escrever(ctx, 'bem agarradinho', 142, 105, 34, w - 160, 700);
  });
}

/** o casulo de filme em volta de uma mala embrulhada (some e aparece com o serviço) */
export function casuloDeFilme(): THREE.Mesh {
  const m = new THREE.Mesh(caixa(0.535, 0.65, 0.345, 0.09, 3).translate(0, 0.41, 0), toon(P.aeroFilme, { opacity: 0.42 }));
  m.name = 'casulo'; m.userData.semSombra = true;
  return m;
}

/** O CARRINHO DE BAGAGEM: a prancha inclinada, a grade amarela das costas, o cestinho e a barra de empurrar */
export function carrinhoDeBagagem(): THREE.Group {
  const g = new THREE.Group();
  const am = P.aeroAmareloCarrinho;
  // a frente é `+Z`; a barra de empurrar fica atrás
  por(g, caixa(0.6, 0.04, 0.86, 0.02), P.inox, 0, 0.2, 0.08).rotation.x = 0.05;
  for (let i = 0; i < 4; i++) por(g, new THREE.BoxGeometry(0.05, 0.012, 0.8), P.aeroGrafite, -0.21 + i * 0.14, 0.226, 0.08).rotation.x = 0.05;
  por(g, tubo([[-0.31, 0.2, -0.34], [-0.31, 0.6, -0.42], [-0.31, 1.0, -0.5], [-0.25, 1.05, -0.53], [0.25, 1.05, -0.53], [0.31, 1.0, -0.5], [0.31, 0.6, -0.42], [0.31, 0.2, -0.34]], 0.022, 40, 8), am);
  for (const y of [0.42, 0.62]) rolo(g, am, 0.012, 0.6, 'x', 0, y, -0.38 - (y - 0.42) * 0.2, 8);
  for (let i = 0; i < 5; i++) { const m = haste(g, am, 0.009, 0.44, -0.2 + i * 0.1, 0.2, -0.375, 6); m.rotation.x = -0.18; }
  por(g, caixa(0.5, 0.05, 0.055, 0.022), P.aeroMarca, 0, 1.05, -0.53);
  // o cestinho de cima, com a plaquinha da companhia
  for (const [w, h, d, x, y, z] of [[0.46, 0.012, 0.16, 0, 0.8, -0.35], [0.46, 0.1, 0.012, 0, 0.84, -0.275], [0.012, 0.1, 0.16, -0.23, 0.84, -0.35], [0.012, 0.1, 0.16, 0.23, 0.84, -0.35]] as const) por(g, new THREE.BoxGeometry(w, h, d), am, x, y, z);
  por(g, caixa(0.3, 0.09, 0.02, 0.01, 1), P.aeroCoral, 0, 0.84, -0.262);
  for (const [x, z] of [[-0.25, -0.3], [0.25, -0.3], [0, 0.42]] as const) {
    rolo(g, P.malaRoda, 0.075, 0.045, 'x', x, 0.075, z, 14); rolo(g, P.aeroAluminio, 0.034, 0.05, 'x', x, 0.075, z, 10);
    por(g, new THREE.BoxGeometry(0.08, 0.05, 0.05), P.aeroGrafite, x, 0.165, z);
  }
  por(g, caixa(0.62, 0.06, 0.05, 0.02), P.aeroPreto, 0, 0.2, 0.52);
  return pronta(g, 'carrinho-de-bagagem');
}

/** a silhueta do avião em relevo na parede, atrás do check-in */
export function aviaoDeParede(tamanho: number): THREE.Group {
  const g = new THREE.Group();
  const mapa = texturaDePlaca('aero-aviao-parede', 512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.translate(w / 2, h / 2); ctx.rotate(-0.5); ctx.scale(w * 0.94, h * 0.94); ctx.fillStyle = '#ffffff'; silhuetaDeAviao(ctx);
  });
  const mat = toon(P.aeroAco, { mapa }); mat.alphaTest = 0.5;
  por(g, new THREE.PlaneGeometry(tamanho, tamanho), mat, 0, 0, 0.05);
  return pronta(g, 'aviao-de-parede');
}
