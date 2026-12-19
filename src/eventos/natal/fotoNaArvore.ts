import * as THREE from 'three';
import type { GameAPI, SceneAmbient } from '../../core/types';
import type { MemoriaPintada } from '../../world/memoriasData';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import type { Flynn } from '../../entities/bichos/Flynn';
import type { Valentina } from '../../entities/bichos/Valentina';
import type { Pavao } from '../../entities/bichos/Pavao';
import type { Gatito } from '../../entities/bichos/Gatito';
import type { TiaLiz } from '../../entities/bichos/TiaLiz';
import { PALETTE as P } from '../../palette';
import { flashDaFoto } from '../../core/materials';
import { ARI, RENAN } from '../../characters/cast';
import { FOTO_NA_ARVORE } from '../Natal';
import { diaDeNatalCompleto } from './proximoPasso';
import { CEU_DE_INVERNO } from './neveNoParque';
import type { EstadoDaGuerra } from './guerraDeNeve';
import { montarLuzDaNoiteNoParque } from './luzDaNoiteNoParque';
import { CREPUSCULO, NOITE, luzDoMomento, momentoDoDia, momentoEmBranco, momentoNaFila, type MomentoDoCeu } from '../../world/noite';
import { ALTURA_DA_LENTE, cameraNoTripe } from '../../world/natal/cameraNoTripe';
import { RAIO_DO_CANTEIRO } from '../../world/natal/arvoreDoParque';

/*
 * A FOTO DA TURMA NA ÁRVORE (`docs/NATAL.md` §5.8; o Renan, 2026-12-09: "uma foto com todos juntos em volta da
 * árvore seria muito fofo… quando todos se juntarem para a foto já vai ser de noite para vermos os pisca-piscas").
 *
 * A NOITE: feitas as seis coisas do dia 25 (a listinha, `diaDeNatalCompleto`), anoitece no Villa-Lobos — ao vivo,
 * se a quarta acabou de ser feita (o céu de inverno passa pelo crepúsculo até a noite em alguns segundos, com a
 * dupla andando solta), ou já de noite para quem chega depois. A noite é o céu de BASE da cena (`g.ceuDaCena`), para
 * quem devolve o céu (`luzDoCeu(null)`, a clareira atrás do lago) devolver a noite; a luz vem do lado da câmera, e
 * quem acende o parque são as luzes PINTADAS que ele já tem (a árvore, os postes, as lanternas da beira) — nenhuma
 * luz nova. A noite fica até a dupla ir embora (e a casa já é a da última noite).
 *
 * O CHAMADO: quem acompanha repara no céu e nos piscas, e conta que a Valentina está chamando todo mundo; o Pietro
 * arma a câmera antiga NO TRIPÉ na frente da árvore (`world/natal/cameraNoTripe.ts`) e espera do lado dela com a
 * Valentina. O prompt é no tripé.
 *
 * A FOTO: por baixo da tela escura a turma inteira vai para a frente da árvore, em três fileiras em arco — os mais
 * altos atrás (a Gina e o Cookie nas pontas), os baixinhos na frente e a dupla no meio da fileira da frente —, cada
 * um virado para a câmera; os quatro moradores do parque (o Mano, o Cookie, a Estella e o Jean-Luc) vêm também,
 * pela trava da festa do campeão. A Valentina arruma, o Pietro aperta o timer (a luzinha pisca, cada vez mais
 * depressa) e CORRE para a ponta da fileira da frente; "Xiiis!", o leque aberto, a pose, o six seven, e a foto é a
 * TELA DE VERDADE (`g.fotografarATela`), vista do tripé, com o flash. Ela abre num cartão com a polaroid, e vira
 * memória. Depois, todo mundo de volta para onde estava, e quem acompanha chama para casa: a última noite de Natal.
 */

/** a memória da foto (no diário) */
export const MEMORIA_DA_FOTO = 'natal-2026-foto-da-turma';

type V2 = { x: number; z: number };

/** a noite do parque no Natal: a da clareira, com a luz da lua vindo do lado da câmera (de trás, tudo ficaria na sombra) */
export const NOITE_NO_PARQUE: MomentoDoCeu = {
  ...NOITE, alto: P.ceiaNoiteAlto, baixo: P.ceiaNoiteBaixo, ambiente: P.luzDaNoiteDaCeia, forcaAmbiente: 0.95,
  sol: P.luar, forcaSol: 0.75, dirSol: [14, 20, 9],
};
const DIA_DE_INVERNO: MomentoDoCeu = momentoDoDia(CEU_DE_INVERNO as SceneAmbient);
/** o crepúsculo da neve: o da clareira, com o sol do mesmo lado (sem a sombra girando no meio da tarde) */
const CREPUSCULO_DE_NEVE: MomentoDoCeu = { ...CREPUSCULO, dirSol: [14, 12, 9], forcaSol: 0.7 };
const NOITE_COMO_BASE: Partial<SceneAmbient> = { ...CEU_DE_INVERNO, ...luzDoMomento(NOITE_NO_PARQUE) };

