import * as THREE from 'three';
import { Vento } from '../core/shaders';
import type { SceneDef } from '../core/types';
import { Cogumelinhos } from '../entities/bichos/avesso/Cogumelinhos';
import { DoutorNemesio } from '../entities/bichos/avesso/DoutorNemesio';
import { CameraDePerto, relogio } from '../eventos/aeroporto/ajudantes';
import { CENA_DO_AVESSO, CENA_DO_ESCRITORIO } from '../eventos/avesso/fase';
import { noEscritorio } from '../eventos/avesso/noEscritorio';
import { PALETTE as P } from '../palette';
import { PILHA, TanqueDoAquininho, VaralDePapel, galeriaDeUrsos, pilhaDePapeis } from '../world/avesso/escritorio';
import { doAvesso } from '../world/avesso/cores';
import { AquarioParede, ColunaDasAguasVivas, ColunaDosCavalos, PAREDAO } from '../world/chales/aquarios';
import { GABINETE as G, Maquete, ParedeDaGaleria, Vigia, assentosDoGabinete, cascaDoGabinete, estanteDoGabinete, mesaDoDono } from '../world/chales/casaGrandePorDentro';
import { repintar } from '../world/halloween/repintar';
import { assoalhoDeMadeira } from '../world/texturasDeChao';

/**
 * O ESCRITÓRIO DO DOUTOR NEMÉSIO, a casa grande da Villa Koisa por dentro (`docs/O-AVESSO.md`, §7 e §8): a mesma planta e as mesmas peças do gabinete
 * do Seu Aquino, repintadas, com quem manda e quem obedece trocados. O aquário-parede está de cabeça para baixo (a areia no teto, as bolhas
 * descendo), os antepassados são ursos, o papel molhado seca num varal e pinga para cima.
 *
 * O que se faz aqui mora em `eventos/avesso/noEscritorio.ts`. Só no link de teste até terminar (`eventos/Avesso.ts`).
 */
/** onde o cogumelo importante serve de peso, no mundo */
export const DO_IMPORTANTE = { x: G.mesa.x - 0.22, y: G.mesa.topo + 0.014 + PILHA.alto, z: G.mesa.z + 0.1 } as const;

