import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { manchaDeLuzEmLote, toon } from '../../core/materials';
import { macia } from '../moveisDaBoutique';
import { geoLaco, geoPinha } from './arvoreDaSala';

/*
 * A CASA ENFEITADA PARA O NATAL (pedido do Renan, 2026-12-03: "a casa no geral parece um pouco vazia ainda (…)
 * adicione pisca-piscas pela casa (…) e o que mais achar legal para preencher a casa com tema natalino"). As peças
 * que moram pela casa depois da montagem, sem animação de pôr (aparecem no escuro do fim da montagem):
 *
 *  - `piscaPelaCasa`: os fios de pisca-pisca da casa inteira num lote só (as paredes altas, a beirada da fachada, o
 *    topo das muretas e o festão do armário), com a MANCHA DE LUZ de cada lâmpada pintada na superfície atrás dela
 *    (`manchaDeLuzEmLote`) e a corrida de cor de pisca de verdade; colorido ou dourado, como a árvore;
 *  - `festaoDeCasa`: o festão de pinheiro com laços e pinhas, caindo em barriguinhas;
 *  - `meiaDeNatal`: a meia de pendurar, com o punho de pelúcia, o calcanhar e a ponta de outra cor e a letra bordada;
 *  - `bicoDePapagaioNoVaso`: a poinsétia de três cabeças no vaso de papel laminado com a fita;
 *  - `casinhaDeBiscoito`: a casinha de gengibre da bancada, com o telhado de glacê escorrendo e as balinhas;
 *  - `biscoitosELeite`: o pratinho de bonecos de gengibre e o copo de leite da mesinha de centro;
 *  - `flocoDePapel`: o floco recortado em papel colado no vidro da janela;
 *  - `almofadaDeNatal`: a almofada de tricô vermelha com o pinheirinho e os flocos.
 *
 * Contrato de peça: base em `y = 0` (a meia e o floco: o prego/o meio), frente para `+Z`, nada de colisor.
 */

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const CIMA = V(0, 1, 0);

function malha(geo: THREE.BufferGeometry, mat: THREE.Material, pai: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  pai.add(m);
  return m;
}

