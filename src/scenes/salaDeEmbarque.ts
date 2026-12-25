import * as THREE from 'three';
import type { SceneDef } from '../core/types';
import { A, CameraDePerto, conversa, R, relogio, ritmoDoAeroporto, sentarAqui, type Fala } from '../eventos/aeroporto/ajudantes';
import { cartaoDeEmbarque } from '../eventos/aeroporto/cartaoDeEmbarque';
import { AGATHA } from '../eventos/aeroporto/prosa';
import { montarTurmaDaSala } from '../eventos/aeroporto/turmaDaSala';
import { montarORamon } from '../eventos/aeroporto/turmaDoVoo';
import { PASSOU_NA_SEGURANCA } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import { fundir } from '../world/fundir';
import { pocaDeLuz, sombrasDeContato, type SombraNoChao } from '../world/furniture';
import { por } from '../world/moveisDaBoutique';
import { colunaArvore, muretaDeVidro, paredeDoTerminal, placaDeParede, placaEmPe } from '../world/aeroporto/estrutura';
import { caixa } from '../world/aeroporto/kit';
import { NOME_DO_RESORT, sabemODestino } from '../world/chales/nome';
import { BANCO_DE_ESPERA, bancoDeEspera, bebedouro, canteiroDeBambu, lixeirasDeReciclar } from '../world/aeroporto/mobiliario';
import { CHAO_DO_PATIO, embasamento, PatioDosAvioes } from '../world/aeroporto/patio';
import {
  ArcoDetector, aviaozinhoDeBrincar, balcaoDoPortao, binoculoDeMirante, carpeteDaSala, corredorPorFora, DUTY_FREE, dutyFree, EsteiraDeAndar, ESTEIRA_DE_ANDAR,
  letrasGigantes, pianoDoAeroporto, poltronaDeMassagem, PortaoDeEmbarque, raioX, totemDeTomadas, vidracaDaSala,
} from '../world/aeroporto/salaDeEmbarque';
import { granitoDoSaguao } from '../world/aeroporto/texturasDoAeroporto';

/**
 * =============================================== O AEROPORTO — A SALA DE EMBARQUE
 *
 * A sala grande da parede de vidro (pedido do Renan: "aquela sala grande com as cadeiras com
 * a parede de vidro onde podemos ver os aviões lá fora"). Sem personagens, por enquanto.
 *
 * A PLANTA (46 × 20; a câmera vê `−Z` subindo à direita e `−X` à esquerda):
 *
 *   fundo (−Z) ..... a vidraça inteira: o portão ♥ (o dos dois) e o portão 07, os binóculos
 *   esquerda (−X) .. o duty free, as poltronas de massagem, o aviãozinho de brincar
 *   meio ........... as fileiras de cadeiras, a árvore de tomadas, a esteira de andar
 *   direita (+X) ... a segurança (o raio-X e o arco), e a volta para o saguão
 */
const W = 46, D = 20, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
const PORTAO = { x: -9, reto: 8, lado: 8 } as const, OUTRO = { x: 13, reto: 8, lado: 5.5 } as const;
const aviaoDe = (p: { x: number; reto: number; lado: number }): { x: number; z: number } => ({ x: p.x - p.lado - 2.02, z: Z0 - p.reto + 3.6 });
const SEG_X = 16.6, ARCO_Z = 0.9;
const ESTEIRA = { x: -0.5, z: 5.7, l: 17 } as const;

export const depuracaoDaSala: { patio?: PatioDosAvioes; ritmo: typeof ritmoDoAeroporto; malas?: number } = { ritmo: ritmoDoAeroporto };

