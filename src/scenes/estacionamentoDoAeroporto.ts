import * as THREE from 'three';
import type { SceneAmbient, SceneDef } from '../core/types';
import { PALETTE as P } from '../palette';
import { CAMADA_DO_REFLEXO, EspelhoDagua } from '../core/espelhoDagua';
import { flat, toon } from '../core/materials';
import { Vento } from '../core/shaders';
import type { WorldBuilder } from '../world/WorldBuilder';
import { fundir, fundirComoFundo } from '../world/fundir';
import { sombrasDeContato, type SombraNoChao } from '../world/furniture';
import { asfalto, dequeDeMadeira, tapeteDeGrama } from '../world/texturasDeChao';
import { pedrisco, type PeDePlanta } from '../world/plantasDeJardim';
import { comTextura, juntas, vidro } from '../world/aeroporto/kit';
import { NuvensAoLonge, NuvensNaAgua } from '../world/aeroporto/nuvensAoLonge';
import { por, texturaDePlaca, hex } from '../world/moveisDaBoutique';
import { PortaAutomatica } from '../world/aeroporto/estrutura';
import { COLUNA_DO_TERMINAL, terminalPorFora } from '../world/aeroporto/terminalPorFora';
import { granitoDoSaguao, escrever } from '../world/aeroporto/texturasDoAeroporto';
import { Jatos, baliza, laje, palmeirasImperiais } from '../world/aeroporto/avenidaDoAeroporto';
import { agapantoEmFaixa, bolaAparada, capimEmFaixa, lavandaEmFaixa, sebeAparada } from '../world/aeroporto/jardimPremium';
import { canteiroDeBambu } from '../world/aeroporto/mobiliario';
import { bandeiraDaWMB } from '../world/aeroporto/fimDaAvenida';
import { MastroComBandeira } from '../world/patioDaEscola';
import {
  CaixaDoSorriso, CancelaDeLuz, PLANTA_PREMIUM as T, coberturaDeAsa, coberturaDoCoracao, coracaoNoChao, esculturaDoAviaozinho,
  JARDINEIRA, floreiraRedonda, jardineira, placaDaVaga, pontoDeRecarga, posteDoLote, pulpitoDoManobrista, rosaDosVentos,
} from '../world/aeroporto/estacionamentoPremium';
import { BanheiraDoCeo, carroElegante, luminosoDeTaxi, type TipoDeCarro } from '../world/aeroporto/carrosElegantes';
import { CameraDePerto, relogio, ritmoDoAeroporto } from '../eventos/aeroporto/ajudantes';
import { MalasNaMao } from '../eventos/aeroporto/malasNaMao';
import { Mirante } from '../eventos/aeroporto/mirante';
import { descobriramOCoracaoDeSol, montarDescobertas } from '../eventos/aeroporto/noEstacionamento';
import { montarBebitoNoAeroporto } from '../eventos/bebitoMobile/noAeroporto';

/**
 * ======================================= O ESTACIONAMENTO DO AEROPORTO (a vibe premium)
 *
 * Do lado de fora do terminal da viagem dos bebitos (pedido do Renan, 2026-12-23: "faça o
 * estacionamento do aeroporto, tem que ser algo chique com uma vibe premium pois aeroporto é
 * coisa chique"). É onde o Bebito para quando a viagem de carro chega, e por onde se entra no
 * saguão (`scenes/aeroporto.ts`). Só existe com a viagem na página (hoje, no `?aeroporto`).
 *
 * A PLANTA está desenhada em `PLANTA_PREMIUM` (`world/aeroporto/estacionamentoPremium.ts`).
 *
 * O SOL DAQUI vem da esquerda (`PLANTA_PREMIUM.sol`), e não da direita como nos outros cenários (o motor só muda a
 * direção pelo `g.luzDoCeu`, e por isso ela entra no primeiro quadro, e não no `ambient`): é ele que
 * passa pelo coração recortado na cobertura da vaga dos dois e desenha um coração de luz no
 * chão, do lado em que eles descem do carro. É a sombra de verdade, sem truque nenhum.
 */

const AMBIENTE: SceneAmbient = {
  sky: P.skyDay, fog: 0xbfe6f7, fogNear: 130, fogFar: 330,
  sunColor: 0xfff2d6, sunIntensity: 1.9, sunDir: T.sol, ambientColor: 0xd8f0ff, ambientIntensity: 1.12,
};

const SECO = T.espelhos.agua;
const { x0: LX0, x1: LX1 } = T.lote;
const { z0: DZ0, z1: DZ1 } = T.desembarque;
const { z0: CZ0, z1: CZ1 } = T.corredor;
const { x0: PX0, x1: PX1 } = T.passeio;

