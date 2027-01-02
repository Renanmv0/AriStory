import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { TelaDoComputador } from '../../world/laboratorio/telaDoComputador';
import { ARI, RENAN } from '../../characters/cast';
import { NATAL_NESTA_PAGINA, PEDIDO_DE_NATAL, pedidoFeito } from '../Natal';

const MEMORIA = 'natal-2026-pedido-do-papita';

/*
 * O PEDIDO DO PAPITA (a abertura do Natal, antes da caixa de enfeites; pedido do Renan, 2026-12-05: "o Natal começa
 * meio do nada. Como algo no quarto do Ari, onde estamos mexendo no computador, decidindo coisas pro Natal pelo
 * Papita Delivery, numa cutscenezinha. Logo em seguida chega o caixote, aí começa igual já tá no jogo" — e "não quero
 * que realmente abra uma página no computador, só uma cena dos dois conversando com um deles no computador e falando
 * tipo 'Hmm quero esse, esse e esse'").
 *
 * O jogo do Natal abre no quarto do Ari, com a NOTIFICAÇÃO do Papita piscando no monitor (o gatilho, como a carta do
 * Halloween: lá embaixo); a dupla vai ao computador, interage, e a cena roda sozinha: o Ari sentado na cadeira da escrivaninha, com as mãos
 * no teclado, e o Renan de pé do lado, olhando a tela (e virando para o Ari quando fala com ele). A tela do monitor (`telaDoComputador`, o estado
 * `'papita-de-natal'`) mostra a vitrine de Natal do Papita, e a setinha vai marcando o que o Ari escolhe — nenhuma
 * janela abre no jogo. Duas tomadas: a tela por cima do ombro do Ari (a vitrine e a setinha) e de lado, do canto da
 * parede da frente (o Ari de três quartos no teclado e o Renan atrás, do lado da janela, conversando). No fim, o pedido feito, a campainha, e a casa troca para a sala: a caixa de enfeites
 * está lá (`naSala.ts`), e dali em diante é a montagem de sempre.
 *
 * O Renan fala que vai pedir "uma coisinha" dele depois, de surpresa. Não é o pacotinho de roupas que o Tatá entrega
 * no fim da montagem (`encomenda.ts`: "Fui eu que pedi… essa é só a roupa"): é o CARTÃO da última noite
 * (`fimDoNatal.ts`), que fecha a promessa no fim do Natal.
 */
