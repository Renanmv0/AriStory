import * as THREE from 'three';
import { brilhoEmLote, flat, polido } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { uvEmMetrosPorTriangulo } from '../acabamento';
import { fundir, juntarCores } from '../fundir';
import { Lote } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { toon } from '../../core/materials';
import { LoteDeBolotas, RAIO_DA_BOLOTA, fichaDeMadeira } from './bolotas';
import { Obra, coracao, lampiao } from './construcao';
import { madeira, tabua, tora, v3 } from './kit';
import type { RodaDoChaveiro } from '../chaveirosData';
import { NIVEL, RODA_DA_SORTE as M, RODA_DA_VOVO } from './planta';

/**
 * ================================================== A RODA DA SORTE (`docs/CHALES.md`)
 *
 * A roda d'água da casa grande que pesca bolotas do rio, e o caminho que a bolota faz até a mão dos dois. No quadro
 * da peça, a origem é o meio da roda (em `x, z`), sem giro; o eixo corre no `x` e o rio vai para o `+z`.
 *
 *   o castor de madeira come a ficha → o rabo dele é a alavanca → a roda dispara e um copo de cobre pesca a bolota →
 *   perto do alto o copo a atira no FUNIL → ela dá a volta, cai no CARACOL em volta do poste, corre na calha tocando os
 *   sininhos e cai no NINHO de palha.
 *
 * SÃO DUAS: a do vovô e a da VOVÓ (outras cores e outro totem), que é a mesma máquina noutro trecho do rio. Por isso a
 * peça mora num `palco`: nele, tudo está onde a do vovô está no mundo, e quem leva a da vovó para o lugar dela é o palco.
 * Todo ponto que esta classe devolve é NO PALCO (na do vovô, o palco e o mundo são a mesma coisa).
 *
 * Aqui só mora o MODELO e o que se mexe sozinho; quem conta a história é `eventos/chales/girarARoda.ts`. As contas do
 * caminho (`noTrilho`) saem das mesmas curvas de que a calha é feita: a bolota corre dentro dela, e não perto dela.
 */

/** o copo mora a tantos metros do eixo */
const RHO = 1.42, COPOS = 10, LARGO = 0.8;
/** no quadro da peça */
const POSTE = v3(M.poste.x - M.x, 0, M.poste.z - M.z), NINHO = v3(M.ninho.x - M.x, M.ninho.y, M.ninho.z - M.z), TOTEM = v3(M.totem.x - M.x, M.deque.y, M.totem.z - M.z);
const FUNIL = v3(POSTE.x, 2.3, POSTE.z + 0.5), VOLTAS = 1.75, RAIO_DO_CARACOL = 0.5, ALTO = 2.02, BAIXO = 1.12;
/** a calha: o raio de dentro (a bolota tem 0,17) */
const CALHA = 0.2;

/** o caracol, e a corrida até o ninho: a linha do meio da calha */
const DO_CARACOL = ((): THREE.Vector3[] => {
  const l: THREE.Vector3[] = [], n = 40;
  for (let i = 0; i <= n; i++) { const k = i / n, a = Math.PI + (1 - k) * VOLTAS * Math.PI * 2; l.push(v3(POSTE.x + Math.cos(a) * RAIO_DO_CARACOL, ALTO + (BAIXO - ALTO) * k, POSTE.z + Math.sin(a) * RAIO_DO_CARACOL)); }
  const x = POSTE.x - RAIO_DO_CARACOL;
  for (const [dz, y] of [[0.3, 1.075], [0.65, 1.02], [1.05, 0.965], [1.4, 0.93], [1.62, 0.925]] as const) l.push(v3(x + (NINHO.x - x) * (dz / 1.62), y, POSTE.z + dz));
  return l;
})();
const TRILHO = new THREE.CatmullRomCurve3(DO_CARACOL, false, 'centripetal');