/** o meio da vaga `n` da fila A, contada do passeio para a esquerda (0 é a do coração) ou para a direita (0 é a do CEO) */
const daEsquerda = (n: number): number => T.coracao.x - n * T.vaga;
const daDireita = (n: number): number => T.ceo.x + 0.0 + n * T.vaga;

/** tudo o que o teste precisa achar */
export const depuracaoDoEstacionamento: { cancela?: CancelaDeLuz; mirante?: Mirante; malas?: MalasNaMao; agua?: EspelhoDagua; passar?: () => Promise<void>; ritmo: typeof ritmoDoAeroporto } = { ritmo: ritmoDoAeroporto };

// ================================================================== o chão

function chao(w: WorldBuilder): void {
  w.ground({ width: 900, depth: 900, color: P.grass, textura: tapeteDeGrama(9), pedaco: [18, 18] });
  let y = 0.002;
  /** um decalque na fila, com a geometria em metros do mundo */
  const pinta = (geos: THREE.BufferGeometry[], cor: number, mapa?: THREE.Texture, glow = 0): THREE.Mesh => {
    const m = w.patch(0, 0, 1, 1, cor, 0, (y += 0.001));
    m.geometry.dispose();
    m.geometry = juntas(geos);
    m.rotation.set(0, 0, 0);
    m.material = toon(cor, { decal: true, mapa, glow });
    return m;
  };
  const { avenida: av, mirante: mi } = T, alem = 120;
  // o jardim de pedrisco branco (do pé da via até as vagas), e as beiras do lote
  pinta([laje(LX0 - 0.4, LX1 + 2.2, DZ1, CZ0), laje(LX0 - 0.4, LX1 + 2.2, 18.4, 21.4), laje(LX1 - 0.4, LX1 + 0.9, CZ1, 21.4)], P.aeroVasoBranco, pedrisco());
  // (e os canteiros da avenida, por onde o Bebito chega)
  pinta([laje(LX1 - 1.7, LX1 + 0.6, 21.4, 64), laje(av.x1 + 2.4, av.x1 + 4.7, DZ1, 64)], P.aeroVasoBranco, pedrisco());
  // a esplanada e as calçadas, de granito
  pinta([laje(-60, 70, T.fachada - 3, DZ0), laje(PX0, PX1, DZ1, CZ0 + 0.2), laje(av.x1, av.x1 + 2.4, DZ1, alem), laje(LX1 + 0.6, av.x0, DZ1, CZ0), laje(LX1 + 0.6, av.x0, CZ1, alem)], P.aeroGranito, granitoDoSaguao(2.4));
  // o asfalto liso: a via do desembarque, a avenida e o corredor
  pinta([laje(-120, 120, DZ0, DZ1), laje(av.x0, av.x1, DZ1, alem), laje(LX0, av.x0, CZ0, CZ1)], P.aeroPista, asfalto());
  // as vagas: placas de granito escuro, com a do coração e a do CEO mais claras
  pinta([laje(LX0, T.coracao.x - T.vaga / 2, 2, CZ0), laje(T.ceo.x + T.vaga / 2, LX1, 2, CZ0), laje(LX0, LX1 - 0.4, CZ1, 18.4)], P.aeroGranitoEscuro, granitoDoSaguao(2.4));
  pinta([laje(T.coracao.x - T.vaga / 2, T.coracao.x + T.vaga / 2, 2, CZ0), laje(T.ceo.x - T.vaga / 2, T.ceo.x + T.vaga / 2, 2, CZ0)], P.aeroVasoBranco, granitoDoSaguao(2.4));
  // o deque do mirante
  pinta([laje(mi.x0, mi.x1, mi.z0, mi.z1)], P.aeroRipado, dequeDeMadeira(2.4));
  // a guia clara, em volta de tudo o que é asfalto
  const guia: THREE.BufferGeometry[] = [], g = 0.26;
  guia.push(laje(-120, 120, DZ0 - g, DZ0), laje(-120, av.x0, DZ1, DZ1 + g), laje(av.x1, 120, DZ1, DZ1 + g));
  guia.push(laje(av.x0 - g, av.x0, DZ1, CZ0), laje(av.x0 - g, av.x0, CZ1, alem), laje(av.x1, av.x1 + g, DZ1, alem));
  guia.push(laje(LX1 + 0.6, av.x0, CZ0 - g, CZ0), laje(LX1 + 0.6, av.x0, CZ1, CZ1 + g));
  pinta(guia, P.aeroVasoBranco);
  // os FIOS DE LUZ embutidos: na guia da via e da avenida, entre uma vaga e outra e em volta da do coração
  const fio: THREE.BufferGeometry[] = [], f = 0.045;
  fio.push(laje(-120, 120, DZ0 - g / 2 - f / 2, DZ0 - g / 2 + f / 2), laje(-120, av.x0, DZ1 + g / 2 - f / 2, DZ1 + g / 2 + f / 2), laje(av.x0 - g / 2 - f / 2, av.x0 - g / 2 + f / 2, CZ1, alem), laje(av.x1 + g / 2 - f / 2, av.x1 + g / 2 + f / 2, DZ1, alem));
  for (let x = T.coracao.x - T.vaga * 1.5; x > LX0 + 0.5; x -= T.vaga) fio.push(laje(x - f, x + f, 2.3, CZ0 - 0.25));
  for (let x = T.ceo.x + T.vaga / 2; x < LX1 - 0.5; x += T.vaga) fio.push(laje(x - f, x + f, 2.3, CZ0 - 0.25));
  for (let x = LX0 + 1.1; x < LX1 - 0.6; x += T.vaga) fio.push(laje(x - f, x + f, CZ1 + 0.25, 18.1));
  fio.push(laje(PX0 + 0.12 - f, PX0 + 0.12 + f, DZ1 + 0.4, 1.7), laje(PX1 - 0.12 - f, PX1 - 0.12 + f, DZ1 + 0.4, 1.7));
  pinta(fio, P.aeroLuzQuente, undefined, 0.9);
  // a tinta: os traços das duas ruas, a faixa de pedestres e as setas do corredor
  const tinta: THREE.BufferGeometry[] = [], meioDaVia = (DZ0 + DZ1) / 2, meioDaAvenida = (av.x0 + av.x1) / 2;
  for (let x = -118; x < 118; x += 6) if (Math.abs(x + 1.5 - T.porta) > 5 && Math.abs(x + 1.5 - meioDaAvenida) > 5) tinta.push(laje(x, x + 3, meioDaVia - 0.07, meioDaVia + 0.07));
  for (let z = DZ1 + 3; z < alem; z += 6) if (z + 3 < CZ0 - 1 || z > CZ1 + 1) tinta.push(laje(meioDaAvenida - 0.07, meioDaAvenida + 0.07, z, z + 3));
  for (let i = 0; i < 6; i++) tinta.push(laje(PX0 + 0.25 + i * 0.86, PX0 + 0.25 + i * 0.86 + 0.46, DZ0 + 0.25, DZ1 - 0.25));
  for (const [x, s] of [[15.5, -1], [-13.5, -1]] as const) {
    const seta = new THREE.Shape();
    seta.moveTo(s * 1.3, 0); seta.lineTo(s * 0.35, 0.62); seta.lineTo(s * 0.35, 0.2); seta.lineTo(-s * 1.2, 0.2); seta.lineTo(-s * 1.2, -0.2); seta.lineTo(s * 0.35, -0.2); seta.lineTo(s * 0.35, -0.62); seta.closePath();
    tinta.push(new THREE.ShapeGeometry(seta).rotateX(-Math.PI / 2).translate(x, 0, T.corredor.meio));
  }
  pinta(tinta, P.aeroTaxi);
  // a vaga dos bebitos: o coração no chão, e o nome dos dois pintado no asfalto, na boca dela
  const c = coracaoNoChao(1.9, P.aeroCoral);
  c.position.set(T.coracao.x, (y += 0.001), T.coracao.z + 0.1); c.renderOrder = 60;
  w.root.add(c);
  const nome = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6).rotateX(-Math.PI / 2), flat(0xffffff, 0.999, true).clone());
  (nome.material as THREE.MeshBasicMaterial).map = texturaDePlaca('aero-vaga-dos-bebitos', 640, 160, (k, l, a) => { k.clearRect(0, 0, l, a); k.fillStyle = hex(P.aeroTaxi); k.textAlign = 'center'; k.textBaseline = 'middle'; escrever(k, 'BEBITOS', l / 2, a * 0.55, 132, l - 20, 900); });
  nome.position.set(T.coracao.x, y, CZ0 + 0.52); nome.renderOrder = 60; nome.userData.semSombra = true;
  w.root.add(nome);
}

