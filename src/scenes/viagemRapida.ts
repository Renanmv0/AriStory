import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Caramelo } from '../entities/bichos/aeroportinho/Caramelo';
import type { GameAPI, SceneAmbient, SceneDef } from '../core/types';
import { toon } from '../core/materials';
import { Vento } from '../core/shaders';
import { ARI, RENAN } from '../characters/cast';
import { relogio, suave } from '../eventos/aeroporto/ajudantes';
import { CENA_DA_VIAGEM_RAPIDA, chegadaRapida, partirRapido, pegarPedidoRapido, trechosDaViagem, type LugarDoMapa, type PedidoRapido, type Trecho } from '../eventos/viagemRapida';
import { PISTA } from '../eventos/bebitoMobile/rota';
import { PALETTE as P } from '../palette';
import { morrosEmVolta } from '../world/aeroportinho/campo';
import { eixo, montarAEstradinha, rumo } from '../world/aeroportinho/estradinha';
import { Taxi } from '../world/aeroportinho/taxi';
import { AVIAO, aviaoBebito } from '../world/aeroporto/aviaoBebito';
import { geoNuvem, marDeNuvens } from '../world/aeroporto/foraDoAviao';
import { NuvensAoLonge } from '../world/aeroporto/nuvensAoLonge';
import { arvore } from '../world/arvores';
import { BebitoMobile } from '../world/bebitoMobile/BebitoMobile';
import { NOME_DO_RESORT } from '../world/chales/nome';
import { predioDaEscola } from '../world/escolaPorFora';
import { placaDeDestino, rodaAoLonge, trechoDeEstrada, type NaPista } from '../world/estrada';
import { fachadaDaCasa } from '../world/frenteDaCasa';
import { fundir, fundirComoFundo } from '../world/fundir';
import { GuaritaDoClube } from '../world/guaritaDoClube';
import { lamp } from '../world/props';
import { Particulas } from '../world/particulas';
import { sorteio, tapeteDeGrama } from '../world/texturasDeChao';
import type { WorldBuilder } from '../world/WorldBuilder';

/**
 * =========================================================== A VIAGEM RÁPIDA: A CENA
 *
 * A viagem de sempre num piscar de olhos (pedido do Ari e do Renan, 2026-12-29; as contas em `eventos/viagemRapida.ts`): um corte
 * para cada veículo — o táxi do Caramelo, o avião da WMB, o Bebito Mobile —, menos de dois segundos cada um, e os olhos piscam
 * entre eles. São os modelos de verdade, com os dois dentro.
 *
 *  - INDO para a Villa Koi tudo passa da esquerda para a direita, e VOLTANDO, da direita para a esquerda: os cortes emendam;
 *  - o que troca de um corte para o outro troca de olhos fechados (é também quando os materiais novos se preparam);
 *  - o corte do Bebito tem o cenário e a placa do lugar aonde eles vão.
 */
const AMBIENTE: SceneAmbient = { sky: 0xcfe8f2, fog: 0xd6ebe6, fogNear: 70, fogFar: 158, sunColor: 0xfff0d0, sunIntensity: 1.95, ambientColor: 0xe0f0ec, ambientIntensity: 1.1 };
const LA_EM_CIMA: Partial<SceneAmbient> = { sky: 0x8fc4ee, fog: 0xcfe6f7, fogNear: 60, fogFar: 230, sunColor: 0xfff3dc, sunIntensity: 2.0, ambientColor: 0xe8f1fb, ambientIntensity: 1.15 };
/** quanto dura cada corte (segundos do jogo) */
const DURA: Record<Trecho, number> = { taxi: 1.75, aviao: 1.9, bebito: 1.75 };
/** o corte único, entre dois lugares daqui, respira um pouco mais */
const SOZINHO = 2.2;
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** onde cada corte mora: a estrada do Bebito longe da estradinha, e o céu bem acima das duas */
const X_DA_ESTRADA = 200, ALTO = 320;

const CURTO: Record<LugarDoMapa, string> = { casa: 'CASA', parque: 'VILLA LOBOS', clube: 'CLUBE', escola: 'ESCOLA', aeroporto: 'AEROPORTO', koi: NOME_DO_RESORT.toUpperCase() };
/** o que o teste lê, e onde ele segura a cena */
export const depuracaoDaViagemRapida: { trechos: Trecho[]; agora: Trecho | null; k: number; parar: { trecho: Trecho; k: number } | null; seg: number } = { trechos: [], agora: null, k: 0, parar: null, seg: 0 };

