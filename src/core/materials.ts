import * as THREE from 'three';

/**
 * Materiais toon compartilhados. Tudo no jogo usa MeshToonMaterial com o mesmo
 * gradiente de 4 degraus, que e o que da a cara de "desenho fofo".
 * Os materiais sao cacheados por cor+opcoes: nunca crie material solto numa cena.
 */

let gradient: THREE.DataTexture | null = null;

function gradientMap(): THREE.DataTexture {
  if (!gradient) {
    const steps = new Uint8Array([96, 166, 214, 255]);
    gradient = new THREE.DataTexture(steps, steps.length, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.generateMipmaps = false;
    gradient.needsUpdate = true;
  }
  return gradient;
}

export interface ToonOptions {
  /** 0..1, deixa a superficie luminosa (usado em janelas acesas, luzes, coracoes) */
  glow?: number;
  /** 0..1, 1 = opaco */
  opacity?: number;
  /** desenha os dois lados (bandeiras, folhas planas) */
  doubleSide?: boolean;
  /**
   * Decalque: superficie colada em outra (linha pintada no chao, foto na
   * parede, calcada por cima do asfalto).
   *
   * Duas superficies quase na mesma altura brigam pelo mesmo pixel e piscam
   * (z-fighting). Milimetros de diferenca de altura NAO resolvem: o celular
   * costuma dar um buffer de profundidade bem mais pobre que o desktop, e la
   * um vao de 2 mm some dentro de um degrau do buffer. Foi assim que a linha
   * do meio da quadra e as manchas de grama da praca comecaram a piscar.
   *
   * O decalque resolve por construcao, com duas medidas juntas:
   *  - `polygonOffset` empurra o poligono para a frente da base em degraus do
   *    proprio buffer, e nao em metros de mundo — funciona em qualquer
   *    precisao;
   *  - `depthWrite: false` faz o decalque nao gravar profundidade nenhuma.
   *    Como nenhum decalque grava, nenhum decalque disputa com outro: quem for
   *    desenhado depois fica por cima, e ponto. Eles continuam TESTANDO
   *    profundidade, entao o personagem, o quiosque e a arvore seguem tapando
   *    o chao normalmente.
   *
   * Quem usa isto precisa mandar a ordem de pintura no `mesh.renderOrder`
   * (maior = mais por cima). O `WorldBuilder` ja faz isso sozinho em
   * `patch()`/`disc()`.
   */
  decal?: boolean;
  /**
   * Mapa de cor. Hoje so o chao usa: as texturas de piso e de grama, pintadas
   * em canvas em `world/texturasDeChao.ts`.
   *
   * A cor do material MULTIPLICA o mapa, entao o desenho tem que ser quase
   * branco — textura escura aqui vira uma segunda demao de tinta por cima da
   * cor da paleta, e o chao perde o tom.
   */
  mapa?: THREE.Texture;
  /**
   * A cor vem PINTADA NOS VERTICES (o atributo `color` da geometria), e o
   * material entra branco. E o que as arvores usam (`world/arvores.ts`): o
   * degrade da copa, o salpicado das folhas e os aneis do tronco da palmeira
   * saem de graca, sem um triangulo a mais, e a arvore inteira (tronco,
   * galho e copa) vira UMA malha com UM material.
   */
  corPorVertice?: boolean;
}

/**
 * Empurrao do decalque, em degraus do buffer de profundidade. Quatro degraus
 * sao folga de sobra para vencer a base sem descolar visivelmente dela.
 */
const DECAL_OFFSET = 4;

const cache = new Map<string, THREE.MeshToonMaterial>();

export function toon(color: number, opts: ToonOptions = {}): THREE.MeshToonMaterial {
  const key = `${color}|${opts.glow ?? 0}|${opts.opacity ?? 1}|${opts.doubleSide ? 1 : 0}|${opts.decal ? 1 : 0}|${opts.mapa?.uuid ?? ''}|${opts.corPorVertice ? 1 : 0}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: gradientMap(),
    transparent: (opts.opacity ?? 1) < 1,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    map: opts.mapa ?? null,
    vertexColors: opts.corPorVertice ?? false,
  });
  if (opts.glow) {
    mat.emissive = new THREE.Color(color);
    mat.emissiveIntensity = opts.glow;
  }
  if (opts.decal) aplicarDecal(mat);
  cache.set(key, mat);
  return mat;
}

/** Liga o modo decalque num material ja pronto. Ver `ToonOptions.decal`. */
function aplicarDecal(mat: THREE.Material): void {
  mat.polygonOffset = true;
  mat.polygonOffsetFactor = -1;
  mat.polygonOffsetUnits = -DECAL_OFFSET;
  mat.depthWrite = false;
}

/** Material chapado, sem luz: ceu, silhuetas de fundo, decalques. */
const flatCache = new Map<string, THREE.MeshBasicMaterial>();
/**
 * ============================== PISO POLIDO: o unico material com BRILHO
 *
 * O `MeshToonMaterial` nao tem reflexo especular — ele e feito de degraus
 * chapados, e e isso que da a cara de desenho ao jogo inteiro. Piso polido de
 * boutique precisa da mancha de luz que anda com a camera, e por isso aqui
 * entra o `MeshPhongMaterial`: mesma cor da paleta, mesmo mapa de textura, mais
 * um destaque especular fraco e largo.
 *
 * ELE E EXCECAO, E NAO ALTERNATIVA. Use so em chao de interior encerado (a
 * boutique da Estella) — parede, movel e peca de cenario continuam no `toon()`,
 * senao o jogo perde a unidade de estilo num piso de cada vez.
 *
 * `shininess` ALTO com `specular` BAIXO e a combinacao certa: alto e baixo
 * juntos dao uma mancha PEQUENA e discreta, que le como cera. Specular forte
 * num piso claro estoura em branco e vira gelo.
 */
export interface PolidoOptions {
  /** 0..1, quanto o piso reflete a luz (0,18 e cera; 0,5 ja e gelo) */
  brilho?: number;
  mapa?: THREE.Texture;
}

const polidoCache = new Map<string, THREE.MeshPhongMaterial>();

export function polido(color: number, opts: PolidoOptions = {}): THREE.MeshPhongMaterial {
  const brilho = opts.brilho ?? 0.18;
  const key = `${color}|${brilho}|${opts.mapa?.uuid ?? ''}`;
  const hit = polidoCache.get(key);
  if (hit) return hit;
  const tom = Math.round(brilho * 255);
  const mat = new THREE.MeshPhongMaterial({
    color,
    map: opts.mapa ?? null,
    specular: new THREE.Color(`rgb(${tom},${tom},${tom})`),
    shininess: 90,
    // sem isto o piso fica mais escuro que o resto da sala: o Phong nao tem o
    // degrade do toon, que ja clareia a base
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.16,
  });
  polidoCache.set(key, mat);
  return mat;
}

export function flat(color: number, opacity = 1, decal = false): THREE.MeshBasicMaterial {
  const key = `${color}|${opacity}|${decal ? 1 : 0}`;
  const hit = flatCache.get(key);
  if (hit) return hit;
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    side: THREE.DoubleSide,
  });
  if (decal) aplicarDecal(mat);
  flatCache.set(key, mat);
  return mat;
}

/**
 * ACESO POR VÉRTICE: cor chapada, sem luz, vinda dos VÉRTICES (e da cópia, num
 * lote). É o que se acende no escuro sem luz de verdade: a cara da abóbora com
 * a vela dentro. A cor por cópia multiplica, então o lote "treme" a chama
 * mexendo só nela.
 */
let acesoPorVerticeMat: THREE.MeshBasicMaterial | null = null;
export function acesoPorVertice(): THREE.MeshBasicMaterial {
  acesoPorVerticeMat ??= new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true });
  return acesoPorVerticeMat;
}

/** Linha fina para cabos, grades e aros. */
const lineCache = new Map<number, THREE.LineBasicMaterial>();
export function line(color: number): THREE.LineBasicMaterial {
  const hit = lineCache.get(color);
  if (hit) return hit;
  const mat = new THREE.LineBasicMaterial({ color });
  lineCache.set(color, mat);
  return mat;
}

/**
 * A VARIANTE TRANSLÚCIDA de um material que já existe — é o que a oclusão usa
 * (`core/Oclusao.ts`) para deixar a parede ou a árvore que tapa um bicho meio
 * transparente. Uma por material, guardada: os materiais do jogo são
 * compartilhados, então mexer na opacidade do original apagaria TODAS as
 * peças que usam a mesma cor. `depthWrite` desligado para quem está atrás
 * aparecer inteiro através dela.
 */
const translucidos = new WeakMap<THREE.Material, Map<number, THREE.Material>>();
/**
 * Uma por material E por opacidade: a oclusão usa 0,28, e o enfeite "na mão"
 * do modo de decorar da estufa usa mais (ele tem que ler como a peça, só que
 * ainda não posta).
 */
export function translucido(mat: THREE.Material, opacidade = 0.28): THREE.Material {
  let porOpacidade = translucidos.get(mat);
  if (!porOpacidade) {
    porOpacidade = new Map();
    translucidos.set(mat, porOpacidade);
  }
  const hit = porOpacidade.get(opacidade);
  if (hit) return hit;
  const t = mat.clone();
  t.transparent = true;
  t.opacity = Math.min(mat.opacity, opacidade);
  t.depthWrite = false;
  porOpacidade.set(opacidade, t);
  return t;
}

/** LUZ EM FORMA: a mesma luz somada da `luzNoChao`, sem o degradê redondo: a luz tem o contorno da geometria (as pegadas acesas da Cachoeira no Escuro) */
let luzCrua: THREE.MeshBasicMaterial | null = null;
export const luzEmForma = (): THREE.MeshBasicMaterial => (luzCrua ??= new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));

/**
 * A LUZ DE ENFEITE (a lanterninha e o varal de luzinhas da estufa): luz que se
 * VÊ, sem luz de verdade no motor. Duas peças:
 *
 * - `luzNoChao(cor)`: o material da POÇA DE LUZ — um disco no chão com um
 *   degradê redondo (desenhado em canvas, a única textura que o jogo aceita)
 *   somado à cor de baixo (`AdditiveBlending`): o piso em volta da lâmpada
 *   clareia e esquenta;
 * - `brilhoDeLuz(cor)`: o HALO macio em volta da lâmpada, num sprite (sempre
 *   de frente para a câmera).
 *
 * POR QUE NÃO `PointLight`: cada luz nova muda a CONTA de luzes da cena, e o
 * three recompila o shader de todos os materiais quando isso acontece — pôr
 * uma lanterninha travaria o jogo um instante, e dez delas pesariam no
 * celular. A poça é um disco a mais; o efeito na tela é o mesmo.
 */
let texturaDeLuz: THREE.CanvasTexture | null = null;
function degradeDeLuz(): THREE.CanvasTexture {
  if (texturaDeLuz) return texturaDeLuz;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  texturaDeLuz = new THREE.CanvasTexture(canvas);
  return texturaDeLuz;
}

const luzesNoChao = new Map<string, THREE.MeshBasicMaterial>();
export function luzNoChao(color: number, forca = 0.55): THREE.MeshBasicMaterial {
  const key = `${color}|${forca}`;
  const hit = luzesNoChao.get(key);
  if (hit) return hit;
  const mat = new THREE.MeshBasicMaterial({
    color, map: degradeDeLuz(), transparent: true, opacity: forca,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  luzesNoChao.set(key, mat);
  return mat;
}

/**
 * OS RAIOS atrás de um prêmio (a bolota que abre na roda d'água): o desenho de sol — fatias largas e finas saindo do
 * meio, que somem antes da beira — por cima do que está atrás (somado, de dia, ele estourava os rostos), num plano que quem usa vira para a câmera e gira. Sem
 * cache: cada plano é dono do seu (a força e a cor mudam a cada prêmio).
 */
let texturaDeRaios: THREE.CanvasTexture | null = null;
export function raiosDeLuz(color: number): THREE.MeshBasicMaterial {
  if (!texturaDeRaios) {
    const canvas = document.createElement('canvas'), n = 512, c = n / 2; canvas.width = canvas.height = n;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const fatia = (a: number, meia: number, alfa: number): void => { ctx.fillStyle = `rgba(255,255,255,${alfa})`; ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, c, a - meia, a + meia); ctx.closePath(); ctx.fill(); };
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; fatia(a, 0.115, 0.62); fatia(a, 0.06, 0.45); fatia(a + 0.224, 0.035, 0.4); }
      const some = ctx.createRadialGradient(c, c, c * 0.06, c, c, c); some.addColorStop(0, 'rgba(0,0,0,0)'); some.addColorStop(0.3, 'rgba(0,0,0,0.12)'); some.addColorStop(0.72, 'rgba(0,0,0,0.7)'); some.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = some; ctx.fillRect(0, 0, n, n);
      const miolo = ctx.createRadialGradient(c, c, 0, c, c, c * 0.42); miolo.addColorStop(0, 'rgba(255,255,255,0.7)'); miolo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = miolo; ctx.fillRect(0, 0, n, n);
    }
    texturaDeRaios = new THREE.CanvasTexture(canvas);
  }
  return new THREE.MeshBasicMaterial({ color, map: texturaDeRaios, transparent: true, opacity: 0, depthWrite: false, fog: false });
}

/**
 * A LUZ QUENTE NUMA SUPERFÍCIE CLARA (a neve de noite): a `luzNoChao` SOMA, e na neve, que já é quase branca, a
 * soma estoura em branco — a poça vira um clarão sem cor. Esta MULTIPLICA o que está embaixo pela cor, no mesmo
 * degradê redondo: o meio fica tingido (a neve amarelada embaixo do poste) e a borda some no que já estava. Junto
 * de uma `luzNoChao` fraca, a neve ganha a cor e o caminho escuro ganha o brilho.
 */
const tintasDeLuz = new Map<string, THREE.MeshBasicMaterial>();
export function tintaDeLuz(color: number, forca = 0.6): THREE.MeshBasicMaterial {
  const key = `${color}|${forca}`;
  const hit = tintasDeLuz.get(key);
  if (hit) return hit;
  // a conta: cor·a·embaixo + embaixo·(1 − a) = embaixo · mix(1, cor, a) (a cor sai já multiplicada pelo alfa)
  const mat = new THREE.MeshBasicMaterial({
    color, map: degradeDeLuz(), transparent: true, opacity: forca, depthWrite: false, fog: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    premultipliedAlpha: true,
  });
  tintasDeLuz.set(key, mat);
  return mat;
}

/** o degradê de CAIXA: um retângulo de quina redonda cheio no meio e macio na borda (a sombra de contato) */
let texturaDeCaixa: THREE.CanvasTexture | null = null;
function degradeDeCaixa(): THREE.CanvasTexture {
  if (texturaDeCaixa) return texturaDeCaixa;
  const N = 128;
  const canvas = document.createElement('canvas');
  canvas.width = N;
  canvas.height = N;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // pixel a pixel (o `filter: blur` do canvas não existe em todo Safari): a distância até a caixa de dentro
    const img = ctx.createImageData(N, N);
    const meio = 0.5, raio = 0.18, macio = 0.42;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const u = Math.abs((i + 0.5) / N * 2 - 1), v = Math.abs((j + 0.5) / N * 2 - 1);
        const qx = Math.max(u - meio + raio, 0), qy = Math.max(v - meio + raio, 0);
        const d = Math.hypot(qx, qy) - raio;
        const t = Math.min(1, Math.max(0, d / macio));
        const a = 1 - t * t * (3 - 2 * t);
        const k = (j * N + i) * 4;
        img.data[k] = img.data[k + 1] = img.data[k + 2] = 255;
        img.data[k + 3] = Math.round(a * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  texturaDeCaixa = new THREE.CanvasTexture(canvas);
  return texturaDeCaixa;
}

/**
 * A SOMBRA DE CONTATO: o escurinho macio no chão embaixo de um móvel, que o põe EM CIMA do chão (sem ela, num
 * salão claro, a arara e o balcão parecem boiar). A mesma conta da `tintaDeLuz` — multiplica o chão pela cor —,
 * com o degradê de caixa: cheia embaixo do móvel e sumindo na borda. Para muitos de uma vez, ver
 * `sombrasDeContato` (`world/furniture.ts`), que faz um lote só.
 */
const sombrasDeContato = new Map<string, THREE.MeshBasicMaterial>();
export function sombraDeContato(color: number, forca = 0.45): THREE.MeshBasicMaterial {
  const key = `${color}|${forca}`;
  const hit = sombrasDeContato.get(key);
  if (hit) return hit;
  const mat = new THREE.MeshBasicMaterial({
    color, map: degradeDeCaixa(), transparent: true, opacity: forca, depthWrite: false, fog: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    premultipliedAlpha: true,
  });
  sombrasDeContato.set(key, mat);
  return mat;
}

/**
 * A NÉVOA RENTE AO CHÃO (a clareira da Casinha da Abóbora): o mesmo degradê
 * redondo da `luzNoChao`, mas MISTURADO, e não somado — névoa não acende o
 * que está embaixo, só embaça. Sem gravar profundidade, para os discos se
 * sobreporem macios.
 */
const nevoas = new Map<string, THREE.MeshBasicMaterial>();
export function nevoa(color: number, forca = 0.25): THREE.MeshBasicMaterial {
  const key = `${color}|${forca}`;
  const hit = nevoas.get(key);
  if (hit) return hit;
  const mat = new THREE.MeshBasicMaterial({
    color, map: degradeDeLuz(), transparent: true, opacity: forca,
    depthWrite: false, fog: false,
  });
  nevoas.set(key, mat);
  return mat;
}

/**
 * O ESCURO DA NOITE EM VOLTA (a ceia de Natal): o avesso da `luzNoChao` — um
 * quadro de chão que é transparente no MIOLO e vai escurecendo para fora,
 * MISTURADO (não somado). Com a luz da cena clara, a festa fica bem lida e a
 * neve longe dela fica de noite, sem luz nova. `miolo` é a fração do raio que
 * fica limpa; o escuro cheio chega em `cheio` (frações do meio-lado do quadro).
 */
const escuros = new Map<string, THREE.MeshBasicMaterial>();
export function sombraDaNoite(color: number, forca = 0.6, miolo = 0.14, cheio = 0.3): THREE.MeshBasicMaterial {
  const key = `${color}|${forca}|${miolo}|${cheio}`;
  const hit = escuros.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(miolo, 'rgba(255,255,255,0)');
    g.addColorStop((miolo + cheio) / 2, 'rgba(255,255,255,0.55)');
    g.addColorStop(cheio, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const mat = new THREE.MeshBasicMaterial({
    color, map: new THREE.CanvasTexture(canvas), transparent: true, opacity: forca, depthWrite: false,
  });
  escuros.set(key, mat);
  return mat;
}

const brilhos = new Map<string, THREE.SpriteMaterial>();
export function brilhoDeLuz(color: number, forca = 0.8): THREE.SpriteMaterial {
  const key = `${color}|${forca}`;
  const hit = brilhos.get(key);
  if (hit) return hit;
  const mat = new THREE.SpriteMaterial({
    color, map: degradeDeLuz(), transparent: true, opacity: forca,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  brilhos.set(key, mat);
  return mat;
}

/**
 * A MANCHA DE LUZ EM LOTE: a mancha de luz de cada lampadinha do pisca-pisca pintada na parede (ou no topo da mureta)
 * atrás dela — o mesmo degradê redondo do halo, num `InstancedMesh` de quadradinhos, com a COR POR CÓPIA (branco
 * aqui, e cada cópia tinge a sua). Somado ao que está atrás, sem gravar profundidade, empurrado para a frente da
 * superfície como um decalque. Um só para o jogo inteiro (`world/natal/casaDeNatal.ts`).
 */
let manchaDeLote: THREE.MeshBasicMaterial | null = null;
export function manchaDeLuzEmLote(): THREE.MeshBasicMaterial {
  if (manchaDeLote) return manchaDeLote;
  manchaDeLote = new THREE.MeshBasicMaterial({
    color: 0xffffff, map: degradeDeLuz(), transparent: true, opacity: 1,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  aplicarDecal(manchaDeLote);
  return manchaDeLote;
}

/**
 * O RASTRO DE LUZ: um risco que é forte numa ponta e some na outra — a
 * estrela cadente do céu da clareira. Um degradê de canvas no comprimento
 * (a cabeça em `u = 1`) e outro na largura (macio nas beiradas), somado ao
 * que está atrás, sem gravar profundidade. Um por cor, como os outros brilhos.
 */
let texturaDeRastro: THREE.CanvasTexture | null = null;
const rastros = new Map<number, THREE.MeshBasicMaterial>();
export function rastroDeLuz(color: number): THREE.MeshBasicMaterial {
  const hit = rastros.get(color);
  if (hit) return hit;
  if (!texturaDeRastro) {
    const tela = document.createElement('canvas');
    tela.width = 256;
    tela.height = 32;
    const ctx = tela.getContext('2d');
    if (ctx) {
      const comprido = ctx.createLinearGradient(0, 0, 256, 0);
      comprido.addColorStop(0, 'rgba(255,255,255,0)');
      comprido.addColorStop(0.75, 'rgba(255,255,255,0.45)');
      comprido.addColorStop(0.97, 'rgba(255,255,255,1)');
      comprido.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = comprido;
      ctx.fillRect(0, 0, 256, 32);
      // a largura: macia nas beiradas (apaga o retângulo por cima e por baixo)
      ctx.globalCompositeOperation = 'destination-in';
      const largo = ctx.createLinearGradient(0, 0, 0, 32);
      largo.addColorStop(0, 'rgba(255,255,255,0)');
      largo.addColorStop(0.5, 'rgba(255,255,255,1)');
      largo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = largo;
      ctx.fillRect(0, 0, 256, 32);
    }
    texturaDeRastro = new THREE.CanvasTexture(tela);
  }
  const mat = new THREE.MeshBasicMaterial({
    color, map: texturaDeRastro, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, fog: false, side: THREE.DoubleSide,
  });
  rastros.set(color, mat);
  return mat;
}

/**
 * O FEIXE DE HOLOFOTE (o show no gelo do Jean-Luc, `world/natal/palcoDoGelo.ts`): o cone de luz que se vê no ar,
 * da lente até o chão, sem luz de verdade. Um cone ABERTO com a ponta na lente, somado ao que está atrás
 * (`AdditiveBlending`) e sem gravar profundidade, com duas contas que tiram a cara de "cone de plástico":
 *
 *  - no COMPRIMENTO, forte na lente e sumindo para o chão (o degradê no `v` do cone: a ponta é `v = 1`);
 *  - na LARGURA, macio nas bordas: o alfa cai com o ângulo entre a superfície e o olho (a borda do cone, vista de
 *    raspão, quase some; o meio, de frente, aparece) — o "pó no ar" de teatro.
 *
 * UM POR HOLOFOTE (não é cacheado): a força e a cor andam com o show, cada holofote no seu tempo. A força é o
 * `opacity` (a soma usa o alfa).
 */
let texturaDoFeixe: THREE.CanvasTexture | null = null;
export function feixeDeLuz(color: number, forca = 0.16): THREE.MeshBasicMaterial {
  if (!texturaDoFeixe) {
    const tela = document.createElement('canvas');
    tela.width = 4;
    tela.height = 128;
    const ctx = tela.getContext('2d');
    if (ctx) {
      // o canvas desce de cima (v = 1, a lente) para baixo (v = 0, o chão)
      const g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.25, 'rgba(255,255,255,0.7)');
      g.addColorStop(0.75, 'rgba(255,255,255,0.32)');
      g.addColorStop(1, 'rgba(255,255,255,0.12)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 4, 128);
    }
    texturaDoFeixe = new THREE.CanvasTexture(tela);
  }
  const mat = new THREE.MeshBasicMaterial({
    color, map: texturaDoFeixe, transparent: true, opacity: forca,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFeixeN;\nvarying vec3 vFeixeV;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFeixeN = normalize( normalMatrix * normal );\nvFeixeV = -mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFeixeN;\nvarying vec3 vFeixeV;')
      .replace('#include <opaque_fragment>', 'diffuseColor.a *= pow( abs( dot( normalize( vFeixeN ), normalize( vFeixeV ) ) ), 1.6 );\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'feixe-de-luz';
  return mat;
}

/**
 * A POÇA DE HOLOFOTE: o círculo de luz de teatro no chão — cheio no meio e com a borda MACIA mas definida (a
 * `luzNoChao` é um degradê do centro para fora, de lampião; o holofote recorta um círculo). Duas camadas, como a
 * luz na neve: `'tinta'` multiplica o que está embaixo pela cor (o gelo e a neve, que já são quase brancos, ficam
 * da cor da luz em vez de estourar em branco) e `'soma'` acrescenta o brilho por cima.
 *
 * UMA POR HOLOFOTE (não é cacheada): ela anda, muda de cor e acende no tempo do show.
 */
let texturaDaPoca: THREE.CanvasTexture | null = null;
export function pocaDeHolofote(color: number, modo: 'tinta' | 'soma', forca: number): THREE.MeshBasicMaterial {
  if (!texturaDaPoca) {
    const tela = document.createElement('canvas');
    tela.width = 128;
    tela.height = 128;
    const ctx = tela.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.62, 'rgba(255,255,255,0.92)');
      g.addColorStop(0.8, 'rgba(255,255,255,0.45)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    texturaDaPoca = new THREE.CanvasTexture(tela);
  }
  if (modo === 'soma') {
    return new THREE.MeshBasicMaterial({
      color, map: texturaDaPoca, transparent: true, opacity: forca,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
  }
  return new THREE.MeshBasicMaterial({
    color, map: texturaDaPoca, transparent: true, opacity: forca, depthWrite: false, fog: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    premultipliedAlpha: true,
  });
}

/**
 * O BRILHO EM LOTE: o mesmo halo macio do `brilhoDeLuz`, para MUITAS luzes
 * num desenho só — as lâmpadas do varal, os vaga-lumes, as estrelas.
 *
 * `THREE.Sprite` não se instancia (cada um é um desenho por quadro). Aqui o
 * halo é um `InstancedMesh` de um quadradinho (`PlaneGeometry(1, 1)`), e o
 * vertex shader vira cada cópia de frente para a câmera: o CENTRO da cópia
 * vai para o espaço da câmera e o quadrado é aberto lá, no plano da tela —
 * vale para a isométrica e para a câmera de cena. O TAMANHO é a escala da
 * cópia (a matriz dela) e a FORÇA é a cor por cópia (`setColorAt`): como a
 * cor é somada (`AdditiveBlending`), preto é apagado. É assim que o
 * vaga-lume pisca e a estrela aparece aos poucos sem mexer no material, que
 * é um só para todo mundo da mesma cor. Sem névoa: a estrela está longe, e
 * apagaria.
 *
 * Halo não faz sombra: quem usa marca `userData.semSombra` (o shader de
 * sombra não sabe virar o quadrado para a câmera).
 */
const brilhosEmLote = new Map<string, THREE.MeshBasicMaterial>();
/**
 * `frente`: quantos metros o brilho finge estar mais perto da câmera (só na profundidade, o lugar na tela é o mesmo). É para o que
 * brilha rente ao chão: sem isso a metade de baixo do quadradinho fura a grama e o halo sai cortado em linha reta.
 */
export function brilhoEmLote(color: number, forca = 0.8, frente = 0): THREE.MeshBasicMaterial {
  const key = `${color}|${forca}|${frente}`;
  const hit = brilhosEmLote.get(key);
  if (hit) return hit;
  const mat = new THREE.MeshBasicMaterial({
    color, map: degradeDeLuz(), transparent: true, opacity: forca,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `vec4 mvPosition = vec4( 0.0, 0.0, 0.0, 1.0 );
      float tamanhoDoBrilho = length( modelMatrix[ 0 ].xyz );
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
        tamanhoDoBrilho *= length( instanceMatrix[ 0 ].xyz );
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xy += transformed.xy * tamanhoDoBrilho;
      gl_Position = projectionMatrix * mvPosition;${frente ? `
      vec4 pertinho = projectionMatrix * ( mvPosition + vec4( 0.0, 0.0, ${frente.toFixed(3)}, 0.0 ) );
      gl_Position.z = pertinho.z / pertinho.w * gl_Position.w;` : ''}`,
    );
  };
  mat.customProgramCacheKey = () => `brilho-em-lote${frente || ''}`;
  brilhosEmLote.set(key, mat);
  return mat;
}

/**
 * O CÉU EM DEGRADÊ: a cúpula das tomadas de câmera de cena (o pôr do sol e a
 * noite na clareira). A cor vem por VÉRTICE — o horizonte, o alto e o
 * clarão em volta do sol, que a cena repinta a cada quadro da virada —, sem
 * luz, sem névoa, de dentro (`BackSide`) e sem gravar profundidade: tudo o
 * que é do mundo passa na frente dela.
 */
let materialDoCeu: THREE.MeshBasicMaterial | null = null;
export function ceuEmDegrade(): THREE.MeshBasicMaterial {
  if (materialDoCeu) return materialDoCeu;
  materialDoCeu = new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false,
  });
  return materialDoCeu;
}

/**
 * A CLARIDADE DA JANELA: a mancha de luz do dia que a janela joga no chão (e,
 * bem mais fraca, o feixe que desce até ela). Mesma família da `luzNoChao` —
 * cor SOMADA ao que está embaixo, sem luz de verdade no motor —, só que com o
 * desenho de um RETÂNGULO de borda macia, que é a forma de uma janela. O
 * degradê das bordas é o que separa "claridade" de "tinta amarela no chão".
 */
let texturaDeJanela: THREE.CanvasTexture | null = null;
function retanguloMacio(): THREE.CanvasTexture {
  if (texturaDeJanela) return texturaDeJanela;
  const lado = 128;
  const canvas = document.createElement('canvas');
  canvas.width = lado;
  canvas.height = lado;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(lado, lado);
    for (let y = 0; y < lado; y++) {
      for (let x = 0; x < lado; x++) {
        // distância até a borda mais perto, de 0 (borda) a 1 (a 22% para dentro)
        const d = Math.min(x, y, lado - 1 - x, lado - 1 - y) / (lado * 0.22);
        const t = Math.min(1, d);
        const v = t * t * (3 - 2 * t);
        const i = (y * lado + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = Math.round(v * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  texturaDeJanela = new THREE.CanvasTexture(canvas);
  return texturaDeJanela;
}

const claridades = new Map<string, THREE.MeshBasicMaterial>();
export function claridade(color: number, forca = 0.3): THREE.MeshBasicMaterial {
  const key = `${color}|${forca}`;
  const hit = claridades.get(key);
  if (hit) return hit;
  const mat = new THREE.MeshBasicMaterial({
    color, map: retanguloMacio(), transparent: true, opacity: forca,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  aplicarDecal(mat);
  claridades.set(key, mat);
  return mat;
}

/**
 * A PINTURA ACESA: um desenho de canvas que se vê igual no claro e no escuro,
 * sem luz e sem névoa — o céu de noite que aparece pelos olhos e pela boca
 * recortados da abóbora gigante (o salão da Casinha da Abóbora). É o que faz
 * o recorte das janelas ser a única coisa clara do salão apagado. Um por
 * textura (cacheado), como todo material do kit.
 */
const pinturas = new Map<string, THREE.MeshBasicMaterial>();
export function pinturaAcesa(mapa: THREE.Texture): THREE.MeshBasicMaterial {
  const hit = pinturas.get(mapa.uuid);
  if (hit) return hit;
  const mat = new THREE.MeshBasicMaterial({ map: mapa, fog: false });
  pinturas.set(mapa.uuid, mat);
  return mat;
}

/**
 * O BALÃO NO AR (o grito da torcida do curling): um sprite sempre de frente para a câmera, com o desenho de um canvas,
 * sem luz e sem névoa, e por cima do que estiver na frente (é HUD no mundo, como o balão do cliente do Mania — o banco
 * de neve não pode comer o "VARRE!"). Um por textura, cacheado.
 */
const baloes = new Map<string, THREE.SpriteMaterial>();
export function balaoNoAr(mapa: THREE.Texture): THREE.SpriteMaterial {
  const hit = baloes.get(mapa.uuid);
  if (hit) return hit;
  const mat = new THREE.SpriteMaterial({ map: mapa, transparent: true, depthTest: false, depthWrite: false, fog: false });
  baloes.set(mapa.uuid, mat);
  return mat;
}

/**
 * O FLASH DA FOTO (a foto de todos no salão da abóbora): o quadrado branco
 * que a cena põe colado na frente da câmera de cena e apaga em meio segundo.
 * Sem luz, sem névoa, por cima de tudo (não testa profundidade). É UM só no
 * jogo, e quem tira a foto mexe na opacidade dele.
 */
let materialDoFlash: THREE.MeshBasicMaterial | null = null;
export function flashDaFoto(color: number): THREE.MeshBasicMaterial {
  materialDoFlash ??= new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false,
  });
  return materialDoFlash;
}

/**
 * O CORAÇÃO DA CONFIANÇA (a pescaria dos chalés): um quadradinho por cópia que olha sempre para a câmera e se desenha
 * sozinho. `aCheio` diz o quê: de 0 a 1 é o coração enchendo de baixo para cima; −1 é o "!" do susto. O tamanho é a
 * escala da cópia (zero esconde). Um desenho só para todos.
 */
export function coracaoQueEnche(cores: { cheio: number; vazio: number; borda: number }): THREE.ShaderMaterial {
  const cor = (c: number): { value: THREE.Color } => ({ value: new THREE.Color(c) });
  return new THREE.ShaderMaterial({
    uniforms: { uCheio: cor(cores.cheio), uVazio: cor(cores.vazio), uBorda: cor(cores.borda), uTempo: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `
      attribute float aCheio; varying float vCheio; varying vec2 vP;
      void main() {
        vCheio = aCheio; vP = position.xy;
        vec4 c = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float tam = length(instanceMatrix[0].xyz);
        c.xy += position.xy * tam; gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: `
      uniform vec3 uCheio; uniform vec3 uVazio; uniform vec3 uBorda; uniform float uTempo; varying float vCheio; varying vec2 vP;
      float d2(vec2 v) { return dot(v, v); }
      float coracao(vec2 p) { p.x = abs(p.x); if (p.y + p.x > 1.0) return sqrt(d2(p - vec2(0.25, 0.75))) - 0.35355; return sqrt(min(d2(p - vec2(0.0, 1.0)), d2(p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y); }
      float barra(vec2 p, vec2 a, vec2 b, float r0, float r1) { vec2 q = p - a, e = b - a; float h = clamp(dot(q, e) / dot(e, e), 0.0, 1.0); return length(q - e * h) - mix(r0, r1, h); }
      void main() {
        vec2 p = vP * 1.42; float d; vec3 dentro;
        if (vCheio < -0.5) { d = min(barra(p, vec2(0.0, -0.05), vec2(0.0, 0.52), 0.07, 0.13), length(p - vec2(0.0, -0.42)) - 0.11); dentro = uCheio; }
        else { vec2 q = p + vec2(0.0, 0.5); d = coracao(q); float nivel = mix(0.0, 1.12, clamp(vCheio, 0.0, 1.0)) + sin(p.x * 7.0 + uTempo * 5.0) * 0.025; dentro = mix(uVazio, uCheio, smoothstep(0.02, -0.02, q.y - nivel)); dentro = mix(dentro, vec3(1.0), smoothstep(0.02, -0.02, length((q - vec2(-0.26, 0.8)) * vec2(1.0, 1.4)) - 0.075) * 0.75); }
        float px = fwidth(d), fora = 1.0 - smoothstep(0.1 - px, 0.1 + px, d); if (fora < 0.01) discard;
        gl_FragColor = vec4(mix(dentro, uBorda, smoothstep(-px, px, d)), fora);
        #include <colorspace_fragment>
      }`,
  });
}
