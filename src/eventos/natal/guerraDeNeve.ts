/**
 * A GUERRA DE NEVE NO CAMPINHO (`docs/NATAL.md` §5.3, parte 2): a cena.
 *
 * As regras moram em `minigames/guerraDeNeve/` (sem gráfico); aqui é o que se
 * vê e se toca: a Gina convidando na boca do campinho de frisbee, a arrumação
 * (a turma nas duas arquibancadas do fundo, as coelhinhas em pé torcendo, os
 * dois times nas suas metades), o jogo (o E faz e joga, os gestos de cada um,
 * a bolinha voando, os farelos, quem sai indo para trás da linha), as rodadas,
 * o fim com a memória e a revanche, e a volta de todo mundo para onde estava.
 *
 * Quem anda é o motor (o jogador e o par) e os bichos (o Flynn e o Rocco): a
 * cada quadro a cena copia as posições para a partida, pede aos cérebros para
 * onde ir e leva cada corpo até lá. A partida devolve os eventos ("abaixou",
 * "armou", "soltou", "acertou"…) e a cena só anima.
 *
 * Enquanto a guerra dura (`estado.ativa`), o resto do parque fica de lado: a
 * corrida em volta da árvore e as brincadeiras da turma (`noParque.ts`), o
 * frisbee da quadra (`scenes/villaLobos.ts`) e as bolinhas soltas
 * (`bolinhasDeNeve.ts`).
 */
import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { ARREMESSO as ARREMESSO_DO_FLYNN, type Flynn } from '../../entities/bichos/Flynn';
import type { Gina } from '../../entities/bichos/Gina';
import type { CoelhaDaTorcida } from '../../entities/bichos/CoelhaDaTorcida';
import { ABAIXAR, MAOS_NO_CHAO } from '../../characters/CharacterRig';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { bleachers } from '../../world/props';
import { fundir } from '../../world/fundir';
import { Farelos, geometriaDaBolinha } from './bolinhasDeNeve';
import { BOLA, CAMPO_DO_CAMPINHO, Partida, type EventoDaGuerra, type Time } from '../../minigames/guerraDeNeve/regras';
import { Cerebro, JEITOS, type JeitoNaGuerra } from '../../minigames/guerraDeNeve/cerebro';

/** o que o resto do parque olha para saber se fica de lado */
export interface EstadoDaGuerra {
  ativa: boolean;
}

interface V2 { x: number; z: number }

/** a turma do parque de Natal, por papel */
export interface ElencoDaGuerra {
  gina: Gina;
  flynn: Flynn;
  rocco: Flynn;
  coelhas: CoelhaDaTorcida[];
  noel: Bicho;
  gatito: Bicho;
  valentina: Bicho;
  pietro: Bicho;
  liz: Bicho;
  josefina: Bicho;
  capy: Bicho;
  walter: Bicho;
  /** quem estava "de serviço" no parque (a cena manda nele) e quem passeava sozinho */
  deServico: ReadonlySet<Bicho>;
}

const C = CAMPO_DO_CAMPINHO;
/** a Gina na boca do campinho (ao lado do vão do alambrado oeste), onde convida */
export const GINA_NO_CAMPINHO: V2 = { x: 3.7, z: -7.4 };
const CONVITE: V2 = { x: 4.3, z: -6.6 };
/** a árbitra: em pé na frente do placar, do lado de lá (não tapa nada na câmera) */
const ARBITRA: V2 = { x: 18, z: -11.2 };
const MEIO_DO_CAMPO: V2 = { x: C.meio, z: (C.zMin + C.zMax) / 2 };
/** as duas arquibancadas do Natal, no fundo do campinho, viradas para a câmera */
const BANCO_Z = -12.3;
const BANCOS = { oeste: 14.2, leste: 21.8 } as const;
const LARGURA_DO_BANCO = 5.6;
/** o degrau de cada fila: a altura do assento e o recuo */
const FILAS = [{ y: 0.33, dz: 0 }, { y: 0.67, dz: -0.5 }, { y: 1.01, dz: -1 }] as const;
const MEMORIA = 'natal-2026-guerra-no-campinho';
const R_JOGADOR = 0.42;

const NOMES: Record<string, string> = { flynn: 'Flynn', rocco: 'Rocco' };

