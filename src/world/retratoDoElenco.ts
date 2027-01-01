import type * as THREE from 'three';
import { CharacterRig } from '../characters/CharacterRig';
import { ARI, RENAN } from '../characters/cast';
import { Gatito } from '../entities/bichos/Gatito';
import { Josefina } from '../entities/bichos/Josefina';
import { Estrella, Luna, Sol } from '../entities/bichos/CoelhaDaTorcida';
import { Walter } from '../entities/bichos/Walter';
import { Valentina } from '../entities/bichos/Valentina';
import { Agatha } from '../entities/bichos/aeroporto/Agatha';
import { Amalia } from '../entities/bichos/aeroporto/Amalia';
import { Clotilde } from '../entities/bichos/aeroporto/Clotilde';
import { Filo } from '../entities/bichos/aeroporto/Filo';
import { Pibble } from '../entities/bichos/aeroporto/Pibble';
import { Ramon } from '../entities/bichos/aeroporto/Ramon';
import { Themba } from '../entities/bichos/aeroporto/Themba';
import { Tiao } from '../entities/bichos/aeroporto/Tiao';
import { Caramelo } from '../entities/bichos/aeroportinho/Caramelo';
import { Capy } from '../entities/bichos/Capy';
import { Aquino } from '../entities/bichos/chales/Aquino';
import { Castor, FICHA_DA_TORA, FICHA_DO_GRAVETINHO, FICHA_DO_TOCO } from '../entities/bichos/chales/Castor';
import { Cookie } from '../entities/bichos/Cookie';
import { Estella } from '../entities/bichos/Estella';
import { Flynn } from '../entities/bichos/Flynn';
import { Gina } from '../entities/bichos/Gina';
import { JeanLuc } from '../entities/bichos/JeanLuc';
import { Mano } from '../entities/bichos/Mano';
import { Noel } from '../entities/bichos/Noel';
import { Pavao } from '../entities/bichos/Pavao';
import { Pelusa } from '../entities/bichos/Pelusa';
import { Rocco } from '../entities/bichos/Rocco';
import { TiaLiz } from '../entities/bichos/TiaLiz';
import { VisitanteDaPortaria } from '../entities/bichos/VisitanteDaPortaria';
import { FICHAS } from '../minigames/portaria/personagens';
import { Nemesio } from './chales/peixeSecretario';
import type { Falante } from '../minigames/aula/tipos';
import { retratoDoRosto } from './retrato';

/**
 * O ROSTO DE QUEM FALA nos quadrinhos da apostila do Gatito — o MESMO modelo
 * do jogo, fotografado de frente pelo estúdio de `retrato.ts` (uma foto por
 * pessoa, guardada). Nada de desenho à parte: o Gatito da apostila é o Gatito
 * da escola, de oculinhos, que é como ele dá aula.
 */

/** o bicho não passeia no estúdio: a área dele é um ponto */
const PARADO = { minX: 0, maxX: 0, minZ: 0, maxZ: 0 };

const MONTA: Record<Falante, { monta: () => THREE.Object3D; cabeca?: string; aproxima?: number }> = {
  ari: { monta: () => new CharacterRig(ARI).group },
  renan: { monta: () => new CharacterRig(RENAN).group },
  gatito: {
    monta: () => {
      const g = new Gatito(PARADO);
      g.usarOculos(true);
      return g.group;
    },
  },
  luna: { monta: () => new Luna(PARADO).group, cabeca: 'cabeca-da-luna' },
  sol: { monta: () => new Sol(PARADO).group, cabeca: 'cabeca-da-sol' },
  estrella: { monta: () => new Estrella(PARADO).group, cabeca: 'cabeca-da-estrella' },
  walter: { monta: () => new Walter(PARADO).group },
  josefina: { monta: () => new Josefina(PARADO).group },
  // o crânio (com o bico e os óculos), e não a ponta do pescoço comprido
  valentina: { monta: () => new Valentina(PARADO).group, cabeca: 'cranio-da-valentina', aproxima: 1.7 },
};

export function retratoDoFalante(quem: Falante): string {
  const m = MONTA[quem];
  return m ? retratoDoRosto(`rosto:${quem}`, m.monta, { cabeca: m.cabeca, aproxima: m.aproxima }) : '';
}