/** um sorteio que repete igual (a casa enfeitada é sempre a mesma) */
function sorteio(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ======================================================= o pisca-pisca da casa

export interface TrechoDePisca {
  /** os pregos onde o fio é preso, em ordem (ou o caminho pronto, com `pronto`) */
  pregos: THREE.Vector3[];
  /** para fora da superfície em que o fio está (a parede, o topo da mureta) */
  fora: THREE.Vector3;
  /** quanto o fio cai entre dois pregos a um metro um do outro (0: esticado ou deitado) */
  caida?: number;
  /** a distância entre duas lâmpadas */
  cada?: number;
  /** `pregos` já é o caminho do fio (o festão): sem barriguinha, sem tremido */
  pronto?: boolean;
  /** quanto a superfície em que a mancha de luz é pintada fica atrás dos pregos (o festão, longe do armário) */
  folga?: number;
}

export interface PiscaPelaCasa {
  group: THREE.Group;
  /** 0 apagado, 1 aceso; `colorida` escolhe as quatro cores ou o dourado (a mesma escolha da árvore) */
  acender(t: number, colorida: boolean): void;
  update(dt: number): void;
  dispose(): void;
}

/** todos os fios de pisca da casa: um fio (uma malha), as lâmpadas, os soquetes e as manchas de luz (três lotes) */
export function piscaPelaCasa(trechos: TrechoDePisca[]): PiscaPelaCasa {
  const g = new THREE.Group();
  g.name = 'pisca-pela-casa';
  const rnd = sorteio(1225);
  const fios: THREE.BufferGeometry[] = [];
  type Lampada = { p: THREE.Vector3; d: THREE.Vector3; luz: THREE.Vector3; fora: THREE.Vector3 };
  const lampadas: Lampada[] = [];
  for (const t of trechos) {
    const fora = t.fora.clone().normalize();
    const pontos: THREE.Vector3[] = [];
    if (t.pronto) pontos.push(...t.pregos.map((p) => p.clone()));
    else {
      const caida = t.caida ?? 0;
      for (let i = 0; i < t.pregos.length - 1; i++) {
        const a = t.pregos[i], b = t.pregos[i + 1];
        const dist = a.distanceTo(b);
        // a barriguinha é do vão na horizontal: um trecho de pé (o degrau da fachada) quase não cai
        const horizontal = Math.hypot(b.x - a.x, b.z - a.z);
        const cai = caida * Math.min(1.25, horizontal);
        const lado = new THREE.Vector3().subVectors(b, a).normalize().cross(fora).normalize();
        const n = Math.max(4, Math.ceil(dist / 0.07));
        for (let k = i === 0 ? 0 : 1; k <= n; k++) {
          const u = k / n;
          const p = new THREE.Vector3().lerpVectors(a, b, u);
          const barriga = Math.sin(Math.PI * u);
          if (cai > 0) p.addScaledVector(CIMA, -cai * barriga).addScaledVector(fora, 0.012 + 0.018 * barriga);
          else {
            // deitado: o fio serpenteia um pouco, como quem largou ele ali
            p.addScaledVector(lado, Math.sin(u * Math.PI * 2 * Math.max(1, Math.round(dist / 0.45)) + i) * 0.014);
            p.addScaledVector(fora, 0.006);
          }
          pontos.push(p);
        }
      }
    }
    const curva = new THREE.CatmullRomCurve3(pontos);
    const comprimento = curva.getLength();
    const fio = new THREE.TubeGeometry(curva, Math.max(8, Math.round(comprimento * 26)), 0.0045, 4, false);
    fio.deleteAttribute('uv');
    fios.push(fio);
    const cada = t.cada ?? 0.1;
    const N = Math.max(2, Math.round(comprimento / cada));
    const deitado = !t.pronto && (t.caida ?? 0) === 0 && Math.abs(fora.y) > 0.7;
    // a superfície em que o fio está (o plano dos pregos), recuada de `folga` (o festão: a frente do armário)
    const plano = t.pregos[0].dot(fora) - (t.folga ?? 0);
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const p = curva.getPointAt(u);
      const tang = curva.getTangentAt(u);
      const lado = tang.clone().cross(fora).normalize();
      // pendurado, a lâmpada olha para baixo e um pouco para fora; deitado, para cima, tombando para os lados
      const d = deitado
        ? fora.clone().addScaledVector(lado, (rnd() - 0.5) * 0.9).addScaledVector(tang, (rnd() - 0.5) * 0.5).normalize()
        : CIMA.clone().negate().addScaledVector(fora, 0.55 + rnd() * 0.3).addScaledVector(tang, (rnd() - 0.5) * 0.6).normalize();
      // a mancha: na superfície atrás do miolo da lâmpada
      const miolo = p.clone().addScaledVector(d, 0.026);
      const luz = miolo.addScaledVector(fora, plano + 0.004 - miolo.dot(fora));
      lampadas.push({ p, d, luz, fora });
    }
  }
  const geoFio = mergeGeometries(fios)!;
  fios.forEach((f) => f.dispose());
  const fio = malha(geoFio, toon(P.fioDoPiscaDaSala), g);
  fio.name = 'fio-do-pisca-da-casa';
  fio.castShadow = false;

  const N = lampadas.length;
  const geoLamp = new THREE.SphereGeometry(1, 7, 5);
  geoLamp.scale(0.013, 0.02, 0.013);
  geoLamp.translate(0, -0.024, 0);
  const matLamp = new THREE.MeshBasicMaterial();
  const lamp = new THREE.InstancedMesh(geoLamp, matLamp, N);
  lamp.name = 'luzes-da-casa';
  const geoSoq = new THREE.CylinderGeometry(0.0105, 0.0125, 0.022, 6);
  geoSoq.translate(0, -0.006, 0);
  const soq = new THREE.InstancedMesh(geoSoq, toon(P.fioDoPiscaDaSala), N);
  soq.name = 'soquetes-da-casa';
  const geoMancha = new THREE.PlaneGeometry(1, 1);
  const mancha = new THREE.InstancedMesh(geoMancha, manchaDeLuzEmLote(), N);
  mancha.name = 'luz-do-pisca-na-parede';
  mancha.renderOrder = 2;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), um = V(1, 1, 1), BAIXO = V(0, -1, 0), Z = V(0, 0, 1);
  lampadas.forEach((l, i) => {
    q.setFromUnitVectors(BAIXO, l.d);
    lamp.setMatrixAt(i, M.compose(l.p, q, um));
    soq.setMatrixAt(i, M);
    const tam = 0.16 + ((i * 7) % 5) * 0.012;
    mancha.setMatrixAt(i, M.compose(l.luz, q.setFromUnitVectors(Z, l.fora), V(tam, tam, 1)));
  });
  for (const m of [lamp, soq, mancha]) {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    m.frustumCulled = true;
  }
  lamp.userData.semSombra = true;
  mancha.userData.semSombra = true;
  lamp.castShadow = mancha.castShadow = soq.castShadow = false;
  g.add(soq, lamp, mancha);

  const coloridas = [P.luzDoPiscaVermelha, P.luzDoPiscaVerde, P.luzDoPiscaAmarela, P.luzDoPiscaAzul].map((c) => new THREE.Color(c));
  const douradas = [P.luzDoPiscaMel, P.luzDaVela, P.luzDoPiscaMel, P.luzDoPiscaAmarela].map((c) => new THREE.Color(c));
  const apagada = new THREE.Color(P.luzDoPiscaApagada);
  const preto = new THREE.Color(0x000000);
  const tinta = new THREE.Color(), luz = new THREE.Color();
  let ligado = 0, colorida = true, relogio = 0, espera = 0;
  const pintar = (): void => {
    const cores = colorida ? coloridas : douradas;
    for (let i = 0; i < N; i++) {
      // a corrida de pisca de verdade: as quatro cores respiram uma de cada vez, e o fio inteiro acende do começo
      const atraso = (i / Math.max(1, N - 1)) * 0.6;
      const k = THREE.MathUtils.smoothstep(ligado, atraso, atraso + 0.3);
      const fase = colorida ? (i % 4) * (Math.PI / 2) : (i % 7) * 0.9;
      const respira = ligado >= 1 ? 0.72 + 0.28 * Math.max(0, Math.sin(relogio * (colorida ? 2.2 : 1.3) - fase)) : 1;
      const c = cores[i % 4];
      lamp.setColorAt(i, tinta.copy(apagada).lerp(c, k).multiplyScalar(k > 0 ? respira : 1));
      mancha.setColorAt(i, luz.copy(preto).lerp(c, k * respira * 0.55));
    }
    lamp.instanceColor!.needsUpdate = true;
    mancha.instanceColor!.needsUpdate = true;
  };
  pintar();
  return {
    group: g,
    acender(t: number, cor: boolean): void {
      ligado = t;
      colorida = cor;
      pintar();
    },
    update(dt: number): void {
      relogio += dt;
      espera -= dt;
      // a corrida é devagar: repintar 20 vezes por segundo já é a mesma imagem
      if (ligado > 0 && espera <= 0) {
        espera = 0.05;
        pintar();
      }
    },
    dispose(): void {
      matLamp.dispose();
      geoFio.dispose();
      geoLamp.dispose();
      geoSoq.dispose();
      geoMancha.dispose();
    },
  };
}

