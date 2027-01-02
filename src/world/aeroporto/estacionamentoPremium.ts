import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { flat, polido, toon } from '../../core/materials';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { hex, por, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { veioDeMadeira } from '../texturasDeCasa';
import { sorteio } from '../texturasDeChao';
import { asa } from './aviaoBebito';
import { logoDaWMB, patinha } from './checkin';
import { bolaAparada } from './jardimPremium';
import { caixa, comTextura, haste, juntas, pronta, rolo, telaAcesa } from './kit';
import { escrever, granitoDoSaguao, ripado } from './texturasDoAeroporto';

/**
 * ============================================ O ESTACIONAMENTO PREMIUM (as peças)
 *
 * O estacionamento do aeroporto (pedido do Renan, 2026-12-23: "tem que ser algo chique com
 * uma vibe premium pois aeroporto é coisa chique"). A família é a do terminal e da avenida:
 * aço branco, madeira ripada, granito, latão nenhum e um FIO DE LUZ em tudo o que tem
 * função. E, como é o aeroporto da WMB, em cada peça séria mora uma bobagem: a escultura
 * faz um coração no ar, o caixa cobra um sorriso, o manobrista foi manobrar um avião.
 *
 * Toda peça olha para `+Z` com a base em `y = 0`.
 */

/**
 * A PLANTA (`scenes/estacionamentoDoAeroporto.ts` monta, `eventos/bebitoMobile/noAeroporto.ts` estaciona). O terminal fica no
 * fundo (o `−Z`, longe da câmera), e tudo o que é alto mora do lado de lá do que se quer ver:
 *
 *   −Z  ═════════════ a fachada do terminal ═══ PORTA ═════════════
 *       esplanada de granito (as colunas, o manobrista)
 *       ─── a via do desembarque ─── faixa ───────────────────┐
 *       jardim: [ espelho d'água · escultura ] passeio [ espelho ]  │ a
 *       fila A: asa asa · livre · CORAÇÃO · passeio · CEO · asa     │ avenida
 *       mirante ═══ o corredor ══════════════════════ cancela ══════╡
 *   +Z  fila B (carros soltos), a sebe                              │
 */
export const PLANTA_PREMIUM = {
  fachada: -17, porta: 2,
  /** a via do desembarque, entre a esplanada e o jardim */
  desembarque: { z0: -10.4, z1: -6.1 },
  passeio: { x0: -0.6, x1: 4.6 },
  /** os dois espelhos d'água, um de cada lado do passeio */
  espelhos: { z0: -4.75, z1: -0.55, xs: [[-15, -1.9], [5.9, 19]] as ReadonlyArray<readonly [number, number]>, agua: 0.13 },
  vaga: 2.9,
  filaA: 4.7, corredor: { z0: 7.4, z1: 13, meio: 10.2 }, filaB: 15.7,
  lote: { x0: -21.4, x1: 20 },
  /** o nariz do Bebito fica para o jardim; a dupla desce no passeio, dentro do coração de sol */
  coracao: { x: -2.4, z: 4.7, giro: Math.PI }, descida: { x: -0.35, z: 4.75, facing: 0 },
  /** de onde vem o sol da cena, e onde cai, no granito do passeio, o meio do coração que ele desenha */
  sol: [-14, 20, 9] as [number, number, number], sombraDoCoracao: { x: 0.4, z: 4.65 },
  ceo: { x: 6.45, z: 4.75 },
  cancela: 20, avenida: { x0: 22.2, x1: 29 },
  mirante: { x0: -28.6, x1: -21.4, z0: 2.4, z1: 18.4, banco: { x: -25.4, z: 10.6 }, luneta: { x: -27.3, z: 6.4 } },
} as const;

const V = THREE.Vector3;
const LUZ = (forca = 0.95): THREE.Material => toon(P.aeroLuzQuente, { glow: forca });
const semSombra = <T extends THREE.Object3D>(o: T): T => { o.userData.semSombra = true; return o; };
const aco = (): THREE.Material => polido(P.aeroAluminio, { brilho: 0.5 });
const tubo = (pontos: readonly THREE.Vector3[], r: number, passos: number, gomos = 9, tensao = 0.5): THREE.BufferGeometry =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...pontos], false, 'catmullrom', tensao), passos, r, gomos);

// ================================================================== a escultura

/** o AVIÃOZINHO DE PAPEL dobrado em chapa coral: o bico em `+Z`, 3 m de ponta a ponta */
function aviaozinhoDePapel(): THREE.Group {
  const g = new THREE.Group();
  const N = [0, 0.02, 1.75], K = [0, -0.52, -1.15];
  const pos: number[] = [];
  const face = (a: number[], b: number[], c: number[]): void => { pos.push(...a, ...b, ...c, ...a, ...c, ...b); };
  for (const s of [-1, 1]) {
    const dobra = [s * 0.17, 0.12, -1.3], ponta = [s * 1.28, 0.34, -1.42], meio = [s * 0.62, 0.17, -0.98];
    face(N, dobra, meio); face(N, meio, ponta); face(N, K, dobra);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, polido(P.aeroCoral, { brilho: 0.45 })));
  // as dobras do papel: um fio em cada aresta que se vê
  const fio = (a: number[], b: number[]): THREE.BufferGeometry => tubo([new V(...a), new V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new V(...b)], 0.016, 2, 5);
  const fios: THREE.BufferGeometry[] = [fio(N, K)];
  for (const s of [-1, 1]) fios.push(fio(N, [s * 0.17, 0.12, -1.3]), fio(N, [s * 1.28, 0.34, -1.42]), fio([s * 0.17, 0.12, -1.3], K));
  g.add(new THREE.Mesh(juntas(fios), toon(0xffffff)));
  return g;
}

/**
 * A ESCULTURA: o aviãozinho de papel subindo, e o rastro dele, um cano de aço polido, que dá uma volta e desenha um CORAÇÃO
 * no ar antes de tocar o chão. O coração está no plano da frente (`+Z`).
 */