export const escritorioDoAvesso: SceneDef = {
  id: CENA_DO_ESCRITORIO, name: '???', subtitle: '', semCartao: true, musica: () => 'villa-do-avesso',
  ambient: { sky: 0x1c1246, indoor: true, sunColor: P.avessoSol, sunIntensity: 1.25, ambientColor: 0xaab0ff, ambientIntensity: 1.75, sunDir: [9, 15, 11] },
  spawn: { x: G.porta.x, z: G.fundo - 1.2, facing: Math.PI },
  entries: { porta: { x: G.porta.x, z: G.fundo - 1.2, facing: Math.PI } },
  build(w) {
    const g = w.game, X = G.meia, Z = G.fundo, W = G.vigia, M = G.mesa;
    w.groundWithHoles({ width: X * 2 + 0.3, depth: Z * 2 + 0.3, color: P.gabineteLambriClaro, textura: assoalhoDeMadeira(), holes: [{ x: W.x, z: W.z, width: W.meia * 2, depth: W.meia * 2 }] }); w.setBounds(-X + 0.2, -Z + 0.2, X - 0.05, Z - 0.05);
    const vento = new Vento({ forca: 0.07, altura: 1 }), parede = new AquarioParede(vento), cavalos = new ColunaDosCavalos(vento), aguas = new ColunaDasAguasVivas(), galeria = new ParedeDaGaleria(galeriaDeUrsos()), vigia = new Vigia(), maquete = new Maquete();
    // (o aquário de cabeça para baixo: a areia vira teto, e a bolha desce)
    parede.group.scale.y = -1; w.add(cascaDoGabinete()); w.add(w.place(parede.group, G.aquario, PAREDAO.y0 + PAREDAO.y1, -Z + 0.02)); w.add(w.place(cavalos.group, G.cavalos.x, 0, G.cavalos.z)); w.add(w.place(aguas.group, G.aguasVivas.x, 0, G.aguasVivas.z)); w.add(galeria.group); w.add(vigia.group); w.add(maquete.group); w.add(estanteDoGabinete()); w.add(mesaDoDono()); for (const o of assentosDoGabinete()) w.add(o);
    repintar(w.root, doAvesso);
    // ---- o que só existe aqui
    const tanque = new TanqueDoAquininho(), varal = new VaralDePapel(new THREE.Vector3(-2.3, 3.55, -Z + 1.15), new THREE.Vector3(5.0, 3.6, -Z + 1.3), 9), D = G.dono, doutor = new DoutorNemesio({ minX: D.x - 0.05, maxX: D.x + 0.05, minZ: D.z - 0.05, maxZ: D.z + 0.05 }); w.add(w.place(tanque.group, G.nemesio.x, M.topo + 0.01, G.nemesio.z, G.nemesio.giro)); w.add(varal.group); w.add(w.place(pilhaDePapeis(), DO_IMPORTANTE.x, M.topo + 0.014, DO_IMPORTANTE.z, 0.16)); doutor.entrarEmServico(); w.add(doutor.group);
    const turma = new Cogumelinhos([[DO_IMPORTANTE.x, DO_IMPORTANTE.z]], () => 0); turma.todos.forEach((u, i) => { if (i) u.modo = 'some'; }); w.root.add(turma.group);
    turma.aoSoar = (q) => { const s = ({ passinho: 'passinhoDeCogumelo', plantou: 'cogumeloPlantou', espirro: 'espirrinho', cochicho: 'cochicho', tropeco: 'tropecinho' } as const)[q]; g.som(s); };
    // ---- os colisores (os do gabinete de cá)
    w.blockBox(0, -Z - 0.1, X, 0.2); w.blockBox(-X - 0.1, 0, 0.2, Z); w.blockBox(X + 0.1, 0, 0.12, Z); w.blockBox(0, Z + 0.1, X, 0.12); w.blockBox(M.x, M.z, M.l / 2, M.f / 2); w.blockBox(D.x, D.z, 1.6, 0.55); for (const x of G.poltronas) w.blockBox(x, G.poltronaZ, 0.5, 0.46); w.blockCircle(G.cadeirao.x, G.cadeirao.z, 0.66); w.blockBox(G.cadeirao.x - 0.3, G.cadeirao.z - 1.0, 0.3, 0.21);
    w.blockCircle(G.cavalos.x, G.cavalos.z, 0.6); w.blockCircle(G.aguasVivas.x, G.aguasVivas.z, 0.6); w.blockBox(G.estante.x, -Z + 0.3, G.estante.l / 2 + 0.06, 0.32); w.blockBox(-X + 0.5, G.lareira.z, 0.62, 1.36); w.blockCircle(-X + 0.3, G.lareira.z - 1.5, 0.28); w.blockBox(G.maquete.x, G.maquete.z, G.maquete.l / 2 + 0.03, G.maquete.f / 2 + 0.03); w.blockCircle(-1.1, Z - 0.55, 0.26); w.blockCircle(-X + 0.55, Z - 0.6, 0.32); w.blockCircle(X - 0.5, 0.35, 0.32);
    // a luz morna dos dois, como lá fora
    const luz = new THREE.PointLight(P.avessoLanterna, 15, 7.5, 1.6); luz.castShadow = false; w.root.add(luz);
    const t = relogio(w), cam = new CameraDePerto(g, t), sala = noEscritorio(w, { cam, t, doutor, tanque, turma });
    w.onUpdate((dt) => { const p = g.playerPosition(), q = g.companionPosition(); luz.position.set((p.x + q.x) / 2 + 0.9, 2.5, (p.z + q.z) / 2 + 1.1); vento.tique(dt); parede.update(dt); cavalos.update(dt); aguas.update(dt); galeria.update(dt); vigia.update(-dt); maquete.update(dt); doutor.update(dt); tanque.update(dt); varal.update(dt); turma.update(dt, { x: p.x, z: p.z, giro: g.playerFacing() }); sala.update(dt); });
    w.door({ x: G.porta.x, z: Z - 0.35, radius: 0.95, to: CENA_DO_AVESSO, entry: 'do-escritorio', label: 'Sair do escritório', icon: '🚪' });
  },
};
