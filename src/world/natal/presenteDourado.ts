import * as THREE from 'three';
import { brilhoEmLote, flat, rastroDeLuz, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { novaTextura } from '../texturasDeChao';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { quina } from '../lojaDeRoupas';
import { estrela } from './decoracoesDeNatal';

/*
 * O PRESENTE DOURADO DO PARQUE (`eventos/natal/presentinhosDoParque.ts`, pedido do Renan, 2026-12-11: "a animação
 * do presentinho deles diferente, como se fossem presentes de uma raridade maior"): a caixa rara, de onde saem o
 * trenó e o carrossel (`world/natal/decoracoesRaras.ts`).
 *
 * Tem que se distinguir dos presentinhos de papel estampado (`presentinhoDoParque.ts`, 46 cm) de longe, na câmera de
 * sempre: é MAIOR (66 cm), ROXO-REAL com o DAMASCO DE OURO pintado (canvas, o UV lido na posição), a fita de cetim
 * dourada larga, o LAÇO DE ROSETA de fita de verdade (21 alças em gota, em três andares) com as duas pontas em V
 * caindo pelas paredes, a etiqueta de estrela, e uma AURA que os outros não têm: os RAIOS DE LUZ girando devagar, a
 * coluna de faíscas subindo em espiral, as estrelinhas em volta, o halo e a poça dourada no chão.
 *
 * Abre de outro jeito: TREME, pula, e ESTOURA — a tampa voa alto girando e pousa onde a cena mandar (atrás da peça
 * que sai, `pousarATampaEm`), as QUATRO PAREDES caem para fora como pétalas (cada uma num grupo com nome, a dobradiça
 * embaixo), mostrando o forro dourado, o confete sobe e cai, e os raios explodem. Quem dirige é a cena (`tremer`,
 * `pose`, `abrir`, `estourar`, `apagarAura`); o `update` faz o resto.
 */

const hex = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** o papel: o roxo-real com o damasco de ouro em losango, as contas nos cruzamentos e o brilho fininho */
function damasco(): THREE.CanvasTexture {
  return novaTextura('papel-dourado-damasco', 1, (c, s) => {
    const g = c.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, hex(P.presenteDouradoRoxo));
    g.addColorStop(0.5, hex(P.presenteDouradoRoxoEscuro));
    g.addColorStop(1, hex(P.presenteDouradoRoxo));
    c.fillStyle = hex(P.presenteDouradoRoxo);
    c.fillRect(0, 0, s, s);
    c.globalAlpha = 0.35;
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
    c.globalAlpha = 1;
    const n = 3, passo = s / n;
    // a treliça em losango, de ouro fininho (as linhas passam entre os ornamentos)
    c.strokeStyle = hex(P.presenteDouradoOuro);
    c.globalAlpha = 0.45;
    c.lineWidth = s / 260;
    for (let k = -n; k <= n * 2; k++) {
      const o = (k + 0.5) * passo;
      c.beginPath(); c.moveTo(o, 0); c.lineTo(o + s, s); c.stroke();
      c.beginPath(); c.moveTo(o, 0); c.lineTo(o - s, s); c.stroke();
    }
    c.globalAlpha = 1;
    // o ORNAMENTO de damasco no meio de cada losango: a chama do meio, as duas volutas e as folhas
    const ornamento = (x: number, y: number, r: number): void => {
      c.save();
      c.translate(x, y);
      for (const [cor, larg] of [[P.presenteDouradoRoxoEscuro, r * 0.16], [P.presenteDouradoOuro, r * 0.09]] as const) {
        c.strokeStyle = hex(cor);
        c.lineWidth = larg;
        c.lineCap = 'round';
        for (const lado of [-1, 1]) {
          c.beginPath();
          c.moveTo(0, r * 0.55);
          c.bezierCurveTo(lado * r * 0.75, r * 0.4, lado * r * 0.85, -r * 0.25, lado * r * 0.4, -r * 0.3);
          c.bezierCurveTo(lado * r * 0.18, -r * 0.32, lado * r * 0.2, -r * 0.08, lado * r * 0.38, -r * 0.1);
          c.stroke();
          c.beginPath();
          c.moveTo(lado * r * 0.1, r * 0.62);
          c.quadraticCurveTo(lado * r * 0.55, r * 0.95, lado * r * 0.85, r * 0.7);
          c.stroke();
        }
      }
      c.fillStyle = hex(P.presenteDouradoOuro);
      c.beginPath();
      c.moveTo(0, -r * 0.95);
      c.bezierCurveTo(r * 0.3, -r * 0.5, r * 0.26, r * 0.1, 0, r * 0.45);
      c.bezierCurveTo(-r * 0.26, r * 0.1, -r * 0.3, -r * 0.5, 0, -r * 0.95);
      c.fill();
      c.fillStyle = hex(P.presenteDouradoBrilho);
      c.beginPath();
      c.moveTo(0, -r * 0.7);
      c.bezierCurveTo(r * 0.1, -r * 0.4, r * 0.08, -r * 0.05, 0, r * 0.15);
      c.bezierCurveTo(-r * 0.04, -r * 0.1, -r * 0.05, -r * 0.4, 0, -r * 0.7);
      c.fill();
      c.fillStyle = hex(P.presenteDouradoOuro);
      c.beginPath(); c.arc(0, r * 0.62, r * 0.1, 0, Math.PI * 2); c.fill();
      c.restore();
    };
    const estrelinha = (x: number, y: number, r: number): void => {
      c.beginPath();
      for (let k = 0; k <= 8; k++) {
        const a = (k / 8) * Math.PI * 2, rr = k % 2 ? r * 0.3 : r;
        c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      c.fill();
    };
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n; j++) {
        if (i < n && j < n) ornamento((i + 0.5) * passo, (j + 0.5) * passo, passo * 0.3);
        // a estrelinha no meio dos losangos de canto, e as contas nos cruzamentos da treliça
        c.fillStyle = hex(P.presenteDouradoBrilho);
        estrelinha(i * passo, j * passo, s / 55);
        c.fillStyle = hex(P.presenteDouradoOuro);
        for (const [x, y] of [[(i + 0.5) * passo, j * passo], [i * passo, (j + 0.5) * passo]]) { c.beginPath(); c.arc(x, y, s / 150, 0, Math.PI * 2); c.fill(); }
      }
    }
  }, 512);
}

