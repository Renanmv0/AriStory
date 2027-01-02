import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { flat, toon } from '../../core/materials';
import { uvEmMetrosPorTriangulo } from '../acabamento';
import { veioDeMadeira } from '../texturasDeCasa';
import { haloDeLampada } from '../furniture';
import { macia, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { Pisca } from './cercaDeNatal';

/*
 * AS BARRAQUINHAS DE NATAL DA CEIA (a etapa 3 da ceia viva, `docs/NATAL.md` §1.5; o Renan escolheu as "barraquinhas
 * de Natal" para a festa em volta da mesa). Barraca de feira de Natal, de madeira:
 *
 *  - o BALCÃO de tábua clara com dois sarrafos escuros, o tampo grosso e o vendedor atrás dele (quem põe é a cena);
 *  - o TELHADINHO de duas águas verde-pinheiro, a neve fofa deitada em cada água e escorrendo na beira da frente, o
 *    oitão fechado dos lados e o LAMBREQUIM recortado em meias-luas pendurado na beira;
 *  - o PISCA correndo pela beira do telhado e descendo pelos dois esteios da frente (o `Pisca` da cerca);
 *  - o LETREIRO em canvas em pé na cumeeira, e a lâmpada acesa debaixo do telhado;
 *  - o que se vende, em CUBA ABERTA na beira da frente do balcão (a regra da peça com balcão: o telhado para antes da
 *    metade do balcão e nada de vidro por cima): a de `'doces'` com as forminhas de brigadeiro, o pão de mel e o pote
 *    de bengalinhas; a de `'chocolate'` com o caldeirão de cobre fumegando no fogareiro, a concha e as canecas.
 *
 * Contrato de peça: base em y = 0, de frente para +Z, centrada. O vendedor fica atrás do balcão em `VENDEDOR`. A
 * classe devolve `group`, `update(dt)` (o pisca e o vapor) e `dispose()`; o resto pode passar pela `fundir()` (o
 * pisca e o vapor ficam de fora sozinhos: são lotes com nome e animados).
 */

export type TipoDeBarraquinha = 'doces' | 'chocolate';

/** as medidas que a cena usa: onde fica o vendedor (local, atrás do balcão), a frente e a altura do tampo */
export const BARRAQUINHA = {
  largura: 1.7,
  /** o tampo do balcão: o que vai em cima pousa aqui */
  tampo: 0.82,
  /** a face da frente do balcão */
  frente: 0.42,
  /** o vendedor, de pé atrás do balcão, em cima do caixote (a turma é miudinha: no chão, só a cabeça passava do tampo) */
  vendedor: { x: 0, z: -0.14, y: 0.28 },
  /** o meio da cuba/caldeirão (local), para a câmera e a mão de quem serve */
  vitrine: { x: -0.32, z: 0.3 },
} as const;

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** junta geometrias de um material numa malha (sem UV se alguma não tiver) */
function malha(geos: THREE.BufferGeometry[], mat: THREE.Material, nome = ''): THREE.Mesh {
  const soltas = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  if (soltas.some((g) => !g.getAttribute('uv'))) for (const g of soltas) g.deleteAttribute('uv');
  const m = new THREE.Mesh(mergeGeometries(soltas)!, mat);
  for (const g of geos) g.dispose();
  for (const g of soltas) if (!geos.includes(g)) g.dispose();
  m.name = nome;
  return m;
}

/** um lote de cópias de uma geometria, cor por cópia */
function lote(geo: THREE.BufferGeometry, pontos: Array<[THREE.Matrix4, number]>, nome: string): THREE.InstancedMesh {
  const l = new THREE.InstancedMesh(geo, toon(0xffffff), pontos.length);
  const c = new THREE.Color();
  pontos.forEach(([m, cor], i) => {
    l.setMatrixAt(i, m);
    l.setColorAt(i, c.set(cor));
  });
  l.instanceMatrix.needsUpdate = true;
  l.instanceColor!.needsUpdate = true;
  l.computeBoundingSphere();
  l.name = nome;
  return l;
}

const M = (x: number, y: number, z: number, giro = 0, s = 1): THREE.Matrix4 =>
  new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, giro, 0)), v(s, s, s));

