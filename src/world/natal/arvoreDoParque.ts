import * as THREE from 'three';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { veludo } from '../roupasDaBoutique';
import { haloDeLampada } from '../furniture';
import { fundir } from '../fundir';
import { embrulho, fofo } from './papaiNoel';

/*
 * A ÁRVORE DE NATAL GRANDE DO PARQUE (o dia de Natal, `eventos/natal/noParque.ts`):
 * no meio do cruzamento dos caminhos do Villa-Lobos, num canteiro redondo de
 * tijolo com a beira de neve. ~6,3 m: o pé de tijolo, a saia de pano com a
 * barra de pelúcia, o tronco, SEIS andares de galhos (cada um uma saia de pontas
 * caídas, com a neve escorrendo por cima em casca própria e um andar de dentro,
 * mais escuro, para dar fundura), o festão dourado em espiral, as bolas e as
 * luzinhas em lote (as luzes piscam numa onda, sem luz de verdade), a estrela de
 * pontas lapidadas girando devagar com o halo, e os presentes embaixo.
 *
 * O que não se mexe é UMA malha por material (`fundir`); as bolas, as luzes e a
 * estrela vão por fora (lote e giro). A origem é o chão no centro do canteiro.
 */

/** a árvore inteira cresce por igual (o canteiro, os andares e a estrela) */
export const ESCALA_DA_ARVORE = 1.15;
export const RAIO_DO_CANTEIRO = 1.95 * ESCALA_DA_ARVORE;
/** os andares, para quem mede a sombra da árvore (já na escala) */
export const ANDARES_DA_ARVORE = (): ReadonlyArray<readonly [number, number, number]> =>
  ANDARES.map(([y, r, h]) => [y * ESCALA_DA_ARVORE, r * ESCALA_DA_ARVORE, h * ESCALA_DA_ARVORE] as const);

/** os andares: [altura da base, raio da base, altura do cone] */
const ANDARES: ReadonlyArray<readonly [number, number, number]> = [
  [0.95, 1.78, 1.35], [1.62, 1.5, 1.25], [2.28, 1.24, 1.15], [2.9, 0.98, 1.05], [3.48, 0.74, 0.95], [4.02, 0.5, 0.92],
];
const TOPO = 4.94;

/** um andar de galhos: o cone com a barra em pontas caídas (as pontas dos galhos) */
export function saiaDeGalhos(r: number, h: number, pontas: number, caida: number, semente: number): THREE.BufferGeometry {
  const N = pontas * 2;
  const geo = new THREE.ConeGeometry(r, h, N, 4, true);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = (h / 2 - y) / h; // 0 no topo, 1 na barra
    const a = Math.atan2(z, x);
    const ponta = Math.cos(a * pontas + semente) * 0.5 + 0.5; // 1 na ponta, 0 no vão
    const fora = 1 + k * k * (0.12 * ponta - 0.04);
    pos.setXYZ(i, x * fora, y - k ** 3 * caida * ponta, z * fora);
  }
  geo.computeVertexNormals();
  geo.translate(0, h / 2, 0);
  return geo;
}

/** a neve por cima de um andar: a casca do alto do cone, com a beira em gotas escorrendo */
function neveDoAndar(r: number, h: number, semente: number): THREE.BufferGeometry {
  const N = 40;
  const geo = new THREE.ConeGeometry(r * 0.55 * 1.04, h * 0.55, N, 3, true);
  const pos = geo.getAttribute('position');
  const hh = h * 0.55;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = (hh / 2 - y) / hh;
    const a = Math.atan2(z, x);
    // a beira em gotas MACIAS: escalopes largos (a neve escorre em ondas, sem lasca)
    const gota = (0.5 + 0.5 * Math.cos(a * 6 + semente)) ** 2 * 0.11 + (0.5 + 0.5 * Math.cos(a * 13 + semente * 2)) ** 2 * 0.035;
    pos.setXYZ(i, x * 1.03, y - k ** 2 * gota * h, z * 1.03);
  }
  geo.computeVertexNormals();
  geo.translate(0, h - hh / 2 + 0.01, 0);
  return geo;
}

