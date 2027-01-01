import * as THREE from 'three';
import { brilhoEmLote, toon } from '../../core/materials';
import { ARI, RENAN } from '../../characters/cast';
import { PALETTE as P } from '../../palette';
import { retratoDoChaveiro, sombraDoChaveiro } from '../chaveiros';
import { faisca } from '../chaveiros/forja';
import { CHAVEIROS, CHAVE_DO_CHALE, COLECAO, chaveiroPorId } from '../chaveirosData';
import { fundir, juntarCores } from '../fundir';
import { Lote, quina } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { Obra, coracao, lampiao } from './construcao';
import { aguaDeTelhado, pedra, tabua, tora, v3 } from './kit';

/**
 * O MURAL DOS CHAVEIROS, na chegada do condomínio (pedido do Renan, 2026-12-24: "um lugar para vermos qual chaveiros já
 * temos e as silhuetas com ??? dos que ainda não desbloqueamos"): um painel de tábuas entre duas toras, com telhadinho,
 * jardineira e lampião. Cada figura é uma COLUNA, da comum à dourada (a medalhinha da esquerda diz qual é qual), em três
 * faixas (a de baixo é a segunda coleção, a da roda da vovó); o secreto tem um nicho só dele, lá em cima.
 *
 * O que os dois têm fica pendurado no pino, balançando; o que falta é a sombra queimada na madeira, com "???". As figuras
 * são os retratos do estúdio (os mesmos do painel) num ATLAS só: 127 chaveiros são dois desenhos por quadro. A tela é uma
 * para o jogo inteiro, pintada um retrato por vez; quem volta ao condomínio acha tudo pronto.
 *
 * `y = 0` no chão, olhando para `+Z`. A cena chama `mostrar(tem)` e `update(dt, perto)`.
 */
const CEL = 0.256, COLUNAS = 14, FIGURAS = COLECAO.flatMap((b) => b.figuras).filter((f) => f.fichas.length === 3);
const FAIXAS = Math.ceil(FIGURAS.length / COLUNAS), VAO = 0.07;
export const MURAL = { largura: 3.98, pe: 0.62, topo: 0.62 + FAIXAS * 3 * CEL + (FAIXAS - 1) * VAO, meia: 2.3, fundo: 0.3 } as const;
/** a frente das tábuas, onde a sombra é queimada */
const FACE = 0.05, X0 = -MURAL.largura / 2 + 0.31, NICHO = { y: MURAL.topo + 0.27, l: 0.36, a: 0.42 } as const;

interface Vaga { id: string; /** o pino */ x: number; y: number; z: number; tam: number }
const VAGAS: readonly Vaga[] = [
  ...FIGURAS.flatMap((f, i) => f.fichas.map((ficha, r): Vaga => {
    const faixa = Math.floor(i / COLUNAS);
    return { id: ficha.id, x: X0 + CEL * ((i % COLUNAS) + 0.5), y: MURAL.topo - faixa * (3 * CEL + VAO) - r * CEL - 0.022, z: FACE, tam: CEL };
  })),
  { id: CHAVE_DO_CHALE, x: 0, y: NICHO.y + 0.155, z: 0.03, tam: 0.33 },
];

// ================================================================== a tela com os retratos (uma para o jogo inteiro)
const NA_LINHA = 14, LADO = 146, POR_VEZ = 8, ATLAS = { l: 2048, a: 1536 } as const;
interface Tela { c: CanvasRenderingContext2D; textura: THREE.CanvasTexture; /** como cada vaga está pintada: 0 nada, 1 sombra, 2 colorido */ como: Uint8Array; /** o retrato de cada vaga: o colorido e o da sombra (sem halo nem faísca, que sujariam o contorno) */ fotos: Map<string, { foto: HTMLImageElement; caixa: Caixa }> }
export type Caixa = readonly [x: number, y: number, l: number, a: number, pino: number];
let telaDoMural: Tela | null = null;
function tela(): Tela {
  if (telaDoMural) return telaDoMural;
  const canvas = document.createElement('canvas'); canvas.width = ATLAS.l; canvas.height = ATLAS.a;
  const textura = new THREE.CanvasTexture(canvas); textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 8;
  return (telaDoMural = { c: canvas.getContext('2d')!, textura, como: new Uint8Array(VAGAS.length), fotos: new Map() });
}
const css = (cor: number, a = 1): string => { const c = new THREE.Color(cor).getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; };

