import * as THREE from 'three';
import { balaoNoAr, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { sorteio } from '../texturasDeChao';

/*
 * A TORCIDA DO CURLING (`docs/NATAL.md` §5.12): o que as irmãs trazem para o rio quando a dupla joga — a FAIXA pintada
 * à mão ("VAI, ARI E RENAN!") presa em dois cabos de vassoura de curling fincados num montinho de neve, e o BALÃO DO
 * GRITO, o "VARRE!" que sobe da cabeça de quem torce.
 *
 * A faixa é um pano que embarriga: uma malha de fatias que cai no meio (a corda puxa só as pontas de cima) e ondula
 * um tico no vento (`FaixaDaTorcida.update`). Frente e verso são duas malhas, de costas uma para a outra (um plano
 * `DoubleSide` mostraria a letra espelhada por trás). A frente olha para `+Z` (no curling, para a largada: é a câmera
 * atrás da pedra que a lê).
 */

const hex = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** as medidas da faixa (o teste e a cena usam) */
export const FAIXA = { largura: 4.3, alto: 0.6, topo: 1.98, mastro: 2.14 } as const;

/** a letra pintada: o pano azul, a barra amarela recortada, a letra branca com contorno amarelo e os enfeites */
function pinturaDaFaixa(texto: string): THREE.CanvasTexture {
  const W = 1024, H = Math.round((W * FAIXA.alto) / FAIXA.largura);
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d')!;
  const rnd = sorteio(2512);
  c.fillStyle = hex(P.gatitosAzul);
  c.fillRect(0, 0, W, H);
  // a trama do pano: riscas finas, um tico mais claras e mais escuras
  for (let y = 0; y < H; y += 3) {
    c.fillStyle = `rgba(255,255,255,${0.02 + rnd() * 0.03})`;
    c.fillRect(0, y, W, 1);
  }
  for (let x = 0; x < W; x += 4) {
    c.fillStyle = `rgba(0,0,40,${0.02 + rnd() * 0.025})`;
    c.fillRect(x, 0, 1, H);
  }
  // a barra amarela de cima e de baixo, recortada em zigue-zague (tesoura de picotar)
  c.fillStyle = hex(P.gatitosAmarelo);
  for (const [y0, dir] of [[0, 1], [H, -1]] as const) {
    c.beginPath();
    c.moveTo(0, y0);
    for (let x = 0; x <= W; x += 16) c.lineTo(x, y0 + dir * (x % 32 === 0 ? 12 : 20));
    c.lineTo(W, y0);
    c.closePath();
    c.fill();
  }
  // as costuras da barra
  c.strokeStyle = 'rgba(255,255,255,0.55)';
  c.lineWidth = 2;
  c.setLineDash([7, 6]);
  for (const y of [28, H - 28]) {
    c.beginPath();
    c.moveTo(10, y);
    c.lineTo(W - 10, y);
    c.stroke();
  }
  c.setLineDash([]);
  // os flocos de neve pintados no fundo (seis riscos cada)
  c.strokeStyle = 'rgba(255,255,255,0.5)';
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  for (const [x, y, r] of [[92, 44, 11], [160, 104, 8], [880, 46, 9], [950, 100, 12], [512, 120, 7], [300, 40, 6], [720, 118, 6]] as const) {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      c.beginPath();
      c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      c.stroke();
    }
  }
  // os dois corações nas pontas
  const coracao = (x: number, y: number, r: number): void => {
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.2, x, y - r * 0.4);
    c.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9);
    c.fill();
  };
  c.fillStyle = hex(P.bolaVermelha);
  coracao(70, H / 2 + 4, 24);
  coracao(W - 70, H / 2 + 4, 24);
  c.fillStyle = 'rgba(255,255,255,0.75)';
  coracao(62, H / 2 - 4, 6);
  coracao(W - 78, H / 2 - 4, 6);
  // a letra: grossa, um tico torta (pintada à mão), o contorno amarelo por baixo e a sombra azul-escura
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let corpo = 86;
  c.font = `900 ${corpo}px "Trebuchet MS", "Arial Rounded MT Bold", sans-serif`;
  while (c.measureText(texto).width > W - 210 && corpo > 40) {
    corpo -= 2;
    c.font = `900 ${corpo}px "Trebuchet MS", "Arial Rounded MT Bold", sans-serif`;
  }
  const letras = [...texto];
  const largura = c.measureText(texto).width;
  let x = W / 2 - largura / 2;
  for (const [i, l] of letras.entries()) {
    const lw = c.measureText(l).width;
    const cx = x + lw / 2, cy = H / 2 + 4 + Math.sin(i * 1.7) * 3;
    c.save();
    c.translate(cx, cy);
    c.rotate(Math.sin(i * 2.3) * 0.05);
    c.fillStyle = hex(P.gatitosAzulEscuro);
    c.fillText(l, 3, 4);
    c.lineWidth = 9;
    c.lineJoin = 'round';
    c.strokeStyle = hex(P.gatitosAmarelo);
    c.strokeText(l, 0, 0);
    c.fillStyle = '#ffffff';
    c.fillText(l, 0, 0);
    c.restore();
    x += lw;
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** o pano: fatias de cima a baixo e de ponta a ponta, que caem no meio e ondulam (as posições são refeitas no vento) */
function panoDaFaixa(fatias = 28, linhas = 5): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(FAIXA.largura, FAIXA.alto, fatias, linhas);
  geo.userData.base = (geo.attributes.position.array as Float32Array).slice();
  return geo;
}