/** um ponto na superfície de um andar, no ângulo `a` e na fração `k` da altura (0 na barra, 1 no topo) */
function naSaia(i: number, a: number, k: number, folga = 0.04): THREE.Vector3 {
  const [y0, r, h] = ANDARES[i];
  const rr = r * (1 - k) * 1.04 + folga;
  return new THREE.Vector3(Math.cos(a) * rr, y0 + h * k - (k < 0.15 ? 0.05 : 0), Math.sin(a) * rr);
}

export interface ArvoreDoParque {
  group: THREE.Group;
  /** as luzes piscando e a estrela girando */
  update(dt: number): void;
  /** onde a estrela está, no grupo (a câmera da memória olha para ela) */
  readonly estrela: THREE.Object3D;
  /**
   * O SHOW do pisca-pisca, enquanto a câmera passeia em volta (NATAL.md §5): as luzes trocam de jogo a cada
   * 2,6 s (a corrida subindo depressa, o alterna-alterna, os grupinhos correndo) e o halo da estrela pulsa
   * mais. Entra e sai devagar, misturado com o pisca de sempre.
   */
  espetaculo(ligado: boolean): void;
}

export function arvoreDeNatalDoParque(): ArvoreDoParque {
  const g = new THREE.Group();
  g.name = 'arvore-de-natal-do-parque';
  const fixo = new THREE.Group();
  g.add(fixo);

  // ------------------------------------------------- o canteiro de tijolo, com a beira de neve
  const R = 1.95;
  const muro = new THREE.LatheGeometry([
    [R - 0.2, 0], [R, 0], [R + 0.02, 0.06], [R, 0.42], [R - 0.2, 0.42], [R - 0.22, 0.3],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 48);
  const tijolo = toon(P.canteiroDeTijolo, { mapa: veludo() });
  fixo.add(new THREE.Mesh(muro, tijolo));
  // as juntas: anéis finos mais escuros, deitados
  for (const y of [0.14, 0.28]) {
    const junta = new THREE.Mesh(new THREE.TorusGeometry(R + 0.012, 0.008, 4, 64), toon(P.troncoDaArvoreGrande));
    junta.rotation.x = Math.PI / 2;
    junta.position.y = y;
    fixo.add(junta);
  }
  const neve = toon(P.neveNosGalhos);
  const beira = new THREE.Mesh(fofo(new THREE.TorusGeometry(R - 0.1, 0.11, 10, 64), 0.025, 22, 4), neve);
  beira.rotation.x = Math.PI / 2;
  beira.position.y = 0.44;
  beira.scale.set(1, 1, 0.55);
  fixo.add(beira);
  // a terra e, por cima, a saia de pano vermelho em gomos com a barra de pelúcia
  const terra = new THREE.Mesh(new THREE.CircleGeometry(R - 0.18, 40), toon(P.troncoDaArvoreGrande));
  terra.rotation.x = -Math.PI / 2;
  terra.position.y = 0.38;
  fixo.add(terra);
  const saia = new THREE.LatheGeometry([[0.25, 0.62], [0.7, 0.52], [1.25, 0.43], [1.55, 0.405]].map(([r, y]) => new THREE.Vector2(r, y)), 48);
  const sp = saia.getAttribute('position');
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), z = sp.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
    sp.setY(i, sp.getY(i) + Math.sin(a * 9) * 0.025 * (r / 1.55));
  }
  saia.computeVertexNormals();
  fixo.add(new THREE.Mesh(saia, toon(P.saiaDaArvore, { mapa: veludo(), doubleSide: true })));
  const barraDaSaia = new THREE.Mesh(fofo(new THREE.TorusGeometry(1.55, 0.05, 8, 64), 0.012, 40, 2), neve);
  barraDaSaia.rotation.x = Math.PI / 2;
  barraDaSaia.position.y = 0.41;
  fixo.add(barraDaSaia);

  // ------------------------------------------------- o tronco
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.9, 12), toon(P.troncoDaArvoreGrande));
  tronco.position.y = 0.6 + 0.45 - 0.1;
  fixo.add(tronco);

  // ------------------------------------------------- os seis andares, com o de dentro e a neve
  const verde = toon(P.arvoreGrandeClara);
  const escuro = toon(P.arvoreGrandeEscura);
  ANDARES.forEach(([y0, r, h], i) => {
    const dentro = new THREE.Mesh(saiaDeGalhos(r * 0.82, h * 0.96, 9 + i, 0.08, i * 1.7), escuro);
    dentro.position.y = y0 + 0.06;
    dentro.rotation.y = i * 0.4 + 0.2;
    fixo.add(dentro);
    const fora = new THREE.Mesh(saiaDeGalhos(r, h, 11 + i, 0.16 + 0.02 * (5 - i), i * 1.3), verde);
    fora.position.y = y0;
    fora.rotation.y = i * 0.55;
    fixo.add(fora);
    // a neve em casca só no andar de cima (o único que mostra o alto): nos outros, o alto fica por dentro
    // do andar seguinte, e a casca furava a saia dele em lascas brancas — lá a neve vai nas pontas
    if (i === ANDARES.length - 1) {
      const casca = new THREE.Mesh(neveDoAndar(r, h, i * 2.1), neve);
      casca.position.y = y0;
      casca.rotation.y = i * 0.9;
      fixo.add(casca);
    }
  });
  // a ponta, para a estrela pousar
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 10), verde);
  ponta.position.y = TOPO - 0.08;
  fixo.add(ponta);

  // ------------------------------------------------- o festão dourado em espiral
  const voltas = 4.3;
  const pontosDoFestao: THREE.Vector3[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160;
    const y = 1.05 + t * (TOPO - 1.35);
    // o raio da árvore naquela altura, mais um tico (o festão pousa por fora dos galhos)
    let rr = 0.3;
    for (const [y0, r, h] of ANDARES) if (y >= y0 && y <= y0 + h) rr = Math.max(rr, r * (1 - (y - y0) / h));
    const a = t * voltas * Math.PI * 2;
    pontosDoFestao.push(new THREE.Vector3(Math.cos(a) * (rr * 0.86 + 0.08), y - 0.05 * Math.sin(a * 3), Math.sin(a) * (rr * 0.86 + 0.08)));
  }
  const festao = new THREE.Mesh(
    fofo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontosDoFestao), 420, 0.045, 7, false), 0.018, 60, 6),
    toon(P.festaoDourado, { glow: 0.18 }),
  );
  fixo.add(festao);

  // ------------------------------------------------- os presentes embaixo, em volta do tronco
  const papeis: Array<[number, number]> = [
    [P.bolaVermelha, P.festaoDourado], [P.cachecolPinho, P.peluciaBranca], [P.bolaAzul, P.bolaPrateada],
    [P.festaoDourado, P.bolaVermelha], [P.bolaRosa, P.peluciaBranca], [P.peluciaBranca, P.bolaVermelha],
    [P.cachecolVinho, P.festaoDourado], [P.bolaPrateada, P.bolaAzul], [P.cachecolCreme, P.cachecolPinho],
  ];
  papeis.forEach(([papel, fita], i) => {
    const a = (i / papeis.length) * Math.PI * 2 + 0.3;
    const lado = 0.24 + ((i * 7) % 4) * 0.06;
    const caixa = embrulho(lado, papel, fita);
    const rr = 0.78 + (i % 2) * 0.38;
    caixa.position.set(Math.cos(a) * rr, 0.46, Math.sin(a) * rr);
    caixa.rotation.y = a * 1.7;
    fixo.add(caixa);
  });

  fundir(fixo);

  // ------------------------------------------------- as PONTAS DOS GALHOS: tufos de agulha em volta da barra de
  // cada andar (um lote só), apontando para fora e para baixo — é o que tira a cara de cone liso
  const tufosPorAndar = [22, 19, 16, 13, 10, 8];
  const totalTufos = tufosPorAndar.reduce((a, b) => a + b, 0);
  const geoTufo = new THREE.ConeGeometry(0.13, 0.42, 6);
  geoTufo.rotateX(Math.PI / 2); // a ponta para +Z
  const tufos = new THREE.InstancedMesh(geoTufo, toon(P.arvoreGrandeClara), totalTufos);
  tufos.name = 'pontas-dos-galhos';
  {
    const mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), ss = new THREE.Vector3(), e = new THREE.Euler();
    let k = 0;
    tufosPorAndar.forEach((qtd, i) => {
      const [y0, r] = ANDARES[i];
      for (let j = 0; j < qtd; j++) {
        const a = (j / qtd) * Math.PI * 2 + i * 0.37 + (j % 2) * 0.08;
        const rr = r * (0.92 + ((j * 7) % 3) * 0.03);
        const p = new THREE.Vector3(Math.cos(a) * rr, y0 + 0.05 + ((j * 5) % 3) * 0.04, Math.sin(a) * rr);
        // virado para fora (o +Z do tufo na direção do raio) e caído um tico
        e.set(0.5, Math.atan2(Math.cos(a), Math.sin(a)), 0, 'YXZ');
        qq.setFromEuler(e);
        const tam = 0.9 - i * 0.07 + ((j * 3) % 4) * 0.05;
        tufos.setMatrixAt(k++, mm.compose(p, qq, ss.set(tam, tam, tam)));
      }
    });
  }
  tufos.castShadow = true;
  g.add(tufos);
  // a NEVE NAS PONTAS: um montinho achatado em cima de cada tufo (um lote só)
  const montes = new THREE.InstancedMesh(fofo(new THREE.SphereGeometry(1, 10, 6), 0.12, 6, 7), toon(P.neveNosGalhos), totalTufos);
  montes.name = 'neve-nas-pontas';
  {
    const mm = new THREE.Matrix4(), ss = new THREE.Vector3(), pp = new THREE.Vector3(), qq = new THREE.Quaternion(), e = new THREE.Euler();
    for (let k = 0; k < totalTufos; k++) {
      tufos.getMatrixAt(k, mm);
      mm.decompose(pp, qq, ss);
      // um pouco para fora do pé do tufo e por cima dele
      const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(qq);
      pp.addScaledVector(dir, 0.08 * ss.x).add(new THREE.Vector3(0, 0.07 * ss.x, 0));
      qq.setFromEuler(e.set(0, Math.atan2(dir.x, dir.z), 0));
      montes.setMatrixAt(k, mm.compose(pp, qq, ss.set(0.11 * ss.x, 0.045 * ss.x, 0.15 * ss.x)));
    }
  }
  g.add(montes);

  // ------------------------------------------------- as bolas (um lote, cor por bola)
  const coresDasBolas = [P.bolaVermelha, P.bolaDourada, P.bolaAzul, P.bolaPrateada, P.bolaRosa].map((c) => new THREE.Color(c));
  const bolasPorAndar = [14, 12, 10, 8, 6, 4];
  const totalBolas = bolasPorAndar.reduce((a, b) => a + b, 0);
  const bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), toon(0xffffff), totalBolas);
  bolas.name = 'bolas-da-arvore';
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  let n = 0;
  bolasPorAndar.forEach((qtd, i) => {
    for (let j = 0; j < qtd; j++) {
      const a = (j / qtd) * Math.PI * 2 + i * 0.7;
      const p = naSaia(i, a, 0.1 + ((j * 5) % 3) * 0.12, 0.06);
      const r = 0.1 + ((j + i) % 3) * 0.025 - i * 0.008;
      p.y -= r * 0.6;
      bolas.setMatrixAt(n, m.compose(p, q, s.setScalar(r)));
      bolas.setColorAt(n, coresDasBolas[(j + i * 2) % coresDasBolas.length]);
      n++;
    }
  });
  bolas.castShadow = true;
  g.add(bolas);
  // o brilho de cada bola: um pontinho claro no alto (lote também)
  const brilhos = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), flat(P.peluciaBranca), totalBolas);
  for (let i = 0; i < totalBolas; i++) {
    bolas.getMatrixAt(i, m);
    const p = new THREE.Vector3().setFromMatrixPosition(m);
    const r = new THREE.Vector3().setFromMatrixScale(m).x;
    const dir = new THREE.Vector3(p.x, 0, p.z).normalize();
    brilhos.setMatrixAt(i, m.compose(p.clone().addScaledVector(dir, r * 0.75).add(new THREE.Vector3(0, r * 0.45, 0)), q, s.setScalar(r * 0.22)));
  }
  g.add(brilhos);

  // ------------------------------------------------- as luzinhas, numa espiral defasada do festão
  const NL = 150;
  const luzes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), flat(0xffffff), NL);
  luzes.name = 'luzes-da-arvore';
  for (let i = 0; i < NL; i++) {
    const t = i / (NL - 1);
    const y = 1.0 + t * (TOPO - 1.25);
    let rr = 0.25;
    for (const [y0, r, h] of ANDARES) if (y >= y0 && y <= y0 + h) rr = Math.max(rr, r * (1 - (y - y0) / h));
    const a = t * 5.2 * Math.PI * 2 + Math.PI;
    const p = new THREE.Vector3(Math.cos(a) * (rr * 0.9 + 0.07), y, Math.sin(a) * (rr * 0.9 + 0.07));
    luzes.setMatrixAt(i, m.compose(p, q, s.setScalar(0.045)));
  }
  luzes.userData.semSombra = true;
  luzes.castShadow = false;
  g.add(luzes);
  const coresDasLuzes = [P.fogoDourado, P.fogoVermelho, P.fogoVerde, P.fogoAzul, P.fogoRosa].map((c) => new THREE.Color(c));
  const apagada = new THREE.Color(P.troncoDaArvoreGrande);
  const tinta = new THREE.Color();

  // ------------------------------------------------- a estrela, lapidada, girando com o halo
  const estrela = new THREE.Group();
  estrela.name = 'estrela-da-arvore';
  estrela.position.y = TOPO + 0.32;
  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? 0.17 : 0.4;
    if (i === 0) forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  forma.closePath();
  const geoEstrela = new THREE.ExtrudeGeometry(forma, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 1 });
  geoEstrela.translate(0, 0, -0.03);
  estrela.add(new THREE.Mesh(geoEstrela, toon(P.festaoDourado, { glow: 0.55 })));
  const halo = haloDeLampada(1.9, P.fogoDourado, 0.55);
  estrela.add(halo);
  g.add(estrela);

  g.scale.setScalar(ESCALA_DA_ARVORE);
  let t = 0;
  let show = 0, querShow = 0;
  return {
    group: g,
    estrela,
    espetaculo(ligado: boolean): void {
      querShow = ligado ? 1 : 0;
    },
    update(dt: number): void {
      t += dt;
      show += Math.sign(querShow - show) * Math.min(Math.abs(querShow - show), dt * 1.5);
      estrela.rotation.y = Math.sin(t * 0.5) * 0.6;
      halo.material.opacity = 0.75 + Math.sin(t * 2.2) * (0.15 + 0.1 * show);
      // o jogo do show: muda a cada 2,6 s
      const jogo = Math.floor(t / 2.6) % 3;
      const passo = Math.floor(t * 5);
      // a onda: as luzes acendem subindo pela espiral, cada uma da sua cor, e piscam um pouco
      for (let i = 0; i < NL; i++) {
        const onda = 0.55 + 0.45 * Math.sin(t * 2.4 - i * 0.35);
        const pisca = (i * 37 + Math.floor(t * 3)) % 23 === 0 ? 0.25 : 1;
        let k = onda * pisca;
        if (show > 0) {
          const doShow = jogo === 0 ? 0.5 + 0.5 * Math.sin(t * 7 - i * 0.6)
            : jogo === 1 ? ((i + Math.floor(t * 2.5)) % 2 ? 1 : 0.12)
            : ((i + passo) % 6 < 2 ? 1 : 0.2);
          k += (doShow - k) * show;
        }
        luzes.setColorAt(i, tinta.copy(apagada).lerp(coresDasLuzes[i % coresDasLuzes.length], k));
      }
      luzes.instanceColor!.needsUpdate = true;
    },
  };
}
