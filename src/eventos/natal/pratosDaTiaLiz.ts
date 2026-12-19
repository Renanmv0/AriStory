/**
 * OS PRATOS QUE A TIA LIZ TROUXE PARA A CEIA (pedido do Renan): o PAN DE
 * JAMÓN, o pão de Natal da Venezuela, e a TORTA TRES LECHES na louça de festa.
 * Moram na mesa da família dela, na frente dela (`ceiaDeNatal.ts`).
 *
 * - O pan de jamón é o rolo dourado (pincelado de ovo e papelón, furadinho de
 *   garfo, com as trancinhas de massa por cima e a bandeirinha da Venezuela) com
 *   uma ponta CORTADA: a espiral de massa, presunto, azeitona com pimentão e
 *   uva-passa é um canvas no corte e nas três fatias deitadas em leque na tábua.
 * - A tres leches é a mesma torta da cantina (o pão de ló e o chantilly com
 *   canela são as texturas de lá: é o bolo dela), vestida de Natal: a travessa
 *   creme com a faixa vermelha e o azevinho, um bico de chantilly com morango
 *   em cada pedaço, folhinhas de hortelã e o "¡Feliz Navidad!" no palito.
 *   O pedaço do canto da frente (`pedaco`) SAI: a espátula (`espatula`) passa
 *   por baixo e leva ao pratinho (`servir(k)`), e no buraco fica a poça de leite
 *   — é o que mostra que o bolo é molhado.
 *
 * Contrato de peça: base em `y = 0`, a frente (o lado de quem conversa com ela)
 * no `+Z`. Tamanho de comida de mesa do jogo (chibi), como os outros pratos da
 * ceia.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { texturaDoChantilly, texturaDoPaoDeLo } from '../../world/cantinaDaTiaLiz';

// ============================================================== ferramentas

function por(pai: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  pai.add(m);
  return m;
}

function macia(l: number, a: number, p: number, r = 0.008): THREE.BufferGeometry {
  return new RoundedBoxGeometry(l, a, p, 2, Math.min(r, l / 2 - 0.0005, a / 2 - 0.0005, p / 2 - 0.0005));
}

function torneado(perfil: ReadonlyArray<readonly [number, number]>, segs = 28): THREE.LatheGeometry {
  return new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs);
}

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

function sorteio(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** as texturas de canvas, pintadas uma vez para o jogo inteiro */
const texturas = new Map<string, THREE.CanvasTexture>();
function textura(chave: string, l: number, a: number, pintar: (c: CanvasRenderingContext2D, l: number, a: number, r: () => number) => void): THREE.CanvasTexture {
  let t = texturas.get(chave);
  if (t) return t;
  const tela = document.createElement('canvas');
  tela.width = l;
  tela.height = a;
  const c = tela.getContext('2d');
  if (c) pintar(c, l, a, sorteio(chave.length * 7919 + l));
  t = new THREE.CanvasTexture(tela);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texturas.set(chave, t);
  return t;
}

// ================================================================ texturas

/**
 * O CORTE DO PAN DE JAMÓN: a espiral de massa enrolada com a faixa rosa do
 * presunto, e no meio dela as azeitonas (verdes, com o pimentão vermelho no
 * miolo) e as uvas-passas; na beira, o anel da casca. O UV do disco vai de 0
 * a 1, então o desenho é um círculo no meio do quadrado.
 */
