import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { dequeDeMadeira } from '../texturasDeChao';
import { naVolta } from '../pracaDeGelo';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { tree } from '../props';
import { festaoDeCasa, piscaPelaCasa, type PiscaPelaCasa } from './casaDeNatal';
import { TABLADO } from '../../eventos/natal/coreografiaDasCoelhas';

/*
 * O TABLADO DAS COELHINHAS (docs/NATAL.md §5.15, pedido do Renan, 2026-12-18: "pode adicionar uma faixa no chão ou um
 * tablado para a apresentação delas"), na praça da roda gigante do Villa-Lobos, no dia 25, onde era o canteiro.
 *
 * Origem no meio do chão, a frente (a plateia) para `+Z`. O tamanho é o da coreografia (`TABLADO`): 4,6 × 3,2 e 20 cm
 * de altura — baixo, para quem assiste ver os pés delas e para o Noel subir de um pulo pela escadinha.
 *
 * - o PISO é de réguas de deque (a fresta e os parafusos), uma tampa com bisel por cima do miolo, um tico mais larga:
 *   a borda faz a sombrinha em cima da saia;
 * - a SAIA de veludo vermelho dá a volta toda, PREGUEADA (uma geometria própria: o pano franzido no alto, abrindo em
 *   pregas embaixo), com o vivo dourado em cima;
 * - na frente e nos lados, o FESTÃO de pinheiro em barriguinhas, com laço e pinha, e o pisca-pisca correndo por ele;
 * - no fundo, o ARCO: duas colunas de bengala (a mesma listra das bengalas do caminho) e o arco de festão por cima,
 *   com a ESTRELA dourada acesa no meio — tudo atrás delas, do lado de lá da câmera de sempre;
 * - dois PINHEIRINHOS enfeitados nos cantos do fundo e os presentes no pé deles;
 * - a ESCADINHA de dois degraus na frente, do lado direito (por onde o Noel sobe), e a RIBALTA: cinco lampiõezinhos
 *   no chão na frente do tablado, com a poça de luz pintada no piso (a cena sobe a força no show).
 *
 * O peso: a cena passa o tablado pela `fundir()` (o que pisca e o que acende ficam com nome, de fora).
 */

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const HX = TABLADO.largura / 2, HZ = TABLADO.fundo / 2, H = TABLADO.altura;
const QUINA = 0.28;

/** o contorno de quina redonda, como `Shape` (no plano XY: o `y` da forma vira o `−z` do mundo) */
function contornoDoTablado(hx: number, hz: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-hx + r, -hz);
  s.lineTo(hx - r, -hz);
  s.absarc(hx - r, -hz + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hx, hz - r);
  s.absarc(hx - r, hz - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hx + r, hz);
  s.absarc(-hx + r, hz - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hx, -hz + r);
  s.absarc(-hx + r, -hz + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
/** a forma extrudada deitada: a extrusão vira altura (de `y0` até `y0 + alto`) */
function deitada(geo: THREE.BufferGeometry, y0: number): THREE.BufferGeometry {
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y0, 0);
  return geo;
}
function malha(geo: THREE.BufferGeometry, mat: THREE.Material, pai: THREE.Object3D, nome?: string): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  if (nome) m.name = nome;
  pai.add(m);
  return m;
}

/**
 * A SAIA PREGUEADA: o pano dá a volta no contorno (a `fora` metros da borda), do alto (`yAlto`, franzido, colado) até
 * o chão (`yBaixo`), e as pregas (a cada `prega` metros) abrem mais embaixo. Uma grade: a coluna anda pelo contorno, a
 * linha desce. A face fica virada para fora (a ordem dos cantos é conferida contra a normal, e não suposta).
 */