export interface MoradorDoParque {
  readonly bicho: Bicho;
  readonly posto: V2;
  readonly giro: number;
}

export interface ElencoDaFoto {
  /** o centro da praça da árvore */
  centro: V2;
  /** a turma do dia 25 (os que o Natal pôs no parque) */
  turma: readonly Bicho[];
  /** quem estava de serviço (volta de serviço no fim) */
  deServico: ReadonlySet<Bicho>;
  valentina: Valentina;
  pietro: Pavao;
  flynn: Flynn;
  gatito: Gatito;
  liz: TiaLiz;
  /** onde a Valentina e o Pietro ficam na sessão de fotos de sempre (a foto os leva para o tripé) */
  sessaoDeFotos: { valentina: V2; pietro: V2 };
  /** os moradores do parque e a trava que os tira do posto (a mesma da festa do campeão) */
  moradores?: { quem: readonly MoradorDoParque[]; trava: { festa: boolean } };
  /** a cena ocupada: as brincadeiras, as conversas e as bolinhas param (é o estado da guerra de neve) */
  ocupado: EstadoDaGuerra;
  /** a corrida do Flynn e do Rocco: para (eles entram na foto) e volta */
  corrida(ligada: boolean): void;
}

/** o que o teste olha */
export interface EstadoDaFoto {
  /** 0 (dia) a 1 (noite) */
  noite: number;
  tripe: boolean;
  fase: 'esperando' | 'arrumando' | 'correndo' | 'xis' | 'cartao' | 'fim' | 'nada';
  foto: string;
  flash: boolean;
  /** onde cada um ficou na foto (etiqueta -> posição) */
  lugares: Record<string, V2>;
  ritmo: { vezes: number };
}