function texturaDoCorte(): THREE.CanvasTexture {
  return textura('ceia-pan-de-jamon-corte', 256, 256, (c, s, _a, r) => {
    const m = s / 2;
    const R = s * 0.5;
    c.fillStyle = css(P.panDeJamonCascaEscura);
    c.beginPath();
    c.arc(m, m, R, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = css(P.panDeJamonMassa);
    c.beginPath();
    c.arc(m, m, R * 0.9, 0, Math.PI * 2);
    c.fill();
    // a espiral: o presunto é a faixa grossa que vai enrolando do meio para fora
    const voltas = 3.6;
    const ponto = (t: number, deslocado = 0): [number, number] => {
      const a = t * voltas * Math.PI * 2;
      const raio = (0.07 + 0.74 * t) * R + deslocado;
      return [m + Math.cos(a) * raio, m + Math.sin(a) * raio];
    };
    c.lineCap = 'round';
    c.strokeStyle = css(P.presunto);
    c.lineWidth = R * 0.075;
    c.beginPath();
    for (let i = 0; i <= 240; i++) {
      const [x, y] = ponto(i / 240);
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
    // a borda mais escura do presunto (a gordurinha e a sombra da massa)
    c.strokeStyle = 'rgba(200,110,110,0.55)';
    c.lineWidth = R * 0.018;
    c.beginPath();
    for (let i = 0; i <= 240; i++) {
      const [x, y] = ponto(i / 240, R * 0.035);
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
    // a linha fina da massa enrolada (onde uma volta encosta na outra)
    c.strokeStyle = 'rgba(205,160,95,0.6)';
    c.lineWidth = R * 0.012;
    c.beginPath();
    for (let i = 0; i <= 240; i++) {
      const [x, y] = ponto(i / 240, -R * 0.075);
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
    // o recheio entre as voltas: azeitona com pimentão e uva-passa
    for (let i = 0; i < 34; i++) {
      const t = 0.08 + (i / 34) * 0.9;
      const [x, y] = ponto(t, -R * 0.045 + (r() - 0.5) * R * 0.02);
      if (i % 3 === 0) {
        c.fillStyle = css(P.azeitona);
        c.beginPath();
        c.ellipse(x, y, R * 0.045, R * 0.036, r() * 3, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = css(P.molhoDeTomate);
        c.beginPath();
        c.arc(x, y, R * 0.016, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillStyle = css(P.uvaPassa);
        c.beginPath();
        c.ellipse(x, y, R * 0.028, R * 0.019, r() * 3, 0, Math.PI * 2);
        c.fill();
      }
    }
    // os furinhos do miolo do pão
    for (let i = 0; i < 260; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * R * 0.86;
      c.fillStyle = 'rgba(190,140,80,0.35)';
      c.fillRect(m + Math.cos(a) * d, m + Math.sin(a) * d, 2, 2);
    }
  });
}

/**
 * A CASCA DO PAN DE JAMÓN: dourada da pincelada de ovo com papelón, com o
 * brilho em riscos e as fileiras de furinhos de garfo. Ela dá a volta no
 * rolo (o `u` do torno) e corre no comprimento (o `v`).
 */
function texturaDaCasca(): THREE.CanvasTexture {
  return textura('ceia-pan-de-jamon-casca', 256, 128, (c, l, a, r) => {
    c.fillStyle = css(P.panDeJamonCasca);
    c.fillRect(0, 0, l, a);
    // as manchas mais tostadas e as mais claras da pincelada
    for (let i = 0; i < 70; i++) {
      c.fillStyle = r() < 0.5 ? 'rgba(130,62,22,0.22)' : 'rgba(240,180,95,0.22)';
      c.beginPath();
      c.ellipse(r() * l, r() * a, 6 + r() * 22, 3 + r() * 8, 0, 0, Math.PI * 2);
      c.fill();
    }
    // o brilho do papelón: riscos claros no sentido do comprimento
    for (let i = 0; i < 26; i++) {
      c.strokeStyle = 'rgba(255,226,170,0.35)';
      c.lineWidth = 1 + r() * 2;
      const x = r() * l;
      c.beginPath();
      c.moveTo(x, r() * a * 0.3);
      c.lineTo(x + (r() - 0.5) * 8, a * (0.6 + r() * 0.4));
      c.stroke();
    }
    // os furinhos de garfo, em fileiras
    c.fillStyle = 'rgba(90,40,15,0.7)';
    for (let fila = 0; fila < 4; fila++) {
      const x0 = l * (0.13 + fila * 0.25);
      for (let j = 0; j < 7; j++) {
        const y = a * (0.12 + j * 0.13);
        for (const dx of [-3, 3]) c.fillRect(x0 + dx, y, 2, 4);
      }
    }
  });
}

/**
 * O LEITE DA TRES LECHES: a calda cor de creme (os três leites juntos são mais
 * amarelados que a louça), mais funda no meio, com os reflexos de líquido.
 */
function texturaDoLeite(): THREE.CanvasTexture {
  return textura('ceia-leite-da-tres-leches', 128, 128, (c, l, a, r) => {
    const g = c.createRadialGradient(l / 2, a / 2, 4, l / 2, a / 2, l * 0.62);
    g.addColorStop(0, '#ead08f');
    g.addColorStop(1, '#f6e6bd');
    c.fillStyle = g;
    c.fillRect(0, 0, l, a);
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.ellipse(l * (0.2 + r() * 0.6), a * (0.2 + r() * 0.6), 4 + r() * 9, 1.5 + r() * 2.5, -0.5, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** a bandeirinha da Venezuela: amarelo, azul (com o arco das oito estrelas) e vermelho */
function texturaDaBandeirinha(): THREE.CanvasTexture {
  return textura('ceia-bandeirinha-venezuela', 96, 64, (c, l, a) => {
    c.fillStyle = '#f7c82a';
    c.fillRect(0, 0, l, a / 3);
    c.fillStyle = '#1f4fa8';
    c.fillRect(0, a / 3, l, a / 3);
    c.fillStyle = '#d6303b';
    c.fillRect(0, (2 * a) / 3, l, a / 3);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 8; i++) {
      const ang = Math.PI * (0.15 + (i / 7) * 0.7);
      const x = l / 2 - Math.cos(ang) * l * 0.2;
      const y = a * 0.62 - Math.sin(ang) * a * 0.18;
      c.beginPath();
      c.arc(x, y, 2.2, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** a faixinha do palito do bolo, escrita à mão */
function texturaDoFelizNavidad(): THREE.CanvasTexture {
  return textura('ceia-feliz-navidad', 256, 80, (c, l, a) => {
    c.fillStyle = '#fff6e6';
    c.fillRect(0, 0, l, a);
    c.strokeStyle = css(P.loucaDeNatal);
    c.lineWidth = 6;
    c.strokeRect(4, 4, l - 8, a - 8);
    c.fillStyle = css(P.loucaDeNatal);
    c.font = 'italic bold 33px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('¡Feliz Navidad!', l / 2, a / 2 + 2);
  });
}

// ========================================================== peças miúdas

/** uma folha de azevinho (ou de hortelã): elipse achatada com a nervura dobrada */
function folha(pai: THREE.Object3D, mat: THREE.Material, x: number, y: number, z: number, comp: number, giro: number, deita = 0.25): void {
  const f = por(pai, new THREE.SphereGeometry(1, 10, 6), mat, x, y, z);
  f.scale.set(comp * 0.42, comp * 0.12, comp);
  f.rotation.set(deita, giro, 0);
}

/**
 * O BICO DE CHANTILLY: um torno em espiral com oito gomos (o bico de estrela
 * do saco de confeiteiro), torcendo para cima. Um só desenho para os catorze.
 */
function geoDoBico(): THREE.BufferGeometry {
  const geo = torneado([[0, 0], [0.023, 0], [0.025, 0.008], [0.021, 0.017], [0.014, 0.027], [0.007, 0.035], [0.002, 0.041], [0, 0.043]], 40);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const k = 1 + 0.17 * Math.cos(8 * a + y * 70);
    pos.setXYZ(i, x * k, y, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

/** o morango inteiro, de ponta para cima, e a coroinha verde embaixo */
function geoDoMorango(): THREE.BufferGeometry {
  return torneado([[0, 0], [0.011, 0.002], [0.016, 0.01], [0.015, 0.019], [0.01, 0.027], [0.004, 0.032], [0, 0.034]], 14);
}

// ============================================================ o pan de jamón

/** a medida do pan de jamón (a tábua e o rolo), para a cena pôr e a câmera olhar */
export const PAN_DE_JAMON = { comprimento: 0.62, fundo: 0.28, alturaDoRolo: 0.2 } as const;

/**
 * O PAN DE JAMÓN na tábua de pão: o rolo inteiro com a ponta da direita
 * cortada, três fatias em leque na frente do corte, a faca de pão e um
 * raminho de alecrim.
 */
export function panDeJamon(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'pan-de-jamon';

  // a tábua: tampo de quina macia com o cabo e o furo de pendurar
  const madeira = toon(P.tabuaDePao);
  por(g, macia(0.56, 0.026, 0.27, 0.01), madeira, -0.03, 0.013, 0);
  por(g, macia(0.12, 0.022, 0.085, 0.01), madeira, 0.3, 0.011, 0.02);
  const furo = por(g, new THREE.TorusGeometry(0.017, 0.005, 6, 18), toon(P.panDeJamonCascaEscura), 0.325, 0.023, 0.02);
  furo.rotation.x = -Math.PI / 2;
  // o veio da tábua: riscos finos em cima (2 mm acima do tampo)
  const veio = toon(P.panDeJamonCasca);
  for (let i = 0; i < 6; i++) {
    const z = -0.11 + i * 0.044;
    por(g, new THREE.BoxGeometry(0.42 - (i % 3) * 0.08, 0.002, 0.0035), veio, -0.05 + (i % 2) * 0.03, 0.0268, z);
  }

  // o rolo: o torno da ponta redonda (esquerda) até o corte (direita), deitado
  // no X e achatado embaixo (pousou na assadeira)
  const R = 0.082;
  const L = 0.4;
  const casca = toon(0xffffff, { mapa: texturaDaCasca() });
  const perfil: Array<[number, number]> = [[0.0, 0]];
  for (let i = 1; i <= 8; i++) {
    const t = i / 8;
    const a = (t * Math.PI) / 2;
    perfil.push([R * Math.sin(a), R * (1 - Math.cos(a)) * 0.9]);
  }
  perfil.push([R * 1.02, L * 0.5], [R, L - 0.004], [R * 0.985, L]);
  const rolo = new THREE.Group();
  rolo.rotation.z = -Math.PI / 2;
  rolo.scale.set(0.86, 1, 1);
  rolo.position.set(-0.27, 0.026 + R * 0.86, -0.01);
  g.add(rolo);
  por(rolo, torneado(perfil, 30), casca);
  // o corte: o disco da espiral fechando a ponta
  const corte = toon(0xffffff, { mapa: texturaDoCorte() });
  const disco = por(rolo, new THREE.CircleGeometry(R * 0.985, 30), corte, 0, L + 0.0005, 0);
  disco.rotation.x = -Math.PI / 2;
  // as trancinhas de massa atravessadas por cima, um tom mais tostado
  const tranca = toon(P.panDeJamonCascaEscura);
  for (let k = 0; k < 4; k++) {
    const x = -0.21 + k * 0.085;
    for (const fase of [0, Math.PI]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const ang = -1.05 + t * 2.1;
        const torce = 0.009 * Math.sin(t * Math.PI * 3 + fase);
        pts.push(new THREE.Vector3(
          x + torce + (t - 0.5) * 0.035,
          rolo.position.y + Math.cos(ang) * (R * 0.86 + 0.004),
          rolo.position.z + Math.sin(ang) * (R + 0.004),
        ));
      }
      por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.0065, 6, false), tranca);
    }
  }

  // as três fatias em leque, deitadas na frente do corte
  for (let i = 0; i < 3; i++) {
    const fatia = new THREE.Group();
    fatia.position.set(0.15 + i * 0.058, 0.066 + i * 0.012, 0.045 - i * 0.014);
    fatia.rotation.set(0.5, 0, -0.16 + i * 0.12);
    g.add(fatia);
    const esp = 0.022;
    por(fatia, new THREE.CylinderGeometry(R * 0.96, R * 0.96, esp, 26, 1, true), casca).scale.x = 0.86;
    for (const s of [-1, 1]) {
      const d = por(fatia, new THREE.CircleGeometry(R * 0.96, 26), corte, 0, (s * esp) / 2, 0);
      d.rotation.x = -s * Math.PI / 2;
      d.scale.x = 0.86;
    }
  }

  // a faca de pão: lâmina serrilhada de inox e o cabo de madeira escura
  const faca = new THREE.Group();
  faca.position.set(0.02, 0.029, 0.11);
  faca.rotation.y = -0.18;
  g.add(faca);
  por(faca, macia(0.2, 0.004, 0.026, 0.002), toon(P.inox), 0, 0.002, 0);
  for (let i = 0; i < 12; i++) por(faca, new THREE.ConeGeometry(0.0035, 0.006, 4), toon(P.inoxEscuro), -0.09 + i * 0.016, 0.002, 0.0145).rotation.x = Math.PI / 2;
  por(faca, macia(0.1, 0.014, 0.022, 0.006), toon(P.panDeJamonCascaEscura), -0.15, 0.007, 0);

  // o raminho de alecrim encostado no rolo
  const alecrim = toon(P.azevinho);
  for (let i = 0; i < 9; i++) folha(g, alecrim, -0.24 + i * 0.012, 0.034, 0.098 + (i % 2 ? 0.008 : -0.008), 0.016, (i % 2 ? 0.8 : -0.8), 0.1);

  // a bandeirinha da Venezuela num palito, espetada em cima do rolo
  const palito = toon(P.panDeJamonMassa);
  const topo = rolo.position.y + R * 0.86;
  por(g, new THREE.CylinderGeometry(0.0022, 0.0022, 0.11, 6), palito, -0.12, topo + 0.04, -0.01);
  const pano = toon(0xffffff, { mapa: texturaDaBandeirinha(), doubleSide: true });
  const bandeira = por(g, new THREE.PlaneGeometry(0.058, 0.038), pano, -0.12 + 0.03, topo + 0.075, -0.01);
  bandeira.rotation.y = 0.25;
  return g;
}

// ========================================================== a tres leches

/** a medida da travessa, para a cena pôr e a câmera olhar */
export const TRES_LECHES = { comprimento: 0.62, fundo: 0.4, alturaDoBolo: 0.13 } as const;

/**
 * A TRES LECHES DE NATAL. A travessa e o bolo em 5 × 3 pedaços; o pedaço do
 * canto da frente à direita é o grupo `pedaco`, que a `espatula` leva ao
 * pratinho (`servir`).
 */
export class TresLechesDeNatal {
  readonly group = new THREE.Group();
  readonly pedaco = new THREE.Group();
  readonly espatula = new THREE.Group();
  private readonly casaDoPedaco = new THREE.Vector3();
  private readonly noPrato = new THREE.Vector3();
  private readonly casaDaEspatula = new THREE.Vector3();
  private readonly giroDaEspatula = new THREE.Euler();
  private readonly leiteNoPrato: THREE.Mesh;

  static readonly L = 0.46;
  static readonly P = 0.32;

  constructor() {
    this.group.userData.peca = 'tres-leches-de-natal';
    const L = TresLechesDeNatal.L;
    const P0 = TresLechesDeNatal.P;
    const louca = toon(P.loucaCreme);
    const vermelho = toon(P.loucaDeNatal);
    const verde = toon(P.azevinho);
    const altoDaParede = 0.085;

    // a travessa: fundo, quatro paredes, a beira boleada e as alças
    // (o fundo 4 mm menor que a travessa: com a mesma medida, as pontas dele
    // ficavam no plano da face de fora das paredes)
    por(this.group, macia(L - 0.004, 0.014, P0 - 0.004, 0.005), louca, 0, 0.007, 0);
    for (const [x, z, l, p] of [[0, P0 / 2 - 0.007, L, 0.014], [0, -P0 / 2 + 0.007, L, 0.014], [L / 2 - 0.007, 0, 0.014, P0 - 0.028], [-L / 2 + 0.007, 0, 0.014, P0 - 0.028]] as const) {
      // (2 mm acima do chão: o pé da parede no plano do pé do fundo serrilharia)
      por(this.group, macia(l, altoDaParede, p, 0.005), louca, x, altoDaParede / 2 + 0.002, z);
    }
    for (const s of [-1, 1]) por(this.group, macia(0.05, 0.018, 0.12, 0.008), louca, s * (L / 2 + 0.02), 0.068, 0);
    // a faixa vermelha em volta (3 mm para fora; as dos lados mais altas, para
    // as quinas não terem face no mesmo plano)
    for (const s of [-1, 1]) {
      por(this.group, macia(L + 0.008, 0.016, 0.006, 0.002), vermelho, 0, 0.05, s * (P0 / 2 + 0.002));
      por(this.group, macia(0.006, 0.02, P0 + 0.004, 0.002), vermelho, s * (L / 2 + 0.002), 0.05, 0);
    }
    // o azevinho pintado em relevo na frente: duas folhas e três frutinhas
    const frente = P0 / 2 + 0.006;
    for (const s of [-1, 1]) {
      const f = por(this.group, new THREE.SphereGeometry(1, 10, 6), verde, s * 0.026, 0.03, frente);
      f.scale.set(0.026, 0.011, 0.004);
      f.rotation.z = s * 0.35;
    }
    for (const [x, y] of [[0, 0.036], [-0.008, 0.027], [0.008, 0.027]] as const) {
      por(this.group, new THREE.SphereGeometry(0.0065, 8, 6), vermelho, x, y, frente + 0.002);
    }

    // o bolo: 5 × 3 pedaços de pão de ló com a tampa de chantilly e canela
    const n = 5;
    const m = 3;
    const lado = (L - 0.034) / n;
    const fundo = (P0 - 0.034) / m;
    const massa = toon(0xffffff, { mapa: texturaDoPaoDeLo() });
    const creme = toon(P.tresLechesChantilly);
    const canela = toon(0xffffff, { mapa: texturaDoChantilly() });
    const bicos: THREE.Matrix4[] = [];
    const morangos: THREE.Matrix4[] = [];
    const topoDoBolo = 0.081;
    const fazerPedaco = (pai: THREE.Object3D, x: number, z: number, i: number, j: number): void => {
      por(pai, macia(lado - 0.004, 0.052, fundo - 0.004, 0.004), massa, x, 0.04, z);
      por(pai, macia(lado - 0.002, 0.016, fundo - 0.002, 0.005), creme, x, 0.073, z);
      por(pai, new THREE.PlaneGeometry(lado - 0.012, fundo - 0.012).rotateX(-Math.PI / 2), canela, x, topoDoBolo + 0.0005, z);
      // o do meio leva o palito do "¡Feliz Navidad!" no lugar do bico
      if (i === 2 && j === 1) return;
      const base = new THREE.Matrix4().makeTranslation(x, topoDoBolo, z);
      bicos.push(new THREE.Matrix4().makeRotationY((i * 3 + j) * 0.7).premultiply(base));
      morangos.push(new THREE.Matrix4().makeRotationZ(0.12 * ((i + j) % 2 ? 1 : -1)).premultiply(new THREE.Matrix4().makeTranslation(x + 0.004, topoDoBolo + 0.034, z + 0.004)));
    };
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const x = -L / 2 + 0.017 + lado * (i + 0.5);
        const z = -P0 / 2 + 0.017 + fundo * (j + 0.5);
        // o canto da frente à direita (+X, +Z): o pedaço que sai, com o bico
        // e o morango dele próprios
        if (i === n - 1 && j === m - 1) {
          this.pedaco.name = 'pedaco';
          this.pedaco.position.set(x, 0, z);
          this.casaDoPedaco.copy(this.pedaco.position);
          fazerPedaco(this.pedaco, 0, 0, i, j);
          continue;
        }
        fazerPedaco(this.group, x, z, i, j);
      }
    }
    // os bicos e os morangos do bolo inteiro: dois lotes (o pedaço que sai leva
    // os dele como malha própria, logo abaixo)
    const geoBico = geoDoBico();
    const geoMorango = geoDoMorango();
    const doPedaco = { bico: bicos.pop()!, morango: morangos.pop()! };
    const loteBicos = new THREE.InstancedMesh(geoBico, creme, bicos.length);
    const loteMorangos = new THREE.InstancedMesh(geoMorango, toon(P.morangoFruta), morangos.length);
    bicos.forEach((mx, k) => loteBicos.setMatrixAt(k, mx));
    morangos.forEach((mx, k) => loteMorangos.setMatrixAt(k, mx));
    this.group.add(loteBicos, loteMorangos);
    // o bico e o morango do pedaço (já medidos no referencial dele)
    const bicoP = new THREE.Mesh(geoBico, creme);
    bicoP.applyMatrix4(doPedaco.bico);
    const morangoP = new THREE.Mesh(geoMorango, toon(P.morangoFruta));
    morangoP.applyMatrix4(doPedaco.morango);
    this.pedaco.add(bicoP, morangoP);
    this.group.add(this.pedaco);
    // as folhinhas de hortelã em pedaços salteados
    for (const [i, j, g] of [[0, 0, 0.6], [1, 2, -0.9], [3, 0, 2.1], [2, 2, 0.3], [0, 2, -2.2]] as const) {
      const x = -L / 2 + 0.017 + lado * (i + 0.5) - 0.018;
      const z = -P0 / 2 + 0.017 + fundo * (j + 0.5) + 0.02;
      folha(this.group, verde, x, topoDoBolo + 0.006, z, 0.018, g, 0.15);
    }

    // o leite no fundo do buraco do pedaço (aparece quando ele sai) e os dois
    // cortes da espátula, um fio mais escuro em volta
    const xp = this.casaDoPedaco.x;
    const zp = this.casaDoPedaco.z;
    const leite = toon(0xffffff, { mapa: texturaDoLeite() });
    por(this.group, new THREE.PlaneGeometry(lado - 0.006, fundo - 0.006).rotateX(-Math.PI / 2), leite, xp, 0.0165, zp);
    // e a poça que escorre do pedaço no pratinho (vai com ele, e só aparece lá)
    this.leiteNoPrato = por(this.pedaco, new THREE.CircleGeometry(0.068, 28).rotateX(-Math.PI / 2), leite, 0.004, 0.0145, 0.006);
    this.leiteNoPrato.scale.set(1, 1, 0.8);
    // (com nome: a `fundir()` não a junta, e a cena acende e apaga ela)
    this.leiteNoPrato.name = 'leite-no-prato';
    this.leiteNoPrato.visible = false;

    // o "¡Feliz Navidad!" em dois palitos, no pedaço do meio
    const palito = toon(P.panDeJamonMassa);
    const xm = -L / 2 + 0.017 + lado * 2.5;
    const zm = -P0 / 2 + 0.017 + fundo * 1.5;
    for (const s of [-1, 1]) por(this.group, new THREE.CylinderGeometry(0.0022, 0.0022, 0.13, 6), palito, xm + s * 0.05, topoDoBolo + 0.06, zm);
    const faixa = toon(0xffffff, { mapa: texturaDoFelizNavidad() });
    for (const s of [-1, 1]) {
      const p = por(this.group, new THREE.PlaneGeometry(0.104, 0.033), faixa, xm, topoDoBolo + 0.108, zm + s * 0.0035);
      p.rotation.y = s > 0 ? 0 : Math.PI;
    }

    // o pratinho de sobremesa à direita, com o garfinho, e a poça de leite em
    // que o pedaço vai assentar (aparece com ele)
    const prato = new THREE.Group();
    prato.position.set(L / 2 + 0.115, 0, 0.07);
    this.group.add(prato);
    por(prato, torneado([[0, 0.004], [0.06, 0.004], [0.088, 0.016], [0.092, 0.02], [0.087, 0.022], [0.065, 0.011], [0, 0.01]], 30), louca);
    const aro = por(prato, new THREE.TorusGeometry(0.088, 0.0035, 6, 36), vermelho, 0, 0.0205, 0);
    aro.rotation.x = -Math.PI / 2;
    const garfo = new THREE.Group();
    garfo.position.set(0.02, 0.018, 0.08);
    garfo.rotation.y = 0.5;
    prato.add(garfo);
    por(garfo, macia(0.012, 0.003, 0.085, 0.0012), toon(P.inox), 0, 0, 0);
    for (let d = 0; d < 3; d++) por(garfo, new THREE.BoxGeometry(0.0022, 0.0028, 0.03), toon(P.inox), -0.004 + d * 0.004, 0, -0.056);
    this.noPrato.set(prato.position.x, 0.011 - 0.014 + 0.002, prato.position.z - 0.006);

    // a espátula de bolo: a lâmina em pá de inox e o cabo vermelho de Natal,
    // deitada na frente da travessa
    this.espatula.name = 'espatula';
    this.group.add(this.espatula);
    const forma = new THREE.Shape();
    forma.moveTo(-0.004, 0);
    forma.lineTo(0.004, 0);
    forma.lineTo(0.034, 0.062);
    forma.quadraticCurveTo(0.002, 0.084, -0.034, 0.062);
    forma.lineTo(-0.004, 0);
    const lamina = por(this.espatula, new THREE.ExtrudeGeometry(forma, { depth: 0.002, bevelEnabled: false }), toon(P.inox));
    lamina.rotation.x = -Math.PI / 2;
    const cabo = por(this.espatula, macia(0.016, 0.012, 0.11, 0.005), vermelho, 0, 0.006, 0.055);
    cabo.rotation.x = 0.06;
    this.espatula.position.set(-0.05, 0.002, P0 / 2 + 0.085);
    this.espatula.rotation.y = 0.35;
    this.casaDaEspatula.copy(this.espatula.position);
    this.giroDaEspatula.copy(this.espatula.rotation);
  }

  /**
   * SERVIR: `k` de 0 a 1. Até 0,25 a espátula vai do lugar dela para baixo do
   * pedaço; até 0,8 os dois sobem num arco e o pedaço pousa no pratinho; e a
   * espátula volta a deitar na frente. `servir(0)` é o bolo inteiro; `servir(1)`
   * é o pedaço no prato.
   */
  servir(k: number): void {
    const suave = (t: number): number => THREE.MathUtils.smoothstep(t, 0, 1);
    const sobPedaco = new THREE.Vector3(this.casaDoPedaco.x, 0.016, this.casaDoPedaco.z + 0.045);
    const pedaco = new THREE.Vector3();
    if (k <= 0.25) {
      const t = suave(k / 0.25);
      this.espatula.position.lerpVectors(this.casaDaEspatula, sobPedaco, t);
      this.espatula.rotation.set(0, THREE.MathUtils.lerp(this.giroDaEspatula.y, 0, t), 0);
      pedaco.copy(this.casaDoPedaco);
    } else if (k <= 0.8) {
      const t = suave((k - 0.25) / 0.55);
      pedaco.lerpVectors(this.casaDoPedaco, this.noPrato, t);
      pedaco.y += 0.12 * Math.sin(t * Math.PI);
      this.espatula.position.set(pedaco.x, pedaco.y + 0.016, pedaco.z + 0.045);
      this.espatula.rotation.set(0, 0, 0);
    } else {
      const t = suave((k - 0.8) / 0.2);
      pedaco.copy(this.noPrato);
      const sobPrato = new THREE.Vector3(this.noPrato.x, this.noPrato.y + 0.016, this.noPrato.z + 0.045);
      this.espatula.position.lerpVectors(sobPrato, this.casaDaEspatula, t);
      this.espatula.rotation.set(0, THREE.MathUtils.lerp(0, this.giroDaEspatula.y, t), 0);
    }
    this.pedaco.position.copy(pedaco);
    this.leiteNoPrato.visible = k >= 0.8;
  }

  /** o buraco que o pedaço deixa na travessa, no mundo (o fundo dele, com o leite) */
  buracoNoMundo(out = new THREE.Vector3()): THREE.Vector3 {
    return this.group.localToWorld(out.set(this.casaDoPedaco.x, 0.016, this.casaDoPedaco.z));
  }

  /** onde o pedaço está agora, no mundo (o meio dele, em cima) */
  pedacoNoMundo(out = new THREE.Vector3()): THREE.Vector3 {
    return this.pedaco.getWorldPosition(out).add(new THREE.Vector3(0, 0.08, 0));
  }
}
