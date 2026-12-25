import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { hex, por, texturaDePlaca, torneado, tubo } from '../moveisDaBoutique';
import { extrudar, Lote } from '../lojaDeRoupas';
import { granito, inoxEscovado, tramaDeTecido, veioDeMadeira } from '../texturasDeCasa';
import { sorteio } from '../texturasDeChao';
import { caixa, comTextura, haste, impressa, juntas, pronta, rolo, tela, telaAcesa } from './kit';
import { LUGARES, mapaDoMundo, type Destino } from './mapaDoMundo';
import { couro } from './malas';
import { escrever, letra, pictograma, silhuetaDeAviao } from './texturasDoAeroporto';

/** ============================================ O MOBILIÁRIO DO AEROPORTO: o que se senta, se lê e se descobre */

const tom = (n: number): string => hex(n);

/** o aviãozinho de brinquedo (as asas em X, o bico em `+Z`), do tamanho `t` de ponta a ponta */
export function geoAviaozinho(t: number): { corpo: THREE.BufferGeometry; detalhe: THREE.BufferGeometry } {
  const corpo = [
    new THREE.CapsuleGeometry(0.075, 0.72, 5, 12).rotateX(Math.PI / 2),
    caixa(0.98, 0.022, 0.17, 0.01, 1).translate(0, -0.02, 0.02),
    caixa(0.36, 0.018, 0.1, 0.008, 1).translate(0, 0.03, -0.38),
  ];
  const leme = new THREE.Shape(); leme.moveTo(-0.44, 0.03); leme.lineTo(-0.26, 0.03); leme.lineTo(-0.38, 0.25); leme.lineTo(-0.47, 0.25); leme.closePath();
  const detalhe = [extrudar(leme, 0.02, -0.01).rotateY(-Math.PI / 2),
    ...[-1, 1].map((s) => new THREE.CapsuleGeometry(0.035, 0.09, 4, 10).rotateX(Math.PI / 2).translate(s * 0.24, -0.06, 0.08)),
    ...[-1, 1].map((s) => caixa(0.012, 0.075, 0.05, 0.005, 1).translate(s * 0.49, 0.02, 0.0))];
  // o leme extrudado nasce no plano XY: a rotação o deita no comprimento do avião (o bico em +Z)
  return { corpo: juntas(corpo).scale(t, t, t), detalhe: juntas(detalhe).scale(t, t, t) };
}

/**
 * O GLOBO DOS DESTINOS, a escultura do meio do saguão: o mundo de 1,3 m de raio inclinado
 * no aro de latão, com aviõezinhos voando em volta. `girar()` dá o tranco, e ele para com
 * o lugar sorteado virado para quem girou.
 */
export class GloboDosDestinos {
  readonly group = new THREE.Group();
  static readonly RAIO = 1.15;
  private readonly bola: THREE.Mesh;
  private readonly eixo = new THREE.Group();
  private readonly voo: THREE.InstancedMesh[] = [];
  private t = 0;
  private de = 0; private ate = 0; private k = 1; private dura = 1;
  constructor() {
    const g = this.group, R = GloboDosDestinos.RAIO;
    const pedra = granito();
    const base = comTextura(torneado([[0, 0], [1.02, 0], [1.02, 0.12], [0.96, 0.17], [0.8, 0.19], [0.78, 0.36], [0.7, 0.42], [0, 0.42]], 48), pedra, P.aeroGranitoEscuro);
    g.add(base);
    const friso = por(g, new THREE.TorusGeometry(0.79, 0.022, 8, 60), P.boutiqueOuro, 0, 0.36, 0); friso.rotation.x = Math.PI / 2;
    // a inscrição em volta do pé
    const faixa = texturaDePlaca('aero-inscricao', 2048, 96, (ctx, w, h) => {
      ctx.fillStyle = tom(P.aeroGrafite); ctx.fillRect(0, 0, w, h); ctx.fillStyle = tom(P.boutiqueOuro); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = letra(56, 800); for (let i = 0; i < 2; i++) ctx.fillText('PRA ONDE A GENTE VAI AGORA?   ♥', w * (0.25 + i * 0.5), h / 2 + 3);
    });
    por(g, new THREE.CylinderGeometry(0.795, 0.795, 0.13, 60, 1, true), toon(0xffffff, { mapa: faixa }), 0, 0.27, 0);
    const Y = 0.42 + R + 0.3;
    // o meio aro de latão que segura o eixo, inclinado como a Terra
    this.eixo.name = 'eixo'; this.eixo.position.y = Y; this.eixo.rotation.z = -0.41; g.add(this.eixo);
    const aro = por(this.eixo, new THREE.TorusGeometry(R + 0.13, 0.034, 10, 60, Math.PI), P.boutiqueOuro); aro.rotation.z = Math.PI / 2; aro.rotation.y = 0;
    for (const s of [-1, 1]) { haste(this.eixo, P.boutiqueOuro, 0.03, 0.2, 0, s > 0 ? R - 0.04 : -R - 0.16, 0, 10); por(this.eixo, new THREE.SphereGeometry(0.06, 14, 10), P.boutiqueOuro, 0, s * (R + 0.17), 0); }
    haste(g, P.boutiqueOuro, 0.07, 0.3, -0.42, 0.4, 0, 16, 0.045);
    por(g, tubo([[-0.42, 0.66, 0], [-0.62, 0.78, 0], [-0.74, 0.92, 0]], 0.045, 14, 10), P.boutiqueOuro);
    this.bola = por(this.eixo, new THREE.SphereGeometry(R, 56, 36), toon(0xffffff, { mapa: mapaDoMundo() }));
    this.bola.name = 'mundo';
    pronta(g, 'globo-dos-destinos');
    const { corpo, detalhe } = geoAviaozinho(0.42);
    for (const [geo, cor] of [[corpo, P.aeroAco], [detalhe, P.aeroCoral]] as const) {
      const m = new THREE.InstancedMesh(geo, toon(cor), 3); m.name = 'voo'; m.frustumCulled = false; g.add(m); this.voo.push(m);
    }
    this.apontar(LUGARES[0]);
  }
  /** o giro que deixa a longitude virada para a câmera de sempre (+X/+Z) */
  private giroPara(d: Destino): number { return Math.PI / 4 - (d.lon + 90) * Math.PI / 180; }
  private apontar(d: Destino): void { this.bola.rotation.y = this.giroPara(d); }
  /** gira umas voltas e para no lugar; devolve quantos segundos leva */
  girar(d: Destino): number {
    this.de = this.bola.rotation.y;
    const alvo = this.giroPara(d);
    const volta = Math.PI * 2;
    this.ate = alvo + Math.ceil((this.de - alvo) / volta) * volta + volta * 3;
    this.k = 0; this.dura = 3.6;
    return this.dura;
  }
  get girando(): boolean { return this.k < 1; }
  update(dt: number): void {
    this.t += dt;
    if (this.k < 1) {
      this.k = Math.min(1, this.k + dt / this.dura);
      this.bola.rotation.y = this.de + (this.ate - this.de) * (1 - Math.pow(1 - this.k, 3));
    }
    const m = new THREE.Matrix4(), base = new THREE.Matrix4(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), p = new THREE.Vector3();
    const R = GloboDosDestinos.RAIO + 0.36;
    for (let i = 0; i < 3; i++) {
      const incl = [0.5, -0.7, 1.15][i], fase = [0, 2.1, 4.4][i], a = this.t * [0.5, 0.42, 0.36][i] * (i === 1 ? -1 : 1) + fase;
      const em = (b: number): THREE.Vector3 => new THREE.Vector3(Math.cos(b) * R, Math.sin(b) * Math.sin(incl) * R, Math.sin(b) * Math.cos(incl) * R);
      p.copy(em(a)); z.copy(em(a + (i === 1 ? -0.02 : 0.02))).sub(p).normalize(); y.copy(p).normalize(); x.crossVectors(y, z).normalize(); y.crossVectors(z, x);
      base.makeBasis(x, y, z); m.copy(base).setPosition(p.x, p.y + this.eixo.position.y, p.z);
      for (const v of this.voo) v.setMatrixAt(i, m);
    }
    for (const v of this.voo) v.instanceMatrix.needsUpdate = true;
  }
}