export function esculturaDoAviaozinho(): THREE.Group {
  const g = new THREE.Group();
  const p = (x: number, y: number, z = 0): THREE.Vector3 => new V(x, y, z);
  const rastro = [p(-2.5, 0, 0.1), p(-1.95, 0.42, 0.1), p(-1.05, 0.86, 0.08), p(0.02, 1.38, 0.05), p(0.7, 2.12, 0.02), p(0.74, 2.74, 0), p(0.3, 2.98, 0), p(-0.12, 2.74, 0), p(-0.26, 2.42, 0), p(-0.4, 2.74, 0),
    p(-0.82, 2.98, 0), p(-1.26, 2.74, 0), p(-1.22, 2.12, -0.02), p(-0.54, 1.38, -0.06), p(0.5, 0.94, -0.1), p(1.5, 1.12, -0.12), p(2.18, 1.86, -0.12), p(2.55, 2.62, -0.12)];
  g.add(new THREE.Mesh(tubo(rastro, 0.062, 150, 10), aco()));
  const aviao = aviaozinhoDePapel();
  // o bico sai do cano para cima e para a direita, com a asa virada para quem olha
  aviao.position.set(2.98, 3.36, -0.1);
  aviao.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V(0.58, -0.4, 0.71).normalize(), new V(-0.62, 0.42, 0.66).normalize(), new V(0.5, 0.86, 0)));
  // (a base tem que ser ortogonal: o bico manda, e o lado sai dele)
  const bico = new V(0.46, 0.89, 0).normalize(), cima = new V(-0.6, 0.3, 0.74), lado = new V().crossVectors(cima, bico).normalize();
  cima.crossVectors(bico, lado).normalize();
  aviao.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lado, cima, bico));
  aviao.scale.setScalar(0.82);
  g.add(aviao);
  haste(g, aco(), 0.05, 0.94, 0.5, 0, -0.1, 12, 0.045);
  por(g, new THREE.CylinderGeometry(0.2, 0.24, 0.05, 20), P.aeroAluminio, -2.5, 0.025, 0.1);
  por(g, new THREE.CylinderGeometry(0.15, 0.18, 0.05, 20), P.aeroAluminio, 0.5, 0.025, -0.1);
  return pronta(g, 'escultura-do-aviaozinho');
}

// ================================================================== a cancela de luz

/**
 * A CANCELA DE LUZ: dois braços finos de luz, um de cada lado, que se erguem como asas. Coral fechada, verde aberta. O vão
 * corre no `X`; a frente (o monolito com a tela) olha para `+Z`. A mesma conta de abrir da `Cancela` do parque.
 */
export class CancelaDeLuz {
  readonly group = new THREE.Group();
  static readonly MEIO_VAO = 2.75;
  private readonly bracos: THREE.Group[] = [];
  private readonly coral: THREE.Mesh[] = [];
  private readonly verde: THREE.Mesh[] = [];
  private aberta = 0;
  get abertura(): number { return this.aberta; }

  constructor() {
    const g = this.group, m = CancelaDeLuz.MEIO_VAO;
    const parado = new THREE.Group();
    for (const s of [-1, 1]) {
      por(parado, caixa(0.42, 1.24, 0.42, 0.12, 4), P.aeroAco, s * (m + 0.24), 0.62, 0);
      por(parado, caixa(0.46, 0.1, 0.46, 0.04, 2), P.aeroGranitoEscuro, s * (m + 0.24), 0.05, 0);
      por(parado, caixa(0.44, 0.03, 0.44, 0.014, 1), P.aeroMarca, s * (m + 0.24), 0.86, 0);
      const b = new THREE.Group();
      b.name = s < 0 ? 'braco-esquerdo' : 'braco-direito';
      b.position.set(s * (m - 0.02), 1.0, 0);
      por(b, new THREE.CylinderGeometry(0.085, 0.085, 0.2, 18).rotateX(Math.PI / 2), P.aeroAluminio, 0, 0, 0);
      por(b, caixa(m - 0.12, 0.05, 0.09, 0.022, 2), P.aeroAco, -s * (m / 2), 0, 0);
      const luz = (cor: number, lista: THREE.Mesh[]): void => { const l = semSombra(por(b, caixa(m - 0.22, 0.066, 0.05, 0.02, 2), toon(cor, { glow: 0.95 }), -s * (m / 2), 0, 0)); l.name = `luz-${lista === this.coral ? 'coral' : 'verde'}`; lista.push(l); };
      luz(P.aeroCoral, this.coral);
      luz(P.aeroLuzVerde, this.verde);
      this.bracos.push(b);
    }
    // o monolito do bilhete, do lado de quem dirige
    const x = -m - 0.98;
    por(parado, caixa(0.5, 1.5, 0.2, 0.07, 4), P.aeroAco, x, 0.75, 0.3);
    por(parado, caixa(0.54, 0.05, 0.24, 0.02, 1), P.aeroGranitoEscuro, x, 0.025, 0.3);
    semSombra(por(parado, new THREE.PlaneGeometry(0.4, 0.52), telaAcesa(texturaDePlaca('aero-bilhete', 320, 416, (c, w, h) => {
      c.fillStyle = hex(P.aeroTela); c.fillRect(0, 0, w, h);
      logoDaWMB(c, w * 0.18, 34, w * 0.2, '#ffffff', hex(P.aeroCoral));
      c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      escrever(c, 'BEM-VINDOS', w / 2, h * 0.52, 44, w - 30, 900);
      c.fillStyle = hex(P.aeroTelaClara); escrever(c, 'pode entrar', w / 2, h * 0.65, 34, w - 40, 700);
      patinha(c, w / 2, h * 0.84, 52, hex(P.aeroCoral));
    })), x, 1.08, 0.405));
    semSombra(por(parado, new THREE.TorusGeometry(0.055, 0.012, 7, 22), LUZ(), x, 0.66, 0.402));
    g.add(pronta(parado, 'cancela-de-luz'), ...this.bracos);
    g.userData.peca = 'cancela-de-luz';
    this.por();
  }
  private por(): void {
    const k = this.aberta * this.aberta * (3 - 2 * this.aberta);
    this.bracos.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * k * 1.42; });
    for (const l of this.coral) l.visible = this.aberta < 0.35;
    for (const l of this.verde) l.visible = this.aberta >= 0.35;
  }
  update(dt: number, perto: boolean): void {
    const antes = this.aberta;
    this.aberta = Math.max(0, Math.min(1, this.aberta + (perto ? 1 : -1) * dt * 0.85));
    if (antes !== this.aberta) this.por();
  }
}

// ================================================================== as coberturas

/** a COBERTURA DE ASA: uma asa branca com o forro de madeira em cima de `vagas` vagas de 2,9 m, presa por trás (o `−Z`) */
export const COBERTURA = { vaga: 2.9, funda: 5.2 } as const;

/**
 * A CHAPA DE CIMA DA ASA: é ela que a câmera do jogo vê. As emendas, os flapes, as células solares, a faixa da companhia nas
 * pontas e o aviso que toda asa de verdade tem.
 */