if (typeof window !== 'undefined') Object.assign(window, { aristoryViagemRapida: Object.assign(depuracaoDaViagemRapida, { partir: partirRapido }) });

interface Corte { entrar(): void; /** `k` de 0 a 1 no corte; `dt` do quadro */ andar(k: number, dt: number): void }
/** `sentido`: 1 indo (da esquerda para a direita), -1 voltando */
interface Montagem { w: WorldBuilder; g: GameAPI; sentido: 1 | -1; vento: Vento; pedido: PedidoRapido; dura: number }
const emPe = (): boolean => innerWidth / innerHeight < 0.8;

/** monta um corte e devolve o interruptor dele: só o que está na tela é desenhado */
function guardado(w: WorldBuilder, montar: () => Corte): Corte & { ver(sim: boolean): void } {
  const antes = new Set(w.root.children), corte = montar(), dele = w.root.children.filter((o) => !antes.has(o));
  const ver = (sim: boolean): void => { for (const o of dele) o.visible = sim; };
  ver(false); return { ...corte, ver };
}

// ================================================================= O TÁXI
function corteDoTaxi({ w, g, sentido, vento }: Montagem): Corte {
  const estrada = montarAEstradinha(w, vento), morros = morrosEmVolta(0, 0, 8), nuvens = new NuvensAoLonge(5, 331); w.root.add(morros, nuvens.group);
  const taxi = new Taxi(); taxi.comMalas(true); taxi.sacode = 1; taxi.ligado = 1; w.add(taxi.group);
  const ele = new Caramelo({ minX: -40, maxX: 40, minZ: -400, maxZ: 600 }); ele.entrarEmServico(); ele.vestir('taxi', true); w.add(ele.group);
  const poeira = new Particulas(110, 0.05, 0.7, 6), punhos = [V(0, 0, 0), V(0, 0, 0)] as const; poeira.malha.userData.semSombra = true; w.root.add(poeira.malha);
  const Z0 = 24, VEL = 10.5, zero = V(0, -0.47, 0); let z = Z0, solta = 0, pulou = false;
  return {
    entrar() {
      const ari = g.playerName() === ARI.name; g.ridePlayer(taxi.assentos.tras[ari ? 0 : 1], zero, 1, 0); g.rideCompanion(taxi.assentos.tras[ari ? 1 : 0], zero, 1, 0); g.poseNoCarro('jogador', 'passageiro'); g.poseNoCarro('parceiro', 'passageiro');
      ele.sentado = true; ele.tarefa = 'dirigir'; ele.pararDeEncarar(); taxi.assentos.motorista.add(ele.group); ele.group.position.set(0, -0.23, 0); ele.group.rotation.set(0, 0, 0); g.som('motorDoBebito', 1);
    },
    andar(k, dt) {
      z += VEL * dt; const r = rumo(z), x = eixo(z); taxi.group.position.set(x, 0, z); taxi.group.rotation.y = r; taxi.update(dt, VEL * dt); estrada.update(dt, z); nuvens.update(dt, x, z); morros.position.set(0, 0, z);
      // o buraco: a lata pula, e quem está atrás pula junto
      if (!pulou && k > 0.3) { pulou = true; taxi.tranco(1.5); g.som('batidaDoCarrinho'); }
      taxi.punhos.forEach((p, i) => { ele.agarra[i] = p.getWorldPosition(punhos[i]); }); ele.update(dt);
      solta += VEL * dt; while (solta > 0.3) { solta -= 0.3; const s = Math.random() < 0.5 ? -1 : 1, q = Math.random(); poeira.emitir({ x: x + s * 0.8, y: 0.12, z: z - 1.6, vx: s * 0.4 + (q - 0.5) * 0.6, vy: 0.4 + q * 0.7, vz: VEL * 0.16, vida: 1.2 + q, tamanho: 0.22 + q * 0.34, cor: q > 0.5 ? 0xe2c294 : 0xf0dbb8, gravidade: 0.1, arrasto: 1.3, balanco: 0.2 }); } poeira.update(dt);
      const anda = (k - 0.5) * (emPe() ? 1.3 : 2.6), alvo = V(x, 1.12, z - anda), fora = emPe() ? 6.4 : 5.0;
      g.setCameraOmbro(V(x - sentido * fora, 1.95, z - anda + 4.3), alvo, emPe() ? 60 : 47);
    },
  };
}