/** O BANCO DE ESPERA: `n` lugares de courino numa viga cromada, com braço entre eles; assento em 0,5 */
export const BANCO_DE_ESPERA = { passo: 0.66, assento: 0.5 } as const;
export function bancoDeEspera(n = 4, cor: number = P.aeroCourino): THREE.Group {
  const g = new THREE.Group();
  const L = n * BANCO_DE_ESPERA.passo;
  const pele = couro(), inox = inoxEscovado();
  for (const s of [-1, 1]) {
    const x = s * (L / 2 - 0.36);
    por(g, tubo([[x, 0.03, 0.32], [x, 0.05, 0.24], [x, 0.2, 0.05], [x, 0.36, -0.02]], 0.028, 14, 8), P.inox);
    por(g, tubo([[x, 0.03, -0.36], [x, 0.05, -0.28], [x, 0.2, -0.1], [x, 0.36, -0.02]], 0.028, 14, 8), P.inox);
    for (const z of [0.33, -0.37]) por(g, new THREE.CylinderGeometry(0.045, 0.05, 0.03, 12), P.aeroPreto, x, 0.015, z);
  }
  const viga = comTextura(caixa(L - 0.1, 0.09, 0.09, 0.02), inox, P.inox); viga.position.set(0, 0.385, -0.02); g.add(viga);
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * BANCO_DE_ESPERA.passo;
    const a = comTextura(caixa(0.58, 0.09, 0.52, 0.04, 3), pele, cor); a.position.set(x, 0.465, 0.03); a.rotation.x = -0.05; g.add(a);
    const e = comTextura(caixa(0.58, 0.5, 0.08, 0.04, 3), pele, cor); e.position.set(x, 0.76, -0.27); e.rotation.x = -0.2; g.add(e);
    for (const y of [0.66, 0.84]) { const c = por(g, new THREE.BoxGeometry(0.5, 0.008, 0.006), P.aeroPreto, x, y, -0.206 - (y - 0.66) * 0.2); c.rotation.x = -0.2; }
    por(g, new THREE.BoxGeometry(0.08, 0.05, 0.3), P.aeroGrafite, x, 0.41, 0);
  }
  for (let i = 0; i <= n; i++) {
    const x = -L / 2 + i * BANCO_DE_ESPERA.passo;
    por(g, tubo([[x, 0.4, -0.2], [x, 0.66, -0.2], [x, 0.7, -0.12], [x, 0.7, 0.2], [x, 0.62, 0.26], [x, 0.42, 0.2]], 0.017, 26, 7), P.inox);
    por(g, caixa(0.055, 0.03, 0.3, 0.014), P.aeroGrafite, x, 0.715, 0.03);
  }
  return pronta(g, 'banco-de-espera');
}