export function pedidoDeNatalNoQuarto(w: WorldBuilder, quarto: { tela: TelaDoComputador; cadeira: { x: number; z: number }; usarOComputador: (g: GameAPI) => void | Promise<void> }): void {
  if (!NATAL_NESTA_PAGINA) return;
  const g0 = w.game;
  if (pedidoFeito(g0)) return;
  const { tela, cadeira } = quarto;

  let ativa = true;
  let sentado = false;
  // a pose de sentado na cadeira é por pessoa (`poseNoCarro`) e a troca de cena não a desfaz: quem sai no meio (o
  // menu, recomeçar) não leva o Ari sentado no ar para a cena seguinte
  w.aoDesmontar(() => {
    ativa = false;
    if (sentado) { g0.poseNoCarro('jogador', null); g0.poseNoCarro('parceiro', null); }
  });
  // o relógio da cena (o teste acelera)
  const ritmo = { vezes: 1 };
  const estado = { tomada: '' as '' | 'tela' | 'lado' | 'fim' };
  w.root.userData.pedidoDeNatal = { ritmo, estado, tela };
  const esperas: Array<{ t: number; r: () => void }> = [];
  w.onUpdate((dt) => {
    for (const e of [...esperas]) {
      e.t -= dt * ritmo.vezes;
      if (e.t <= 0) { esperas.splice(esperas.indexOf(e), 1); e.r(); }
    }
  });
  const esperar = (s: number): Promise<void> => new Promise((r) => esperas.push({ t: s, r }));
  /** espera a setinha terminar os cliques da fila */
  const setinhaParar = async (): Promise<void> => { while (ativa && tela.compras.andando) await esperar(0.05); };

  // ------------------------------------------------------------- onde cada um fica
  // a cadeira olha para o −X (para a tela); o Ari senta nela, com as mãos no teclado (a pose de quem dirige, que é
  // por pessoa: o Renan fica de pé). O Renan fica do lado da janela, um passo atrás da quina da escrivaninha, olhando
  // a tela — montado numa âncora de pé, e não solto: solto, o colisor da escrivaninha e o da parede da frente o
  // empurravam para colado no Ari (as duas cabeças viravam uma na câmera). Os dois de costas para a câmera de sempre:
  // as tomadas são de cena.
  const assento = new THREE.Object3D();
  assento.position.set(cadeira.x, 0, cadeira.z);
  const dePe = new THREE.Object3D();
  dePe.position.set(cadeira.x - 0.2, 0, cadeira.z - 1.05);
  w.root.add(assento, dePe);
  const TELA = { x: cadeira.x - 0.97, z: cadeira.z - 0.02 };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TOMADAS = {
    // a TELA por cima do ombro direito do Ari: a vitrine inteira legível, a setinha, e o cabelo dele na beira
    tela: { de: V(cadeira.x + 0.15, 1.55, cadeira.z + 0.85), para: V(TELA.x, 1.05, cadeira.z - 0.15), lente: 42 },
    // DE LADO, do canto da parede da frente: o Ari de três quartos no teclado e o Renan atrás, do lado da janela
    lado: { de: V(cadeira.x - 1.0, 1.6, cadeira.z + 0.95), para: V(cadeira.x - 0.1, 1.05, cadeira.z - 0.7), lente: 62 },
  } as const;
  const tomada = (qual: 'tela' | 'lado'): void => {
    const t = TOMADAS[qual];
    estado.tomada = qual;
    // no celular em pé a lente abre (a tomada continua a mesma, só cabe mais em cima e embaixo)
    const lente = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(Math.tan(THREE.MathUtils.degToRad(t.lente) / 2), 0.42 * innerHeight / innerWidth)));
    g0.setCameraOmbro(t.de, t.para, lente);
  };

  const ariJoga = (g: GameAPI): boolean => g.playerId() === 'ari';
  /** o Renan olha para (x, z), parado no lugar dele */
  const renanOlha = (g: GameAPI, x: number, z: number): void => {
    const giro = Math.atan2(x - dePe.position.x, z - dePe.position.z);
    if (ariJoga(g)) g.rideCompanion(dePe, V(0, 0, 0), 1, giro);
    else g.ridePlayer(dePe, V(0, 0, 0), 1, giro);
  };
  const OLHAR = {
    tela: () => [TELA.x, TELA.z] as const,
    ari: () => [cadeira.x - 0.06, cadeira.z] as const,
  };
  const posicionar = (g: GameAPI): void => {
    const quem = ariJoga(g) ? 'jogador' : 'parceiro';
    if (quem === 'jogador') g.ridePlayer(assento, V(-0.06, 0.02, 0), 1, -Math.PI / 2);
    else g.rideCompanion(assento, V(-0.06, 0.02, 0), 1, -Math.PI / 2);
    g.poseNoCarro(quem, 'dirigindo');
    sentado = true;
    renanOlha(g, ...OLHAR.tela());
  };
  const soltar = (g: GameAPI): void => {
    const quem = ariJoga(g) ? 'jogador' : 'parceiro';
    g.poseNoCarro(quem, null);
    sentado = false;
    const ari = { x: cadeira.x + 0.75, z: cadeira.z - 0.2 }, renan = { x: cadeira.x + 0.75, z: cadeira.z - 1.05 };
    const [eu, par] = ariJoga(g) ? [ari, renan] : [renan, ari];
    g.releasePlayer(eu.x, eu.z, Math.PI / 2);
    g.releaseCompanion(par.x, par.z, Math.PI / 2);
    g.freeCompanion();
  };

  const fala = async (g: GameAPI, quem: string, texto: string): Promise<boolean> => {
    if (!ativa) return false;
    await g.say(texto, quem);
    return ativa;
  };

  // ------------------------------------------------------------- a cena
  const rodar = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true);
    g.bloquearTroca(true);
    {
      await g.escurecerTela(true);
      if (!ativa) return;
      posicionar(g);
      tela.mudar('papita-de-natal');
      // abre de lado: os dois no computador; e corta para a tela quando o Ari começa a escolher
      tomada('lado');
      await esperar(0.3);
      await g.escurecerTela(false);
      if (!ativa) return;
      await esperar(1.4);
      if (!ativa) return;
      const c = tela.compras;
      tomada('tela');
      await esperar(0.5);
      // "esse, esse e esse": o pisca, as bolinhas e a estrela
      c.escolher(1); c.escolher(2); c.escolher(3);
      if (!await fala(g, ARI.name, 'Hmm… quero esse, esse e esse.')) return;
      await setinhaParar();
      if (!await fala(g, RENAN.name, 'Só três?')) return;
      c.escolher(4); c.escolher(5); c.escolher(6);
      if (!await fala(g, ARI.name, 'Calma. Esse… esse… e esse também.')) return;
      await setinhaParar();
      if (!ativa) return;
      tomada('lado');
      renanOlha(g, ...OLHAR.ari());
      if (!await fala(g, RENAN.name, 'E a árvore, bebito? Vai pendurar as bolinhas onde, no Pelusa?')) return;
      if (!await fala(g, ARI.name, 'A árvore! Claro.')) return;
      tomada('tela');
      renanOlha(g, ...OLHAR.tela());
      c.escolher(0);
      await esperar(0.2);
      await setinhaParar();
      if (!await fala(g, RENAN.name, 'Olha ali: a turma inteira em pelúcia, pra pendurar nos galhos.')) return;
      c.escolher(7);
      if (!await fala(g, ARI.name, 'Eu quero todos.')) return;
      await setinhaParar();
      c.pedir();
      g.som('clique');
      await setinhaParar();
      await esperar(0.8);
      // (o "Pedido feito!" na tela enquanto o Renan fala; a resposta do Ari já é de lado)
      if (!await fala(g, RENAN.name, 'Depois eu vou pedir uma coisinha minha também… mas essa é surpresa.')) return;
      tomada('lado');
      renanOlha(g, ...OLHAR.ari());
      if (!await fala(g, ARI.name, 'Agora fiquei na curiosidade.')) return;
      await esperar(0.9);
      if (!ativa) return;
      // o caixote chegando: a campainha lá embaixo (o Renan continua virado para o Ari, rindo: ele sabia)
      g.som('sino');
      if (!await fala(g, '🔔 Campainha', 'Dlim-dom!')) return;
      if (!await fala(g, ARI.name, 'Já?!')) return;
      if (!await fala(g, RENAN.name, 'O Papita não brinca em serviço. Bora abrir lá na sala!')) return;
      estado.tomada = 'fim';
      g.setFlag(PEDIDO_DE_NATAL);
      g.unlock({ id: MEMORIA, title: 'O carrinho de Natal', place: 'Quarto do Ari', icon: '🛒',
        note: 'Ari encheu o carrinho do Papita Delivery: esse, esse e esse — e a turma inteira em pelúcia. O caixote chegou antes de dar tempo de se arrepender.' });
      await g.escurecerTela(true);
      if (!ativa) return;
      g.setCameraOmbro(null);
      soltar(g);
      g.bloquearTroca(false);
      g.lockPlayer(false);
      g.goTo('casa', 'do-quarto');
    }
    // (saiu no meio — o menu, recomeçar —: a cena morre com o quarto e a próxima abertura dele repete do começo)
  };

  // ------------------------------------------------------------- o gatilho (como a carta do Halloween)
  // a cena não começa sozinha: o computador do quarto apita uma notificação do Papita ("Chegou o Especial de
  // Natal!", piscando no monitor, com a bolinha vermelha no ícone do app), e o Natal começa quando a dupla vai até
  // ele e interage. O prompt fica por cima do "Usar o computador" de sempre (a prioridade maior) até o pedido feito.
  tela.aviso = true;
  const gatilho = w.interact({
    id: 'natal:pedido',
    x: cadeira.x + 0.15, z: cadeira.z, radius: 1.5,
    label: 'Ver a notificação', icon: '🎄',
    priority: 5,
    onInteract: async (g) => {
      if (pedidoFeito(g)) { gatilho.enabled = false; tela.aviso = false; return; }
      // (o computador de sempre continua à mão: a notificação não tranca a área de trabalho)
      const qual = await g.ask('Chegou uma notificação do Papita Delivery.', ['🎄 Ver a notificação', '💻 Usar o computador']);
      if (qual !== 0) { if (qual === 1 && ativa) await quarto.usarOComputador(g); return; }
      gatilho.enabled = false;
      tela.aviso = false;
      await rodar(g);
      // (saiu no meio: o quarto se desmonta e, na próxima vez, o gatilho volta)
    },
  });
  // o "plim" da notificação, um instante depois de o quarto aparecer (o cartão do nome do lugar passa primeiro)
  let espera = 1.1;
  let avisou = false;
  w.onUpdate((dt) => {
    if (avisou) return;
    espera -= dt;
    if (espera > 0 || g0.emDialogo()) return;
    avisou = true;
    if (pedidoFeito(g0)) return;
    g0.toast('Plim! Uma notificação do Papita Delivery no computador do quarto.', '🎄');
  });
}
