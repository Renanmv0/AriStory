import * as THREE from 'three';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { toon } from '../../core/materials';
import { NuvemDeParticulas, PegadasNaNeve } from '../../core/shaders';
import { PALETTE as P } from '../../palette';
import { pegadaNaNeve, type JeitoDePegada } from '../../world/texturasDeNeve';
import type { Bicho } from '../../entities/bichos/Bicho';

/*
 * A VIDA NA NEVE (pedido do Renan, 2026-12-08: "algo mais divertido…
 * dinâmico e imersivo"; o pacote escolhido): três coisinhas que fazem a neve
 * do parque e do clube parecerem FRIAS e PISADAS, e não um chão pintado.
 *
 *  1. AS PEGADAS: quem anda na neve fofa deixa a marca — a sola da bota da
 *     dupla, a patinha da turma —, e ela some devagar, como os riscos dos
 *     patins no gelo. Só na neve de verdade: o caminho varrido, a água, o
 *     gelo e o deque não guardam pegada (o chão é perguntado por um raio para
 *     baixo, guardado por quadradinho de 25 cm).
 *  2. O BAFO: de tempos em tempos sai uma fumacinha da boca de cada um, da
 *     dupla e da turma, mais seguida e mais forte de quem está andando.
 *  3. A NEVE DO GALHO: passar rente a uma árvore nevada (ou esbarrar num
 *     poste) derruba um punhado de pó de neve, com o "pof"; às vezes cai na
 *     cabeça de quem passou, que fica com o montinho em cima um instante e
 *     se sacode — e o outro dá risada (o pulinho).
 *
 * Mora na camada da neve (`montarNeve`, em `neveNoParque.ts`): onde neva,
 * tem; onde não neva, nada disto existe. Tudo anda no relógio do jogo
 * (`w.onUpdate`), e o teste o acelera pelo `ritmo.vezes`.
 *
 * O peso: duas malhas de pegada (um lote por jeito de pé), uma de bolinhas
 * (o bafo e o pó juntos) e os dois montinhos da cabeça — cinco desenhos a
 * mais por quadro, nenhum refeito por quadro (a conta toda é do shader).
 */

/** o que o teste olha e mexe (`w.root.userData.vidaNaNeve`) */
export interface VidaNaNeve {
  readonly sapatos: PegadasNaNeve;
  readonly patinhas: PegadasNaNeve;
  readonly nuvem: NuvemDeParticulas;
  /** quantas pegadas e bolinhas estão à vista */
  readonly pegadas: number;
  readonly bolinhas: number;
  /** os bafos soltos até agora (da dupla e da turma), e quantos bichos respiram */
  readonly bafos: { dupla: number; turma: number };
  readonly bichosRespirando: number;
  /** as árvores e os postes que derrubam neve, e quantas vezes derrubaram (e na cabeça de quem) */
  readonly galhos: number;
  readonly quedas: number;
  readonly naCabeca: number;
  /** onde a neve está agora na cabeça de cada um (`null` sem neve) */
  montinho(quem: Quem): 'caindo' | 'em-cima' | null;
  /** quanto de neve o chão tem em (x, z): 1 fofa, 0,5 polvilho grosso, 0 sem neve */
  neveEm(x: number, z: number): number;
  /** solta o bafo de `quem` (ou da turma toda) agora: o teste fotografa */
  bafejar(quem: Quem | 'turma'): void;
  /** derruba a neve do galho mais perto de `quem`, na cabeça dele se `naCabeca` (o teste) */
  derrubar(quem: Quem, naCabeca: boolean): boolean;
  /** `vezes` acelera o relógio; `sempreCai` tira o sorteio e as esperas da neve do galho (o teste) */
  readonly ritmo: { vezes: number; sempreCai: boolean };
}

type Quem = 'jogador' | 'parceiro';

