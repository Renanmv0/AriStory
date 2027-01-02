import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AguaDoOfuro, ceuDoOfuro } from '../../../core/aguaDoOfuro';
import { brilhoEmLote, luzNoChao, toon } from '../../../core/materials';
import { TINA } from '../../../minigames/ofuro';
import { PALETTE as P } from '../../../palette';
import { fundir, juntarCores } from '../../fundir';
import { por } from '../../moveisDaBoutique';
import { sorteio } from '../../texturasDeChao';
import { PINTADA, geoPedra, pintada, tabua, tora, v3 } from '../kit';
import { bambu, arvoreDeCopa, lanternaDePedra } from '../cachoeiraAcima/chao';
import { LoteVivo } from '../cachoeiraAcima/medidas';
import { arbusto, samambaia } from '../floresta';

/**
 * A VARANDA DO OFURÔ LOTADO (`docs/CHALES.md`): a tina de hinoki com a frente de vidro, o deque, o degrau de pedra, o bambuzal,
 * as lanternas de papel e a serra no fim de tarde. Tudo é visto de frente, por uma lente comprida: por isso o que fica atrás
 * da tina é calmo e claro (quem tem que se ler é o hóspede), e o que é enfeite mora dos lados.
 */
export const FUNDO_DA_TINA = -1.12, VIDRO = 1.12;
/** o chão da varanda (onde a tina pousa) e o de baixo, na frente: no celular em pé é ali que os dois ficam */
export const CHAO_DE_CIMA = -0.1, CHAO_DE_BAIXO = -2.05, BEIRA = 2.1;
const M = TINA.meia, H = TINA.alto;

/** a TINA de hinoki de frente de vidro, em metros de jogo (a água e quem está nela são de quem usa) */
export function tinaDeHinoki(): THREE.Group {
  const g = new THREE.Group(), F = FUNDO_DA_TINA, tons = [P.hinoki, P.hinokiClaro, P.hinoki, P.hinokiEscuro, P.hinokiClaro]; g.userData.peca = 'tina-do-ofuro-lotado';
  // o fundo: ripas em pé, claras e sem veio (atrás de um hóspede, desenho nenhum)
  const N = 13, l = (M * 2 + 0.3) / N; for (let i = 0; i < N; i++) por(g, new THREE.BoxGeometry(l - 0.014, H + 0.06, 0.09), i % 2 ? P.hinokiFundo : P.hinokiFundo2, -M - 0.15 + l * (i + 0.5), H / 2, F - 0.05 - (i % 2) * 0.006);
  por(g, new THREE.BoxGeometry(M * 2 + 0.3, H, 0.03), P.hinokiEscuro, 0, H / 2, F - 0.11);
  // os lados: ripas em pé com a face de dentro lisa; a de dentro encosta na meia largura da tina
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const w = (VIDRO - F + 0.2) / 6; tabua(g, 0.17 - (i % 2) * 0.012, H + 0.06, w - 0.012, tons[(i + (s > 0 ? 2 : 0)) % 5], s * (M + 0.085), H / 2, F - 0.08 + w * (i + 0.5)); }
  tabua(g, M * 2 + 0.34, 0.16, VIDRO - F + 0.2, P.hinokiEscuro, 0, -0.08, (VIDRO + F) / 2);
  // os aros de cobre: três, dando a volta por trás e pelos lados, com o parafuso na ponta
  for (const y of [0.42, 2.2, 3.98]) { for (const s of [-1, 1]) { por(g, new THREE.BoxGeometry(0.035, 0.11, VIDRO - F + 0.25), P.ofuroCobre, s * (M + 0.188), y, (VIDRO + F) / 2); por(g, new THREE.CylinderGeometry(0.035, 0.035, 0.05, 10).rotateX(Math.PI / 2), P.ofuroCobre, s * (M + 0.1), y, VIDRO + 0.14); por(g, new THREE.BoxGeometry(0.17, 0.11, 0.03), P.ofuroCobre, s * (M + 0.1), y, VIDRO + 0.115); } }
  // a moldura da frente (os dois postes e a soleira) e a beirada larga de apoiar o braço
  for (const s of [-1, 1]) tabua(g, 0.2, H + 0.1, 0.12, P.hinokiClaro, s * (M + 0.1), H / 2 - 0.02, VIDRO + 0.04); tabua(g, M * 2 + 0.44, 0.2, 0.16, P.hinokiClaro, 0, -0.1, VIDRO + 0.05);
  for (const s of [-1, 1]) tabua(g, 0.32, 0.085, VIDRO - F + 0.44, P.hinokiClaro, s * (M + 0.12), H + 0.06, (VIDRO + F) / 2); tabua(g, M * 2 + 0.56, 0.085, 0.3, P.hinoki, 0, H + 0.055, F - 0.1); tabua(g, M * 2 + 0.5, 0.07, 0.09, P.hinokiClaro, 0, H + 0.045, VIDRO + 0.05);
  // os pezinhos
  for (const x of [-1.6, 0, 1.6]) tabua(g, 0.24, 0.12, VIDRO - F, P.chaleViga, x, -0.2, (VIDRO + F) / 2);
  return g;
}