/** onde está o chaveiro dentro do retrato, sem o mosquetão (o pino do mural entra no elo): a caixa e o `x` do pino */
export function medir(foto: HTMLImageElement): Caixa {
  const n = foto.naturalWidth, m = foto.naturalHeight, t = document.createElement('canvas'); t.width = n; t.height = m;
  const c = t.getContext('2d', { willReadFrequently: true })!; c.drawImage(foto, 0, 0);
  const d = c.getImageData(0, 0, n, m).data; let x0 = n, x1 = 0, y0 = m, y1 = 0;
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  let soma = 0, q = 0; for (let x = x0; x <= x1; x++) if (d[((y0 + 3) * n + x) * 4 + 3] > 40) { soma += x; q++; }
  const pino = q ? soma / q : (x0 + x1) / 2, corte = Math.round((y1 - y0) * 0.17);
  x0 = n; x1 = 0; for (let y = y0 + corte; y <= y1; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  return [x0, y0 + corte, x1 - x0 + 1, y1 - y0 - corte + 1, pino];
}

/** pinta uma vaga: colorida, ou a sombra queimada com as três interrogações */
function pintarVaga(t: Tela, i: number, tem: boolean): void {
  const { foto, caixa: [x, y, l, a, pino] } = t.fotos.get(`${i}|${tem}`)!, { c } = t, X = (i % NA_LINHA) * LADO, Y = Math.floor(i / NA_LINHA) * LADO, folga = 3;
  const lado = Math.max(pino - x, x + l - pino), e = Math.min((LADO - folga * 2) / a, (LADO / 2 - folga) / lado), dx = X + LADO / 2 - (pino - x) * e, dy = Y + folga;
  c.clearRect(X, Y, LADO, LADO);
  c.save(); c.beginPath(); c.rect(X, Y, LADO, LADO); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(foto, x, y, l, a, dx, dy, l * e, a * e);
  if (!tem) {
    c.globalCompositeOperation = 'source-in'; c.fillStyle = css(P.chaleSombraQueimada, 0.8); c.fillRect(X, Y, LADO, LADO); c.globalCompositeOperation = 'source-over';
    // (as interrogações moram no miolo da figura, abaixo dos elos)
    c.font = '800 40px Nunito, "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = css(P.chaleSombraQueimada); c.fillStyle = css(P.florDaMataBranca);
    const my = Y + LADO * 0.64; c.strokeText('???', X + LADO / 2, my); c.fillText('???', X + LADO / 2, my);
  }
  c.restore(); t.como[i] = tem ? 2 : 1;
}

// ================================================================== a placa da conta
/** (ela mora na sombra do beiral: um tico de luz própria, para se ler de longe) */
function aceso(mapa: THREE.Texture): THREE.MeshToonMaterial { const m = toon(0xffffff, { mapa }); m.emissive = new THREE.Color(0xffffff); m.emissiveMap = mapa; m.emissiveIntensity = 0.4; return m; }
function placaDaConta(): { malha: THREE.Mesh; escrever: (n: number | string) => void } {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128; const c = canvas.getContext('2d')!, textura = new THREE.CanvasTexture(canvas); textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 4;
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), aceso(textura)); malha.name = 'conta-do-mural'; let antes: number | string = -1;
  return { malha, escrever: (n) => {
    if (n === antes) return; antes = n;
    c.fillStyle = css(P.chaleTabuaClara); c.fillRect(0, 0, 256, 128); c.strokeStyle = css(P.chaleSombraQueimada, 0.5); c.lineWidth = 6; c.strokeRect(11, 11, 234, 106);
    c.fillStyle = css(P.chaleSombraQueimada); c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = '800 54px Nunito, "Trebuchet MS", sans-serif'; c.fillText(typeof n === 'string' ? n : `${n}/${CHAVEIROS.length}`, 128, 68); textura.needsUpdate = true;
  } };
}