// ======================================================= o festão

/**
 * O festão de pinheiro pela curva `caminho` (no espaço de quem chama): um tubo verde escuro de miolo, os tufos de
 * agulha em volta (um lote, três verdes), um laço de veludo a cada `lacos` metros e uma pinha entre eles. `fora` é o
 * lado que se vê (o laço olha para lá).
 */
export function festaoDeCasa(caminho: THREE.Vector3[], fora: THREE.Vector3, lacos = 0.65): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'festao-da-casa';
  const rnd = sorteio(77);
  const curva = new THREE.CatmullRomCurve3(caminho);
  const comprimento = curva.getLength();
  const miolo = new THREE.TubeGeometry(curva, Math.round(comprimento * 24), 0.026, 6, false);
  malha(miolo, toon(P.arvoreDaSalaEscura), g);
  const geoTufo = new THREE.ConeGeometry(0.022, 0.1, 5);
  geoTufo.translate(0, 0.045, 0);
  const n = Math.round(comprimento * 95);
  const tufos = new THREE.InstancedMesh(geoTufo, toon(0xffffff), n);
  tufos.name = 'tufos-do-festao';
  const verdes = [P.arvoreDaSalaEscura, P.arvoreDaSalaClara, P.arvoreDaSalaPonta].map((c) => new THREE.Color(c));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(1, 1, 1);
  for (let i = 0; i < n; i++) {
    const u = (i + rnd()) / n;
    const p = curva.getPointAt(Math.min(1, u));
    const tang = curva.getTangentAt(Math.min(1, u));
    const n1 = tang.clone().cross(CIMA).normalize();
    if (n1.lengthSq() < 0.1) n1.set(1, 0, 0);
    const n2 = n1.clone().cross(tang).normalize();
    const a = rnd() * Math.PI * 2;
    const d = n1.clone().multiplyScalar(Math.cos(a)).addScaledVector(n2, Math.sin(a)).addScaledVector(tang, 0.55).normalize();
    q.setFromUnitVectors(CIMA, d);
    const e = 0.8 + rnd() * 0.45;
    tufos.setMatrixAt(i, M.compose(p.addScaledVector(d, 0.012), q, s.set(e, e, e)));
    tufos.setColorAt(i, verdes[Math.floor(rnd() * 3)]);
  }
  tufos.instanceMatrix.needsUpdate = true;
  tufos.instanceColor!.needsUpdate = true;
  tufos.computeBoundingSphere();
  g.add(tufos);
  const laco = geoLaco();
  const pinha = geoPinha();
  const quantos = Math.max(1, Math.floor(comprimento / lacos));
  const olhar = new THREE.Matrix4();
  for (let i = 0; i <= quantos; i++) {
    const u = (i + 0.5) / (quantos + 1);
    const p = curva.getPointAt(u);
    const l = malha(laco, toon(P.fitaDeVeludo), g, p.x, p.y, p.z);
    l.position.addScaledVector(fora, 0.04);
    l.quaternion.setFromRotationMatrix(olhar.lookAt(V(0, 0, 0), fora.clone().negate(), CIMA));
    l.scale.setScalar(0.07);
    if (i < quantos) {
      const pp = curva.getPointAt(u + 0.5 / (quantos + 1));
      const pi = malha(pinha, toon(P.pinha), g, pp.x, pp.y - 0.035, pp.z);
      pi.position.addScaledVector(fora, 0.03);
      pi.rotation.set(Math.PI, 0, 0.3);
      pi.scale.setScalar(0.04);
    }
  }
  return g;
}