function chapaDaAsa(L: number, F: number, vagas: number): THREE.CanvasTexture {
  const k = 112;
  return texturaDePlaca(`aero-chapa-da-asa:${vagas}`, Math.round(L * k), Math.round(F * k), (c, w, h) => {
    const m = (v: number): number => v * k, linha = (x0: number, y0: number, x1: number, y1: number, cor: string, grossa: number): void => { c.strokeStyle = cor; c.lineWidth = grossa; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    const rnd = sorteio(41), tons = Math.round(L / 1.45);
    for (let i = 0; i < tons; i++) { c.fillStyle = `rgba(70,96,110,${0.015 + rnd() * 0.035})`; c.fillRect(i * w / tons, 0, w / tons, h); }
    // (em cima do desenho é o bordo de fuga; embaixo, o de ataque, que é a frente)
    const fuga = m(0.18), flape = m(1.42), longarina = h - m(0.78);
    for (let i = 1; i < tons; i++) linha(i * w / tons, flape, i * w / tons, h, 'rgba(46,66,80,0.26)', 2.5);
    linha(0, longarina, w, longarina, 'rgba(46,66,80,0.3)', 3); linha(0, flape, w, flape, 'rgba(46,66,80,0.5)', 4);
    c.fillStyle = 'rgba(60,84,98,0.07)'; c.fillRect(0, longarina, w, h - longarina);
    // os flapes, com o recorte e o aviso
    for (let i = 0; i < vagas; i++) {
      const x = w / 2 + (i - (vagas - 1) / 2) * m(COBERTURA.vaga), meia = m(COBERTURA.vaga / 2 - 0.09);
      c.strokeStyle = 'rgba(46,66,80,0.42)'; c.lineWidth = 3.5; c.strokeRect(x - meia, fuga, meia * 2, flape - fuga - m(0.07));
      c.fillStyle = 'rgba(60,84,98,0.05)'; c.fillRect(x - meia, fuga, meia * 2, flape - fuga - m(0.07));
      c.fillStyle = hex(P.aeroCoral); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, 'NÃO PISE', x, m(0.76), m(0.25), m(2), 900);
      // as células solares: seis por quatro, de cantinho cortado, no caixilho de alumínio
      const px = x - m(1.2), py = flape + m(0.2), pw = m(2.4), ph = longarina - py - m(0.2), nx = 6, ny = 4;
      c.fillStyle = '#c7d0d5'; c.fillRect(px - 6, py - 6, pw + 12, ph + 12);
      const azul = c.createLinearGradient(px, py, px + pw, py + ph); azul.addColorStop(0, '#1d3f63'); azul.addColorStop(0.5, '#28557d'); azul.addColorStop(1, '#1b3a5c');
      c.fillStyle = '#7f97a8'; c.fillRect(px, py, pw, ph); c.fillStyle = azul;
      const cw = pw / nx, ch = ph / ny, q = 7;
      for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) {
        const x0 = px + a * cw + 2, y0 = py + b * ch + 2, x1 = x0 + cw - 4, y1 = y0 + ch - 4;
        c.beginPath(); c.moveTo(x0 + q, y0); c.lineTo(x1 - q, y0); c.lineTo(x1, y0 + q); c.lineTo(x1, y1 - q); c.lineTo(x1 - q, y1); c.lineTo(x0 + q, y1); c.lineTo(x0, y1 - q); c.lineTo(x0, y0 + q); c.fill();
      }
      c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); c.fillStyle = 'rgba(190,226,255,0.16)';
      c.beginPath(); c.moveTo(px + pw * 0.2, py + ph); c.lineTo(px + pw * 0.62, py); c.lineTo(px + pw * 0.84, py); c.lineTo(px + pw * 0.42, py + ph); c.fill(); c.restore();
    }
    // a faixa da companhia nas duas pontas
    for (const s of [0, 1]) { const x = (d: number, l: number): number => s ? w - m(d) - m(l) : m(d); c.fillStyle = hex(P.aeroMarca); c.fillRect(x(0.12, 0.3), 0, m(0.3), h); c.fillStyle = hex(P.aeroCoral); c.fillRect(x(0.47, 0.06), 0, m(0.06), h); }
  });
}

export function coberturaDeAsa(vagas = 2): THREE.Group {
  const g = new THREE.Group(), L = vagas * COBERTURA.vaga, F = COBERTURA.funda, cima = new V(0, 1, 0);
  const n = 4 + vagas * 2, pele: Array<{ o: THREE.Vector3; corda: number; grossura: number }> = [];
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, x = u * (L / 2 + 0.22), k = 1 - Math.abs(u) ** 3; pele.push({ o: new V(x, 3.04 + 0.2 * u * u, F / 2 - 0.35 * (1 - k)), corda: F - 0.2 - 0.7 * (1 - k), grossura: 0.2 + 0.24 * k }); }
  // (a face de cima lê a chapa em metros; a de baixo e as beiras, um pedaço branco dela)
  const pano = asa(pele, cima), pos = pano.attributes.position, nor = pano.attributes.normal, uv = pano.attributes.uv, meia = L / 2 + 0.22;
  for (let i = 0; i < pos.count; i += 3) {
    const deCima = nor.getY(i) + nor.getY(i + 1) + nor.getY(i + 2) > 1.2;
    for (let j = i; j < i + 3; j++) uv.setXY(j, deCima ? (pos.getX(j) + meia) / (meia * 2) : 0.004, deCima ? 1 - (pos.getZ(j) + F / 2) / F : 0.5);
  }
  por(g, pano, toon(P.aeroAco, { mapa: chapaDaAsa(meia * 2, F, vagas) }));
  // o forro ripado, um dedo abaixo da pele, e o fio de luz correndo na beira
  const forro = comTextura(new THREE.BoxGeometry(L - 0.5, 0.03, F - 1.5), ripado(0.6), P.aeroRipado);
  forro.position.set(0, 2.86, -0.1);
  g.add(forro);
  semSombra(por(g, new THREE.BoxGeometry(L - 0.5, 0.03, 0.05), LUZ(), 0, 2.86, F / 2 - 0.82));
  // os braços: um galho que nasce atrás, sobe e se abre embaixo da asa
  for (let i = 0; i < vagas; i++) {
    const x = (i - (vagas - 1) / 2) * COBERTURA.vaga;
    por(g, tubo([new V(x, 0, -F / 2 + 0.05), new V(x, 1.4, -F / 2 - 0.12), new V(x, 2.45, -F / 2 + 0.5), new V(x, 2.92, -F / 2 + 1.7), new V(x, 2.98, 0.4)], 0.095, 26, 10), P.aeroAco);
    haste(g, P.aeroGranitoEscuro, 0.2, 0.1, x, 0, -F / 2 + 0.05, 18);
  }
  return pronta(g, 'cobertura-de-asa');
}