// ================================================================= O AVIÃO
/** a nuvem da cabine com a normal lisa: de fora, tão de perto, as facetas dela apareciam */
function nuvemMacia(): THREE.BufferGeometry { const g = geoNuvem().clone(); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const m = mergeVertices(g, 1e-3); m.computeVertexNormals(); return m; }
function corteDoAviao({ w, g, sentido }: Montagem): Corte {
  const ceu = new THREE.Group(); ceu.position.set(0, ALTO, 0); w.root.add(ceu);
  const mapa = marDeNuvens().clone(); mapa.needsUpdate = true; mapa.wrapS = mapa.wrapT = THREE.RepeatWrapping; mapa.repeat.set(12, 12); const mar = new THREE.Mesh(new THREE.PlaneGeometry(530, 530).rotateX(-Math.PI / 2), toon(0xffffff, { mapa }).clone()); (mar.material as THREE.MeshToonMaterial).emissive.set(0x141b24); mar.position.y = -20; mar.userData.semSombra = true; ceu.add(mar);
  const aviao = fundir(aviaoBebito(false, true)), voo = new THREE.Group(); aviao.position.set(0, -AVIAO.eixo, 13); voo.add(aviao); ceu.add(voo); for (const n of [1, -1, 0]) { const t = aviao.getObjectByName(`trem-${n}`); if (t) t.visible = false; }
  const pas = [1, -1].map((s) => aviao.getObjectByName(`pas-${s}`)).filter((o): o is THREE.Object3D => !!o);
  // as nuvens: o campo lá embaixo, umas atrás dele, e duas que passam entre a câmera e o avião
  const r = sorteio(2912), N = 60, o = new THREE.Object3D(), lote = new THREE.InstancedMesh(nuvemMacia(), toon(0xffffff, { glow: 0.22 }), N); lote.frustumCulled = false; lote.userData.semSombra = true; ceu.add(lote);
  const lista = Array.from({ length: N }, (_, i) => { const baixa = i < 38, perto = i >= N - 2; return perto ? { x: -sentido * 21, y: i % 2 ? -6.5 : 9.5, z: i % 2 ? 6 : 34, e: 1.4, v: 1.5 } : { x: baixa ? sentido * (-16 + r() * 120) : sentido * (26 + r() * 80), y: baixa ? -15 - r() * 4 : -8 + r() * 22, z: -110 + r() * 220, e: baixa ? 3 + r() * 4.5 : 2 + r() * 4, v: 1 }; });
  const VEL = 34; let zz = 0, t = 0;
  return {
    entrar() { g.setPlayerVisible(false); g.setCompanionVisible(false); g.luzDoCeu(LA_EM_CIMA); g.som('turbina'); },
    andar(k, dt) {
      t += dt; zz += VEL * dt; mapa.offset.y = (zz / 44) % 1; for (const p of pas) p.rotation.z += dt * 26;
      lista.forEach((n, i) => { o.position.set(n.x, n.y, ((n.z - zz * n.v + 110 + 2200) % 220) - 110); o.scale.set(n.e * 1.25, n.e, n.e * 1.4); o.updateMatrix(); lote.setMatrixAt(i, o.matrix); }); lote.instanceMatrix.needsUpdate = true;
      // indo ele sobe, voltando ele desce; e deita para o lado da câmera, mostrando a asa
      const q = suave(Math.min(1, k)), sobe = sentido * 0.1; voo.rotation.set(-sobe, 0, -sentido * (0.1 + 0.2 * q), 'YXZ'); voo.position.set(0, sentido * (q - 0.5) * 3 + Math.sin(t * 2.1) * 0.2, (k - 0.5) * (emPe() ? 8 : 17));
      const fora = emPe() ? 37 : 25; g.setCameraOmbro(V(-sentido * fora, ALTO + 5.2, 15), V(0, ALTO + 0.3, 1.5), emPe() ? 58 : 50);
    },
  };
}

