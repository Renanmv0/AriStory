import type { AreaDoBicho, Bicho } from '../../entities/bichos/Bicho';
import { Capy } from '../../entities/bichos/Capy';
import { Agatha } from '../../entities/bichos/aeroporto/Agatha';
import { Amalia } from '../../entities/bichos/aeroporto/Amalia';
import { Clotilde } from '../../entities/bichos/aeroporto/Clotilde';
import { Filo } from '../../entities/bichos/aeroporto/Filo';
import { Pibble } from '../../entities/bichos/aeroporto/Pibble';
import { Ramon } from '../../entities/bichos/aeroporto/Ramon';
import { Themba } from '../../entities/bichos/aeroporto/Themba';
import { Tiao } from '../../entities/bichos/aeroporto/Tiao';
import { Caramelo } from '../../entities/bichos/aeroportinho/Caramelo';
import { Aquino } from '../../entities/bichos/chales/Aquino';
import { VisitanteDaPortaria } from '../../entities/bichos/VisitanteDaPortaria';
import { FICHAS } from '../../minigames/portaria/personagens';

/** o ELENCO do aeroporto (docs/VIAGEM-DOS-BEBITOS.md), pelo nome curto: é por aqui que o teste monta cada um sozinho */
export const ELENCO: Readonly<Record<string, (area: AreaDoBicho) => Bicho>> = {
  tiao: (a) => new Tiao(a),
  agatha: (a) => new Agatha(a),
  filo: (a) => new Filo(a),
  ramon: (a) => new Ramon(a),
  amalia: (a) => new Amalia(a),
  themba: (a) => new Themba(a),
  clotilde: (a) => new Clotilde(a),
  pibble: (a) => new Pibble(a),
  caramelo: (a) => new Caramelo(a),
  aquino: (a) => new Aquino(a),
  capy: (a) => new Capy(a),
  bento: (a) => new VisitanteDaPortaria(a, 'bento', FICHAS.bento.retrato, false, 'turista'),
  beto: (a) => new VisitanteDaPortaria(a, 'beto', FICHAS.beto.retrato, false, 'turista'),
  coala: (a) => new VisitanteDaPortaria(a, 'coala', FICHAS.coala.retrato, false, 'vendedor'),
  preguica: (a) => new VisitanteDaPortaria(a, 'preguica', FICHAS.preguica.retrato, false, 'passageira'),
  // (o netinho sozinho é o mesmo corpo da avó, pela metade do tamanho)
  tiquinho: (a) => { const b = new VisitanteDaPortaria(a, 'preguica', FICHAS.preguica.retrato, false, 'aviador'); b.group.scale.setScalar(0.52); return b; },
};