/** o letreiro pintado: o vermelho de feira, a borda dourada pontilhada e o nome em creme */
function letreiro(tipo: TipoDeBarraquinha): THREE.CanvasTexture {
  const texto = tipo === 'doces' ? 'Doces' : 'Chocolate quente';
  return texturaDePlaca('barraquinha-' + tipo, 512, 160, (c, l, a) => {
    c.fillStyle = '#8e2a33';
    c.fillRect(0, 0, l, a);
    c.strokeStyle = '#e2b65c';
    c.lineWidth = 6;
    c.strokeRect(10, 10, l - 20, a - 20);
    c.fillStyle = '#e2b65c';
    for (let i = 0; i < 22; i++) {
      c.beginPath();
      c.arc(26 + i * ((l - 52) / 21), 26, 4, 0, Math.PI * 2);
      c.arc(26 + i * ((l - 52) / 21), a - 26, 4, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#fff2ca';
    c.font = `italic bold ${tipo === 'doces' ? 80 : 58}px Georgia`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(texto, l / 2, a / 2 + 3, l - 60);
  });
}

/** a meia-lua do lambrequim: a faixa reta em cima e a borda de baixo recortada em `n` gomos */
function geoLambrequim(largura: number, alto: number, n: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const faixa = alto * 0.45;
  s.moveTo(-largura / 2, 0);
  s.lineTo(largura / 2, 0);
  s.lineTo(largura / 2, -faixa);
  const passo = largura / n;
  for (let i = n - 1; i >= 0; i--) {
    const x0 = -largura / 2 + (i + 1) * passo;
    const x1 = -largura / 2 + i * passo;
    s.bezierCurveTo(x0, -alto, x1, -alto, x1, -faixa);
  }
  s.lineTo(-largura / 2, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: false, curveSegments: 6 });
  geo.translate(0, 0, -0.008);
  return geo;
}

export class BarraquinhaDeNatal {
  readonly group = new THREE.Group();
  private readonly pisca: Pisca;
  private readonly vapor: THREE.InstancedMesh | null = null;
  private readonly bolhas: Array<{ fase: number; x: number; z: number; r: number }> = [];
  private readonly matriz = new THREE.Matrix4();
  private relogio = 0;

  constructor(readonly tipo: TipoDeBarraquinha) {
    const g = this.group;
    g.name = 'barraquinha-' + tipo;
    g.userData.peca = 'barraquinha-de-natal';
    const { largura: L, tampo: TAMPO, frente: FRENTE } = BARRAQUINHA;
    const madeira = toon(P.barraquinhaMadeira, { mapa: veioDeMadeira() });
    const escura = toon(P.barraquinhaMadeiraEscura, { mapa: veioDeMadeira() });

    // ---- o balcão: a caixa de tábua clara, os dois sarrafos escuros na frente e o tampo grosso por cima
    const clara: THREE.BufferGeometry[] = [];
    const caixa = macia(L, TAMPO - 0.05, 0.42, 0.02);
    caixa.translate(0, (TAMPO - 0.05) / 2, FRENTE - 0.21);
    clara.push(caixa);
    // as tábuas de pé da frente: um friso de 2 cm a cada palmo (o toon desenha a junta)
    for (let i = 0; i < 9; i++) {
      const tabua = macia(0.012, TAMPO - 0.2, 0.02, 0.005);
      tabua.translate(-L / 2 + 0.1 + i * ((L - 0.2) / 8), (TAMPO - 0.05) / 2, FRENTE + 0.006);
      clara.push(tabua);
    }
    // a parede do fundo (de tábua, mais alta: o fundo do vendedor) e os dois esteios de trás
    const fundo = macia(L, 2.02, 0.05, 0.015);
    fundo.translate(0, 1.01, -0.5);
    clara.push(fundo);
    g.add(malha(clara.map(uvEmMetrosPorTriangulo), madeira));

    const sarrafos: THREE.BufferGeometry[] = [];
    for (const y of [0.16, TAMPO - 0.2]) {
      const s = macia(L + 0.02, 0.07, 0.045, 0.012);
      s.translate(0, y, FRENTE + 0.01);
      sarrafos.push(s);
    }
    const tampo = macia(L + 0.1, 0.055, 0.5, 0.018);
    tampo.translate(0, TAMPO - 0.0275, FRENTE - 0.23);
    sarrafos.push(tampo);
    // os quatro esteios (os dois da frente sobem do chão, na quina do balcão, até a beira do telhado)
    for (const lado of [-1, 1]) {
      const frenteEsteio = macia(0.075, 2.06, 0.075, 0.015);
      frenteEsteio.translate(lado * (L / 2 + 0.01), 1.03, FRENTE + 0.035);
      const tras = macia(0.075, 2.06, 0.075, 0.015);
      tras.translate(lado * (L / 2 + 0.01), 1.03, -0.5);
      // a mão-francesa da frente, firmando a beira do telhado
      const mao = macia(0.05, 0.36, 0.05, 0.01);
      mao.rotateX(0.62);
      mao.translate(lado * (L / 2 + 0.01), 1.92, FRENTE - 0.02);
      sarrafos.push(frenteEsteio, tras, mao);
    }
    // o caixote do vendedor, atrás do balcão: quatro ripas de lado e a tampa
    const { vendedor } = BARRAQUINHA;
    for (let i = 0; i < 3; i++) {
      const ripa = macia(0.5, 0.075, 0.38, 0.012);
      ripa.translate(vendedor.x, 0.045 + i * 0.095, vendedor.z);
      sarrafos.push(ripa);
    }
    const tampa = macia(0.52, 0.03, 0.4, 0.01);
    tampa.translate(vendedor.x, vendedor.y - 0.015, vendedor.z);
    sarrafos.push(tampa);
    g.add(malha(sarrafos.map(uvEmMetrosPorTriangulo), escura));

    // ---- o telhadinho de duas águas: a cumeeira em z −0,22; a água da frente desce até z 0,14 (antes da metade do
    // balcão), a de trás passa da parede do fundo
    const BEIRA = 2.06;
    const CUME = 2.42;
    const zCume = -0.22;
    const aguas: Array<[z0: number, z1: number]> = [[zCume, 0.14], [zCume, -0.72]];
    const telhas: THREE.BufferGeometry[] = [];
    const neves: THREE.BufferGeometry[] = [];
    const oitoes: THREE.BufferGeometry[] = [];
    for (const [z0, z1] of aguas) {
      const dz = z1 - z0;
      const dy = BEIRA - CUME;
      const comp = Math.hypot(dz, dy);
      // o giro em X que leva o +Z da tábua para a direção da água (descendo para fora dos dois lados)
      const ang = Math.atan2(-dy * Math.sign(dz), Math.abs(dz));
      const placa = macia(L + 0.34, 0.05, comp + 0.08, 0.015);
      placa.rotateX(ang);
      placa.translate(0, (CUME + BEIRA) / 2 + 0.03, (z0 + z1) / 2);
      telhas.push(placa);
      // a neve fofa deitada na água: uma almofada achatada um tico menor, por cima
      const fofa = new THREE.CapsuleGeometry(0.05, L + 0.14, 4, 10);
      fofa.rotateZ(Math.PI / 2);
      fofa.scale(1, 0.75, (comp * 0.92) / 0.1);
      fofa.rotateX(ang);
      fofa.translate(0, (CUME + BEIRA) / 2 + 0.085, (z0 + z1) / 2);
      neves.push(fofa);
    }
    g.add(malha(telhas.map(uvEmMetrosPorTriangulo), toon(P.barraquinhaTelhado)));
    // a neve escorrendo na beira da frente: gotas gordas penduradas
    for (let i = 0; i < 11; i++) {
      const x = -L / 2 - 0.1 + i * ((L + 0.2) / 10);
      const gota = new THREE.SphereGeometry(0.045, 8, 6);
      gota.scale(1, 1.4 + ((i * 7) % 5) * 0.18, 0.8);
      gota.translate(x, BEIRA + 0.02, 0.17);
      neves.push(gota);
    }
    const neveMat = toon(P.neveEmCima);
    g.add(malha(neves, neveMat));
    // o oitão: o triângulo de tábua fechando cada lado, entre a beira e a cumeeira
    for (const lado of [-1, 1]) {
      const t = new THREE.Shape();
      t.moveTo(0.14, BEIRA);
      t.lineTo(zCume, CUME);
      t.lineTo(-0.5, BEIRA);
      t.lineTo(0.14, BEIRA);
      const oitao = new THREE.ExtrudeGeometry(t, { depth: 0.04, bevelEnabled: false });
      oitao.rotateY(-Math.PI / 2);
      oitao.translate(lado * (L / 2 + 0.01) + 0.02, 0, 0);
      oitoes.push(oitao);
    }
    g.add(malha(oitoes.map(uvEmMetrosPorTriangulo), escura));

    // ---- o lambrequim recortado, pendurado na beira da frente
    const lamb = new THREE.Mesh(geoLambrequim(L + 0.3, 0.15, 12), toon(P.barraquinhaLambrequim));
    lamb.position.set(0, BEIRA + 0.005, 0.185);
    g.add(lamb);

    // ---- o letreiro em pé na cumeeira, com as duas perninhas
    const placa = new THREE.Group();
    placa.position.set(0, CUME + 0.06, zCume + 0.02);
    const tabuaDoLetreiro = new THREE.Mesh(uvEmMetrosPorTriangulo(macia(1.12, 0.38, 0.04, 0.012)), escura);
    tabuaDoLetreiro.position.y = 0.26;
    for (const lado of [-1, 1]) {
      // (um centímetro mais fina que a tábua: da mesma espessura, a frente e o fundo das duas se encostavam)
      const perna = new THREE.Mesh(uvEmMetrosPorTriangulo(macia(0.04, 0.2, 0.03, 0.01)), escura);
      perna.position.set(lado * 0.4, 0.03, 0);
      placa.add(perna);
    }
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.33), toon(0xffffff, { mapa: letreiro(tipo) }));
    face.position.set(0, 0.26, 0.022);
    placa.add(tabuaDoLetreiro, face);
    g.add(placa);

    // ---- a lâmpada acesa debaixo do telhado: o bulbo `flat` e o halo
    const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(P.vidroDaLanterna));
    bulbo.position.set(0, BEIRA - 0.12, -0.12);
    const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.2, 5), toon(P.fioDoPiscaDaSala));
    fio.position.set(0, BEIRA - 0.02, -0.12);
    const halo = haloDeLampada(0.9, P.luzDasLanternas, 0.5);
    halo.position.copy(bulbo.position);
    g.add(bulbo, fio, halo);

    // ---- o pisca: pela beira do telhado (caindo um tico entre os esteios) e descendo os dois esteios da frente
    const pontos: THREE.Vector3[] = [];
    const fioPontos: THREE.Vector3[] = [];
    const desceAte = TAMPO + 0.12;
    for (let i = 0; i <= 8; i++) {
      const y = desceAte + (i / 8) * (BEIRA - 0.05 - desceAte);
      fioPontos.push(v(-L / 2 - 0.05, y, FRENTE + 0.1));
    }
    for (let i = 0; i <= 16; i++) {
      const k = i / 16;
      const x = -L / 2 - 0.05 + k * (L + 0.1);
      fioPontos.push(v(x, BEIRA - 0.13 - Math.sin(k * Math.PI) * 0.07 - Math.abs(Math.sin(k * Math.PI * 3)) * 0.03, 0.24));
    }
    for (let i = 8; i >= 0; i--) {
      const y = desceAte + (i / 8) * (BEIRA - 0.05 - desceAte);
      fioPontos.push(v(L / 2 + 0.05, y, FRENTE + 0.1));
    }
    fioPontos.forEach((p, i) => { if (i % 2 === 1) pontos.push(p.clone().add(v(0, -0.03, 0.01))); });
    const curva = new THREE.CatmullRomCurve3(fioPontos);
    const fioDoPisca = new THREE.Mesh(new THREE.TubeGeometry(curva, 90, 0.007, 4), toon(P.fioDoPiscaDaSala));
    fioDoPisca.name = 'fio-do-pisca-da-barraquinha';
    fioDoPisca.userData.semSombra = true;
    g.add(fioDoPisca);
    this.pisca = new Pisca(pontos, 'pisca-da-barraquinha', 0.04, 0.3);
    g.add(this.pisca.lampadas, this.pisca.halos);

    // ---- o que se vende
    if (tipo === 'doces') this.doces();
    else this.vapor = this.chocolate();
  }

  /** a de doces: três cubas abertas de brigadeiro em forminha, a tábua de pão de mel e o pote de bengalinhas */
  private doces(): void {
    const g = this.group;
    const { tampo: Y, frente: F } = BARRAQUINHA;
    // as cubas: bandejinha rasa torneada, de cobre claro, abertas
    const cuba = torneado([[0.0001, 0], [0.15, 0], [0.165, 0.035], [0.17, 0.045], [0.158, 0.045], [0.15, 0.012], [0.0001, 0.012]], 20);
    const cubas: Array<[THREE.Matrix4, number]> = [];
    const forminhas: Array<[THREE.Matrix4, number]> = [];
    const brigadeiros: Array<[THREE.Matrix4, number]> = [];
    const corDaForminha = [P.lacoDoArco, P.trenoDourado, P.presenteVerde];
    [-0.52, -0.16, 0.2].forEach((x, k) => {
      const z = F - 0.13;
      cubas.push([M(x, Y, z), P.cobreDoCaldeirao]);
      // sete forminhas em flor: uma no meio e seis em volta, com o brigadeiro dentro
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = i === 6 ? 0 : 0.085;
        const fx = x + Math.cos(a) * r;
        const fz = z + Math.sin(a) * r;
        forminhas.push([M(fx, Y + 0.012, fz, a), corDaForminha[k]]);
        brigadeiros.push([M(fx, Y + 0.045, fz, a * 3), k === 1 ? P.barraquinhaLambrequim : P.brigadeiro]);
      }
    });
    g.add(lote(cuba, cubas, 'cubas-de-doce'));
    // a forminha franzida: um tronco de cone de 12 lados com a borda aberta
    const forminha = new THREE.CylinderGeometry(0.038, 0.028, 0.028, 12, 1, true);
    forminha.translate(0, 0.014, 0);
    g.add(lote(forminha, forminhas, 'forminhas'));
    g.add(lote(new THREE.SphereGeometry(0.03, 10, 8), brigadeiros, 'brigadeiros'));
    // a tábua com os pães de mel empilhados (o banho de chocolate e a faixinha de glacê)
    const tabua = new THREE.Mesh(uvEmMetrosPorTriangulo(macia(0.3, 0.025, 0.2, 0.008)), toon(P.barraquinhaMadeiraEscura, { mapa: veioDeMadeira() }));
    tabua.position.set(0.56, Y + 0.0125, F - 0.15);
    g.add(tabua);
    const paes: Array<[THREE.Matrix4, number]> = [];
    const glaces: Array<[THREE.Matrix4, number]> = [];
    const pilhas: Array<[number, number, number]> = [[0.49, -0.17, 3], [0.6, -0.12, 2], [0.62, -0.2, 1]];
    for (const [x, dz, n] of pilhas) {
      for (let i = 0; i < n; i++) {
        const y = Y + 0.025 + i * 0.042;
        paes.push([M(x, y, F + dz, i * 0.7), P.paoDeMel]);
        glaces.push([M(x, y + 0.036, F + dz, i * 0.7), P.barraquinhaLambrequim]);
      }
    }
    const pao = new THREE.CylinderGeometry(0.045, 0.048, 0.038, 14);
    pao.translate(0, 0.019, 0);
    g.add(lote(pao, paes, 'paes-de-mel'));
    const glace = new THREE.TorusGeometry(0.03, 0.006, 4, 14);
    glace.rotateX(Math.PI / 2);
    g.add(lote(glace, glaces, 'glace-do-pao-de-mel'));
    // o pote de bengalinhas, no canto de trás, com elas em pé
    const pote = new THREE.Mesh(torneado([[0.0001, 0], [0.06, 0], [0.07, 0.03], [0.065, 0.12], [0.072, 0.14], [0.062, 0.14], [0.055, 0.03], [0.0001, 0.01]], 16), toon(P.trenoVermelho));
    pote.position.set(-0.75, Y, F - 0.3);
    g.add(pote);
    const bengalas: Array<[THREE.Matrix4, number]> = [];
    const gancho = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(0, 0, 0), v(0, 0.2, 0), v(0.01, 0.245, 0), v(0.04, 0.255, 0), v(0.06, 0.235, 0)]), 16, 0.009, 5);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39;
      const m = new THREE.Matrix4().compose(
        v(-0.75 + Math.cos(a) * 0.03, Y + 0.02, F - 0.3 + Math.sin(a) * 0.03),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.15, a, Math.cos(a) * 0.15)),
        v(1, 1, 1),
      );
      bengalas.push([m, i % 2 ? P.barraquinhaLambrequim : P.lacoDoArco]);
    }
    g.add(lote(gancho, bengalas, 'bengalinhas'));
  }

  /** a de chocolate quente: o fogareiro, o caldeirão de cobre com o chocolate, a concha, as canecas e o vapor */
  private chocolate(): THREE.InstancedMesh {
    const g = this.group;
    const { tampo: Y, frente: F, vitrine } = BARRAQUINHA;
    const cx = vitrine.x;
    const cz = vitrine.z - 0.04;
    // o fogareirinho de ferro e o caldeirão torneado de cobre, aberto
    const ferro = toon(P.ferroDoLampiao);
    const fogareiro = new THREE.Mesh(torneado([[0.0001, 0], [0.13, 0], [0.13, 0.05], [0.11, 0.07], [0.11, 0.09], [0.0001, 0.09]], 16), ferro);
    fogareiro.position.set(cx, Y, cz);
    const brasa = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 14), toon(P.fogueiraBrasa, { glow: 0.8 }));
    brasa.position.set(cx, Y + 0.055, cz + 0.112);
    brasa.rotation.x = Math.PI / 2;
    brasa.scale.set(0.5, 1, 0.25);
    const caldeirao = new THREE.Mesh(
      torneado([[0.0001, 0.09], [0.1, 0.09], [0.16, 0.13], [0.175, 0.2], [0.17, 0.27], [0.185, 0.29], [0.172, 0.295], [0.155, 0.27], [0.16, 0.2], [0.148, 0.14], [0.09, 0.105], [0.0001, 0.105]], 22),
      toon(P.cobreDoCaldeirao),
    );
    caldeirao.position.set(cx, Y, cz);
    const choco = new THREE.Mesh(new THREE.CircleGeometry(0.158, 22), toon(P.chocolateQuente));
    choco.rotation.x = -Math.PI / 2;
    choco.position.set(cx, Y + 0.262, cz);
    // as duas alças de argola e a concha encostada na borda
    const argolas: THREE.BufferGeometry[] = [];
    for (const lado of [-1, 1]) {
      const a = new THREE.TorusGeometry(0.035, 0.007, 5, 12);
      a.rotateY(Math.PI / 2);
      a.translate(cx + lado * 0.185, Y + 0.25, cz);
      argolas.push(a);
    }
    const cabo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(cx + 0.04, Y + 0.2, cz - 0.02), v(cx + 0.12, Y + 0.3, cz - 0.08), v(cx + 0.2, Y + 0.44, cz - 0.13)]), 10, 0.009, 5);
    argolas.push(cabo);
    g.add(fogareiro, brasa, caldeirao, choco, malha(argolas, toon(P.ferroDoLampiao)));
    // as canecas esmaltadas em fila na beira da frente (creme, vermelha e verde), de boca para cima
    const caneca = torneado([[0.0001, 0], [0.045, 0], [0.048, 0.01], [0.048, 0.1], [0.042, 0.1], [0.04, 0.012], [0.0001, 0.012]], 16);
    const asa = new THREE.TorusGeometry(0.028, 0.008, 5, 10, Math.PI * 1.2);
    asa.rotateZ(-Math.PI * 0.6);
    asa.translate(0.05, 0.055, 0);
    const partes = [caneca.toNonIndexed(), asa.toNonIndexed()];
    for (const x of partes) x.deleteAttribute('uv');
    const corpo = mergeGeometries(partes)!;
    for (const x of partes) x.dispose();
    caneca.dispose();
    asa.dispose();
    const canecas: Array<[THREE.Matrix4, number]> = [];
    const cores = [P.canecaDeNatal, P.lacoDoArco, P.presenteVerde];
    for (let i = 0; i < 6; i++) {
      canecas.push([M(0.12 + (i % 3) * 0.13, Y, F - 0.1 - Math.floor(i / 3) * 0.14, -0.6 + i * 0.4), cores[i % 3]]);
    }
    g.add(lote(corpo, canecas, 'canecas'));
    // o pote de marshmallow e a lata de canela do lado
    const pote = new THREE.Mesh(torneado([[0.0001, 0], [0.06, 0], [0.062, 0.11], [0.05, 0.12], [0.0001, 0.12]], 14), toon(P.canecaDeNatal));
    pote.position.set(0.62, Y, F - 0.32);
    g.add(pote);
    const marsh: Array<[THREE.Matrix4, number]> = [];
    for (let i = 0; i < 7; i++) marsh.push([M(0.62 + Math.cos(i * 2.2) * 0.03, Y + 0.12 + (i % 2) * 0.02, F - 0.32 + Math.sin(i * 2.2) * 0.03, i), i % 3 ? P.neveEmCima : P.barraquinhaLambrequim]);
    const bala = new THREE.CylinderGeometry(0.018, 0.018, 0.028, 10);
    g.add(lote(bala, marsh, 'marshmallows'));

    // o vapor do caldeirão: bolotas subindo, crescendo e sumindo (animado no `update`)
    const n = 9;
    const vapor = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 1), toon(P.vaporDoChocolate, { glow: 0.45 }), n);
    vapor.name = 'vapor-do-chocolate';
    vapor.frustumCulled = false;
    vapor.userData.semSombra = true;
    vapor.castShadow = false;
    for (let i = 0; i < n; i++) this.bolhas.push({ fase: i / n, x: cx + Math.sin(i * 2.4) * 0.05, z: cz + Math.cos(i * 2.4) * 0.05, r: 0.6 + ((i * 5) % 4) * 0.15 });
    g.add(vapor);
    this.relogio = 0;
    this.animarVapor(vapor, 0);
    return vapor;
  }

  private animarVapor(vapor: THREE.InstancedMesh, t: number): void {
    const Y = BARRAQUINHA.tampo + 0.27;
    this.bolhas.forEach((b, i) => {
      const k = (t * 0.33 + b.fase) % 1;
      const s = Math.sin(k * Math.PI) * b.r;
      this.matriz.makeScale(s, s * 0.85, s).setPosition(
        b.x + Math.sin(t * 1.3 + i) * 0.04 * k, Y + k * 0.55, b.z + Math.cos(t * 1.1 + i) * 0.03 * k,
      );
      vapor.setMatrixAt(i, this.matriz);
    });
    vapor.instanceMatrix.needsUpdate = true;
  }

  update(dt: number): void {
    this.relogio += dt;
    this.pisca.update(dt);
    if (this.vapor) this.animarVapor(this.vapor, this.relogio);
  }

  dispose(): void {
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
  }
}