/** o contorno do coração, em volta do zero, com `t` de largura (a ponta para `−y`) */
export function contornoDoCoracao(t: number): THREE.Shape | THREE.Path {
  const s = new THREE.Path();
  s.moveTo(0, -0.5 * t);
  s.bezierCurveTo(-0.15 * t, -0.3 * t, -0.5 * t, -0.05 * t, -0.5 * t, 0.18 * t);
  s.bezierCurveTo(-0.5 * t, 0.42 * t, -0.22 * t, 0.52 * t, 0, 0.3 * t);
  s.bezierCurveTo(0.22 * t, 0.52 * t, 0.5 * t, 0.42 * t, 0.5 * t, 0.18 * t);
  s.bezierCurveTo(0.5 * t, -0.05 * t, 0.15 * t, -0.3 * t, 0, -0.5 * t);
  return s;
}

/**
 * A COBERTURA DO CORAÇÃO: a laje branca da vaga do Bebito, com um coração recortado de lado a lado. O sol passa por ele de
 * verdade e desenha um coração de luz no chão. `alto` é a altura da laje e `furo` o `z` do meio do coração.
 */
export const COBERTURA_DO_CORACAO = { alto: 4.0, furo: 1.75, tamanho: 1.7 } as const;
export function coberturaDoCoracao(): THREE.Group {
  const g = new THREE.Group(), { alto, furo, tamanho } = COBERTURA_DO_CORACAO, L = 1.5, F = 2.85, q = 0.5;
  // (a forma nasce de pé e deita: o `y` dela vira o `−z`)
  const s = new THREE.Shape();
  s.moveTo(-L + q, -F); s.lineTo(L - q, -F); s.quadraticCurveTo(L, -F, L, -F + q); s.lineTo(L, F - q); s.quadraticCurveTo(L, F, L - q, F); s.lineTo(-L + q, F); s.quadraticCurveTo(-L, F, -L, F - q); s.lineTo(-L, -F + q); s.quadraticCurveTo(-L, -F, -L + q, -F);
  const coracao = contornoDoCoracao(tamanho), pts = coracao.getPoints(12).map((p) => new THREE.Vector2(p.x, p.y - furo));
  s.holes.push(new THREE.Path(pts));
  const laje = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 12 }).rotateX(-Math.PI / 2);
  por(g, laje, P.aeroAco, 0, alto, 0);
  // o forro ripado, com o mesmo coração (aqui a forma deita para o outro lado: o `y` dela já é o `z`)
  const f = new THREE.Shape(), l = L - 0.13, c = F - 0.13, r = q - 0.08;
  f.moveTo(-l + r, -c); f.lineTo(l - r, -c); f.quadraticCurveTo(l, -c, l, -c + r); f.lineTo(l, c - r); f.quadraticCurveTo(l, c, l - r, c); f.lineTo(-l + r, c); f.quadraticCurveTo(-l, c, -l, c - r); f.lineTo(-l, -c + r); f.quadraticCurveTo(-l, -c, -l + r, -c);
  f.holes.push(new THREE.Path(pts.map((p) => new THREE.Vector2(p.x * 1.02, furo + (-p.y - furo) * 1.02))));
  por(g, new THREE.ShapeGeometry(f, 12).rotateX(Math.PI / 2), toon(P.aeroRipado, { mapa: ripado(0.6) }), 0, alto - 0.036, 0);
  // a beira do coração, em coral, com o fio de luz
  const volta = pts.map((p) => new V(p.x, alto + 0.16, -p.y));
  const curva = new THREE.CatmullRomCurve3(volta.slice(0, -1), true, 'catmullrom', 0.2);
  por(g, new THREE.TubeGeometry(curva, 90, 0.055, 8, true), P.aeroCoral);
  semSombra(por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(volta.slice(0, -1).map((p) => p.clone().setY(alto - 0.05)), true, 'catmullrom', 0.2), 80, 0.03, 6, true), toon(P.aeroCoral, { glow: 0.8 })));
  // o braço: sai do canteiro, lá na frente do carro, e se abre em dois embaixo da laje
  for (const k of [-1, 1]) por(g, tubo([new V(k * 0.1, 0, -F - 0.35), new V(k * 0.12, 1.7, -F - 0.62), new V(k * 0.34, 3.1, -F - 0.1), new V(k * 0.78, 3.86, -F + 1.1), new V(k * 0.98, 3.98, -0.2), new V(k * 1.0, 3.98, 1.0)], 0.085, 34, 10), P.aeroAco);
  haste(g, P.aeroGranitoEscuro, 0.3, 0.1, 0, 0, -F - 0.35, 20);
  return pronta(g, 'cobertura-do-coracao');
}

// ================================================================== o deque do mirante

/**
 * A ROSA DOS VENTOS embutida na madeira do deque: um disco de granito claro com a estrela de oito pontas nas cores da companhia
 * e um coração no meio. É decalque (deitado no chão, a cena dá o `renderOrder`); o norte aponta para `−Z`.
 */
