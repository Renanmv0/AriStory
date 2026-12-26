import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import type { Rocco } from '../../entities/bichos/Rocco';
import type { Josefina } from '../../entities/bichos/Josefina';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { UNIFORME_DA_CABANA } from '../../world/itens';
import { vassouraDeCurling } from '../../world/natal/pistaDeCurling';
import { CURLING, daCabana, daPista, falar, type CurlingNoMundo } from './curlingNoRio';
import {
  BARRA_DA_CASA, FISICA, FORCA_DA_CASA, Gelo, PISTA, Partida, aoBotao, dadoComSemente, escolherLance, forcaDaBarra, posicaoDaBarra, naCasa, pontuar,
  type EventoDoGelo, type JeitoDoCurling, type Lance, type Pedra, type TimeDoCurling,
} from '../../minigames/curling';
import type { EstadoDaGuerra } from './guerraDeNeve';
import { TorcidaNoCurling, type FalaDaTorcida, type ElencoDaTorcida, type ResultadoDoLance, type Torcedor } from './torcidaNoCurling';

/*
 * A PEDRA VIVA E A PARTIDA DE CURLING (`docs/NATAL.md` §5.12; pedido do Renan, 2026-12-15).
 *
 * Na prateleira da cabana, as pedras: "Ver as pedras de curling". Na primeira vez, a CENA: a Josefina conta que ela,
 * o Rocco e o Cookie estavam ensaiando uma coisa; o Rocco chega uivando, a Josefina se recolhe no casco na largada, o
 * Rocco faz o deslize com a pata em cima dela e a solta; ela desliza girando pela pista inteira, ele varre na frente
 * dela feito louco, e ela para EXATAMENTE no botão — a conta é da cena, e não da física (a física de verdade é da
 * partida). Ela põe a cabeça para fora zonza, com as estrelinhas.
 *
 * E logo depois, a PARTIDA: a dupla contra a Cabana (o Rocco lança e varre, a Josefina marca na lousa). Tudo com o E e
 * o manche, para o celular também: o lado do efeito numa pergunta, a mira pelas setas (ou o joystick) com o caminho
 * pontilhado no gelo, a força na barra que vai e volta (a marca é a força da casa), e o E repetido para varrer. O Rocco
 * pensa com o cérebro das regras (`minigames/curling/cerebro.ts`), um tico menos certeiro na tela.
 *
 * O RELÓGIO é um só (`w.onUpdate`), em tempo de jogo: as animações (`animar`), a física e a câmera andam juntas, e o
 * teste acelera (`ritmoDoCurling.vezes`) ou congela (`pausa`) tudo de uma vez.
 */

export interface ElencoDoCurling {
  rocco: Rocco;
  josefina: Josefina;
  deServico: ReadonlySet<Bicho>;
  /** o "estão ocupados" do dia (a guerra de neve, o show): a corrida e as conversas soltas param */
  ocupado: EstadoDaGuerra;
  corrida(ligada: boolean): void;
  /** a torcida que vem para a partida (as irmãs, o Gatito e o Walter; `torcidaNoCurling.ts`) */
  torcida?: ElencoDaTorcida;
}

/** o ritmo do curling (o teste acelera e congela) */
export const ritmoDoCurling = { vezes: 1, pausa: false };
export const MEMORIA_DA_PEDRA_VIVA = 'natal:dia:curling:pedra-viva';
export const MEMORIA_DO_CURLING = 'natal:dia:curling:campeoes';
/** o prêmio da primeira vitória: o uniforme da Cabana (a flag é dele, e não da memória: quem já ganhou antes do prêmio existir ganha na próxima vitória) */
export const FLAG_DO_UNIFORME_DA_CABANA = 'natal:2026:uniforme-da-cabana';
/** o Rocco na tela erra um tico mais que o das regras: quem joga não faz conta, só mira, e ganha pela barra */
export const JEITO_DO_ROCCO_NA_TELA: JeitoDoCurling = { erroMira: 0.016, erroForca: 0.065, varre: true };

type Quem = 'jogador' | 'parceiro';
type V3 = THREE.Vector3;
const suave = (k: number): number => k * k * (3 - 2 * k);
const sai = (k: number): number => 1 - (1 - k) * (1 - k);

