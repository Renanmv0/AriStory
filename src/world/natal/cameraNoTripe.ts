import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { quina } from '../lojaDeRoupas';
import { cameraAntiga } from '../limusineDaValentina';
import { fundir } from '../fundir';

/*
 * A CÂMERA DO PIETRO NO TRIPÉ (a foto da turma na árvore do parque, `docs/NATAL.md` §5.8): a câmera antiga dele (a
 * da sessão de fotos da limusine, `cameraAntiga`) em cima de um tripé de madeira de pernas torneadas, com as
 * braçadeiras e as ponteiras de latão, a cabeça de latão com a manivela, e um laço de fita vermelha com um raminho de
 * azevinho amarrado numa perna — é Natal. A coluna do meio está ESTICADA (a foto da turma é tirada um pouco de cima,
 * pedido do Renan): dois gomos de latão com as travas, e o disparador de PERA de borracha pendurado no cabo até a
 * altura da asa do Pietro. A luzinha do TIMER (`luz-do-timer`) pisca vermelha na frente da câmera,
 * cada vez mais depressa até o clique.
 *
 * Contrato do kit: a base em `y = 0`, a lente olhando para `+Z`, centrada na origem. A lente fica em `ALTURA_DA_LENTE`.
 */

/** a altura da lente, do chão (a câmera de cena da foto sai daqui) */
export const ALTURA_DA_LENTE = 2.6;
/** onde as pernas se encontram; dali para cima é a coluna do meio, esticada (a foto é tirada de cima) */
const ALTO_DAS_PERNAS = 1.62;

export interface CameraNoTripe {
  readonly group: THREE.Group;
  /** o timer: ligado, a luzinha pisca, mais depressa conforme `falta` (segundos) chega a zero; `null` apaga */
  timer(falta: number | null): void;
  update(dt: number): void;
}

/** uma perna torneada: grossa em cima, fina no pé, com a braçadeira no meio e a ponteira */
function perna(comprimento: number): THREE.Group {
  const g = new THREE.Group();
  const perfil = [
    new THREE.Vector2(0.0, 0),
    new THREE.Vector2(0.012, 0),
    new THREE.Vector2(0.014, 0.02),
    new THREE.Vector2(0.016, comprimento * 0.45),
    new THREE.Vector2(0.021, comprimento * 0.47),
    new THREE.Vector2(0.021, comprimento * 0.5),
    new THREE.Vector2(0.019, comprimento * 0.52),
    new THREE.Vector2(0.022, comprimento * 0.97),
    new THREE.Vector2(0.0, comprimento),
  ];
  const madeira = new THREE.Mesh(new THREE.LatheGeometry(perfil, 10), toon(P.wood));
  g.add(madeira);
  // a braçadeira de latão, no meio (onde a perna estica)
  const bracadeira = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.04, 12), toon(P.bolaDourada));
  bracadeira.position.y = comprimento * 0.485;
  g.add(bracadeira);
  const parafuso = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), toon(P.bolaDourada));
  parafuso.position.set(0, comprimento * 0.485, 0.028);
  g.add(parafuso);
  // a ponteira de latão no pé
  const ponteira = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 10), toon(P.bolaDourada));
  ponteira.rotation.x = Math.PI;
  ponteira.position.y = 0.022;
  g.add(ponteira);
  return g;
}

/** o laço de fita vermelha com as duas pontas caídas e o raminho de azevinho */
function laco(): THREE.Group {
  const g = new THREE.Group();
  const fita = toon(P.bolaVermelha);
  // o nó
  const no = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), fita);
  no.scale.set(1, 0.9, 0.8);
  g.add(no);
  // as duas alças: um anel achatado de cada lado
  for (const lado of [-1, 1]) {
    const alca = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 6, 14), fita);
    alca.scale.set(1, 0.62, 0.5);
    alca.position.set(lado * 0.034, 0.004, 0);
    alca.rotation.z = lado * 0.25;
    g.add(alca);
    // a ponta caída, cortada em V
    const ponta = new THREE.Mesh(quina(0.022, 0.07, 0.006, 0.003), fita);
    ponta.position.set(lado * 0.016, -0.04, 0.004);
    ponta.rotation.z = lado * 0.32;
    g.add(ponta);
  }
  // o azevinho: duas folhas em ponta e três frutinhas
  const folha = new THREE.Shape();
  folha.moveTo(0, 0);
  folha.quadraticCurveTo(0.012, 0.012, 0.008, 0.03);
  folha.quadraticCurveTo(0, 0.026, -0.008, 0.03);
  folha.quadraticCurveTo(-0.012, 0.012, 0, 0);
  const geoFolha = new THREE.ShapeGeometry(folha, 4);
  for (const [x, giro] of [[-0.012, 0.7], [0.012, -0.7]] as const) {
    const f = new THREE.Mesh(geoFolha, toon(P.azevinho, { doubleSide: true }));
    f.position.set(x, 0.008, 0.016);
    f.rotation.z = giro;
    g.add(f);
  }
  for (const [x, y] of [[-0.006, 0.014], [0.006, 0.016], [0, 0.024]] as const) {
    const fruta = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 6), toon(P.bolaVermelha));
    fruta.position.set(x, y, 0.022);
    g.add(fruta);
  }
  return g;
}

