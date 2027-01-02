import * as THREE from 'three';
import { brilhoEmLote, flat, luzNoChao, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { retratoDoChaveiro, sombraDoChaveiro } from '../chaveiros';
import { ESQUISITOS } from '../chaveirosData';
import { medir, type Caixa } from '../chales/muralDeChaveiros';
import { tabua, tora, v3 } from '../chales/kit';
import { fundir, juntarCores } from '../fundir';
import { quina } from '../lojaDeRoupas';
import { por } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { gigante } from './mata';

/**
 * O QUADRO DOS ESQUISITOS (`docs/O-AVESSO.md`, §11), do lado do Cogumelão: seis tábuas que ninguém mediu, pregadas tortas em dois
 * cogumelos compridos, com 24 pregos. O que os dois têm fica pendurado, cada um no seu ângulo; o que falta é a sombra, com "???". Os
 * quatro "o que é isso?" têm molduras de ouro, também tortas. A tabuleta de cima diz que isto não é um quadro.
 *
 * As figuras são os retratos do estúdio num ATLAS só: dois desenhos por quadro. `y = 0` no chão, olhando para `+Z`.
 */
const CEL = 0.285, COLUNAS = 6, LINHAS = 4, TOPO = 1.98, FACE = 0.055, INCLINA = -0.055;
export const QUADRO = { meia: (COLUNAS * CEL) / 2, pe: TOPO - LINHAS * CEL, topo: TOPO, colisor: [1.16, 0.26] as const } as const;
interface Vaga { id: string; x: number; y: number; /** o ângulo em que ele sossega */ a: number; moldura: boolean }
const rnd = sorteio(2424);
const VAGAS: readonly Vaga[] = ESQUISITOS.map((e, i) => ({ id: e.id, x: (i % COLUNAS - (COLUNAS - 1) / 2) * CEL + (rnd() - 0.5) * 0.03, y: TOPO - Math.floor(i / COLUNAS) * CEL - 0.03 + (rnd() - 0.5) * 0.026, a: (rnd() - 0.5) * 0.42, moldura: e.raridade === 'secreta' }));

const LADO = 170, NA_LINHA = 6, ATLAS = { l: 1024, a: 704 } as const;
interface Tela { c: CanvasRenderingContext2D; textura: THREE.CanvasTexture; como: Uint8Array }
let guardada: Tela | null = null;
const css = (cor: number, a = 1): string => { const c = new THREE.Color(cor).getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; };
function tela(): Tela {
  if (guardada) return guardada; const k = document.createElement('canvas'); k.width = ATLAS.l; k.height = ATLAS.a; const textura = new THREE.CanvasTexture(k); textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 8;
  return (guardada = { c: k.getContext('2d')!, textura, como: new Uint8Array(VAGAS.length) });
}
function pintarVaga(t: Tela, i: number, tem: boolean, foto: HTMLImageElement): void {
  const [x, y, l, a, pino]: Caixa = medir(foto), { c } = t, X = (i % NA_LINHA) * LADO, Y = Math.floor(i / NA_LINHA) * LADO, folga = 4, lado = Math.max(pino - x, x + l - pino), e = Math.min((LADO - folga * 2) / a, (LADO / 2 - folga) / lado), dx = X + LADO / 2 - (pino - x) * e, dy = Y + folga;
  c.clearRect(X, Y, LADO, LADO); c.save(); c.beginPath(); c.rect(X, Y, LADO, LADO); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(foto, x, y, l, a, dx, dy, l * e, a * e);
  if (!tem) { c.globalCompositeOperation = 'source-in'; c.fillStyle = css(P.avessoEscuro, 0.72); c.fillRect(X, Y, LADO, LADO); c.globalCompositeOperation = 'source-over'; c.font = '800 44px Nunito, "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = css(P.avessoEscuro); c.fillStyle = css(P.avessoAceso); const my = Y + LADO * 0.62; c.strokeText('???', X + LADO / 2, my); c.fillText('???', X + LADO / 2, my); }
  c.restore(); t.como[i] = tem ? 2 : 1;
}
/** um papel escrito (a tabuleta e a conta) */
function papel(l: number, a: number, pintar: (c: CanvasRenderingContext2D) => void): { mapa: THREE.CanvasTexture; refaz: (f: (c: CanvasRenderingContext2D) => void) => void } {
  const k = document.createElement('canvas'); k.width = l; k.height = a; const c = k.getContext('2d')!, mapa = new THREE.CanvasTexture(k); mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 4;
  const refaz = (f: (c: CanvasRenderingContext2D) => void): void => { c.fillStyle = css(P.avessoPapel); c.fillRect(0, 0, l, a); c.fillStyle = css(P.avessoMadeira); c.textAlign = 'center'; c.textBaseline = 'middle'; f(c); mapa.needsUpdate = true; }; refaz(pintar); return { mapa, refaz };
}

export class QuadroDosEsquisitos {
  readonly group = new THREE.Group(); temos = 0;
  private readonly painel = new THREE.Group(); private readonly tem = new Uint8Array(VAGAS.length); private readonly giro = new Float32Array(VAGAS.length); private readonly rapidez = new Float32Array(VAGAS.length);
  private readonly pendurados: THREE.Mesh; private readonly sombras: THREE.Mesh; private readonly halos: THREE.InstancedMesh; private readonly t = tela(); private readonly conta: ReturnType<typeof papel>;
  private fila: number[] = []; private esperando = false; private sujas = 0; private contado = -1; private tempo = 0;
  private readonly m = new THREE.Matrix4(); private readonly cor = new THREE.Color();

  constructor() {
    const g = this.group, q = this.painel, parado = new THREE.Group(), r = sorteio(77), { meia, pe, topo } = QUADRO; g.name = 'quadro-dos-esquisitos'; g.userData.peca = 'quadro-dos-esquisitos'; g.add(q); q.rotation.z = INCLINA; q.add(parado);
    // ---------------------------------------------------------------- os dois cogumelos que seguram tudo
    [[-1, 3.3, P.avessoChapeuRosa, P.avessoAcesoRosa], [1, 3.02, P.avessoChapeuAzul, P.avessoAcesoAzul]].forEach(([s, h, chapeu, luz], i) => {
      const { corpo, lamelas } = gigante(chapeu), mat = new THREE.Matrix4().compose(v3(s * (meia + 0.19), -0.02, -0.13), new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), i * 2.6 + 0.4), v3(1.08, h, 1.08)), a = new THREE.Mesh(corpo.applyMatrix4(mat), toon(0xffffff, { corPorVertice: true })), b = new THREE.Mesh(lamelas.applyMatrix4(mat), flat(luz)); a.castShadow = a.receiveShadow = true; b.userData.semSombra = true; g.add(a, b);
    });
    // ---------------------------------------------------------------- as tábuas, cada uma de um tamanho e de um jeito
    const n = 6, h = (topo - pe + 0.12) / n, cores = [P.avessoMadeira, P.avessoPasta, P.avessoTerraSolta]; for (let i = 0; i < n; i++) tabua(parado, meia * 2 + 0.4 + (r() - 0.35) * 0.26, h - 0.012, 0.055, cores[(i * 2) % 3], (r() - 0.5) * 0.09, pe - 0.06 + h * (i + 0.5), FACE - 0.03 - (i % 2) * 0.006, [0, 0, (r() - 0.5) * 0.035]);
    for (const s of [-1, 1]) tabua(parado, 0.1, topo - pe + 0.24, 0.04, P.avessoMadeira, s * meia * 0.72, (topo + pe) / 2, -0.03, [0, 0, s * 0.05]);
    const pregos: THREE.BufferGeometry[] = []; for (const v of VAGAS) pregos.push(new THREE.CylinderGeometry(0.0085, 0.0085, 0.065, 6).rotateX(Math.PI / 2).translate(v.x, v.y, FACE + 0.03), new THREE.SphereGeometry(0.0155, 8, 6).translate(v.x, v.y, FACE + 0.066)); for (const p of pregos) por(parado, p, P.esqMetal);
    // as molduras dos quatro que ninguém sabe o que são
    for (const v of VAGAS) if (v.moldura) { const k = new THREE.Group(); k.position.set(v.x, v.y - CEL * 0.44, FACE + 0.008); k.rotation.z = v.a * 0.5; parado.add(k); const L = CEL * 0.96, A = CEL * 0.98; for (const s of [-1, 1]) { por(k, quina(0.022, A, 0.022, 0.006), P.avessoOuro, s * (L / 2 - 0.011), 0, 0); por(k, quina(L - 0.04, 0.022, 0.018, 0.005), P.avessoOuro, 0, s * (A / 2 - 0.011), 0); } }
    // ---------------------------------------------------------------- a tabuleta de cima e a conta, penduradas por cima e por baixo
    const diz = papel(512, 120, (c) => { c.font = '900 40px Nunito, "Trebuchet MS", sans-serif'; c.fillText('ISTO NÃO É UM QUADRO', 256, 64, 480); }); tabua(parado, 1.14, 0.27, 0.04, P.avessoMadeira, -0.07, topo + 0.25, 0.02, [0, 0, 0.085]); for (const x of [-0.42, 0.3]) tora(parado, v3(x, topo + 0.05, 0.0), v3(x + 0.02, topo + 0.17, 0.0), 0.012, P.esqMetal, { gomos: 5 });
    const letra = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.248), toon(0xffffff, { mapa: diz.mapa, decal: true })); letra.position.set(-0.07, topo + 0.25, 0.0425); letra.rotation.z = 0.085; letra.userData.semSombra = true;
    this.conta = papel(256, 120, () => undefined); tabua(parado, 0.44, 0.21, 0.03, P.avessoMadeira, 0.42, pe - 0.26, 0.03, [0, 0, -0.14]); for (const s of [-1, 1]) tora(parado, v3(0.42 + s * 0.14, pe - 0.05, 0.03), v3(0.42 + s * 0.16, pe - 0.17, 0.03), 0.006, P.esqMetal, { gomos: 4, semPontas: true });
    const numero = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.17), toon(0xffffff, { mapa: this.conta.mapa, decal: true })); numero.position.set(0.42, pe - 0.26, 0.0475); numero.rotation.z = -0.14; numero.userData.semSombra = true; q.add(letra, numero); fundir(juntarCores(parado));
    // ---------------------------------------------------------------- as figuras, e a luz dos dois cogumelos (pintada)
    const mat = toon(0xffffff, { mapa: this.t.textura }); mat.transparent = true; mat.alphaTest = 0.12; mat.depthWrite = false; mat.emissive = new THREE.Color(0xffffff); mat.emissiveMap = this.t.textura; mat.emissiveIntensity = 0.34;
    this.sombras = new THREE.Mesh(quadros(), mat); this.sombras.name = 'sombras-do-quadro'; this.sombras.userData.semSombra = true; this.sombras.renderOrder = 1; this.pendurados = new THREE.Mesh(quadros(), mat); this.pendurados.name = 'pendurados-do-quadro'; this.pendurados.userData.semSombra = true; this.pendurados.renderOrder = 2; q.add(this.sombras, this.pendurados);
    const poca = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), luzNoChao(0xffffff, 0.5), 2); poca.userData.semSombra = true; poca.renderOrder = 3; this.halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.8, 0.7), 2); this.halos.userData.semSombra = true; this.halos.renderOrder = 6; this.halos.boundingSphere = new THREE.Sphere(v3(0, 1.8, 0), 2.6);
    [[-1, 2.1, P.avessoAcesoRosa], [1, 1.9, P.avessoAcesoAzul]].forEach(([s, y, c], i) => { poca.setMatrixAt(i, this.m.makeScale(2.5, 1, 2.5).setPosition(s * meia, 0.03, 0.35)); poca.setColorAt(i, this.cor.setHex(c)); this.halos.setMatrixAt(i, this.m.makeScale(1.5, 1.5, 1.5).setPosition(s * (meia + 0.19), y, 0)); this.halos.setColorAt(i, this.cor.setHex(c).multiplyScalar(0.3)); }); g.add(poca, this.halos);
    for (let i = 0; i < VAGAS.length; i++) this.giro[i] = VAGAS[i].a; this.escreverTudo();
  }

  mostrar(quantos: (id: string) => number): void {
    this.temos = 0; let mudou = false; VAGAS.forEach((v, i) => { const tem = quantos(v.id) > 0 ? 1 : 0; this.temos += tem; if (tem !== this.tem[i]) { this.tem[i] = tem; mudou = true; } if (this.t.como[i] !== tem + 1 && !this.fila.includes(i)) this.fila.push(i); }); if (mudou) this.escreverTudo();
    if (this.contado !== this.temos) { this.contado = this.temos; this.conta.refaz((c) => { c.font = '900 72px Nunito, "Trebuchet MS", sans-serif'; c.fillText(`${this.temos}/${VAGAS.length}`, 128, 64); }); }
  }
  get pronto(): boolean { return !this.fila.length && !this.esperando && !this.sujas; }

  /** `a fundo`: pinta os retratos que faltam (só com os dois por perto: cada foto custa um quadro) */
  update(dt: number, perto: boolean): void {
    this.tempo += dt; if (!perto) return; this.revelar(); const pos = this.pendurados.geometry.attributes.position as THREE.BufferAttribute, H = 1 / 60;
    for (let resta = Math.min(dt, 0.1); resta > 0; resta -= H) { const h = Math.min(resta, H); for (let i = 0; i < VAGAS.length; i++) { const fora = this.giro[i] - VAGAS[i].a; this.rapidez[i] += (-38 * fora - 1.3 * this.rapidez[i]) * h; this.giro[i] += this.rapidez[i] * h; } }
    for (let i = 0; i < VAGAS.length; i++) if (this.tem[i]) this.escrever(pos, i, this.giro[i] + Math.sin(this.tempo * 1.1 + i * 2.3) * 0.05, 0.05); pos.needsUpdate = true;
  }
  /** um empurrão num (e um tico nos vizinhos), ou em todos */
  cutucar(i: number | null = null, forca = 1): void { for (let j = 0; j < VAGAS.length; j++) { const d = i === null ? 0.5 + 0.3 * Math.sin(j * 2.3) : Math.max(0, 1 - Math.hypot(VAGAS[j].x - VAGAS[i].x, VAGAS[j].y - VAGAS[i].y) / (CEL * 1.6)); this.rapidez[j] += d * d * 4 * forca * (j % 2 ? 1 : -1); } }
  vagaEm(p: THREE.Vector3): { i: number; id: string; tem: boolean; onde: THREE.Vector3 } | null {
    const l = this.painel.worldToLocal(p.clone()), i = VAGAS.findIndex((v) => Math.abs(l.x - v.x) < CEL / 2 && l.y < v.y + 0.03 && l.y > v.y - CEL + 0.02); return i < 0 ? null : { i, id: VAGAS[i].id, tem: this.tem[i] > 0, onde: this.painel.localToWorld(v3(VAGAS[i].x, VAGAS[i].y + 0.05, FACE + 0.08)) };
  }

  private escreverTudo(): void { const a = this.pendurados.geometry.attributes.position as THREE.BufferAttribute, b = this.sombras.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < VAGAS.length; i++) { this.escrever(a, i, VAGAS[i].a, 0.05, this.tem[i] ? 1 : 0); this.escrever(b, i, VAGAS[i].a, 0.008, this.tem[i] ? 0 : 1); } a.needsUpdate = b.needsUpdate = true; }
  private escrever(pos: THREE.BufferAttribute, i: number, giro: number, sai: number, e = 1): void { const v = VAGAS[i], c = Math.cos(giro), s = Math.sin(giro), m = (CEL / 2) * e, a = CEL * e; for (let k = 0; k < 4; k++) { const x = k % 2 ? m : -m, y = k < 2 ? 0.014 * e : 0.014 * e - a; pos.setXYZ(i * 4 + k, v.x + x * c - y * s, v.y + x * s + y * c, FACE + sai); } }
  private revelar(): void {
    if (this.esperando) return; const i = this.fila.shift(); if (i === undefined) { if (this.sujas) { this.sujas = 0; this.t.textura.needsUpdate = true; } return; }
    const tem = this.tem[i] > 0, foto = new Image(); this.esperando = true; foto.onload = () => { this.esperando = false; pintarVaga(this.t, i, tem, foto); if (++this.sujas >= 6) { this.sujas = 0; this.t.textura.needsUpdate = true; } }; foto.onerror = () => { this.esperando = false; }; foto.src = tem ? retratoDoChaveiro(VAGAS[i].id) : sombraDoChaveiro(VAGAS[i].id);
  }
}
function quadros(): THREE.BufferGeometry {
  const uv: number[] = [], idx: number[] = [], nor: number[] = []; VAGAS.forEach((_v, i) => { const x0 = ((i % NA_LINHA) * LADO + 1) / ATLAS.l, x1 = ((i % NA_LINHA) * LADO + LADO - 1) / ATLAS.l, y0 = 1 - (Math.floor(i / NA_LINHA) * LADO + 1) / ATLAS.a, y1 = 1 - (Math.floor(i / NA_LINHA) * LADO + LADO - 1) / ATLAS.a; uv.push(x0, y0, x1, y0, x0, y1, x1, y1); const k = i * 4; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); nor.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(VAGAS.length * 12), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(v3(0, 1.4, 0), 1.6); g.boundingBox = new THREE.Box3(v3(-1.1, 0.5, 0), v3(1.1, 2.3, 0.2)); return g;
}