/** O CANTEIRO de granito com o bambuzal (varas com nós e folha em lote) e as folhagens de baixo. `longe` é o de fora do terminal, que ninguém vê de perto: a vara de cinco lados e o seixo de vinte faces */
export function canteiroDeBambu(l: number, p: number, alto = 2.2, semente = 9, longe = false): THREE.Group {
  const g = new THREE.Group();
  const rnd = sorteio(semente);
  const pedra = granito();
  const h = 0.46;
  for (const [w, d, x, z] of [[l, 0.12, 0, p / 2 - 0.06], [l, 0.12, 0, -p / 2 + 0.06], [0.12, p - 0.22, l / 2 - 0.06, 0], [0.12, p - 0.22, -l / 2 + 0.06, 0]] as const) {
    const m = comTextura(caixa(w, h, d, 0.03), pedra, P.aeroGranito); m.position.set(x, h / 2, z); g.add(m);
  }
  por(g, new THREE.BoxGeometry(l - 0.2, 0.04, p - 0.2), P.aeroTerra, 0, h - 0.08, 0);
  por(g, new THREE.BoxGeometry(l + 0.02, 0.03, p + 0.02), P.aeroGrafite, 0, 0.03, 0);
  // seixos brancos na terra
  const seixo = new Lote(new THREE.IcosahedronGeometry(0.05, longe ? 0 : 1), toon(0xffffff));
  const nada = new THREE.Quaternion();
  for (let i = 0; i < Math.round(l * p * 26); i++) seixo.por(null, new THREE.Vector3((rnd() - 0.5) * (l - 0.32), h - 0.05, (rnd() - 0.5) * (p - 0.32)), nada, new THREE.Vector3(0.7 + rnd() * 0.7, 0.45, 0.7 + rnd() * 0.6), [0xf5f2ea, 0xe2ddd2, 0xcfc9bd][i % 3]);
  seixo.montar(g);
  // as varas: gomos com o nó mais grosso
  const perfil: Array<[number, number]> = [];
  for (let i = 0; i < 8; i++) perfil.push([0.86, i / 8 + 0.004], ...(longe ? [] : [[0.8, i / 8 + 0.06]] as Array<[number, number]>), [0.86, i / 8 + 0.115], [1.12, i / 8 + 0.122]);
  const vara = new Lote(torneado(perfil, longe ? 5 : 8), toon(0xffffff));
  const forma = new THREE.Shape(); forma.moveTo(0, 0); forma.quadraticCurveTo(0.09, 0.3, 0, 1); forma.quadraticCurveTo(-0.09, 0.3, 0, 0);
  const geoFolha = new THREE.ShapeGeometry(forma, 5);
  const fp = geoFolha.attributes.position;
  for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.abs(fp.getX(i)) * 0.7 + fp.getY(i) * fp.getY(i) * 0.22);
  geoFolha.computeVertexNormals();
  const folha = new Lote(geoFolha, toon(0xffffff, { doubleSide: true }));
  const n = Math.max(4, Math.round(l * p * 5));
  const verdes = [P.leafLight, P.leafMid, P.leafDark, 0x8cc95f];
  for (let i = 0; i < n; i++) {
    const x = (rnd() - 0.5) * (l - 0.5), z = (rnd() - 0.5) * (p - 0.44), a = alto * (0.72 + rnd() * 0.4);
    const incl = new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.12, rnd() * 6, (rnd() - 0.5) * 0.12));
    vara.por(null, new THREE.Vector3(x, h - 0.08, z), incl, new THREE.Vector3(0.024, a, 0.024), i % 3 ? 0xa9c667 : 0x86ad52);
    for (let k = 0; k < 15; k++) {
      const y = a * (0.42 + 0.58 * k / 15), giro = rnd() * 6.28;
      const ponto = new THREE.Vector3(0, y, 0).applyQuaternion(incl).add(new THREE.Vector3(x, h - 0.08, z));
      folha.por(null, ponto, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.0 + rnd() * 0.9, giro, 0, 'YXZ')), 0.26 + rnd() * 0.2, verdes[Math.floor(rnd() * 4)]);
    }
  }
  // as folhagens rasteiras na beirada
  for (let i = 0; i < Math.round((l + p) * 5); i++) {
    const cx = (rnd() - 0.5) * (l - 0.4), cz = (rnd() < 0.5 ? -1 : 1) * (p / 2 - 0.22);
    for (let k = 0; k < 6; k++) folha.por(null, new THREE.Vector3(cx, h - 0.06, cz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45 + rnd() * 0.7, k * 1.05 + rnd(), 0, 'YXZ')), 0.24 + rnd() * 0.12, verdes[(k + i) % 4]);
  }
  vara.montar(g); folha.montar(g);
  return pronta(g, 'canteiro-de-bambu');
}

// ---------------------------------------------------------------- o painel de palhetas

export interface VooNoPainel { hora: string; cidade: string; voo: string; portao: string; estado: string }
export const VOOS: readonly VooNoPainel[] = [
  { hora: '10:05', cidade: 'CARACAS', voo: 'BA 0512', portao: '07', estado: 'EMBARQUE' }, { hora: '10:20', cidade: 'SALVADOR', voo: 'BA 1303', portao: '03', estado: 'NO HORARIO' },
  { hora: '10:45', cidade: 'PARIS', voo: 'BA 0714', portao: '11', estado: 'NO HORARIO' }, { hora: '11:10', cidade: 'BARILOCHE', voo: 'BA 2205', portao: '05', estado: 'NO HORARIO' },
  { hora: '11:30', cidade: 'TOQUIO', voo: 'BA 0081', portao: '12', estado: 'CONFIRMADO' }, { hora: '11:55', cidade: 'CARTAGENA', voo: 'BA 0930', portao: '08', estado: 'NO HORARIO' },
  { hora: '12:12', cidade: 'AINDA NAO SEI', voo: 'A+R 1212', portao: '♥', estado: 'JUNTINHOS' },
];
const LINHA = 34;
const COLUNAS = { hora: 0, cidade: 6, voo: 20, portao: 29, estado: 32 } as const;
const LARGO = 42;
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789: +';

/**
 * O PAINEL DE PALHETAS: o quadro antigo que faz "tac-tac-tac". Cada letra é uma palheta
 * pintada (com o risco da dobradiça no meio) num canvas só; quando muda, as letras passam
 * por outras até chegar na certa, uma coluna depois da outra.
 */