// ======================================================= a meia de pendurar

const bordados = new Map<string, THREE.CanvasTexture>();
/** a letra (ou a patinha do Pelusa) bordada no punho, num quadrado da cor do punho */
function bordado(marca: string): THREE.CanvasTexture {
  const hit = bordados.get(marca);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#' + P.punhoDaMeia.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 128, 128);
  const tinta = '#' + P.bordadoDaMeia.toString(16).padStart(6, '0');
  ctx.fillStyle = tinta;
  if (marca === 'pata') {
    ctx.beginPath();
    ctx.ellipse(64, 76, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [x, y] of [[34, 46], [52, 32], [76, 32], [94, 46]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.font = 'italic bold 96px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(marca, 64, 70);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  bordados.set(marca, tex);
  return tex;
}

/**
 * A meia de Natal de pendurar: a origem é o GANCHO (a meia cai em `-Y`, o pé para `+X`, a frente em `+Z`). O pano
 * é a silhueta extrudada com bisel (a meia estufada), o calcanhar e a ponta são a mesma silhueta recortada um fio
 * mais grossa, o punho é de pelúcia com a `marca` bordada ('A', 'R' ou 'pata'), e a alcinha passa pelo gancho.
 */
export function meiaDeNatal(cor: number = P.meiaDeNatalVermelha, detalhe: number = P.meiaDeNatalVerde, marca = 'A', tamanho = 1): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'meia-de-natal';
  const corpo = new THREE.Group();
  corpo.scale.setScalar(tamanho);
  g.add(corpo);
  const F = 0.03;
  const bisel = { bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 10 };
  const meia = new THREE.Shape();
  meia.moveTo(-0.07, -0.07);
  meia.lineTo(-0.07, -0.29);
  meia.quadraticCurveTo(-0.078, -0.4, 0.01, -0.405);
  meia.lineTo(0.115, -0.405);
  meia.quadraticCurveTo(0.172, -0.402, 0.168, -0.348);
  meia.quadraticCurveTo(0.162, -0.298, 0.1, -0.29);
  meia.lineTo(0.07, -0.282);
  meia.lineTo(0.07, -0.07);
  meia.closePath();
  const geoMeia = new THREE.ExtrudeGeometry(meia, { depth: F, ...bisel });
  geoMeia.translate(0, 0, -F / 2);
  malha(geoMeia, toon(cor), corpo);
  // a ponta e o calcanhar: o pedaço da silhueta, 3 mm mais estufado de cada lado (o detalhe atravessa o pano)
  const ponta = new THREE.Shape();
  ponta.moveTo(0.085, -0.405);
  ponta.lineTo(0.115, -0.405);
  ponta.quadraticCurveTo(0.172, -0.402, 0.168, -0.348);
  ponta.quadraticCurveTo(0.162, -0.298, 0.1, -0.29);
  ponta.lineTo(0.085, -0.288);
  ponta.quadraticCurveTo(0.07, -0.35, 0.085, -0.405);
  const calcanhar = new THREE.Shape();
  calcanhar.moveTo(-0.07, -0.3);
  calcanhar.quadraticCurveTo(-0.078, -0.4, 0.01, -0.405);
  calcanhar.lineTo(0.02, -0.405);
  calcanhar.quadraticCurveTo(-0.005, -0.33, -0.07, -0.3);
  for (const forma of [ponta, calcanhar]) {
    const geo = new THREE.ExtrudeGeometry(forma, { depth: F + 0.006, ...bisel, bevelSize: 0.0115 });
    geo.translate(0, 0, -(F + 0.006) / 2);
    malha(geo, toon(detalhe), corpo);
  }
  // o punho de pelúcia, a alcinha e o bordado
  const punho = malha(macia(0.18, 0.085, 0.078, 0.03), toon(P.punhoDaMeia), corpo, 0, -0.062, 0);
  punho.rotation.z = -0.03;
  const letra = malha(new THREE.PlaneGeometry(0.062, 0.062), toon(0xffffff, { mapa: bordado(marca) }), corpo, 0.012, -0.064, 0.0405);
  letra.rotation.z = -0.03;
  const alca = malha(new THREE.TorusGeometry(0.018, 0.0045, 6, 14), toon(detalhe), corpo, -0.055, -0.012, 0);
  alca.scale.y = 1.3;
  // o gancho dourado em que ela está pendurada
  const gancho = new THREE.TorusGeometry(0.012, 0.003, 5, 10, Math.PI * 1.3);
  const m = malha(gancho, toon(P.ganchoDourado), g, -0.055 * tamanho, 0.004, 0);
  m.rotation.set(Math.PI / 2, 0, 0.6);
  return g;
}

// ======================================================= o bico-de-papagaio

/** a folha (e a bráctea): a lança larga dobrada na nervura e curvada para baixo na ponta, a base na origem e a ponta em +Z */
function geoFolhaLarga(comprimento: number, largura: number): THREE.BufferGeometry {
  const forma = new THREE.Shape();
  forma.moveTo(0, 0);
  forma.bezierCurveTo(largura * 0.7, comprimento * 0.15, largura * 0.62, comprimento * 0.7, 0, comprimento);
  forma.bezierCurveTo(-largura * 0.62, comprimento * 0.7, -largura * 0.7, comprimento * 0.15, 0, 0);
  const geo = new THREE.ShapeGeometry(forma, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const t = y / comprimento;
    // a calha da nervura (as bordas sobem) e a ponta caindo
    pos.setXYZ(i, x, Math.abs(x) * 0.55 - t * t * comprimento * 0.22, y);
  }
  geo.computeVertexNormals();
  return geo;
}

/** a poinsétia de três cabeças no vaso de papel laminado com a fita de veludo, uns 55 cm de altura */
export function bicoDePapagaioNoVaso(semente = 3): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'bico-de-papagaio';
  const rnd = sorteio(semente * 131 + 7);
  // o vaso: o perfil girado, e o papel laminado amassado (o raio tremendo com o ângulo) virado para fora na boca
  const perfil = [V(0.0, 0, 0), V(0.1, 0, 0), V(0.115, 0.04, 0), V(0.14, 0.2, 0), V(0.165, 0.25, 0), V(0.18, 0.27, 0)].map((p) => new THREE.Vector2(p.x, p.y));
  const vaso = new THREE.LatheGeometry(perfil, 22);
  const pos = vaso.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const k = 1 + 0.05 * Math.sin(a * 11) * Math.min(1, y / 0.08) + 0.03 * Math.sin(a * 5 + 1);
    pos.setXYZ(i, x * k, y, z * k);
  }
  vaso.computeVertexNormals();
  malha(vaso, toon(P.vasoLaminado, { glow: 0.06, doubleSide: true }), g);
  const fita = malha(new THREE.TorusGeometry(0.148, 0.014, 6, 28), toon(P.fitaDeVeludo), g, 0, 0.2, 0);
  fita.rotation.x = Math.PI / 2;
  const laco = malha(geoLaco(), toon(P.fitaDeVeludo), g, 0, 0.2, 0.15);
  laco.scale.setScalar(0.075);
  const terra = malha(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 20), toon(P.terraDoVaso), g, 0, 0.235, 0);
  terra.receiveShadow = true;
  const folha = geoFolhaLarga(0.14, 0.1);
  const bractea = geoFolhaLarga(0.12, 0.075);
  const miolo = new THREE.SphereGeometry(0.009, 6, 4);
  const cabecas: Array<[number, number, number, number]> = [[0, 0.46, 0, 1], [0.08, 0.4, 0.05, 0.85], [-0.07, 0.38, -0.05, 0.9]];
  for (const [cx, cy, cz, e] of cabecas) {
    const cabeca = new THREE.Group();
    cabeca.position.set(cx, cy, cz);
    cabeca.scale.setScalar(e);
    cabeca.rotation.y = rnd() * Math.PI;
    g.add(cabeca);
    // o talo até a terra
    const talo = new THREE.CylinderGeometry(0.006, 0.008, cy - 0.24, 5);
    const t = malha(talo, toon(P.folhaDePoinsetia), g, cx * 0.6, (cy + 0.24) / 2, cz * 0.6);
    t.rotation.set(cz * 1.2, 0, -cx * 1.2);
    // as folhas verdes por baixo, as brácteas em dois andares por cima, o miolo amarelinho
    // a folha é uma lâmina só: as duas faces (de cima se vê o rosto, de lado o avesso)
    const anel = (geo: THREE.BufferGeometry, cor: number, quantas: number, inclinacao: number, alto: number, escala: number, giro: number): void => {
      for (let i = 0; i < quantas; i++) {
        const f = malha(geo, toon(cor, { doubleSide: true }), cabeca, 0, alto, 0);
        f.rotation.set(0, giro + (i / quantas) * Math.PI * 2 + (rnd() - 0.5) * 0.3, 0, 'YXZ');
        f.rotateX(-inclinacao + (rnd() - 0.5) * 0.15);
        f.scale.setScalar(escala * (0.9 + rnd() * 0.2));
      }
    };
    anel(folha, P.folhaDePoinsetia, 6, -0.15, -0.035, 1, 0.3);
    anel(bractea, P.bicoDePapagaio, 6, 0.12, -0.012, 1, 0);
    anel(bractea, P.bicoDePapagaio, 5, 0.5, 0.0, 0.7, 0.5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      malha(miolo, toon(P.mioloDoBicoDePapagaio), cabeca, Math.cos(a) * 0.014, 0.012, Math.sin(a) * 0.014);
    }
  }
  return g;
}