export const salaDeEmbarque: SceneDef = {
  id: 'sala-de-embarque',
  name: 'Sala de embarque',
  subtitle: 'portões 1 a 12 e o portão do coração',
  ambient: { sky: P.aeroCeu, fog: P.aeroCeu, fogNear: 95, fogFar: 230, sunColor: 0xfff4de, sunIntensity: 2.1, sunDir: [7, 15, 9], ambientColor: 0xdfeaf0, ambientIntensity: 1.35 },
  spawn: { x: X1 - 2.2, z: 1, facing: -Math.PI / 2 },
  entries: { 'do-saguao': { x: X1 - 2.2, z: 1, facing: -Math.PI / 2 }, 'do-corredor': { x: PORTAO.x, z: Z0 + 1.6, facing: 0 }, sala: { x: PORTAO.x, z: 0, facing: Math.PI } },
  build(w) {
    const g0 = w.game, t = relogio(w), cam = new CameraDePerto(g0, t);
    const sombras: SombraNoChao[] = []; const sombra = (x: number, z: number, l: number, p: number, giro = 0): void => { sombras.push({ x, y: 0.02, z, largura: l, fundura: p, giro }); };
    const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

    // ============================================================ o chão, as paredes e a vidraça
    w.ground({ width: W + 0.2, depth: D + 0.2, color: P.aeroGranito, textura: granitoDoSaguao(), brilho: 0.2 });
    w.patch(-3.2, -3.1, 26.4, 8.6, 0xffffff, 0, 0.004, carpeteDaSala()); for (const [x, z, l, p] of [[-3.2, -7.5, 26.4, 0.2], [-3.2, 1.3, 26.4, 0.2], [-16.5, -3.1, 0.2, 9], [10.1, -3.1, 0.2, 9]] as const) w.patch(x, z, l, p, P.aeroGranitoEscuro, 0, 0.006, granitoDoSaguao());
    w.add(fundir(w.place(vidracaDaSala(W, { x: PORTAO.x, l: PortaoDeEmbarque.LARGURA }), 0, 0, Z0))); w.blockBox(0, Z0 - 0.1, W / 2, 0.35);
    w.add(fundir(w.place(paredeDoTerminal(D), X0, 0, 0, Math.PI / 2))); w.blockBox(X0 - 0.2, 0, 0.35, D / 2);
    w.add(fundir(w.place(muretaDeVidro(W), 0, 0, Z1))); w.blockBox(0, Z1, W / 2, 0.15); w.add(fundir(w.place(muretaDeVidro(D), X1, 0, 0, Math.PI / 2))); w.blockBox(X1, 0, 0.15, D / 2);
    for (const [x, z] of [[X0 + 1.5, 0.7], [X1 - 1.6, Z0 + 1.6]] as const) { w.add(fundir(w.place(colunaArvore(6.6), x, 0, z))); w.blockCircle(x, z, 0.42); }
    w.add(fundir(w.place(embasamento(W + 0.3, D + 0.3), 0, 0, 0)));

    // ============================================================ lá fora
    const meu = aviaoDe(PORTAO), dele = aviaoDe(OUTRO);
    const patio = new PatioDosAvioes(w, { z0: Z0, frente: Z1 + 34, avioes: [meu, dele], torre: { x: 34, z: Z0 - 62 } }); depuracaoDaSala.patio = patio;
    for (const p of [PORTAO, OUTRO]) w.add(fundir(w.place(corredorPorFora(p.reto, p.lado, -CHAO_DO_PATIO), p.x, 0, Z0 - 0.1)));
    let olhandoFora = false; w.onUpdate((dt) => patio.update(dt * ritmoDoAeroporto.vezes, olhandoFora));

    // ============================================================ os portões
    const paraOnde = sabemODestino(g0) ? NOME_DO_RESORT : 'Destino: ???';
    const portao = new PortaoDeEmbarque('♥', paraOnde), outro = new PortaoDeEmbarque('7', 'Caracas');
    w.add(fundir(w.place(portao.group, PORTAO.x, 0, Z0))); w.add(fundir(w.place(outro.group, OUTRO.x, 0, Z0 + 0.32))); w.blockBox(OUTRO.x, Z0 + 0.3, 1.4, 0.5);
    for (const s of [-1, 1]) w.blockBox(PORTAO.x + s * 1.22, Z0 + 0.2, 0.16, 0.4);
    w.onUpdate((dt) => { portao.update(dt); outro.update(dt); });
    for (const [x, n, d, e] of [[PORTAO.x + 2.9, '♥', paraOnde, 'embarque: juntinhos'], [OUTRO.x - 2.9, '7', 'Caracas', 'embarque às 10:05']] as const) { w.add(fundir(w.place(balcaoDoPortao(n, d, e), x, 0, Z0 + 1.9))); w.blockBox(x, Z0 + 1.85, 1.1, 0.55); sombra(x, Z0 + 1.9, 2.8, 1.5); }
    w.interact({
      id: 'sala:embarcar', x: PORTAO.x, z: Z0 + 1.5, radius: 1.7, label: 'Embarcar', icon: '✈️', highlight: portao.group, priority: 2,
      onInteract: async (g) => {
        const i = await g.ask('Embarcar agora?', ['Embarcar', 'Rever os cartões', 'Ainda não']); if (i === 1) { await g.lerCarta(cartaoDeEmbarque(true, sabemODestino(g))); return; } if (i !== 0) return;
        g.lockPlayer(true); g.som('confirma'); portao.alvo = 1; await cam.ir({ de: V(PORTAO.x + 1.6, 2.5, Z0 + 6.2), para: V(PORTAO.x, 1.5, Z0), fov: 46 });
        await conversa(g, [[A, 'Portão coração.'], [R, 'Achei que era defeito do painel.'], [A, 'Não é. Me dá a mão.']]);
        await cam.voltar(0.7); g.lockPlayer(false); g.goTo('corredor-do-aviao', 'terminal');
      },
    });
    w.interact({
      id: 'sala:portao7', x: OUTRO.x, z: Z0 + 1.9, radius: 1.5, label: 'Ver o portão 7', icon: '🛫', highlight: outro.group,
      onInteract: async (g) => { await conversa(g, [[A, 'Caracas, dez e cinco.'], [R, 'Quer trocar de voo?'], [A, 'Hoje não. Mas guarda esse portão pra mim.']]); },
    });

    // ============================================================ a segurança
    const rx = raioX(); w.add(fundir(w.place(rx, SEG_X, 0, ARCO_Z - 1.75, Math.PI / 2))); w.blockBox(SEG_X, ARCO_Z - 1.75, 2.1, 0.55); sombra(SEG_X, ARCO_Z - 1.75, 5.2, 1.7);
    const arco = new ArcoDetector(); w.add(fundir(w.place(arco.group, SEG_X, 0, ARCO_Z, Math.PI / 2))); for (const s of [-1, 1]) w.blockBox(SEG_X, ARCO_Z + s * 0.6, 0.28, 0.1);
    for (const [a, b] of [[Z0 + 0.3, ARCO_Z - 2.35], [ARCO_Z + 0.75, Z1]] as const) { w.add(fundir(w.place(muretaDeVidro(b - a), SEG_X, 0, (a + b) / 2, Math.PI / 2))); w.blockBox(SEG_X, (a + b) / 2, 0.15, (b - a) / 2); }
    // a arepa embrulhada no papel-alumínio, que apita no bolso
    const embrulho = new THREE.Group(); por(embrulho, new THREE.SphereGeometry(0.11, 14, 9).scale(1, 0.42, 1), P.inox); por(embrulho, caixa(0.2, 0.012, 0.05, 0.005, 1), P.aeroAluminio, 0.04, 0.045, 0).rotation.y = 0.5; embrulho.visible = false; w.add(embrulho);
    const tranca = !g0.flag(PASSOU_NA_SEGURANCA); const antes = w.colliders.length; if (tranca) w.blockBox(SEG_X, ARCO_Z, 0.12, 0.6); const trava = tranca ? w.colliders[antes] : null;
    const revista = w.interact({
      id: 'sala:seguranca', x: SEG_X + 1.7, z: ARCO_Z + 0.2, radius: 1.8, label: 'Passar pela segurança', icon: '🛂', highlight: arco.group, priority: 2,
      onInteract: async (g) => {
        g.lockPlayer(true); g.releasePlayer(SEG_X + 1.15, ARCO_Z + 0.25, -Math.PI / 2); g.releaseCompanion(SEG_X + 2.15, ARCO_Z + 0.75, -Math.PI / 2); g.lockPlayer(true); g.holdCompanion(SEG_X - 2, ARCO_Z + 1.2);
        await cam.ir({ de: V(SEG_X - 1.5, 2.3, ARCO_Z + 4.1), para: V(SEG_X + 0.75, 0.95, ARCO_Z - 0.4), fov: 54 });
        agatha.conversando = true; agatha.tarefa = 'esperar'; agatha.encarar(SEG_X + 1.4, ARCO_Z + 0.4);
        await conversa(g, [[AGATHA, 'Próximos. Sem pressa e sem segredos.'], [R, 'Bolso vazio, cinto, celular…'], [A, 'Eu não tenho nada!']]);
        arco.apitar(true); g.som('buzinaDoJeanLuc'); agatha.tarefa = 'espanto'; await t.esperar(0.9);
        const perto = { de: V(SEG_X + 0.75, 1.75, ARCO_Z + 2.9), para: V(agatha.x + 0.05, 1.3, agatha.z), fov: 40 };
        await cam.ir(perto, 0.8); agatha.tarefa = 'investigar'; await conversa(g, [[AGATHA, 'Nada?'], [A, '…']]); agatha.tarefa = 'deduzir';
        await conversa(g, [[AGATHA, 'Mão no bolso. Bolso quentinho. E um leve perfume de milho.'], [A, 'Tá. É a arepa. Está no papel-alumínio.'], [AGATHA, 'Elementar, bebitos.']]);
        await cam.ir({ de: V(SEG_X - 1.5, 2.3, ARCO_Z + 4.1), para: V(SEG_X + 0.75, 0.95, ARCO_Z - 0.4), fov: 54 }, 0.8); agatha.encarar(SEG_X, ARCO_Z - 1.75);
        embrulho.visible = true; await t.durante(0.5, (k) => { embrulho.position.set(SEG_X + 1.45, 0.86 + (1 - k) * 0.6, ARCO_Z - 1.75 + (1 - k) * 0.7); });
        arco.apitar(false); g.som('mira');
        await t.durante(2.6, (k) => { embrulho.position.set(SEG_X + 1.45 - k * 2.9, 0.86, ARCO_Z - 1.75); embrulho.visible = Math.abs(embrulho.position.x - SEG_X) > 0.84; });
        await cam.ir(perto, 0.8); agatha.encarar(SEG_X + 1.2, ARCO_Z + 1.6); agatha.tarefa = 'investigar';
        await conversa(g, [[AGATHA, 'Queijo branco. Feita hoje cedo. Com carinho.'], [R, 'O raio-X mostra carinho?']]); agatha.tarefa = 'apontar'; agatha.pista.set(0.3, 0.72, 0.36);
        await conversa(g, [[AGATHA, 'Mostra. É aquela mancha em forma de coração na sua mochila.'], [A, 'Esse eu declarei.'], [AGATHA, 'Podem passar.']]); agatha.tarefa = 'esperar'; agatha.conversando = false;
        g.som('confirma'); g.setFlag(PASSOU_NA_SEGURANCA); if (trava) { const i = w.colliders.indexOf(trava); if (i >= 0) w.colliders.splice(i, 1); }
        embrulho.visible = false; g.som('nhac'); g.toast('A arepa passou na segurança (e não voltou para o bolso)', '🫓');
        g.unlock({ id: 'viagem-arepa', title: 'A arepa no raio-X', place: 'Sala de embarque', note: 'Embrulhada em alumínio, apitou mais que cinto.', icon: '🫓' });
        await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); revista.enabled = false;
      },
    });
    revista.enabled = tranca;
    w.door({ x: X1 - 0.9, z: 1, to: 'aeroporto', entry: 'embarque', label: 'Voltar pro saguão', icon: '🧳', radius: 1.3 });
    w.add(fundir(w.place(placaEmPe({ pt: 'Portões 1 a 12', en: 'Gates', picto: ['decolagem'], seta: 180 }), 20.4, 0, -3.4, 0.5))); for (const s of [-1, 1]) w.blockCircle(20.4 + Math.cos(0.5) * s * 1.12, -3.4 - Math.sin(0.5) * s * 1.12, 0.14);
    w.add(fundir(w.place(bebedouro(), 20.6, 0, Z0 + 0.62))); w.blockBox(20.6, Z0 + 0.6, 0.6, 0.35);

    // ============================================================ a Agatha na segurança, e a Dona Preguiça com o Tiquinho na vidraça
    const { agatha } = montarTurmaDaSala(w, t, cam, { arco: { x: SEG_X, z: ARCO_Z }, vidraca: Z0, passou: () => g0.flag(PASSOU_NA_SEGURANCA), olharFora: (sim) => { olhandoFora = sim; } }, sombra);

    // ============================================================ o Ramón na cabine de locução (os avisos do aeroporto saem dele)
    montarORamon(w, t, cam, 13.7, -4.3, sombra);

    // ============================================================ as fileiras de cadeiras, de costas uma para a outra
    const FALAS: readonly Fala[] = [[A, 'Escolhe um avião. O meu é aquele ali.'], [R, 'Aquele é o nosso, bebito.'], [R, 'Se eu dormir, você me acorda?'], [A, 'Não. Eu durmo também e a gente mora aqui.'], [A, 'Quantas horas a gente já passou em aeroporto?'], [R, 'Todas elas valeram a pena.'], [R, 'Olha, aquele ali vai decolar.'], [A, 'Tchau, avião! Boa viagem!']];
    let banco = 0;
    for (const x of [-14.4, -4.4, -0.8, 6.6]) for (const z of [-5.2, -1.4]) {
      if ((x === -0.8 && z === -1.4) || (x === 6.6 && z === -5.2)) continue;
      for (const [dz, rot, cor] of [[-0.42, Math.PI, P.aeroCourino], [0.42, 0, P.aeroCourinoAzul]] as const) {
        const n = 5, b = w.add(fundir(w.place(bancoDeEspera(n, cor), x, 0, z + dz, rot))); sentarAqui(w, { id: `sala:banco:${banco++}`, x, z: z + dz, rot, assento: BANCO_DE_ESPERA.assento + 0.01, meia: BANCO_DE_ESPERA.passo / 2, falas: FALAS, alvo: b, raio: 1.3 });
      }
      w.blockBox(x, z, 1.68, 0.74); sombra(x, z, 3.9, 2.2);
    }

    // ============================================================ a árvore de tomadas
    const TO = { x: 0.6, z: -1.4 }; const tomadas = w.add(fundir(w.place(totemDeTomadas(), TO.x, 0, TO.z))); w.blockCircle(TO.x, TO.z, 1.08); sombra(TO.x, TO.z, 2.7, 2.7);
    let carga = 0;
    w.interact({
      id: 'sala:tomadas', x: TO.x + 0.4, z: TO.z + 1.35, radius: 1.4, label: 'Carregar o celular', icon: '🔌', highlight: tomadas,
      onInteract: async (g) => { g.som('ploc'); const f: Fala[][] = [[[A, '3%.'], [R, 'Três?!'], [A, 'Eu vivo perigosamente.']], [[R, 'Subiu pra 11%.'], [A, 'Já dá pra tirar umas quarenta fotos suas.']], [[A, 'Oito tomadas e a gente divide uma.'], [R, 'É que o seu cabo é curto.'], [A, 'É que eu gosto de ficar perto.']]]; await conversa(g, f[carga++ % 3]); },
    });

    // ============================================================ a esteira de andar
    const esteira = new EsteiraDeAndar(ESTEIRA.l); w.add(fundir(w.place(esteira.group, ESTEIRA.x, 0, ESTEIRA.z))); w.onUpdate((dt) => esteira.update(dt));
    const pista = ESTEIRA_DE_ANDAR.pista; for (const z of [-(pista + 0.24), 0, pista + 0.24]) w.blockBox(ESTEIRA.x, ESTEIRA.z + z, ESTEIRA.l / 2 + 0.45, 0.1); sombra(ESTEIRA.x, ESTEIRA.z, ESTEIRA.l + 1.6, 3.6);
    let nelaHa = 0;
    g0.correnteza((x, z) => { const dx = Math.abs(x - ESTEIRA.x), dz = z - ESTEIRA.z; return dx < ESTEIRA.l / 2 && Math.abs(dz) < pista + 0.2 ? { x: dz < 0 ? -1.7 : 1.7, z: 0 } : null; });
    w.onUpdate((dt) => {
      const p = g0.playerPosition(); const nela = Math.abs(p.x - ESTEIRA.x) < ESTEIRA.l / 2 && Math.abs(p.z - ESTEIRA.z) < pista + 0.2; nelaHa = nela ? nelaHa + dt : 0;
      if (nelaHa > 1.2 && !g0.flag('viagem:esteira')) { g0.setFlag('viagem:esteira'); g0.toast(`${A}: Olha, eu tô andando sem andar!`, '🚶'); g0.unlock({ id: 'viagem-esteira', title: 'Andar sem andar', place: 'Sala de embarque', note: 'Ele parou no meio da esteira e se sentiu num clipe.', icon: '🚶' }); }
    });

    // ============================================================ a vidraça: ver o pátio e os binóculos
    let olhou = 0;
    w.interact({
      id: 'sala:patio', x: -15.4, z: Z0 + 1.2, radius: 2.0, label: 'Olhar os aviões', icon: '🛬',
      onInteract: async (g) => {
        g.lockPlayer(true); olhandoFora = true;
        await cam.ir({ de: V(-12.1, 1.95, Z0 + 1.7), para: V(meu.x + 2.4, 0.4, meu.z - 4), fov: 60 }, 1.8); g.som('turbina');
        await conversa(g, [[A, 'É ESSE? Esse grandão?'], [R, 'Esse. Com um filhote pintado no rabo e tudo.']]);
        const tr = patio.trilho; await g.escurecerTela(true); patio.arrumar(0);
        await cam.ir({ de: V(tr.x + 5.2, CHAO_DO_PATIO + 3.0, tr.esteira.z + 6.4), para: V(tr.esteira.x + 1.6, CHAO_DO_PATIO + 1.3, tr.esteira.z - 1.5), fov: 52 }, 0.02); await g.escurecerTela(false);
        g.som('motorDoBebito'); await t.durante(4.2, (k) => patio.arrumar(k)); depuracaoDaSala.malas = 1;
        await conversa(g, [[R, 'Olha o trenzinho! São as nossas malas!'], [A, 'A minha está na frente. Claro.']]);
        g.som('pegar'); await t.durante(6.2, (k) => patio.arrumar(1 + k * 1.5)); depuracaoDaSala.malas = 2;
        await conversa(g, [[A, 'Subiram juntinhas.'], [R, 'Igual a gente daqui a pouco.']]);
        g.unlock({ id: 'viagem-trenzinho', title: 'O trenzinho das malas', place: 'Sala de embarque', note: 'As duas malas subiram a esteira do porão, uma atrás da outra.', icon: '🛄' });
        if (olhou++ === 0) g.setFlag('viagem:viu-as-malas');
        await g.escurecerTela(true); await cam.voltar(0.02); await g.escurecerTela(false); olhandoFora = false; g.lockPlayer(false);
      },
    });
    for (const [i, x] of [[0, -20.4], [1, 0.4]] as const) {
      let mirou = 0; const b = w.add(fundir(w.place(binoculoDeMirante(), x, 0, Z0 + 0.95, i ? 0.12 : -0.1))); w.blockCircle(x, Z0 + 0.95, 0.28); sombra(x, Z0 + 0.95, 0.8, 0.8);
      w.interact({
        id: `sala:binoculo:${i}`, x, z: Z0 + 1.7, radius: 1.2, label: 'Olhar no binóculo', icon: '🔭', highlight: b,
        onInteract: async (g) => {
          g.lockPlayer(true); olhandoFora = true; g.som('clique');
          const alvos: ReadonlyArray<readonly [THREE.Vector3, number, readonly Fala[]]> = [
            [V(34, 14, Z0 - 62), 20, [[R, 'Lá em cima é a torre. Ela que manda os aviões irem um de cada vez.'], [A, 'Queria uma torre assim pra mandar em você.'], [R, 'Você já tem.']]],
            [V(meu.x, 1.25, meu.z - 0.5), 30, [[A, 'Dá pra ver o para-brisa do nosso avião.'], [R, 'E o piloto?'], [A, 'Deve estar escolhendo a playlist.']]],
            [V(0, CHAO_DO_PATIO + 3, Z0 - 74), 22, [[A, 'Aquele está correndo… correndo… FOI!'], [R, 'Você bate palma até pra avião dos outros.']]],
            [V(dele.x, 1.2, dele.z - 0.5), 30, [[A, 'Aquele ali vai pra Caracas.'], [R, 'Quer mandar um recado?'], [A, 'Já mandei. Fiz tchau e ele piscou.']]],
          ];
          const desta = i ? [alvos[2], alvos[3], alvos[0]] : [alvos[1], alvos[0]]; const [alvo, fov, f] = desta[mirou++ % desta.length]; const olho = V(x, 1.75, Z0 - 0.4); if (alvo === alvos[2][0]) g.som('turbina');
          await cam.ir({ de: olho, para: alvo, fov: 50 }, 1.2); await cam.ir({ de: olho, para: alvo, fov }, 1.6); await conversa(g, f);
          g.unlock({ id: 'viagem-binoculo', title: 'Do binóculo', place: 'Sala de embarque', note: 'A torre, a pista e um avião indo embora.', icon: '🔭' });
          await cam.voltar(); olhandoFora = false; g.lockPlayer(false);
        },
      });
    }

    // ============================================================ PARTIU: as letras de tirar foto
    const LE = { x: 5.4, z: Z0 + 1.6 }; const letras = w.add(fundir(w.place(letrasGigantes(), LE.x - 0.4, 0, LE.z))); w.blockBox(LE.x - 0.4, LE.z, 2.9, 0.5); sombra(LE.x - 0.4, LE.z, 6.6, 1.5);
    w.interact({
      id: 'sala:partiu', x: LE.x - 0.4, z: LE.z + 1.3, radius: 1.8, label: 'Tirar foto nas letras', icon: '📸', highlight: letras,
      onInteract: async (g) => {
        g.lockPlayer(true); g.releasePlayer(LE.x - 1.0, LE.z + 1.05, 0.12); g.releaseCompanion(LE.x + 0.2, LE.z + 1.05, -0.12); g.lockPlayer(true); g.holdCompanion(LE.x - 0.2, LE.z + 9); olhandoFora = true;
        await cam.ir({ de: V(LE.x - 0.4, 1.7, LE.z + 6.0), para: V(LE.x - 0.4, 1.35, LE.z), fov: 48 }); await conversa(g, [[R, 'Faz cara de quem viaja sempre.'], [A, 'Eu só tenho cara de quem está muito feliz.']]);
        g.visorDeFoto(true); await t.esperar(0.5); await g.baterFoto(); await t.esperar(0.6); g.visorDeFoto(false);
        g.unlock({ id: 'viagem-partiu', title: 'Partiu', place: 'Sala de embarque', note: 'Seis letras, dois bebitos e um avião atrás.', icon: '📸' });
        await cam.voltar(); olhandoFora = false; g.freeCompanion(); g.lockPlayer(false);
      },
    });

    // ============================================================ o lado esquerdo: o duty free e as poltronas
    const eX = X0 + 0.12, DF = -5.1; const duty = w.add(fundir(w.place(dutyFree(), eX, 0, DF, Math.PI / 2))); w.blockBox(eX + 0.25, DF, 0.3, DUTY_FREE.largura / 2); w.blockBox(eX + 1.75, DF + 1.3, 0.5, 0.9); w.blockCircle(eX + 1.7, DF - 1.35, 0.56); sombra(eX + 0.3, DF, 1.1, 7); sombra(eX + 1.75, DF + 1.3, 1.3, 2.2); sombra(eX + 1.7, DF - 1.35, 1.4, 1.4);
    let cheirou = 0;
    w.interact({
      id: 'sala:perfume', x: eX + 2.95, z: DF + 1.3, radius: 1.3, label: 'Experimentar um perfume', icon: '🧴', highlight: duty,
      onInteract: async (g) => {
        g.som('borrifada'); const f: Fala[][] = [[[R, 'Esse tem cheiro de quê?'], [A, 'De tia que dá dinheiro no Natal.']], [[A, 'Esse é cheiro de elevador chique.'], [R, 'Compro ou desço no próximo andar?']], [[R, 'E esse?'], [A, 'Hmm… nenhum ganha do seu.'], [R, 'Eu não passei nada hoje.'], [A, 'Então.']]];
        await conversa(g, f[cheirou++ % 3]); if (cheirou === 3) g.unlock({ id: 'viagem-perfume', title: 'Só cheirando', place: 'Duty free', note: 'Três perfumes no braço e nenhum ganhou.', icon: '🧴' });
      },
    });
    w.interact({
      id: 'sala:pelucia', x: eX + 2.75, z: DF - 1.5, radius: 1.1, label: 'Apertar um aviãozinho de pelúcia', icon: '🧸',
      onInteract: async (g) => { g.som('beijo'); await conversa(g, [[A, 'Olha a carinha dele. Ele tem medo de altura.'], [R, 'O avião?'], [A, 'Por isso ele mora no cesto.']]); },
    });
    const POL = [{ z: 3.0, cor: P.aeroCourino }, { z: 4.7, cor: P.malaDoAriQuina }] as const;
    for (const p of POL) { w.add(fundir(w.place(poltronaDeMassagem(p.cor), X0 + 1.1, 0, p.z, Math.PI / 2))); w.blockBox(X0 + 1.05, p.z, 0.62, 0.52); sombra(X0 + 1.1, p.z, 1.6, 1.4); }
    const mole = new THREE.Object3D(); mole.position.set(X0 + 1.1, 0, (POL[0].z + POL[1].z) / 2); mole.rotation.y = Math.PI / 2; w.root.add(mole); let ligada = false, tr = 0;
    w.onUpdate((dt) => { tr += dt; mole.position.y = ligada ? Math.sin(tr * 46) * 0.008 : 0; mole.rotation.z = ligada ? Math.sin(tr * 37) * 0.008 : 0; });
    w.interact({
      id: 'sala:massagem', x: X0 + 2.3, z: 3.85, radius: 1.5, label: 'Sentar nas poltronas de massagem', icon: '💆',
      onInteract: async (g) => {
        g.lockPlayer(true); const y = 0.5 - 0.53 + 0.08, m = (POL[1].z - POL[0].z) / 2; g.ridePlayer(mole, V(m, y, 0.06), 1, 0); g.rideCompanion(mole, V(-m, y, 0.06), 1, 0); g.setSitting(true);
        await cam.ir({ de: V(X0 + 5.2, 1.9, 5.6), para: V(X0 + 1.1, 0.95, 3.85), fov: 46 }); g.som('clique'); ligada = true; g.som('gasDoFogareiro');
        await conversa(g, [[A, 'A-a-a-a-a-a-a-a-a.'], [R, 'O-o que fo-foi?'], [A, 'Na-na-nada. Só que-queria fa-falar a-assim.']]); await t.esperar(1.2); ligada = false; await conversa(g, [[R, 'Acabou.'], [A, 'Meus ossos continuam conversando.']]);
        g.unlock({ id: 'viagem-massagem', title: 'A-a-a-a-a', place: 'Sala de embarque', note: 'Uma conversa inteira tremendo.', icon: '💆' });
        await cam.voltar(); g.setSitting(false); g.releasePlayer(X0 + 2.5, 4.4, Math.PI / 2); g.releaseCompanion(X0 + 2.5, 3.3, Math.PI / 2); g.lockPlayer(false);
      },
    });
    w.add(fundir(w.place(placaDeParede({ pt: 'Descanso', en: 'Relax', picto: ['info'] }, 2.4), eX, 2.9, 3.85, Math.PI / 2)));

    // ============================================================ o cantinho de brincar e o piano
    const BR = { x: -17.6, z: 7.0 }; const brinquedo = w.add(fundir(w.place(aviaozinhoDeBrincar(), BR.x, 0, BR.z, 0.2))); w.blockBox(BR.x, BR.z - 0.1, 1.35, 1.35);
    w.interact({
      id: 'sala:brinquedo', x: BR.x + 0.4, z: BR.z + 2.0, radius: 1.8, label: 'Brincar no aviãozinho', icon: '🛝', highlight: brinquedo,
      onInteract: async (g) => { g.som('nhac'); await conversa(g, [[A, 'Diz ali: até 1,20 m.'], [R, 'Você passou faz um tempo.'], [A, 'Ninguém está olhando.'], [R, 'Tá. Eu vigio. Vai!']]); g.som('grito'); g.pularJogador(0.5, 0.6); g.unlock({ id: 'viagem-brinquedo', title: 'Até 1,20 m', place: 'Sala de embarque', note: 'Não havia testemunhas.', icon: '🛝' }); },
    });
    const PI = { x: 13.0, z: 3.4 }; const piano = w.add(fundir(w.place(pianoDoAeroporto(), PI.x, 0, PI.z))); w.blockBox(PI.x, PI.z, 0.88, 0.45); w.blockBox(PI.x, PI.z + 0.95, 0.52, 0.2); sombra(PI.x, PI.z + 0.3, 2.2, 1.9);
    const ban = new THREE.Object3D(); ban.position.set(PI.x, 0, PI.z + 0.95); ban.rotation.y = Math.PI; w.root.add(ban);
    w.interact({
      id: 'sala:piano', x: PI.x, z: PI.z + 1.7, radius: 1.5, label: 'Tocar o piano a quatro mãos', icon: '🎹', highlight: piano,
      onInteract: async (g) => {
        g.lockPlayer(true); const y = 0.515 - 0.53 + 0.06; g.ridePlayer(ban, V(0.27, y, 0.02), 1, 0); g.rideCompanion(ban, V(-0.27, y, 0.02), 1, 0); g.setSitting(true); g.trocarMusica('padrao');
        await cam.ir({ de: V(PI.x + 1.9, 2.55, PI.z - 1.9), para: V(PI.x - 0.05, 0.95, PI.z + 0.75), fov: 50 });
        const passo = [0.3, 0.3, 0.45, 0.3, 0.3, 0.3, 0.45, 0.6]; for (let i = 0; i < 16; i++) { g.som('pianoDoAeroporto'); await t.esperar(passo[i % 8]); } g.soltarCoracoes(3);
        await conversa(g, [[A, 'Eu toquei só três teclas.'], [R, 'As três certas.']]); g.unlock({ id: 'viagem-piano', title: 'A quatro mãos', place: 'Sala de embarque', note: 'Um piano pintado de céu, e ele acertou três teclas.', icon: '🎹' });
        await cam.voltar(); g.setSitting(false); g.releasePlayer(PI.x - 0.5, PI.z + 1.9, Math.PI); g.releaseCompanion(PI.x + 0.5, PI.z + 1.9, Math.PI); g.lockPlayer(false); g.trocarMusica(null);
      },
    });

    // ============================================================ o verde, as lixeiras, as placas e a luz
    const canteiros: ReadonlyArray<readonly [number, number, number, number, number]> = [[3.0, -1.6, 1.1, 2.8, 2.0], [-8.4, 2.9, 5.0, 1.0, 1.7], [11.6, 7.6, 4.4, 1.0, 1.7], [-12.6, 8.4, 2.6, 1.0, 1.5]];
    canteiros.forEach(([x, z, l, p, a], i) => { w.add(fundir(w.place(canteiroDeBambu(l, p, a, 31 + i * 5), x, 0, z))); w.blockBox(x, z, l / 2, p / 2); sombra(x, z, l * 1.2, p * 1.6); });
    w.add(fundir(w.place(lixeirasDeReciclar(), 7.4, 0, 2.6))); w.blockBox(7.4, 2.6, 0.76, 0.26); sombra(7.4, 2.6, 1.9, 0.9);
    w.add(fundir(w.place(placaEmPe({ pt: 'Portão', en: 'Gate', picto: ['coracao'], seta: 90 }), -11.8, 0, 3.0, 0.4))); for (const s of [-1, 1]) w.blockCircle(-11.8 + Math.cos(0.4) * s * 1.12, 3.0 - Math.sin(0.4) * s * 1.12, 0.14);
    for (const [x, z, r] of [[PORTAO.x, Z0 + 2.4, 2.8], [OUTRO.x, Z0 + 2.4, 2.8], [X0 + 2.6, DF, 3.4], [SEG_X, ARCO_Z, 3]] as const) w.add(w.place(pocaDeLuz(r, 0xffe2ae, 0.16), x, 0.012, z));
    w.add(sombrasDeContato(sombras, 0.42)); w.setBounds(X0 + 0.5, Z0 + 0.5, X1 - 0.5, Z1 - 0.5);

  },
};