/** Monta a guerra de neve: as arquibancadas, o convite e o jogo. */
export function montarGuerraDeNeve(w: WorldBuilder, elenco: ElencoDaGuerra, estado: EstadoDaGuerra): void {
  const g0 = w.game;
  const { gina, flynn, rocco } = elenco;

  // ------------------------------------------------- as arquibancadas do Natal
  for (const x of [BANCOS.oeste, BANCOS.leste]) {
    const banco = fundir(bleachers(LARGURA_DO_BANCO));
    banco.name = 'arquibancada-da-guerra';
    w.add(w.place(banco, x, 0, BANCO_Z));
    w.blockBox(x, BANCO_Z - 0.5, LARGURA_DO_BANCO / 2, 0.78);
  }

  // ------------------------------------------------- as bolinhas e os farelos
  const geo = geometriaDaBolinha();
  const mat = toon(P.flocoDeNeve);
  const sobra: THREE.Mesh[] = [];
  const nova = (): THREE.Mesh => {
    const b = sobra.pop() ?? new THREE.Mesh(geo, mat);
    b.name = 'bolinha-da-guerra';
    b.castShadow = true;
    b.position.set(0, 0, 0);
    b.visible = true;
    return b;
  };
  const guardar = (b: THREE.Mesh): void => {
    b.removeFromParent();
    sobra.push(b);
  };
  const farelos = new Farelos(96);
  w.add(farelos.lote);

  // ------------------------------------------------- o relógio do jogo
  let agora = 0;
  const esperas: Array<{ quando: number; pronto: () => void }> = [];
  const esperar = (s: number): Promise<void> => new Promise((pronto) => esperas.push({ quando: agora + s, pronto }));
  const pulos: Array<{ b: Bicho; y0: number; t: number }> = [];
  const pular = (b: Bicho): void => {
    if (pulos.some((p) => p.b === b)) return;
    pulos.push({ b, y0: b.group.position.y, t: 0 });
  };

  // ------------------------------------------------- a partida
  type Fase = 'fora' | 'arrumando' | 'rodada' | 'intervalo' | 'fim';
  let fase: Fase = 'fora';
  let partida: Partida | null = null;
  const cerebros = new Map<string, Cerebro>();
  /** na mão de cada um, a bolinha que ainda não saiu */
  const naMao = new Map<string, THREE.Mesh>();
  /** as que voam, com a diferença da mão até o ponto das regras (some em 0,1 s) */
  const noAr = new Map<number, { malha: THREE.Mesh; desvio: THREE.Vector3 }>();
  /** quem saiu e está indo para trás da linha */
  const saindo = new Map<string, V2 & { chegou: boolean }>();
  /** quem a partida controla pelo corpo de bicho */
  const corpos: Record<string, Flynn> = { flynn, rocco };
  let travado = false;
  /** uma fala ou a troca de quem joga: o jogador fica parado */
  let segurando = 0;
  /** o último ponto mandado ao par (para não mandar de novo a cada quadro) */
  let ultimoDoPar: V2 | null = null;
  /** para o teste: os jeitos de quem joga contra e quantas rodadas para vencer */
  const ajustes: { jeitoDeles: JeitoNaGuerra | null; rodadas: number; jeitoDoPar: JeitoNaGuerra | null } = { jeitoDeles: null, rodadas: 2, jeitoDoPar: null };

  const ehDupla = (id: string): boolean => id === 'ari' || id === 'renan';
  const nomeDe = (g: GameAPI, id: string): string => (id === g.playerId() ? g.playerName() : id === g.companionId() ? g.companionName() : NOMES[id] ?? id);
  const artigo = (id: string): string => (id === 'flynn' || id === 'rocco' ? 'no' : '');
  const quemDe = (g: GameAPI, id: string): 'jogador' | 'parceiro' => (id === g.playerId() ? 'jogador' : 'parceiro');

  /** a altura de cada um (o cilindro do acerto) */
  const alturaDo = (b: Bicho): number => {
    const caixa = new THREE.Box3().setFromObject(b.group);
    return caixa.isEmpty() ? 1.6 : Math.max(1.1, caixa.max.y - b.group.position.y);
  };

  const novaPartida = (g: GameAPI): Partida => {
    const p = new Partida({
      campo: C,
      atletas: [
        { id: g.playerId(), time: 'nos', altura: 1.75 },
        { id: g.companionId(), time: 'nos', altura: 1.75 },
        { id: 'flynn', time: 'eles', altura: Math.min(2.1, alturaDo(flynn)) },
        { id: 'rocco', time: 'eles', altura: Math.min(2.2, alturaDo(rocco)) },
      ],
      rodadasParaVencer: ajustes.rodadas,
      rng: w.rng,
    });
    cerebros.clear();
    cerebros.set('flynn', new Cerebro(p, 'flynn', ajustes.jeitoDeles ?? JEITOS.flynn, w.rng));
    cerebros.set('rocco', new Cerebro(p, 'rocco', ajustes.jeitoDeles ?? JEITOS.rocco, w.rng));
    // os dois da dupla têm cérebro: só pensa quem NÃO é controlado (e troca com o T da partida)
    cerebros.set('ari', new Cerebro(p, 'ari', ajustes.jeitoDoPar ?? JEITOS.par, w.rng));
    cerebros.set('renan', new Cerebro(p, 'renan', ajustes.jeitoDoPar ?? JEITOS.par, w.rng));
    return p;
  };

  // ------------------------------------------------- quem estava onde (para devolver)
  interface Guardado { b: Bicho; pos: THREE.Vector3; giro: number }
  let guardados: Guardado[] = [];
  const guardar0 = (): void => {
    const todos = [gina, flynn, rocco, ...elenco.coelhas, elenco.noel, elenco.gatito, elenco.valentina, elenco.pietro, elenco.liz, elenco.josefina, elenco.capy, elenco.walter];
    guardados = todos.map((b) => ({ b, pos: b.group.position.clone(), giro: b.group.rotation.y }));
  };

  /** a turma vai para a arquibancada: sentados nos degraus, as coelhinhas e a Tia Liz em pé */
  const plateia = (): void => {
    const sentar = (b: Bicho, banco: keyof typeof BANCOS, fila: 0 | 1 | 2, dx: number): void => {
      const f = FILAS[fila];
      b.sentarEm(BANCOS[banco] + dx, BANCO_Z + f.dz - 0.04, 0, f.y);
    };
    sentar(elenco.gatito, 'oeste', 0, -1.3);
    sentar(elenco.walter, 'oeste', 0, 1.2);
    sentar(elenco.noel, 'oeste', 1, -0.4);
    sentar(elenco.josefina, 'oeste', 1, 1.6);
    sentar(elenco.capy, 'oeste', 2, -1.6);
    sentar(elenco.pietro, 'leste', 0, -1.5);
    sentar(elenco.valentina, 'leste', 1, 0.4);
    const emPe = (b: Bicho, p: V2): void => {
      b.entrarEmServico();
      b.group.position.set(p.x, 0, p.z);
      b.group.rotation.y = 0;
      b.encarar(MEIO_DO_CAMPO.x, MEIO_DO_CAMPO.z + 4);
    };
    emPe(elenco.liz, { x: 25.7, z: -11.5 });
    elenco.coelhas.forEach((c, i) => emPe(c, { x: 20.3 + i * 1.35, z: -11.15 + (i === 1 ? 0.15 : 0) }));
    emPe(gina, ARBITRA);
  };

  /** cada um no lugar de começo da rodada */
  const arrumar = (g: GameAPI, p: Partida): void => {
    for (const a of p.atletas) {
      const ini = p.posicaoInicial(a);
      if (a.id === g.playerId()) g.releasePlayer(ini.x, ini.z, ini.olhar);
      else if (a.id === g.companionId()) g.releaseCompanion(ini.x, ini.z, ini.olhar);
      else {
        const b = corpos[a.id];
        b.entrarEmServico();
        b.correr(false);
        b.group.position.set(ini.x, 0, ini.z);
        b.group.rotation.y = ini.olhar;
        b.encarar(C.meio - 3, ini.z);
      }
      a.x = ini.x; a.z = ini.z; a.olhar = ini.olhar;
    }
    g.lockPlayer(true);
    travado = true;
    g.holdCompanion(C.meio - 4, g.companionPosition().z);
    ultimoDoPar = null;
    for (const m of naMao.values()) guardar(m);
    naMao.clear();
    g.segurarNaCena(g.playerId(), null);
    g.segurarNaCena(g.companionId(), null);
    for (const v of noAr.values()) guardar(v.malha);
    noAr.clear();
    saindo.clear();
    for (const c of cerebros.values()) c.reiniciar();
  };

  const mostrarPlacar = (g: GameAPI): void => {
    if (!partida) return;
    g.showPlacar({ eu: `${g.playerName()} e ${g.companionName()}`, ele: 'Flynn e Rocco', meus: partida.placar.nos, dele: partida.placar.eles });
  };

  const rodar = async (g: GameAPI): Promise<void> => {
    if (!partida) return;
    mostrarPlacar(g);
    g.som('apito');
    g.toast(partida.rodada === 1 && partida.placar.nos + partida.placar.eles === 0 ? 'Gina: “Valendo!”' : `Gina: “Rodada ${partida.rodada}… valendo!”`, '🦒');
    fase = 'rodada';
    travado = true; // a sincronia do quadro solta
  };

  // ------------------------------------------------- começar
  const comecar = async (g: GameAPI): Promise<void> => {
    // a bolinha solta devolvida pelo par tem que terminar antes
    const soltas = w.root.userData.bolinhasDeNeve as { ocupado?: () => boolean } | undefined;
    for (let i = 0; i < 60 && soltas?.ocupado?.(); i++) await esperar(0.1);
    estado.ativa = true;
    fase = 'arrumando';
    g.lockPlayer(true);
    await g.escurecerTela(true);
    guardar0();
    plateia();
    partida = novaPartida(g);
    g.limitarJogador({ minX: C.meio + C.folgaDoMeio - R_JOGADOR, maxX: C.fundoNos + R_JOGADOR, minZ: C.zMin - R_JOGADOR, maxZ: C.zMax + R_JOGADOR });
    g.bloquearTroca(true);
    arrumar(g, partida);
    g.focusCamera(alvoDaCamera);
    g.enquadrar(17, 14.5);
    await esperar(0.3);
    await g.escurecerTela(false);
    await g.say(['Flynn e Rocco de um lado, vocês dois do outro. Gatitos e Dogões no mesmo time, só hoje!'], 'Gina');
    await rodar(g);
  };

  const alvoDaCamera = new THREE.Object3D();
  alvoDaCamera.position.set(MEIO_DO_CAMPO.x + 0.6, 0, MEIO_DO_CAMPO.z - 0.4);
  w.root.add(alvoDaCamera);

  // ------------------------------------------------- terminar (revanche ou volta)
  const terminar = async (g: GameAPI): Promise<void> => {
    if (!partida) return;
    fase = 'fim';
    const ganhamos = partida.vencedor === 'nos';
    g.lockPlayer(true);
    await esperar(1.1);
    g.som('apito');
    if (ganhamos) {
      g.comemorar('jogador');
      g.comemorar('parceiro');
      elenco.coelhas.forEach((c) => c.torcer(3));
      g.bump('natal.guerra.vitorias');
      await g.say([`Fim de jogo! Vitória de ${g.playerName()} e ${g.companionName()}!`], 'Gina');
      await g.say(['Tá, tá… foi sorte de principiante.'], 'Rocco');
      await g.say(['Sorte nada, eles desviam que nem gato! Revanche?'], 'Flynn');
      if (!g.flag(MEMORIA)) {
        g.setFlag(MEMORIA);
        g.unlock({
          id: MEMORIA, title: 'Guerra de neve no campinho', place: 'Parque Villa Lobos', icon: '☃️',
          note: 'No dia de Natal, o campinho de frisbee virou campo de batalha: a Gina apitou, a turma lotou a arquibancada, e os dois enfrentaram o Flynn e o Rocco na bolinha de neve — abaixa, aperta, joga e sai do caminho — até sobrar só o time deles de pé.',
        });
      }
    } else {
      flynn.comemorar(3);
      rocco.comemorar(3);
      elenco.coelhas.forEach((c) => c.ficarTimida(2));
      g.bump('natal.guerra.derrotas');
      await g.say(['Fim de jogo! Ponto para o Flynn e o Rocco!'], 'Gina');
      await g.say(['Ahá! Os Dogões não perdoam nem no Natal.'], 'Rocco');
      await g.say(['Foi por pouco! Bora mais uma?'], 'Flynn');
    }
    const i = await g.ask('Mais uma?', ['Revanche!', 'Chega por hoje']);
    if (i === 0) {
      await g.escurecerTela(true);
      partida = novaPartida(g);
      arrumar(g, partida);
      await esperar(0.3);
      await g.escurecerTela(false);
      await rodar(g);
      return;
    }
    await sair(g);
  };

  /** todo mundo de volta para onde estava, e o parque volta a ser o parque */
  const sair = async (g: GameAPI): Promise<void> => {
    fase = 'fora';
    await g.escurecerTela(true);
    for (const m of naMao.values()) guardar(m);
    naMao.clear();
    for (const v of noAr.values()) guardar(v.malha);
    noAr.clear();
    saindo.clear();
    g.segurarNaCena(g.playerId(), null);
    g.segurarNaCena(g.companionId(), null);
    g.mirarJogador(null);
    g.limitarJogador(null);
    g.bloquearTroca(false);
    g.showPlacar(null);
    g.focusCamera(null);
    g.setZoom(14);
    for (const { b, pos, giro } of guardados) {
      b.levantar();
      b.group.position.copy(pos);
      b.group.rotation.y = giro;
      b.pararDeEncarar();
      if (elenco.deServico.has(b)) b.entrarEmServico();
      else b.voltarAPassear();
    }
    flynn.correr(true);
    rocco.correr(true);
    g.releasePlayer(CONVITE.x - 0.4, CONVITE.z + 0.9, -Math.PI / 2);
    g.releaseCompanion(CONVITE.x - 1.3, CONVITE.z + 0.4, -Math.PI / 2);
    g.freeCompanion();
    partida = null;
    estado.ativa = false;
    await esperar(0.2);
    await g.escurecerTela(false);
    g.lockPlayer(false);
    travado = false;
  };

  // ------------------------------------------------- o convite
  const convite = w.interact({
    id: 'natal:dia:guerra-de-neve',
    x: CONVITE.x, z: CONVITE.z, radius: 1.6,
    label: 'Guerra de neve com a Gina', icon: '☃️',
    priority: 2,
    highlight: gina.group,
    onInteract: async (g) => {
      if (estado.ativa) return;
      gina.encarar(g.playerPosition().x, g.playerPosition().z);
      const primeira = !g.flag('natal:dia:guerra-convite');
      if (primeira) {
        await g.say(['Ei, vocês dois! O campinho tá todo branquinho… que tal uma guerra de neve?'], 'Gina');
        await g.say(['O Flynn e o Rocco já toparam. E o resto da turma quer arquibancada!'], 'Gina');
      } else {
        await g.say(['Mais uma guerra de neve? O apito tá aqui esperando.'], 'Gina');
      }
      const i = await g.ask('Topam?', ['Bora!', 'Agora não']);
      gina.pararDeEncarar();
      if (i !== 0) {
        await g.say(['Tá bom. Quando quiserem, é só chamar.'], 'Gina');
        return;
      }
      if (primeira) {
        g.setFlag('natal:dia:guerra-convite');
        await g.say([
          'Cada time do seu lado da risca do meio. Na neve, aperta E (ou o ✨) para abaixar e fazer a bolinha — abaixado não dá pra fugir, hein!',
          'Com ela na mão, E de novo joga em quem estiver na sua frente.',
          'A bolinha voa de verdade: viu vindo, sai do caminho! Quem leva, vai pra trás da linha de fundo.',
          'O time que ficar sem ninguém perde a rodada. Melhor de três!',
        ], 'Gina');
      }
      await comecar(g);
    },
  });

  // ------------------------------------------------- o botão do jogo (anda com quem joga)
  const botao = w.interact({
    id: 'natal:guerra:bolinha',
    x: 0, z: 0, radius: 1.5,
    label: 'Fazer bolinha de neve', icon: '❄️',
    priority: 8,
    onInteract: (g) => {
      if (!partida || fase !== 'rodada' || segurando > 0) return;
      const eu = g.playerId();
      const a = partida.atleta(eu);
      if (!a.vivo || !partida.livre(a)) return;
      if (!a.comBola) partida.fazer(eu);
      else {
        const alvo = partida.alvoNaFrente(eu, g.playerFacing());
        partida.jogar(eu, alvo?.id ?? null);
      }
    },
  });
  botao.enabled = false;

  // ------------------------------------------------- os eventos da partida, no corpo
  const tratar = (g: GameAPI, p: Partida, e: EventoDaGuerra): void => {
    switch (e.tipo) {
      case 'abaixou': {
        const id = e.atleta;
        if (ehDupla(id)) {
          const quem = quemDe(g, id);
          if (quem === 'parceiro') {
            const f = g.companionFacing(), q = g.companionPosition();
            g.holdCompanion(q.x + Math.sin(f), q.z + Math.cos(f));
            ultimoDoPar = null;
          }
          g.abaixarParaPegar(quem);
          void esperar(ABAIXAR * MAOS_NO_CHAO).then(() => {
            const a = p.atleta(id);
            if (!a.vivo || a.fazendo <= 0 || partida !== p) return;
            const pos = id === g.playerId() ? g.playerPosition() : g.companionPosition();
            g.som('cavar');
            farelos.espirrar(new THREE.Vector3(pos.x - 0.3, 0.05, pos.z), 5);
            const m = nova();
            naMao.set(id, m);
            g.segurarNaCena(id, m, 'upright');
          });
        } else {
          const b = corpos[id];
          b.seguir(b.x, b.z);
          b.pegarDoChao();
          void esperar(ARREMESSO_DO_FLYNN.PEGA).then(() => {
            const a = p.atleta(id);
            if (!a.vivo || a.fazendo <= 0 || partida !== p) return;
            farelos.espirrar(new THREE.Vector3(b.x + 0.3, 0.05, b.z), 5);
            const m = nova();
            b.maoDaBola.add(m);
            naMao.set(id, m);
          });
        }
        break;
      }
      case 'fez':
        // a malha já está na mão (pôs-se no meio do gesto); se o gesto foi rápido demais, põe agora
        if (!naMao.has(e.atleta)) {
          const m = nova();
          naMao.set(e.atleta, m);
          if (ehDupla(e.atleta)) g.segurarNaCena(e.atleta, m, 'upright');
          else corpos[e.atleta].maoDaBola.add(m);
        }
        break;
      case 'armou': {
        const alvo = e.alvo ? p.atleta(e.alvo) : null;
        if (ehDupla(e.atleta)) {
          const quem = quemDe(g, e.atleta);
          if (alvo) {
            if (quem === 'jogador') g.mirarJogador({ x: alvo.x, z: alvo.z });
            else g.holdCompanion(alvo.x, alvo.z);
          }
          if (quem === 'parceiro') ultimoDoPar = null;
          g.arremessar(quem);
        } else {
          const b = corpos[e.atleta];
          b.seguir(b.x, b.z);
          if (alvo) {
            b.group.rotation.y = Math.atan2(alvo.x - b.x, alvo.z - b.z);
            b.encarar(alvo.x, alvo.z);
          }
          b.arremessarDaMao(ARREMESSO_DO_FLYNN.SOLTA - BOLA.SOLTA);
        }
        break;
      }
      case 'soltou': {
        const id = e.atleta;
        g.som('lancar');
        const m = naMao.get(id) ?? nova();
        naMao.delete(id);
        const mao = m.parent ? m.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(e.bola.x, e.bola.y, e.bola.z);
        if (ehDupla(id)) g.segurarNaCena(id, null);
        w.root.add(m);
        m.position.copy(mao);
        noAr.set(e.bola.id, { malha: m, desvio: mao.sub(new THREE.Vector3(e.bola.x, e.bola.y, e.bola.z)) });
        break;
      }
      case 'caiu': {
        const v = noAr.get(e.bola.id);
        if (v) { guardar(v.malha); noAr.delete(e.bola.id); }
        farelos.espirrar(new THREE.Vector3(e.x, 0.06, e.z), 10);
        g.som('ploc');
        break;
      }
      case 'acertou': {
        const v = noAr.get(e.bola.id);
        if (v) { guardar(v.malha); noAr.delete(e.bola.id); }
        const ponto = new THREE.Vector3(e.bola.x, e.bola.y, e.bola.z);
        farelos.espirrar(ponto, 18, new THREE.Vector3(-e.bola.vx, 0, -e.bola.vz).normalize());
        g.som('ploc');
        const quem = e.atleta;
        // a bolinha que estava na mão de quem levou cai junto
        const naMaoDele = naMao.get(quem);
        if (naMaoDele) { guardar(naMaoDele); naMao.delete(quem); }
        if (ehDupla(quem)) aoLevarDaDupla(g, p, quem, e.restam);
        else {
          const b = corpos[quem];
          b.seguir(b.x, b.z);
          pular(b);
          b.aoSoar?.();
          g.toast(quem === 'rocco' ? 'Rocco: “Ei! Essa pegou no pelo!”' : 'Flynn: “Uau! Bem no número!”', '❄️');
          elenco.coelhas.forEach((c) => c.torcer(1.8));
          const fora = p.posicaoDeFora(p.atleta(quem));
          void esperar(0.55).then(() => { if (partida === p) saindo.set(quem, { x: fora.x, z: fora.z, chegou: false }); });
        }
        if (!ehDupla(e.dono)) corpos[e.dono].comemorar(1.2);
        break;
      }
      case 'fimDaRodada': {
        fase = 'intervalo';
        mostrarPlacar(g);
        void intervalo(g, p, e.vencedor);
        break;
      }
      case 'fim':
        break;
    }
  };

  /** alguém da dupla levou: quem era controlado passa o controle ao par (se o par ainda está de pé) */
  const aoLevarDaDupla = (g: GameAPI, p: Partida, quem: string, restam: number): void => {
    g.som('grito');
    g.segurarNaCena(quem, null);
    const fora = p.posicaoDeFora(p.atleta(quem));
    if (quem === g.playerId()) {
      g.pularJogador(0.14, 0.32);
      g.mirarJogador(null);
      if (restam > 0) {
        segurando += 1;
        void esperar(0.7).then(() => {
          if (partida !== p || fase !== 'rodada') { segurando -= 1; return; }
          const saiu = g.playerName();
          g.swapCharacters();
          g.toast(`${saiu}: “Fui! Agora é com você, ${g.playerName()}!”`, '❄️');
          ultimoDoPar = null;
          g.commandCompanion(fora.x, fora.z);
          saindo.set(quem, { x: fora.x, z: fora.z, chegou: false });
          segurando -= 1;
        });
      } else {
        g.toast(`${g.playerName()}: “Ai! Me pegaram!”`, '❄️');
      }
    } else {
      g.toast(`${g.companionName()}: “Ai! Me pegaram!”`, '❄️');
      ultimoDoPar = null;
      const f = g.companionFacing(), q = g.companionPosition();
      g.holdCompanion(q.x + Math.sin(f), q.z + Math.cos(f));
      void esperar(0.55).then(() => {
        if (partida !== p) return;
        g.commandCompanion(fora.x, fora.z);
        saindo.set(quem, { x: fora.x, z: fora.z, chegou: false });
      });
    }
  };

  /** entre uma rodada e outra: quem ganhou, o placar, e todo mundo de volta ao lugar */
  const intervalo = async (g: GameAPI, p: Partida, vencedor: Time): Promise<void> => {
    g.lockPlayer(true);
    travado = true;
    g.mirarJogador(null);
    if (vencedor === 'nos') elenco.coelhas.forEach((c) => c.torcer(2.4));
    else { flynn.comemorar(1.8); rocco.comemorar(1.8); }
    await esperar(1.2);
    if (partida !== p) return;
    if (p.fase === 'fim') { await terminar(g); return; }
    g.som('apito');
    await g.say([vencedor === 'nos' ? `Essa foi de ${g.playerName()} e ${g.companionName()}! ${p.placar.nos} a ${p.placar.eles}.` : `Essa foi do Flynn e do Rocco! ${p.placar.eles} a ${p.placar.nos} pra eles.`], 'Gina');
    await g.escurecerTela(true);
    p.novaRodada();
    arrumar(g, p);
    await esperar(0.25);
    await g.escurecerTela(false);
    await rodar(g);
  };

  // ------------------------------------------------- todo quadro
  const olharDoPar = (p: Partida, id: string): V2 => {
    const c = cerebros.get(id);
    const alvo = c?.alvoAtual ? p.atleta(c.alvoAtual) : null;
    if (alvo?.vivo) return alvo;
    const a = p.atleta(id);
    const vivos = p.vivosDo(p.adversario(a.time));
    return vivos.sort((x, y) => Math.hypot(x.x - a.x, x.z - a.z) - Math.hypot(y.x - a.x, y.z - a.z))[0] ?? { x: C.meio - 4, z: a.z };
  };

  w.onUpdate((dt) => {
    agora += dt;
    for (let i = esperas.length - 1; i >= 0; i--) {
      if (esperas[i].quando <= agora) esperas.splice(i, 1)[0].pronto();
    }
    for (let i = pulos.length - 1; i >= 0; i--) {
      const q = pulos[i];
      q.t += dt / 0.42;
      q.b.group.position.y = q.y0 + Math.sin(Math.min(1, q.t) * Math.PI) * 0.2;
      if (q.t >= 1) { q.b.group.position.y = q.y0; pulos.splice(i, 1); }
    }
    farelos.update(dt);

    // o convite: só com a guerra parada, e anda com a Gina (ela passeia um pouquinho)
    convite.enabled = !estado.ativa;
    if (!estado.ativa) convite.moveTo(gina.x + 0.6, gina.z + 0.8);

    const g = g0;
    const p = partida;
    const eu = g.playerPosition();
    botao.moveTo(eu.x, eu.z);
    if (!p || fase === 'fora' || fase === 'arrumando') {
      botao.enabled = false;
      return;
    }

    // 1. as posições, de quem anda pelo motor e pelos bichos, para a partida
    const idEu = g.playerId(), idPar = g.companionId();
    const aEu = p.atleta(idEu), aPar = p.atleta(idPar);
    aEu.x = eu.x; aEu.z = eu.z; aEu.olhar = g.playerFacing();
    const par = g.companionPosition();
    aPar.x = par.x; aPar.z = par.z; aPar.olhar = g.companionFacing();
    for (const id of ['flynn', 'rocco']) {
      const a = p.atleta(id), b = corpos[id];
      a.x = b.x; a.z = b.z; a.olhar = b.group.rotation.y;
    }

    // 2. quem o jogo controla: o cérebro diz para onde, o corpo vai
    if (fase === 'rodada') {
      for (const id of ['flynn', 'rocco']) {
        const a = p.atleta(id), b = corpos[id], c = cerebros.get(id)!;
        if (!a.vivo) continue;
        const i = c.pensar(dt);
        if (!p.livre(a)) continue;
        if (i.andar) {
          b.pararDeEncarar();
          b.correr(i.correr);
          b.seguir(i.x, i.z, i.correr ? c.jeito.correndo : c.jeito.velocidade);
        } else {
          b.seguir(b.x, b.z);
          b.correr(false);
          const o = olharDoPar(p, id);
          b.encarar(o.x, o.z);
        }
      }
      if (aPar.vivo) {
        const c = cerebros.get(idPar)!;
        const i = c.pensar(dt);
        if (p.livre(aPar)) {
          if (i.andar) {
            if (!ultimoDoPar || Math.hypot(ultimoDoPar.x - i.x, ultimoDoPar.z - i.z) > 0.3) {
              g.commandCompanion(i.x, i.z);
              ultimoDoPar = { x: i.x, z: i.z };
            }
          } else {
            const o = olharDoPar(p, idPar);
            g.holdCompanion(o.x, o.z);
            ultimoDoPar = null;
          }
        }
      }
    }

    // 3. quem saiu vai para trás da linha e fica olhando o jogo
    for (const [id, s] of saindo) {
      if (s.chegou) continue;
      if (ehDupla(id)) {
        const q = id === idPar ? par : eu;
        if (Math.hypot(q.x - s.x, q.z - s.z) < 0.7) { s.chegou = true; if (id === idPar) g.holdCompanion(MEIO_DO_CAMPO.x, MEIO_DO_CAMPO.z); }
      } else {
        const b = corpos[id];
        if (Math.hypot(b.x - s.x, b.z - s.z) < 0.15) { s.chegou = true; b.seguir(b.x, b.z); b.correr(false); b.encarar(MEIO_DO_CAMPO.x, MEIO_DO_CAMPO.z); }
        else b.seguir(s.x, s.z, 2.4);
      }
    }

    // 4. a partida anda
    for (const e of p.passo(dt)) tratar(g, p, e);

    // 5. as bolinhas no ar: o ponto das regras, com a diferença da mão sumindo
    const k = Math.exp(-dt * 14);
    for (const bola of p.bolas) {
      const v = noAr.get(bola.id);
      if (!v) continue;
      v.desvio.multiplyScalar(k);
      v.malha.position.set(bola.x, bola.y, bola.z).add(v.desvio);
      v.malha.rotation.x += dt * 9;
    }

    // 6. quem joga: trava enquanto abaixa ou arremessa, e o botão diz o que o E faz agora
    const livre = fase === 'rodada' && aEu.vivo && p.livre(aEu) && segurando === 0;
    const quer = !livre;
    if (quer !== travado) {
      g.lockPlayer(quer);
      if (!quer) g.mirarJogador(null);
      travado = quer;
    }
    botao.enabled = fase === 'rodada' && aEu.vivo;
    if (aEu.comBola) {
      const alvo = p.alvoNaFrente(idEu, aEu.olhar);
      botao.label = alvo ? `Jogar a bolinha ${artigo(alvo.id)} ${nomeDe(g, alvo.id)}` : 'Jogar a bolinha';
      botao.icon = '☃️';
    } else {
      botao.label = 'Fazer bolinha de neve';
      botao.icon = '❄️';
    }
  });

  w.aoDesmontar(() => {
    estado.ativa = false;
  });

  // o teste olha (e ajusta) por aqui
  w.root.userData.guerraDeNeve = {
    emJogo: () => estado.ativa,
    fase: () => fase,
    partida: () => partida,
    cerebros,
    ajustes,
    jeitos: JEITOS,
    convite,
    botao,
    naMao,
    noAr,
    saindo,
    farelos,
    arbitra: ARBITRA,
  };
}