// ======================================================= a casinha de biscoito

/** a casinha de gengibre: ~30 cm de comprido no prato, a frente (a porta) para +Z */
export function casinhaDeBiscoito(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'casinha-de-biscoito';
  const rnd = sorteio(19);
  const massa = toon(P.biscoitoMassa);
  const glace = toon(P.glaceDeBiscoito);
  // o prato e a neve de açúcar em volta
  const prato = new THREE.LatheGeometry([V(0, 0, 0), V(0.19, 0, 0), V(0.205, 0.012, 0), V(0.2, 0.018, 0), V(0.17, 0.012, 0), V(0, 0.012, 0)].map((p) => new THREE.Vector2(p.x, p.y)), 28);
  malha(prato, toon(P.pratoDeLouca), g);
  const neve = malha(new THREE.CylinderGeometry(0.16, 0.165, 0.008, 24), glace, g, 0, 0.015, 0);
  neve.scale.z = 0.8;
  // as paredes: a casinha de frente (a empena) extrudada no fundo
  const L = 0.16, A = 0.1, C = 0.17, FUNDO = 0.13;
  const empena = new THREE.Shape();
  empena.moveTo(-L / 2, 0);
  empena.lineTo(L / 2, 0);
  empena.lineTo(L / 2, A);
  empena.lineTo(0, C);
  empena.lineTo(-L / 2, A);
  empena.closePath();
  const casa = new THREE.ExtrudeGeometry(empena, { depth: FUNDO, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 });
  casa.translate(0, 0, -FUNDO / 2);
  malha(casa, massa, g, 0, 0.019, 0);
  // o telhado: duas tampas de biscoito cobertas de glacê, com o beiral escorrendo
  const meiaAgua = Math.hypot(L / 2 + 0.03, C - A) + 0.01;
  const inclinacao = Math.atan2(C - A, L / 2);
  for (const lado of [-1, 1]) {
    const agua = new THREE.Group();
    agua.position.set(0, 0.019 + C + 0.004, 0);
    agua.rotation.z = -lado * inclinacao;
    g.add(agua);
    const telha = malha(macia(meiaAgua, 0.016, FUNDO + 0.05, 0.006), massa, agua, lado * meiaAgua / 2, 0, 0);
    telha.castShadow = true;
    const cobertura = malha(macia(meiaAgua - 0.008, 0.012, FUNDO + 0.04, 0.006), glace, agua, lado * meiaAgua / 2, 0.009, 0);
    cobertura.castShadow = false;
    // as gotas de glacê escorrendo na beira de baixo
    for (let i = 0; i < 9; i++) {
      const z = -(FUNDO + 0.03) / 2 + (i / 8) * (FUNDO + 0.03);
      const gota = malha(new THREE.SphereGeometry(0.008, 6, 5), glace, agua, lado * (meiaAgua - 0.004), -0.004, z);
      gota.scale.y = 1.4 + rnd() * 0.9;
    }
    // as balinhas em fila no telhado
    const balas = [P.bolaVermelha, P.bolaVerde, P.festaoDourado, P.bolaRosa];
    for (let f = 0; f < 2; f++) {
      for (let i = 0; i < 5; i++) {
        const z = -FUNDO / 2 + 0.015 + (i / 4) * (FUNDO - 0.03);
        const b = malha(new THREE.SphereGeometry(0.008, 7, 5), toon(balas[(i + f * 2) % 4], { glow: 0.08 }), agua, lado * (0.03 + f * 0.035), 0.017, z);
        b.scale.y = 0.75;
      }
    }
  }
  // a cumeeira de glacê e a chaminé
  const cume = malha(new THREE.CylinderGeometry(0.008, 0.008, FUNDO + 0.05, 8), glace, g, 0, 0.019 + C + 0.012, 0);
  cume.rotation.x = Math.PI / 2;
  malha(macia(0.03, 0.05, 0.03, 0.004), massa, g, 0.045, 0.019 + C - 0.005, -0.03);
  malha(macia(0.036, 0.008, 0.036, 0.004), glace, g, 0.045, 0.019 + C + 0.022, -0.03);
  // a porta de chocolate em arco, a maçaneta, as janelinhas acesas com a moldura de glacê, o friso
  const porta = new THREE.Shape();
  porta.moveTo(-0.022, 0);
  porta.lineTo(0.022, 0);
  porta.lineTo(0.022, 0.04);
  porta.absarc(0, 0.04, 0.022, 0, Math.PI, false);
  porta.closePath();
  const geoPorta = new THREE.ExtrudeGeometry(porta, { depth: 0.008, bevelEnabled: false, curveSegments: 8 });
  malha(geoPorta, toon(P.biscoitoGota), g, 0, 0.019, FUNDO / 2 + 0.002);
  malha(new THREE.SphereGeometry(0.004, 6, 4), toon(P.festaoDourado), g, 0.012, 0.045, FUNDO / 2 + 0.012);
  // a face da parede fica 4 mm para fora do desenho (o bisel): o vidro aceso logo na frente dela, e a moldura de
  // glacê (quatro filetes e a cruz) na frente do vidro
  const BISEL = 0.004;
  const filete = (l: number, a: number): THREE.BufferGeometry => macia(l, a, 0.006, 0.002);
  const janelas: Array<[number, number, number]> = [[-0.052, FUNDO / 2 + BISEL, 0], [0.052, FUNDO / 2 + BISEL, 0], [L / 2 + BISEL, 0, Math.PI / 2]];
  for (const [x, z, giro] of janelas) {
    const janela = new THREE.Group();
    janela.position.set(x, 0.019 + 0.06, z);
    janela.rotation.y = giro;
    g.add(janela);
    malha(new THREE.PlaneGeometry(0.03, 0.028), toon(P.luzDaVela, { glow: 0.7 }), janela, 0, 0, 0.0015);
    for (const lado of [-1, 1]) {
      malha(filete(0.04, 0.006), glace, janela, 0, lado * 0.017, 0.004);
      malha(filete(0.006, 0.028), glace, janela, lado * 0.017, 0, 0.0045);
    }
    malha(filete(0.004, 0.028), glace, janela, 0, 0, 0.0035);
    malha(filete(0.03, 0.004), glace, janela, 0, 0, 0.0038);
  }
  // o friso de glacê em zigue-zague no pé da parede da frente
  const pontos: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) pontos.push(V(-L / 2 + (i / 16) * L, 0.019 + 0.012 + (i % 2) * 0.01, FUNDO / 2 + 0.006));
  malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 48, 0.0035, 5, false), glace, g);
  // a bengalinha encostada do lado da porta e dois pinheirinhos de bala de goma
  const bengala = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0.07, 0), V(0.006, 0.083, 0), V(0.018, 0.084, 0), V(0.024, 0.074, 0)]);
  const b = malha(new THREE.TubeGeometry(bengala, 20, 0.0045, 6, false), toon(P.fitaDeBengala), g, 0.04, 0.019, FUNDO / 2 + 0.03);
  b.rotation.y = -0.5;
  for (const [x, z, e] of [[-0.12, 0.06, 1], [0.125, 0.07, 0.8], [-0.115, -0.07, 0.85]] as const) {
    const pinheirinho = malha(new THREE.ConeGeometry(0.025, 0.07, 8), toon(P.bolaVerde), g, x, 0.019 + 0.035 * e, z);
    pinheirinho.scale.setScalar(e);
    malha(new THREE.SphereGeometry(0.006, 6, 4), toon(P.festaoDourado, { glow: 0.1 }), g, x, 0.019 + 0.072 * e, z);
  }
  return g;
}