export function rosaDosVentos(raio = 1.3): THREE.Mesh {
  const mapa = texturaDePlaca('aero-rosa-dos-ventos', 1024, 1024, (c, w) => {
    const R = w / 2, rnd = sorteio(8), giro = Math.PI / 4;
    c.translate(R, R);
    c.fillStyle = '#f3f0e8'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    for (let i = 0; i < 900; i++) { const a = rnd() * 7, d = Math.sqrt(rnd()) * R; c.fillStyle = `rgba(${rnd() > 0.5 ? '120,112,100' : '255,255,255'},0.22)`; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 3 + rnd() * 4, 3 + rnd() * 3); }
    const anel = (r: number, g: number, cor: string): void => { c.strokeStyle = cor; c.lineWidth = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
    anel(R - 14, 28, hex(P.aeroMarca)); anel(R - 46, 5, hex(P.aeroCoral)); anel(R - 178, 4, '#b9b3a4');
    for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, grande = i % 9 === 0; c.strokeStyle = grande ? hex(P.aeroMarca) : '#b9b3a4'; c.lineWidth = grande ? 8 : 4; c.beginPath(); c.moveTo(Math.sin(a) * (R - 58), -Math.cos(a) * (R - 58)); c.lineTo(Math.sin(a) * (R - (grande ? 88 : 74)), -Math.cos(a) * (R - (grande ? 88 : 74))); c.stroke(); }
    // a estrela: cada ponta tem um lado claro e um escuro, como pedra cortada
    const ponta = (a: number, comprida: number, larga: number, claro: string, escuro: string): void => { for (const s of [-1, 1]) { c.save(); c.rotate(a); c.fillStyle = s < 0 ? claro : escuro; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * larga * Math.SQRT1_2, -larga * Math.SQRT1_2); c.lineTo(0, -comprida); c.fill(); c.restore(); } };
    for (let i = 0; i < 4; i++) ponta(giro + i * Math.PI / 2, R - 236, 78, '#d8d2c4', '#a9a292');
    for (let i = 1; i < 4; i++) ponta(i * Math.PI / 2, R - 186, 104, '#3f98ac', hex(P.aeroMarca));
    ponta(0, R - 186, 104, '#ffa392', hex(P.aeroCoral));
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 54, 0, 7); c.fill(); anel(54, 7, hex(P.aeroMarca));
    c.fillStyle = hex(P.aeroCoral); c.beginPath(); c.moveTo(0, 32); c.bezierCurveTo(-54, -4, -30, -44, 0, -18); c.bezierCurveTo(30, -44, 54, -4, 0, 32); c.fill();
    c.fillStyle = hex(P.aeroMarca); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [t, x, y] of [['N', 0, -1], ['L', 1, 0], ['S', 0, 1], ['O', -1, 0]] as const) { c.font = '900 78px Nunito, Arial, sans-serif'; c.fillText(t, x * (R - 132), y * (R - 132)); }
  });
  const m = new THREE.Mesh(new THREE.CircleGeometry(raio, 56).rotateX(-Math.PI / 2), toon(0xffffff, { decal: true, mapa }));
  m.userData.semSombra = true;
  return m;
}

/** a JARDINEIRA comprida de granito, com o fio de luz no pé; o que se planta nela nasce em `JARDINEIRA.terra` */
export const JARDINEIRA = { alto: 0.46, terra: 0.4 } as const;
export function jardineira(l: number, p: number): THREE.Group {
  const g = new THREE.Group(), { alto, terra } = JARDINEIRA, pedra = granitoDoSaguao(2.4);
  for (const [w, d, x, z] of [[l, 0.12, 0, p / 2 - 0.06], [l, 0.12, 0, -p / 2 + 0.06], [0.12, p - 0.22, l / 2 - 0.06, 0], [0.12, p - 0.22, -l / 2 + 0.06, 0]] as const) { const m = comTextura(caixa(w, alto, d, 0.03), pedra, P.aeroGranito); m.position.set(x, alto / 2, z); g.add(m); }
  por(g, new THREE.BoxGeometry(l - 0.2, 0.05, p - 0.2), P.aeroTerra, 0, terra - 0.025, 0);
  semSombra(por(g, new THREE.BoxGeometry(l - 0.1, 0.026, 0.024), LUZ(), 0, 0.055, p / 2 + 0.004));
  return pronta(g, 'jardineira');
}

// ================================================================== o manobrista, o caixa e a recarga

/** o PÚLPITO DO MANOBRISTA: o ombrelone, o balcãozinho com o quadro de chaves, a campainha e o aviso (ele não está) */
export function pulpitoDoManobrista(): THREE.Group {
  const g = new THREE.Group();
  const corpo = comTextura(caixa(1.05, 1.0, 0.52, 0.05, 3), ripado(0.6), P.aeroRipado);
  corpo.position.y = 0.55;
  g.add(corpo);
  por(g, caixa(1.12, 0.1, 0.58, 0.03, 1), P.aeroGrafite, 0, 0.05, 0);
  por(g, caixa(1.2, 0.07, 0.68, 0.03, 2), P.aeroAco, 0, 1.08, 0.01);
  semSombra(por(g, new THREE.BoxGeometry(1.0, 0.025, 0.03), LUZ(), 0, 1.02, 0.262));
  por(g, new THREE.PlaneGeometry(0.72, 0.52), toon(0xffffff, { mapa: texturaDePlaca('aero-manobrista', 576, 416, (c, w, h) => {
    c.fillStyle = hex(P.aeroMarca); c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 5; c.strokeRect(16, 16, w - 32, h - 32);
    // a chave com asas
    c.save(); c.translate(w / 2, h * 0.4); c.fillStyle = '#ffffff'; c.strokeStyle = '#ffffff';
    c.lineWidth = 20; c.beginPath(); c.arc(-46, 0, 34, 0, 7); c.stroke(); c.fillRect(-14, -10, 118, 20); c.fillRect(66, 0, 16, 34); c.fillRect(92, 0, 16, 26);
    c.fillStyle = hex(P.aeroCoral); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-4, s * 14); c.quadraticCurveTo(30, s * 96, 124, s * 92); c.quadraticCurveTo(70, s * 66, 60, s * 14); c.fill(); }
    c.restore();
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, 'MANOBRISTA', w / 2, h * 0.82, 62, w - 60, 900);
  }) }), 0, 0.56, 0.264);
  // a campainha de balcão e o aviso em pé
  por(g, new THREE.CylinderGeometry(0.075, 0.082, 0.02, 24), P.aeroGrafite, 0.36, 1.125, 0.1);
  const sino = semSombra(por(g, new THREE.SphereGeometry(0.066, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), polido(P.aeroPlaca, { brilho: 0.6 }), 0.36, 1.135, 0.1));
  sino.name = 'campainha';
  por(g, new THREE.CylinderGeometry(0.01, 0.01, 0.03, 8), P.aeroAluminio, 0.36, 1.21, 0.1);
  const aviso = new THREE.Group();
  aviso.position.set(-0.2, 1.115, 0.06); aviso.rotation.y = 0.12;
  for (const k of [1, -1]) {
    const f = por(aviso, caixa(0.52, 0.36, 0.012, 0.01, 1), 0xfffdf6, 0, 0.17, k * 0.052);
    f.rotation.x = -k * 0.28;
    if (k > 0) { const t = por(aviso, new THREE.PlaneGeometry(0.49, 0.33), toon(0xffffff, { mapa: texturaDePlaca('aero-volto-ja', 490, 330, (c, w, h) => {
      c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = hex(P.aeroCoral); c.fillRect(0, 0, w, 96); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#ffffff'; escrever(c, 'VOLTO JÁ', w / 2, 52, 66, w - 40, 900);
      c.fillStyle = hex(P.aeroCourino); escrever(c, 'fui manobrar', w / 2, 168, 58, w - 30, 800); escrever(c, 'um avião', w / 2, 248, 70, w - 30, 900);
    }) }), 0, 0.17, 0.0595); t.rotation.x = -0.28; }
  }
  g.add(aviso);
  // o quadro das chaves, atrás do balcão
  const quadro = comTextura(caixa(1.0, 0.62, 0.05, 0.02, 2), veioDeMadeira(), P.aeroRipadoEscuro);
  quadro.position.set(0, 1.52, -0.5);
  g.add(quadro);
  for (const x of [-0.42, 0.42]) haste(g, P.aeroGrafite, 0.022, 1.25, x, 0, -0.52, 10);
  for (let l = 0; l < 2; l++) for (let c = 0; c < 6; c++) {
    const x = -0.38 + c * 0.152, y = 1.68 - l * 0.26;
    por(g, new THREE.SphereGeometry(0.012, 8, 6), P.aeroPlaca, x, y, -0.465);
    if ((c * 3 + l * 5) % 7 === 0) continue; // (umas vagas do quadro estão vazias)
    por(g, new THREE.TorusGeometry(0.026, 0.006, 6, 14), P.aeroAluminio, x, y - 0.034, -0.462);
    por(g, caixa(0.02, 0.075, 0.01, 0.004, 1), P.aeroAluminio, x + 0.004, y - 0.09, -0.462);
    por(g, caixa(0.045, 0.06, 0.012, 0.01, 1), [P.aeroCoral, P.aeroMarcaClara, P.aeroPlaca][(c + l) % 3], x - 0.018, y - 0.088, -0.455);
  }
  // o ombrelone branco e verde-azulado
  haste(g, P.aeroAluminio, 0.03, 2.75, 0.74, 0, -0.34, 12);
  haste(g, P.aeroGranitoEscuro, 0.24, 0.09, 0.74, 0, -0.34, 20);
  const gomos: THREE.BufferGeometry[][] = [[], []], raio = 1.45;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8, b = a + Math.PI / 4;
    const t = new V(0, 0.5, 0), p = new V(Math.cos(a) * raio, 0, Math.sin(a) * raio), q = new V(Math.cos(b) * raio, 0, Math.sin(b) * raio), m = p.clone().lerp(q, 0.5).setY(0.02), mm = t.clone().lerp(m, 0.55).setY(0.2);
    const geo = new THREE.BufferGeometry(), v = [t, mm, p, t, q, mm, p, mm, m, m, mm, q];
    const f = [p, m, p.clone().setY(-0.17), m, m.clone().setY(-0.12), p.clone().setY(-0.17), m, q, m.clone().setY(-0.12), q, q.clone().setY(-0.17), m.clone().setY(-0.12)];
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...v, ...f].flatMap((k) => [k.x, k.y, k.z]), 3));
    geo.computeVertexNormals();
    gomos[i % 2].push(geo);
  }
  gomos.forEach((l, i) => { const m = new THREE.Mesh(juntas(l), toon(i ? P.aeroMarca : P.aeroAco, { doubleSide: true })); m.position.set(0.74, 2.5, -0.34); g.add(m); });
  por(g, new THREE.SphereGeometry(0.05, 12, 9), P.aeroCoral, 0.74, 3.04, -0.34);
  return pronta(g, 'pulpito-do-manobrista');
}