/** a tábua velha com a placa nova: a origem é o meio dos dois ganchos (ela balança dali) */
function plaquinhaDosPrimeiros(): THREE.Group {
  const g = new THREE.Group(), fixo = new THREE.Group(); g.name = 'plaquinha-dos-primeiros'; g.position.set(-1.06, MURAL.topo + 0.49, 0.1); g.rotation.z = 0.025; g.add(fixo);
  for (const s of [-1, 1]) tora(fixo, v3(s * 0.27, -0.1, 0), v3(s * 0.27, 0.03, -0.03), 0.006, P.chaleFerro, { gomos: 4, semPontas: true });
  tabua(fixo, 0.8, 0.44, 0.032, P.chaleMuralClaro, 0, -0.27, 0);
  // a marca da outra: a madeira que não pegou sol, e os dois furinhos um tico mais afastados que os parafusos de agora
  por(fixo, new THREE.PlaneGeometry(0.7, 0.2), toon(P.chaleMarcaVelha, { opacity: 0.5 }), 0, -0.335, 0.0175).userData.semSombra = true;
  for (const s of [-1, 1]) { const f = por(fixo, new THREE.CircleGeometry(0.0105, 10), toon(P.chaleSombraQueimada), s * 0.318, -0.428 + s * 0.006, 0.019); f.userData.semSombra = true; }
  por(fixo, quina(0.66, 0.235, 0.014, 0.006), toon(P.chaleLatao), 0, -0.235, 0.024);
  for (const s of [-1, 1]) por(fixo, new THREE.SphereGeometry(0.0125, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), toon(P.chaveiroOuroClaro), s * 0.298, -0.235, 0.034);
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 176; const c = canvas.getContext('2d')!, textura = new THREE.CanvasTexture(canvas); textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 8;
  c.fillStyle = css(P.chaleLatao); c.fillRect(0, 0, 512, 176); c.strokeStyle = css(P.chaleSombraQueimada, 0.45); c.lineWidth = 4; c.strokeRect(9, 9, 494, 158); c.fillStyle = css(P.chaleSombraQueimada); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 66px Nunito, "Trebuchet MS", sans-serif'; c.fillText(`${ARI.name} e ${RENAN.name}`, 256, 66); c.font = '800 42px Nunito, "Trebuchet MS", sans-serif'; c.fillText(`todos os ${CHAVEIROS.length}`, 256, 126); textura.needsUpdate = true;
  const letra = por(g, new THREE.PlaneGeometry(0.53, 0.182), aceso(textura), 0, -0.235, 0.0355); letra.name = 'letra-da-plaquinha'; letra.userData.semSombra = true;
  fundir(fixo); return g;
}

/** quantas faíscas passeiam pelos dourados que os dois têm */
const FAISCAS = 5;

export class MuralDeChaveiros {
  readonly group = new THREE.Group();
  /** quantos estão pendurados (para a placa e para quem testa) */
  temos = 0;
  private readonly tem = new Uint8Array(VAGAS.length);
  private readonly giro = new Float32Array(VAGAS.length);
  private readonly rapidez = new Float32Array(VAGAS.length);
  private readonly pendurados: THREE.Mesh;
  private readonly sombras: THREE.Mesh;
  private readonly faiscas: THREE.InstancedMesh;
  private readonly conta = placaDaConta();
  private readonly t = tela();
  private fila: number[] = [];
  private esperando = false;
  private sujas = 0;
  private espera = 0;
  private tempo = 0;
  private readonly m = new THREE.Matrix4();
  private readonly cor = new THREE.Color();
  private readonly dourados: number[] = [];