/** as geometrias pintadas numa só */
const junto = (gs: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(gs.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'color'].includes(a)) n.deleteAttribute(a); return n; }));
/** a lanterna de papel de gomos, com a origem no meio dela */
export function lanternaDePapel(): THREE.BufferGeometry {
  const pontos: THREE.Vector2[] = []; for (let i = 0; i <= 26; i++) { const k = i / 26, a = k * Math.PI; pontos.push(new THREE.Vector2(0.13 + Math.pow(Math.sin(a), 0.6) * 0.2 + (i % 2 ? 0.012 : 0), -0.36 + k * 0.62)); }
  const papel = pintada(new THREE.LatheGeometry(pontos, 20), P.ofuroLanternaClara), aro = (y: number): THREE.BufferGeometry => pintada(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 16).translate(0, y, 0), P.ofuroPlaca), fita = pintada(new THREE.BoxGeometry(0.03, 0.24, 0.03).translate(0, -0.52, 0), P.ofuroCordaVermelha); return junto([papel, aro(-0.38), aro(0.28), fita]);
}

export class CenarioDoOfuro {
  readonly grupo = new THREE.Group();
  readonly agua = new AguaDoOfuro(M, [FUNDO_DA_TINA + 0.02, VIDRO - 0.03], 84, { raso: P.ofuroAguaRasa, fundo: P.ofuroAguaFunda, luz: P.ofuroAguaLuz, espuma: P.ofuroEspuma });
  private readonly ceu: THREE.ShaderMaterial;
  private readonly vapor: LoteVivo;
  private readonly balao: LoteVivo;
  private readonly halo: LoteVivo;
  private readonly cor = new THREE.Color();
  private readonly lanternas: ReadonlyArray<readonly [number, number, number, number]>;
  private t = 0;