/** o CAIXA DO ESTACIONAMENTO: cobra um sorriso. `pagar(true)` troca a tela para o recibo */
export class CaixaDoSorriso {
  readonly group = new THREE.Group();
  private readonly cobra: THREE.Mesh;
  private readonly recibo: THREE.Mesh;
  constructor() {
    const g = this.group;
    por(g, caixa(0.66, 1.86, 0.2, 0.09, 4), P.aeroAco, 0, 0.95, 0);
    por(g, caixa(0.8, 0.07, 0.42, 0.03, 2), P.aeroGranitoEscuro, 0, 0.035, 0);
    por(g, caixa(0.665, 0.05, 0.205, 0.02, 1), P.aeroMarca, 0, 0.42, 0);
    for (const s of [-1, 1]) semSombra(por(g, new THREE.BoxGeometry(0.014, 1.5, 0.03), LUZ(), s * 0.332, 1.0, 0.0));
    const quadro = (chave: string, pago: boolean): THREE.CanvasTexture => texturaDePlaca(chave, 480, 720, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pago ? '#0f7a62' : hex(P.aeroTela)); gr.addColorStop(1, pago ? '#0c5a57' : '#123c57');
      c.fillStyle = gr; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
      const rosto = (r: number, y: number, aberto: boolean): void => { c.fillStyle = hex(P.aeroPlaca); c.beginPath(); c.arc(w / 2, y, r, 0, 7); c.fill(); c.fillStyle = hex(P.aeroCourino); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * r * 0.36, y - r * 0.2, r * 0.1, r * 0.16, 0, 0, 7); c.fill(); } c.lineWidth = r * 0.11; c.lineCap = 'round'; c.strokeStyle = hex(P.aeroCourino); c.beginPath(); c.arc(w / 2, y + r * 0.02, r * 0.55, 0.35, Math.PI - 0.35); c.stroke(); if (aberto) { c.fillStyle = 'rgba(255,122,102,0.55)'; for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s * r * 0.62, y + r * 0.2, r * 0.17, 0, 7); c.fill(); } } };
      if (pago) {
        rosto(104, 190, true); c.fillStyle = '#ffffff'; escrever(c, 'PAGO', w / 2, 380, 120, w - 60, 900); c.fillStyle = '#c9f7e2'; escrever(c, 'sorriso aprovado', w / 2, 470, 46, w - 50, 700);
        c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(40, 540); c.lineTo(w - 40, 540); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffffff'; escrever(c, 'troco: 2 beijos', w / 2, 610, 50, w - 50, 800);
      } else {
        c.fillStyle = hex(P.aeroTelaClara); escrever(c, 'VALOR DA ESTADIA', w / 2, 90, 44, w - 50, 800); c.fillStyle = '#ffffff'; escrever(c, '1', w / 2 - 6, 250, 250, w, 900); escrever(c, 'SORRISO', w / 2, 408, 92, w - 50, 900); rosto(70, 548, false); c.fillStyle = 'rgba(255,255,255,0.75)'; escrever(c, 'olhe para a câmera', w / 2, 670, 38, w - 40, 700);
      }
    });
    const tela = (m: THREE.CanvasTexture, nome: string): THREE.Mesh => { const t = semSombra(por(g, new THREE.PlaneGeometry(0.52, 0.78), telaAcesa(m), 0, 1.27, 0.103)); t.name = nome; return t; };
    this.cobra = tela(quadro('aero-caixa-do-sorriso', false), 'tela-cobra');
    this.recibo = tela(quadro('aero-caixa-do-sorriso:pago', true), 'tela-pago');
    // a camerazinha em cima da tela
    por(g, new THREE.CylinderGeometry(0.032, 0.032, 0.02, 20).rotateX(Math.PI / 2), P.aeroPreto, 0, 1.755, 0.105);
    semSombra(por(g, new THREE.SphereGeometry(0.014, 10, 8), toon(P.aeroTelaClara, { glow: 0.6 }), 0, 1.755, 0.116));
    por(g, caixa(0.3, 0.03, 0.03, 0.012, 1), P.aeroGrafite, 0, 0.72, 0.1);
    pronta(g, 'caixa-do-sorriso');
    this.pagar(false);
  }
  pagar(sim: boolean): void { this.cobra.visible = !sim; this.recibo.visible = sim; }
}