export function montarFotoNaArvore(w: WorldBuilder, e: ElencoDaFoto): void {
  const g0 = w.game;
  const C = e.centro;
  const A = ARI.name, R = RENAN.name;
  const estado: EstadoDaFoto = { noite: 0, tripe: false, fase: 'nada', foto: '', flash: false, lugares: {}, ritmo: { vezes: 1 } };
  w.root.userData.fotoNaArvore = estado;
  // a luz quente que os postes, as lanternas da beira e a árvore pintam na neve de noite
  const luzNaNeve = montarLuzDaNoiteNoParque(w, C);
  w.root.userData.luzDaNoiteNoParque = luzNaNeve;

  // ------------------------------------------------- de onde a foto é tirada
  // o rumo da foto, em volta do tronco. A foto é tirada de quem vem pela alameda (+Z): a linha da lente fica livre (os bancos e os postes ficam nos
  // lados da alameda) e a roda gigante aparece atrás da árvore
  const RUMO = 0;
  const sen = Math.sin(RUMO), cos = Math.cos(RUMO);
  /** um ponto a `r` do tronco, `dA` radianos ao lado do rumo da foto */
  const noArco = (r: number, dA = 0): V2 => ({ x: C.x + Math.sin(RUMO + dA) * r, z: C.z + Math.cos(RUMO + dA) * r });
  /** a distância do tripé ao tronco, na tela deitada (a do celular em pé é calculada na hora) */
  const TRIPE_PADRAO = 11.5;
  const tripe = cameraNoTripe();
  const ondeDoTripe = (r: number): void => {
    const p = noArco(r);
    tripe.group.position.set(p.x, 0, p.z);
    // a lente olha para o tronco
    tripe.group.rotation.y = RUMO + Math.PI;
  };
  ondeDoTripe(TRIPE_PADRAO);
  tripe.group.visible = false;
  w.add(tripe.group);
  // o flash: o quadrado branco colado na frente da câmera de cena (como a foto do sofá e a do Halloween)
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), flashDaFoto(P.flashDaFoto));
  flash.name = 'flash-da-foto-da-turma';
  flash.renderOrder = 999;
  flash.frustumCulled = false;
  flash.visible = false;
  w.add(flash);
  let flashTempo = 0;

  // ------------------------------------------------- a noite
  const agora = momentoEmBranco();
  const postes = w.root.getObjectByName('luzes-dos-postes');
  const dosPostes = postes?.userData.luzes as { noite: number } | undefined;
  postes?.traverse((o) => {
    // de noite a luz do poste vai mais longe (a mesma conta da festa de Halloween)
    if ((o as THREE.PointLight).isPointLight) (o as THREE.PointLight).distance = 15;
  });
  /** 'dia' antes da listinha; 'caindo' durante a virada; 'noite' dali em diante */
  let ceu: 'dia' | 'caindo' | 'noite' = diaDeNatalCompleto(g0) ? 'noite' : 'dia';
  let primeiro = true;
  const fazerNoite = (): void => {
    g0.ceuDaCena(NOITE_COMO_BASE);
    g0.luzDoCeu(luzDoMomento(NOITE_NO_PARQUE));
    estado.noite = 1;
  };
  if (ceu === 'noite') g0.ceuDaCena(NOITE_COMO_BASE);

  // ------------------------------------------------- quem espera no tripé
  const fotoFeita = (): boolean => g0.flag(FOTO_NA_ARVORE);
  /** a Valentina e o Pietro do lado do tripé, esperando a turma */
  const PIETRO_NO_TRIPE = (): V2 => {
    const t = tripe.group.position;
    // do lado do tripé que a câmera da tomada vê, um passo à frente (a mão na pera do disparador)
    return { x: t.x - sen * 0.2 - cos * 0.62, z: t.z - cos * 0.2 + sen * 0.62 };
  };
  const VALENTINA_NO_TRIPE = (): V2 => {
    const t = tripe.group.position;
    return { x: t.x - cos * 1.25 - sen * 0.2, z: t.z + sen * 1.25 - cos * 0.2 };
  };
  const esperarNoTripe = (andando: boolean): void => {
    tripe.group.visible = estado.tripe = true;
    for (const [b, p] of [[e.pietro, PIETRO_NO_TRIPE()], [e.valentina, VALENTINA_NO_TRIPE()]] as const) {
      b.entrarEmServico();
      if (andando) {
        void b.irPara(p.x, p.z, 1.4);
      } else {
        b.group.position.set(p.x, 0, p.z);
      }
      b.encarar(C.x, C.z);
    }
    estado.fase = 'esperando';
  };
  if (ceu === 'noite' && !fotoFeita()) esperarNoTripe(false);

  // ------------------------------------------------- o relógio da cena
  let virada = 0;
  let solto = 0;
  /** os quadros da animação (`esperar` no relógio do jogo: num celular lento a câmera e o flash chegam juntos) */
  const fila: Array<{ falta: number; fim: () => void }> = [];
  const esperar = (s: number): Promise<void> => new Promise((fim) => fila.push({ falta: s, fim }));
  const camera = { de: new THREE.Vector3(), para: new THREE.Vector3(), fov: 50 };
  let rumo: { de: typeof camera; ate: typeof camera; dura: number; t: number; fim: () => void } | null = null;
  let filmando = false;
  const copiar = (c: typeof camera): typeof camera => ({ de: c.de.clone(), para: c.para.clone(), fov: c.fov });
  const aplicar = (): void => g0.setCameraOmbro(camera.de, camera.para, camera.fov);
  const ir = (ate: typeof camera, dura: number): Promise<void> => new Promise((fim) => {
    rumo?.fim();
    rumo = { de: copiar(camera), ate, dura, t: 0, fim };
  });
  const cortar = (c: typeof camera): void => {
    rumo?.fim();
    rumo = null;
    Object.assign(camera, copiar(c));
    filmando = true;
    aplicar();
  };

  w.onUpdate((dt) => {
    const dtc = dt * estado.ritmo.vezes;
    tripe.update(dtc);
    for (let i = fila.length - 1; i >= 0; i--) {
      fila[i].falta -= dtc;
      if (fila[i].falta <= 0) { const f = fila[i].fim; fila.splice(i, 1); f(); }
    }
    if (rumo) {
      rumo.t = Math.min(1, rumo.t + dtc / rumo.dura);
      const s = THREE.MathUtils.smoothstep(rumo.t, 0, 1);
      camera.de.lerpVectors(rumo.de.de, rumo.ate.de, s);
      camera.para.lerpVectors(rumo.de.para, rumo.ate.para, s);
      camera.fov = rumo.de.fov + (rumo.ate.fov - rumo.de.fov) * s;
      if (filmando) aplicar();
      if (rumo.t >= 1) { const f = rumo.fim; rumo = null; f(); }
    }
    if (flash.visible) {
      flashTempo += dtc;
      flashDaFoto(P.flashDaFoto).opacity = Math.max(0, 1 - flashTempo / 0.7);
      if (flashTempo > 0.7) flash.visible = false;
    }
    estado.flash = flash.visible;

    // a noite
    luzNaNeve.forca(estado.noite);
    if (ceu === 'noite') {
      if (dosPostes) dosPostes.noite = 1;
      // no primeiro quadro, e não no `build`: o motor põe o céu da cena depois de montá-la
      if (primeiro) { primeiro = false; fazerNoite(); }
      return;
    }
    if (ceu === 'caindo') {
      virada = Math.min(1, virada + dtc / 6);
      momentoNaFila([DIA_DE_INVERNO, CREPUSCULO_DE_NEVE, NOITE_NO_PARQUE], virada, agora);
      g0.luzDoCeu(luzDoMomento(agora));
      estado.noite = virada;
      if (dosPostes) dosPostes.noite = THREE.MathUtils.smoothstep(virada, 0.35, 0.8);
      if (virada >= 1) { ceu = 'noite'; fazerNoite(); }
      return;
    }
    // o dia: a última coisa da listinha feita, e a dupla andando solta um instante (nunca no meio da guerra ou de uma conversa)
    if (!diaDeNatalCompleto(g0) || e.ocupado.ativa) return;
    solto = g0.emDialogo() || !g0.andandoLivre('jogador') ? 0 : solto + dt;
    if (solto < 1.5) return;
    ceu = 'caindo';
    virada = 0;
    if (!fotoFeita()) {
      esperarNoTripe(true);
      void g0.say([
        'Tudo feito! A árvore, a turma, as bolinhas, a guerra, a cabana e a apresentação…',
        'Olha o céu… Já tá anoitecendo. E acenderam todos os pisca-piscas!',
        'A Valentina tá chamando todo mundo pra árvore: uma foto da turma inteira!',
      ], RENAN.name);
    }
  });

  // ------------------------------------------------- a foto
  /** a altura de cada um (o que manda na fileira) e a largura (o que ele ocupa no arco) */
  const medir = (b: Bicho): { alto: number; largo: number } => {
    const caixa = new THREE.Box3().setFromObject(b.group);
    const t = caixa.getSize(new THREE.Vector3());
    return { alto: t.y, largo: THREE.MathUtils.clamp(Math.max(t.x, t.z) * 0.75, 0.62, 1.5) };
  };
  const etiqueta = (b: Bicho): string => (b.group.userData.peca as string) ?? 'bicho';

  interface Guardado { b: Bicho; pos: THREE.Vector3; giro: number; visivel: boolean }

  const tirarAFoto = async (g: GameAPI): Promise<void> => {
    e.ocupado.ativa = true;
    estado.fase = 'arrumando';
    g.lockPlayer(true);
    g.bloquearTroca(true);
    // a bolinha solta devolvida pelo par tem que terminar antes
    const soltas = w.root.userData.bolinhasDeNeve as { ocupado?: () => boolean } | undefined;
    for (let i = 0; i < 60 && soltas?.ocupado?.(); i++) await g.wait(0.1);
    await g.escurecerTela(true);

    // quem vai para a foto: a turma do dia e os moradores do parque (o Jean-Luc só se já saiu do lago — e também se
    // está escondido só porque o chocolate dele espera no banco do ping pong, `chocolateComOJeanLuc.ts`)
    const naFoto = (b: Bicho): boolean => b.group.visible || b.group.userData.naMesinhaDoChocolate === true;
    const moradores = (e.moradores?.quem ?? []).filter((m) => naFoto(m.bicho) && !e.turma.includes(m.bicho));
    const todos: Bicho[] = [...e.turma, ...moradores.map((m) => m.bicho)];
    const guardados: Guardado[] = todos.map((b) => ({ b, pos: b.group.position.clone(), giro: b.group.rotation.y, visivel: b.group.visible }));
    if (e.moradores) e.moradores.trava.festa = true;
    e.corrida(false);

    // ------------------------------------- as três fileiras em arco
    const medidas = new Map(todos.map((b) => [b, medir(b)] as const));
    const outros = todos.filter((b) => b !== e.pietro).sort((a, b) => medidas.get(b)!.alto - medidas.get(a)!.alto);
    const nFundo = Math.ceil(outros.length * 0.4), nMeio = Math.ceil(outros.length * 0.33);
    const fundo = outros.slice(0, nFundo);
    const meio = outros.slice(nFundo, nFundo + nMeio);
    const frente = outros.slice(nFundo + nMeio);
    /** os mais altos nas pontas, os mais baixos no meio */
    const pontasAltas = (fila: Bicho[]): Bicho[] => {
      const porAltura = [...fila].sort((a, b) => medidas.get(a)!.alto - medidas.get(b)!.alto);
      const saida: Bicho[] = [];
      porAltura.forEach((b, i) => (i % 2 ? saida.push(b) : saida.unshift(b)));
      return saida;
    };
    const FILEIRAS = { fundo: RAIO_DO_CANTEIRO + 0.75, meio: RAIO_DO_CANTEIRO + 1.6, frente: RAIO_DO_CANTEIRO + 2.45 };
    const DUPLA = 'dupla' as const;
    type Lugar = Bicho | typeof DUPLA;
    const larguraDe = (l: Lugar): number => (l === DUPLA ? 1.45 : medidas.get(l)!.largo);
    const lugares = new Map<Bicho, V2>();
    const dupla: { arco: { meu: V2; dele: V2 } | null } = { arco: null };
    /** espalha uma fileira no arco dela, centrada no rumo da foto; nas fileiras de trás, meio passo de lado (cada um aparece no vão de dois da frente) */
    const espalhar = (fila: Lugar[], r: number, meioPasso: number, centrarEm?: Lugar): void => {
      const total = fila.reduce((s, l) => s + larguraDe(l), 0);
      let s = -total / 2 + meioPasso;
      // quem deve ficar bem no meio da foto (a dupla): a fileira escorrega até ele cair no rumo
      if (centrarEm !== undefined) {
        let antes = 0;
        for (const l of fila) { if (l === centrarEm) break; antes += larguraDe(l); }
        s = -(antes + larguraDe(centrarEm) / 2);
      }
      for (const l of fila) {
        const w0 = larguraDe(l);
        const dA = (s + w0 / 2) / r;
        s += w0;
        if (l === DUPLA) {
          const um = noArco(r, dA - 0.36 / r), outro = noArco(r, dA + 0.36 / r);
          dupla.arco = { meu: um, dele: outro };
        } else lugares.set(l, noArco(r, dA));
      }
    };
    espalhar(pontasAltas(fundo), FILEIRAS.fundo, 0);
    espalhar(pontasAltas(meio), FILEIRAS.meio, 0.3);
    const daFrente: Lugar[] = pontasAltas(frente);
    daFrente.splice(Math.floor(daFrente.length / 2), 0, DUPLA);
    // o Pietro: a ponta da fileira da frente (é para lá que ele corre depois de apertar o timer)
    daFrente.push(e.pietro);
    espalhar(daFrente, FILEIRAS.frente, 0, DUPLA);
    const lugarDoPietro = lugares.get(e.pietro)!;
    lugares.delete(e.pietro);

    // ------------------------------------- o tripé, longe o bastante para caber todo mundo (o celular em pé pede mais)
    const aspecto = typeof innerWidth === 'number' && innerHeight > 0 ? innerWidth / innerHeight : 16 / 9;
    const pontos: V2[] = [...lugares.values(), lugarDoPietro, ...(dupla.arco ? [dupla.arco.meu, dupla.arco.dele] : [])];
    const ALTO_DA_ESTRELA = 8.2;
    const MIRA = 2.3; // um tico abaixo da lente: a foto olha a turma de cima
    let rTripe = TRIPE_PADRAO, fov = 46;
    for (let r = TRIPE_PADRAO; r <= 22; r += 0.5) {
      rTripe = r;
      // na vertical: do pé da fileira da frente à estrela
      const dFrente = r - FILEIRAS.frente;
      const baixo = Math.atan2(ALTURA_DA_LENTE - 0, dFrente) + Math.atan2(MIRA - ALTURA_DA_LENTE, r);
      const cima = Math.atan2(ALTO_DA_ESTRELA - ALTURA_DA_LENTE, r) - Math.atan2(MIRA - ALTURA_DA_LENTE, r);
      const vNec = 2 * Math.max(baixo, cima) * 1.12;
      // na horizontal: o mais de lado de todos, com folga de um ombro
      let hNec = 0;
      for (const p of pontos) {
        const dx = p.x - C.x, dz = p.z - C.z;
        const frenteDele = dx * sen + dz * cos;
        const lado = Math.abs(dx * cos - dz * sen) + 0.7;
        hNec = Math.max(hNec, 2 * Math.atan2(lado, r - frenteDele));
      }
      const vDoH = 2 * Math.atan(Math.tan(hNec / 2) / aspecto);
      fov = THREE.MathUtils.radToDeg(Math.max(vNec, vDoH));
      if (fov <= 50) break;
    }
    fov = THREE.MathUtils.clamp(fov, 38, 68);
    ondeDoTripe(rTripe);
    tripe.group.visible = estado.tripe = true;

    // ------------------------------------- cada um no seu lugar, de frente para a câmera
    const lente = new THREE.Vector3(tripe.group.position.x, ALTURA_DA_LENTE, tripe.group.position.z);
    for (const b of todos) {
      b.entrarEmServico();
      b.group.visible = true;
    }
    for (const [b, p] of lugares) {
      b.group.position.set(p.x, 0, p.z);
      b.group.rotation.y = Math.atan2(lente.x - p.x, lente.z - p.z);
      b.encarar(lente.x, lente.z);
      estado.lugares[etiqueta(b)] = { ...p };
    }
    const noTripe = PIETRO_NO_TRIPE();
    e.pietro.group.position.set(noTripe.x, 0, noTripe.z);
    e.pietro.encarar(tripe.group.position.x, tripe.group.position.z);
    e.pietro.abrirLeque(false);
    const vNoTripe = VALENTINA_NO_TRIPE();
    // a Valentina começa do lado do tripé, arrumando a turma, e vai para o lugar dela
    const lugarDaValentina = lugares.get(e.valentina);
    e.valentina.group.position.set(vNoTripe.x, 0, vNoTripe.z);
    e.valentina.encarar(C.x, C.z);
    // a dupla no meio da frente: quem joga à esquerda de quem olha da câmera? não importa — o Ari e o Renan, lado a lado
    const { meu, dele } = dupla.arco ?? { meu: noArco(FILEIRAS.frente, -0.1), dele: noArco(FILEIRAS.frente, 0.1) };
    const [doAri, doRenan] = [meu, dele];
    const [eu, par] = g.playerId() === ARI.id ? [doAri, doRenan] : [doRenan, doAri];
    const virado = (p: V2): number => Math.atan2(lente.x - p.x, lente.z - p.z);
    g.releasePlayer(eu.x, eu.z, virado(eu));
    g.releaseCompanion(par.x, par.z, virado(par));
    g.holdCompanion(lente.x, lente.z);
    g.lockPlayer(true);
    estado.lugares.ari = doAri;
    estado.lugares.renan = doRenan;

    // a tomada da arrumação: a turma de perto, um pouco de cima e de lado, com a árvore e a roda gigante atrás
    const meioDaTurma = new THREE.Vector3(...((): [number, number, number] => { const m = noArco(FILEIRAS.meio); return [m.x, 1.4, m.z]; })());
    const deLado = noArco(FILEIRAS.frente + 6.5, 0.12);
    const arrumando = { de: new THREE.Vector3(deLado.x, 2.6, deLado.z), para: meioDaTurma, fov: aspecto < 1 ? 64 : 48 };
    // a tomada do tripé: por cima do ombro da câmera, o tripé e o Pietro na frente e a turma lá atrás
    const atrasDoTripe = noArco(rTripe + 3.4, -0.05);
    const tripeAteATurma = new THREE.Vector3(tripe.group.position.x, 0.5, tripe.group.position.z).lerp(meioDaTurma, 0.3);
    const doTripe = { de: new THREE.Vector3(atrasDoTripe.x, 2.5, atrasDoTripe.z), para: tripeAteATurma, fov: aspecto < 1 ? 66 : 50 };
    cortar(arrumando);
    await g.wait(0.3);
    await g.escurecerTela(false);

    const conversa = async (falas: Array<readonly [string, string]>): Promise<void> => {
      for (const [quem, texto] of falas) await g.say([texto], quem);
    };
    const tem = (id: string): boolean => todos.some((b) => etiqueta(b) === id);
    await conversa([
      ['Valentina', 'Todo mundo na frente da árvore! Os mais altos atrás, os baixinhos na frente.'],
      ...(tem('girafa') ? [['Gina', 'Mais alta que eu não tem ninguém… vou pro cantinho de trás.'] as const] : []),
      ...(tem('cookie') ? [['Cookie', 'E eu fico do outro lado, pra equilibrar a foto.'] as const] : []),
      ['Valentina', `${A} e ${R} no meio, bem na frente. É o primeiro Natal de vocês!`],
    ]);
    // a Valentina vai para o lugar dela
    if (lugarDaValentina) {
      await Promise.race([e.valentina.irPara(lugarDaValentina.x, lugarDaValentina.z, 2.2), esperar(2.5)]);
      e.valentina.group.position.set(lugarDaValentina.x, 0, lugarDaValentina.z);
      e.valentina.encarar(lente.x, lente.z);
    }
    await ir(doTripe, 1.2);
    await conversa([['Pietro', 'Câmera no tripé, flash carregado… Timer de dez segundos. Lá vou eu!']]);

    // o timer: a luzinha pisca, e o Pietro corre para a ponta da frente
    estado.fase = 'correndo';
    g.som('clique');
    tripe.timer(4.2);
    await Promise.race([e.pietro.irPara(lugarDoPietro.x, lugarDoPietro.z, 3.2), esperar(3.2)]);
    e.pietro.group.position.set(lugarDoPietro.x, 0, lugarDoPietro.z);
    e.pietro.encarar(lente.x, lente.z);
    estado.lugares.pietro = { ...lugarDoPietro };

    // a foto vista do tripé: a turma inteira, a árvore acesa e a estrela
    const daLente = { de: lente.clone().addScaledVector(new THREE.Vector3(-sen, 0, -cos), 0.25), para: new THREE.Vector3(C.x, MIRA, C.z), fov };
    await ir(daLente, 1.4);
    estado.fase = 'xis';
    await conversa([['Valentina', 'Todo mundo pertinho… Olhem pra câmera!']]);
    // as poses: o leque aberto, a pose da Valentina, o six seven, os acenos
    e.pietro.abrirLeque(true);
    e.valentina.posar(4);
    e.gatito.sixSeven();
    e.flynn.comemorar(3);
    e.liz.acenar(3);
    for (const m of moradores) {
      const b = m.bicho as Bicho & { comemorar?(s: number): void; dancar?(s: number): void };
      b.comemorar?.(3);
      b.dancar?.(3);
    }
    await esperar(0.4);
    await g.say(['Xiiis!'], 'Todo mundo');
    // a foto é a tela DESTE quadro, sem o balão (que é HTML por cima)
    await esperar(0.25);
    estado.foto = await g.fotografarATela();
    g.som('fotoFlash');
    tripe.timer(null);
    flash.position.copy(camera.de).addScaledVector(camera.para.clone().sub(camera.de).normalize(), 0.35);
    flash.lookAt(camera.de);
    flash.visible = true;
    flashTempo = 0;
    flashDaFoto(P.flashDaFoto).opacity = 1;
    await esperar(1.0);
    g.soltarCoracoes(2);
    await conversa([[RENAN.name, 'Deixa eu ver como ficou!']]);

    // o cartão: a polaroid da turma
    estado.fase = 'cartao';
    try { await document.fonts.load('24px Kalam'); } catch { /* sem a fonte, a letra de reserva */ }
    await g.lerCarta(cartaoDaTurma(estado.foto));
    g.setFlag(FOTO_NA_ARVORE);
    if (!g.flag(MEMORIA_DA_FOTO)) {
      g.unlock({
        id: MEMORIA_DA_FOTO, title: 'A foto da turma', place: 'Parque Villa Lobos', icon: '📸',
        note: 'Feitas todas as brincadeiras do dia de Natal, anoiteceu no Villa-Lobos e a turma inteira se juntou em volta da árvore grande, com os pisca-piscas acesos. O Pietro armou a câmera no tripé, apertou o timer e correu pro lugar dele. "Xiiis!"',
      });
    }

    // de volta à tomada de lado, e a conversa de depois
    estado.fase = 'fim';
    e.pietro.abrirLeque(false);
    await ir(arrumando, 1.2);
    await conversa([
      ['Noel', 'Ho, ho, ho! Essa vai pendurada no bar de sucos.'],
      ['Valentina', 'E na capa da revista dos Gatitos. Feliz Natal, turma!'],
      [RENAN.name, 'Que dia… Bora pra casa? A última noite de Natal é nossa, no sofá.'],
    ]);

    // todo mundo de volta para onde estava (a Valentina e o Pietro, para a sessão de fotos de sempre)
    await g.escurecerTela(true);
    for (const { b, pos, giro, visivel } of guardados) {
      b.group.position.copy(pos);
      b.group.rotation.y = giro;
      b.group.visible = visivel;
      b.pararDeEncarar();
      if (e.deServico.has(b)) b.entrarEmServico();
      else b.voltarAPassear();
    }
    for (const [b, p] of [[e.valentina, e.sessaoDeFotos.valentina], [e.pietro, e.sessaoDeFotos.pietro]] as const) {
      b.group.position.set(p.x, 0, p.z);
    }
    e.pietro.group.rotation.y = Math.atan2(e.sessaoDeFotos.valentina.x - e.sessaoDeFotos.pietro.x, e.sessaoDeFotos.valentina.z - e.sessaoDeFotos.pietro.z);
    for (const m of moradores) {
      m.bicho.group.position.set(m.posto.x, 0, m.posto.z);
      m.bicho.group.rotation.y = m.giro;
      m.bicho.voltarAPassear();
    }
    if (e.moradores) e.moradores.trava.festa = false;
    e.corrida(true);
    tripe.group.visible = estado.tripe = false;
    filmando = false;
    rumo = null;
    g.setCameraOmbro(null);
    const volta = noArco(FILEIRAS.frente + 1.4, 0);
    g.releasePlayer(volta.x - cos * 0.4, volta.z + sen * 0.4, RUMO);
    g.releaseCompanion(volta.x + cos * 0.4, volta.z - sen * 0.4, RUMO);
    g.freeCompanion();
    g.bloquearTroca(false);
    e.ocupado.ativa = false;
    await g.wait(0.2);
    await g.escurecerTela(false);
    g.lockPlayer(false);
    estado.fase = 'nada';
  };

  const prompt = w.interact({
    id: 'natal:dia:foto-na-arvore', x: 0, z: 0, radius: 1.7, label: 'A foto da turma na árvore', icon: '📸',
    priority: 3,
    highlight: tripe.group,
    onInteract: async (g) => {
      if (e.ocupado.ativa || fotoFeita()) return;
      await tirarAFoto(g);
    },
  });
  w.onUpdate(() => {
    // o prompt mora entre o tripé e a árvore: quem chega pela praça acha antes de chegar ao tripé
    const t = tripe.group.position;
    prompt.moveTo(t.x - sen * 1.1, t.z - cos * 1.1);
    prompt.enabled = ceu === 'noite' && estado.tripe && !fotoFeita() && !e.ocupado.ativa;
  });
}