export class PainelDePalhetas {
  readonly group = new THREE.Group();
  static readonly LARGURA = 7.4;
  static readonly ALTURA = 3.1;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly tex: THREE.CanvasTexture;
  private atual: string[] = [];
  private alvo: string[] = [];
  private espera: number[] = [];
  private relogio = 0;
  /** chamado a cada leva de palhetas que bate (a cena liga o "tac") */
  aoBater: (() => void) | null = null;
  private readonly voos: readonly VooNoPainel[];
  /** `destino`: o nome que os dois já sabem, no lugar do "ainda não sei" da última linha (até 14 letras, sem acento) */
  constructor(destino?: string) {
    this.voos = destino ? VOOS.map((v, i) => (i === VOOS.length - 1 ? { ...v, cidade: destino } : v)) : VOOS;
    const g = this.group, L = PainelDePalhetas.LARGURA, A = PainelDePalhetas.ALTURA;
    const canvas = document.createElement('canvas'); canvas.width = LARGO * 24 + 32; canvas.height = 102 + (VOOS.length) * (LINHA + 8) + 22;
    this.ctx = canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    por(g, caixa(L + 0.3, A + 0.3, 0.26, 0.06, 3), P.aeroGrafite, 0, 0, 0.13);
    por(g, caixa(L + 0.12, A + 0.12, 0.04, 0.03, 2), P.aeroPreto, 0, 0, 0.255);
    const m = por(g, new THREE.PlaneGeometry(L, A), telaAcesa(this.tex), 0, 0, 0.279); m.name = 'palhetas'; m.userData.semSombra = true;
    for (const s of [-1, 1]) for (const k of [-1, 1]) por(g, new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12).rotateX(Math.PI / 2), P.aeroAluminio, s * (L / 2 + 0.105), k * (A / 2 + 0.105), 0.265);
    pronta(g, 'painel-de-palhetas');
    this.mostrar(this.voos, true);
  }
  private linhas(voos: readonly VooNoPainel[]): string[] {
    return voos.map((v) => {
      const c = Array.from({ length: LARGO }, () => ' ');
      for (const k of Object.keys(COLUNAS) as Array<keyof typeof COLUNAS>) [...v[k]].forEach((x, i) => { c[COLUNAS[k] + i] = x; });
      return c.join('');
    });
  }
  mostrar(voos: readonly VooNoPainel[], deUmaVez = false): void {
    this.alvo = this.linhas(voos).join('').split('');
    if (deUmaVez || !this.atual.length) this.atual = [...this.alvo];
    this.espera = this.alvo.map((_, i) => 3 + (i % LARGO) * 0.35 + Math.floor(i / LARGO) * 2.2);
    if (deUmaVez) this.pintar();
  }
  /** embaralha tudo e volta às linhas certas (é o que a dupla faz quando olha o painel) */
  bater(): void { this.atual = this.atual.map((c) => (c === ' ' ? c : LETRAS[Math.floor(Math.random() * LETRAS.length)])); this.mostrar(this.recado ? this.comVoce(this.recado) : this.voos); }
  /** o RECADO do orelhão: todo destino na mesma hora, no mesmo portão, "COM VOCE" (`null` devolve as partidas) */
  dizer(data: string | null): void { this.recado = data; this.bater(); }
  /** nenhuma palheta batendo */
  get parado(): boolean { return this.atual.every((c, i) => c === this.alvo[i]); }
  private recado: string | null = null;
  private comVoce(d: string): VooNoPainel[] { return this.voos.map((v) => ({ ...v, hora: `${d.slice(0, 2)}:${d.slice(2)}`, voo: `A+R ${d}`, portao: '♥', estado: 'COM VOCE' })); }
  update(dt: number): void {
    if (this.atual.every((c, i) => c === this.alvo[i])) return;
    this.relogio += dt;
    if (this.relogio < 0.075) return;
    this.relogio = 0;
    let bateu = false;
    this.atual = this.atual.map((c, i) => {
      if (c === this.alvo[i]) return c;
      bateu = true;
      this.espera[i] -= 1;
      return this.espera[i] <= 0 ? this.alvo[i] : LETRAS[Math.floor(Math.random() * LETRAS.length)];
    });
    this.pintar();
    if (bateu) this.aoBater?.();
  }
  private pintar(): void {
    const c = this.ctx; if (!c) return;
    const { width: w, height: h } = c.canvas;
    c.fillStyle = tom(P.aeroPreto); c.fillRect(0, 0, w, h);
    c.fillStyle = tom(P.aeroPlaca); c.fillRect(0, 0, w, 54);
    pictograma(c, 'decolagem', 16, 5, 44, tom(P.aeroPlacaTinta), tom(P.aeroPlaca));
    c.fillStyle = tom(P.aeroPlacaTinta); c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = letra(36, 900); c.fillText('Partidas', 74, 29);
    c.font = letra(22, 700); c.fillText('Departures', 238, 32);
    c.fillStyle = '#9fb0bd'; c.font = letra(20, 700);
    for (const [k, t] of [['hora', 'HORA'], ['cidade', 'DESTINO'], ['voo', 'VOO'], ['portao', 'PORTÃO'], ['estado', 'SITUAÇÃO']] as const) c.fillText(t, 16 + COLUNAS[k] * 24 - (k === 'portao' ? 14 : 0), 76);
    c.textAlign = 'center';
    c.font = '700 27px "Courier New", ui-monospace, monospace';
    const linhas = VOOS.length;
    for (let l = 0; l < linhas; l++) for (let i = 0; i < LARGO; i++) {
      const ch = this.atual[l * LARGO + i] ?? ' ';
      const separador = i === 5 || i === 19 || i === 28 || i === 31;
      if (separador) continue;
      const x = 16 + i * 24, y = 96 + l * (LINHA + 8);
      c.fillStyle = '#2b323a'; c.beginPath(); c.roundRect(x + 1, y, 22, LINHA, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x + 1, y, 22, LINHA / 2);
      if (ch !== ' ') {
        c.fillStyle = l === linhas - 1 || (this.recado && i >= COLUNAS.portao) ? '#ff9db4' : i >= COLUNAS.estado ? (this.alvo[l * LARGO + COLUNAS.estado] === 'E' ? '#8ef0a8' : '#ffe08a') : '#fbf6e6';
        c.fillText(ch, x + 12, y + LINHA / 2 + 2);
      }
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(x + 1, y + LINHA / 2 - 1, 22, 2);
    }
    this.tex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- as descobertas

/** O ORELHÃO: o ovo de fibra laranja que todo mundo do Brasil conhece, com o telefone de ficha dentro */
export function orelhao(): THREE.Group {
  const g = new THREE.Group();
  haste(g, P.aeroGrafite, 0.24, 0.04, 0, 0, -0.3, 20); haste(g, P.aeroAluminio, 0.055, 2.0, 0, 0.04, -0.3, 14);
  // o ovo: uma esfera com o polo virado para a boca e cortada antes dele (a beira sai lisa), depois esticada
  const eixo = new THREE.Vector3(0, -0.5, 0.86).normalize(), corte = 1.24;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eixo);
  const casca = (r: number, avesso: boolean): THREE.BufferGeometry => {
    const s = new THREE.SphereGeometry(r, 48, 26, 0, Math.PI * 2, corte, Math.PI - corte);
    if (avesso) {
      const idx = s.index, n = s.attributes.normal;
      if (idx) for (let i = 0; i < idx.count; i += 3) { const b = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, b); }
      for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    }
    return s.applyQuaternion(q).scale(0.82, 1.05, 0.86);
  };
  por(g, casca(0.62, false), P.aeroCoral, 0, 1.72, 0.06);
  por(g, casca(0.6, true), 0xffc9a8, 0, 1.72, 0.06);
  // a beira grossa da boca, no corte da casca
  const beira = new THREE.TorusGeometry(0.61 * Math.sin(corte), 0.026, 10, 60).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), eixo));
  beira.translate(eixo.x * 0.61 * Math.cos(corte), eixo.y * 0.61 * Math.cos(corte), eixo.z * 0.61 * Math.cos(corte)).scale(0.82, 1.05, 0.86);
  por(g, beira, 0xff9a80, 0, 1.72, 0.06);
  // o aparelho (com nome: ele TREME no gancho quando toca, em volta do meio dele)
  const ap = new THREE.Group(); ap.name = 'aparelho'; ap.position.set(0, 1.5, -0.24); const no = new THREE.Group(); no.position.set(0, -1.5, 0.24); ap.add(no); g.add(ap);
  por(no, caixa(0.3, 0.42, 0.14, 0.03, 2), P.aeroMarca, 0, 1.52, -0.24);
  por(no, caixa(0.24, 0.09, 0.02, 0.01, 1), P.aeroTela, 0.0, 1.66, -0.165);
  for (let i = 0; i < 12; i++) por(no, caixa(0.036, 0.028, 0.02, 0.008, 1), P.aeroTaxi, -0.01 + (i % 3) * 0.047, 1.57 - Math.floor(i / 3) * 0.037, -0.165);
  por(no, new THREE.BoxGeometry(0.05, 0.006, 0.02), P.aeroPreto, 0.09, 1.36, -0.165);
  por(no, tubo([[-0.12, 1.64, -0.12], [-0.115, 1.55, -0.085], [-0.12, 1.42, -0.12]], 0.022, 12, 8), P.aeroPreto);
  for (const y of [1.65, 1.41]) por(no, new THREE.CylinderGeometry(0.036, 0.032, 0.035, 12).rotateX(Math.PI / 2), P.aeroPreto, -0.12, y, -0.135);
  por(no, tubo([[-0.12, 1.38, -0.13], [-0.14, 1.2, -0.06], [-0.05, 1.12, -0.05], [0.04, 1.22, -0.12], [0.03, 1.32, -0.18]], 0.009, 26, 6), P.aeroAluminio);
  // os risquinhos de telefone tocando, em volta da casca (a cena acende)
  const riscos = new THREE.Group(); riscos.name = 'risquinhos'; riscos.position.set(0, 1.76, 0.2); riscos.visible = false; g.add(riscos);
  for (const s of [-1, 1]) for (const [a, l] of [[0.62, 0.15], [0.95, 0.2], [1.28, 0.15]] as const) {
    const r = por(riscos, new THREE.CapsuleGeometry(0.02, l, 4, 8), P.aeroTaxi, Math.sin(a) * s * 0.74, Math.cos(a) * 0.88, 0); r.rotation.z = -a * s; r.userData.semSombra = true;
  }
  return pronta(g, 'orelhao');
}