// ================================================================= O BEBITO MOBILE
/** o fundo do corte: um pedacinho do lugar, do lado de lá da rua (`x` é a distância da guia) */
function fundoDoLugar(l: LugarDoMapa, por: (o: THREE.Object3D, s: number, x: number, giro?: number, escala?: number) => void): void {
  if (l === 'casa') { por(fachadaDaCasa(), 47, 7.5); por(fachadaDaCasa({ vizinha: true, parede: P.vizinhaAmarela, telhado: P.vizinhaTelhaEscura, veneziana: P.vizinhaVenezianaAzul }), 34, 7.5); por(fachadaDaCasa({ vizinha: true, parede: P.vizinhaVerde, telhado: P.vizinhaTelhaEscura, veneziana: P.casaBranco }), 60, 7.5); }
  else if (l === 'parque') por(rodaAoLonge(13), 39, 32);
  else if (l === 'clube') { por(new GuaritaDoClube().group, 47.5, 6.5); for (const [s, x] of [[40, 5], [44.5, 9], [56, 5.5], [61, 9]] as const) por(arvore('palmeira', 1.15, (s * 0.37) % 1), s, x); }
  else if (l === 'escola') { const e = predioDaEscola(), c = new THREE.Box3().setFromObject(e), m = c.getCenter(new THREE.Vector3()), q = new THREE.Group(); e.position.set(-m.x, 0, -c.max.z); q.add(e); por(q, 50, 9); }
  else for (const s of [36, 42, 48, 54, 60]) for (const x of [3.4, 11]) por(arvore('palmeira', 1.35, (s * 0.31 + x) % 1), s, x);
}
function corteDoBebito({ w, g, sentido, pedido, dura }: Montagem): Corte {
  const naPista: NaPista = (s, l, y = 0) => V(X_DA_ESTRADA - l, y, s), S0 = -34, S1 = 134, lote = new THREE.Group(), beira = PISTA.meia + PISTA.calcada, r = sorteio(77);
  for (let s = S0; s < S1; s += 42) lote.add(trechoDeEstrada(naPista, s, s + 42));
  // (indo, a câmera está do lado do passageiro e o fundo é o lado de lá; voltando, tudo espelha)
  const por = (o: THREE.Object3D, s: number, x: number, giro = 0, escala = 1): void => { o.position.set(X_DA_ESTRADA + sentido * (beira + x), 0, s); o.rotation.y = -sentido * Math.PI / 2 + giro; o.scale.multiplyScalar(escala); lote.add(o); };
  const lugar = pedido.para === 'koi' ? 'aeroporto' : pedido.para; fundoDoLugar(lugar, por);
  for (const s of [22, 38, 54, 70]) por(lamp(), s, -0.7);
  for (let i = 0; i < 22; i++) { const s = -4 + i * 5 + r() * 3, x = lugar === 'parque' || lugar === 'aeroporto' ? 8 + r() * 26 : 19 + r() * 16; por(arvore(r() < 0.28 ? 'florida' : r() < 0.25 ? 'pinheiro' : 'redonda', 0.95 + r() * 0.45, r()), s, x); }
  w.add(fundirComoFundo(lote));
  const placa = placaDeDestino(CURTO[pedido.para], pedido.para === 'koi' ? 'de avião' : 'logo ali'); placa.position.set(X_DA_ESTRADA + sentido * (beira + 0.9), 0, 44); placa.rotation.y = -sentido * (Math.PI / 2) + sentido * 0.35; w.add(placa);
  const morros = morrosEmVolta(0, 0, 21), nuvens = new NuvensAoLonge(5, 97); morros.position.set(X_DA_ESTRADA, 0, 45); w.root.add(morros, nuvens.group);
  const carro = new BebitoMobile(g.fichaDoBebitoMobile()); w.add(fundir(carro.group)); const VEL = 13; let s = 46 - VEL * dura * 0.5, buzinou = false;
  return {
    entrar() {
      const dirige = (g.playerName() === RENAN.name ? RENAN.id : ARI.id) === pedido.motorista, abaixo = V(0, -0.47, 0); g.ridePlayer(dirige ? carro.assentos.motorista : carro.assentos.passageiro, abaixo, 1, 0); g.rideCompanion(dirige ? carro.assentos.passageiro : carro.assentos.motorista, abaixo, 1, 0);
      g.poseNoCarro('jogador', dirige ? 'dirigindo' : 'passageiro', 0); g.poseNoCarro('parceiro', dirige ? 'passageiro' : 'dirigindo', 0); g.som('motorDoBebito', 1);
    },
    andar(k, dt) {
      s += VEL * dt; carro.group.position.copy(naPista(s, PISTA.meios[sentido > 0 ? 1 : 0])); carro.group.rotation.y = 0; carro.rodar(VEL * dt); carro.andando(1); carro.update(dt); nuvens.update(dt, X_DA_ESTRADA, s);
      if (!buzinou && k > 0.34) { buzinou = true; g.som('buzinaDoBebito'); carro.solavanco(1); g.soltarCoracoes(2); }
      const c = carro.group.position, anda = (k - 0.5) * (emPe() ? 1.6 : 3.4), fora = emPe() ? 7.4 : 5.5; g.setCameraOmbro(V(c.x - sentido * fora, 1.85, c.z - anda + 5.0), V(c.x, 1.12, c.z - anda), emPe() ? 60 : 48);
    },
  };
}