  /** `avesso`: o da Villa Koisa, com os pinos no pé de cada vaga e os chaveiros pendurados para CIMA */
  constructor(private readonly avesso = false) {
    const o = new Obra(), g = o.group, { largura: L, pe, topo, meia: M } = MURAL, rnd = sorteio(790), alto = topo + 0.56;
    // ---------------------------------------------------------------- as duas toras, com as pedras no pé
    for (const s of [-1, 1]) {
      tora(g, v3(s * M, -0.1, -0.02), v3(s * M, alto + 0.16, -0.02), 0.145, P.casacaClara, { r2: 0.125, comCasca: true, gomos: 12 });
      tora(g, v3(s * M, alto - 0.4, -0.02), v3(s * (M - 0.42), alto + 0.05, -0.02), 0.05, P.casacaClara, { comCasca: true, gomos: 7 });
      for (const [dx, dz, r] of [[0.2, 0.16, 0.2], [-0.2, 0.18, 0.17], [0.05, -0.24, 0.2], [-0.27, -0.06, 0.14]] as const) pedra(g, r, dx * 11 + s * 3, s * M + dx, 0, dz, { achata: 0.72, musgo: 0.5 });
      lampiao(g, s * (M - 0.02), alto - 0.02, 0.36, 0.86, 1.0); tora(g, v3(s * M, alto + 0.0, 0.05), v3(s * M, alto + 0.0, 0.4), 0.028, P.casacaClara, { comCasca: true, gomos: 6 });
    }
    // ---------------------------------------------------------------- as tábuas do painel, a moldura e as travessas de trás
    const n = 11, h = (topo - pe + 0.1) / n; for (let i = 0; i < n; i++) tabua(g, L - 0.04 - rnd() * 0.02, h - 0.008, 0.06, i % 3 === 1 ? P.chaleMuralClaro : P.chaleTabuaClara, 0, pe - 0.05 + h * (i + 0.5), FACE - 0.03 - (i % 2) * 0.003);
    for (const [y, a] of [[pe - 0.1, 0.12], [topo + 0.07, 0.1]] as const) tabua(g, L + 0.34, a, 0.13, P.chaleViga, 0, y, 0.035);
    for (const s of [-1, 1]) { tabua(g, 0.11, topo - pe + 0.12, 0.12, P.chaleViga, s * (L / 2 + 0.03), (pe + topo) / 2 - 0.01, 0.034); tabua(g, 0.13, topo - pe + 0.5, 0.05, P.chaleViga, s * 1.1, (pe + topo) / 2 + 0.12, -0.05); }
    // a régua entre as duas faixas, e a medalhinha do metal de cada fila (aço, rosé, ouro)
    for (let f = 1; f < FAIXAS; f++) tabua(g, L - 0.08, 0.034, 0.03, P.chaleTora, 0, topo - f * (3 * CEL + VAO) + VAO / 2, FACE + 0.013);
    const metais = [P.chaveiroAco, P.chaveiroRose, P.chaveiroOuro];
    for (let f = 0; f < FAIXAS; f++) for (let r = 0; r < 3; r++) { const y = topo - f * (3 * CEL + VAO) - (r + 0.5) * CEL; por(g, torneado([[0.0001, 0], [0.058, 0], [0.058, 0.012], [0.046, 0.02], [0.0001, 0.02]].reverse() as Array<[number, number]>, 20).rotateX(Math.PI / 2), metais[r], -L / 2 + 0.17, y, FACE); por(g, coracao(0.026, 0.008), P.chaleSombraQueimada, -L / 2 + 0.17, y + 0.002, FACE + 0.02); }
    // os pinos: um lote de latão
    const pinos = new Lote(new THREE.CylinderGeometry(0.0085, 0.0085, 0.062, 7).rotateX(Math.PI / 2), toon(P.chaleLatao)), cabecas = new Lote(new THREE.SphereGeometry(0.014, 8, 6), toon(P.chaleLatao)), Q = new THREE.Quaternion();
    for (const v of VAGAS) { const y = this.pino(v); pinos.por(null, v3(v.x, y, v.z + 0.03), Q, 1); cabecas.por(null, v3(v.x, y, v.z + 0.062), Q, 1); } pinos.montar(g); cabecas.montar(g);
    // ---------------------------------------------------------------- o alto: a tábua, a grinalda e o nicho do segredo
    tabua(g, L + 0.1, 0.38, 0.05, P.chaleTabuaClara, 0, topo + 0.3, 0.0); const q = o.quadro(0, 0, 0.03, 0);
    for (let i = 0; i < 74; i++) { const x = (rnd() - 0.5) * (L - 0.1); if (Math.abs(x) < 0.34 || (x > 0.62 && x < 1.5)) continue; const y = topo + 0.25 + Math.sin(x * 4.2) * 0.05 + (rnd() - 0.5) * 0.17; o.folha(q, v3(x, y, 0.02 + rnd() * 0.03), new THREE.Euler(0.9 + rnd() * 0.5, 0, rnd() * 6.28), 0.1 + rnd() * 0.05, rnd() < 0.5 ? P.leafMid : P.leafDark); }
    const flores = [P.florDaMataRosa, P.florDaMataBranca, P.florDaMataAmarela, P.florDaMataAzul];
    for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, x = s * (0.42 + rnd() * 1.4); if (x > 0.58 && x < 1.52) continue; o.flor(q, v3(x, topo + 0.26 + Math.sin(x * 4.2) * 0.05 + (rnd() - 0.5) * 0.1, 0.07), new THREE.Euler(1.35, 0, 0), 0.055 + rnd() * 0.02, flores[i % 4]); }
    const { y: ny, l: nl, a: na } = NICHO; por(g, new THREE.PlaneGeometry(nl, na), toon(P.chaleVidroAceso, { glow: 0.55 }), 0, ny, 0.028);
    for (const s of [-1, 1]) tabua(g, 0.06, na + 0.06, 0.15, P.chaleViga, s * (nl / 2 + 0.025), ny, 0.075); tabua(g, nl + 0.16, 0.055, 0.17, P.chaleViga, 0, ny - na / 2 - 0.02, 0.08);
    for (const s of [-1, 1]) tabua(g, 0.33, 0.055, 0.19, P.chaleTelha, s * 0.13, ny + na / 2 + 0.05, 0.09, [0, 0, -s * 0.5]); por(g, coracao(0.036, 0.014), P.chalePortaVermelha, 0, ny + na / 2 + 0.035, 0.182);
    // ---------------------------------------------------------------- o telhadinho, a cumeeira e a jardineira
    const cume = alto + 0.5, cai = v3(0, -0.5, 0.866);
    aguaDeTelhado(g, o.telhas, { alto: v3(-M - 0.36, cume, -0.02), ao: v3(1, 0, 0), comprimento: M * 2 + 0.72, desce: cai, queda: 0.5, cor: P.chaleTelha, semente: 5, fiada: 0.24, largura: 0.25, musgo: 0.45 });
    aguaDeTelhado(g, o.telhas, { alto: v3(M + 0.36, cume, -0.02), ao: v3(-1, 0, 0), comprimento: M * 2 + 0.72, desce: v3(0, -0.5, -0.866), queda: 0.46, cor: P.chaleTelha, semente: 6, fiada: 0.24, largura: 0.25, musgo: 0.5 });
    tora(g, v3(-M - 0.44, cume + 0.03, -0.02), v3(M + 0.44, cume + 0.03, -0.02), 0.065, P.casacaClara, { comCasca: true, gomos: 9 }); tora(g, v3(-M - 0.2, alto + 0.12, -0.02), v3(M + 0.2, alto + 0.12, -0.02), 0.085, P.casacaClara, { comCasca: true, gomos: 9 });
    o.jardineira(o.quadro(0, 0, 0.1, 0), 0, pe - 0.17, L - 0.5, flores, 7);
    // a placa da conta, pendurada na grinalda
    for (const s of [-1, 1]) tora(g, v3(1.06 + s * 0.24, topo + 0.42, 0.055), v3(1.06 + s * 0.24, topo + 0.5, 0.05), 0.006, P.chaleFerro, { gomos: 4, semPontas: true });
    tabua(g, 0.68, 0.36, 0.03, P.chaleViga, 1.06, topo + 0.29, 0.06, [0, 0, -0.03]); this.conta.malha.position.set(1.06, topo + 0.29, 0.079); this.conta.malha.rotation.z = -0.03; g.add(this.conta.malha);