/**
 * O ROSTO DE QUALQUER UM DO ELENCO, pelo nome com que ele fala (`characters/vozes.ts`): o rostinho da caixa de fala e as páginas do
 * diário. A foto é tirada na primeira vez que alguém pede, e guardada.
 */
const TODOS: Record<string, { monta: () => THREE.Object3D; cabeca?: string; aproxima?: number }> = {
  Ari: MONTA.ari, Renan: MONTA.renan, Gatito: MONTA.gatito, Luna: MONTA.luna, Sol: MONTA.sol, Estrella: MONTA.estrella,
  Walter: MONTA.walter, Josefina: { monta: () => new Josefina(PARADO).group, cabeca: 'cabeca-da-josefina' }, Valentina: MONTA.valentina,
  Mano: { monta: () => new Mano(PARADO).group, cabeca: 'cabeca-do-mano' },
  Cookie: { monta: () => new Cookie(PARADO).group, cabeca: 'cabeca-do-cookie' },
  Gina: { monta: () => new Gina(PARADO).group, cabeca: 'cabeca-da-girafa' },
  Capy: { monta: () => new Capy(PARADO).group, cabeca: 'cabeca-do-capy' },
  Noel: { monta: () => new Noel(PARADO).group, cabeca: 'cabeca-do-noel' },
  Estella: { monta: () => new Estella(PARADO).group, cabeca: 'cabeca-da-estella' },
  'Jean-Luc': { monta: () => new JeanLuc(PARADO).group, cabeca: 'cabeca-do-jean-luc' },
  Pelusa: { monta: () => new Pelusa(PARADO).group },
  Flynn: { monta: () => new Flynn(PARADO).group },
  Rocco: { monta: () => new Rocco(PARADO).group },
  Pietro: { monta: () => new Pavao(PARADO).group, cabeca: 'cabeca-do-pavao' },
  'Tia Liz': { monta: () => new TiaLiz(PARADO).group, cabeca: 'cabeca-da-liz' },
  Tião: { monta: () => new Tiao(PARADO).group },
  Agatha: { monta: () => new Agatha(PARADO).group },
  'Dona Filó': { monta: () => new Filo(PARADO).group },
  Ramón: { monta: () => new Ramon(PARADO).group },
  Amália: { monta: () => new Amalia(PARADO).group },
  'Comandante Themba': { monta: () => new Themba(PARADO).group },
  Clotilde: { monta: () => new Clotilde(PARADO).group },
  Pibble: { monta: () => new Pibble(PARADO).group },
  Caramelo: { monta: () => new Caramelo(PARADO).group },
  'Seu Aquino': { monta: () => new Aquino(PARADO).group },
  // (só o peixe, de frente para o vidro: com o aquário inteiro ele virava um pontinho)
  Nemésio: { monta: () => { const n = new Nemesio(); n.atender(true); for (let i = 0; i < 40; i++) n.update(0.1); return n.group; }, cabeca: 'nemesio' },
  'Seu Toco': { monta: () => new Castor(PARADO, FICHA_DO_TOCO).group },
  'Dona Tora': { monta: () => new Castor(PARADO, FICHA_DA_TORA).group },
  Gravetinho: { monta: () => new Castor(PARADO, FICHA_DO_GRAVETINHO).group },
  Bento: { monta: () => new VisitanteDaPortaria(PARADO, 'bento', FICHAS.bento.retrato, false, 'turista').group },
  Beto: { monta: () => new VisitanteDaPortaria(PARADO, 'beto', FICHAS.beto.retrato, false, 'turista').group },
  Coala: { monta: () => new VisitanteDaPortaria(PARADO, 'coala', FICHAS.coala.retrato, false, 'vendedor').group },
  'Dona Preguiça': { monta: () => new VisitanteDaPortaria(PARADO, 'preguica', FICHAS.preguica.retrato, false, 'passageira').group },
};
export const NOMES_COM_ROSTO: readonly string[] = Object.keys(TODOS);
export function rostoDoElenco(nome: string): string {
  const m = TODOS[nome];
  return m ? retratoDoRosto(`elenco:${nome}`, m.monta, { cabeca: m.cabeca, aproxima: m.aproxima }) : '';
}