const CORTES: Record<Trecho, (m: Montagem) => Corte> = { taxi: corteDoTaxi, aviao: corteDoAviao, bebito: corteDoBebito };

export const viagemRapida: SceneDef = {
  id: CENA_DA_VIAGEM_RAPIDA,
  name: 'Num piscar de olhos',
  subtitle: 'a gente já sabe o caminho',
  ambient: AMBIENTE,
  musica: () => 'viagem-de-carro',
  spawn: { x: 0, z: 0, facing: 0 },
  build(w) {
    const g = w.game, pedido = pegarPedidoRapido(), t = relogio(w), chegar = (): void => { g.poseNoCarro('jogador', null); g.poseNoCarro('parceiro', null); g.goTo(...chegadaRapida(g), 'pisca'); };
    w.setBounds(-400, -400, 400, 400);
    // (recarregaram no meio da cena: o save já diz onde eles descem)
    if (!pedido) { w.onUpdate(chegar); return; }
    const trechos = trechosDaViagem(pedido.de, pedido.para), sentido = pedido.de === 'koi' || (pedido.para !== 'koi' && pedido.para === 'casa') ? -1 : 1, vento = new Vento(), dura = (q: Trecho): number => (trechos.length === 1 ? SOZINHO : DURA[q]);
    w.ground({ width: 900, depth: 900, color: P.grass, textura: tapeteDeGrama(9), pedaco: [20, 20] });
    const cortes = trechos.map((q) => ({ q, ...guardado(w, () => CORTES[q]({ w, g, sentido, vento, pedido, dura: dura(q) })) })), D = depuracaoDaViagemRapida; Object.assign(D, { trechos, agora: null, k: 0, seg: 0 });
    let atual: (typeof cortes)[number] | null = null, aoFim: (() => void) | null = null, comecou = false;
    w.onUpdate((dt) => {
      vento.tique(dt); if (!comecou) { comecou = true; void viagem(); } if (!atual) return;
      // (o corte não para no fim: ele segue andando enquanto os olhos se fecham)
      const preso = D.parar?.trecho === atual.q && D.k >= D.parar.k, passo = preso ? 0 : dt; D.seg += passo; D.k += passo / dura(atual.q); atual.andar(D.k, passo); if (D.k >= 1 && aoFim) { const f = aoFim; aoFim = null; f(); }
    });
    const viagem = async (): Promise<void> => {
      g.lockPlayer(true);
      for (const [i, c] of cortes.entries()) {
        if (i) { await g.escurecerTela(true, 'pisca'); cortes[i - 1].ver(false); g.setPlayerVisible(true); g.setCompanionVisible(true); g.luzDoCeu(null); }
        c.ver(true); c.entrar(); atual = c; D.agora = c.q; D.k = 0; c.andar(0, 0);
        // dois quadros de olhos fechados: é quando o que é novo se prepara
        if (i) { await t.esperar(0.07); void g.escurecerTela(false, 'pisca'); }
        await new Promise<void>((pronto) => { aoFim = pronto; });
      }
      chegar();
    };
  },
};