/** A CABINE DE FOTOS: a caixa coral com a cortina de tecido, o banquinho e as tirinhas de amostra */
export const CABINE = { largura: 2.0, fundura: 1.15, alto: 2.2 } as const;
export function cabineDeFotos(amostra: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const { largura: L, fundura: F, alto: A } = CABINE;
  const pano = tramaDeTecido();
  por(g, caixa(L, 0.12, F, 0.03), P.aeroGrafite, 0, 0.06, 0);
  por(g, caixa(L, 0.36, F, 0.06, 3), P.aeroCoral, 0, A - 0.12, 0);
  por(g, caixa(0.86, A - 0.36, F, 0.05, 3), P.aeroCoral, -L / 2 + 0.43, A / 2 - 0.02, 0);
  por(g, caixa(0.1, A - 0.36, F, 0.03, 2), P.aeroCoral, L / 2 - 0.05, A / 2 - 0.02, 0);
  por(g, new THREE.BoxGeometry(L - 0.92, A - 0.4, 0.05), P.aeroSeda, 0.38, A / 2 - 0.04, -F / 2 + 0.06);
  // o letreiro aceso em cima
  por(g, caixa(1.5, 0.34, 0.12, 0.05, 2), P.aeroPreto, 0, A + 0.2, F / 2 - 0.16);
  tela(g, texturaDePlaca('aero-letreiro-foto', 640, 140, (ctx, w, h) => {
    ctx.fillStyle = tom(P.aeroSeda); ctx.fillRect(0, 0, w, h); pictograma(ctx, 'foto', 24, 18, 104, tom(P.aeroCoral), tom(P.aeroSeda));
    ctx.fillStyle = tom(P.aeroCoral); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; escrever(ctx, 'FOTO NA HORA', 148, h / 2 + 4, 68, w - 240, 900); pictograma(ctx, 'coracao', w - 90, 36, 68, tom(P.aeroCoral), tom(P.aeroSeda));
  }), 1.4, 0.27, 0, A + 0.2, F / 2 - 0.098);
  // as lâmpadas em volta da boca
  const lampada: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) lampada.push(new THREE.SphereGeometry(0.028, 8, 6).translate(L / 2 - 0.05, 0.4 + i * 0.2, F / 2 + 0.01), new THREE.SphereGeometry(0.028, 8, 6).translate(-L / 2 + 0.79, 0.4 + i * 0.2, F / 2 + 0.01));
  por(g, juntas(lampada), toon(0xfff0c4, { glow: 0.9 }));
  // a cortina: pregas de verdade, até o joelho
  const larg = 0.98, seg = 60, cort = new THREE.PlaneGeometry(larg, 1.28, seg, 1), pc = cort.attributes.position;
  for (let i = 0; i < pc.count; i++) pc.setZ(i, Math.sin((pc.getX(i) / larg + 0.5) * Math.PI * 2 * 9) * 0.032 * (pc.getY(i) > 0 ? 0.75 : 1.2));
  cort.computeVertexNormals();
  const uv = cort.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i) * 1.28);
  const c = por(g, cort, toon(P.aeroMarca, { mapa: pano, doubleSide: true }), 0.37, 1.23, F / 2 - 0.09); c.name = 'cortina';
  rolo(g, P.inox, 0.016, 1.06, 'x', 0.37, 1.89, F / 2 - 0.09, 8);
  haste(g, P.aeroGrafite, 0.03, 0.42, 0.37, 0.12, -0.06, 8); haste(g, P.aeroMarca, 0.2, 0.07, 0.37, 0.52, -0.06, 20);
  // o painel da esquerda: as amostras, a fenda do dinheiro e a saída da tirinha
  por(g, caixa(0.66, 1.22, 0.03, 0.02, 2), P.aeroSeda, -L / 2 + 0.41, 1.28, F / 2 + 0.005);
  impressa(g, amostra, 0.58, 1.12, -L / 2 + 0.41, 1.29, F / 2 + 0.024);
  por(g, caixa(0.3, 0.2, 0.05, 0.02), P.aeroGrafite, -L / 2 + 0.41, 0.5, F / 2 + 0.01);
  por(g, new THREE.BoxGeometry(0.12, 0.14, 0.02), P.aeroPreto, -L / 2 + 0.41, 0.5, F / 2 + 0.032);
  return pronta(g, 'cabine-de-fotos');
}

