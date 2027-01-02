import * as THREE from 'three';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { BebitoMobile, BEBITO_MOBILE } from '../../world/bebitoMobile/BebitoMobile';
import { PLANTA_PREMIUM as T } from '../../world/aeroporto/estacionamentoPremium';
import { fundir } from '../../world/fundir';
import { ARI, RENAN } from '../../characters/cast';
import { localDoBebito } from '../BebitoMobile';
import { MALAS_DESPACHADAS } from '../ViagemDosBebitos';
import { animarChegadaNoParque, type ComandoDaCancela } from './chegadaNoParque';
import { escolherDestinoDeCarro } from './partida';
import { ritmoDoPresente, temBebitoMobile } from './presente';

/**
 * ================================================== O BEBITO MOBILE NO AEROPORTO
 *
 * A chegada de carro no estacionamento do aeroporto (`docs/VIAGEM-DOS-BEBITOS.md`): o mesmo
 * motor do parque, do clube e da escola (`chegadaNoParque.ts`), com o caminho e as tomadas
 * daqui:
 *
 *   a avenida (o carro vem do `+Z`) → a curva à esquerda → espera a cancela de luz → o
 *   corredor → a curva à direita para dentro da VAGA DO CORAÇÃO, de nariz para o jardim.
 *
 * A dupla desce no passeio, do lado da câmera, bem onde o sol passa pelo furo da cobertura e
 * desenha um coração no chão.
 */

let motoristaDaChegada: string | null = null;
export function agendarChegadaNoAeroporto(motorista: string): void { motoristaDaChegada = motorista; }
export function consumirChegadaNoAeroporto(): string | null {
  const motorista = motoristaDaChegada;
  motoristaDaChegada = null;
  return motorista;
}

const { coracao: VAGA, descida: DESCIDA, corredor: { meio: CORREDOR } } = T;
/** a faixa da direita de quem vem do `+Z` */
const FAIXA = (T.avenida.x0 + T.avenida.x1) / 2 + 1.75;
/** onde o nariz para antes da cancela */
const ANTES_DA_CANCELA = T.cancela + BEBITO_MOBILE.comprimento / 2 + 0.7;

const v = (x: number, z: number): THREE.Vector3 => new THREE.Vector3(x, 0, z);
/** cinco pedaços, como o motor pede: o primeiro termina na cancela, e o último na vaga */
export const CAMINHO_DA_CHEGADA_NO_AEROPORTO = [
  new THREE.CubicBezierCurve3(v(FAIXA, 40), v(FAIXA, 20), v(FAIXA, CORREDOR), v(ANTES_DA_CANCELA, CORREDOR)),
  new THREE.LineCurve3(v(ANTES_DA_CANCELA, CORREDOR), v(14, CORREDOR)),
  new THREE.LineCurve3(v(14, CORREDOR), v(7, CORREDOR)),
  new THREE.LineCurve3(v(7, CORREDOR), v(VAGA.x + 5.2, CORREDOR)),
  new THREE.CubicBezierCurve3(v(VAGA.x + 5.2, CORREDOR), v(VAGA.x, CORREDOR), v(VAGA.x, CORREDOR - 2.1), v(VAGA.x, VAGA.z)),
];

/**
 * O CARRO NO AEROPORTO: estacionado aqui, ele mora na vaga do coração, com o "Viajar de Bebito Mobile" do lado; se a
 * viagem acabou de chegar, a chegada animada roda. Devolve se ela vai rodar (as malas esperam no porta-malas até o fim).
 */
export function montarBebitoNoAeroporto(w: WorldBuilder, entrada: ComandoDaCancela, aoChegar: () => void): { carro: BebitoMobile; chegando: boolean } | null {
  const g = w.game;
  if (!temBebitoMobile(g) || localDoBebito(g) !== 'aeroporto') return null;
  const carro = new BebitoMobile(g.fichaDoBebitoMobile());
  w.add(fundir(w.place(carro.group, VAGA.x, 0, VAGA.z, VAGA.giro)));
  w.onUpdate((dt) => carro.update(dt * ritmoDoPresente.vezes));
  w.blockBox(VAGA.x, VAGA.z, BEBITO_MOBILE.largura / 2 - 0.08, BEBITO_MOBILE.comprimento / 2 - 0.1);
  const viajar = w.interact({
    id: 'aeroporto:bebito-mobile',
    x: DESCIDA.x - 0.3, z: DESCIDA.z + 0.7, radius: 1.7,
    label: 'Viajar de Bebito Mobile', icon: '🚙',
    highlight: carro.group,
    priority: 2,
    onInteract: async () => {
      // (as malas já foram embora na esteira: a dupla repara antes de ir para casa)
      if (g.flag(MALAS_DESPACHADAS)) { await g.say(['Bebito, as nossas malas já foram pra esteira.'], ARI.name); await g.say(['Elas viajam primeiro. A gente vai depois.'], RENAN.name); }
      await escolherDestinoDeCarro(g, 'aeroporto');
    },
  });
  const motorista = consumirChegadaNoAeroporto();
  if (!motorista) return { carro, chegando: false };
  viajar.enabled = false;
  animarChegadaNoParque(w, {
    carro, motorista, entrada, descida: DESCIDA,
    parceiro: { solto: [1.25, 0.35], espera: [1.2, 0.2] },
    piscas: ['esquerda', 'direita'],
    apresentacao: 2.8,
    duracoes: [6.4, 3.2, 2.2, 1.7, 4.8],
    trajeto: CAMINHO_DA_CHEGADA_NO_AEROPORTO,
    aoEstacionar: () => { viajar.enabled = true; },
    aoConcluir: aoChegar,
    tomada: (posicao, fase, trecho, emPe) => {
      const de = (para: THREE.Vector3, x: number, y: number, z: number, cel: number): { para: THREE.Vector3; de: THREE.Vector3 } => ({ para, de: para.clone().add(new THREE.Vector3(x, y, z).multiplyScalar(emPe ? cel : 1)) });
      // a apresentação: o lote inteiro, o terminal lá atrás e o carro apontando na avenida
      if (fase === 'apresentando') return de(new THREE.Vector3(8, 1.4, 0), 17, 13.5, 24, 1.7);
      // a vaga do coração vista de frente, com a cobertura branca em cima
      if (trecho >= 4) return de(posicao.clone().lerp(new THREE.Vector3(VAGA.x, 0, VAGA.z), 0.5).setY(1.1), 8.6, 5.4, 8.8, 1.55);
      // vindo pela avenida: a câmera vai atrás dele, por dentro da fila de palmeiras, com o terminal lá na frente
      // (em pé ela vai no meio da pista e mais baixa: por cima da calçada, uma folha das palmeiras cruzava a tela)
      if (trecho === 0 && fase !== 'abrindo') { const adiante = posicao.clone().add(new THREE.Vector3(-1.6, 1.1, -3)); return emPe ? de(adiante, 0.9, 4.3, 17.2, 1) : de(adiante, 3.4, 4.6, 13.4, 1); }
      if (fase === 'abrindo') return de(posicao.clone().add(new THREE.Vector3(-1.4, 0.9, 0)), 4.6, 4.4, 9.2, 1.5);
      // (em pé, mais de cima e quase de frente: de lado, a câmera recuada entrava na copa de uma palmeira da avenida)
      const meio = posicao.clone().add(new THREE.Vector3(-0.6, 0.8, 0));
      return emPe ? de(meio, 2.8, 8.8, 13.6, 1) : de(meio, 8.2, 6.4, 9.6, 1);
    },
  });
  return { carro, chegando: true };
}