/** de quanto em quanto a dupla deixa uma pisada, e o vão entre os dois pés */
const PASSO_DA_DUPLA = 0.36;
const LADO_DA_DUPLA = 0.085;
/** o tamanho da pisada de escala 1 (a bota da dupla e a patinha de bicho médio) */
const SOLA: [number, number] = [0.17, 0.3];
const PATINHA: [number, number] = [0.22, 0.22];
/** a cabeça da dupla: o centro dela está nesta faixa de altura quando a pessoa está de pé no chão */
const DE_PE: [number, number] = [1.05, 2.1];
/** do centro da cabeça da dupla até a boca (para a frente e para baixo) */
const BOCA_DA_DUPLA = { frente: 0.27, baixo: 0.07 };
/** o montinho afunda isto no cabelo (o ponto mais alto é a ponta de um cachinho) */
const AFUNDA = 0.06;
/** o galho espera isto antes de derrubar de novo, e o parque inteiro espera isto entre duas quedas */
const ESPERA_DO_GALHO = 60;
const ESPERA_ENTRE_QUEDAS = 15;
/** a chance de passar rente e cair neve, e de cair na cabeça */
const CHANCE_DE_CAIR = 0.5;
const CHANCE_NA_CABECA = 0.4;
/** o montinho: o tempo da queda do galho até a cabeça e o tempo em cima antes da sacudida */
const QUEDA = 0.42;
const EM_CIMA = 1.25;

interface Andante {
  pe: JeitoDePegada;
  escala: number;
  passo: number;
  lado: number;
  ultimo: THREE.Vector3 | null;
  andou: number;
  velocidade: number;
  proximoBafo: number;
}

interface Galho {
  x: number;
  z: number;
  topo: number;
  raio: number;
  poste: boolean;
  prontoEm: number;
  perto: Record<Quem, boolean>;
}

interface Montinho {
  malha: THREE.Mesh;
  fase: 'caindo' | 'em-cima' | null;
  t: number;
  de: THREE.Vector3;
}

/** a boca de um bicho, na moldura da cabeça dele (achada uma vez) */
interface BocaDoBicho {
  cabeca: THREE.Object3D;
  local: THREE.Vector3;
  escala: number;
}