/** as tirinhas de amostra da cabine: a dupla em quatro caretas, na pintura */
export function amostraDaCabine(ari: { pele: string; cabelo: string }, renan: { pele: string; cabelo: string }): THREE.CanvasTexture {
  return texturaDePlaca('aero-amostra-foto', 512, 1000, (ctx, w, h) => {
    ctx.fillStyle = tom(P.aeroSeda); ctx.fillRect(0, 0, w, h);
    const rosto = (x: number, y: number, r: number, q: { pele: string; cabelo: string }, cachos: boolean, cara: number): void => {
      ctx.fillStyle = q.cabelo;
      if (cachos) for (let i = 0; i < 13; i++) { const a = Math.PI * (0.86 + i / 12 * 1.28); ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 0.98, r * 0.42, 0, 7); ctx.fill(); }
      else for (let i = 0; i < 9; i++) { const a = Math.PI * (1.04 + i / 8 * 0.92); ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, r * 0.34, 0, 7); ctx.fill(); }
      ctx.fillStyle = q.pele; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = q.cabelo; ctx.beginPath(); ctx.ellipse(x, y - r * 0.82, r * 0.8, r * 0.34, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,110,130,0.5)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * r * 0.58, y + r * 0.3, r * 0.17, r * 0.1, 0, 0, 7); ctx.fill(); }
      ctx.strokeStyle = ctx.fillStyle = '#33241f'; ctx.lineWidth = r * 0.08; ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        if (cara === 1 && s === 1) { ctx.beginPath(); ctx.moveTo(x + s * r * 0.24, y); ctx.lineTo(x + s * r * 0.48, y); ctx.stroke(); } else if (cara === 3) { ctx.beginPath(); ctx.arc(x + s * r * 0.36, y + r * 0.04, r * 0.13, 3.4, 6.1); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(x + s * r * 0.36, y, r * 0.09, r * 0.13, 0, 0, 7); ctx.fill(); }
      }
      ctx.beginPath();
      if (cara === 2) { ctx.arc(x, y + r * 0.42, r * 0.13, 0, 7); ctx.stroke(); } else { ctx.arc(x, y + r * 0.28, r * 0.24, 0.2, Math.PI - 0.2); ctx.stroke(); }
      if (cara === 1) { ctx.fillStyle = '#ff7d92'; ctx.beginPath(); ctx.ellipse(x + r * 0.04, y + r * 0.56, r * 0.12, r * 0.16, 0, 0, 7); ctx.fill(); }
    };
    for (let t = 0; t < 2; t++) {
      ctx.save(); ctx.translate(w * (0.27 + t * 0.46), h * 0.5); ctx.rotate(t ? 0.045 : -0.035);
      ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ctx.fillRect(-104, -452, 208, 904); ctx.shadowColor = 'transparent';
      for (let i = 0; i < 4; i++) {
        const y = -440 + i * 216;
        ctx.save(); ctx.beginPath(); ctx.rect(-92, y, 184, 202); ctx.clip();
        ctx.fillStyle = [tom(P.aeroMarcaClara), '#ffd98a', '#ffb3c4', '#b9e2c0'][(i + t) % 4]; ctx.fillRect(-92, y, 184, 202);
        const perto = (i + t) % 4 === 3 ? 8 : 0;
        rosto(-41 + perto, y + 108, 41, ari, true, (i + t) % 4); rosto(41 - perto, y + 100, 41, renan, false, (i + t + 1) % 4);
        ctx.fillStyle = '#ff8fb1'; ctx.beginPath(); ctx.roundRect(-92, y + 160, 100, 60, 26); ctx.fill(); ctx.fillStyle = '#3f8f6f'; ctx.beginPath(); ctx.roundRect(-6, y + 152, 104, 70, 26); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  });
}