// ======================================================= biscoitos e leite

/** o bonequinho de gengibre: a silhueta (cabeça, braços, pernas) extrudada com bisel, deitado, cabeça em -Z */
function geoBonequinho(): THREE.BufferGeometry {
  const f = new THREE.Shape();
  const r = 0.016;
  f.moveTo(-0.008, 0.012);
  f.absarc(0, 0.026, r, -Math.PI / 2 - 0.5, Math.PI * 1.5 + 0.5, false);
  f.lineTo(0.008, 0.012);
  f.lineTo(0.03, 0.008);
  f.quadraticCurveTo(0.038, 0.0, 0.03, -0.006);
  f.lineTo(0.014, -0.004);
  f.lineTo(0.022, -0.034);
  f.quadraticCurveTo(0.02, -0.044, 0.01, -0.04);
  f.lineTo(0, -0.022);
  f.lineTo(-0.01, -0.04);
  f.quadraticCurveTo(-0.02, -0.044, -0.022, -0.034);
  f.lineTo(-0.014, -0.004);
  f.lineTo(-0.03, -0.006);
  f.quadraticCurveTo(-0.038, 0.0, -0.03, 0.008);
  f.closePath();
  const geo = new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 6 });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** o pratinho com três bonequinhos de gengibre (os botões e o sorriso de glacê) e o copo de leite do lado */