/** atalho do kit: uma barraquinha pronta */
export function barraquinhaDeNatal(tipo: TipoDeBarraquinha): BarraquinhaDeNatal {
  return new BarraquinhaDeNatal(tipo);
}

/**
 * UMA CANECA DE CHOCOLATE QUENTE na mão (a do Tatá, na ceia): a caneca esmaltada torneada com a asa, o chocolate
 * rente à boca e dois marshmallows boiando. Base em y = 0, a asa para +X.
 */
export function canecaDeChocolate(cor: number = P.canecaDeNatal): THREE.Group {
  const g = new THREE.Group();
  g.name = 'caneca-de-chocolate';
  g.userData.peca = 'caneca-de-chocolate';
  const corpo = torneado([[0.0001, 0], [0.045, 0], [0.048, 0.01], [0.048, 0.1], [0.042, 0.1], [0.04, 0.012], [0.0001, 0.012]], 16);
  const asa = new THREE.TorusGeometry(0.028, 0.008, 5, 10, Math.PI * 1.2);
  asa.rotateZ(-Math.PI * 0.6);
  asa.translate(0.05, 0.055, 0);
  const partes = [corpo.toNonIndexed(), asa.toNonIndexed()];
  for (const x of partes) x.deleteAttribute('uv');
  g.add(new THREE.Mesh(mergeGeometries(partes)!, toon(cor)));
  for (const x of [corpo, asa, ...partes]) x.dispose();
  const choco = new THREE.Mesh(new THREE.CircleGeometry(0.041, 16), toon(P.chocolateQuente));
  choco.rotation.x = -Math.PI / 2;
  choco.position.y = 0.088;
  g.add(choco);
  for (const [x, z, a] of [[-0.012, 0.008, 0.3], [0.014, -0.01, 1.2]] as const) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 10), toon(P.neveEmCima));
    m.position.set(x, 0.094, z);
    m.rotation.set(0.4, a, 0.2);
    g.add(m);
  }
  return g;
}