/** onde cada ponto do pano fica com o vento `t` (a barriga do meio, a onda que corre e a ponta de baixo que balança) */
function curvarPano(geo: THREE.BufferGeometry, t: number): void {
  const base = geo.userData.base as Float32Array;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const a = pos.array as Float32Array;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const u = x / (FAIXA.largura / 2); // -1..1
    const baixo = 0.5 - y / FAIXA.alto; // 0 em cima, 1 embaixo
    const barriga = 1 - u * u;
    a[i * 3] = x * (1 - 0.012 * barriga);
    a[i * 3 + 1] = y - barriga * (0.07 + 0.035 * baixo);
    a[i * 3 + 2] = barriga * (0.05 + 0.05 * baixo) * Math.sin(t * 1.6 + u * 2.4) + barriga * 0.04 * baixo * Math.sin(t * 2.7 + u * 5);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/** A faixa da torcida, nos dois mastros. A base no chão, a frente para `+Z`. */
export class FaixaDaTorcida {
  readonly group = new THREE.Group();
  private readonly frente: THREE.Mesh;
  private readonly verso: THREE.Mesh;
  private tempo = 0;

  constructor(texto: string) {
    const g = this.group;
    g.name = 'faixa-da-torcida';
    g.userData.peca = 'faixa-da-torcida';
    const meio = FAIXA.topo - FAIXA.alto / 2;
    // o pano: a frente com a pintura e o verso liso (o azul um tico mais fundo, de pano por trás)
    this.frente = new THREE.Mesh(panoDaFaixa(), toon(P.placaPintada, { mapa: pinturaDaFaixa(textoDaFaixa(texto)) }));
    this.frente.position.y = meio;
    this.frente.name = 'pano';
    this.verso = new THREE.Mesh(panoDaFaixa(), toon(P.faixaDaTorcidaVerso));
    this.verso.position.y = meio;
    this.verso.rotation.y = Math.PI;
    // (as duas malhas do pano têm nome: a `fundir()` não as junta — elas mexem no vento)
    this.verso.name = 'pano-verso';
    curvarPano(this.frente.geometry, 0);
    this.espelhar();
    g.add(this.frente, this.verso);
    for (const m of [this.frente, this.verso]) {
      m.castShadow = true;
      m.frustumCulled = false; // o pano anda (o vento refaz as posições)
    }
    // os dois mastros: cabos de vassoura de curling, com a ponteira amarela, a amarra vermelha do pano e o montinho
    const mastro = new THREE.CylinderGeometry(0.024, 0.028, FAIXA.mastro, 10);
    mastro.translate(0, FAIXA.mastro / 2, 0);
    const ponteira = new THREE.SphereGeometry(0.055, 12, 9);
    const amarra = new THREE.TorusGeometry(0.034, 0.012, 6, 14);
    amarra.rotateX(Math.PI / 2);
    const monte = new THREE.SphereGeometry(0.26, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    monte.scale(1, 0.5, 1);
    for (const lado of [-1, 1]) {
      const x = lado * (FAIXA.largura / 2 + 0.04);
      const m = new THREE.Mesh(mastro, toon(P.faixaDaTorcidaMastro));
      m.position.x = x;
      // fincado um tico torto, cada um para um lado (foram as irmãs que fincaram)
      m.rotation.z = lado * -0.025;
      m.castShadow = true;
      g.add(m);
      const p = new THREE.Mesh(ponteira, toon(P.faixaDaTorcidaPonteira));
      p.position.set(x - lado * 0.025 * FAIXA.mastro, FAIXA.mastro + 0.03, 0);
      g.add(p);
      for (const y of [FAIXA.topo - 0.06, FAIXA.topo - FAIXA.alto + 0.1]) {
        const a = new THREE.Mesh(amarra, toon(P.faixaDaTorcidaAmarra));
        a.position.set(x - lado * 0.025 * y, y, 0);
        g.add(a);
      }
      const neve = new THREE.Mesh(monte, toon(P.neveFofa));
      neve.position.set(x, -0.01, 0);
      neve.receiveShadow = true;
      g.add(neve);
    }
  }

  /** o vento no pano */
  update(dt: number): void {
    if (!this.group.visible) return;
    this.tempo += dt;
    curvarPano(this.frente.geometry, this.tempo);
    this.espelhar();
  }

  /** o verso acompanha a frente (virado, então o `x` e o `z` trocam de sinal no quadro dele) */
  private espelhar(): void {
    const f = this.frente.geometry.attributes.position.array as Float32Array;
    const v = this.verso.geometry.attributes.position as THREE.BufferAttribute;
    const a = v.array as Float32Array;
    // o mesmo ponto do pano (mesma coluna e linha), visto de trás: x espelhado, z espelhado, 3 mm para trás
    const colunas = 29;
    for (let i = 0; i < v.count; i++) {
      const linha = Math.floor(i / colunas), col = i % colunas;
      const j = linha * colunas + (colunas - 1 - col);
      a[i * 3] = -f[j * 3];
      a[i * 3 + 1] = f[j * 3 + 1];
      a[i * 3 + 2] = -f[j * 3 + 2] + 0.003;
    }
    v.needsUpdate = true;
    this.verso.geometry.computeVertexNormals();
  }
}

/** a letra vai em caixa alta, como se pinta faixa */
const textoDaFaixa = (t: string): string => t.toLocaleUpperCase('pt-BR');

// ================================================================== o balão do grito

/** O "VARRE!" de quem torce: um balão de papel com o rabinho para baixo, que estoura de leve e some. */
export class GritoNoAr {
  readonly sprite: THREE.Sprite;
  private readonly canvas: HTMLCanvasElement;
  private readonly textura: THREE.CanvasTexture;
  private resta = 0;
  private vida = 0;
  /** o tamanho do balão no mundo */
  escalaBase = 0.9;

  constructor(private readonly corDoContorno: number = P.gritoContorno) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 384;
    this.canvas.height = 192;
    this.textura = new THREE.CanvasTexture(this.canvas);
    this.textura.colorSpace = THREE.SRGBColorSpace;
    this.sprite = new THREE.Sprite(balaoNoAr(this.textura));
    this.sprite.center.set(0.5, 0);
    this.sprite.renderOrder = 900;
    this.sprite.visible = false;
    this.sprite.name = 'grito-no-ar';
  }

  /** grita `texto` por `segundos` (redesenha o papel) */
  gritar(texto: string, segundos = 1.8): void {
    const c = this.canvas.getContext('2d')!;
    const W = this.canvas.width, H = this.canvas.height;
    c.clearRect(0, 0, W, H);
    let corpo = 64;
    c.font = `900 ${corpo}px "Trebuchet MS", "Arial Rounded MT Bold", sans-serif`;
    while (c.measureText(texto).width > W - 70 && corpo > 26) {
      corpo -= 2;
      c.font = `900 ${corpo}px "Trebuchet MS", "Arial Rounded MT Bold", sans-serif`;
    }
    const lt = c.measureText(texto).width;
    const bw = Math.min(W - 12, lt + 56), bh = Math.min(118, corpo + 46);
    const x0 = (W - bw) / 2, y0 = 8;
    const r = bh / 2;
    // o papel com o rabinho para baixo, contornado como gibi
    c.beginPath();
    c.moveTo(x0 + r, y0);
    c.lineTo(x0 + bw - r, y0);
    c.arc(x0 + bw - r, y0 + r, r, -Math.PI / 2, Math.PI / 2);
    c.lineTo(W / 2 + 16, y0 + bh);
    c.lineTo(W / 2 - 4, H - 10);
    c.lineTo(W / 2 - 18, y0 + bh);
    c.lineTo(x0 + r, y0 + bh);
    c.arc(x0 + r, y0 + r, r, Math.PI / 2, (3 * Math.PI) / 2);
    c.closePath();
    c.fillStyle = hex(P.gritoPapel);
    c.fill();
    c.lineWidth = 7;
    c.lineJoin = 'round';
    c.strokeStyle = hex(this.corDoContorno);
    c.stroke();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = hex(this.corDoContorno);
    c.fillText(texto, W / 2, y0 + bh / 2 + 3);
    this.textura.needsUpdate = true;
    this.resta = segundos;
    this.vida = 0;
    this.sprite.visible = true;
  }

  /** a escala do balão no mundo (a cena ajusta para quem grita) */
  set tamanho(m: number) {
    this.escalaBase = m;
  }

  get gritando(): boolean {
    return this.resta > 0;
  }

  /** estoura (cresce um tico passando do tamanho e volta), boia e some */
  update(dt: number): void {
    if (this.resta <= 0) {
      this.sprite.visible = false;
      return;
    }
    this.vida += dt;
    this.resta -= dt;
    const entra = Math.min(1, this.vida / 0.22);
    const pop = entra < 1 ? 1.18 * Math.sin((entra * Math.PI) / 2) : 1 + 0.18 * Math.exp(-(this.vida - 0.22) * 9);
    const sai = Math.min(1, this.resta / 0.25);
    const s = this.escalaBase * pop * (0.6 + 0.4 * sai);
    this.sprite.scale.set(s, s / 2, 1);
    this.sprite.material.opacity = sai;
    this.sprite.position.y = ((this.sprite.userData.altura as number | undefined) ?? 0) + 0.12 * Math.min(1, this.vida / 0.5);
    if (this.resta <= 0) this.sprite.visible = false;
  }

  descartar(): void {
    this.sprite.material.dispose();
    this.textura.dispose();
  }
}