/** o FORRO de dentro: o creme-dourado com o risco fininho em diagonal, o friso em volta e a estrela no meio */
function forroDourado(): THREE.CanvasTexture {
  return novaTextura('forro-do-presente-dourado', 1, (c, s) => {
    c.fillStyle = hex(P.presenteDouradoBrilho);
    c.fillRect(0, 0, s, s);
    const g = c.createRadialGradient(s / 2, s / 2, s * 0.05, s / 2, s / 2, s * 0.75);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(242,193,78,0.35)');
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
    // os raios saindo da estrela, de ouro bem clarinho
    c.strokeStyle = hex(P.presenteDouradoOuro);
    c.globalAlpha = 0.28;
    c.lineWidth = s / 120;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      c.beginPath();
      c.moveTo(s / 2 + Math.cos(a) * s * 0.12, s / 2 + Math.sin(a) * s * 0.12);
      c.lineTo(s / 2 + Math.cos(a) * s * 0.72, s / 2 + Math.sin(a) * s * 0.72);
      c.stroke();
    }
    c.globalAlpha = 1;
    // o friso duplo em volta
    c.strokeStyle = hex(P.presenteDouradoOuro);
    c.lineWidth = s / 40;
    c.strokeRect(s * 0.07, s * 0.07, s * 0.86, s * 0.86);
    c.lineWidth = s / 140;
    c.strokeRect(s * 0.12, s * 0.12, s * 0.76, s * 0.76);
    // a estrela de cinco pontas no meio
    c.fillStyle = hex(P.presenteDouradoOuro);
    c.beginPath();
    for (let k = 0; k <= 10; k++) {
      const a = -Math.PI / 2 + (k / 10) * Math.PI * 2, r = k % 2 ? s * 0.055 : s * 0.14;
      c.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r);
    }
    c.fill();
  }, 256);
}

/** as medidas da caixa */
const L = 0.66, A = 0.54, T = 0.032, ALTURA_DA_TAMPA = 0.12, FITA = 0.12;
/** onde a decoração começa a subir (o fundo da caixa aberta) */
export const FUNDO_DO_PRESENTE_DOURADO = 0.04;
/** a altura do topo da tampa fechada */
export const TOPO_DO_PRESENTE_DOURADO = A + ALTURA_DA_TAMPA;
/** até onde as paredes caídas vão, do centro */
export const RAIO_DO_PRESENTE_DOURADO_ABERTO = L / 2 + A;

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const _e = new THREE.Euler();