export function cameraNoTripe(): CameraNoTripe {
  const group = new THREE.Group();
  group.name = 'camera-no-tripe';
  group.userData.peca = 'camera-no-tripe';

  // as três pernas abertas, encontrando-se na cabeça
  const topo = ALTO_DAS_PERNAS;
  const abertura = 0.46;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const pe = new THREE.Vector3(Math.sin(a) * abertura, 0, Math.cos(a) * abertura);
    const cima = new THREE.Vector3(Math.sin(a) * 0.045, topo, Math.cos(a) * 0.045);
    const dir = cima.clone().sub(pe);
    const p = perna(dir.length());
    p.position.copy(pe);
    p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    group.add(p);
    // o laço vai na perna da frente da direita, um palmo acima da braçadeira
    if (i === 0) {
      const l = laco();
      const onde = pe.clone().lerp(cima, 0.66);
      l.position.copy(onde).add(new THREE.Vector3(Math.sin(a) * 0.03, 0, Math.cos(a) * 0.03));
      l.rotation.y = a;
      group.add(l);
    }
  }
  // o colar de madeira onde as pernas se encontram, com a trava da coluna
  const colar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.09, 16), toon(P.woodDark));
  colar.position.y = topo;
  group.add(colar);
  const trava = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.07, 8), toon(P.bolaDourada));
  trava.rotation.z = Math.PI / 2;
  trava.position.set(0.11, topo, 0);
  group.add(trava);
  const travaPunho = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), toon(P.woodDark));
  travaPunho.position.set(0.15, topo, 0);
  group.add(travaPunho);
  // a coluna do meio esticada: dois gomos de latão, o de cima mais fino, com o anel entre eles
  const cabeca = ALTURA_DA_LENTE - 0.13;
  const meio = (topo + cabeca) / 2;
  const gomoBaixo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, meio - topo + 0.04, 12), toon(P.bolaDourada));
  gomoBaixo.position.y = (topo + meio) / 2;
  group.add(gomoBaixo);
  const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.035, 14), toon(P.woodDark));
  anel.position.y = meio;
  group.add(anel);
  const gomoCima = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, cabeca - meio, 12), toon(P.bolaDourada));
  gomoCima.position.y = (meio + cabeca) / 2;
  group.add(gomoCima);
  // a cabeça de latão: o prato, a coluna e a manivela de lado
  const prato = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.035, 16), toon(P.bolaDourada));
  prato.position.y = cabeca;
  group.add(prato);
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.07, 12), toon(P.bolaDourada));
  coluna.position.y = cabeca + 0.05;
  group.add(coluna);
  const manivela = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 8), toon(P.woodDark));
  manivela.rotation.z = Math.PI / 2;
  manivela.position.set(0.075, cabeca + 0.05, 0);
  group.add(manivela);
  const punho = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), toon(P.woodDark));
  punho.position.set(0.13, cabeca + 0.05, 0);
  group.add(punho);
  // o disparador de pera: o cabo sai do lado da câmera, faz uma barriga e desce até a pera de borracha
  const cabo = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, ALTURA_DA_LENTE - 0.02, -0.02),
    new THREE.Vector3(-0.2, ALTURA_DA_LENTE - 0.25, 0.02),
    new THREE.Vector3(-0.2, 1.7, 0.1),
    new THREE.Vector3(-0.16, 1.35, 0.16),
    new THREE.Vector3(-0.15, 1.12, 0.18),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(cabo, 40, 0.006, 6, false), toon(P.woodDark)));
  const pera = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, -0.075), new THREE.Vector2(0.024, -0.068), new THREE.Vector2(0.036, -0.045),
    new THREE.Vector2(0.034, -0.02), new THREE.Vector2(0.02, 0), new THREE.Vector2(0.01, 0.012), new THREE.Vector2(0.009, 0.02),
  ], 14), toon(P.bolaVermelha));
  pera.position.set(-0.15, 1.12, 0.18);
  group.add(pera);
  // a câmera antiga, de frente para `+Z`, com a lente na altura da lente
  const cam = cameraAntiga();
  cam.scale.setScalar(1.25);
  cam.position.y = ALTURA_DA_LENTE;
  group.add(cam);

  // a luzinha do timer: na frente do corpo, do lado da lente (malha própria: ela acende e apaga)
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), toon(P.bolaVermelha, { glow: 1.4 }));
  luz.name = 'luz-do-timer';
  luz.position.set(-0.075, ALTURA_DA_LENTE + 0.05, 0.075);
  luz.visible = false;
  group.add(luz);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), toon(P.bolaVermelha, { glow: 1, opacity: 0.35 }));
  halo.position.copy(luz.position).add(new THREE.Vector3(0, 0, 0.012));
  halo.visible = false;
  group.add(halo);

  fundir(group);

  let falta: number | null = null;
  let fase = 0;
  return {
    group,
    timer(f: number | null): void {
      falta = f;
      fase = 0;
      if (f === null) luz.visible = halo.visible = false;
    },
    update(dt: number): void {
      if (falta === null) return;
      falta = Math.max(0, falta - dt);
      // de uma piscada por segundo a cinco, nos últimos instantes
      const ritmo = 1 + 4 * Math.max(0, 1 - falta / 3);
      fase += dt * ritmo;
      const aceso = falta <= 0.25 || fase % 1 < 0.45;
      luz.visible = halo.visible = aceso;
    },
  };
}