export function montarVidaNaNeve(w: WorldBuilder): VidaNaNeve {
  const g = w.game;
  const sapatos = new PegadasNaNeve(pegadaNaNeve('sapato'), 360, SOLA[0], SOLA[1]);
  const patinhas = new PegadasNaNeve(pegadaNaNeve('patinha'), 420, PATINHA[0], PATINHA[1]);
  const nuvem = new NuvemDeParticulas(260, P.bafoDeFrio);
  w.root.add(sapatos.malha, patinhas.malha, nuvem.malha);

  const ritmo = { vezes: 1, sempreCai: false };
  let tempo = 0;
  let proximaQueda = 0;
  let quedas = 0;
  let naCabeca = 0;
  /** os testes que medem pose desligam as quedas sorteadas (`?semNeveDoGalho`) */
  const semQuedas = typeof location !== 'undefined' && new URLSearchParams(location.search).has('semNeveDoGalho');
  const bafos = { dupla: 0, turma: 0 };

  // ------------------------------------------------------------ o chão de neve
  let chaos: THREE.Object3D[] | null = null;
  const raio = new THREE.Raycaster();
  raio.far = 4;
  const baixo = new THREE.Vector3(0, -1, 0);
  const daqui = new THREE.Vector3();
  const neveGuardada = new Map<number, number>();
  const neveEm = (x: number, z: number): number => {
    const cx = Math.round(x * 4);
    const cz = Math.round(z * 4);
    const chave = cx * 100003 + cz;
    const guardada = neveGuardada.get(chave);
    if (guardada !== undefined) return guardada;
    chaos ??= w.root.children.filter((c) => {
      const m = c as THREE.Mesh;
      return m.isMesh && !(m as THREE.InstancedMesh).isInstancedMesh
        && (m.renderOrder > 0 || m.userData.chaoDaCena === true || m.userData.neve !== undefined || m.position.y < 0);
    });
    daqui.set(cx / 4, 2, cz / 4);
    raio.set(daqui, baixo);
    // o pedaço de chão de cima é o último da fila de pintura (o decalque mais novo cobre o mais velho)
    let deCima: THREE.Object3D | null = null;
    for (const acerto of raio.intersectObjects(chaos, false)) {
      if (acerto.point.y > 0.3) continue;
      if (!deCima || acerto.object.renderOrder > deCima.renderOrder) deCima = acerto.object;
    }
    let forca = 0;
    if (deCima?.userData.neve === 'fofa') forca = 1;
    else if (deCima?.userData.neve === 'polvilho') forca = (deCima.userData.neveQuanto ?? 0) >= 0.3 ? 0.5 : 0;
    neveGuardada.set(chave, forca);
    return forca;
  };

  // ------------------------------------------------------------ quem anda
  const novoAndante = (pe: JeitoDePegada, escala: number): Andante => ({
    pe,
    escala,
    passo: pe === 'sapato' ? PASSO_DA_DUPLA : 0.2 + 0.13 * escala,
    lado: 1,
    ultimo: null,
    andou: 0,
    velocidade: 0,
    proximoBafo: 0.6 + Math.random() * 2,
  });
  const dupla: Record<Quem, Andante> = { jogador: novoAndante('sapato', 1), parceiro: novoAndante('sapato', 1) };
  const turma = new Map<Bicho, Andante>();
  const bocas = new Map<Bicho, BocaDoBicho | null>();

  /** anda o `andante` até `onde` (os pés); pisa quando completa um passo na neve. `null` = fora do chão */
  const andar = (a: Andante, onde: THREE.Vector3 | null, dt: number): void => {
    if (!onde) {
      a.ultimo = null;
      a.velocidade = 0;
      return;
    }
    if (!a.ultimo) {
      a.ultimo = onde.clone();
      a.andou = 0;
      return;
    }
    const dx = onde.x - a.ultimo.x;
    const dz = onde.z - a.ultimo.z;
    const d = Math.hypot(dx, dz);
    // pulo de lugar (troca de posto, a cena que reposiciona): recomeça dali, sem rastro
    if (d > 1.2) {
      a.ultimo.copy(onde);
      a.andou = 0;
      a.velocidade = 0;
      return;
    }
    a.velocidade += ((dt > 0 ? d / dt : 0) - a.velocidade) * Math.min(1, dt * 6);
    a.andou += d;
    if (d > 0.0005) a.ultimo.copy(onde);
    if (a.andou < a.passo || d < 0.0005) return;
    a.andou = 0;
    const giro = Math.atan2(dx, dz);
    a.lado = -a.lado;
    const largura = (a.pe === 'sapato' ? LADO_DA_DUPLA : 0.06) * a.escala;
    const px = onde.x + Math.cos(giro) * a.lado * largura;
    const pz = onde.z - Math.sin(giro) * a.lado * largura;
    const forca = neveEm(px, pz);
    if (forca <= 0) return;
    const lote = a.pe === 'sapato' ? sapatos : patinhas;
    lote.pisar(px, pz, giro + (Math.random() - 0.5) * 0.12, a.escala * (0.95 + Math.random() * 0.1), forca);
  };

  // ------------------------------------------------------------ o bafo
  const v = new THREE.Vector3();
  const soltarBafo = (boca: THREE.Vector3, frente: THREE.Vector3, forte: boolean, escala: number): void => {
    const rapido = forte ? 0.75 : 0.5;
    v.set(frente.x * rapido * escala, 0.05 + frente.y * 0.3, frente.z * rapido * escala);
    nuvem.soltar(boca, v, forte ? 1.15 : 1.5, (forte ? 0.3 : 0.24) * escala, 0.14, forte ? 0.75 : 0.62);
    v.multiplyScalar(0.55);
    nuvem.soltar(boca, v, forte ? 0.9 : 1.2, (forte ? 0.2 : 0.16) * escala, 0.1, forte ? 0.6 : 0.5);
  };
  const quandoRespirar = (a: Andante): number => (a.velocidade > 0.8 ? 0.85 + Math.random() * 0.45 : 2.2 + Math.random() * 1.3);

  const frente = new THREE.Vector3();
  const boca = new THREE.Vector3();
  const respirarDupla = (q: Quem, cabeca: THREE.Vector3, a: Andante, dt: number): void => {
    a.proximoBafo -= dt;
    if (a.proximoBafo > 0) return;
    a.proximoBafo = quandoRespirar(a);
    const giro = q === 'jogador' ? g.playerFacing() : g.companionFacing();
    frente.set(Math.sin(giro), 0, Math.cos(giro));
    boca.copy(cabeca).addScaledVector(frente, BOCA_DA_DUPLA.frente);
    boca.y -= BOCA_DA_DUPLA.baixo;
    soltarBafo(boca, frente, a.velocidade > 0.8, 1);
    bafos.dupla++;
  };

  /** a boca de um bicho na moldura da cabeça: à frente (+Z dela), um pouco abaixo do meio */
  const caixa = new THREE.Box3();
  const daCabeca = new THREE.Matrix4();
  const acharBoca = (b: Bicho): BocaDoBicho | null => {
    const cabeca = b.cabecaDoBicho;
    if (!cabeca) return null;
    cabeca.updateWorldMatrix(true, true);
    daCabeca.copy(cabeca.matrixWorld).invert();
    caixa.makeEmpty();
    const m = new THREE.Matrix4();
    cabeca.traverse((x) => {
      const malha = x as THREE.Mesh;
      if (!malha.isMesh || !malha.geometry) return;
      malha.geometry.computeBoundingBox();
      const bb = malha.geometry.boundingBox;
      if (!bb) return;
      m.multiplyMatrices(daCabeca, malha.matrixWorld);
      caixa.union(bb.clone().applyMatrix4(m));
    });
    if (caixa.isEmpty()) return null;
    const tam = caixa.getSize(new THREE.Vector3());
    const centro = caixa.getCenter(new THREE.Vector3());
    const local = new THREE.Vector3(centro.x, caixa.min.y + tam.y * 0.38, caixa.max.z * 0.9);
    // o tamanho do bafo acompanha a cabeça, em metros de mundo
    const mundo = new THREE.Vector3();
    cabeca.getWorldScale(mundo);
    const escala = THREE.MathUtils.clamp(Math.max(tam.x, tam.z) * mundo.x / 0.5, 0.55, 1.5);
    return { cabeca, local, escala };
  };

  // ------------------------------------------------------------ a neve do galho
  let galhos: Galho[] | null = null;
  const acharGalhos = (): Galho[] => {
    const lista: Galho[] = [];
    const bb = new THREE.Box3();
    for (const c of w.root.children) {
      const peca = c.userData.peca;
      if (peca !== 'arvore' && peca !== 'poste') continue;
      if (!c.visible) continue;
      bb.setFromObject(c);
      if (bb.isEmpty()) continue;
      const tam = bb.getSize(new THREE.Vector3());
      lista.push({
        x: c.position.x,
        z: c.position.z,
        topo: bb.max.y,
        raio: Math.max(tam.x, tam.z) / 2,
        poste: peca === 'poste',
        prontoEm: 0,
        perto: { jogador: false, parceiro: false },
      });
    }
    return lista;
  };

  const geoDoMontinho = (() => {
    const geo = new THREE.IcosahedronGeometry(0.18, 2);
    const pos = geo.getAttribute('position');
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      // amassado pela POSIÇÃO (o mesmo canto, o mesmo empurrão: a geometria não é indexada)
      const ruido = Math.sin(p.x * 61.3 + p.z * 17.1) * Math.cos(p.y * 43.7 - p.x * 9.2);
      p.multiplyScalar(1 + ruido * 0.12);
      if (p.y < 0) p.y *= 0.35; // a base achata em cima da cabeça
      pos.setXYZ(i, p.x * 1.25, p.y * 0.85 + 0.03, p.z * 1.15);
    }
    geo.computeVertexNormals();
    return geo;
  })();
  const montinhos: Record<Quem, Montinho> = {
    jogador: { malha: new THREE.Mesh(geoDoMontinho, toon(P.neveEmCima)), fase: null, t: 0, de: new THREE.Vector3() },
    parceiro: { malha: new THREE.Mesh(geoDoMontinho, toon(P.neveEmCima)), fase: null, t: 0, de: new THREE.Vector3() },
  };
  for (const m of Object.values(montinhos)) {
    m.malha.visible = false;
    m.malha.castShadow = true;
    m.malha.name = 'neve-na-cabeca';
    w.root.add(m.malha);
  }

  const po = new THREE.Vector3();
  const vel = new THREE.Vector3();
  /** o pó que cai do galho: o punhado de cima e a névoa que fica no ar */
  const poDoGalho = (gl: Galho): void => {
    const n = gl.poste ? 10 : 26;
    const abre = gl.poste ? 0.28 : gl.raio * 0.7;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * abre;
      po.set(gl.x + Math.cos(a) * r, gl.poste ? gl.topo - 0.15 : gl.topo * (0.5 + Math.random() * 0.35), gl.z + Math.sin(a) * r);
      vel.set(Math.cos(a) * 0.35, -0.3 - Math.random() * 0.5, Math.sin(a) * 0.35);
      nuvem.soltar(po, vel, 1.5 + Math.random() * 0.7, 0.12 + Math.random() * 0.16, -3.2, 0.9);
    }
    for (let i = 0; i < (gl.poste ? 3 : 8); i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * abre;
      po.set(gl.x + Math.cos(a) * r, (gl.poste ? gl.topo - 0.3 : gl.topo * 0.45) + Math.random() * 0.5, gl.z + Math.sin(a) * r);
      vel.set(Math.cos(a) * 0.25, -0.15, Math.sin(a) * 0.25);
      nuvem.soltar(po, vel, 2.2 + Math.random() * 0.6, 0.45 + Math.random() * 0.25, -0.5, 0.3);
    }
    g.som('pofNaNeve');
  };

  const cair = (gl: Galho, quem: Quem, naCabecaDele: boolean): void => {
    gl.prontoEm = tempo + ESPERA_DO_GALHO;
    proximaQueda = tempo + ESPERA_ENTRE_QUEDAS;
    quedas++;
    poDoGalho(gl);
    const m = montinhos[quem];
    if (!naCabecaDele || m.fase) return;
    m.fase = 'caindo';
    m.t = 0;
    const c = g.cabecaDe(quem);
    m.de.set(c.x + (gl.x - c.x) * 0.25, Math.max(c.y + 1.4, gl.poste ? gl.topo - 0.2 : gl.topo * 0.6), c.z + (gl.z - c.z) * 0.25);
    m.malha.position.copy(m.de);
    m.malha.visible = true;
    naCabeca++;
  };

  const sacudir = (quem: Quem, topo: THREE.Vector3): void => {
    const m = montinhos[quem];
    m.fase = null;
    m.malha.visible = false;
    g.sacudirNeve(quem);
    g.som('sacudida');
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      po.copy(topo);
      vel.set(Math.cos(a) * (0.9 + Math.random() * 0.8), 0.5 + Math.random() * 0.6, Math.sin(a) * (0.9 + Math.random() * 0.8));
      nuvem.soltar(po, vel, 0.9 + Math.random() * 0.4, 0.1 + Math.random() * 0.1, -5, 0.9);
    }
    // o outro acha graça (se estiver solto: numa cena, o pulinho brigaria com a pose dela)
    const outro: Quem = quem === 'jogador' ? 'parceiro' : 'jogador';
    if (g.andandoLivre(outro)) g.comemorar(outro);
  };

  // ------------------------------------------------------------ o quadro
  const pos = new THREE.Vector3();
  const pes = new THREE.Vector3();
  let procurarBichos = 0;
  const visivel = (o: THREE.Object3D): boolean => {
    for (let x: THREE.Object3D | null = o; x && x !== w.root; x = x.parent) if (!x.visible) return false;
    return true;
  };
  const acharTurma = (): void => {
    const vistos = new Set<Bicho>();
    w.root.traverse((x) => {
      const b = x.userData.bicho as Bicho | undefined;
      if (!b || x !== b.group) return;
      vistos.add(b);
      if (!turma.has(b)) {
        const alto = new THREE.Box3().setFromObject(b.group).getSize(new THREE.Vector3()).y;
        turma.set(b, novoAndante('patinha', THREE.MathUtils.clamp(alto / 1.5, 0.5, 1.6)));
      }
    });
    for (const b of [...turma.keys()]) {
      if (vistos.has(b)) continue;
      turma.delete(b);
      bocas.delete(b);
    }
  };

  w.onUpdate((dt0) => {
    const dt = dt0 * ritmo.vezes;
    tempo += dt;
    sapatos.tique(dt);
    patinhas.tique(dt);
    nuvem.tique(dt);
    galhos ??= acharGalhos();

    // a dupla
    for (const q of ['jogador', 'parceiro'] as const) {
      const a = dupla[q];
      const cabeca = g.cabecaDe(q);
      const dePe = cabeca.y > DE_PE[0] && cabeca.y < DE_PE[1];
      andar(a, dePe ? pes.set(cabeca.x, 0, cabeca.z) : null, dt);
      // o bafo só de quem está no mundo (montado na cabine da roda, a câmera nasce na cabeça)
      if (g.emCena('jogador') && g.emCena('parceiro')) respirarDupla(q, cabeca, a, dt);

      // a neve do galho: entrar ANDANDO (solto, sem cena e sem pulo de lugar) rente a um galho que está pronto
      const solto = dePe && a.velocidade > 0.3 && g.andandoLivre(q) && !g.emDialogo() && !semQuedas;
      for (const gl of galhos) {
        const d = Math.hypot(cabeca.x - gl.x, cabeca.z - gl.z);
        const perto = dePe && d < (gl.poste ? 0.95 : gl.raio * 0.5 + 0.4);
        const entrou = perto && !gl.perto[q];
        gl.perto[q] = perto;
        if (!entrou || !solto) continue;
        if (!ritmo.sempreCai && (tempo < gl.prontoEm || tempo < proximaQueda)) continue;
        if (!ritmo.sempreCai && Math.random() > CHANCE_DE_CAIR) {
          gl.prontoEm = tempo + 8;
          continue;
        }
        cair(gl, q, Math.random() < CHANCE_NA_CABECA);
      }

      // o montinho na cabeça: cai, fica, e a pessoa se sacode
      const m = montinhos[q];
      if (m.fase) {
        m.t += dt;
        const topo = pos.copy(g.cocurutoDe(q));
        topo.y -= AFUNDA;
        if (m.fase === 'caindo') {
          const k = Math.min(1, m.t / QUEDA);
          m.malha.position.lerpVectors(m.de, topo, k * k);
          m.malha.scale.setScalar(0.7 + 0.3 * k);
          if (k >= 1) {
            m.fase = 'em-cima';
            m.t = 0;
            g.som('pofNaNeve');
          }
        } else {
          m.malha.position.copy(topo);
          m.malha.scale.set(1 + Math.sin(m.t * 30) * 0.04 * Math.max(0, 1 - m.t * 3), 1, 1);
          if (m.t >= EM_CIMA) {
            // numa cena que começou nesse meio-tempo, o montinho só escorrega (a sacudida brigaria com a pose)
            if (g.andandoLivre(q)) sacudir(q, topo);
            else {
              m.fase = null;
              m.malha.visible = false;
            }
          }
        }
      }
    }

    // a turma (e os bichos que passeiam): procurados de tempos em tempos, porque chegam depois da neve
    procurarBichos -= dt;
    if (procurarBichos <= 0) {
      procurarBichos = 2;
      acharTurma();
    }
    for (const [b, a] of turma) {
      if (!visivel(b.group)) {
        andar(a, null, dt);
        continue;
      }
      b.group.getWorldPosition(pos);
      andar(a, pos.y < 0.2 ? pes.set(pos.x, 0, pos.z) : null, dt);
      a.proximoBafo -= dt;
      if (a.proximoBafo > 0) continue;
      a.proximoBafo = quandoRespirar(a);
      let bb = bocas.get(b);
      if (bb === undefined) {
        bb = acharBoca(b);
        bocas.set(b, bb);
      }
      if (!bb) continue;
      boca.copy(bb.local);
      bb.cabeca.localToWorld(boca);
      frente.set(0, 0, 1).transformDirection(bb.cabeca.matrixWorld);
      frente.y *= 0.5;
      frente.normalize();
      soltarBafo(boca, frente, a.velocidade > 0.8, bb.escala);
      bafos.turma++;
    }
  });

  w.aoDesmontar(() => {
    sapatos.dispose();
    patinhas.dispose();
    nuvem.dispose();
    geoDoMontinho.dispose();
  });

  const vida: VidaNaNeve = {
    sapatos,
    patinhas,
    nuvem,
    get pegadas() {
      return sapatos.vivas + patinhas.vivas;
    },
    get bolinhas() {
      return nuvem.vivas;
    },
    bafos,
    get bichosRespirando() {
      return [...bocas.values()].filter(Boolean).length;
    },
    get galhos() {
      return (galhos ??= acharGalhos()).length;
    },
    get quedas() {
      return quedas;
    },
    get naCabeca() {
      return naCabeca;
    },
    montinho: (quem) => montinhos[quem].fase,
    bafejar(quem) {
      if (quem !== 'turma') dupla[quem].proximoBafo = 0;
      else for (const a of turma.values()) a.proximoBafo = 0;
    },
    neveEm,
    derrubar(quem, naCabecaDele) {
      const lista = (galhos ??= acharGalhos());
      const c = g.cabecaDe(quem);
      let melhor: Galho | null = null;
      for (const gl of lista) {
        if (gl.poste) continue;
        if (!melhor || Math.hypot(gl.x - c.x, gl.z - c.z) < Math.hypot(melhor.x - c.x, melhor.z - c.z)) melhor = gl;
      }
      if (!melhor) return false;
      cair(melhor, quem, naCabecaDele);
      return true;
    },
    ritmo,
  };
  return vida;
}