/** o PONTO DE RECARGA dos elétricos: a coluna fina, o anel verde e o cabo enrolado */
export function pontoDeRecarga(): THREE.Group {
  const g = new THREE.Group();
  por(g, caixa(0.34, 1.32, 0.18, 0.07, 4), P.aeroAco, 0, 0.67, 0);
  por(g, caixa(0.42, 0.05, 0.26, 0.02, 1), P.aeroGranitoEscuro, 0, 0.025, 0);
  semSombra(por(g, new THREE.TorusGeometry(0.075, 0.014, 8, 26), toon(P.aeroLuzVerde, { glow: 0.95 }), 0, 1.1, 0.095));
  const raio = new THREE.Shape(); raio.moveTo(0.012, 0.05); raio.lineTo(-0.028, -0.008); raio.lineTo(-0.003, -0.008); raio.lineTo(-0.012, -0.05); raio.lineTo(0.028, 0.01); raio.lineTo(0.003, 0.01); raio.closePath();
  semSombra(por(g, new THREE.ShapeGeometry(raio), toon(P.aeroLuzVerde, { glow: 0.95 }), 0, 1.1, 0.0925));
  por(g, tubo([new V(0.17, 0.92, 0.02), new V(0.3, 0.7, 0.06), new V(0.27, 0.34, 0.08), new V(0.05, 0.22, 0.13), new V(-0.13, 0.4, 0.13), new V(-0.1, 0.68, 0.12)], 0.017, 26, 7), P.aeroGrafite);
  por(g, caixa(0.07, 0.17, 0.07, 0.025, 2), P.aeroGrafite, -0.1, 0.76, 0.12);
  return pronta(g, 'ponto-de-recarga');
}

// ================================================================== a pausa: o banco, a luneta e as floreiras

/** o BANCO DO MIRANTE: o assento de madeira em curva, pousado em dois blocos de granito. Quem senta olha para `+Z` */
export const BANCO_DO_MIRANTE = { assento: 0.47, largura: 2.7 } as const;
export function bancoDoMirante(): THREE.Group {
  const g = new THREE.Group(), L = BANCO_DO_MIRANTE.largura;
  for (const s of [-1, 1]) { const b = comTextura(caixa(0.36, 0.38, 0.5, 0.05, 2), granitoDoSaguao(2.4), P.aeroGranitoEscuro); b.position.set(s * (L / 2 - 0.42), 0.19, 0); g.add(b); }
  for (let i = 0; i < 6; i++) { const r = comTextura(caixa(L, 0.05, 0.075, 0.018, 1), veioDeMadeira(), P.aeroRipado); r.position.set(0, 0.42 + (i === 5 ? -0.012 : 0), -0.23 + i * 0.092); if (i === 5) r.rotation.x = 0.35; g.add(r); }
  for (let i = 0; i < 4; i++) { const r = comTextura(caixa(L, 0.075, 0.04, 0.016, 1), veioDeMadeira(), P.aeroRipado); r.position.set(0, 0.58 + i * 0.105, -0.29 - i * 0.022); r.rotation.x = -0.2; g.add(r); }
  for (const s of [-1, 0, 1]) por(g, tubo([new V(s * (L / 2 - 0.42), 0.36, 0.16), new V(s * (L / 2 - 0.42), 0.38, -0.18), new V(s * (L / 2 - 0.42), 0.52, -0.31), new V(s * (L / 2 - 0.42), 0.96, -0.41)], 0.02, 18, 7), P.aeroAluminio);
  semSombra(por(g, new THREE.BoxGeometry(L - 1.2, 0.025, 0.025), LUZ(), 0, 0.36, 0.12));
  return pronta(g, 'banco-do-mirante');
}

/** a LUNETA do mirante: a cabeça de dois canos num pé de ferro. Ela olha para `+Z` (a cabeça tem nome: gira) */
export function lunetaDoMirante(): THREE.Group {
  const g = new THREE.Group();
  por(g, torneado([[0.001, 0], [0.24, 0], [0.24, 0.05], [0.12, 0.09], [0.055, 0.2], [0.05, 0.9], [0.075, 0.98], [0.075, 1.02], [0.001, 1.02]], 26), P.aeroMarca);
  const c = new THREE.Group();
  c.name = 'cabeca-da-luneta';
  c.position.y = 1.16;
  por(c, caixa(0.3, 0.24, 0.32, 0.09, 4), P.aeroMarca, 0, 0, 0);
  por(c, caixa(0.06, 0.2, 0.1, 0.03, 2), P.aeroAluminio, 0, -0.14, 0);
  for (const s of [-1, 1]) {
    rolo(c, P.aeroMarca, 0.062, 0.2, 'z', s * 0.078, 0.01, 0.23, 18);
    rolo(c, P.aeroAluminio, 0.069, 0.035, 'z', s * 0.078, 0.01, 0.325, 18);
    por(c, new THREE.CircleGeometry(0.052, 18), polido(P.aeroTela, { brilho: 0.7 }), s * 0.078, 0.01, 0.3435);
    rolo(c, P.aeroGrafite, 0.04, 0.07, 'z', s * 0.062, 0.01, -0.18, 14);
  }
  por(c, new THREE.CircleGeometry(0.05, 20), P.aeroPlaca, 0.1512, 0, 0).rotation.y = Math.PI / 2;
  g.add(c);
  return pronta(g, 'luneta-do-mirante');
}