    this.group.add(fundir(juntarCores(o.fechar('mural-de-chaveiros')))); this.group.userData.peca = 'mural-de-chaveiros';
    // ---------------------------------------------------------------- as figuras: duas malhas com o mesmo atlas
    const mat = toon(0xffffff, { mapa: this.t.textura }); mat.transparent = true; mat.alphaTest = 0.12; mat.depthWrite = false;
    this.sombras = new THREE.Mesh(quadros(), mat); this.sombras.name = 'sombras-do-mural'; this.sombras.userData.semSombra = true; this.sombras.renderOrder = 1;
    this.pendurados = new THREE.Mesh(quadros(), mat); this.pendurados.name = 'pendurados-do-mural'; this.pendurados.renderOrder = 2;
    this.faiscas = new THREE.InstancedMesh(faisca(), brilhoEmLote(P.chaveiroOuroClaro, 0.95), FAISCAS); this.faiscas.name = 'faiscas-do-mural'; this.faiscas.userData.semSombra = true; this.faiscas.frustumCulled = false; for (let i = 0; i < FAISCAS; i++) this.faiscas.setColorAt(i, this.cor.setScalar(0));
    this.group.add(this.sombras, this.pendurados, this.faiscas); this.escreverTudo();
  }

  /** o que os dois têm agora; o que mudou é pintado de novo */
  mostrar(quantos: (id: string) => number): void {
    this.temos = 0; let mudou = false; this.dourados.length = 0;
    VAGAS.forEach((v, i) => {
      const tem = quantos(v.id) > 0 ? 1 : 0; this.temos += tem; if (tem && chaveiroPorId(v.id)!.raridade !== 'comum' && chaveiroPorId(v.id)!.raridade !== 'rara') this.dourados.push(i);
      if (tem !== this.tem[i]) { this.tem[i] = tem; mudou = true; }
      if (this.t.como[i] !== tem + 1 && !this.fila.includes(i)) this.fila.push(i);
    });
    this.conta.escrever(this.temos); if (mudou) this.escreverTudo();
  }
  /** já pintou tudo? (o teste espera por isto) */
  get pronto(): boolean { return !this.fila.length && !this.esperando && !this.sujas; }

  update(dt: number, perto: boolean): void {
    this.tempo += dt; if (this.placa && this.balanco > 0) { this.balanco = Math.max(0, this.balanco - dt / 2.4); this.placa.rotation.z = 0.025 + Math.sin(this.balanco * 30) * 0.2 * this.balanco * this.balanco; } if ((this.espera -= dt) <= 0) { this.espera = 0.045; this.revelar(); }
    if (!perto) return;
    const pos = this.pendurados.geometry.attributes.position as THREE.BufferAttribute; let resta = Math.min(dt, 0.1);
    for (; resta > 0; resta -= 1 / 60) { const h = Math.min(resta, 1 / 60); for (let i = 0; i < VAGAS.length; i++) if (this.tem[i]) { this.rapidez[i] += (-46 * this.giro[i] - 1.5 * this.rapidez[i]) * h; this.giro[i] += this.rapidez[i] * h; } }
    for (let i = 0; i < VAGAS.length; i++) if (this.tem[i]) this.escrever(pos, i, this.giro[i] + Math.sin(this.tempo * 1.25 + VAGAS[i].x * 1.9 + VAGAS[i].y * 2.6) * 0.045 + Math.sin(this.tempo * 2.1 + i * 1.7) * 0.012, 0.047);
    pos.needsUpdate = true;
    // as faíscas: cada uma nasce num dourado, brilha e muda de lugar
    for (let f = 0; f < FAISCAS; f++) {
      const u = this.tempo * 0.55 + f / FAISCAS, k = u % 1, qual = this.dourados.length ? this.dourados[(Math.floor(u) * 7 + f * 5) % this.dourados.length] : -1, v = VAGAS[Math.max(0, qual)], a = Math.sin(k * Math.PI);
      this.faiscas.setMatrixAt(f, this.m.makeScale(0.1 * a + 0.001, 0.1 * a + 0.001, 1).setPosition(v.x + ((f * 0.37) % 1 - 0.5) * 0.13, v.y - 0.1 - ((f * 0.61) % 1) * 0.1, v.z + 0.075)); this.faiscas.setColorAt(f, this.cor.setScalar(qual < 0 ? 0 : a));
    }
    this.faiscas.instanceMatrix.needsUpdate = true; this.faiscas.instanceColor!.needsUpdate = true;
  }

  /** um cutucão: o chaveiro da vaga `i` balança forte e os vizinhos um tico; sem `i`, uma lufada passa por todos */
  cutucar(i: number | null = null, forca = 1): void {
    for (let j = 0; j < VAGAS.length; j++) { const d = i === null ? 0.35 + 0.3 * Math.sin(j * 2.3) : Math.max(0, 1 - Math.hypot(VAGAS[j].x - VAGAS[i].x, VAGAS[j].y - VAGAS[i].y) / (CEL * 1.6)); this.rapidez[j] += d * d * 4.2 * forca * (j % 2 ? 1 : -1); }
  }

  /** a ONDA que passa pelo quadro: quem tem o pino entre `x0` e `x1` leva um empurrão para a direita, como uma fila de sinos */
  onda(x0: number, x1: number, forca = 1): void { for (let j = 0; j < VAGAS.length; j++) if (VAGAS[j].x >= x0 && VAGAS[j].x < x1) this.rapidez[j] += 4.6 * forca; }

  private placa: THREE.Group | null = null; private balanco = 0;
  /**
   * A PLAQUINHA DE LATÃO de quem completou, numa tábua velha pendurada na grinalda, do outro lado da conta. Embaixo dela, na
   * madeira, ficam dois furinhos de parafuso mais velhos e a marca clara de uma placa um pouco maior. Ninguém comenta.
   */
  pendurarAPlaquinha(balancando = false): THREE.Group {
    if (!this.placa) this.group.add((this.placa = plaquinhaDosPrimeiros()));
    if (balancando) this.balanco = 1; return this.placa;
  }

  /** a vaga em (x, y) do mural (as medidas dele), ou `null` */
  vagaEm(x: number, y: number): { i: number; nome: string; tem: boolean; onde: THREE.Vector3 } | null {
    const i = VAGAS.findIndex((v) => Math.abs(x - v.x) < v.tam / 2 && y < v.y + 0.03 && y > v.y - v.tam + 0.02); if (i < 0) return null;
    const v = VAGAS[i], tem = this.tem[i] > 0; return { i, nome: tem ? chaveiroPorId(v.id)!.nome : '???', tem, onde: v3(v.x, v.y + 0.03, v.z + 0.06) };
  }

  /** as duas malhas: quem os dois têm está na de cá, quem falta na de lá (o outro lado encolhe a nada) */
  private escreverTudo(): void {
    const cor = this.pendurados.geometry.attributes.position as THREE.BufferAttribute, som = this.sombras.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < VAGAS.length; i++) { this.escrever(cor, i, 0, 0.047, this.tem[i] ? 1 : 0); this.escrever(som, i, 0, 0.006, this.tem[i] ? 0 : 1); }
    cor.needsUpdate = som.needsUpdate = true;
  }
  private escrever(pos: THREE.BufferAttribute, i: number, giro: number, sai: number, e = 1): void {
    if (this.avesso) giro += Math.PI;
    const v = VAGAS[i], Y = this.pino(v), c = Math.cos(giro), s = Math.sin(giro), m = (v.tam / 2) * e, a = v.tam * e;
    for (let k = 0; k < 4; k++) { const x = k % 2 ? m : -m, y = (k < 2 ? 0.012 * e : 0.012 * e - a); pos.setXYZ(i * 4 + k, v.x + x * c - y * s, Y + x * s + y * c, v.z + sai); }
  }

  private pino(v: Vaga): number { return this.avesso ? v.y - v.tam + 0.034 : v.y; }
  /** repinta a madeira, e só ela: o atlas dos retratos e a conta ficam como são */
  repintada(pintar: (raiz: THREE.Object3D) => void): void { const fora = [this.sombras, this.pendurados, this.faiscas, this.conta.malha], pais = fora.map((m) => m.parent!); fora.forEach((m) => m.removeFromParent()); pintar(this.group); fora.forEach((m, i) => pais[i].add(m)); }
  /** escreve outra conta na placa */
  contar(texto: string): void { this.conta.escrever(texto); }

  /** um retrato por vez (tirar a foto custa um quadro), e a textura sobe para a placa de oito em oito */
  private revelar(): void {
    if (this.esperando) return;
    const i = this.fila.shift();
    if (i === undefined) { if (this.sujas) { this.sujas = 0; this.t.textura.needsUpdate = true; } return; }
    const tem = this.tem[i] > 0, chave = `${i}|${tem}`;
    const pinta = (): void => { this.esperando = false; pintarVaga(this.t, i, tem); if (++this.sujas >= POR_VEZ) { this.sujas = 0; this.t.textura.needsUpdate = true; } };
    if (this.t.fotos.has(chave)) { pinta(); return; }
    this.esperando = true; const foto = new Image();
    foto.onload = () => { this.t.fotos.set(chave, { foto, caixa: medir(foto) }); pinta(); }; foto.onerror = () => { this.esperando = false; }; foto.src = tem ? retratoDoChaveiro(VAGAS[i].id) : sombraDoChaveiro(VAGAS[i].id);
  }
}

/** um quadrado por vaga, com o pedaço do atlas dela */
function quadros(): THREE.BufferGeometry {
  const uv: number[] = [], idx: number[] = [], nor: number[] = [], b = 1;
  VAGAS.forEach((_v, i) => {
    const x0 = ((i % NA_LINHA) * LADO + b) / ATLAS.l, x1 = ((i % NA_LINHA) * LADO + LADO - b) / ATLAS.l, y0 = 1 - (Math.floor(i / NA_LINHA) * LADO + b) / ATLAS.a, y1 = 1 - (Math.floor(i / NA_LINHA) * LADO + LADO - b) / ATLAS.a;
    uv.push(x0, y0, x1, y0, x0, y1, x1, y1); const k = i * 4; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); nor.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(VAGAS.length * 12), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(v3(0, 2.0, 0), 3.0); g.boundingBox = new THREE.Box3(v3(-2.1, 0.4, 0), v3(2.1, 3.8, 0.2));
  return g;
}