function saiaPregueada(fora: number, yAlto: number, yBaixo: number, prega = 0.17): THREE.BufferGeometry {
  const perimetro = 2 * (TABLADO.largura + TABLADO.fundo - 4 * QUINA) + 2 * Math.PI * QUINA;
  const colunas = Math.ceil(perimetro / 0.028);
  const LINHAS = 5;
  const pos: number[] = [], ind: number[] = [];
  for (let i = 0; i <= colunas; i++) {
    const s = (i / colunas) * perimetro;
    const [x, z, nx, nz] = naVolta(HX, HZ, QUINA, s);
    const fase = Math.cos((2 * Math.PI * s) / prega);
    for (let j = 0; j <= LINHAS; j++) {
      const k = j / LINHAS;
      const y = yAlto + (yBaixo - yAlto) * k;
      // franzida no alto (quase nada de prega), e abrindo embaixo, com um tico de roda
      const d = fora + (0.004 + 0.022 * k * k) * (0.5 + 0.5 * fase) + 0.012 * k;
      pos.push(x + nx * d, y, z + nz * d);
    }
  }
  for (let i = 0; i < colunas; i++) {
    for (let j = 0; j < LINHAS; j++) {
      const a = i * (LINHAS + 1) + j, b = a + LINHAS + 1;
      ind.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  // a primeira face aponta para fora? (a normal contra a normal do contorno, no meio da frente)
  const p = (n: number): THREE.Vector3 => V(pos[n * 3], pos[n * 3 + 1], pos[n * 3 + 2]);
  const n = new THREE.Vector3().subVectors(p(ind[1]), p(ind[0])).cross(new THREE.Vector3().subVectors(p(ind[2]), p(ind[0])));
  if (n.z < 0) for (let k = 0; k < ind.length; k += 3) { const t = ind[k + 1]; ind[k + 1] = ind[k + 2]; ind[k + 2] = t; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(ind);
  geo.computeVertexNormals();
  return geo;
}

/** o tubo pelo contorno (o vivo dourado da saia), a `fora` da borda na altura `y` */
function vivo(fora: number, y: number, raio: number): THREE.BufferGeometry {
  const perimetro = 2 * (TABLADO.largura + TABLADO.fundo - 4 * QUINA) + 2 * Math.PI * QUINA;
  const pontos: THREE.Vector3[] = [];
  const n = Math.ceil(perimetro / 0.08);
  for (let i = 0; i < n; i++) {
    const [x, z, nx, nz] = naVolta(HX, HZ, QUINA, (i / n) * perimetro);
    pontos.push(V(x + nx * fora, y, z + nz * fora));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos, true), n * 2, raio, 6, true);
}

/** uma estrela de cinco pontas como `Shape` (de pé no plano XY) */
function formaDeEstrela(raio: number, miolo = 0.48): THREE.Shape {
  const f = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? raio * miolo : raio;
    if (i === 0) f.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else f.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  f.closePath();
  return f;
}

/** a listra da bengala (o mesmo vermelho e branco das bengalas do caminho), enrolada no comprimento da coluna */
let texturaDaBengala: THREE.CanvasTexture | null = null;
function listraDeBengala(): THREE.CanvasTexture {
  if (texturaDaBengala) return texturaDaBengala;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fbfbf8';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#' + P.fitaDeBengala.toString(16).padStart(6, '0');
  for (let k = -2; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(k * 64, 128);
    ctx.lineTo(k * 64 + 28, 128);
    ctx.lineTo(k * 64 + 28 + 128, 0);
    ctx.lineTo(k * 64 + 128, 0);
    ctx.closePath();
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  texturaDaBengala = t;
  return t;
}

/** a coluna de bengala: o pau listrado (a listra correndo em espiral) com a curva no alto, e um laço de veludo */
function colunaDeBengala(alto: number, gancho: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  const r = 0.055;
  const pontos: THREE.Vector3[] = [V(0, 0, 0), V(0, alto * 0.5, 0), V(0, alto, 0)];
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    pontos.push(V(gancho * 0.16 * (1 - Math.cos(a)), alto + 0.16 * Math.sin(a), 0));
  }
  pontos.push(V(gancho * 0.32, alto - 0.08, 0));
  const curva = new THREE.CatmullRomCurve3(pontos);
  const comp = curva.getLength();
  const geo = new THREE.TubeGeometry(curva, 48, r, 10, false);
  // a listra: o `u` do tubo é o comprimento (0 a 1) e o `v` a volta — repetir a listra a cada 22 cm
  const tex = listraDeBengala().clone();
  tex.needsUpdate = true;
  tex.repeat.set(comp / 0.22, 1);
  const pau = malha(geo, toon(0xffffff, { mapa: tex }), g);
  pau.name = 'bengala-do-arco';
  // a ponta arredondada e a sapata no chão
  malha(new THREE.SphereGeometry(r, 10, 8), toon(P.fitaDeBengala), g).position.copy(pontos[pontos.length - 1]);
  const sapata = malha(new THREE.CylinderGeometry(r * 1.9, r * 2.3, 0.09, 12), toon(P.festaoDourado), g);
  sapata.position.y = 0.045;
  return g;
}

/** um presente: a caixa de quina viva, a fita cruzada (um fio mais grossa que a caixa) e o laço */
function presente(l: number, a: number, p: number, cor: number, fita: number): THREE.Group {
  const g = new THREE.Group();
  malha(new THREE.BoxGeometry(l, a, p), toon(cor), g).position.y = a / 2;
  const f1 = malha(new THREE.BoxGeometry(l + 0.008, a + 0.008, 0.035), toon(fita), g);
  f1.position.y = a / 2;
  const f2 = malha(new THREE.BoxGeometry(0.035, a + 0.006, p + 0.008), toon(fita), g);
  f2.position.y = a / 2;
  for (const lado of [-1, 1]) {
    const orelha = malha(new THREE.TorusGeometry(0.035, 0.012, 6, 12), toon(fita), g);
    orelha.position.set(lado * 0.03, a + 0.03, 0);
    orelha.rotation.set(0, Math.PI / 2, lado * 0.5);
  }
  return g;
}

export class TabladoDasCoelhas {
  readonly group = new THREE.Group();
  private readonly pisca: PiscaPelaCasa;
  private readonly estrela: THREE.Mesh;
  private readonly haloDaEstrela: THREE.Sprite;
  private readonly ribalta: THREE.Mesh[] = [];
  private readonly lampioes: THREE.Sprite[] = [];
  private relogio = 0;
  /** a força das luzes da frente (0,35 o dia inteiro; a cena sobe no show) */
  ribaltaAcesa = 0.35;
  /** o brilho da estrela do arco (a cena acende no "estrela!" da Luna) */
  brilhoDaEstrela = 0;

  constructor() {
    const g = this.group;
    g.userData.peca = 'tablado-das-coelhas';

    // ------------------------------------------------- o miolo e o piso de réguas
    const miolo = new THREE.ExtrudeGeometry(contornoDoTablado(HX - 0.02, HZ - 0.02, QUINA), { depth: H - 0.035, bevelEnabled: false, curveSegments: 8 });
    malha(deitada(miolo, 0), toon(P.woodDark), g);
    const tampa = new THREE.ExtrudeGeometry(contornoDoTablado(HX + 0.02, HZ + 0.02, QUINA + 0.02), {
      depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10,
    });
    const piso = malha(deitada(tampa, H - 0.057), toon(P.wood, { mapa: dequeDeMadeira(2.4, 12) }), g);
    piso.name = 'piso-do-tablado';

    // ------------------------------------------------- a saia pregueada e o vivo dourado
    malha(saiaPregueada(0.055, H - 0.06, 0.012), toon(P.fitaDeVeludo), g);
    malha(vivo(0.062, H - 0.062, 0.014), toon(P.festaoDourado), g);

    // ------------------------------------------------- o festão em barriguinhas (frente e lados) e o pisca por ele
    const trechos: Array<{ de: THREE.Vector3; para: THREE.Vector3; fora: THREE.Vector3 }> = [
      { de: V(-HX + 0.12, 0, HZ + 0.09), para: V(HX - 0.12, 0, HZ + 0.09), fora: V(0, 0, 1) },
      { de: V(HX + 0.09, 0, HZ - 0.12), para: V(HX + 0.09, 0, -HZ + 0.12), fora: V(1, 0, 0) },
      { de: V(-HX - 0.09, 0, HZ - 0.12), para: V(-HX - 0.09, 0, -HZ + 0.12), fora: V(-1, 0, 0) },
    ];
    const caminhosDoPisca: THREE.Vector3[][] = [];
    for (const t of trechos) {
      const comp = t.de.distanceTo(t.para);
      const vaos = Math.max(2, Math.round(comp / 0.78));
      const pontos: THREE.Vector3[] = [];
      for (let i = 0; i <= vaos * 10; i++) {
        const u = i / (vaos * 10);
        const barriga = Math.sin(Math.PI * ((u * vaos) % 1));
        pontos.push(V(t.de.x + (t.para.x - t.de.x) * u, H - 0.075 - 0.075 * barriga, t.de.z + (t.para.z - t.de.z) * u));
      }
      g.add(festaoDeCasa(pontos, t.fora, comp / vaos));
      caminhosDoPisca.push(pontos.map((p) => p.clone().addScaledVector(t.fora, 0.035).add(V(0, 0.01, 0))));
    }

    // ------------------------------------------------- o arco do fundo
    const zArco = -HZ + 0.22, xArco = HX - 0.32, altoColuna = 2.05;
    for (const lado of [-1, 1] as const) {
      const col = colunaDeBengala(altoColuna, lado === -1 ? 1 : -1);
      col.position.set(lado * xArco, H - 0.01, zArco);
      g.add(col);
    }
    // o arco: uma meia elipse de festão de uma coluna à outra, subindo 0,75 no meio
    const noArco: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI;
      noArco.push(V(-xArco * Math.cos(a), H + altoColuna - 0.06 + 0.75 * Math.sin(a), zArco + 0.02));
    }
    g.add(festaoDeCasa(noArco, V(0, 0, 1), 0.55));
    caminhosDoPisca.push(noArco.map((p) => p.clone().add(V(0, -0.02, 0.05))));
    // a estrela do alto: extrudada com bisel, dourada e acesa
    const estrelaGeo = new THREE.ExtrudeGeometry(formaDeEstrela(0.24), { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
    estrelaGeo.center();
    this.estrela = malha(estrelaGeo, toon(P.bolaDourada, { glow: 0.35 }), g, 'estrela-do-arco');
    this.estrela.position.set(0, H + altoColuna + 0.85, zArco + 0.03);
    this.haloDaEstrela = haloDeLampada(1.0, P.festaoDourado, 0.55);
    this.haloDaEstrela.position.copy(this.estrela.position).add(V(0, 0, 0.06));
    this.haloDaEstrela.name = 'halo-da-estrela';
    this.haloDaEstrela.userData.semSombra = true;
    g.add(this.haloDaEstrela);

    // ------------------------------------------------- os pinheirinhos dos cantos do fundo, enfeitados, e os presentes
    const bolas: Array<[THREE.Vector3, number]> = [];
    for (const lado of [-1, 1] as const) {
      const x = lado * (HX - 0.55), z = -HZ + 0.55;
      const pinheiro = tree('pinheiro', 0.42, lado === -1 ? 0.31 : 0.77);
      pinheiro.position.set(x, H - 0.01, z);
      pinheiro.userData.peca = undefined;
      g.add(pinheiro);
      // as bolinhas pela saia do pinheirinho, em espiral
      for (let i = 0; i < 9; i++) {
        const k = i / 9, a = i * 2.4 + (lado === -1 ? 0 : 1.1);
        const y = H + 0.42 + k * 1.05, r = 0.42 * (1 - k * 0.78);
        bolas.push([V(x + Math.cos(a) * r, y, z + Math.sin(a) * r), [P.bolaVermelha, P.bolaDourada, P.bolaAzul, P.bolaPrateada][i % 4]]);
      }
      const p1 = presente(0.3, 0.22, 0.26, lado === -1 ? P.bolaVermelha : P.bolaAzul, P.festaoDourado);
      p1.position.set(x + lado * -0.42, H - 0.01, z + 0.18);
      p1.rotation.y = lado * 0.3;
      g.add(p1);
      const p2 = presente(0.2, 0.16, 0.2, lado === -1 ? P.bolaVerde : P.bolaRosa, P.peluciaBranca);
      p2.position.set(x + lado * -0.18, H - 0.01, z + 0.42);
      p2.rotation.y = -lado * 0.4;
      g.add(p2);
    }
    const bolaGeo = new THREE.SphereGeometry(0.05, 10, 8);
    const loteDeBolas = new THREE.InstancedMesh(bolaGeo, toon(0xffffff), bolas.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    bolas.forEach(([p, cor], i) => {
      loteDeBolas.setMatrixAt(i, m4.compose(p, q, V(1, 1, 1)));
      loteDeBolas.setColorAt(i, new THREE.Color(cor));
    });
    loteDeBolas.instanceMatrix.needsUpdate = true;
    loteDeBolas.instanceColor!.needsUpdate = true;
    loteDeBolas.computeBoundingSphere();
    loteDeBolas.name = 'bolas-dos-pinheirinhos';
    g.add(loteDeBolas);

    // ------------------------------------------------- a escadinha (frente, à direita)
    const madeira = toon(P.wood, { mapa: dequeDeMadeira(2.4, 12) });
    for (let i = 0; i < 2; i++) {
      const alto = H * (i === 0 ? 0.5 : 1) - 0.006;
      // o de baixo um tico mais estreito e encostado (não sobreposto) no de cima: nenhuma face no mesmo plano
      const degrau = malha(new THREE.BoxGeometry(i === 0 ? 0.78 : 0.82, alto, 0.26), madeira, g);
      degrau.position.set(1.45, alto / 2, HZ + 0.09 + (i === 0 ? 0.43 : 0.17));
      // o espelho de veludo na frente de cada degrau
      const espelho = malha(new THREE.BoxGeometry(0.76, alto - 0.03, 0.012), toon(P.fitaDeVeludo), g);
      espelho.position.set(1.45, (alto - 0.03) / 2 + 0.008, degrau.position.z + 0.134);
    }

    // ------------------------------------------------- a ribalta: cinco lampiõezinhos no chão na frente
    for (let i = 0; i < 5; i++) {
      const x = -1.7 + i * 0.85;
      if (Math.abs(x - 1.45) < 0.5) continue; // não na frente da escadinha
      const lampiao = new THREE.Group();
      lampiao.position.set(x, 0, HZ + 0.32);
      const base = malha(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 12), toon(P.festaoDourado), lampiao);
      base.position.y = 0.04;
      const concha = malha(new THREE.SphereGeometry(0.085, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(P.festaoDourado, { doubleSide: true }), lampiao);
      concha.position.y = 0.08;
      concha.rotation.x = Math.PI - 0.55;
      const lampada = malha(new THREE.SphereGeometry(0.042, 10, 8), toon(P.luzDeAbajur, { glow: 0.9 }), lampiao, 'lampada-da-ribalta');
      lampada.position.set(0, 0.105, 0.02);
      const halo = haloDeLampada(0.38, P.luzDeAbajur, 0.4);
      halo.position.set(0, 0.12, 0.03);
      halo.userData.semSombra = true;
      lampiao.add(halo);
      this.lampioes.push(halo);
      g.add(lampiao);
    }
    // a poça da ribalta no piso (a luz de baixo para cima pegando a frente do tablado)
    for (const x of [-1.15, 0.2]) {
      const poca = pocaDeLuz(1.15, P.luzDeAbajur, 0.3);
      poca.position.set(x, H + 0.02, HZ - 0.55);
      poca.name = 'luz-da-ribalta';
      g.add(poca);
      this.ribalta.push(poca);
    }

    // ------------------------------------------------- o pisca-pisca (festão e arco)
    this.pisca = piscaPelaCasa(caminhosDoPisca.map((p) => ({ pregos: p, fora: V(0, 0, 1), pronto: true, cada: 0.2 })));
    this.pisca.group.name = 'pisca-do-tablado';
    g.add(this.pisca.group);
    this.pisca.acender(1, true);
  }

  update(dt: number): void {
    this.relogio += dt;
    this.pisca.update(dt);
    const respira = 0.85 + 0.15 * Math.sin(this.relogio * 1.7);
    // o material do halo é o do kit (cacheado, de todo mundo): a estrela acende pelo tamanho, nunca pela opacidade
    this.haloDaEstrela.scale.setScalar((1.0 + 1.1 * this.brilhoDaEstrela) * respira);
    this.estrela.rotation.y = Math.sin(this.relogio * 0.8) * 0.25 + this.brilhoDaEstrela * this.relogio * 3;
    for (const poca of this.ribalta) {
      poca.visible = this.ribaltaAcesa > 0.02;
      poca.scale.setScalar(0.85 + 0.25 * this.ribaltaAcesa);
    }
    for (const halo of this.lampioes) halo.scale.setScalar(0.3 + 0.35 * this.ribaltaAcesa);
  }
}