/** a FLOREIRA REDONDA: o vaso branco de borda larga com uma bola de buxo em cima da outra */
export function floreiraRedonda(alta = true): THREE.Group {
  const g = new THREE.Group();
  por(g, torneado([[0.001, 0.02], [0.3, 0.02], [0.33, 0.05], [0.44, 0.52], [0.47, 0.56], [0.47, 0.6], [0.4, 0.6], [0.385, 0.54], [0.001, 0.54]], 32), P.aeroVasoBranco);
  por(g, new THREE.CylinderGeometry(0.29, 0.31, 0.04, 26), P.aeroGrafite, 0, 0.02, 0);
  por(g, new THREE.CylinderGeometry(0.382, 0.382, 0.02, 26), P.aeroTerra, 0, 0.545, 0);
  const baixo = bolaAparada(0.37);
  baixo.position.y = 0.78;
  g.add(baixo);
  if (alta) {
    haste(g, P.aeroRipadoEscuro, 0.03, 0.5, 0, 0.95, 0, 8);
    const cima = bolaAparada(0.25);
    cima.position.y = 1.5;
    g.add(cima);
  }
  return pronta(g, 'floreira-redonda');
}

/** o POSTE DO LOTE: uma pena de aço fina, com a luz por baixo (baixo: 3,1 m, não tapa ninguém) */
export function posteDoLote(): THREE.Group {
  const g = new THREE.Group();
  haste(g, P.aeroGranitoEscuro, 0.13, 0.08, 0, 0, 0, 18);
  por(g, tubo([new V(0, 0.05, 0), new V(0, 1.8, -0.02), new V(0, 2.75, 0.12), new V(0, 3.1, 0.62), new V(0, 3.08, 1.15)], 0.042, 26, 9), P.aeroAco);
  por(g, caixa(0.2, 0.05, 0.62, 0.022, 2), P.aeroAco, 0, 3.08, 0.98);
  semSombra(por(g, caixa(0.14, 0.02, 0.52, 0.008, 1), LUZ(1), 0, 3.052, 0.98));
  const h = haloDeLampada(0.9, P.aeroLuzQuente, 0.4);
  h.position.set(0, 3.0, 0.98);
  h.userData.semSombra = true;
  g.add(h);
  const p = pocaDeLuz(1.6, P.aeroLuzQuente, 0.16);
  p.position.set(0, 0.03, 0.98);
  g.add(p);
  return pronta(g, 'poste-do-lote');
}

/** a placa em pé da VAGA: um totem fininho com o ícone e o nome (a do Bebito, a do CEO) */
export function placaDaVaga(titulo: string, linha: string, cor: number, desenho: 'coracao' | 'pata' | 'raio'): THREE.Group {
  const g = new THREE.Group();
  por(g, caixa(0.42, 1.12, 0.07, 0.03, 3), P.aeroAco, 0, 0.58, 0);
  por(g, caixa(0.48, 0.04, 0.2, 0.015, 1), P.aeroGranitoEscuro, 0, 0.02, 0);
  por(g, new THREE.PlaneGeometry(0.36, 0.9), toon(0xffffff, { mapa: texturaDePlaca(`aero-vaga:${titulo}`, 288, 720, (c, w, h) => {
    c.fillStyle = hex(cor); c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (desenho === 'coracao') { c.save(); c.translate(w / 2, 170); c.scale(1.5, 1.5); c.beginPath(); c.moveTo(0, 58); c.bezierCurveTo(-88, 0, -58, -66, 0, -26); c.bezierCurveTo(58, -66, 88, 0, 0, 58); c.fill(); c.restore(); }
    else if (desenho === 'pata') patinha(c, w / 2, 180, 170, '#ffffff');
    else { c.beginPath(); c.moveTo(w * 0.58, 70); c.lineTo(w * 0.28, 200); c.lineTo(w * 0.47, 200); c.lineTo(w * 0.4, 300); c.lineTo(w * 0.72, 160); c.lineTo(w * 0.53, 160); c.closePath(); c.fill(); }
    titulo.split('|').forEach((t, i) => escrever(c, t, w / 2, 400 + i * 78, 72, w - 36, 900));
    c.fillStyle = 'rgba(255,255,255,0.85)'; escrever(c, linha, w / 2, h - 80, 40, w - 36, 700);
  }) }), 0, 0.62, 0.0365);
  return pronta(g, 'placa-da-vaga');
}

/** o TOTEM DO ESTACIONAMENTO, na beira da avenida: o P grande, a seta para a esquerda e o recado dos dois */
export function totemDoEstacionamento(): THREE.Group {
  const g = new THREE.Group();
  por(g, caixa(1.5, 3.5, 0.24, 0.1, 4), P.aeroAco, 0, 1.78, 0);
  por(g, caixa(1.7, 0.1, 0.6, 0.03, 1), P.aeroGranitoEscuro, 0, 0.05, 0);
  por(g, new THREE.PlaneGeometry(1.32, 3.2), toon(0xffffff, { mapa: texturaDePlaca('aero-totem-do-estacionamento', 528, 1280, (c, w, h) => {
    c.fillStyle = hex(P.aeroMarca); c.fillRect(0, 0, w, h);
    c.fillStyle = hex(P.aeroCoral); c.fillRect(0, h - 26, w, 26);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.beginPath(); c.roundRect(w / 2 - 172, 70, 344, 344, 52); c.fill();
    c.fillStyle = hex(P.aeroMarca); escrever(c, 'P', w / 2, 256, 330, 300, 900);
    // a seta para a esquerda
    c.fillStyle = hex(P.aeroPlaca); c.beginPath(); c.moveTo(70, 600); c.lineTo(214, 486); c.lineTo(214, 560); c.lineTo(w - 74, 560); c.lineTo(w - 74, 640); c.lineTo(214, 640); c.lineTo(214, 714); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; escrever(c, 'Estacionamento', w / 2, 806, 84, w - 40, 900);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(60, 878, w - 120, 4);
    escrever(c, 'vaga dos bebitos', w / 2, 950, 58, w - 50, 800);
    c.save(); c.translate(w / 2, 1096); c.scale(1.25, 1.25); c.fillStyle = hex(P.aeroCoral); c.beginPath(); c.moveTo(0, 58); c.bezierCurveTo(-88, 0, -58, -66, 0, -26); c.bezierCurveTo(58, -66, 88, 0, 0, 58); c.fill(); c.restore();
  }), glow: 0.12 }), 0, 1.8, 0.1215);
  for (const s of [-1, 1]) semSombra(por(g, new THREE.BoxGeometry(0.02, 3.1, 0.04), LUZ(), s * 0.755, 1.8, 0));
  return pronta(g, 'totem-do-estacionamento');
}

/** o coração pintado no chão da vaga (com a grossura de tinta nenhuma: é decalque) */
export function coracaoNoChao(t: number, cor: number): THREE.Mesh {
  const s = new THREE.Shape(contornoDoCoracao(t).getPoints(14));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 12).rotateX(-Math.PI / 2), flat(cor, 1, true));
  m.renderOrder = 6;
  return semSombra(m);
}