  constructor() {
    const g = this.grupo, rnd = sorteio(77), pinta = PINTADA(); g.name = 'varanda-do-ofuro'; const tina = fundir(juntarCores(tinaDeHinoki())); g.add(tina, this.agua.grupo);
    // o vidro: quase nada, só os dois riscos de brilho
    const risco = (x: number, l: number): THREE.BufferGeometry => { const s = new THREE.Shape(); s.moveTo(x, 0.25); s.lineTo(x + l, 0.25); s.lineTo(x + l + 1.05, H - 0.2); s.lineTo(x + 1.05, H - 0.2); return new THREE.ShapeGeometry(s); };
    const vidro = por(g, mergeGeometries([risco(-1.75, 0.34), risco(-1.2, 0.1)]), toon(0xffffff, { opacity: 0.1, glow: 0.4 }), 0, 0, VIDRO + 0.01); vidro.renderOrder = 8; vidro.userData.semSombra = true; vidro.name = 'brilho-do-vidro';
    // o céu e a serra
    this.ceu = ceuDoOfuro({ alto: P.ofuroCeuAlto, meio: P.ofuroCeuMeio, baixo: P.ofuroCeuBaixo, sol: P.ofuroSol, nuvem: P.ofuroNuvem }, [-5.4, 5.2]); const c = new THREE.Mesh(new THREE.PlaneGeometry(90, 50).translate(0, 8, 0), this.ceu); c.position.set(0, -0.5, -34); c.renderOrder = -5; c.userData.semSombra = true; g.add(c);
    const serra = (z: number, base: number, alto: number, cor: number, k: number): THREE.BufferGeometry => {
      const s = new THREE.Shape(); s.moveTo(-34, -8); for (let i = 0; i <= 120; i++) { const x = -34 + i * 0.567, y = base + alto * (0.5 + 0.28 * Math.sin(x * 0.19 + k) + 0.17 * Math.sin(x * 0.43 + k * 2.1) + 0.06 * Math.sin(x * 1.3 + k * 5)) + 0.05 * Math.sin(x * 7.1 + k); s.lineTo(x, y); } s.lineTo(34, -8);
      const m = new THREE.ShapeGeometry(s).translate(0, 0, z), p = m.attributes.position, cs = new Float32Array(p.count * 3), a = new THREE.Color(cor), b = new THREE.Color(P.ofuroCeuBaixo), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, Math.min(0.55, Math.max(0, (base + alto * 0.5 - p.getY(i)) * 0.14))); cs.set([q.r, q.g, q.b], i * 3); } m.setAttribute('color', new THREE.BufferAttribute(cs, 3)); m.deleteAttribute('uv'); return m;
    };
    const longe = por(g, mergeGeometries([serra(-30, 2.2, 5.0, P.ofuroSerra1, 0.7), serra(-26, 1.0, 4.4, P.ofuroSerra2, 2.6), serra(-22, -0.4, 3.9, P.ofuroSerra3, 5.1)]), toon(0xffffff, { corPorVertice: true, glow: 0.16 })); longe.userData.semSombra = true; longe.name = 'serra';
    // o deque de cima (tábuas atravessadas), a beira de pedra e o deque de baixo
    const deque = new THREE.Group(), tons = [P.ofuroDeque, P.ofuroDequeClaro, P.ofuroDeque, P.ofuroDequeEscuro]; for (let i = 0; i < 17; i++) tabua(deque, 21, 0.1, 0.375, tons[(i * 3) % 4], (i % 2) * 0.2, CHAO_DE_CIMA - 0.22, -4.2 + i * 0.385); for (let i = 0; i < 8; i++) tabua(deque, 21, 0.1, 0.4, tons[(i * 3 + 1) % 4], 0, CHAO_DE_BAIXO - 0.05, BEIRA + 0.5 + i * 0.41);
    tabua(deque, 21, 0.24, 0.14, P.ofuroDequeEscuro, 0, CHAO_DE_CIMA - 0.34, BEIRA + 0.02); g.add(fundir(juntarCores(deque)));
    const barranco: THREE.BufferGeometry[] = []; for (let i = 0; i < 108; i++) { const fila = i % 4, x = -8.2 + (i >> 2) * 0.62 + (fila % 2) * 0.31 + rnd() * 0.12; barranco.push(geoPedra(0.33 + rnd() * 0.09, i * 1.7, { achata: 0.82, musgo: fila === 3 ? 0.8 : 0.16 + rnd() * 0.3, detalhe: 2 }).translate(x, CHAO_DE_BAIXO + 0.2 + fila * 0.43, BEIRA - 0.02 - fila * 0.05)); }
    for (let i = 0; i < 9; i++) barranco.push(samambaia(i * 3 + 2).scale(0.62, 0.62, 0.62).translate(-9.4 + i * 2.35 + rnd() * 0.5, CHAO_DE_BAIXO, BEIRA + 0.42)); g.add(fundir(new THREE.Group().add(new THREE.Mesh(junto(barranco), pinta))));
    // o verde: moitas atrás do deque, o bambuzal dos dois lados, o bordo e as lanternas de pedra
    const verde: THREE.BufferGeometry[] = []; for (let i = 0; i < 15; i++) verde.push(arbusto(i * 2.3 + 1, [P.leafDark, P.leafMid, P.leafLight]).scale(1.35, 1.15 + rnd() * 0.5, 1).translate(-10.5 + i * 1.5, -0.35, -4.9 - rnd() * 0.5));
    for (const [x, z, s, e] of [[-4.3, -4.6, 1, 1.15], [-6.0, -4.2, 2, 1.25], [-8.2, -4.8, 3, 1.3], [4.7, -4.7, 4, 1.18], [8.6, -4.6, 6, 1.3], [-3.2, -5.6, 7, 1.0], [3.4, -5.8, 8, 1.02]] as const) verde.push(bambu(s).scale(e, e, e).rotateY(s * 1.7).translate(x, -0.4, z));
    verde.push(arvoreDeCopa([P.subidaBordoFundo, P.subidaBordo, P.subidaBordoClaro], 5).scale(1.15, 1.15, 1).translate(6.6, -0.4, -3.6)); for (const x of [-5.5, 5.2]) verde.push(lanternaDePedra().scale(1.25, 1.25, 1.25).translate(x, CHAO_DE_CIMA - 0.17, -2.2)); g.add(this.sombreia(new THREE.Mesh(junto(verde), pinta), 'verde'));
    // a trave das lanternas de papel: dois postes de tora e a viga lá no alto (fora do quadro: só as cordinhas descem)
    const trave = new THREE.Group(); for (const s of [-1, 1]) tora(trave, v3(s * 5.4, CHAO_DE_CIMA - 0.2, -1.9), v3(s * 5.4, 8.6, -1.9), 0.12, P.chaleTora); tora(trave, v3(-6.1, 8.6, -1.9), v3(6.1, 8.6, -1.9), 0.11, P.chaleTora);
    this.lanternas = [-4.55, -3.35, 3.35, 4.55].map((x, i) => [x, 6.05 - (i % 3 ? 0.12 : -0.12), -1.9, i] as const); for (const [x, y] of this.lanternas) por(trave, new THREE.CylinderGeometry(0.012, 0.012, 8.5 - y, 5).translate(0, (8.5 - y) / 2, 0), P.ofuroCordaVermelha, x, y, -1.9);
    g.add(fundir(juntarCores(trave)));
    // o que se deixa perto de um ofurô: a pilha de toalhas no banquinho, os baldinhos, os chinelos
    g.add(fundir(juntarCores(this.miudezas())));
    this.balao = new LoteVivo(lanternaDePapel(), toon(0xffffff, { corPorVertice: true, glow: 0.12 }), 4, { nome: 'lanternas-de-papel', sombra: false }); const quad = new THREE.PlaneGeometry(1, 1); this.halo = new LoteVivo(quad, brilhoEmLote(P.ofuroLanterna, 0.5), 8, { sombra: false, cor: true }); this.vapor = new LoteVivo(quad, brilhoEmLote(P.vaporClaro, 0.12), 16, { sombra: false, cor: true }); this.vapor.malha.renderOrder = 7; g.add(this.balao.malha, this.halo.malha, this.vapor.malha);
    for (const x of [-5.5, 5.2]) { const p = por(g, new THREE.CircleGeometry(1.5, 20).rotateX(-Math.PI / 2), luzNoChao(P.ofuroLanterna, 0.4), x, CHAO_DE_CIMA - 0.155, -2.0); p.userData.semSombra = true; }
    this.quadro(0, () => 0.4, 0);
  }
  private sombreia(m: THREE.Mesh, nome: string): THREE.Mesh { m.name = nome; m.castShadow = m.receiveShadow = true; return m; }
  private miudezas(): THREE.Group {
    const g = new THREE.Group(), y0 = CHAO_DE_CIMA - 0.17, balde = (x: number, y: number, z: number, e: number, giro = 0): void => {
      const b = new THREE.Group(); b.position.set(x, y, z); b.scale.setScalar(e); b.rotation.y = giro; g.add(b); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; tabua(b, 0.118, 0.34, 0.03, [P.hinoki, P.hinokiClaro, P.hinokiEscuro][(i * 5) % 3], Math.sin(a) * 0.255, 0.17, Math.cos(a) * 0.255, [0, a, 0]); }
      for (const q of [0.07, 0.27]) por(b, new THREE.TorusGeometry(0.275, 0.013, 5, 24).rotateX(Math.PI / 2), P.ofuroCobre, 0, q, 0); por(b, new THREE.CylinderGeometry(0.25, 0.25, 0.02, 14), P.ofuroAguaRasa, 0, 0.26, 0); for (const s of [-1, 1]) tabua(b, 0.12, 0.24, 0.035, P.hinokiClaro, s * 0.265, 0.42, 0, [0, Math.PI / 2, 0]); tora(b, v3(-0.3, 0.47, 0), v3(0.3, 0.47, 0), 0.024, P.hinokiEscuro);
    };
    balde(2.75, y0, 1.35, 1.15, 0.4); balde(-2.85, y0, 1.3, 1.0, -0.3); balde(2.35, CHAO_DE_BAIXO, 3.1, 0.95, 0.9);
    // o banquinho com as toalhas enroladas
    const b = new THREE.Group(); b.position.set(-5.35, y0, 0.55); g.add(b); tabua(b, 0.95, 0.07, 0.5, P.hinokiClaro, 0, 0.5, 0); for (const s of [-1, 1]) { tabua(b, 0.07, 0.48, 0.42, P.hinoki, s * 0.36, 0.24, 0); } tabua(b, 0.7, 0.08, 0.05, P.hinokiEscuro, 0, 0.2, 0);
    for (const [x, y, c] of [[-0.24, 0.63, P.boiaCoral], [0, 0.63, P.ofuroCorda], [0.24, 0.63, P.florDaMataAzul], [-0.12, 0.83, P.ofuroCorda], [0.12, 0.83, P.boiaAmarela]] as const) { por(b, new THREE.CapsuleGeometry(0.108, 0.24, 5, 14).rotateX(Math.PI / 2), c, x, y, 0); por(b, new THREE.TorusGeometry(0.055, 0.012, 5, 14), P.ofuroEspuma, x, y, 0.225); }
    // a pedra de entrar com os dois pares de chinelinhos
    por(g, geoPedra(0.75, 31, { achata: 0.3, musgo: 0.2 }), PINTADA(), 5.2, y0 + 0.02, 0.9); for (const [x, z, c] of [[4.98, 1.0, P.boiaCoral], [5.2, 0.98, P.boiaCoral], [5.42, 0.78, P.florDaMataAzul], [5.64, 0.74, P.florDaMataAzul]] as const) { por(g, new THREE.CapsuleGeometry(0.075, 0.16, 4, 12).rotateX(Math.PI / 2).scale(1, 0.3, 1), P.hinokiClaro, x, y0 + 0.29, z); por(g, new THREE.TorusGeometry(0.07, 0.016, 5, 12, Math.PI), c, x, y0 + 0.29, z + 0.05); }
    return g;
  }

  /** `em` é a linha d'água; `aperto` de 0 a 1 engrossa o vapor */
  quadro(dt: number, em: (x: number) => number, agito: number, aperto = 0): void {
    this.t += dt; const t = this.t; this.ceu.uniforms.uTempo.value = t; this.agua.quadro(em, dt, agito); this.balao.limpa(); this.halo.limpa(); this.vapor.limpa();
    for (const [x, y, z, i] of this.lanternas) { const b = Math.sin(t * 0.8 + i * 1.7) * 0.045; this.balao.por(x + b * 0.7, y, z, t * 0.1 + i, 1, 0, b); this.halo.por(x, y, z + 0.3, 0, 2.5, 0, 0, 2.5, 1, this.cor.setScalar(0.34 + Math.sin(t * 2.1 + i * 2.3) * 0.06)); }
    for (const x of [-5.5, 5.2]) this.halo.por(x, 0.8, -1.9, 0, 2.1, 0, 0, 2.1, 1, this.cor.setScalar(0.7));
    for (let i = 0; i < 16; i++) { const k = (t * 0.11 + i * 0.0625 + (i % 3) * 0.02) % 1, x = -1.7 + ((i * 7) % 16) * 0.227 + Math.sin(t * 0.5 + i) * 0.16, s = 0.7 + k * 1.5; this.vapor.por(x, em(x) + 0.1 + k * (1.4 + aperto), -0.7, 0, s, 0, 0, s * 1.15, 1, this.cor.setScalar(Math.sin(k * Math.PI) * (0.5 + aperto * 0.3))); }
    this.balao.fim(); this.halo.fim(); this.vapor.fim();
  }
}