export function biscoitosELeite(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'biscoitos-e-leite';
  const prato = new THREE.LatheGeometry([V(0, 0, 0), V(0.09, 0, 0), V(0.105, 0.012, 0), V(0.1, 0.016, 0), V(0.085, 0.008, 0), V(0, 0.008, 0)].map((p) => new THREE.Vector2(p.x, p.y)), 24);
  malha(prato, toon(P.pratoDeLouca), g);
  const boneco = geoBonequinho();
  const glace = toon(P.glaceDeBiscoito);
  const botao = new THREE.SphereGeometry(0.0035, 5, 4);
  // dois deitados lado a lado, sem se tocar (no mesmo plano, encostados, eles serrilhariam), e o terceiro por cima,
  // tombado
  for (const [x, z, giro, y, tomba] of [[-0.05, -0.016, 0.2, 0.012, 0], [0.05, -0.02, -0.2, 0.012, 0], [0.0, 0.036, 2.9, 0.022, 0.14]] as const) {
    const b = new THREE.Group();
    b.position.set(x, y, z);
    b.rotation.set(0, giro, tomba);
    g.add(b);
    malha(boneco, toon(P.biscoitoMassa), b);
    for (const dz of [0.0, 0.012]) malha(botao, toon(P.bolaVermelha), b, 0, 0.009, dz);
    for (const dx of [-0.006, 0.006]) malha(botao, glace, b, dx, 0.009, -0.03);
  }
  // o copo de leite: o vidro é a borda, e o leite é o que se vê
  const copo = new THREE.Group();
  copo.position.set(0.15, 0, 0.02);
  g.add(copo);
  malha(new THREE.CylinderGeometry(0.03, 0.026, 0.1, 18), toon(P.leiteNoCopo), copo, 0, 0.05, 0);
  const borda = malha(new THREE.TorusGeometry(0.031, 0.003, 5, 18), toon(P.pratoDeLouca), copo, 0, 0.1, 0);
  borda.rotation.x = Math.PI / 2;
  return g;
}