/** OS RELÓGIOS DO MUNDO: quatro mostradores na parede, cada um com a hora do lugar (`acertar` a cada minuto) */
export class RelogiosDoMundo {
  readonly group = new THREE.Group();
  private readonly ponteiros: Array<{ h: THREE.Object3D; m: THREE.Object3D; fuso: number }> = [];
  private t = 99;
  constructor(cidades: ReadonlyArray<readonly [string, number]> = [['São Paulo', -3], ['Caracas', -4], ['Paris', 1], ['Tóquio', 9]]) {
    const g = this.group;
    const L = cidades.length * 0.92 + 0.2;
    const fundo = comTextura(caixa(L, 1.2, 0.06, 0.03), veioDeMadeira(), P.aeroRipadoEscuro); fundo.position.z = 0.03; g.add(fundo);
    const face = texturaDePlaca('aero-mostrador', 256, 256, (ctx, w) => {
      const c = w / 2; ctx.fillStyle = '#fdfbf5'; ctx.beginPath(); ctx.arc(c, c, c, 0, 7); ctx.fill(); ctx.fillStyle = tom(P.aeroPreto);
      for (let i = 0; i < 60; i++) { ctx.save(); ctx.translate(c, c); ctx.rotate(i * Math.PI / 30); ctx.fillRect(i % 5 ? -1.5 : -4, -c + 10, i % 5 ? 3 : 8, i % 5 ? 9 : 22); ctx.restore(); }
    });
    cidades.forEach(([nome, fuso], i) => {
      const x = -L / 2 + 0.56 + i * 0.92;
      por(g, new THREE.CylinderGeometry(0.37, 0.37, 0.09, 36).rotateX(Math.PI / 2), P.aeroAluminio, x, 0.13, 0.08);
      por(g, new THREE.CircleGeometry(0.33, 36), toon(0xffffff, { mapa: face }), x, 0.13, 0.128);
      impressa(g, texturaDePlaca(`aero-cidade:${nome}`, 320, 72, (ctx, w, h) => { ctx.fillStyle = tom(P.aeroGrafite); ctx.fillRect(0, 0, w, h); ctx.fillStyle = tom(P.aeroPlaca); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; escrever(ctx, nome, w / 2, h / 2 + 2, 46, w - 24, 800); }), 0.76, 0.17, x, -0.42, 0.064);
      const novo = (l: number, w: number, z: number, cor: number, nomeDoPonteiro: string): THREE.Object3D => { const o = new THREE.Group(); o.name = nomeDoPonteiro; o.position.set(x, 0.13, z); por(o, caixa(w, l, 0.012, 0.004, 1), cor, 0, l / 2 - 0.03, 0); g.add(o); return o; };
      this.ponteiros.push({ h: novo(0.2, 0.034, 0.142, P.aeroPreto, 'ponteiro-da-hora'), m: novo(0.29, 0.022, 0.156, P.aeroCoral, 'ponteiro-do-minuto'), fuso });
      por(g, new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12).rotateX(Math.PI / 2), P.aeroCoral, x, 0.13, 0.16);
    });
    pronta(g, 'relogios-do-mundo');
    this.update(99);
  }
  update(dt: number): void {
    this.t += dt; if (this.t < 5) return; this.t = 0;
    const agora = new Date(), min = agora.getUTCMinutes();
    for (const p of this.ponteiros) { const h = (agora.getUTCHours() + p.fuso + 24) % 12 + min / 60; p.h.rotation.z = -h * Math.PI / 6; p.m.rotation.z = -min * Math.PI / 30; }
  }
}