/** a CALHA de meia cana pela curva: o lado de dentro, o de fora e os dois lábios, com o veio no comprido */
function calha(curva: THREE.Curve<THREE.Vector3>, n: number, r: number, grosso: number, abre: number, gomos = 9): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [], L = curva.getLength(), C = v3(0, 0, 0), T = v3(0, 0, 0), S = v3(0, 0, 0), U = v3(0, 0, 0), cima = v3(0, 1, 0), por1 = 2 * (gomos + 1) + 4;
  for (let i = 0; i <= n; i++) {
    const k = i / n; curva.getPointAt(k, C); curva.getTangentAt(k, T); S.crossVectors(cima, T).normalize(); U.crossVectors(T, S);
    const p = (q: number, raio: number, sinal: number): void => { const cx = Math.sin(q), cy = -Math.cos(q); pos.push(C.x + (S.x * cx + U.x * cy) * raio, C.y + (S.y * cx + U.y * cy) * raio, C.z + (S.z * cx + U.z * cy) * raio); nor.push((S.x * cx + U.x * cy) * sinal, (S.y * cx + U.y * cy) * sinal, (S.z * cx + U.z * cy) * sinal); uv.push(k * L, q * r); };
    for (let j = 0; j <= gomos; j++) p(-abre + (j / gomos) * abre * 2, r, -1);
    for (let j = 0; j <= gomos; j++) p(-abre + (j / gomos) * abre * 2, r + grosso, 1);
    // os lábios, com a normal para cima
    for (const [q, raio] of [[-abre, r], [-abre, r + grosso], [abre, r], [abre, r + grosso]] as const) { p(q, raio, 1); nor.splice(nor.length - 3, 3, U.x, U.y, U.z); }
  }
  for (let i = 0; i < n; i++) {
    const a = i * por1, b = a + por1, liga = (x: number, y: number, vira: boolean): void => { if (vira) idx.push(a + x, b + x, a + y, a + y, b + x, b + y); else idx.push(a + x, a + y, b + x, a + y, b + y, b + x); };
    for (let j = 0; j < gomos; j++) { liga(j, j + 1, true); liga(gomos + 1 + j, gomos + 2 + j, false); }
    const q = 2 * (gomos + 1); liga(q, q + 1, true); liga(q + 2, q + 3, false);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/** a ENGRENAGEM de madeira: dentes de quina comida, os vãos em gota e o cubo (no plano YZ, olhando para `+X`) */
function engrenagem(r: number, dentes: number, grosso: number, furos: number): THREE.BufferGeometry {
  const f = new THREE.Shape(), passo = (Math.PI * 2) / dentes;
  for (let i = 0; i < dentes; i++) { const a = i * passo, q = (u: number, raio: number): [number, number] => [Math.cos(a + u * passo) * raio, Math.sin(a + u * passo) * raio]; const pts = [q(0.0, r * 0.86), q(0.22, r * 0.86), q(0.32, r), q(0.68, r), q(0.78, r * 0.86)]; pts.forEach(([x, y], j) => (i === 0 && j === 0 ? f.moveTo(x, y) : f.lineTo(x, y))); }
  f.closePath();
  for (let i = 0; i < furos; i++) { const a = ((i + 0.5) / furos) * Math.PI * 2, h = new THREE.Path(); h.absellipse(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.2, r * 0.13, 0, Math.PI * 2, false, a + Math.PI / 2); f.holes.push(h); }
  return uvEmMetrosPorTriangulo(new THREE.ExtrudeGeometry(f, { depth: grosso, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -grosso / 2).rotateY(Math.PI / 2));
}

/** uma barriga ENTALHADA: a bola em facetas de formão, com o veio */
function entalhada(pai: THREE.Object3D, cor: number, r: readonly [number, number, number], x: number, y: number, z: number, giro: readonly [number, number, number] = [0, 0, 0], detalhe = 3): THREE.Mesh {
  const g = new THREE.IcosahedronGeometry(1, detalhe), p = g.attributes.position as THREE.BufferAttribute, v = v3(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = 1 + Math.sin(v.x * 7.3 + v.y * 5.1) * Math.cos(v.z * 6.7 - v.y * 3.9) * 0.018; p.setXYZ(i, v.x * q * r[0], v.y * q * r[1], v.z * q * r[2]); }
  g.computeVertexNormals(); const m = por(pai, uvEmMetrosPorTriangulo(g), madeira(cor), x, y, z); m.rotation.set(giro[0], giro[1], giro[2]); return m;
}

const FLORES = [P.florDaMataRosa, P.florDaMataBranca, P.florDaMataAmarela, P.chalePortaVermelha, P.florDaMataAzul];
/** as pás pintadas, das cores das portas do condomínio */
const PAS = [P.chalePortaVermelha, P.chaleCaixilho, P.chalePortaAzul, P.chalePortaAmarela, P.chalePortaVerde] as const;
/** o que muda de uma roda para a outra: as pás, a roseta, a engrenagem do meio e as pétalas do cata-vento */
const TEMA: Record<RodaDoChaveiro, { pas: readonly number[]; roseta: number; roda2: number; petalas: readonly [number, number]; beira: number }> = {
  'vovô': { pas: PAS, roseta: P.chalePortaVermelha, roda2: P.chalePortaVermelha, petalas: [P.chalePortaVermelha, P.chaleCaixilho], beira: P.chaleTora },
  'vovó': { pas: [P.vovoRosa, P.chaleCaixilho, P.vovoLilas, P.vovoManteiga, P.vovoMenta], roseta: P.vovoRosa, roda2: P.vovoLilas, petalas: [P.vovoRosa, P.vovoManteiga], beira: P.chaleTabuaClara },
};
const LUZES = 20, TREM = 26;

/** o modo das luzinhas: dormindo, correndo (a roda girando), ou todas de uma cor */
export type ModoDasLuzes = 'dormindo' | 'correndo' | 'cheia' | 'apagada';

export class RodaDaSorte {
  /** o quadro em que ela mora (é ele que se põe na cena) */
  readonly palco = new THREE.Group();
  readonly group = new THREE.Group();
  /** a roda que gira (`rotation.x` diminuindo: por baixo ela vai com a água) */
  readonly roda = new THREE.Group();
  /** a alavanca-rabo e a queixada do castor de madeira */
  readonly rabo = new THREE.Group();
  readonly queixo = new THREE.Group();
  /** a ficha da casa na tigelinha dele */
  readonly fichaDoDia: THREE.Group;
  /** onde a ficha entra, e onde se segura o rabo (no mundo, com a peça posta) */
  readonly boca = new THREE.Object3D();
  readonly cabo = new THREE.Object3D();
  private readonly orelhas: THREE.Group[] = [];
  private readonly engrenagens: Array<{ g: THREE.Group; vezes: number }> = [];
  private readonly sinos: THREE.Group[] = [];
  private readonly balancoDoSino = [0, 0, 0];
  private readonly catavento = new THREE.Group();
  private girandoOCatavento = 0.4;
  private readonly bolotas: LoteDeBolotas;
  private readonly daVez: Array<{ a: number; r: number; fase: number; gira: number }> = [];
  private readonly rolhas: THREE.InstancedMesh;
  private readonly luzes: THREE.InstancedMesh;
  private readonly halos: THREE.InstancedMesh;
  private readonly luzesDoTrilho: THREE.InstancedMesh;
  private readonly halosDoTrilho: THREE.InstancedMesh;
  private readonly gotas: THREE.InstancedMesh;
  private t = 0;
  modo: ModoDasLuzes = 'dormindo';
  readonly corDasLuzes = new THREE.Color(P.luzinhaDaRodaAcesa);
  /** a que altura do caminho (0 a 1) o trem de luzes está aceso: segue a bolota; `null` é tudo igual */
  aceso: number | null = null;
  /** 0 a 1: quanto as bolotas do rio estão rodando em volta da roda */
  agito = 0;
  /** quem não é para aparecer boiando (a que acabou de ser pescada) */
  sumida = -1;
  private readonly m = new THREE.Matrix4(); private readonly p = v3(0, 0, 0); private readonly q = new THREE.Quaternion(); private readonly e = new THREE.Euler(); private readonly s = v3(1, 1, 1); private readonly c = new THREE.Color();
  private readonly apagada = new THREE.Color(P.luzinhaDaRodaApagada);

  constructor(readonly qual: RodaDoChaveiro = 'vovô') {
    const o = new Obra(), g = o.group;
    this.montarARoda(g); this.montarOCavalete(g); this.montarOTrilho(g); this.montarONinho(o); this.fichaDoDia = this.montarOTotem(o); this.montarODeque(o);
    // ---- as bolotas boiando dentro da corda de rolhas
    const rnd = sorteio(4177); this.bolotas = new LoteDeBolotas(13); g.add(this.bolotas.grupo);
    for (let i = 0; i < this.bolotas.quantas; i++) this.daVez.push({ a: 0.35 + (i / this.bolotas.quantas) * Math.PI * 2 + (rnd() - 0.5) * 0.3, r: 0.86 + rnd() * 0.14, fase: rnd() * 6.28, gira: rnd() * 6.28 });
    this.rolhas = this.montarACorda(g);
    // ---- as luzinhas: na beira da roda (vão com ela) e na beira da calha
    const lampada = new THREE.SphereGeometry(1, 9, 7), aceso = flat(0xffffff), quadro = new THREE.PlaneGeometry(1, 1);
    this.luzes = new THREE.InstancedMesh(lampada, aceso, LUZES * 2); this.halos = new THREE.InstancedMesh(quadro, brilhoEmLote(0xffffff, 0.42), LUZES * 2);
    for (let i = 0; i < LUZES * 2; i++) { const a = ((i % LUZES) / LUZES) * Math.PI * 2, x = (i < LUZES ? 1 : -1) * (LARGO / 2 + 0.075); this.p.set(x, Math.cos(a) * 1.5, Math.sin(a) * 1.5); this.luzes.setMatrixAt(i, this.m.compose(this.p, this.q.identity(), this.s.setScalar(0.05))); this.halos.setMatrixAt(i, this.m.compose(this.p, this.q, this.s.setScalar(0.34))); }
    this.luzesDoTrilho = new THREE.InstancedMesh(lampada, aceso, TREM); this.halosDoTrilho = new THREE.InstancedMesh(quadro, brilhoEmLote(0xffffff, 0.42), TREM);
    const T = v3(0, 0, 0), S = v3(0, 0, 0);
    for (let i = 0; i < TREM; i++) { const k = (i + 0.5) / TREM; TRILHO.getPointAt(k, this.p); TRILHO.getTangentAt(k, T); S.crossVectors(v3(0, 1, 0), T).normalize(); this.p.addScaledVector(S, -(CALHA + 0.045)); this.p.y += 0.02; this.luzesDoTrilho.setMatrixAt(i, this.m.compose(this.p, this.q.identity(), this.s.setScalar(0.034))); this.halosDoTrilho.setMatrixAt(i, this.m.compose(this.p, this.q, this.s.setScalar(0.24))); }
    for (const l of [this.luzes, this.halos]) this.roda.add(l);
    g.add(this.luzesDoTrilho, this.halosDoTrilho);
    for (const l of [this.luzes, this.halos, this.luzesDoTrilho, this.halosDoTrilho]) { l.userData.semSombra = true; l.frustumCulled = false; l.name = 'luzinhas'; for (let i = 0; i < l.count; i++) l.setColorAt(i, this.apagada); }
    this.gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.017, 6, 5), toon(P.rioRaso, { glow: 0.35, opacity: 0.85 }), 34); this.gotas.frustumCulled = false; this.gotas.userData.semSombra = true; this.gotas.name = 'gotas'; g.add(this.gotas);
    const pronta = o.fechar('roda-da-sorte'); fundir(juntarCores(pronta)); this.group.add(pronta); this.group.userData.peca = 'roda-da-sorte'; pronta.userData.peca = undefined;
    this.group.position.set(M.x, 0, M.z); this.palco.name = `palco-da-roda-${qual}`; this.palco.add(this.group);
    if (qual === 'vovó') { const c = Math.cos(RODA_DA_VOVO.giro), s = Math.sin(RODA_DA_VOVO.giro); this.palco.rotation.y = RODA_DA_VOVO.giro; this.palco.position.set(RODA_DA_VOVO.x - (c * M.x + s * M.z), 0, RODA_DA_VOVO.z - (-s * M.x + c * M.z)); }
    // (os lotes que se mexem têm a esfera da máquina inteira: longe da tela, a roda não é desenhada)
    for (const l of [this.luzes, this.halos]) { l.frustumCulled = true; l.boundingSphere = new THREE.Sphere(v3(0, 0, 0), 2.4); } for (const l of [this.luzesDoTrilho, this.halosDoTrilho, this.gotas, this.rolhas]) { l.frustumCulled = true; l.boundingSphere = new THREE.Sphere(v3(1, 1, 0), 4.6); }
    this.update(0);
  }

  // ------------------------------------------------------------------ a roda
  private montarARoda(g: THREE.Group): void {
    const r = this.roda, tema = TEMA[this.qual]; r.name = 'roda'; r.position.y = M.eixo;
    for (const s of [-1, 1]) {
      const x = s * LARGO / 2;
      por(r, uvEmMetrosPorTriangulo(new THREE.TorusGeometry(1.5, 0.072, 8, 40).rotateY(Math.PI / 2)), madeira(tema.beira), x, 0, 0); por(r, uvEmMetrosPorTriangulo(new THREE.TorusGeometry(0.86, 0.048, 7, 30).rotateY(Math.PI / 2)), madeira(P.chaleTabuaClara), x, 0, 0);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; tabua(r, 0.055, 1.3, 0.1, i % 2 ? P.chaleTabua : P.chaleTabuaClara, x, Math.cos(a) * 0.85, Math.sin(a) * 0.85, [a, 0, 0]); }
      // a roseta do meio: o disco vermelho com o coração creme
      por(r, new THREE.CylinderGeometry(0.33, 0.33, 0.07, 26).rotateZ(Math.PI / 2), madeira(tema.roseta), x + s * 0.06, 0, 0);
      por(r, new THREE.TorusGeometry(0.33, 0.035, 7, 28).rotateY(Math.PI / 2), polido(P.cobreDaRodaClaro, { brilho: 0.4 }), x + s * 0.075, 0, 0);
      const c = por(r, coracao(0.15, 0.03), P.chaleCaixilho, x + s * 0.095, 0, 0); c.rotation.y = s * Math.PI / 2;
    }
    por(r, uvEmMetrosPorTriangulo(new THREE.CylinderGeometry(0.17, 0.17, LARGO + 0.1, 14).rotateZ(Math.PI / 2)), madeira(P.chaleViga));
    // as pás, e entre elas os copos de cobre (a boca para a frente de quem gira)
    const cobre = polido(P.cobreDaRoda, { brilho: 0.4 }), beira = polido(P.cobreDaRodaClaro, { brilho: 0.45 }), copo = torneado([[0.0001, -0.2], [0.1, -0.195], [0.17, -0.15], [0.205, -0.05], [0.21, 0.1], [0.225, 0.13], [0.2, 0.13], [0.185, 0.08], [0.18, -0.05], [0.0001, -0.14]], 18), aro = new THREE.TorusGeometry(0.212, 0.022, 6, 20).rotateX(Math.PI / 2);
    for (let i = 0; i < COPOS; i++) {
      const a = (i / COPOS) * Math.PI * 2 + Math.PI / COPOS; tabua(r, LARGO + 0.12, 0.44, 0.045, tema.pas[i % 5], 0, Math.cos(a) * 1.5, Math.sin(a) * 1.5, [a, 0, 0]);
      const b = (i / COPOS) * Math.PI * 2, q = new THREE.Group(); q.position.set(0, Math.cos(b) * RHO, Math.sin(b) * RHO); q.rotation.x = b - Math.PI / 2; por(q, copo, cobre); por(q, aro, beira, 0, 0.13, 0); r.add(q);
      for (const s of [-1, 1]) tora(r, v3(s * 0.2, Math.cos(b) * RHO, Math.sin(b) * RHO), v3(s * LARGO / 2, Math.cos(b) * RHO, Math.sin(b) * RHO), 0.03, P.chaleViga, { gomos: 6, semPontas: true });
    }
    g.add(r);
  }

  // ------------------------------------------------------------------ o eixo, o cavalete e as engrenagens
  private montarOCavalete(g: THREE.Group): void {
    const y = M.eixo, fora = LARGO / 2;
    const eixo = new THREE.Group(); eixo.name = 'eixo'; eixo.position.y = y; tora(eixo, v3(-fora - 0.42, 0, 0), v3(fora + 0.5, 0, 0), 0.085, P.chaleViga); g.add(eixo); this.engrenagens.push({ g: eixo, vezes: 1 });
    for (const s of [-1, 1]) { const x = s > 0 ? fora + 0.44 : -fora - 0.33; for (const z of [-0.62, 0.62]) tora(g, v3(x, NIVEL.alto - 0.9, z), v3(x, y - 0.02, z * 0.12), 0.075, P.chaleTora); tora(g, v3(x, 0.12, -0.44), v3(x, 0.12, 0.44), 0.05, P.chaleTora, { gomos: 8 }); por(g, new THREE.TorusGeometry(0.1, 0.035, 7, 16).rotateY(Math.PI / 2), P.chaleFerro, x, y, 0); }
    // as três engrenagens do lado do deque
    const x = fora + 0.24, monta = (r: number, dentes: number, dz: number, dy: number, cor: number, vezes: number, giro: number): void => { const q = new THREE.Group(), d = new THREE.Group(); q.position.set(x, y + dy, dz); d.name = 'engrenagem'; por(d, engrenagem(r, dentes, 0.07, 5), madeira(cor)); por(d, new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.13, 12).rotateZ(Math.PI / 2), polido(P.cobreDaRodaClaro, { brilho: 0.4 })); d.rotation.x = giro; q.add(d); g.add(q); this.engrenagens.push({ g: d, vezes }); };
    monta(0.44, 14, 0, 0, P.chaleTabuaClara, 1, 0); monta(0.25, 8, -0.56, 0.36, TEMA[this.qual].roda2, -14 / 8, 0.2); monta(0.19, 6, -0.94, 0.56, P.chaleTabuaClara, 14 / 6, 0.32);
    // (a tábua que segura as duas de cima, presa no poste do caracol)
    tabua(g, 0.05, 0.12, 1.24, P.chaleViga, x + 0.075, y + 0.44, -0.72, [Math.atan2(0.2, 0.38), 0, 0]);
  }

  // ------------------------------------------------------------------ o funil, o caracol, a calha e os sininhos
  private montarOTrilho(g: THREE.Group): void {
    // o poste de tronco, com o corte em cima, e os braços que seguram a calha
    tora(g, v3(POSTE.x, -0.3, POSTE.z), v3(POSTE.x, 2.12, POSTE.z), 0.15, P.casaca, { r2: 0.12, comCasca: true, gomos: 12 });
    for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6.4, p = TRILHO.getPointAt(k * 0.78); tora(g, v3(POSTE.x, p.y - CALHA - 0.16, POSTE.z), v3(p.x, p.y - CALHA + 0.0, p.z), 0.034, P.chaleTora, { gomos: 6, semPontas: true }); }
    for (const k of [0.86, 0.97]) { const p = TRILHO.getPointAt(k); for (const s of [-1, 1]) tora(g, v3(p.x + s * 0.17, 0, p.z), v3(p.x + s * 0.1, p.y - CALHA * 0.72, p.z), 0.034, P.chaleTora, { gomos: 7 }); }
    por(g, calha(TRILHO, 96, CALHA, 0.028, 1.42), madeira(P.chaleTabuaClara));
    // o funil de cobre: a boca larga, a garganta e o anel
    const cobre = polido(P.cobreDaRoda, { brilho: 0.4 }), claro = polido(P.cobreDaRodaClaro, { brilho: 0.45 });
    por(g, torneado([[0.21, -0.24], [0.225, -0.1], [0.3, 0.0], [0.43, 0.12], [0.45, 0.13], [0.42, 0.135], [0.285, 0.02], [0.2, -0.09], [0.185, -0.24]], 30), cobre, FUNIL.x, FUNIL.y, FUNIL.z);
    por(g, new THREE.TorusGeometry(0.44, 0.028, 7, 34).rotateX(Math.PI / 2), claro, FUNIL.x, FUNIL.y + 0.13, FUNIL.z);
    for (const a of [2.5, 3.8]) tora(g, v3(POSTE.x, 2.0, POSTE.z), v3(FUNIL.x + Math.cos(a) * 0.3, FUNIL.y + 0.0, FUNIL.z + Math.sin(a) * 0.3), 0.035, P.chaleTora, { gomos: 6, semPontas: true });
    // os três sininhos na descida
    const latao = polido(P.chaleLatao, { brilho: 0.5 }), sino = torneado([[0.0001, 0], [0.025, -0.005], [0.045, -0.04], [0.05, -0.09], [0.075, -0.13], [0.066, -0.13], [0.0001, -0.05]], 16);
    [0.3, 0.52, 0.72].forEach((k) => { const p = TRILHO.getPointAt(k), a = Math.atan2(p.z - POSTE.z, p.x - POSTE.x), x = p.x + Math.cos(a) * (CALHA + 0.13), z = p.z + Math.sin(a) * (CALHA + 0.13), alto = p.y + 0.3; tora(g, v3(p.x + Math.cos(a) * (CALHA + 0.02), p.y - 0.08, p.z + Math.sin(a) * (CALHA + 0.02)), v3(x, alto, z), 0.013, P.chaleFerro, { gomos: 5, semPontas: true }); const q = new THREE.Group(); q.name = 'sininho'; q.position.set(x, alto, z); por(q, sino, latao); por(q, new THREE.SphereGeometry(0.018, 7, 5), latao, 0, -0.135, 0); g.add(q); this.sinos.push(q); });
    // o cata-vento de flor no alto do poste
    const f = this.catavento; f.name = 'catavento'; f.position.set(POSTE.x - 0.16, 2.86, POSTE.z + 0.02); f.rotation.y = 0.25; f.scale.setScalar(1.35);
    for (let i = 0; i < 6; i++) { const pet = new THREE.Group(); pet.rotation.z = (i / 6) * Math.PI * 2; const m = por(pet, new THREE.SphereGeometry(1, 10, 7).scale(0.058, 0.1, 0.016), TEMA[this.qual].petalas[i % 2], 0, 0.115, 0); m.rotation.y = 0.5; f.add(pet); }
    por(f, new THREE.SphereGeometry(0.042, 10, 8), P.chalePortaAmarela, 0, 0, 0.015); g.add(f); tora(g, v3(POSTE.x - 0.05, 2.0, POSTE.z - 0.03), v3(f.position.x, 2.86, f.position.z - 0.04), 0.02, P.chaleTora, { gomos: 6 });
  }

  // ------------------------------------------------------------------ o ninho no toco
  private montarONinho(o: Obra): void {
    const g = o.group, y = NINHO.y, rnd = sorteio(815), fio = new Lote(new THREE.CylinderGeometry(0.5, 0.5, 1, 4, 1, true), toon(0xffffff)), q = new THREE.Quaternion(), e = new THREE.Euler();
    tora(g, v3(NINHO.x, -0.2, NINHO.z), v3(NINHO.x, y, NINHO.z), 0.31, P.casaca, { r2: 0.28, comCasca: true, gomos: 14 });
    por(g, torneado([[0.0001, 0.02], [0.17, 0.015], [0.235, 0.05], [0.27, 0.11], [0.26, 0.14], [0.2, 0.12], [0.15, 0.055], [0.0001, 0.05]], 18), P.palhaEscura, NINHO.x, y, NINHO.z);
    for (let i = 0; i < 150; i++) { const a = rnd() * 6.28, r = 0.235 + (rnd() - 0.5) * 0.085, h = 0.05 + rnd() * 0.1; q.setFromEuler(e.set(Math.PI / 2 + (rnd() - 0.5) * 0.7, 0, 0)); const vira = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), -a + (rnd() - 0.5) * 0.9).multiply(q); fio.por(null, v3(NINHO.x + Math.cos(a) * r, y + h, NINHO.z + Math.sin(a) * r), vira, v3(0.013, 0.14 + rnd() * 0.12, 0.013), [P.palha, P.palhaEscura, P.palhaDeChapeu][i % 3]); }
    fio.montar(g);
    const w = o.quadro(0, 0, 0); for (let i = 0; i < 7; i++) { const a = 0.5 + i * 0.9, r = 0.3; o.flor(w, v3(NINHO.x + Math.cos(a) * r, y + 0.03, NINHO.z + Math.sin(a) * r), new THREE.Euler(0.5 * Math.sin(a), 0, -0.5 * Math.cos(a)), 0.055, FLORES[i % 5]); o.folha(w, v3(NINHO.x + Math.cos(a + 0.4) * r, y + 0.01, NINHO.z + Math.sin(a + 0.4) * r), new THREE.Euler(-0.2, Math.PI / 2 - a, 0, 'YXZ'), 0.15, P.leafMid); }
  }

  // ------------------------------------------------------------------ o castor de madeira
  private montarOTotem(o: Obra): THREE.Group {
    const base = o.group, g = new THREE.Group(); g.name = this.qual === 'vovô' ? 'castor-de-madeira' : 'castora-de-madeira'; g.position.copy(TOTEM); g.rotation.y = M.totem.giro; base.add(g);
    const pelo = P.castorEntalhado, claro = P.castorEntalhadoClaro, escuro = P.castorEntalhadoEscuro;
    tora(g, v3(0, -0.25, 0), v3(0, 0.3, 0), 0.43, P.casaca, { r2: 0.4, comCasca: true, gomos: 16 });
    entalhada(g, pelo, [0.35, 0.4, 0.31], 0, 0.64, 0); entalhada(g, claro, [0.26, 0.3, 0.17], 0, 0.61, 0.175);
    entalhada(g, pelo, [0.335, 0.285, 0.3], 0, 1.16, 0.02);
    // o topete (nela, o coque prateado), as orelhas (que mexem quando ele mastiga) e a guirlanda de folha e flor
    if (this.qual === 'vovô') entalhada(g, escuro, [0.1, 0.06, 0.09], 0, 1.45, 0.03, [0, 0, 0], 2); else this.arrumarAVovo(g);
    for (const s of [-1, 1]) { const q = new THREE.Group(); q.name = 'orelha'; q.position.set(s * 0.245, 1.35, 0.0); entalhada(q, pelo, [0.085, 0.095, 0.05], 0, 0.03, 0, [0, 0, 0], 2); entalhada(q, claro, [0.05, 0.058, 0.03], 0, 0.028, 0.032, [0, 0, 0], 2); g.add(q); this.orelhas.push(q); }
    // os olhos fechados de quem está em paz, as sobrancelhas de avô, o nariz e o bigode
    for (const s of [-1, 1]) {
      const olho = por(g, new THREE.TorusGeometry(0.052, 0.0135, 6, 14, Math.PI), P.chaveiroOlho, s * 0.135, 1.205, 0.288); olho.rotation.set(-0.1, s * 0.42, 0);
      if (this.qual === 'vovô') entalhada(g, claro, [0.075, 0.026, 0.03], s * 0.142, 1.312, 0.262, [-0.3, s * 0.42, s * -0.22], 1);
      entalhada(g, claro, [0.125, 0.092, 0.1], s * 0.085, 1.075, 0.27, [0, s * 0.2, 0], 2); por(g, new THREE.CircleGeometry(0.036, 14), P.chaveiroBlush, s * 0.235, 1.12, 0.249).rotation.set(0, s * 0.78, 0);
    }
    entalhada(g, escuro, [0.062, 0.045, 0.05], 0, 1.152, 0.345, [0, 0, 0], 2);
    for (const s of [-1, 1]) por(g, new THREE.BoxGeometry(0.052, 0.085, 0.024), P.chaleCaixilho, s * 0.028, 0.985, 0.337);
    // a boca: o buraco escuro atrás dos dentes, e a queixada que desce para comer a ficha
    por(g, new THREE.SphereGeometry(1, 12, 8).scale(0.105, 0.075, 0.05), P.chaleSombraQueimada, 0, 0.985, 0.272);
    const queixo = this.queixo; queixo.name = 'queixo'; queixo.position.set(0, 0.99, 0.1); entalhada(queixo, claro, [0.1, 0.045, 0.105], 0, -0.075, 0.18, [0, 0, 0], 2); por(queixo, new THREE.SphereGeometry(1, 10, 7).scale(0.055, 0.016, 0.06), P.chalePortaVermelha, 0, -0.035, 0.2); g.add(queixo);
    this.boca.position.set(0, 0.97, 0.34); g.add(this.boca);
    // os braços e a tigelinha com a ficha da casa
    for (const s of [-1, 1]) { entalhada(g, pelo, [0.075, 0.16, 0.085], s * 0.3, 0.72, 0.13, [-0.7, 0, s * 0.35], 2); entalhada(g, escuro, [0.062, 0.05, 0.06], s * 0.17, 0.63, 0.315, [0, 0, 0], 2); entalhada(g, escuro, [0.12, 0.07, 0.16], s * 0.19, 0.33, 0.27, [0, s * 0.3, 0], 2); }
    por(g, torneado([[0.0001, 0], [0.1, 0.004], [0.16, 0.045], [0.18, 0.1], [0.162, 0.1], [0.14, 0.05], [0.0001, 0.026]], 20), madeira(P.chaleViga), 0, 0.585, 0.345);
    const ficha = fichaDeMadeira(0.1); ficha.name = 'ficha-do-dia'; ficha.position.set(0.0, 0.7, 0.35); ficha.rotation.set(-0.5, 0.2, 0); g.add(ficha);
    // o RABO é a alavanca: a chapa de escamas entalhadas num cabo, do lado direito de quem olha
    const rabo = this.rabo, forma = new THREE.Shape(); forma.absellipse(0, 0.2, 0.155, 0.27, 0, Math.PI * 2, false, 0); rabo.name = 'rabo'; rabo.position.set(0.47, 0.52, 0.02);
    por(rabo, uvEmMetrosPorTriangulo(new THREE.ExtrudeGeometry(forma, { depth: 0.045, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 2, curveSegments: 10 }).translate(0, 0.42, -0.0225)), madeira(escuro));
    for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) { const x = (i + (j % 2) * 0.5) * 0.068, y = 0.44 + j * 0.075, d = (x / 0.135) ** 2 + ((y - 0.62) / 0.245) ** 2; if (d < 0.82) for (const s of [-1, 1]) por(rabo, new THREE.SphereGeometry(1, 6, 4).scale(0.026, 0.026, 0.012), madeira(P.castorEntalhado), x, y, s * 0.037); }
    tora(rabo, v3(0, 0, 0), v3(0, 0.42, 0), 0.034, P.chaleViga, { gomos: 9, semPontas: true }); por(rabo, new THREE.SphereGeometry(0.062, 12, 9), polido(P.cobreDaRodaClaro, { brilho: 0.45 }));
    this.cabo.position.set(0, 0.7, 0.06); rabo.add(this.cabo); g.add(rabo); rabo.rotation.x = -0.22;
    por(g, new THREE.CylinderGeometry(0.11, 0.13, 0.1, 14).rotateZ(Math.PI / 2), polido(P.cobreDaRoda, { brilho: 0.4 }), 0.4, 0.52, 0.02);
    // a guirlanda na cabeça e os cogumelos no pé (no quadro da obra: os lotes leem a matriz de um filho dela)
    const w = o.quadro(TOTEM.x, TOTEM.y, TOTEM.z, M.totem.giro);
    for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2, r = 0.235; o.folha(w, v3(Math.cos(a) * r, 1.4, Math.sin(a) * r * 0.92 + 0.02), new THREE.Euler(0.15, -a, 0, 'YXZ'), 0.13, i % 2 ? P.leafMid : P.leafDark); if (i % 2 === 0) o.flor(w, v3(Math.cos(a + 0.2) * 0.25, 1.418, Math.sin(a + 0.2) * 0.235 + 0.02), new THREE.Euler(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7), 0.05, FLORES[(i / 2) % 5]); }
    return ficha;
  }

  /** o que faz do castor a VOVÓ: o coque com o laço, os óculos redondos, os cílios, as pérolas e o xale de franja */
  private arrumarAVovo(g: THREE.Group): void {
    const prata = P.vovoPrata, ouro = polido(P.chaleLatao, { brilho: 0.5 });
    entalhada(g, prata, [0.2, 0.09, 0.19], 0, 1.4, -0.01, [0, 0, 0], 2); entalhada(g, prata, [0.125, 0.115, 0.12], 0, 1.545, -0.03, [0, 0, 0], 3); por(g, new THREE.TorusGeometry(0.09, 0.022, 7, 20).rotateX(Math.PI / 2), P.vovoRosa, 0, 1.468, -0.025);
    for (const s of [-1, 1]) { const aba = por(g, new THREE.SphereGeometry(1, 12, 9).scale(0.075, 0.052, 0.028), P.vovoRosa, s * 0.07, 1.485, 0.085); aba.rotation.z = s * 0.32; } por(g, new THREE.SphereGeometry(0.03, 10, 8), P.vovoManteiga, 0, 1.483, 0.1);
    for (const s of [-1, 1]) {
      const o = por(g, new THREE.TorusGeometry(0.092, 0.0115, 7, 26), ouro, s * 0.135, 1.2, 0.325); o.rotation.set(-0.06, s * 0.36, 0);
      por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(s * 0.222, 1.215, 0.292), v3(s * 0.31, 1.24, 0.16), v3(s * 0.32, 1.235, 0.03)]), 8, 0.0095, 6), ouro);
      for (let i = 0; i < 3; i++) { const c = por(g, new THREE.CapsuleGeometry(0.0055, 0.028, 2, 5), P.chaveiroOlho, s * (0.15 + i * 0.024), 1.196 + i * 0.006, 0.298 - i * 0.014); c.rotation.z = -s * (2.6 - i * 0.35); }
    }
    por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(-0.05, 1.205, 0.342), v3(0, 1.222, 0.352), v3(0.05, 1.205, 0.342)]), 6, 0.0105, 6), ouro);
    // o xale: a volta dos ombros em pano canelado, com a franja, e o broche de coração
    const xale = torneado([[0.24, 0.9], [0.3, 0.885], [0.375, 0.8], [0.418, 0.68], [0.424, 0.655], [0.4, 0.665], [0.35, 0.8], [0.27, 0.875]], 44), p = xale.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + Math.cos(a * 22) * 0.012, abre = Math.max(0, 1 - Math.abs(a) / 0.62) * (0.9 - y) * 0.62; p.setXYZ(i, x * k, y + abre, z * k * 0.93); } xale.computeVertexNormals(); por(g, xale, P.vovoLilas);
    for (let i = 0; i < 34; i++) { const a = 0.5 + ((Math.PI * 2 - 1.0) * i) / 33, f = por(g, new THREE.CapsuleGeometry(0.0095, 0.05, 2, 5), i % 2 ? P.vovoManteiga : P.chaleCaixilho, Math.sin(a) * 0.418, 0.625 + Math.max(0, 1 - Math.min(a, Math.PI * 2 - a) / 0.62) * 0.15, Math.cos(a) * 0.389); f.rotation.z = Math.sin(a) * 0.12; }
    const b = por(g, coracao(0.05, 0.024), P.vovoRosa, 0, 0.86, 0.3); b.rotation.x = -0.25; for (let i = -5; i <= 5; i++) por(g, new THREE.SphereGeometry(0.017, 9, 7), P.valentinaPerola, i * 0.033, 0.905 - (1 - (i / 5) ** 2) * 0.028, 0.292 - (i / 5) ** 2 * 0.05);
  }

  // ------------------------------------------------------------------ o deque da margem
  private montarODeque(o: Obra): void {
    const g = o.group, D = M.deque, x0 = D.x0 - M.x, x1 = D.x1 - M.x, z0 = D.z0 - M.z, z1 = D.z1 - M.z, y = D.y, n = 14, w = (z1 - z0) / n;
    for (let i = 0; i < n; i++) { const falta = ((i * 7) % 4) * 0.035; tabua(g, x1 - x0 - falta, 0.07, w - 0.018, [P.chaleTabua, P.chaleTabuaClara, P.chaleTora, P.chaleTabua][(i * 5) % 4], (x0 + x1 - falta) / 2 + falta * 0.5, y - 0.035, z0 + w * (i + 0.5)); }
    for (const x of [x0 + 0.22, (x0 + x1) / 2, x1 - 0.22]) tora(g, v3(x, y - 0.15, z0 - 0.06), v3(x, y - 0.15, z1 + 0.06), 0.08, P.chaleViga, { gomos: 9 });
    for (const z of [z0 + 0.1, (z0 + z1) / 2, z1 - 0.1]) tora(g, v3(x0 + 0.12, -1.3, z), v3(x0 + 0.12, y - 0.1, z), 0.1, P.chaleToraEscura, { gomos: 9, semPontas: true });
    // a corda baixa na beira da água, do ninho ao canto, e o poste de lampião (só no fundo: na quina da frente ele tapava a roda)
    const poste = (x: number, z: number, alto: number): void => { tora(g, v3(x, -0.4, z), v3(x, alto, z), 0.075, P.chaleTora, { gomos: 9 }); por(g, new THREE.CylinderGeometry(0.084, 0.084, 0.05, 10), P.boiaBranca, x, alto - 0.13, z); };
    poste(x0 + 0.1, 0.4, 0.72); poste(x0 + 0.1, -1.0, 0.72);
    por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(x0 + 0.1, 0.6, -1.0), v3(x0 + 0.1, 0.44, -0.3), v3(x0 + 0.1, 0.6, 0.4)]), 12, 0.022, 6), P.margemAreia);
    for (const [x, z, dx] of [[2.74, z0 + 0.1, 0.3]] as const) { tora(g, v3(x, -0.2, z), v3(x, 2.3, z), 0.07, P.chaleTora, { gomos: 9 }); tora(g, v3(x, 2.12, z), v3(x + dx + 0.05, 2.18, z), 0.035, P.chaleTora, { gomos: 7 }); tora(g, v3(x, 1.86, z), v3(x + dx * 0.7, 2.14, z), 0.024, P.chaleTora, { gomos: 6, semPontas: true }); lampiao(g, x + dx, 2.15, z, 1.05, 1.5); }
    // a jardineira do fundo e o cesto de bolotas vazias (os chapéus que já saltaram)
    const q = o.quadro(x1 - 1.0, 0, z0 + 0.02, 0); o.jardineira(q, 0, y + 0.32, 1.35, FLORES, 91, 0.02); for (const s of [-1, 1]) tabua(g, 0.08, 0.2, 0.18, P.chaleViga, x1 - 1.0 + s * 0.5, y + 0.05, z0 + 0.16);
    const cx = x1 - 0.36, cz = 1.5; por(g, torneado([[0.0001, 0], [0.17, 0], [0.225, 0.24], [0.24, 0.26], [0.215, 0.26], [0.16, 0.03], [0.0001, 0.03]], 18), P.cortica, cx, y, cz); por(g, new THREE.TorusGeometry(0.228, 0.024, 6, 22).rotateX(Math.PI / 2), P.corticaEscura, cx, y + 0.255, cz); por(g, new THREE.TorusGeometry(0.2, 0.018, 6, 22).rotateX(Math.PI / 2), P.corticaEscura, cx, y + 0.12, cz);
    const cheio = new LoteDeBolotas(7), m = this.m, e = this.e, k = RAIO_DA_BOLOTA * 0.55; for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i === 6 ? 0 : 0.125; m.compose(v3(cx + Math.cos(a) * r, y + 0.24 + (i === 6 ? 0.08 : 0), cz + Math.sin(a) * r), this.q.setFromEuler(e.set(0.6 * Math.sin(a * 2), a, 0.7 * Math.cos(a * 3))), v3(k, k, k)); cheio.por(i, m); } cheio.pronto(); cheio.grupo.name = 'cesto'; g.add(cheio.grupo);
  }

  // ------------------------------------------------------------------ a corda de rolhas em volta das bolotas
  private montarACorda(g: THREE.Group): THREE.InstancedMesh {
    const N = 30, pontos: THREE.Vector3[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; pontos.push(this.naRoda(a, 1.16, v3(0, 0, 0)).setY(NIVEL.alto + 0.025)); }
    const curva = new THREE.CatmullRomCurve3(pontos, true), c = new THREE.Color(), im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.062, 0.1, 3, 8).rotateX(Math.PI / 2), toon(0xffffff), N), T = v3(0, 0, 0);
    por(g, new THREE.TubeGeometry(curva, 60, 0.018, 5, true), P.margemAreia);
    for (let i = 0; i < N; i++) { curva.getPointAt(i / N, this.p); curva.getTangentAt(i / N, T); this.q.setFromUnitVectors(v3(0, 0, 1), T); im.setMatrixAt(i, this.m.compose(this.p, this.q, this.s.setScalar(1))); im.setColorAt(i, c.set([P.chalePortaVermelha, P.boiaBranca, P.cortica][i % 3])); }
    im.name = 'rolhas'; im.frustumCulled = false; g.add(im); return im;
  }
  /** um ponto do redemoinho em volta da roda, no quadro da peça */
  private naRoda(a: number, r: number, alvo: THREE.Vector3): THREE.Vector3 { return alvo.set(-0.36 + Math.cos(a) * 1.3 * r, NIVEL.alto, 0.16 + Math.sin(a) * 1.72 * r); }

  // ================================================================== o que a cena pergunta

  /** quanto a roda já girou (radianos, crescendo) */
  get giro(): number { return -this.roda.rotation.x; }
  girar(d: number): void { this.roda.rotation.x -= d; for (const q of this.engrenagens) q.g.rotation.x -= d * q.vezes; }
  /** o ângulo (do alto para o lado de `+z`) em que o copo `i` está agora, entre 0 e 2π */
  anguloDoCopo(i: number): number { const a = (i / COPOS) * Math.PI * 2 + this.roda.rotation.x; return ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); }
  /** o copo que falta menos (girando) para chegar ao ângulo pedido, e quanto falta */
  copoPara(angulo: number, aoMenos = 0): { copo: number; falta: number } {
    let melhor = { copo: 0, falta: Infinity };
    for (let i = 0; i < COPOS; i++) { let f = this.anguloDoCopo(i) - angulo; while (f < aoMenos) f += Math.PI * 2; while (f >= aoMenos + Math.PI * 2) f -= Math.PI * 2; if (f < melhor.falta) melhor = { copo: i, falta: f }; }
    return melhor;
  }
  /** o miolo do copo `i` (onde a bolota se senta), no palco */
  noCopo(i: number, alvo: THREE.Vector3): THREE.Vector3 { const a = this.anguloDoCopo(i), f = 0.12; return alvo.set(M.x, M.eixo + Math.cos(a) * RHO + Math.sin(a) * f, M.z + Math.sin(a) * RHO - Math.cos(a) * f); }
  /** o caminho da bolota no funil (k 0 a 1: três voltas fechando e o mergulho), no palco */
  noFunil(k: number, alvo: THREE.Vector3): THREE.Vector3 {
    const gira = Math.pow(k, 1.35) * Math.PI * 2 * 2.6 + 2.2, r = 0.235 * (1 - Math.pow(k, 1.7)), desce = k < 0.86 ? 0.27 - k * 0.22 : THREE.MathUtils.lerp(0.0808, FUNIL_AO_TRILHO, (k - 0.86) / 0.14);
    return alvo.set(M.x + FUNIL.x + Math.cos(gira) * r, FUNIL.y + desce, M.z + FUNIL.z + Math.sin(gira) * r);
  }
  /** o caminho na calha (k 0 a 1), no palco; `rumo` recebe para onde ela rola */
  noTrilho(k: number, alvo: THREE.Vector3, rumo?: THREE.Vector3): THREE.Vector3 { TRILHO.getPointAt(Math.min(1, Math.max(0, k)), alvo); if (rumo) TRILHO.getTangentAt(Math.min(1, Math.max(0, k)), rumo); alvo.x += M.x; alvo.z += M.z; alvo.y -= CALHA - RAIO_DA_BOLOTA * 1.05; return alvo; }
  get comprimentoDoTrilho(): number { return TRILHO.getLength(); }
  /** onde ela descansa no ninho, no palco */
  noNinho(alvo: THREE.Vector3): THREE.Vector3 { return alvo.set(M.x + NINHO.x, NINHO.y + 0.05 + RAIO_DA_BOLOTA * 1.32, M.z + NINHO.z); }
  tocarSino(i: number): void { this.balancoDoSino[i] = 1; }
  rodarCatavento(): void { this.girandoOCatavento = 16; }
  /** a queixada (0 fechada, 1 aberta) e a mexida das orelhas */
  mastigar(k: number): void { this.queixo.rotation.x = k * 0.42; this.queixo.position.y = 0.99 - k * 0.055; this.orelhas.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * k * 0.28; }); }
  /** o rabo (0 em pé, 1 puxado até embaixo) */
  puxar(k: number): void { this.rabo.rotation.x = -0.22 + k * 1.5; }

  update(dt: number): void {
    this.t += dt; const t = this.t;
    // ---- as bolotas do rio: boiam no lugar, ou rodam em volta da roda
    this.daVez.forEach((b, i) => {
      b.a += dt * this.agito * (1.9 + (i % 3) * 0.35); b.gira += dt * (0.12 + this.agito * 4.2);
      const a = b.a + Math.sin(t * 0.31 + b.fase) * 0.09, bate = Math.sin(t * 1.7 + b.fase) * 0.018 * (1 + this.agito * 2.4);
      this.naRoda(a, b.r + Math.sin(t * 0.43 + b.fase * 2) * 0.03, this.p); this.p.y += 0.045 + bate; this.q.setFromEuler(this.e.set(Math.sin(t * 1.3 + b.fase) * 0.14 * (1 + this.agito), b.gira, 1.32 + Math.cos(t * 1.1 + b.fase) * 0.16 * (1 + this.agito)));
      this.bolotas.por(i, this.m.compose(this.p, this.q, this.s.setScalar(i === this.sumida ? 0.0001 : RAIO_DA_BOLOTA * 0.92)));
    });
    this.bolotas.pronto(); this.rolhas.position.y = Math.sin(t * 1.4) * 0.012;
    // ---- as luzinhas
    const pinta = (l: THREE.InstancedMesh, h: THREE.InstancedMesh, i: number, k: number): void => { l.setColorAt(i, this.c.copy(this.apagada).lerp(this.corDasLuzes, k)); h.setColorAt(i, this.c.copy(this.corDasLuzes).multiplyScalar(k * k)); };
    for (let i = 0; i < LUZES * 2; i++) { const n = i % LUZES, k = this.modo === 'cheia' ? 0.86 + Math.sin(t * 9 + n) * 0.14 : this.modo === 'correndo' ? (Math.floor(t * 11) % 4 === n % 4 ? 1 : 0.18) : this.modo === 'apagada' ? 0 : 0.42 + 0.3 * Math.sin(t * 1.1 + n * 0.62); pinta(this.luzes, this.halos, i, k); }
    for (let i = 0; i < TREM; i++) { const k = i / (TREM - 1), base = this.modo === 'cheia' ? 0.9 : this.modo === 'correndo' ? (Math.floor(t * 11) % 3 === i % 3 ? 0.8 : 0.15) : this.modo === 'apagada' ? 0 : 0.34 + 0.26 * Math.sin(t * 1.1 - i * 0.5); pinta(this.luzesDoTrilho, this.halosDoTrilho, i, this.aceso === null ? base : k <= this.aceso + 0.03 ? 1 : 0.1); }
    for (const l of [this.luzes, this.halos, this.luzesDoTrilho, this.halosDoTrilho]) l.instanceColor!.needsUpdate = true;
    // ---- o que balança
    this.sinos.forEach((q, i) => { this.balancoDoSino[i] *= Math.exp(-dt * 1.5); q.rotation.z = Math.sin(t * 13 + i) * 0.55 * this.balancoDoSino[i] + Math.sin(t * 0.9 + i) * 0.03; });
    this.girandoOCatavento += (0.7 + Math.sin(t * 0.5) * 0.4 - this.girandoOCatavento) * (1 - Math.exp(-dt * 0.7)); this.catavento.rotation.z += this.girandoOCatavento * dt;
    // ---- a água que escorre dos copos que sobem
    for (let i = 0; i < 34; i++) { const k = (t * 0.95 + i * 0.137) % 1, a = Math.PI * 0.62 - (i % 7) * 0.21, y = M.eixo + Math.cos(a) * 1.5 - k * k * 2.1, z = Math.sin(a) * 1.5; this.p.set((((i * 0.37) % 1) - 0.5) * 0.7, y, z); this.gotas.setMatrixAt(i, this.m.compose(this.p, this.q.identity(), this.s.set(1, 1.3 + k * 2.2, 1).multiplyScalar(y > NIVEL.alto ? 1 : 0.0001))); }
    this.gotas.instanceMatrix.needsUpdate = true;
  }
}
/** do funil para o começo da calha (a altura, a partir do funil) */
const FUNIL_AO_TRILHO = ALTO - (CALHA - RAIO_DA_BOLOTA * 1.05) - FUNIL.y;
/** o ângulo em que a roda para e o copo atira a bolota: antes do alto, com a boca para cima e para trás */
export const SOLTA_EM = 0.62;