/** o quique de quem cai e pula de leve (0 → 1) */
function quique(u: number): number {
  const n = 7.5625, d = 2.75;
  if (u < 1 / d) return n * u * u;
  if (u < 2 / d) { u -= 1.5 / d; return n * u * u + 0.75; }
  if (u < 2.5 / d) { u -= 2.25 / d; return n * u * u + 0.9375; }
  u -= 2.625 / d;
  return n * u * u + 0.984375;
}

/**
 * A FITA de cetim ao longo de uma curva: a largura deitada de lado, a ponta cortada em V. A face olha para `cima`
 * cruzado com a tangente.
 */
function fitaNaCurva(c: THREE.Curve<THREE.Vector3>, largura: number, n = 24, lado = new THREE.Vector3(1, 0, 0), ponta = true): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3(), t = new THREE.Vector3(), l = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const v = i / n;
    c.getPointAt(v, p);
    c.getTangentAt(v, t);
    l.copy(lado).addScaledVector(t, -t.dot(lado)).normalize().multiplyScalar(largura / 2);
    // o corte em V na ponta: o meio recua
    const recuo = ponta && i === n ? 0.6 : 0;
    const pm = recuo ? c.getPointAt(Math.max(0, v - (largura * recuo) / c.getLength())) : p;
    pos.push(p.x - l.x, p.y - l.y, p.z - l.z, pm.x, pm.y, pm.z, p.x + l.x, p.y + l.y, p.z + l.z);
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 2; j++) {
      const a = i * 3 + j, b = a + 1, cc = a + 3, d = a + 4;
      idx.push(a, b, cc, b, d, cc);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * O UV do papel lido na POSIÇÃO (e não de 0 a 1 por face): o damasco sai do mesmo tamanho na parede alta, na aba
 * baixinha da tampa e em cima dela — de 0 a 1 por face, a aba de 12 cm espremia três fileiras de ornamento.
 */
function uvDoPapel(geo: THREE.BufferGeometry, lado: number): THREE.BufferGeometry {
  const pos = geo.getAttribute('position'), nor = geo.getAttribute('normal'), uv = geo.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    if (ny > nx && ny > nz) uv.setXY(i, x / lado + 0.5, z / lado + 0.5);
    else if (nx > nz) uv.setXY(i, z / lado + 0.5, y / lado + 0.5);
    else uv.setXY(i, x / lado + 0.5, y / lado + 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Uma ALÇA de laço: a gota fechada de fita de cetim, de pé no plano XY, saindo da origem (o nó) para +X — `c` de
 * comprido, `h` de alto, a largura da fita deitada em Z. A boca é apertada no nó, como a fita franzida.
 */
function alcaDeFita(c: number, h: number, largura: number): THREE.BufferGeometry {
  const curva = new THREE.CatmullRomCurve3([
    [0, 0], [0.32 * c, 0.42 * h], [0.72 * c, 0.86 * h], [1.0 * c, 0.62 * h], [0.97 * c, 0.12 * h], [0.62 * c, -0.14 * h], [0.24 * c, -0.08 * h],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal');
  return fitaNaCurva(curva, largura, 44, new THREE.Vector3(0, 0, 1), false);
}

export class PresenteDourado {
  readonly group = new THREE.Group();
  /** o que treme e pula (a caixa inteira, sem a aura) */
  readonly caixa = new THREE.Group();
  readonly tampa = new THREE.Group();
  private readonly laco = new THREE.Group();
  private readonly paredes: THREE.Group[] = [];
  private readonly raios: THREE.InstancedMesh;
  private readonly faiscas: THREE.InstancedMesh;
  private readonly estrelas: THREE.InstancedMesh;
  private readonly confete: THREE.InstancedMesh;
  private readonly halo: THREE.Sprite;
  private readonly poca: THREE.Mesh;
  private readonly voo: Array<{ v: THREE.Vector3; giro: THREE.Vector3; ini: THREE.Euler }> = [];
  private t = Math.random() * 10;
  /** 0 parada, 1 tremendo muito */
  private tremor = 0;
  /** 0 fechado, 1 aberto */
  private aberto = 0;
  /** quando estourou (no relógio da caixa); < 0 ainda não */
  private estouro = -1;
  /** a força da aura (1 de sempre; a cena apaga no fim) */
  private aura = 1;
  /** onde a tampa pousa depois de voar (no quadro da caixa) */
  private readonly pouso = new THREE.Vector3(1.05, 0, 0.55);

  constructor() {
    const g = this.group;
    g.userData.peca = 'presente-dourado';
    const papel = toon(P.papelDePresente, { mapa: damasco() });
    const cetim = toon(P.presenteDouradoOuro), fita = toon(P.presenteDouradoOuro, { doubleSide: true });
    const forro = toon(P.papelDePresente, { mapa: forroDourado() });
    this.caixa.name = 'presente-dourado-caixa';
    g.add(this.caixa);

    // o FUNDO, por dentro das paredes, com o forro dourado em cima
    const fundo = new THREE.Mesh(quina(L - 2 * T + 0.004, 0.034, L - 2 * T + 0.004, 0.008), papel);
    fundo.position.y = 0.017;
    this.caixa.add(fundo);
    const forroDoFundo = new THREE.Mesh(new THREE.BoxGeometry(L - 2 * T - 0.04, 0.006, L - 2 * T - 0.04), forro);
    forroDoFundo.position.y = 0.036;
    this.caixa.add(forroDoFundo);

    // as QUATRO PAREDES, cada uma na sua dobradiça (embaixo, do lado de fora): a da frente e a de trás inteiras, as dos lados entre elas
    for (let k = 0; k < 4; k++) {
      const giro = new THREE.Group();
      giro.rotation.y = (k * Math.PI) / 2;
      this.caixa.add(giro);
      const dobradica = new THREE.Group();
      dobradica.name = `parede-${k}`;
      dobradica.position.set(0, 0, L / 2);
      giro.add(dobradica);
      const largura = k % 2 ? L - 2 * T - 0.002 : L;
      const painel = new THREE.Mesh(uvDoPapel(quina(largura, A, T, 0.012), L), papel);
      painel.position.set(0, A / 2, -T / 2);
      dobradica.add(painel);
      const f = new THREE.Mesh(new THREE.BoxGeometry(largura - 0.05, A - 0.06, 0.005), forro);
      f.position.set(0, A / 2 + 0.01, -T - 0.0015);
      dobradica.add(f);
      // a fita subindo pelo meio da parede (4 mm mais estreita que a da tampa: as laterais das duas não dividem plano)
      const fita = new THREE.Mesh(new THREE.BoxGeometry(FITA - 0.004, A - 0.004, 0.008), cetim);
      fita.position.set(0, A / 2, 0.002);
      dobradica.add(fita);
      this.paredes.push(dobradica);
    }

    // a TAMPA: a aba de papel, as duas fitas cruzando, o laço, as pontas e a etiqueta
    this.tampa.name = 'tampa';
    this.tampa.position.y = A - 0.02;
    this.caixa.add(this.tampa);
    const aba = new THREE.Mesh(uvDoPapel(quina(L + 0.04, ALTURA_DA_TAMPA, L + 0.04, 0.024), L), papel);
    aba.position.y = ALTURA_DA_TAMPA / 2;
    this.tampa.add(aba);
    // as duas fitas cruzando: a segunda 2 mm mais alta, para as duas não dividirem o mesmo plano no cruzamento
    for (const [lx, lz, mais] of [[L + 0.048, FITA, 0], [FITA, L + 0.052, 0.002]]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(lx, ALTURA_DA_TAMPA + 0.006 + mais * 2, lz), cetim);
      f.position.y = ALTURA_DA_TAMPA / 2;
      this.tampa.add(f);
    }
    /*
     * o LAÇO de roseta, de FITA (e não de argola): oito alças em volta quase deitadas, seis no meio mais em pé, três
     * no miolo e o nó; a fita é uma lâmina fina, então o material é de dois lados
     */
    this.laco.name = 'laco-do-presente-dourado';
    this.laco.position.y = ALTURA_DA_TAMPA + 0.004;
    this.tampa.add(this.laco);
    for (const [quantas, c, h, larg, inclina, fase, torce] of [
      [10, 0.205, 0.105, 0.078, 0.14, 0, 0.1],
      [7, 0.15, 0.09, 0.07, 0.6, 0.31, -0.12],
      [4, 0.092, 0.068, 0.062, 1.12, 0.9, 0.18],
    ] as const) {
      const geo = alcaDeFita(c, h, larg);
      for (let i = 0; i < quantas; i++) {
        const a = fase + (i / quantas) * Math.PI * 2 + Math.sin(i * 2.7) * 0.08;
        const m = new THREE.Mesh(geo, fita);
        m.rotation.set(torce * Math.sin(i * 1.9), a, inclina + Math.sin(i * 3.3) * 0.06, 'YXZ');
        m.position.y = 0.012;
        this.laco.add(m);
      }
    }
    const no = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), cetim);
    no.scale.set(1, 0.8, 1);
    no.position.y = 0.075;
    this.laco.add(no);
    /*
     * as duas PONTAS compridas caindo pela tampa e pela parede, em cima da fita (fora do laço: ele balança, elas não),
     * com o corte em V
     */
    for (const sx of [-1, 1]) {
      const c = new THREE.CatmullRomCurve3([
        [0.02, 0.012, 0.0], [0.15, 0.009, 0.025], [0.29, 0.007, 0.05], [0.358, -0.012, 0.062], [0.372, -0.08, 0.07], [0.37, -0.17, 0.078],
      ].map(([x, y, z]) => new THREE.Vector3(sx * x, ALTURA_DA_TAMPA + 0.004 + y, sx * z)), false, 'centripetal');
      const ponta = new THREE.Mesh(fitaNaCurva(c, 0.07, 30, new THREE.Vector3(0, 0, 1)), fita);
      this.tampa.add(ponta);
    }
    // a etiqueta de estrela, pendurada num cordão de ouro
    const cordao = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.12, 4), cetim);
    cordao.position.set(0.17, 0.0, 0.17);
    cordao.rotation.set(0.5, 0, -0.4);
    this.laco.add(cordao);
    const etiqueta = estrela(0.055, 0.012, cetim);
    etiqueta.position.set(0.2, -0.07, 0.215);
    etiqueta.rotation.set(0.1, Math.PI / 4, 0.15);
    this.laco.add(etiqueta);

    // ---- a AURA (fora da caixa: não treme com ela)
    this.halo = haloDeLampada(1.7, P.presenteDouradoOuro, 0.4);
    this.halo.position.y = A + 0.36;
    g.add(this.halo);
    this.poca = pocaDeLuz(1.25, P.presenteDouradoOuro, 0.24);
    g.add(this.poca);
    // os raios: um risco de luz em pé (a cabeça clara embaixo), em leque em volta do centro
    const raio = new THREE.PlaneGeometry(1, 0.13).translate(-0.5, 0, 0).rotateZ(-Math.PI / 2);
    this.raios = new THREE.InstancedMesh(raio, rastroDeLuz(P.presenteDouradoBrilho), 12);
    this.raios.name = 'raios-do-presente-dourado';
    this.faiscas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.presenteDouradoBrilho, 0.85), 28);
    this.faiscas.name = 'faiscas-do-presente-dourado';
    const forma = new THREE.Shape();
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.018 : 0.05;
      if (i === 0) forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    this.estrelas = new THREE.InstancedMesh(new THREE.ShapeGeometry(forma), flat(P.estrelaAcesa), 6);
    this.estrelas.name = 'estrelas-do-presente-dourado';
    this.confete = new THREE.InstancedMesh(new THREE.BoxGeometry(0.034, 0.003, 0.022), toon(P.pinturaDoLote), 80);
    this.confete.name = 'confete-do-presente-dourado';
    const cores = [P.presenteDouradoOuro, P.presenteDouradoBrilho, P.presenteDouradoRoxo, P.bolaVermelha, P.neveNosGalhos];
    for (let i = 0; i < this.confete.count; i++) {
      this.confete.setColorAt(i, _c.set(cores[i % cores.length]));
      const a = i * 2.39996, forca = 0.9 + ((i * 37) % 13) / 9;
      this.voo.push({
        v: new THREE.Vector3(Math.sin(a) * forca, 3.0 + ((i * 53) % 17) / 10, Math.cos(a) * forca),
        giro: new THREE.Vector3(4 + (i % 7), 3 + (i % 5), 5 + (i % 3)),
        ini: new THREE.Euler(i * 0.7, i * 1.3, i * 0.4),
      });
    }
    for (const l of [this.raios, this.faiscas, this.estrelas, this.confete]) {
      // andam, mas não saem daqui: a esfera do lote é a da aura inteira (fora da tela, não desenha)
      l.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
      l.userData.semSombra = true;
      l.castShadow = false;
      g.add(l);
    }
    for (const l of [this.raios, this.faiscas]) l.renderOrder = 3;
    // o confete só existe depois do estouro: antes, nem desenha
    this.confete.visible = false;
    this.update(0);
  }

  /** o quanto treme (0 a 1), dito pela cena a cada quadro */
  tremer(forca: number): void {
    this.tremor = Math.max(0, Math.min(1, forca));
  }

  /** o pulo e o achatar da caixa (a cena faz o ritmo) */
  pose(pulo: number, achata: number): void {
    this.caixa.position.y = pulo;
    this.caixa.scale.set(1 + achata * 0.5, 1 - achata, 1 + achata * 0.5);
  }

  /**
   * onde a tampa vai pousar, no MUNDO (a cena escolhe: atrás da peça que sai, para não cair na frente da câmera)
   */
  pousarATampaEm(x: number, z: number): void {
    this.group.updateMatrixWorld(true);
    const local = this.group.worldToLocal(new THREE.Vector3(x, 0, z));
    this.pouso.set(local.x, 0, local.z);
  }

  /** abre (0 a 1): a tampa voa alto girando e pousa de lado; as paredes caem para fora, uma depois da outra, quicando */
  abrir(u: number): void {
    this.aberto = Math.max(0, Math.min(1, u));
    const k = Math.min(1, this.aberto / 0.85), arco = Math.sin(k * Math.PI);
    this.tampa.position.set(k * this.pouso.x, A - 0.02 + arco * 1.55 - k * (A - 0.02) + k * 0.06, k * this.pouso.z);
    this.tampa.rotation.set(k * (0.25 + Math.PI * 2), k * Math.PI * 3.2, -k * 1.25);
    this.paredes.forEach((p, i) => {
      const w = Math.max(0, Math.min(1, (this.aberto - 0.12 - i * 0.05) / 0.6));
      p.rotation.x = (Math.PI / 2) * quique(w);
    });
  }

  /** o estouro: o confete sobe e os raios explodem */
  estourar(): void {
    this.estouro = this.t;
    this.confete.visible = true;
  }

  /** a aura apagando (1 acesa, 0 apagada) */
  apagarAura(forca: number): void {
    this.aura = Math.max(0, Math.min(1, forca));
  }

  update(dt: number): void {
    this.t += dt;
    const t = this.t, tr = this.tremor, ab = this.aberto, au = this.aura;
    const desde = this.estouro >= 0 ? t - this.estouro : -1;
    // a caixa tremendo (a cena cuida do pulo)
    this.caixa.rotation.set(Math.cos(t * 43) * 0.035 * tr, 0, Math.sin(t * 39) * 0.045 * tr);
    this.caixa.position.x = Math.sin(t * 47) * 0.014 * tr;
    this.caixa.position.z = Math.cos(t * 53) * 0.014 * tr;
    this.laco.rotation.set(Math.sin(t * 1.6) * 0.05 + Math.sin(t * 31) * 0.08 * tr, 0, Math.sin(t * 1.1) * 0.06 + Math.cos(t * 29) * 0.08 * tr);
    // o halo pulsa (mais forte tremendo); aberto, ele vira o clarão da decoração
    const pulso = 0.85 + Math.sin(t * 2.2) * 0.15;
    this.halo.scale.setScalar(1.7 * pulso * (1 + tr * 0.6) * (1 + ab * 0.4) * au + 0.001);
    this.halo.position.y = A + 0.36 + ab * 0.44;
    this.poca.scale.setScalar((1 + tr * 0.25 + ab * 0.35) * au + 0.001);
    // os RAIOS: seis acesos de leve girando; tremendo, acendem todos; no estouro, crescem e clareiam, e assentam
    const burst = desde < 0 ? 0 : Math.exp(-desde * 1.6);
    for (let i = 0; i < 12; i++) {
      const a = t * 0.22 + (i / 12) * Math.PI * 2 + Math.sin(i * 3.1) * 0.15;
      const inclina = 0.42 + 0.1 * Math.sin(t * 0.7 + i * 1.7) + ab * 0.2;
      const comprido = (0.85 + 0.25 * Math.sin(t * 1.3 + i * 2.3)) * (1 + tr * 0.4 + ab * 0.5 + burst * 0.9);
      const aceso = i % 2 === 0 ? 0.35 + tr * 0.4 : tr * 0.6 + ab * 0.5;
      _e.set(0, a, inclina, 'YXZ');
      _q.setFromEuler(_e);
      _p.set(0, A * 0.55 - ab * 0.3, 0);
      _m.compose(_p, _q, _s.set(comprido, 1 + burst * 0.8, 1));
      this.raios.setMatrixAt(i, _m);
      const f = Math.min(1, (aceso + burst * 0.8) * (0.85 + 0.15 * Math.sin(t * 5 + i))) * au;
      this.raios.setColorAt(i, _c.set(P.presenteDouradoBrilho).multiplyScalar(f));
    }
    this.raios.instanceMatrix.needsUpdate = true;
    this.raios.instanceColor!.needsUpdate = true;
    // as FAÍSCAS: sobem em espiral em volta da caixa (aberta, mais perto do meio e mais alto)
    for (let i = 0; i < this.faiscas.count; i++) {
      const f = (((t / (2.6 - tr * 0.8) + i / this.faiscas.count) % 1) + 1) % 1;
      const a = i * 2.4 + t * (0.8 + ab * 1.6);
      const r = (L * 0.62 + 0.08 * Math.sin(t + i)) * (1 - ab * 0.25 * f);
      _p.set(Math.sin(a) * r, 0.06 + f * (1.3 + ab * 0.9), Math.cos(a) * r);
      const vida = Math.sin(Math.PI * f), tam = 0.055 * vida * (1 + tr * 0.4) * au + 0.001;
      _m.makeScale(tam, tam, tam).setPosition(_p);
      this.faiscas.setMatrixAt(i, _m);
      this.faiscas.setColorAt(i, _c.set(P.presenteDouradoBrilho).multiplyScalar(vida * (0.75 + 0.25 * Math.sin(t * 8 + i)) * au));
    }
    this.faiscas.instanceMatrix.needsUpdate = true;
    this.faiscas.instanceColor!.needsUpdate = true;
    // as ESTRELINHAS em volta do laço, piscando cada uma no seu tempo (aberta, somem)
    _q.setFromEuler(_e.set(-0.6, Math.PI / 4, 0, 'YXZ'));
    for (let i = 0; i < 6; i++) {
      const a = t * 0.8 + (i / 6) * Math.PI * 2;
      const brilho = Math.max(0, Math.sin(t * 3 + i * 1.9)) * (1 - ab) * au;
      _p.set(Math.cos(a) * 0.52, A + 0.3 + Math.sin(t * 1.3 + i) * 0.1, Math.sin(a) * 0.52);
      _m.compose(_p, _q, _s.setScalar(0.3 + brilho * 0.9));
      this.estrelas.setMatrixAt(i, _m);
    }
    this.estrelas.instanceMatrix.needsUpdate = true;
    // o CONFETE: escondido até o estouro; depois sobe, abre e cai girando, e pousa na neve
    for (let i = 0; i < this.confete.count; i++) {
      const o = this.voo[i];
      if (desde < 0) {
        _m.makeScale(0.0001, 0.0001, 0.0001);
      } else {
        const ar = Math.max(0, desde);
        // o ar segura: a velocidade cai e a queda é mansa (papel)
        const freio = (1 - Math.exp(-ar * 1.4)) / 1.4;
        let y = 0.5 + o.v.y * freio - 1.6 * ar * ar * 0.5;
        const pousou = y <= 0.01;
        y = Math.max(0.012, y);
        _p.set(o.v.x * freio * 1.3, y, o.v.z * freio * 1.3);
        const giro = pousou ? 0 : ar;
        _e.set(o.ini.x + o.giro.x * giro, o.ini.y + o.giro.y * giro, o.ini.z + o.giro.z * giro);
        if (pousou) _e.set(0, o.ini.y, 0);
        _q.setFromEuler(_e);
        _m.compose(_p, _q, _s.set(1, 1, 1));
      }
      this.confete.setMatrixAt(i, _m);
    }
    this.confete.instanceMatrix.needsUpdate = true;
  }
}