/** a hora de um lugar, escrita ("14h05") */
export function horaEm(fuso: number): string {
  const d = new Date(); return `${String((d.getUTCHours() + fuso + 24) % 24).padStart(2, '0')}h${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

/** O BEBEDOURO de inox com duas cubas (a alta e a baixa); a água é o grupo `agua`, que a cena mostra */
export function bebedouro(): THREE.Group {
  const g = new THREE.Group();
  const inox = inoxEscovado();
  const m = (geo: THREE.BufferGeometry, x: number, y: number, z: number): void => { const k = comTextura(geo, inox, P.inox); k.position.set(x, y, z); g.add(k); };
  for (const [x, y] of [[-0.32, 0.92], [0.32, 0.7]] as const) {
    m(caixa(0.6, 0.34, 0.5, 0.05, 3), x, y - 0.17, 0.03); m(caixa(0.4, y - 0.3, 0.3, 0.03), x, (y - 0.3) / 2, -0.02);
    const cuba = por(g, new THREE.SphereGeometry(0.2, 22, 8, 0, 7, Math.PI / 2, Math.PI / 2), toon(P.inoxEscuro, { doubleSide: true }), x, y + 0.006, 0.06); cuba.scale.y = 0.35;
    const beira = por(g, new THREE.TorusGeometry(0.2, 0.012, 8, 30), P.aeroAluminio, x, y + 0.006, 0.06); beira.rotation.x = Math.PI / 2;
    por(g, tubo([[x + 0.12, y, -0.1], [x + 0.12, y + 0.09, -0.1], [x + 0.09, y + 0.12, -0.06], [x + 0.06, y + 0.11, -0.03]], 0.014, 14, 8), P.aeroAluminio);
    por(g, caixa(0.13, 0.05, 0.02, 0.01, 1), P.aeroMarcaClara, x, y - 0.06, 0.288);
  }
  m(caixa(1.3, 0.7, 0.06, 0.03), 0, 1.1, -0.22);
  tela(g, texturaDePlaca('aero-bebedouro', 256, 100, (ctx, w, h) => { ctx.fillStyle = tom(P.aeroMarca); ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = letra(46, 900); ctx.fillText('água fresquinha', w / 2, h / 2 + 3, w - 20); }), 0.7, 0.2, 0, 1.3, -0.187);
  pronta(g, 'bebedouro');
  const agua = new THREE.Group(); agua.name = 'agua'; agua.visible = false;
  por(agua, tubo([[-0.26, 1.03, 0.03], [-0.3, 1.12, 0.06], [-0.36, 1.1, 0.09], [-0.4, 0.94, 0.11]], 0.012, 18, 7), toon(0x9fdcf2, { opacity: 0.8 }));
  g.add(agua);
  return g;
}

/** AS LIXEIRAS de reciclar: três bocas, três cores, num móvel só */
export function lixeirasDeReciclar(): THREE.Group {
  const g = new THREE.Group();
  const cores = [[P.aeroMarca, 'PAPEL'], [0xd94f45, 'PLÁSTICO'], [0x5aa852, 'O RESTO']] as const;
  por(g, caixa(1.5, 0.08, 0.5, 0.02), P.aeroGrafite, 0, 0.04, 0);
  cores.forEach(([c, t], i) => {
    const x = -0.49 + i * 0.49;
    por(g, caixa(0.47, 0.86, 0.48, 0.05, 3), P.aeroAco, x, 0.5, 0); por(g, caixa(0.475, 0.2, 0.485, 0.05, 3), c, x, 0.92, 0);
    const b = por(g, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 22), P.aeroPreto, x, 1.022, 0.02); b.scale.z = 0.8;
    impressa(g, texturaDePlaca(`aero-lixo:${t}`, 192, 64, (ctx, w, h) => { ctx.fillStyle = tom(c); ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; escrever(ctx, t, w / 2, h / 2 + 2, 40, w - 14, 900); }), 0.36, 0.12, x, 0.62, 0.244);
  });
  return pronta(g, 'lixeiras-de-reciclar');
}

/** O CAIXA ELETRÔNICO de câmbio: as notas de um lugar e de outro, a tela com a cotação */
export function caixaDeCambio(): THREE.Group {
  const g = new THREE.Group();
  por(g, caixa(1.0, 1.9, 0.66, 0.06, 3), P.aeroMarca, 0, 0.95, 0); por(g, caixa(0.84, 0.9, 0.04, 0.03, 2), P.aeroAco, 0, 1.12, 0.32);
  const c = new THREE.Group(); c.position.set(0, 1.32, 0.35); c.rotation.x = -0.16; g.add(c);
  por(c, caixa(0.68, 0.44, 0.04, 0.02), P.aeroPreto, 0, 0, 0);
  tela(c, texturaDePlaca('aero-cambio', 512, 320, (ctx, w, h) => {
    ctx.fillStyle = tom(P.aeroTela); ctx.fillRect(0, 0, w, h); ctx.fillStyle = tom(P.aeroPlaca); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = letra(38, 900); ctx.fillText('CÂMBIO', 24, 40);
    pictograma(ctx, 'dinheiro', w - 96, 6, 72, tom(P.aeroPlaca), tom(P.aeroTela));
    [['1 beijo', '2 beijos'], ['1 abraço', '1 cafuné'], ['1 arepa', '3 pães de queijo'], ['1 saudade', 'sem cotação']].forEach(([a, b], i) => {
      const y = 98 + i * 56; ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(18, y - 23, w - 36, 48, 10); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = letra(29, 800); ctx.fillText(a, 34, y + 2); ctx.textAlign = 'right'; ctx.fillStyle = tom(P.aeroTelaClara); escrever(ctx, b, w - 34, y + 2, 29, 236, 800); ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98a'; ctx.fillText('=', w * 0.44, y + 2);
    });
  }), 0.62, 0.39, 0, 0, 0.022);
  por(g, caixa(0.4, 0.05, 0.17, 0.02), P.aeroGrafite, 0.12, 0.98, 0.38); for (let i = 0; i < 9; i++) por(g, caixa(0.034, 0.012, 0.03, 0.005, 1), P.aeroAluminio, 0.06 + (i % 3) * 0.046, 1.01, 0.35 + Math.floor(i / 3) * 0.038);
  por(g, new THREE.BoxGeometry(0.34, 0.03, 0.04), P.aeroPreto, 0, 0.82, 0.335); por(g, new THREE.BoxGeometry(0.3, 0.006, 0.12), 0x9ed3a0, 0.0, 0.822, 0.38); por(g, new THREE.BoxGeometry(0.3, 0.006, 0.12), 0xe9c987, 0.02, 0.83, 0.37);
  por(g, caixa(1.06, 0.3, 0.7, 0.05, 3), P.aeroPlaca, 0, 2.0, 0);
  tela(g, texturaDePlaca('aero-cambio-topo', 384, 96, (ctx, w, h) => { ctx.fillStyle = tom(P.aeroPlaca); ctx.fillRect(0, 0, w, h); ctx.fillStyle = tom(P.aeroPlacaTinta); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; escrever(ctx, 'Câmbio · Exchange', w / 2, h / 2 + 3, 44, w - 20, 900); }), 0.9, 0.22, 0, 2.0, 0.353);
  return pronta(g, 'caixa-de-cambio');
}

/** a silhueta do nosso avião numa bandeirola de tecido (as que enfeitam a parede) */
export function bandeirola(cor: number, desenho: 'aviao' | 'coracao'): THREE.Group {
  const g = new THREE.Group();
  rolo(g, P.aeroAluminio, 0.02, 0.96, 'x', 0, 0, 0.1, 8);
  const mapa = texturaDePlaca(`aero-bandeirola:${cor}:${desenho}`, 256, 640, (ctx, w, h) => {
    ctx.fillStyle = tom(cor); ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(0, h * 0.7, w, 14); ctx.fillRect(0, h * 0.74, w, 6);
    if (desenho === 'aviao') { ctx.save(); ctx.translate(w / 2, h * 0.36); ctx.rotate(-Math.PI / 2 + 0.3); ctx.scale(190, 190); ctx.fillStyle = '#fff'; silhuetaDeAviao(ctx); ctx.restore(); } else pictograma(ctx, 'coracao', w / 2 - 80, h * 0.24, 160, '#ffffff', tom(cor));
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; escrever(ctx, desenho === 'aviao' ? 'boa viagem' : 'volta logo', w / 2, h * 0.86, 44, w - 24, 800);
  });
  const geo = new THREE.PlaneGeometry(0.9, 2.2, 8, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.02); geo.computeVertexNormals();
  por(g, geo, toon(0xffffff, { mapa, doubleSide: true }), 0, -1.12, 0.1);
  return pronta(g, 'bandeirola');
}
