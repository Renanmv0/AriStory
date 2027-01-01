import { FICHA_DA_TORA, FICHA_DO_GRAVETINHO, FICHA_DO_SENHOR_GRAVETO, FICHA_DO_TOCO } from '../entities/bichos/chales/Castor';
import type { VozDaFala } from '../core/types';
import { ARI, RENAN } from './cast';
import { Mano } from '../entities/bichos/Mano';
import { Cookie } from '../entities/bichos/Cookie';
import { Gina } from '../entities/bichos/Gina';
import { Capy } from '../entities/bichos/Capy';
import { Noel } from '../entities/bichos/Noel';
import { Walter } from '../entities/bichos/Walter';
import { Josefina } from '../entities/bichos/Josefina';
import { Estella } from '../entities/bichos/Estella';
import { JeanLuc } from '../entities/bichos/JeanLuc';
import { Gatito } from '../entities/bichos/Gatito';
import { Flynn } from '../entities/bichos/Flynn';
import { Rocco } from '../entities/bichos/Rocco';
import { Pelusa } from '../entities/bichos/Pelusa';
import { Valentina } from '../entities/bichos/Valentina';
import { Pavao } from '../entities/bichos/Pavao';
import { TiaLiz } from '../entities/bichos/TiaLiz';
import { Agatha } from '../entities/bichos/aeroporto/Agatha';
import { Filo } from '../entities/bichos/aeroporto/Filo';
import { Ramon } from '../entities/bichos/aeroporto/Ramon';
import { Amalia } from '../entities/bichos/aeroporto/Amalia';
import { Themba } from '../entities/bichos/aeroporto/Themba';
import { Clotilde } from '../entities/bichos/aeroporto/Clotilde';
import { Pibble } from '../entities/bichos/aeroporto/Pibble';
import { Aquininho, DoutorNemesio } from '../entities/bichos/avesso/DoutorNemesio';
import { Aquino } from '../entities/bichos/chales/Aquino';
import { Nemesio } from '../world/chales/peixeSecretario';
import { Caramelo } from '../entities/bichos/aeroportinho/Caramelo';
import { Tiao } from '../entities/bichos/aeroporto/Tiao';
import { PALETTE as P } from '../palette';
import { FICHA_DA_LUNA, FICHA_DA_SOL, FICHA_DA_ESTRELLA } from '../entities/bichos/CoelhaDaTorcida';

/**
 * TODAS AS VOZES DO JOGO, numa lista só: quem fala e a cor da caixa de fala
 * dele (sugestão do Ari — cada personagem com a sua cor, e SÓ na fala).
 *
 * A cor mora no código de cada personagem (a ficha do Ari e do Renan, o
 * `static voz` de cada bicho, a ficha de cada coelhinha); aqui só se junta. A
 * fala acha a voz pelo NOME que a cena passa para `g.say` — o mesmo nome que
 * aparece na etiqueta. Personagem novo que fala: declare a `voz` dele e
 * ponha aqui. Nome que não está na lista fala no rosa de sempre.
 */
export const VOZES: ReadonlyArray<VozDaFala> = [
  { nome: ARI.name, cor: ARI.corDaFala },
  { nome: RENAN.name, cor: RENAN.corDaFala },
  Mano.voz,
  Cookie.voz,
  Gina.voz,
  Capy.voz,
  // (o pato de borracha que fica no lugar do Capy: `eventos/aeroporto/feriasDoCapy/`)
  { nome: 'Pato de borracha', cor: P.falaPato },
  Noel.voz,
  Walter.voz,
  Josefina.voz,
  Estella.voz,
  JeanLuc.voz,
  Gatito.voz,
  Flynn.voz,
  Rocco.voz,
  Pelusa.voz,
  Valentina.voz,
  Pavao.voz,
  TiaLiz.voz,
  FICHA_DA_LUNA.voz,
  FICHA_DA_SOL.voz,
  FICHA_DA_ESTRELLA.voz,
  // o aeroporto da viagem dos bebitos
  Tiao.voz,
  Agatha.voz,
  Filo.voz,
  Ramon.voz,
  Amalia.voz,
  Themba.voz,
  Clotilde.voz,
  Pibble.voz,
  Aquino.voz,
  Nemesio.voz,
  Caramelo.voz,
  FICHA_DO_TOCO.voz,
  FICHA_DA_TORA.voz,
  FICHA_DO_GRAVETINHO.voz,
  // a Villa Koisa (docs/O-AVESSO.md)
  DoutorNemesio.voz,
  Aquininho.voz,
  FICHA_DO_SENHOR_GRAVETO.voz,
  { nome: 'A pata', cor: P.falaPatos },
  { nome: 'Os patinhos', cor: P.falaPatos },
  { nome: 'Telefonista', cor: P.falaTelefonista },
  { nome: '???', cor: P.falaDesconhecida },
  { nome: `${RENAN.name}, naquele dia`, cor: RENAN.corDaFala },
  { nome: 'Coala', cor: P.falaCochilo },
  { nome: 'Dona Preguiça', cor: P.falaPreguica },
  { nome: 'Bento', cor: P.falaBento },
  { nome: 'Beto', cor: P.falaBeto },
];
