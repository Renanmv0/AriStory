import type { Ramon } from '../../entities/bichos/aeroporto/Ramon';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { CabineDoRamon } from '../../world/aeroporto/cabineDoRamon';
import { ritmoDoAeroporto } from './ajudantes';

/**
 * OS AVISOS DO RAMÓN pelo aeroporto inteiro: o "bim-bom" (que é o xilofone dele) e o aviso em pedaços curtos, um
 * depois do outro. Só com a dupla solta: nunca por cima de uma fala ou de uma tomada de cena. Na sala, onde ele está à
 * vista, a cabine acende o NO AR e ele toca e narra de verdade. As falas são provisórias (minhas).
 */
type Aviso = readonly string[];
const SAGUAO: readonly Aviso[] = [
  ['¡Atención! O voo 67 está atrasado.', 'Mas… POR QUÊ? Não percam a próxima chamada.'],
  ['A mala verde da esteira 2 está girando sozinha.', 'Sozinha. Há uma hora. Como dói.'],
  ['Passageiros Bento e Beto: a mala abriu de novo.', '¡De NOVO!'],
  ['Última chamada para Caracas. Última MESMO.', '…Bom. Penúltima.'],
  ['Um aviso da presidência da WMB Airlines:', '“Wash my belly. Clean my belly.” …Que FILHOTE.'],
  ['O café está quente. A despedida, também.', 'Dona Filó, guarde esse lenço.'],
];
const SALA: readonly Aviso[] = [
  ['Bebitos do voo A+R 1212: não tenham pressa.', 'O amor não embarca por grupos.'],
  ['Atenção, banco quatro: o seu casaco ficou.', 'Ele olha a porta. Ele espera por você.'],
  ['O voo 67 continua atrasado.', 'Ela sabia de tudo. E não contou. ¡TRAICIÓN!'],
  ['Pedimos que não alimentem o piloto.', 'Ele fica emotivo.'],
];
const CORREDOR: readonly Aviso[] = [
  ['Eles caminham pelo corredor. Lado a lado.', 'Um aperta a mão do outro… ¡ay, eu não aguento!'],
  ['Este é o seu narrador se despedindo.', 'Voem, bebitos. ¡VOEM!'],
];

export function radioDoAeroporto(w: WorldBuilder, onde: 'saguao' | 'sala' | 'corredor', aqui?: { ramon: Ramon; cabine: CabineDoRamon }): void {
  const g = w.game, lista = onde === 'saguao' ? SAGUAO : onde === 'sala' ? SALA : CORREDOR; let falta = onde === 'corredor' ? 5 : 14, i = 0, passo = -1, t = 0;
  const parar = (): void => { passo = -1; if (aqui) { aqui.cabine.noAr = aqui.cabine.tocando = false; if (!aqui.ramon.conversando) aqui.ramon.tarefa = 'esperar'; } };
  w.onUpdate((quadro) => {
    const dt = quadro * ritmoDoAeroporto.vezes, ocupado = g.emDialogo() || g.emCameraDeCena() || !!w.root.userData.corrida || !!aqui?.ramon.conversando;
    if (passo < 0) { if (ocupado) return; falta -= dt; if (falta > 0) return; passo = 0; t = 0; g.som('avisoDoAeroporto'); if (aqui) { aqui.cabine.noAr = aqui.cabine.tocando = true; aqui.ramon.tarefa = 'tocar'; } return; }
    if (ocupado) { parar(); falta = 20; return; }
    t += dt; const a = lista[i % lista.length]; if (t < (passo ? 2.7 : 1.3)) return; t = 0;
    if (passo < a.length) { g.toast(a[passo], '📢'); if (aqui) { aqui.cabine.tocando = false; aqui.ramon.tarefa = passo === a.length - 1 ? 'desmaiar' : 'narrar'; } passo++; return; }
    parar(); i++; falta = onde === 'corredor' ? (i >= lista.length ? 1e9 : 13) : 34;
  });
}
