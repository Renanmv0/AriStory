import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir, fundirComoFundo } from '../../world/fundir';
import { tapeteDeGrama } from '../../world/texturasDeChao';
import { torreDeControle } from '../../world/aeroporto/aviaoBebito';
import { biruta, hangar, laje, montarPistaDePouso, radar } from '../../world/aeroporto/avenidaDoAeroporto';
import { BANCO_DO_MIRANTE, PLANTA_PREMIUM as T, bancoDoMirante, lunetaDoMirante } from '../../world/aeroporto/estacionamentoPremium';
import { A, R, conversa, ritmoDoAeroporto, type CameraDePerto, type Fala, type Relogio } from './ajudantes';
import { ACELERA, AvioesNaEstrada, TOCA } from './avioesNaEstrada';
import type { MalasNaMao } from './malasNaMao';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * ================================================== O MIRANTE DO ESTACIONAMENTO
 *
 * O deque na ponta do estacionamento, de frente para a pista de pouso (pedido do Renan: "poderemos
 * ver aviões ou aterrissando ou decolando"): a dupla senta na primeira fila, a câmera olha por cima
 * do ombro dos dois, um avião pousa com a fumacinha bem na frente e outro decola. É a mesma pista e
 * são os mesmos aviões da estrada (`avenidaDoAeroporto.ts`, `avioesNaEstrada.ts`), noutro lugar.
 *
 * Da câmera de sempre a pista fica fora do quadro, então ela não custa nada fora do banco; de tempos em
 * tempos passa um avião sozinho, e se ouve.
 */

/** onde o quadro da avenida (o da pista) cai no estacionamento: os pneus tocam bem na frente do banco */
const PISTA = { x: -29, z: -107 } as const;

/** as conversas do banco (minhas, à espera do aval do Renan): uma rodada por avião */
const RODADAS: ReadonlyArray<readonly Fala[]> = [
  [[A, 'Só a gente bate palma quando o avião pousa?'], [R, 'Só a gente bate palma quando o avião é dos outros.']],
  [[R, 'Daqui a pouco é a gente ali dentro.'], [A, 'Você segura a minha mão na hora de subir?'], [R, 'Eu ia pedir a mesma coisa.']],
  [[A, 'Pra onde será que esse vai?'], [R, 'Não importa. O nosso é melhor.'], [A, 'Você nem sabe pra onde é o nosso.'], [R, 'Sei com quem é.']],
];

export class Mirante {
  readonly avioes = new AvioesNaEstrada(false);
  private readonly pista = montarPistaDePouso();
  private readonly mexe: Array<(t: number) => void> = [];
  private readonly p = new THREE.Vector3();
  private readonly de = new THREE.Vector3();
  private readonly para = new THREE.Vector3();
  private tempo = 0;
  private espera = 14;
  private assistindo = false;
  private giro = 0;
  private sobe = 0;
  private rodada = 0;

  constructor(private readonly w: WorldBuilder, private readonly t: Relogio, private readonly cam: CameraDePerto, private readonly malas: MalasNaMao, sol: readonly [number, number, number]) {
    const { banco, luneta } = T.mirante, campo = new THREE.Group(), g = w.game;
    campo.name = 'pista-vista-do-mirante';
    campo.position.set(PISTA.x, 0, PISTA.z);
    campo.add(this.pista.group, this.avioes.group);
    this.avioes.sol(sol);
    // o gramado cortado em faixas em volta da pista, o hangar, o radar, a biruta e a torre
    const faixas: THREE.BufferGeometry[] = [];
    for (let z = -70; z < 260; z += 14) faixas.push(laje(-150, 0.5, z, z + 7));
    const grama = new THREE.Mesh(mergeGeometries(faixas), toon(P.gramaDaPista, { mapa: tapeteDeGrama(9), decal: true }));
    grama.position.y = 0.001; grama.renderOrder = 1; grama.userData.semSombra = true; grama.receiveShadow = true;
    campo.add(grama);
    const longe = new THREE.Group(), poe = (o: THREE.Object3D, x: number, z: number, giro: number, pai: THREE.Object3D): void => { o.position.set(x, 0, z); o.rotation.y = giro; pai.add(o); };
    poe(hangar(), -96, 82, Math.PI / 2, longe);
    campo.add(fundirComoFundo(longe));
    const antena = radar(), vara = biruta();
    poe(antena, -84, 122, 0, campo); poe(vara, -7.6, 141, Math.PI, campo);
    const cabeca = antena.getObjectByName('radar')!, manga = vara.getObjectByName('biruta')!;
    this.mexe.push((s) => { cabeca.rotation.y = s * 1.1; manga.rotation.y = Math.sin(s * 0.8) * 0.22 + Math.sin(s * 2.3) * 0.06; manga.rotation.x = 0.12 + Math.sin(s * 3.1) * 0.05; });
    w.add(campo);
    const torre = new THREE.Group();
    poe(torreDeControle(), 0, 0, 0, torre);
    w.add(w.place(fundirComoFundo(torre), 44, 0, -46));

    this.avioes.aoSoar = (som) => g.som(som);

    // ------------------------------------------------ o banco e a luneta
    const assento = w.add(fundir(w.place(bancoDoMirante(), banco.x, 0, banco.z, -Math.PI / 2)));
    w.blockBox(banco.x + 0.08, banco.z, 0.42, BANCO_DO_MIRANTE.largura / 2 + 0.05);
    const oculo = w.add(fundir(w.place(lunetaDoMirante(), luneta.x, 0, luneta.z, -Math.PI / 2 - 0.35)));
    w.blockCircle(luneta.x, luneta.z, 0.3);
    w.interact({ id: 'aeroporto:mirante', x: banco.x - 1.0, z: banco.z, radius: 1.7, label: 'Sentar e ver os aviões', icon: '✈️', highlight: assento, onInteract: () => this.sentar() });
    w.interact({ id: 'aeroporto:luneta', x: luneta.x + 0.9, z: luneta.z + 0.1, radius: 1.2, label: 'Olhar pela luneta', icon: '🔭', highlight: oculo, onInteract: () => this.olharPelaLuneta(oculo) });
    w.onUpdate((dt) => this.update(dt));
  }

  private update(quadro: number): void {
    const dt = quadro * ritmoDoAeroporto.vezes;
    this.tempo += dt;
    this.pista.update(dt);
    for (const f of this.mexe) f(this.tempo);
    const a = this.avioes, r = a.relogios;
    // sozinho, o aeroporto funciona: um pouso, uma decolagem, e recomeça
    if (!this.assistindo) {
      this.espera -= dt;
      if (this.espera <= 0) {
        if (!a.pousando) { a.pousar(8.5); this.espera = 32; } else if (!a.decolando) { a.decolar(); this.espera = 38; } else { a.rearmar(); this.espera = 34; }
      }
    }
    a.update(dt, { x: 1e4, z: 1e4 });
    if (!this.assistindo) return;
    // a câmera acompanha o avião da vez, com calma, sem nunca tirar os dois do quadro
    const v = r.pouso > -7 && r.pouso < TOCA + 5 ? a.pouso : r.decolagem > 4 && r.decolagem < ACELERA + 12 ? a.decolagem : null;
    let querGiro = 0, querSubir = 0;
    if (v) {
      this.p.set(v.pose.x + PISTA.x, v.pose.y + 2, v.pose.z + PISTA.z);
      const dx = this.p.x - this.de.x, dz = this.p.z - this.de.z;
      // (até onde a dupla ainda aparece na beira do quadro)
      const vai = this.emPe ? 0.34 : 0.48;
      querGiro = THREE.MathUtils.clamp(Math.atan2(-dz, -dx), -vai, vai);
      querSubir = THREE.MathUtils.clamp((this.p.y - this.de.y) / Math.hypot(dx, dz), 0, 0.3);
    }
    const k = 1 - Math.exp(-dt * 2.3);
    this.giro += (querGiro - this.giro) * k;
    this.sobe += (querSubir - this.sobe) * k;
    this.mirar();
    this.w.game.setCameraOmbro(this.de, this.para, this.lente);
  }

  private get emPe(): boolean { return innerWidth / innerHeight < 0.8; }
  private get lente(): number { return this.emPe ? 74 : 50; }
  private mirar(): void { this.para.set(this.de.x - Math.cos(this.giro) * 30, this.de.y - 0.4 + this.sobe * 30, this.de.z - Math.sin(this.giro) * 30); }

  private async sentar(): Promise<void> {
    const g = this.w.game, { banco } = T.mirante, y = BANCO_DO_MIRANTE.assento - 0.53 + 0.06;
    g.lockPlayer(true);
    const ancora = new THREE.Object3D();
    ancora.position.set(banco.x + 0.02, 0, banco.z); ancora.rotation.y = Math.PI / 2;
    this.w.root.add(ancora);
    g.ridePlayer(ancora, new THREE.Vector3(-0.48, y, 0.02), 1, Math.PI);
    g.rideCompanion(ancora, new THREE.Vector3(0.48, y, 0.02), 1, Math.PI);
    g.setSitting(true); g.som('sentar');
    if (this.malas.comEles) (['ari', 'renan'] as const).forEach((d, i) => { const m = this.malas.soltar(d); m.position.set(banco.x + 0.1, 0, banco.z + (i ? 1.75 : -1.75)); m.rotation.set(0, -Math.PI / 2, 0); });
    const a = this.avioes;
    a.rearmar();
    // bem atrás do banco: a dupla fica no meio do quadro, e a câmera gira para os dois lados sem perdê-la
    this.de.set(-19.7, 2.6, banco.z + 0.3);
    this.giro = 0; this.sobe = 0; this.mirar();
    await this.cam.ir({ de: this.de.clone(), para: this.para.clone(), fov: this.lente, fixa: true }, 1.7);
    this.assistindo = true;
    if (this.rodada === 0) await conversa(g, [[R, 'Primeira fila.'], [A, 'Com vista pra pista. Que chique!']]);
    do {
      a.rearmar();
      a.pousar(6.4);
      await this.ate(() => a.relogios.pouso > -1.2);
      g.toast(`${A}: Lá vem ele, lá vem ele…`, '🛬');
      await this.ate(() => a.relogios.pouso > TOCA + 0.7);
      g.toast(`${R}: Pousou!`, '💨');
      await this.ate(() => a.relogios.pouso > TOCA + 3.4);
      if (this.rodada === 0) { g.som('aplausos'); g.toast('Os dois batem palma pro piloto.', '👏'); await this.t.esperar(1.6); }
      await conversa(g, RODADAS[(this.rodada * 2) % RODADAS.length]);
      a.decolar();
      await this.ate(() => a.relogios.decolagem > ACELERA + 0.6);
      g.toast(`${A}: Agora é a vez daquele! Vai, vai, vai!`, '🛫');
      await this.ate(() => a.decolagem.pose.y > 26 || !a.decolagem.group.visible);
      await conversa(g, RODADAS[(this.rodada * 2 + 1) % RODADAS.length]);
      this.rodada++;
      if (this.rodada === 1) g.unlock({ id: 'mirante-do-aeroporto', title: 'Primeira fila', place: 'Aeroporto', icon: '✈️', note: 'O banco do mirante, no fim do estacionamento, de frente pra pista. Um avião pousou com fumacinha e o outro subiu, e a gente de mão dada fingindo que era passageiro.' });
    } while (await g.ask('Ver mais um?', ['Ver mais um', 'Levantar']) === 0);
    this.assistindo = false;
    this.espera = 30;
    this.cam.cortar({ de: this.de.clone(), para: this.para.clone(), fov: this.lente, fixa: true });
    g.setSitting(false);
    g.releasePlayer(banco.x - 1.15, banco.z - 0.5, -Math.PI / 2);
    g.releaseCompanion(banco.x - 1.15, banco.z + 0.55, -Math.PI / 2);
    g.lockPlayer(true);
    this.malas.pegar();
    await this.cam.voltar(1.2);
    this.w.root.remove(ancora);
    g.lockPlayer(false);
  }

  /** espera a cena chegar num estado (no relógio do jogo, com teto para nunca prender ninguém) */
  private async ate(f: () => boolean, teto = 45): Promise<void> {
    let falta = teto;
    while (!f() && falta > 0) { await this.t.esperar(0.1); falta -= 0.1; }
  }

  /** a luneta: o avião da fila bem de perto, e ele responde o tchau com o farol */
  private async olharPelaLuneta(oculo: THREE.Object3D): Promise<void> {
    const g = this.w.game, a = this.avioes, { luneta } = T.mirante;
    g.lockPlayer(true);
    a.rearmar();
    this.espera = 40;
    this.assistindo = false;
    const alvo = new THREE.Vector3(a.decolagem.pose.x + PISTA.x, 3.4, a.decolagem.pose.z + PISTA.z), olho = new THREE.Vector3(luneta.x, 1.2, luneta.z);
    const cabeca = oculo.getObjectByName('cabeca-da-luneta');
    if (cabeca) cabeca.rotation.y = Math.atan2(alvo.x - olho.x, alvo.z - olho.z) - oculo.rotation.y;
    olho.add(alvo.clone().sub(olho).setY(0).normalize().multiplyScalar(0.55));
    g.som('moeda');
    await this.cam.ir({ de: olho, para: alvo, fov: 58, fixa: true }, 1.1);
    await this.cam.ir({ de: olho, para: alvo, fov: 15, fovEmPe: 26, fixa: true }, 1.5);
    await conversa(g, [[A, 'Achei! Tem um avião nosso na fila, esperando a vez.'], [R, 'Dá tchau. Vai que o piloto vê.']]);
    await this.t.esperar(0.5);
    for (let i = 0; i < 2; i++) { a.decolagem.piscarFarol(); g.som('chavinha'); await this.t.esperar(0.75); }
    await conversa(g, [[A, 'ELE PISCOU O FAROL PRA GENTE!'], [R, 'Ou é a Clotilde conferindo se o farol funciona.'], [A, 'Item trinta e dois da lista.']]);
    await this.cam.voltar(1.2);
    g.lockPlayer(false);
  }
}