// ======================================================= o floco de papel

/** o floco recortado em papel (seis braços com galhinhos), deitado no plano XY, ~`tamanho` de ponta a ponta */
export function flocoDePapel(tamanho = 0.16, semente = 1): THREE.Mesh {
  const rnd = sorteio(semente * 17 + 3);
  const pecas: THREE.BufferGeometry[] = [];
  const r = tamanho / 2;
  const galhos = 2 + Math.floor(rnd() * 2);
  const largura = r * (0.08 + rnd() * 0.04);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const braco = new THREE.PlaneGeometry(largura, r);
    braco.translate(0, r / 2, 0);
    braco.rotateZ(a);
    pecas.push(braco);
    for (let k = 1; k <= galhos; k++) {
      const onde = (k / (galhos + 1)) * r * 0.95;
      const comp = r * (0.42 - k * 0.08) * (0.8 + rnd() * 0.4);
      for (const lado of [-1, 1]) {
        const galho = new THREE.PlaneGeometry(largura * 0.8, comp);
        galho.translate(0, comp / 2, 0);
        galho.rotateZ(lado * 0.9);
        galho.translate(0, onde, 0);
        galho.rotateZ(a);
        pecas.push(galho);
      }
    }
  }
  const miolo = new THREE.CircleGeometry(r * 0.16, 6);
  pecas.push(miolo);
  pecas.forEach((p) => { p.deleteAttribute('uv'); });
  const geo = mergeGeometries(pecas.map((p) => p.index ? p.toNonIndexed() : p))!;
  const m = new THREE.Mesh(geo, toon(P.flocoDePapel, { doubleSide: true, glow: 0.3 }));
  m.userData.peca = 'floco-de-papel';
  m.castShadow = false;
  return m;
}

// ======================================================= a almofada de tricô

let tricoDaAlmofada: THREE.CanvasTexture | null = null;
/** a frente da almofada: o tricô vermelho com a faixa de flocos, o pinheirinho no meio e a barra de zigue-zague */
function trico(): THREE.CanvasTexture {
  if (tricoDaAlmofada) return tricoDaAlmofada;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const hex = (n: number): string => '#' + n.toString(16).padStart(6, '0');
  ctx.fillStyle = hex(P.almofadaDeTrico);
  ctx.fillRect(0, 0, 256, 256);
  // os pontinhos em V do tricô
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let y = 4; y < 256; y += 10) {
    for (let x = 4; x < 256; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 4, y + 6);
      ctx.lineTo(x + 8, y);
      ctx.stroke();
    }
  }
  ctx.fillStyle = hex(P.punhoDaMeia);
  // as barras de zigue-zague em cima e embaixo
  for (const y0 of [22, 222]) {
    for (let x = 0; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, y0 + 8);
      ctx.lineTo(x + 8, y0);
      ctx.lineTo(x + 16, y0 + 8);
      ctx.lineTo(x + 8, y0 + 14);
      ctx.closePath();
      ctx.fill();
    }
  }
  // o pinheirinho de pixel no meio, e quatro flocos
  const px = (x: number, y: number): void => ctx.fillRect(x * 10, y * 10, 9, 9);
  const arvore = ['....#....', '...###...', '..#####..', '...###...', '..#####..', '.#######.', '....#....'];
  arvore.forEach((linha, j) => [...linha].forEach((ch, i) => { if (ch === '#') px(8 + i, 8 + j); }));
  for (const [cx, cy] of [[4, 9], [21, 9], [4, 15], [21, 15]]) {
    px(cx, cy); px(cx - 1, cy); px(cx + 1, cy); px(cx, cy - 1); px(cx, cy + 1);
  }
  tricoDaAlmofada = new THREE.CanvasTexture(c);
  tricoDaAlmofada.colorSpace = THREE.SRGBColorSpace;
  return tricoDaAlmofada;
}

/** a almofada de tricô (o mesmo tamanho das do sofá), com a frente desenhada para +Z */
export function almofadaDeNatal(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'almofada-de-natal';
  malha(macia(0.38, 0.36, 0.13, 0.065), toon(P.almofadaDeTrico), g);
  const frente = malha(new THREE.PlaneGeometry(0.3, 0.28), toon(0xffffff, { mapa: trico() }), g, 0, 0, 0.0655);
  frente.castShadow = false;
  return g;
}