export function montarJogoDeCurling(w: WorldBuilder, mundo: CurlingNoMundo, elenco: ElencoDoCurling): void {
  const g0 = w.game;
  const A = ARI.name, R = RENAN.name, J = 'Josefina', RO = 'Rocco';
  const { pedras, placar, cabana } = mundo;
  const { rocco, josefina } = elenco;
  const torcida = elenco.torcida ? new TorcidaNoCurling(w, elenco.torcida, daPista) : null;
  /** a pedra que a torcida segue com a cabeça (no lance; `null` entre um e outro) */
  let seguindo: { x: number; s: number } | null = null;
  /** um ponto da pista no mundo, com altura */
  const V = (x: number, s: number, y = 0): V3 => {
    const p = daPista(x, s);
    return new THREE.Vector3(p.x, y, p.z);
  };
  /** e o contrário: um ponto do mundo no quadro da pista */
  const naPista = (p: { x: number; z: number }): { x: number; s: number } => ({ x: CURLING.cx - p.x, s: p.z - CURLING.z0 });
  /** o giro (no mundo) de quem olha de `de` para `para` */
  const virar = (de: { x: number; z: number }, para: { x: number; z: number }): number => Math.atan2(para.x - de.x, para.z - de.z);

  // ============================================================ o relógio
  interface Anim { t: number; dur: number; fn: (k: number) => void; pronto: () => void }
  const anims: Anim[] = [];
  const quadro = new Set<(dt: number) => void>();
  let tocando = false;
  let marco = '';
  let tempo = 0;
  const animar = (dur: number, fn: (k: number) => void = () => {}): Promise<void> => new Promise<void>((pronto) => {
    fn(0);
    anims.push({ t: 0, dur: Math.max(1e-3, dur), fn, pronto });
  });
  const esperar = (s: number): Promise<void> => animar(s);
  /** um trabalho de todo quadro que acaba quando `fn` devolve `true` */
  const ate = (fn: (dt: number) => boolean): Promise<void> => new Promise<void>((pronto) => {
    const job = (dt: number): void => {
      if (fn(dt)) {
        quadro.delete(job);
        pronto();
      }
    };
    quadro.add(job);
  });

  // ============================================================ a câmera (deslizando para o alvo)
  const cam = {
    de: new THREE.Vector3(), para: new THREE.Vector3(), fov: 50,
    alvoDe: new THREE.Vector3(), alvoPara: new THREE.Vector3(), alvoFov: 50,
    rapidez: 3, pronta: false, ligada: false,
  };
  const mirar = (de: V3, para: V3, fov = 50, corte = false, rapidez = 3): void => {
    cam.alvoDe.copy(de);
    cam.alvoPara.copy(para);
    cam.alvoFov = fov;
    cam.rapidez = rapidez;
    cam.ligada = true;
    if (corte || !cam.pronta) {
      cam.de.copy(de);
      cam.para.copy(para);
      cam.fov = fov;
      cam.pronta = true;
    }
  };
  let plano = '';
  const aplicarCamera = (dt: number): void => {
    if (!cam.ligada) return;
    const k = 1 - Math.exp(-dt * cam.rapidez);
    cam.de.lerp(cam.alvoDe, k);
    cam.para.lerp(cam.alvoPara, k);
    cam.fov += (cam.alvoFov - cam.fov) * k;
    g0.setCameraOmbro(cam.de, cam.para, cam.fov);
  };

  // ============================================================ a dupla (montada em âncoras que a cena anda)
  const ancoras: Record<Quem, THREE.Object3D> = { jogador: new THREE.Object3D(), parceiro: new THREE.Object3D() };
  ancoras.jogador.name = 'curling:ancora-jogador';
  ancoras.parceiro.name = 'curling:ancora-parceiro';
  w.root.add(ancoras.jogador, ancoras.parceiro);
  const porNaPista = (quem: Quem, x: number, s: number, giro = 0): void => {
    const p = daPista(x, s);
    ancoras[quem].position.set(p.x, 0, p.z);
    ancoras[quem].rotation.y = giro;
  };
  const ondeNaPista = (quem: Quem): { x: number; s: number } => naPista(ancoras[quem].position);
  const outro = (q: Quem): Quem => (q === 'jogador' ? 'parceiro' : 'jogador');
  const nomeDe = (q: Quem): string => (q === 'jogador' ? g0.playerName() : g0.companionName());

  // ============================================================ as vassouras (a escova no gelo, o cabo nas mãos)
  interface Vassoura {
    g: THREE.Group;
    pivo: THREE.Object3D;
    /** onde está a escova agora (mundo), e de quem são as mãos */
    escova: V3;
    maos: () => V3 | null;
  }
  const maosDoRocco = new THREE.Vector3();
  const novaVassoura = (time: 'dupla' | 'cabana', maos: () => V3 | null): Vassoura => {
    const g = vassouraDeCurling(time, 1.22, 0.7);
    g.visible = false;
    w.add(g);
    return { g, pivo: g.getObjectByName('cabo-da-vassoura')!, escova: new THREE.Vector3(), maos };
  };
  let quemVarre: Quem = 'parceiro';
  const vassouraDaDupla = novaVassoura('dupla', () => (tocando ? g0.maosDe(quemVarre) : null));
  const vassouraDoRocco = novaVassoura('cabana', () => rocco.maoDaBola.getWorldPosition(maosDoRocco));
  const posarVassoura = (v: Vassoura): void => {
    if (!v.g.visible) return;
    const maos = v.maos();
    if (!maos) return;
    v.g.position.set(v.escova.x, 0, v.escova.z);
    const dx = maos.x - v.escova.x, dz = maos.z - v.escova.z;
    v.g.rotation.y = Math.atan2(-dx, -dz);
    v.pivo.rotation.x = -Math.atan2(Math.hypot(dx, dz), Math.max(0.05, maos.y - 0.068));
  };

  // ============================================================ as estrelinhas da tontura
  const estrelas = new THREE.Group();
  estrelas.name = 'curling:estrelinhas';
  {
    const forma = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 ? 0.032 : 0.075;
      if (i === 0) forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.018, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 });
    geo.center();
    for (let i = 0; i < 3; i++) {
      const e = new THREE.Mesh(geo, toon(P.estrelaDeTontura, { glow: 0.6 }));
      e.userData.semSombra = true;
      estrelas.add(e);
    }
  }
  estrelas.visible = false;
  w.add(estrelas);
  let tontura = 0;
  const posarEstrelas = (): void => {
    estrelas.visible = tontura > 0.02;
    if (!estrelas.visible) return;
    const p = josefina.group.position;
    const frente = josefina.group.rotation.y;
    estrelas.position.set(p.x + Math.sin(frente) * 0.3, p.y + 0.52, p.z + Math.cos(frente) * 0.3);
    for (const [i, e] of estrelas.children.entries()) {
      const a = tempo * 3.2 + (i / 3) * Math.PI * 2;
      e.position.set(Math.cos(a) * 0.2, Math.sin(tempo * 6 + i) * 0.025, Math.sin(a) * 0.2);
      e.rotation.set(0.3, tempo * 4 + i, 0);
      e.scale.setScalar(tontura);
    }
  };

  // ============================================================ a mira no gelo e os anéis de quem pontua
  const N_PONTOS = 46;
  const pontos = new THREE.InstancedMesh(new THREE.CircleGeometry(0.045, 10).rotateX(-Math.PI / 2), flat(P.miraDoCurling, 0.9), N_PONTOS);
  pontos.name = 'curling:mira';
  pontos.frustumCulled = false;
  pontos.renderOrder = 20;
  pontos.visible = false;
  w.root.add(pontos);
  const aneis = new THREE.InstancedMesh(new THREE.RingGeometry(0.19, 0.235, 28).rotateX(-Math.PI / 2), flat(P.anelDaPedraQuePontua, 0.9), 8);
  aneis.name = 'curling:aneis';
  aneis.frustumCulled = false;
  aneis.renderOrder = 20;
  aneis.count = 0;
  w.root.add(aneis);
  const mtx = new THREE.Matrix4();
  const desenharMira = (mira: number, giro: 1 | 0 | -1): void => {
    // o caminho de uma pedra com a força da casa, sozinha no gelo e sem varrer: até um pouco antes da casa
    const g = new Gelo();
    g.lancar('nos', 0, { mira, forca: FORCA_DA_CASA, giro });
    const lugares: Array<{ x: number; s: number }> = [];
    let ultimo = -1;
    g.ateParar(12, (gg) => {
      const p = gg.pedras[0];
      if (p.s - ultimo >= 0.33 && p.s < PISTA.botao - 1.2) {
        lugares.push({ x: p.x, s: p.s });
        ultimo = p.s;
      }
    }, 1 / 60);
    const n = Math.min(N_PONTOS, lugares.length);
    for (let i = 0; i < n; i++) {
      const q = daPista(lugares[i].x, lugares[i].s);
      const esc = 1 - (i / N_PONTOS) * 0.55;
      mtx.makeScale(esc, 1, esc).setPosition(q.x, 0.035, q.z);
      pontos.setMatrixAt(i, mtx);
    }
    pontos.count = n;
    pontos.instanceMatrix.needsUpdate = true;
    pontos.visible = true;
  };
  const marcarQuemPontua = (gelo: Gelo | null): void => {
    aneis.count = 0;
    if (!gelo) return;
    const conta = pontuar(gelo.pedras);
    if (!conta.time) return;
    const ordem = gelo.pedras.filter(naCasa).sort((a, b) => aoBotao(a) - aoBotao(b)).slice(0, conta.pontos);
    for (const [i, p] of ordem.entries()) {
      const q = daPista(p.x, p.s);
      mtx.makeTranslation(q.x, 0.03, q.z);
      aneis.setMatrixAt(i, mtx);
    }
    aneis.count = ordem.length;
    aneis.instanceMatrix.needsUpdate = true;
  };

  // ============================================================ as pedras do jogo no mundo
  const idxDe = (p: { time: TimeDoCurling; n: number }): number => (p.time === 'nos' ? p.n : 4 + p.n);
  /** onde cada pedra espera a vez: as da dupla à esquerda da largada, as da Cabana à direita */
  const pedrasEsperando = (): void => {
    for (let i = 0; i < 8; i++) {
      const lado = i < 4 ? -1 : 1;
      const n = i % 4;
      const q = daPista(lado * (1.7 + 0.34 * (n % 2)), -0.78 - 0.36 * Math.floor(n / 2));
      pedras.por(i, q.x, q.z, 0);
    }
  };
  const desenharPedras = (gelo: Gelo): void => {
    for (const p of gelo.pedras) {
      const i = idxDe(p);
      if (p.fora) {
        pedras.esconder(i);
        continue;
      }
      const q = daPista(p.x, p.s);
      pedras.por(i, q.x, q.z, -p.angulo);
    }
  };

  // ============================================================ o som da pedra andando
  let proximoRonco = 0, proximaVarrida = 0;
  const soarPedras = (dt: number, andando: boolean, varrendo: number): void => {
    proximoRonco -= dt;
    proximaVarrida -= dt;
    if (andando && proximoRonco <= 0) {
      g0.som('pedraDeslizando');
      proximoRonco = 0.42;
    }
    if (varrendo > 0.08 && proximaVarrida <= 0) {
      g0.som('varrer');
      proximaVarrida = 0.2 - 0.09 * varrendo;
    }
  };
  const somDasBatidas = (eventos: EventoDoGelo[]): void => {
    let forte = 0;
    for (const e of eventos) if (e.tipo === 'batida') forte = Math.max(forte, e.forca);
    if (forte > 0.15) g0.som('pedraBatendo');
  };

  // ============================================================ o relógio de todo quadro
  w.onUpdate((dtReal) => {
    // as vassouras e as estrelinhas seguem quem as segura mesmo parado (as mãos respiram)
    if (!tocando) return;
    if (ritmoDoCurling.pausa) {
      aplicarCamera(0);
      return;
    }
    const dt = Math.min(0.1, dtReal) * ritmoDoCurling.vezes;
    tempo += dt;
    for (const a of [...anims]) {
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      a.fn(k);
      if (k >= 1) {
        anims.splice(anims.indexOf(a), 1);
        a.pronto();
      }
    }
    for (const job of [...quadro]) job(dt);
    torcida?.update(dt, seguindo);
    if (josefina.noCasco) josefina.noCasco.tempo = tempo;
    posarVassoura(vassouraDaDupla);
    posarVassoura(vassouraDoRocco);
    posarEstrelas();
    aplicarCamera(dt);
  });

  // ============================================================ guardar e devolver o mundo
  interface Guardado { b: Bicho; pos: V3; giro: number; visivel: boolean }
  let guardados: Guardado[] = [];
  const comecar = async (g: GameAPI): Promise<void> => {
    elenco.ocupado.ativa = true;
    g.lockPlayer(true);
    g.bloquearTroca(true);
    const soltas = w.root.userData.bolinhasDeNeve as { ocupado?: () => boolean } | undefined;
    for (let i = 0; i < 60 && soltas?.ocupado?.(); i++) await g.wait(0.1);
    guardados = [rocco, josefina].map((b) => ({ b, pos: b.group.position.clone(), giro: b.group.rotation.y, visivel: b.group.visible }));
    elenco.corrida(false);
    rocco.entrarEmServico();
    josefina.entrarEmServico();
    tocando = true;
    cam.pronta = false;
    anims.length = 0;
    quadro.clear();
  };
  const terminar = async (g: GameAPI, ondeSoltar: { eu: { x: number; z: number }; ele: { x: number; z: number }; giro: number }): Promise<void> => {
    anims.length = 0;
    quadro.clear();
    pontos.visible = false;
    aneis.count = 0;
    vassouraDaDupla.g.visible = false;
    vassouraDoRocco.g.visible = false;
    tontura = 0;
    estrelas.visible = false;
    g.showCharge(null);
    g.showPlacar(null);
    g.curlingNaCena('jogador', null);
    g.curlingNaCena('parceiro', null);
    rocco.noCurling = null;
    josefina.noCasco = null;
    cabana.porDentro(false);
    torcida?.ir();
    seguindo = null;
    for (let i = 0; i < pedras.quantas; i++) mundo.guardar(i);
    for (const { b, pos, giro, visivel } of guardados) {
      b.group.position.copy(pos);
      b.group.rotation.y = giro;
      b.group.visible = visivel;
      b.pararDeEncarar();
      if (elenco.deServico.has(b)) b.entrarEmServico();
      else b.voltarAPassear();
    }
    elenco.corrida(true);
    tocando = false;
    cam.ligada = false;
    g.setCameraOmbro(null);
    g.releasePlayer(ondeSoltar.eu.x, ondeSoltar.eu.z, ondeSoltar.giro);
    g.releaseCompanion(ondeSoltar.ele.x, ondeSoltar.ele.z, ondeSoltar.giro);
    g.freeCompanion();
    g.bloquearTroca(false);
    elenco.ocupado.ativa = false;
    await g.wait(0.2);
    await g.escurecerTela(false);
    g.lockPlayer(false);
  };

  // ============================================================ A PEDRA VIVA (a cena da primeira vez)
  const naJosefina = (x: number, s: number, giro = 0): void => {
    const q = daPista(x, s);
    josefina.group.position.set(q.x, 0, q.z);
    josefina.group.rotation.y = giro;
  };
  const noRocco = (x: number, s: number, giro = 0): void => {
    const q = daPista(x, s);
    rocco.group.position.set(q.x, 0, q.z);
    rocco.group.rotation.y = giro;
  };
  /** onde a Josefina está agora no quadro da pista (o teste confere o botão) */
  const josefinaNaPista = (): { x: number; s: number } => naPista(josefina.group.position);

  const aPedraViva = async (g: GameAPI): Promise<void> => {
    // ---------------- 1. dentro da cabana: a Josefina chega da porta
    await g.escurecerTela(true);
    cabana.porDentro(true);
    // a dupla à esquerda, a Josefina à direita, a prateleira das pedras atrás; a câmera do lado da porta
    const eu = daCabana(-1.1, 0.05), ele = daCabana(-0.4, -0.25), jo = daCabana(0.7, -0.1);
    ancoras.jogador.position.set(eu.x, 0, eu.z);
    ancoras.parceiro.position.set(ele.x, 0, ele.z);
    ancoras.jogador.rotation.y = virar(eu, jo);
    ancoras.parceiro.rotation.y = virar(ele, jo);
    g.ridePlayer(ancoras.jogador, new THREE.Vector3(), 1, 0);
    g.rideCompanion(ancoras.parceiro, new THREE.Vector3(), 1, 0);
    josefina.group.position.set(jo.x, 0, jo.z);
    josefina.group.rotation.y = virar(jo, { x: (eu.x + ele.x) / 2, z: (eu.z + ele.z) / 2 });
    const cDe = daCabana(0.15, 1.75), cPara = daCabana(-0.15, -0.45);
    mirar(new THREE.Vector3(cDe.x, 2.2, cDe.z), new THREE.Vector3(cPara.x, 0.5, cPara.z), 60, true);
    plano = 'cabana';
    marco = 'cabana';
    await esperar(0.3);
    await g.escurecerTela(false);
    await falar(g, [
      [J, 'Ah, vocês acharam a nossa cabana! Entrem, entrem, que lá fora tá um gelo.'],
      [A, 'Josefina! Foi você que construiu isso tudo?'],
      [J, 'Eu, o Rocco e o Cookie. O Cookie carregou os troncos na tromba, o Rocco serrou… e as plantinhas, claro, são minhas.'],
      [R, 'E essas pedras redondas com alça?'],
      [J, 'São pedras de curling. A gente tava ensaiando uma coisinha pra hoje, sabe… quer ver?'],
      [J, 'ROCCOOO! Eles chegaram!'],
    ]);
    g.som('uivo');
    await esperar(1.1);

    // ---------------- 2. na largada: o Rocco, a Josefina e a dupla de plateia
    await g.escurecerTela(true);
    cabana.porDentro(false);
    // a dupla de plateia DENTRO da pista, encostada no banco de neve (o banco vai de 2,14 a 2,70 do meio)
    porNaPista('jogador', -1.6, 0.25, virar(V(-1.6, 0.25), V(0, 4)));
    porNaPista('parceiro', -1.75, 1.2, virar(V(-1.75, 1.2), V(0, 4)));
    naJosefina(0, 0.3, 0);
    noRocco(0.95, -0.35, virar(V(0.95, -0.35), V(0, 0.3)));
    vassouraDoRocco.g.visible = true;
    vassouraDoRocco.escova.copy(V(1.25, -0.05));
    rocco.noCurling = { lanca: 0, varre: 0, forca: 0 };
    josefina.noCasco = { recolhe: 0, giro: 0, tonta: 0, tempo: 0 };
    mirar(V(-3.6, -3.6, 3.0), V(0, 2.2, 0.4), 50, true);
    marco = 'largada';
    await esperar(0.3);
    await g.escurecerTela(false);
    rocco.acenar(1.6);
    await falar(g, [
      [RO, 'Até que enfim, plateia! Eu já tava ensaiando pra árvore de Natal.'],
      [J, 'Prontos? Tentativa número quarenta e oito.'],
      [RO, 'A quarenta e sete deu QUASE. Hoje dá.'],
      [A, 'Espera… cadê a pedra?'],
      [J, 'Hoje a pedra sou eu.'],
    ]);

    // ---------------- 3. ela se recolhe; ele agacha com a pata no casco
    marco = 'recolhe';
    g.som('ploc');
    await animar(0.9, (k) => { josefina.noCasco!.recolhe = suave(k); });
    // ele vem para trás dela, no apoio, e agacha
    const rDe = naPista(rocco.group.position);
    await animar(0.7, (k) => {
      const e = suave(k);
      noRocco(rDe.x + (0 - rDe.x) * e, rDe.s + (-0.55 - rDe.s) * e, 0);
      vassouraDoRocco.escova.copy(V(0.55 - 0.3 * e, -0.2 + 0.3 * e));
    });
    g.som('rufar');
    mirar(V(1.4, -2.8, 1.55), V(0, 2.5, 0.3), 50, false, 2.4);
    marco = 'agacha';
    await animar(0.9, (k) => { rocco.noCurling!.lanca = suave(k); vassouraDoRocco.escova.copy(V(0.55, -0.8)); });
    // a pata dele no casco: mede onde a pata ficou e põe o casco embaixo dela
    rocco.group.updateMatrixWorld(true);
    const pata = naPista(rocco.maoDaBola.getWorldPosition(new THREE.Vector3()));
    const roccoAgora = naPista(rocco.group.position);
    const frente = Math.max(0.35, Math.min(1.2, pata.s - roccoAgora.s));

    // ---------------- 4. o deslize e o lançamento
    marco = 'desliza';
    const s0 = josefinaNaPista().s;
    await animar(1.05, (k) => {
      const e = suave(k);
      const s = s0 + (PISTA.solta - s0) * e;
      naJosefina(0, s, 0);
      josefina.noCasco!.giro = -e * 0.8;
      noRocco(0, s - frente, 0);
      vassouraDoRocco.escova.copy(V(0.6, s - frente - 0.25));
    });
    marco = 'solta';
    // ela desliza girando até o botão: a conta é da cena, e acaba EXATAMENTE nele
    const T = 6.4;
    const D = PISTA.botao - PISTA.solta;
    const caminho = (u: number): { x: number; s: number } => ({
      x: -1.6 * u * Math.pow(1 - u, 1.3),
      s: PISTA.solta + D * (1 - (1 - u) * (1 - u)),
    });
    let ultimoRonco = 0;
    rocco.comemorar(0.1);
    await animar(T, (k) => {
      const u = k;
      const c = caminho(u);
      const dir = caminho(Math.min(1, u + 0.01));
      naJosefina(c.x, c.s, 0);
      josefina.noCasco!.giro = -0.8 - 3 * Math.PI * sai(u);
      // ele levanta do deslize e corre do lado dela varrendo, até perto da casa
      const levanta = Math.min(1, u * 9);
      rocco.noCurling!.lanca = 1 - suave(levanta);
      const varrendo = u < 0.82 ? suave(levanta) : Math.max(0, 1 - (u - 0.82) * 9);
      rocco.noCurling!.varre = varrendo;
      rocco.noCurling!.forca = 1;
      const lado = 0.78;
      const rS = Math.min(c.s + 0.42, PISTA.botao - 1.6 + 0.6 * varrendo);
      if (u < 0.82) noRocco(c.x + lado, rS - 0.55, Math.atan2(-(dir.x - c.x), dir.s - c.s + 1e-6));
      // a escova na frente dela, de um lado para o outro
      vassouraDoRocco.escova.copy(V(c.x + Math.sin(tempo * 15) * 0.14, c.s + 0.4));
      if (u < 0.85 && tempo - ultimoRonco > 0.4) { g.som('pedraDeslizando'); ultimoRonco = tempo; }
      if (varrendo > 0.3 && Math.floor(tempo * 7) !== Math.floor((tempo - 0.03) * 7)) g.som('varrer');
      // a câmera: atrás dela, e, chegando, de cima da casa
      const atras = V(c.x - 0.2, c.s - 3.6, 2.1), naFrente = V(c.x, c.s + 4, 0.2);
      const casaDe = V(0, PISTA.botao - 4.6, 5.6), casaPara = V(0, PISTA.botao + 0.3, 0);
      const m = suave(Math.max(0, Math.min(1, (u - 0.55) / 0.3)));
      mirar(atras.lerp(casaDe, m), naFrente.lerp(casaPara, m), 50, false, 6);
      if (u > 0.3 && u < 0.32) g.toast(`${RO}: “VARRE! VARRE! VAAARRE!”`, '🧹');
    });
    naJosefina(0, PISTA.botao, 0);
    marco = 'botao';
    g.som('acertou');
    rocco.noCurling!.varre = 0;
    rocco.comemorar(2.4);
    await esperar(0.9);

    // ---------------- 5. ela põe a cabeça para fora, zonza
    marco = 'tonta';
    // o casco para de girar virado para onde a dupla vai estar: o giro de dentro passa para o grupo (o mesmo ângulo
    // no mundo), e o grupo vira devagar, para as estrelinhas rodarem em volta da cabeça
    const giroDe = Math.atan2(Math.sin(josefina.noCasco!.giro), Math.cos(josefina.noCasco!.giro));
    josefina.noCasco!.giro = 0;
    const giroPara = virar(V(0, PISTA.botao), V(-1.55, 16.9));
    let falta = giroPara - giroDe;
    falta = Math.atan2(Math.sin(falta), Math.cos(falta));
    naJosefina(0, PISTA.botao, giroDe);
    mirar(V(-1.95, PISTA.botao - 0.55, 0.95), V(0, PISTA.botao, 0.32), 42, false, 2.2);
    await animar(1.4, (k) => {
      josefina.group.rotation.y = giroDe + falta * suave(Math.min(1, k * 1.3));
      josefina.noCasco!.recolhe = 1 - suave(k);
      josefina.noCasco!.tonta = suave(Math.min(1, k * 1.5));
      tontura = suave(Math.min(1, k * 2));
    });
    await esperar(0.6);

    // ---------------- 6. a dupla corre até a casa (um corte), e a conversa
    await g.escurecerTela(true);
    porNaPista('jogador', -1.55, 16.35, virar(V(-1.55, 16.35), V(0, PISTA.botao)));
    porNaPista('parceiro', -1.6, 17.4, virar(V(-1.6, 17.4), V(0, PISTA.botao)));
    noRocco(1.05, 16.3, virar(V(1.05, 16.3), V(0, PISTA.botao)));
    rocco.noCurling = null;
    vassouraDoRocco.escova.copy(V(1.45, 16.5));
    naJosefina(0, PISTA.botao, virar(V(0, PISTA.botao), V(-1.55, 16.9)));
    josefina.noCasco!.giro = 0;
    mirar(V(-0.6, PISTA.botao + 3.6, 1.8), V(-0.9, PISTA.botao - 0.3, 0.35), 50, true);
    marco = 'conversa';
    await esperar(0.25);
    await g.escurecerTela(false);
    await falar(g, [
      [J, 'Tcharam… no botão.'],
      [A, 'NO MEIO! Exatamente no meio!'],
      [R, 'Peraí… ELA era a pedra?!'],
      [RO, 'Quarenta e oito tentativas. A gente chama de "tartaruga-bala".'],
      [J, 'Eu prefiro "pedra viva". E só fiquei um pouquinho tonta.'],
      [RO, 'O Cookie não veio porque disse que alguém tinha que ficar de olho na roda gigante… e que ele não cabe no casco.'],
      [J, 'Agora é a vez de vocês. Com as pedras de granito, viu? Ninguém joga ninguém.'],
      [RO, 'A dupla contra a Cabana. Topam?'],
    ]);
    tontura = 0;
    josefina.noCasco = null;
    if (!g.flag(MEMORIA_DA_PEDRA_VIVA)) {
      g.setFlag(MEMORIA_DA_PEDRA_VIVA);
      g.unlock({
        id: MEMORIA_DA_PEDRA_VIVA, title: 'A pedra viva', place: 'Parque Villa Lobos', icon: '🥌',
        note: 'No dia de Natal o rio atrás da clareira congelou, e a Josefina mostrou a cabana que construiu com o Rocco e o Cookie na beira dele. O ensaio secreto: ela se recolheu no casco, o Rocco a lançou como pedra de curling, varreu feito louco… e ela parou bem no botão. Tontinha.',
      });
    }
  };

  // ============================================================ a torcida na tela
  const NOME_DO_TORCEDOR: Record<string, Torcedor> = { Luna: 'luna', Sol: 'sol', Estrella: 'estrella', Gatito: 'gatito', Walter: 'walter' };
  /** a câmera na torcida: em quem fala (de perto, um tico de lado) ou nos cinco juntos */
  const olharATorcida = (quem: Torcedor | null, corte = false): void => {
    if (!torcida) return;
    if (!quem) {
      mirar(V(0, 17.2, 2.3), V(0, 22.3, 0.85), 54, corte, 2.4);
      return;
    }
    const l = torcida.lugar(quem);
    // (o Walter é baixinho e está de perfil: a câmera um tico mais alta mostra a bandeja com as canecas)
    if (quem === 'walter') mirar(V(l.x * 0.45, 19.6, 1.9), V(l.x, l.s, 0.45), 46, corte, 2.6);
    else mirar(V(l.x * 0.55, 19.1, 1.55), V(l.x, l.s, 0.85), 50, corte, 2.6);
  };
  /** as falas com a câmera em quem fala (quem não é da torcida fala com a câmera nos cinco) */
  const falarNaTorcida = async (g: GameAPI, falas: ReadonlyArray<FalaDaTorcida>): Promise<void> => {
    for (const [quem, texto, gesto] of falas) {
      olharATorcida(NOME_DO_TORCEDOR[quem] ?? null);
      // o Walter não fala: o balão é o latido dele, e o corpo diz o resto (os trancos de cabeça e o gesto)
      if (quem === 'Walter' && torcida) torcida.latir(texto, gesto);
      await falar(g, [[quem, texto]]);
    }
  };

  // ============================================================ A PARTIDA
  let partida: Partida | null = null;
  let fase = '';
  let barra = 0;
  let varrida = 0;

  /** onde cada um espera, entre um lance e outro */
  const arrumarParaOLance = (quemLanca: Quem | 'rocco'): void => {
    const lancador = quemLanca === 'rocco' ? null : quemLanca;
    for (const q of ['jogador', 'parceiro'] as const) {
      if (q === lancador) porNaPista(q, 0, -0.45, 0);
      else if (lancador) porNaPista(q, -0.95, 0.85, 0);
      else porNaPista(q, q === 'jogador' ? -1.6 : -1.75, q === 'jogador' ? 0.35 : 1.3, virar(V(-1.7, 1), V(0, 6)));
      g0.curlingNaCena(q, null);
    }
    if (quemLanca === 'rocco') {
      noRocco(0, -0.55, 0);
      rocco.noCurling = { lanca: 0, varre: 0, forca: 0 };
      vassouraDoRocco.escova.copy(V(0.55, -0.85));
      vassouraDoRocco.g.visible = true;
      vassouraDaDupla.g.visible = false;
    } else {
      noRocco(2.95, 0.6, virar(V(2.95, 0.6), V(0, 8)));
      rocco.noCurling = null;
      vassouraDoRocco.escova.copy(V(3.3, 0.85));
      vassouraDoRocco.g.visible = true;
      quemVarre = outro(lancador!);
      const sw = ondeNaPista(quemVarre);
      vassouraDaDupla.escova.copy(V(sw.x - 0.3, sw.s + 0.4));
      vassouraDaDupla.g.visible = true;
    }
    // a Josefina, de capitã da Cabana, do lado da casa (e da lousa)
    naJosefina(-3.25, 16.1, virar(V(-3.25, 16.1), V(0, PISTA.botao)));
  };

  const escreverPlacar = (): void => {
    if (!partida) return;
    const nos: number[] = [], eles: number[] = [];
    for (const c of partida.historico) {
      nos.push(c.time === 'nos' ? c.pontos : 0);
      eles.push(c.time === 'eles' ? c.pontos : 0);
    }
    placar.escrever({ nos, eles, end: partida.end, nomeNos: `${ARI.name} e ${RENAN.name}`, nomeEles: 'Cabana', ends: Math.max(2, partida.historico.length) });
    g0.showPlacar({ eu: `${ARI.name} e ${RENAN.name}`, ele: 'Cabana', meus: partida.placar.nos, dele: partida.placar.eles });
  };

  /** o lance de quem: a câmera, o deslize, a física até tudo parar */
  const jogarOLance = async (g: GameAPI, lance: Lance, quem: Quem | 'rocco', varrerDoRocco: number): Promise<Pedra> => {
    const p = partida!;
    const vez = p.vez()!;
    const i = idxDe(vez);
    // a pedra na frente de quem lança
    const q0 = daPista(0, 0.3);
    pedras.por(i, q0.x, q0.z, 0);
    torcida?.novoLance();
    // quantas pedras do outro time estão em jogo (a torcida conta quem tirou quem)
    const doOutro = (): number => p.gelo.pedras.filter((x) => x.time !== vez.time && !x.fora).length;
    const outrasAntes = doOutro();
    // agacha
    if (quem === 'rocco') {
      mirar(V(2.05, 2.9, 1.6), V(-0.25, -0.15, 0.45), 52, false, 3);
      await animar(0.7, (k) => { rocco.noCurling!.lanca = suave(k); });
    } else {
      // de frente e de lado, para ver quem agacha e desliza (a mira de cima deixava quem lança fora do quadro)
      mirar(V(2.05, 2.9, 1.6), V(-0.25, -0.15, 0.45), 52, false, 3);
      g.curlingNaCena(quem, 'lancar');
      await esperar(0.7);
    }
    // a mão de quem lança: o deslize leva a pedra embaixo dela
    let maoS = 0.75;
    let maoX = 0;
    if (quem === 'rocco') {
      rocco.group.updateMatrixWorld(true);
      const m = naPista(rocco.maoDaBola.getWorldPosition(new THREE.Vector3()));
      const r = naPista(rocco.group.position);
      maoS = m.s - r.s;
      maoX = m.x - r.x;
    } else {
      const m = naPista(g.maosDe(quem, true));
      const a = ondeNaPista(quem);
      maoS = m.s - a.s;
      maoX = m.x - a.x;
    }
    maoS = Math.max(0.3, Math.min(1.1, maoS));
    maoX = Math.max(-0.3, Math.min(0.3, maoX));
    fase = 'desliza';
    await animar(0.95, (k) => {
      const e = suave(k);
      const s = 0.3 + (PISTA.solta - 0.3) * e;
      const q = daPista(0, s);
      pedras.por(i, q.x, q.z, 0);
      if (quem === 'rocco') {
        noRocco(-maoX, s - maoS, 0);
        vassouraDoRocco.escova.copy(V(0.5 - maoX, s - maoS - 0.3));
      } else porNaPista(quem, -maoX, s - maoS, 0);
      if (k > 0.2 && proximoRonco <= 0) { g.som('pedraDeslizando'); proximoRonco = 0.42; }
    });
    // solta
    const pedra = p.lancar(lance);
    pedra.varrer = quem === 'rocco' ? varrerDoRocco : 0;
    const iPedra = p.gelo.pedras.indexOf(pedra);
    let saiuPor: ResultadoDoLance['fora'] = null;
    fase = 'viagem';
    varrida = 0;
    const doLancador = quem === 'rocco' ? naPista(rocco.group.position) : ondeNaPista(quem);
    const varre: Quem | 'rocco' | null = quem === 'rocco' ? (varrerDoRocco > 0 ? 'rocco' : null) : outro(quem);
    if (quem !== 'rocco') {
      g.toast(p.lancadas.nos <= 1 ? `Ficando curta? Toque o E para ${nomeDe(outro(quem))} varrer: ela vai mais longe e mais reta!` : 'Ficando curta? E para varrer!', '🧹');
    } else if (varrerDoRocco > 0) g.toast(`${J}: “Varre, Rocco! Varre!”`, '🐢');
    let tLancado = 0;
    let parado = 0;
    await ate((dt) => {
      tLancado += dt;
      // quem lançou desliza mais um tico e levanta
      const solto = Math.min(1, tLancado / 0.8);
      if (quem === 'rocco') {
        if (varre !== 'rocco') {
          rocco.noCurling!.lanca = 1 - suave(solto);
          noRocco(doLancador.x, doLancador.s + 0.35 * sai(solto), 0);
          vassouraDoRocco.escova.copy(V(doLancador.x + 0.5, doLancador.s + 0.35 * sai(solto) - 0.2));
        }
      } else {
        porNaPista(quem, doLancador.x, doLancador.s + 0.35 * sai(solto), 0);
        if (solto >= 1) g.curlingNaCena(quem, null);
      }
      // varrer: a dupla pelo E, o Rocco pelo plano
      let tocou = false;
      if (quem !== 'rocco') {
        tocou = g.acaoCrua();
        if (tocou) varrida = Math.min(1, varrida + 0.32);
        varrida = Math.max(0, varrida - dt * 0.85);
        if (!pedra.fora && (pedra.vx !== 0 || pedra.vs !== 0)) pedra.varrer = varrida;
        g.showCharge(varrida);
      }
      // a física
      const eventos = p.passo(dt);
      somDasBatidas(eventos);
      for (const e of eventos) if (e.tipo === 'fora' && e.pedra === iPedra) saiuPor = e.por;
      // a torcida: a cabeça seguindo a pedra, o "VARRE!" e o "vai, vai, vai!" depois da linha vermelha
      seguindo = pedra.fora ? null : { x: pedra.x, s: pedra.s };
      // (pelo toque, e não pela barra: num celular lento a barra cai no mesmo quadro em que sobe)
      if (tocou && !pedra.fora) torcida?.aoVarrer();
      if (!pedra.fora && pedra.s > PISTA.hog + 0.4 && Math.hypot(pedra.vx, pedra.vs) > 0.6) torcida?.aoPassarDoHog(quem === 'rocco' ? 'eles' : 'nos');
      desenharPedras(p.gelo);
      const andando = p.gelo.andando();
      const vPedra = Math.hypot(pedra.vx, pedra.vs);
      // quem varre corre do lado, na frente da pedra (até ela parar, sair ou chegar na casa)
      const acompanhando = andando && !pedra.fora && vPedra > 0.25 && pedra.s < PISTA.botao + 0.5;
      const forcaDaVarrida = quem === 'rocco' ? (varrerDoRocco > 0 ? 1 : 0) : varrida;
      if (varre === 'rocco') {
        const levanta = Math.min(1, tLancado * 2.5);
        rocco.noCurling!.lanca = 1 - suave(levanta);
        if (acompanhando) {
          rocco.noCurling!.varre = suave(levanta);
          rocco.noCurling!.forca = 1;
          noRocco(pedra.x + 0.78, pedra.s - 0.15, 0);
          vassouraDoRocco.escova.copy(V(pedra.x + Math.sin(tempo * 15) * 0.13, pedra.s + 0.38));
        } else rocco.noCurling!.varre = Math.max(0, rocco.noCurling!.varre - dt * 3);
      } else if (varre) {
        if (acompanhando) {
          porNaPista(varre, pedra.x - 0.78, pedra.s - 0.1, 0);
          if (varrida > 0.06) g.curlingNaCena(varre, 'varrer', varrida);
          else g.curlingNaCena(varre, null);
          const lado = varrida > 0.06 ? Math.sin(tempo * (11 + 10 * varrida)) * 0.13 : 0;
          vassouraDaDupla.escova.copy(V(pedra.x + lado - (varrida > 0.06 ? 0 : 0.45), pedra.s + (varrida > 0.06 ? 0.38 : 0.25)));
        } else {
          g.curlingNaCena(varre, null);
          const sw = ondeNaPista(varre);
          vassouraDaDupla.escova.copy(V(sw.x + 0.35, sw.s + 0.3));
        }
      }
      soarPedras(dt, andando, acompanhando ? forcaDaVarrida : 0);
      // a câmera atrás da pedra e, perto da casa, de cima
      const alvo = pedra.fora ? { x: 0, s: Math.min(PISTA.botao, pedra.s) } : { x: pedra.x, s: pedra.s };
      const m = suave(Math.max(0, Math.min(1, (alvo.s - 10) / 4)));
      const atras = V(alvo.x * 0.6, alvo.s - 3.8, 2.3), naFrente = V(alvo.x, alvo.s + 4, 0.2);
      // (com a torcida atrás da casa, o olho vai um tico além do botão: ela fica no alto do quadro, e não colada no placar)
      const casaDe = torcida ? V(0, PISTA.botao - 4.9, 5.5) : V(0, PISTA.botao - 4.6, 5.8);
      const casaPara = torcida ? V(0, PISTA.botao + 0.9, 0) : V(0, PISTA.botao + 0.2, 0);
      // no começo, a tomada de lado do lançamento; atrás da pedra só quando ela já saiu de perto de quem espera a vez
      // (de trás, logo na saída, as cabeças de quem espera do lado da largada tapavam meia tela)
      const saindo = suave(Math.max(0, Math.min(1, (alvo.s - 2.6) / 3.2)));
      const de = V(2.05, 2.9, 1.6).lerp(atras.lerp(casaDe, m), saindo);
      // (o olho segue a pedra desde a saída: de lado, ela entra no quadro de quem lançou e vai embora pela pista)
      const para = V(alvo.x * 0.5, Math.max(0.6, alvo.s + 0.6), 0.3).lerp(naFrente.lerp(casaPara, m), saindo);
      mirar(de, para, 52 - 2 * saindo, false, 5);
      if (!andando) parado += dt;
      return !andando && parado > 0.35;
    });
    g.showCharge(null);
    if (quem !== 'rocco') g.curlingNaCena(outro(quem), null);
    if (rocco.noCurling) rocco.noCurling.varre = 0;
    const fecho = p.fecharOLance();
    for (const e of fecho.hog) if (e.tipo === 'fora') g.toast('A pedra não passou da linha vermelha: fora!', '🥌');
    for (const e of fecho.hog) if (e.tipo === 'fora' && e.pedra === iPedra) saiuPor = 'hog';
    desenharPedras(p.gelo);
    marcarQuemPontua(p.gelo);
    seguindo = null;
    fase = 'parou';
    if (torcida) {
      // a conta de quem pontua é a do gelo ANTES do fim do end limpar (o `fecharOLance` não limpa: o `novoEnd` é que limpa)
      const lider = pontuar(p.gelo.pedras).time;
      torcida.aoLance(g, {
        quem: vez.time, fora: pedra.fora ? (saiuPor ?? 'fundo') : null, tirou: Math.max(0, outrasAntes - doOutro()),
        lider, naCasa: naCasa(pedra), aoBotao: aoBotao(pedra),
      });
      // um segundo na casa com a torcida no fundo: é a hora do grito e do pulo
      mirar(V(0, PISTA.botao - 2.9, 2.6), V(0, PISTA.botao + 3.9, 1.0), 50, false, 3.2);
      await esperar(1.15);
    }
    return pedra;
  };

  /** a vez da dupla: o efeito, a mira, a força — e o lance */
  const vezDaDupla = async (g: GameAPI, quem: Quem, primeira: boolean): Promise<void> => {
    arrumarParaOLance(quem);
    mirar(V(0, -3.6, 5.4), V(0, 9.5, 0), 46, false, 3);
    fase = 'efeito';
    await esperar(0.4);
    if (primeira) {
      await falar(g, [
        [RO, 'Primeiro o efeito: a pedra gira, e no fim ela curva pro lado que gira. Ou vai reta, sem girar.'],
        [RO, 'Depois a mira, pelas setas. Os pontinhos mostram o caminho até perto da casa.'],
        [RO, 'E a força na barra: a marquinha é a força que leva até o meio, sem varrer. Mais forte, pra tirar pedra dos outros.'],
      ]);
    }
    // (reta, sem efeito, a pedido do Renan: a física já sabia, o giro 0 não curva)
    const e = await g.ask(`Para que lado a pedra de ${nomeDe(quem)} gira?`, ['↻ Para a direita', '↺ Para a esquerda', '⬆ Reta, sem efeito']);
    const giro: 1 | 0 | -1 = e === 2 ? 0 : e === 1 ? -1 : 1;
    // a mira: as setas (ou o joystick) viram, o E confirma
    fase = 'mira';
    let mira = 0;
    desenharMira(mira, giro);
    g.toast('← → para mirar · E para confirmar', '🎯');
    await ate((dt) => {
      const x = g.olharLivre().x;
      if (Math.abs(x) > 0.15) {
        mira = Math.max(-0.12, Math.min(0.12, mira + x * dt * 0.09));
        desenharMira(mira, giro);
      }
      const ponta = V(mira * 11, 9.5);
      mirar(V(mira * 2, -3.6, 5.4), ponta, 46, false, 3);
      return g.acaoCrua();
    });
    // a força: a barra vai e volta, o E para
    fase = 'forca';
    // (zerada já na entrada: a do lance anterior não pode valer nem um quadro)
    barra = 0;
    let t = 0;
    await ate((dt) => {
      t += dt;
      // a barra anda reto e a força sai dela pela conta das regras (`forcaDaBarra`): a casa é metade da barra
      barra = posicaoDaBarra(t);
      // a faixa dourada em volta da marquinha: meio metro antes e depois do botão (os anéis de dentro)
      g.showCharge(barra, BARRA_DA_CASA, 0.05);
      // (o primeiro quarto de segundo não vale: um E dado duas vezes na mira soltava uma pedra curta demais; em 0,25 s
      // a barra já passa da força do hog)
      return t > 0.25 && g.acaoCrua();
    });
    const forca = forcaDaBarra(barra);
    g.showCharge(null);
    pontos.visible = false;
    aneis.count = 0;
    await jogarOLance(g, { mira, forca, giro }, quem, 0);
  };

  /** a vez do Rocco: ele olha a casa, pensa, e lança */
  const rng = dadoComSemente(Date.now() & 0xffff);
  const vezDoRocco = async (g: GameAPI): Promise<void> => {
    arrumarParaOLance('rocco');
    fase = 'rocco';
    mirar(V(2.05, 2.9, 1.6), V(-0.25, -0.15, 0.45), 52, false, 3);
    aneis.count = 0;
    // um quadro desenhado antes de pensar (a conta é síncrona)
    await esperar(0.5);
    const ideia = escolherLance(partida!, rng, JEITO_DO_ROCCO_NA_TELA);
    const frases: Record<string, string> = {
      colocar: 'Essa vai pro meio da casa.',
      tirar: 'Licença… vou tirar aquela dali.',
      guarda: 'Uma guarda, pra proteger a nossa.',
    };
    g.toast(`${RO}: “${frases[ideia.intencao]}”`, '🐺');
    await esperar(0.6);
    await jogarOLance(g, ideia.lance, 'rocco', ideia.varrer);
  };

  const aPartida = async (g: GameAPI): Promise<void> => {
    partida = new Partida({ ends: 2, pedrasPorTime: 4, primeiro: 'eles', extras: 1 });
    await g.escurecerTela(true);
    pedrasEsperando();
    josefina.noCasco = null;
    tontura = 0;
    arrumarParaOLance('rocco');
    escreverPlacar();
    torcida?.chegar();
    const primeiraVez = !g.stat('natal.curling.partidas');
    // a torcida chegou: a primeira tomada é dela
    if (torcida) olharATorcida(null, true);
    else mirar(V(-4.2, -3.2, 3.6), V(0, 3, 0), 50, true);
    fase = 'abertura';
    await esperar(0.3);
    await g.escurecerTela(false);
    if (torcida) {
      torcida.comemorar(false);
      await esperar(0.9);
      await falarNaTorcida(g, primeiraVez
        ? [
          ['Luna', 'Chegamos! A gente não ia perder a primeira partida de curling do Natal.'],
          ['Sol', 'A faixa fui eu que pintei. A Estrella escolheu as cores!'],
          ['Estrella', `…Vai, ${A} e ${R}.`],
          ['Gatito', 'E eu narro. A aula de hoje é física do gelo. Six seven!'],
          [RO, 'Ei! E quem torce pela Cabana?'],
          // o Walter não fala, só late: ele responde com a mesura de garçom, e quem está do lado traduz
          ['Walter', 'Au! Au!', 'reverencia'],
          ['Luna', 'O Walter trouxe chocolate quente pros dois times!'],
          ['Gatito', 'Garçom não tem time. É a primeira lei do Walter.'],
        ]
        : torcida.revanche());
      mirar(V(-4.2, -3.2, 3.6), V(0, 3, 0), 50, false, 2);
      await esperar(0.8);
    }
    if (primeiraVez) {
      await falar(g, [
        [RO, 'Regras rápidas: quatro pedras pra cada time, dois ends. Vale a pedra mais perto do meio da casa.'],
        [J, 'E varrer faz a pedra ir mais longe e mais reta. Se ela estiver ficando curta, varram com vontade!'],
        [RO, 'A Cabana começa. A última pedra fica com vocês… o martelo. Não se acostumem.'],
      ]);
    }
    g.bump('natal.curling.partidas');
    let nossas = 0;
    // a explicação da mira e da força só na primeira pedra da primeira partida (o `nossas` volta a 0 a cada end)
    let ensinar = primeiraVez;
    let parar = false;
    while (!partida.acabou && !parar) {
      const vez = partida.vez();
      if (!vez) break;
      if (vez.time === 'eles') await vezDoRocco(g);
      else {
        // as pedras da dupla se revezam: quem joga, depois quem acompanha
        const quem: Quem = nossas % 2 === 0 ? 'jogador' : 'parceiro';
        await vezDaDupla(g, quem, ensinar);
        ensinar = false;
        nossas++;
      }
      // o fim do end
      if (!partida.vez()) {
        const conta = partida.historico[partida.historico.length - 1];
        escreverPlacar();
        mirar(V(-5.2, PISTA.botao + 3.6, 4.6), V(-0.4, PISTA.botao - 0.6, 0), 48, false, 2.2);
        await esperar(1.1);
        const n = partida.historico.length;
        const qual = n > partida.ends ? 'o end extra' : n === 1 ? 'o primeiro end' : 'o segundo end';
        const fala = conta.time === null
          ? `Fim d${qual}: ninguém na casa, ninguém marca.`
          : conta.time === 'nos'
            ? `Fim d${qual}: ${conta.pontos} ${conta.pontos > 1 ? 'pontos' : 'ponto'} pra vocês! Vou marcar na lousa.`
            : `Fim d${qual}: ${conta.pontos} ${conta.pontos > 1 ? 'pontos' : 'ponto'} pra Cabana!`;
        await falar(g, [[J, fala]]);
        if (torcida) {
          const reacao = torcida.fimDoEnd(conta, n);
          olharATorcida(null);
          await esperar(0.7);
          await falarNaTorcida(g, reacao);
        }
        if (partida.acabou) break;
        if (partida.end >= partida.ends && partida.placar.nos === partida.placar.eles) {
          await falar(g, [[RO, 'Empatado! End extra, valendo tudo.']]);
        } else {
          const i = await g.ask('Seguir para o próximo end?', ['Próximo end', 'Parar por aqui']);
          if (i === 1) { parar = true; break; }
        }
        await g.escurecerTela(true);
        partida.novoEnd();
        pedrasEsperando();
        aneis.count = 0;
        nossas = 0;
        escreverPlacar();
        await esperar(0.2);
        await g.escurecerTela(false);
      }
    }
    // o fim
    fase = 'fim';
    const venceu = partida.acabou ? partida.vencedor() : null;
    mirar(V(-4.6, PISTA.botao + 3.2, 3.2), V(-0.6, PISTA.botao - 0.4, 0.6), 48, false, 2);
    await esperar(0.6);
    if (torcida && !parar) {
      // a torcida primeiro: a dança inteira da festa na vitória, o consolo na derrota
      torcida.fimDaPartida(venceu);
      olharATorcida(null);
      await esperar(venceu === 'nos' ? 2.6 : 1.2);
      mirar(V(-4.6, PISTA.botao + 3.2, 3.2), V(-0.6, PISTA.botao - 0.4, 0.6), 48, false, 2);
      await esperar(0.5);
    }
    if (parar) {
      await falar(g, [[RO, 'Já? Tá bom… a gente termina outra hora. Mas eu tava ganhando no coração.']]);
      if (torcida) await falarNaTorcida(g, [['Gatito', 'A aula continua depois. Ninguém sai da sala sem nota!']]);
    } else if (venceu === 'nos') {
      g.bump('natal.curling.vitorias');
      rocco.acenar(1.6);
      g.comemorar('jogador');
      g.comemorar('parceiro');
      await falar(g, [
        [RO, 'Tá… vocês jogam bem. Mas o Flynn NÃO pode saber disso.'],
        ...(torcida ? [['Luna', 'A gente não conta pro Flynn… muito.'] as const] : []),
        [J, 'Campeões da cabana! Vou escrever o nome de vocês na lousa, com letra bonita.'],
        [A, 'Ganhamos do capitão dos Dogões!'],
        [R, 'Feliz Natal, Rocco.'],
      ]);
      if (!g.flag(MEMORIA_DO_CURLING)) {
        g.setFlag(MEMORIA_DO_CURLING);
        g.unlock({
          id: MEMORIA_DO_CURLING, title: 'Campeões da cabana', place: 'Parque Villa Lobos', icon: '🥌',
          note: 'A primeira partida de curling ganha na beira do rio congelado: a dupla contra a Cabana, o Rocco lançando e varrendo, a Josefina marcando na lousa. Varrer cansa — mas a pedra entrou.',
        });
      }
      if (!g.flag(FLAG_DO_UNIFORME_DA_CABANA)) {
        // as falas são provisórias (escritas aqui, não pelo Renan)
        await falar(g, [
          [J, 'Esperem! Campeão da cabana veste o uniforme da cabana. Tricotei um para cada.'],
          [RO, 'O suéter é dela. A calça xadrez fui eu que escolhi. E o sapato tem uma sola que desliza e outra que segura!'],
          [A, 'Um vermelho e um verde… a gente vai combinar!'],
          [R, 'Obrigado, Josefina. Obrigado, Rocco.'],
        ]);
        for (const peca of UNIFORME_DA_CABANA) g.ganharPeca(peca);
        g.setFlag(FLAG_DO_UNIFORME_DA_CABANA);
        g.toast('O uniforme da Cabana foi para o guarda-roupa dos dois!', '🥌');
      }
    } else if (venceu === 'eles') {
      rocco.comemorar(2.2);
      await falar(g, [
        [RO, 'Cabana vence! Treinar quarenta e oito vezes serve pra alguma coisa.'],
        [J, 'Foi por pouquinho. Revanche quando quiserem, a lousa apaga.'],
      ]);
      if (torcida) await falarNaTorcida(g, [['Sol', 'Na próxima a gente grita mais alto. E a faixa fica maior!']]);
    } else {
      await falar(g, [[J, 'Empate! No Natal ninguém perde.']]);
    }
    await g.escurecerTela(true);
  };

  // ============================================================ tocar (a cena da primeira vez e a partida)
  const tocar = async (g: GameAPI, comCena: boolean): Promise<void> => {
    if (tocando || elenco.ocupado.ativa) return;
    await comecar(g);
    try {
      if (comCena) {
        await aPedraViva(g);
        const i = await g.ask('Jogar uma partida contra a Cabana?', ['Bora jogar!', 'Agora não']);
        if (i !== 0) { await g.escurecerTela(true); return; }
      }
      // as duas na mão da dupla (montados nas âncoras) também quando a cena não tocou
      if (!comCena) {
        await g.escurecerTela(true);
        g.ridePlayer(ancoras.jogador, new THREE.Vector3(), 1, 0);
        g.rideCompanion(ancoras.parceiro, new THREE.Vector3(), 1, 0);
      }
      await aPartida(g);
    } finally {
      // soltos no vão do banco, na largada (de lá se sai da pista andando)
      const eu = daPista(-0.55, -0.9), ele = daPista(0.55, -0.9);
      await terminar(g, { eu, ele, giro: virar(eu, daPista(0, 4)) });
    }
  };

  // ============================================================ os convites
  const naPrateleira = daCabana(-0.75, -0.3);
  const prompt = w.interact({
    id: 'natal:dia:curling',
    x: naPrateleira.x, z: naPrateleira.z, radius: 1.15, label: 'Ver as pedras de curling', icon: '🥌', priority: 3,
    onInteract: async (g) => {
      const viu = g.flag(MEMORIA_DA_PEDRA_VIVA);
      if (viu) {
        const i = await g.ask('Jogar curling contra a Cabana?', ['Bora jogar!', 'Daqui a pouco']);
        if (i !== 0) return;
      }
      await tocar(g, !viu);
    },
  });
  const naLargada = daPista(-1.9, -0.5);
  const promptDaPista = w.interact({
    id: 'natal:dia:curling-na-pista',
    x: naLargada.x, z: naLargada.z, radius: 1.3, label: 'Jogar curling', icon: '🥌', priority: 2,
    onInteract: async (g) => {
      const i = await g.ask('Jogar curling contra a Cabana?', ['Bora jogar!', 'Daqui a pouco']);
      if (i !== 0) return;
      await tocar(g, false);
    },
  });
  w.onUpdate(() => {
    // na virada do dia para a noite (a foto da turma) o curling espera o céu assentar
    const n = (w.root.userData.fotoNaArvore as { noite?: number } | undefined)?.noite ?? 0;
    const livre = !elenco.ocupado.ativa && !tocando && (n < 0.01 || n > 0.99);
    prompt.enabled = livre;
    prompt.label = g0.flag(MEMORIA_DA_PEDRA_VIVA) ? 'Jogar curling' : 'Ver as pedras de curling';
    promptDaPista.enabled = livre && g0.flag(MEMORIA_DA_PEDRA_VIVA);
  });

  // ============================================================ o gancho do teste
  w.root.userData.jogoDeCurling = {
    ritmo: ritmoDoCurling,
    marco: () => marco,
    fase: () => fase,
    plano: () => plano,
    tocando: () => tocando,
    barra: () => barra,
    varrida: () => varrida,
    partida: () => partida,
    josefina: () => ({ ...josefinaNaPista(), recolhe: josefina.noCasco?.recolhe ?? 0, visivel: josefina.group.visible }),
    rocco: () => ({ ...naPista(rocco.group.position), lanca: rocco.noCurling?.lanca ?? 0, varre: rocco.noCurling?.varre ?? 0 }),
    botao: { x: 0, s: PISTA.botao },
    forcaDaCasa: FORCA_DA_CASA,
    /** a marquinha na barra (a barra não é a força: ver `forcaDaBarra`) */
    marcaDaCasa: BARRA_DA_CASA,
    forca: () => forcaDaBarra(barra),
    subpasso: FISICA.SUBPASSO,
    prompts: { prateleira: naPrateleira, largada: naLargada },
    torcida: () => torcida && {
      presente: torcida.presente.sim,
      gritos: [...torcida.registro.gritos],
      comentarios: [...torcida.registro.comentarios],
    },
  };
}