// ================================================================== a cena

export const estacionamentoDoAeroporto: SceneDef = {
  id: 'estacionamento-do-aeroporto',
  name: 'Aeroporto',
  subtitle: 'o estacionamento',
  ambient: AMBIENTE,
  spawn: { x: T.porta, z: -14.4, facing: 0 },
  entries: { 'do-saguao': { x: T.porta, z: -14.4, facing: 0 }, 'do-carro': { ...T.descida }, mirante: { x: T.mirante.banco.x + 3, z: T.mirante.banco.z, facing: -Math.PI / 2 } },
  build(w) {
    const g0 = w.game, t = relogio(w), cam = new CameraDePerto(g0, t), vento = new Vento();
    let comSol = false;
    w.onUpdate(() => { if (!comSol) { comSol = true; g0.luzDoCeu({ sunDir: T.sol }); } });
    chao(w);
    w.setBounds(T.mirante.x0 + 0.5, T.fachada + 0.9, LX1 + 1.7, 19.4);
    const sombras: SombraNoChao[] = [];
    const sombra = (x: number, z: number, largura: number, fundura: number, giro = 0): void => { sombras.push({ x, y: 0.02, z, largura, fundura, giro }); };
    const malas = new MalasNaMao(w);
    depuracaoDoEstacionamento.malas = malas;

    // ------------------------------------------------ o terminal: a fachada, a porta que abre e as colunas
    const colunas = [-24.5, -17, -9.6, 9.6, 17, 24.5, 32];
    const terminal = w.add(fundir(w.place(terminalPorFora({ x0: -31, x1: 38, colunas }), T.porta, 0, T.fachada)));
    for (const x of colunas) w.blockCircle(T.porta + x, T.fachada + COLUNA_DO_TERMINAL, 0.42);
    w.blockBox(-15.8, T.fachada - 0.3, 14.6, 0.7); w.blockBox(22.8, T.fachada - 0.3, 17.6, 0.7);
    const porta = new PortaAutomatica({ pt: 'Saída', en: 'Exit · Táxi', picto: ['taxi'] }, { pt: 'Embarque', en: 'Departures', picto: ['decolagem'] });
    w.add(fundir(w.place(porta.group, T.porta, 0, T.fachada)));
    for (const s of [-1, 1]) w.blockBox(T.porta + s * 2.75, T.fachada + 0.4, 1.0, 0.5);
    w.onUpdate((dt) => { const p = g0.playerPosition(); porta.alvo = Math.hypot(p.x - T.porta, p.z - T.fachada) < 3.6 ? 1 : 0; porta.update(dt); });
    w.door({ x: T.porta, z: T.fachada + 1.5, to: 'aeroporto', entry: 'porta', label: 'Entrar no aeroporto', icon: '✈️' });

    // ------------------------------------------------ a esplanada: os bambus, as floreiras, o manobrista e as balizas
    const esplanada = new THREE.Group();
    const poe = <O extends THREE.Object3D>(o: O, x: number, z: number, giro = 0, pai: THREE.Object3D = esplanada, y = 0): O => { o.position.set(x, y, z); o.rotation.y = giro; pai.add(o); return o; };
    for (const [x, n] of [[-19.4, 3], [-11.6, 8], [15.6, 12], [23.2, 5]] as const) { poe(canteiroDeBambu(3.4, 0.95, 1.75, n, true), x, T.fachada + 0.95); w.blockBox(x, T.fachada + 0.95, 1.7, 0.5); sombra(x, T.fachada + 0.95, 4.2, 1.8); }
    for (const x of [T.porta - 4.75, T.porta + 4.75]) { poe(floreiraRedonda(), x, T.fachada + 1.75).scale.setScalar(1.25); w.blockCircle(x, T.fachada + 1.75, 0.58); sombra(x, T.fachada + 1.75, 1.9, 1.9); }
    for (let x = -20; x < 34; x += 3.4) if (Math.abs(x - T.porta) > 3.1) { poe(baliza(), x, DZ0 - 0.62); w.blockCircle(x, DZ0 - 0.62, 0.16); }
    const onde = { pulpito: { x: 10.4, z: -12.9 }, caixa: { x: 3.75, z: 0.55 }, escultura: { x: -8.6, z: -2.65 } };
    const pulpito = w.add(fundir(w.place(pulpitoDoManobrista(), onde.pulpito.x, 0, onde.pulpito.z)));
    w.blockBox(onde.pulpito.x, onde.pulpito.z - 0.12, 0.62, 0.5); sombra(onde.pulpito.x, onde.pulpito.z, 1.6, 1.0);
    w.add(fundirComoFundo(esplanada));
    const bandeiras = ([['brasil', 0], [bandeiraDaWMB(), 1.3], ['venezuela', 2.4]] as const).map(([qual, fase], i) => { const m = new MastroComBandeira(qual, 8.2, 2.3, fase); w.add(fundir(w.place(m.group, 24.6 + i * 3.1, 0, -12.6))); return m; });
    w.onUpdate((dt) => { for (const b of bandeiras) b.update(dt); });

    // ------------------------------------------------ os espelhos d'água, a escultura e os jatos
    const { z0: EZ0, z1: EZ1, xs } = T.espelhos, fundo = (EZ0 + EZ1) / 2, bordas = new THREE.Group();
    const agua = new EspelhoDagua(juntas(xs.map(([a, b]) => new THREE.PlaneGeometry(b - a, EZ1 - EZ0).rotateX(-Math.PI / 2).translate((a + b) / 2, SECO, fundo))), { cor: P.aeroAguaFunda, altura: SECO, forca: 0.3, ondas: 0.9 });
    depuracaoDoEstacionamento.agua = agua;
    w.add(agua.malha);
    w.aoDesmontar(() => agua.dispose());
    for (const [a, b] of xs) {
      const L = b - a, granito = (l: number, p: number, x: number, z: number): void => { const m = comTextura(new THREE.BoxGeometry(l, 0.3, p), granitoDoSaguao(2.4), P.aeroGranito); m.position.set(x, 0.15, z); bordas.add(m); };
      for (const s of [-1, 1]) {
        granito(L + 0.84, 0.42, (a + b) / 2, fundo + s * ((EZ1 - EZ0) / 2 + 0.2)); granito(0.42, EZ1 - EZ0, (a + b) / 2 + s * (L / 2 + 0.2), fundo);
        por(bordas, new THREE.BoxGeometry(L, 0.035, 0.03), toon(P.aeroLuzQuente, { glow: 0.9 }), (a + b) / 2, 0.235, fundo + s * ((EZ1 - EZ0) / 2 - 0.012)).userData.semSombra = true;
      }
      w.blockBox((a + b) / 2, fundo, L / 2 + 0.42, (EZ1 - EZ0) / 2 + 0.42);
    }
    w.add(fundirComoFundo(bordas));
    const escultura = w.add(fundir(w.place(esculturaDoAviaozinho(), onde.escultura.x, 0.1, onde.escultura.z, 0.42)));
    escultura.scale.setScalar(1.22);
    const pontos: Array<[number, number]> = [];
    for (let x = -13.6; x < -2.6; x += 1.9) if (Math.abs(x - onde.escultura.x) > 3.4) pontos.push([x, EZ0 + 0.75]);
    for (let x = 7.4; x < 18.4; x += 1.9) pontos.push([x, EZ0 + 0.75]);
    const jatos = new Jatos(pontos, 0.5, SECO);
    jatos.malha.layers.enable(CAMADA_DO_REFLEXO);
    w.add(jatos.malha);
    let tempo = 0;
    // o céu: as nuvens de longe só para as câmeras baixas; da câmera de sempre, umas pequenas que passam no reflexo
    const nuvens = new NuvensAoLonge(5, 733), naAgua = new NuvensNaAgua({ x: T.porta, z: fundo });
    w.root.add(nuvens.group, naAgua.malha);
    w.onUpdate((dt) => {
      tempo += dt; agua.update(dt); jatos.update(dt, tempo, agua); vento.tique(dt);
      const baixa = g0.emCameraDeCena();
      nuvens.group.visible = baixa; naAgua.malha.visible = !baixa;
      if (baixa) nuvens.update(dt, 0, 0); else naAgua.update(dt, g0.anguloDaCamera());
    });

    // ------------------------------------------------ o jardim: palmeiras nas pontas, a lavanda, o capim e as sebes na régua
    const palmeiras = w.add(palmeirasImperiais([{ x: -18.2, z: -2.4, escala: 0.94, semente: 3 }, { x: 31.2, z: 1.5, escala: 1.0, semente: 21 }, { x: 31.2, z: 12, escala: 1.03, semente: 8 }, { x: 31.2, z: 22.5, escala: 0.98, semente: 33 }, { x: 31.2, z: 33, escala: 1.04, semente: 14 }, { x: 20.9, z: 33, escala: 1.0, semente: 40 }], vento));
    w.blockCircle(-18.2, -2.4, 0.45);
    agua.refletir(terminal, escultura, palmeiras, malas.pecas.ari, malas.pecas.renan);
    const roxas: PeDePlanta[] = [], capim: PeDePlanta[] = [], sebes = new THREE.Group();
    const faixa = (lista: PeDePlanta[], x0: number, x1: number, z: number, passo: number, escala: number): void => { for (let x = x0; x <= x1; x += passo) lista.push({ x: x + Math.sin(x * 7.1) * 0.08, z: z + Math.sin(x * 4.3) * 0.1, escala: escala + Math.sin(x * 9.7) * 0.05, semente: x * 3.3 + z }); };
    faixa(roxas, -20.6, -1.6, 0.42, 0.55, 0.52); faixa(roxas, 6.0, 19.4, 0.42, 0.55, 0.52);
    faixa(capim, -20.4, -15.9, -4.9, 0.8, 0.72); faixa(capim, -20.6, -16.0, -1.0, 0.8, 0.66);
    faixa(roxas, LX0 + 0.4, LX1 - 1.4, 19.35, 0.6, 0.55);
    // a beira da avenida: a lavanda e o capim por fora das palmeiras, e a sebe na régua fechando
    const { x1: AX1 } = T.avenida;
    for (let z = 22.2; z < 62; z += 0.95) { roxas.push({ x: LX1 - 0.35 + Math.sin(z * 5) * 0.12, z, escala: 0.6, semente: z * 7 }); roxas.push({ x: AX1 + 3.1 + Math.sin(z * 4) * 0.12, z, escala: 0.6, semente: z * 5 }); }
    for (let z = DZ1 + 1.4; z < 21.5; z += 0.95) roxas.push({ x: AX1 + 3.1 + Math.sin(z * 4) * 0.12, z, escala: 0.6, semente: z * 5 });
    w.add(lavandaEmFaixa(roxas, vento)); w.add(capimEmFaixa(capim, vento));
    for (const [a, b] of [[LX0, PX0 - 1.0], [PX1 + 1.0, LX1 - 0.2]] as const) { poe(sebeAparada(b - a, 0.5, 0.5), (a + b) / 2, 1.35, 0, sebes, 0.23); w.blockBox((a + b) / 2, 0.9, (b - a) / 2, 0.7); }
    poe(sebeAparada(LX1 - LX0 - 0.6, 0.66, 0.7), (LX0 + LX1) / 2 - 0.3, 20.35, 0, sebes, 0.31);
    for (let x = LX0 + 1.4; x < LX1 - 1; x += 5.8) poe(bolaAparada(0.52), x, 20.35, 0, sebes, 0.98);
    for (const [a, b] of [[DZ1 + 0.9, CZ0 - 0.9], [CZ1 + 1.7, 20.2]] as const) { poe(sebeAparada(b - a, 0.62, 0.6), LX1 + 0.15, (a + b) / 2, Math.PI / 2, sebes, 0.29); w.blockBox(LX1 + 0.15, (a + b) / 2, 0.32, (b - a) / 2); }
    poe(sebeAparada(40.6, 0.62, 0.62), LX1 - 1.36, 42.0, Math.PI / 2, sebes, 0.29); poe(sebeAparada(68, 0.62, 0.62), AX1 + 4.36, 28.4, Math.PI / 2, sebes, 0.29);
    w.add(fundirComoFundo(sebes));
    // (a sebe de trás da fila B e a ponta do jardim fecham o lote)
    w.blockBox((LX0 + LX1) / 2, 20.35, (LX1 - LX0) / 2, 0.45);
    w.blockBox(-19.0, -3.4, 2.4, 1.9);

    // ------------------------------------------------ as coberturas, a recarga e os carros dos outros
    const lote = new THREE.Group();
    const naVaga = (cor: number, x: number, z: number, giro: number, tipo: TipoDeCarro, placa: string): void => { poe(carroElegante(cor, tipo, placa), x, z, giro, lote); w.blockBox(x, z, 1.0, 2.36); sombra(x, z, 2.5, 5.3); };
    poe(coberturaDeAsa(4), daEsquerda(3.5), T.filaA, 0, lote); poe(coberturaDeAsa(2), daDireita(1.5), T.filaA, 0, lote);
    for (const x of [daEsquerda(2.5), daEsquerda(4.5), daDireita(1.5)]) { poe(pontoDeRecarga(), x, 2.3, 0, lote); w.blockCircle(x, 2.2, 0.3); }
    for (const x of [daEsquerda(2), daEsquerda(3), daEsquerda(4), daEsquerda(5), daDireita(1), daDireita(2)]) w.blockCircle(x, 2.05, 0.25);
    naVaga(P.aeroCourinoAzul, daEsquerda(2), T.filaA, Math.PI, 'seda', 'ZZZ-1010'); // (é do coala: a placa ronca)
    naVaga(P.aeroCoral, daEsquerda(3), T.filaA, Math.PI, 'cupe', 'WMB-0067');
    naVaga(P.aeroAco, daEsquerda(5), T.filaA, Math.PI, 'suv', 'CAFE-100'); // (da Dona Filó)
    naVaga(P.aeroGrafite, daDireita(2), T.filaA, Math.PI, 'seda', 'VOO-1508');
    naVaga(P.aeroAluminio, LX0 + 1.1 + T.vaga * 1.5, T.filaB, 0, 'cupe', 'ZOOM-2020');
    naVaga(P.aeroMarca, LX0 + 1.1 + T.vaga * 4.5, T.filaB, Math.PI, 'suv', 'MAPA-2424');
    naVaga(P.aeroVasoBranco, LX0 + 1.1 + T.vaga * 11.5, T.filaB, 0, 'seda', 'TCHAU-01');
    // o táxi e o carro de quem foi deixar alguém, no meio-fio do desembarque
    for (const [cor, x, tipo, placa] of [[P.aeroPlaca, 13.6, 'seda', 'TAXI-001'], [P.aeroGrafite, 21.2, 'suv', 'BEIJO-22']] as const) { poe(carroElegante(cor, tipo, placa), x, DZ0 + 1.35, -Math.PI / 2, lote); w.blockBox(x, DZ0 + 1.35, 2.36, 1.0); sombra(x, DZ0 + 1.35, 5.3, 2.5); }
    poe(luminosoDeTaxi(), 13.9, DZ0 + 1.35, -Math.PI / 2, lote, 1.425);
    for (const x of [-15.2, -3.6, 8.0, 17.2]) { poe(posteDoLote(), x, 18.75, Math.PI, lote); w.blockCircle(x, 18.75, 0.2); }
    poe(placaDaVaga('BEBITOS', 'reservada', P.aeroCoral, 'coracao'), T.coracao.x - T.vaga / 2 - 0.02, CZ0 - 0.32, 0.12, lote); w.blockCircle(T.coracao.x - T.vaga / 2, CZ0 - 0.32, 0.24);
    poe(placaDaVaga('VAGA|DO CEO', 'é sério', P.aeroMarca, 'pata'), T.ceo.x + T.vaga / 2, CZ0 - 0.32, 0.12, lote); w.blockCircle(T.ceo.x + T.vaga / 2, CZ0 - 0.32, 0.24);
    w.add(fundirComoFundo(lote));
    w.add(fundir(w.place(coberturaDoCoracao(), T.coracao.x, 0, T.coracao.z)));
    w.blockCircle(T.coracao.x, T.coracao.z - 3.2, 0.34);
    const banheira = new BanheiraDoCeo();
    w.add(w.place(banheira.group, T.ceo.x, 0, T.ceo.z));
    w.blockBox(T.ceo.x, T.ceo.z, BanheiraDoCeo.TAMANHO.largura / 2 + 0.02, BanheiraDoCeo.TAMANHO.comprimento / 2 + 0.06);
    sombra(T.ceo.x, T.ceo.z, 2.7, 4.8);
    w.onUpdate((dt) => banheira.update(dt));

    // ------------------------------------------------ o caixa do sorriso e a cancela de luz
    const caixaDoSorriso = new CaixaDoSorriso();
    w.add(fundir(w.place(caixaDoSorriso.group, onde.caixa.x, 0, onde.caixa.z)));
    w.blockBox(onde.caixa.x, onde.caixa.z, 0.4, 0.24); sombra(onde.caixa.x, onde.caixa.z, 1.1, 0.7);
    const cancela = new CancelaDeLuz();
    depuracaoDoEstacionamento.cancela = cancela;
    w.add(fundir(w.place(cancela.group, T.cancela, 0, T.corredor.meio, Math.PI / 2)));
    for (const s of [-1, 1]) w.blockBox(T.cancela, T.corredor.meio + s * (CancelaDeLuz.MEIO_VAO + 0.24), 0.26, 0.26);
    w.blockBox(T.cancela + 0.3, T.corredor.meio + CancelaDeLuz.MEIO_VAO + 0.98, 0.16, 0.3);
    let ordem: boolean | null = null, estavaAberta = false;
    w.onUpdate((dt) => {
      const p = g0.playerPosition(), querem = ordem ?? Math.hypot(p.x - T.cancela, p.z - T.corredor.meio) < 4.2;
      if (querem !== estavaAberta) { estavaAberta = querem; g0.som('portaoEletrico'); }
      cancela.update(dt, querem);
    });

    // ------------------------------------------------ o mirante, no fim do lote
    const { mirante: mi } = T, guarda = new THREE.Group(), comprido = mi.z1 - mi.z0;
    for (let z = mi.z0 + 0.2; z <= mi.z1; z += 2.66) por(guarda, new THREE.BoxGeometry(0.09, 1.08, 0.05), P.aeroAluminio, mi.x0 + 0.1, 0.54, z);
    por(guarda, new THREE.BoxGeometry(0.09, 0.05, comprido), P.aeroAco, mi.x0 + 0.1, 1.1, (mi.z0 + mi.z1) / 2);
    for (const z of [mi.z0 + 0.05, mi.z1 - 0.05]) { poe(sebeAparada(mi.x1 - mi.x0, 0.55, 0.55), (mi.x0 + mi.x1) / 2, z + (z > 10 ? 0.35 : -0.35), 0, guarda, 0.25); w.blockBox((mi.x0 + mi.x1) / 2, z + (z > 10 ? 0.35 : -0.35), (mi.x1 - mi.x0) / 2, 0.3); }
    // as duas jardineiras compridas, nas pontas do deque: o capim atrás e o agapanto na frente
    const altos: PeDePlanta[] = [], azuis: PeDePlanta[] = [], meioDoDeque = (mi.x0 + mi.x1) / 2, comprida = 5.6;
    for (const z of [mi.z0 + 0.72, mi.z1 - 0.72]) {
      poe(jardineira(comprida, 0.96), meioDoDeque, z, 0, guarda); w.blockBox(meioDoDeque, z, comprida / 2, 0.5); sombra(meioDoDeque, z, comprida + 0.8, 1.8);
      for (let x = -comprida / 2 + 0.4; x < comprida / 2 - 0.2; x += 0.62) { altos.push({ x: meioDoDeque + x, z: z - 0.17, escala: 0.62 + Math.sin(x * 5 + z) * 0.06, semente: x * 9 + z }); azuis.push({ x: meioDoDeque + x + 0.28, z: z + 0.2, escala: 0.66 + Math.sin(x * 7 + z) * 0.05, semente: x * 11 + z }); }
    }
    const plantas = new THREE.Group();
    plantas.add(capimEmFaixa(altos, vento), agapantoEmFaixa(azuis, vento));
    plantas.position.y = JARDINEIRA.terra;
    w.add(plantas);
    const rosa = rosaDosVentos(1.3);
    rosa.position.set(-23.3, 0.03, T.corredor.meio); rosa.renderOrder = 60;
    w.root.add(rosa);
    w.add(fundirComoFundo(guarda));
    const lamina = new THREE.Mesh(new THREE.PlaneGeometry(comprido, 0.86).rotateY(Math.PI / 2), vidro(P.aeroVidro, 0.26));
    lamina.position.set(mi.x0 + 0.1, 0.6, (mi.z0 + mi.z1) / 2); lamina.userData.semSombra = true;
    w.add(lamina);
    // (o deque só tem saída pelo corredor: as vagas da ponta e as sebes fecham o resto)
    w.blockBox(LX0 + 0.1, (2 + CZ0) / 2 - 0.5, 0.2, 2.6); w.blockBox(LX0 + 0.1, (CZ1 + 18.4) / 2 + 0.6, 0.2, 2.7);
    const canteiros = new THREE.Group();
    for (const [a, b] of [[2.0, CZ0 - 0.3], [CZ1 + 0.3, 18.4]] as const) poe(sebeAparada(b - a, 0.55, 0.5), LX0 + 0.1, (a + b) / 2, Math.PI / 2, canteiros, 0.25);
    w.add(fundirComoFundo(canteiros));
    const mirante = new Mirante(w, t, cam, malas, AMBIENTE.sunDir!);
    depuracaoDoEstacionamento.mirante = mirante;
    sombra(mi.banco.x, mi.banco.z, 1.4, 3.4);
    w.add(sombrasDeContato(sombras, 0.42));

    // ------------------------------------------------ as descobertas e o Bebito
    const { passarPorCima } = montarDescobertas(w, t, cam, AMBIENTE, {
      caixa: caixaDoSorriso, banheira, onde,
      destaques: { caixa: caixaDoSorriso.group, pulpito, escultura, banheira: banheira.group },
      acertarMalas: () => malas.pegar(),
    });
    depuracaoDoEstacionamento.passar = passarPorCima;
    const bebito = montarBebitoNoAeroporto(w, { cancela, comandar: (aberta) => { ordem = aberta; } }, async () => {
      // (chegando de carro, as malas ficam no porta-malas até os dois descerem e verem onde estacionaram)
      if (await descobriramOCoracaoDeSol(w, cam)) g0.som('portaDoBebito');
      malas.pegar();
    });
    if (bebito?.chegando) for (const d of ['ari', 'renan'] as const) malas.soltar(d).visible = false;
  },
};