// ------------------------------------------------------------------ o cartão

const FLOCOS = Array.from({ length: 30 }, (_, i) => ({
  x: (i * 137.5) % 400, y: (i * 89.3) % 520, r: 1.4 + (i % 4) * 0.7, v: 9 + (i % 5) * 3, fase: i * 1.7,
}));

/** um floco de seis pontas, desenhado à mão */
function floco(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, giro: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.22, -r * 0.75);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.22, -r * 0.75);
    ctx.stroke();
  }
  ctx.restore();
}

/** uma estrelinha dourada de cinco pontas */
function estrela(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, giro: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = '#f2c24e';
  ctx.fill();
  ctx.strokeStyle = '#c98f1f';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

/**
 * O CARTÃO DA FOTO DA TURMA: o papel azul-noite com os flocos à mão e as estrelinhas, a POLAROID grande e torta (o
 * recorte 4 por 3 fechado na turma e na árvore, que no celular em pé é a largura inteira) presa por dois pedaços de fita, e a
 * legenda escrita à mão na barra branca, com a neve caindo devagar por cima.
 */
export function cartaoDaTurma(foto: string): MemoriaPintada {
  const img = new Image();
  if (foto) img.src = foto;
  return {
    id: 'cartao-da-foto-da-turma', titulo: 'A turma toda', lugar: 'Parque Villa Lobos, 25 de dezembro',
    legenda: 'Todo mundo em volta da árvore grande, com os pisca-piscas acesos.', proporcao: 0.8,
    pintar(ctx, w, h, t) {
      ctx.save();
      ctx.scale(w / 400, h / 500);
      // o papel: azul de noite de inverno, mais claro embaixo
      const papel = ctx.createLinearGradient(0, 0, 0, 500);
      papel.addColorStop(0, '#1f2d4f');
      papel.addColorStop(1, '#34497a');
      ctx.fillStyle = papel;
      ctx.fillRect(0, 0, 400, 500);
      // os flocos de enfeite e as estrelinhas, parados no papel
      ctx.strokeStyle = 'rgba(220,232,255,0.55)';
      ctx.lineWidth = 1.4;
      for (const [x, y, r, gg] of [[34, 40, 13, 0.2], [366, 52, 10, 0.7], [44, 452, 11, 1.1], [360, 462, 14, 0.4], [372, 300, 8, 0.9], [26, 270, 8, 0.3]] as const) floco(ctx, x, y, r, gg);
      for (const [x, y, r, gg] of [[78, 26, 7, 0.2], [318, 24, 6, 0.6], [20, 160, 5, 0.1], [384, 176, 6, 0.4], [92, 478, 6, 0.3], [304, 482, 7, 0.9]] as const) estrela(ctx, x, y, r, gg);

      // a polaroid, um tiquinho torta, com a sombra
      ctx.save();
      ctx.translate(200, 214);
      ctx.rotate(0.03);
      const L = 316, Aa = 237;
      ctx.fillStyle = 'rgba(5,10,25,0.35)';
      ctx.fillRect(-L / 2 - 12 + 5, -Aa / 2 - 12 + 7, L + 24, Aa + 74);
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(-L / 2 - 12, -Aa / 2 - 12, L + 24, Aa + 74);
      ctx.fillStyle = '#0e1426';
      ctx.fillRect(-L / 2, -Aa / 2, L, Aa);
      if (img.complete && img.naturalWidth > 0) {
        const W = img.naturalWidth, H = img.naturalHeight;
        // na tela deitada, o recorte fecha na turma e na árvore (da estrela ao pé da fileira da frente, que ficam
        // no meio da tela, um pouco abaixo); no celular em pé, a largura inteira, no meio
        const deitada = W >= H;
        const lw = deitada ? Math.min(W * 0.66, H * (4 / 3)) : Math.min(W, H * (4 / 3));
        const lh = lw * 0.75;
        const y0 = deitada ? THREE.MathUtils.clamp(H * 0.84 - lh, 0, H - lh) : (H - lh) / 2;
        ctx.drawImage(img, (W - lw) / 2, y0, lw, lh, -L / 2, -Aa / 2, L, Aa);
      }
      // a legenda na barra branca, à mão
      ctx.fillStyle = '#8c2638';
      ctx.textAlign = 'center';
      ctx.font = '24px Kalam, "Segoe Print", cursive';
      ctx.fillText('A turma toda 🎄', 0, Aa / 2 + 32);
      ctx.fillStyle = '#7a6a5c';
      ctx.font = '15px Kalam, "Segoe Print", cursive';
      ctx.fillText('Villa-Lobos · 25/12/2026', 0, Aa / 2 + 53);
      // as duas fitas que prendem a polaroid
      for (const [x, gg] of [[-L / 2 + 6, -0.6], [L / 2 - 6, 0.6]] as const) {
        ctx.save();
        ctx.translate(x, -Aa / 2 - 12);
        ctx.rotate(gg);
        ctx.fillStyle = 'rgba(232,214,170,0.85)';
        ctx.fillRect(-26, -9, 52, 18);
        ctx.restore();
      }
      ctx.restore();

      // embaixo, escrito no papel: o ano
      ctx.fillStyle = 'rgba(240,244,255,0.92)';
      ctx.textAlign = 'center';
      ctx.font = '22px Kalam, "Segoe Print", cursive';
      ctx.fillText('Feliz Natal!', 200, 446);

      // a neve caindo devagar por cima do cartão
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (const f of FLOCOS) {
        const y = (f.y + t * f.v) % 520 - 10;
        const x = f.x + Math.sin(t * 0.8 + f.fase) * 6;
        ctx.beginPath();
        ctx.arc(x, y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };
}
