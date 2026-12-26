import * as THREE from 'three';
import type { CarrinhoNaMao, Collider, GameAPI } from '../../core/types';
import type { Tiao } from '../../entities/bichos/aeroporto/Tiao';
import type { VisitanteDaPortaria } from '../../entities/bichos/VisitanteDaPortaria';
import { Contador, CORPO, Pista, Rival, VOLTAS, type Parada, type QuemJoga } from '../../minigames/corridaDeCarrinho';
import { PALETTE as P } from '../../palette';
import { carrinhoDeBagagem } from '../../world/aeroporto/checkin';
import { bandeiraQuadriculada, boiaDeParaChoque, cafezinhoTurbo, enfeitesDeCampeao, placaDePisoMolhado, pocaDeEspuma, quadriculado, setasDeFita } from '../../world/aeroporto/pecasDaCorrida';
import { fundir } from '../../world/fundir';
import { Particulas } from '../../world/particulas';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { suave, type CameraDePerto, type Relogio } from './ajudantes';
import type { PibbleNaPista } from './ceo';
import type { CarrinhoDaDupla } from './passeioDeCarrinho';
import { A, BENTO, BETO, COALA, conversa, R } from './prosa';
import type { GemeosNoSaguao } from './turmaDoSaguao';

/**
 * =================================== O GRANDE PRÊMIO DO SAGUÃO (a corrida de carrinho)
 *
 * A dupla contra o Bento e o Beto, três voltas no globo com a chegada na fila dos carrinhos (o Renan aceitou em 2026-12-22:
 * "deixe engraçado e divertido"). Quem joga empurra com o mesmo carrinho e a mesma física do passeio; os dois porquinhos
 * correm pelas regras de `minigames/corridaDeCarrinho`. O juiz é o coala, que dorme no meio da contagem. Na pista: o
 * cafezinho da Dona Filó (pressa), a espuma do banho do Pibble (pirueta), a troca de turno dos porquinhos na segunda volta, o
 * Tião elogiado pelo alto-falante atravessando em bolinha, e o Pibble deitado na última volta: dá para desviar, ou parar,
 * coçar a barriga e sair voando. O Ramón narra tudo como novela. As falas são provisórias (minhas).
 */
export const CONVIDARAM = 'viagem:corrida-convite', GANHARAM = 'viagem:corrida-ganhou';
const GRID = -1.35, FAIXA = { nos: 0.92, eles: -0.92 } as const;
/** onde o Tião atravessa a pista rolando, e onde o Pibble se deita */
const TRILHO_DO_TIAO = { x: 10.3, de: -6.5, ate: 12.6 } as const, CAMA = { x: 11.2, z: 3.0 } as const;
const PASSO = 1.15, TURBO = 1.55;

interface Elenco { dupla: CarrinhoDaDupla; gemeos: GemeosNoSaguao; coala: VisitanteDaPortaria; tiao: Tiao; chefe: PibbleNaPista; /** o carrinho da ponta da fila, que os dois pegam */ daFila: THREE.Object3D }

export function montarACorrida(w: WorldBuilder, t: Relogio, cam: CameraDePerto, e: Elenco): void {
  const { dupla, gemeos, coala, tiao, chefe } = e, { bento, beto } = gemeos, pista = new Pista(), T = pista.total, F = VOLTAS * T;
  const espumas = [pista.projetar(1.6, 1.2, 0.22 * T, 8, 8), pista.projetar(-0.4, 6.6, 0.66 * T, 9, 9)].map((q, i) => ({ s: q.s, ...pista.naPista(q.s, i ? 0.35 : -0.35) }));
  const cruza = pista.projetar(TRILHO_DO_TIAO.x, 3.2, 8, 6, 6).s, cruzaVolta = pista.projetar(TRILHO_DO_TIAO.x, 7.4, 0.86 * T, 9, 9).s, cama = pista.projetar(CAMA.x, CAMA.z, 7, 6, 6);

  // ============================================================ a pista, que só existe durante a corrida
  const doDia = new THREE.Group(); doDia.name = 'pista-da-corrida'; doDia.visible = false; w.root.add(doDia);
  const chegada = w.patch(17.5, 4.7, 4.0, 0.72, 0xffffff, 0, 0.016, quadriculado(0.36)), setas = w.patch(0, 0, 1, 1, P.aeroPlaca, 0, 0.014); setas.geometry = setasDeFita(pista); setas.frustumCulled = false;
  const cafes = [[0.2, 0.5], [0.47, -0.55], [0.8, 0.5]].map(([k, l]) => { const g = fundir(cafezinhoTurbo()), a = pista.naPista(k * T, l); g.position.set(a.x, 0, a.z); w.add(g); doDia.attach(g); return { g, copo: g.getObjectByName('copo')!, x: a.x, z: a.z, volta: 0 }; });
  espumas.forEach((q, i) => { const g = fundir(pocaDeEspuma(17 + i * 5)); g.position.set(q.x, 0, q.z); w.add(g); doDia.attach(g); const a = pista.naPista(q.s - 1.9, i ? 2.3 : -2.3), pl = fundir(placaDePisoMolhado()); pl.position.set(a.x, 0, a.z); pl.rotation.y = Math.PI / 4 + (i ? 0.25 : -0.2); w.add(pl); doDia.attach(pl); });
  // o carrinho deles é o da ponta da fila, com a boia de para-choque
  const delesGrupo = new THREE.Group(); delesGrupo.name = 'carrinho-dos-gemeos'; delesGrupo.add(fundir(carrinhoDeBagagem())); const boia = fundir(boiaDeParaChoque()); boia.position.set(0, 0.36, 0.62); delesGrupo.add(boia); w.add(delesGrupo); delesGrupo.visible = false;
  const bandeira = new THREE.Group(); bandeira.add(fundir(bandeiraQuadriculada())); w.add(bandeira); bandeira.visible = false;
  const campeao = fundir(enfeitesDeCampeao()); w.add(campeao); dupla.carrinho.add(campeao); campeao.visible = w.game.flag(GANHARAM);
  const confete = new Particulas(260, 0.3, 1, 4); w.add(confete.malha);
  const aparecer = (sim: boolean): void => { doDia.visible = chegada.visible = setas.visible = delesGrupo.visible = bandeira.visible = sim; e.daFila.visible = !sim; }; aparecer(false);

  // ============================================================ o estado
  let correndo = false, contador = new Contador(pista, GRID), rival = new Rival(pista, GRID, FAIXA.eles, 1, { espuma: 1e9, troca: 1e9, barriga: 1e9 }), carrinho: CarrinhoNaMao | null = null;
  let turbo = 0, ileso = 0, tonto = 0, parado = 0, perdidas = 0, relogio = 0, lider = 0, ultima = 1, pressa = 0, carinhos = 0, cocando = 0, passada = 0, avisoTexto = '', avisoAte = 0, avisoIcone = '', avisoTom: 'atencao' | 'pare' | 'bom' = 'bom';
  let rolando: { de: number; ate: number; v: number; bateu: boolean } | null = null, travessias = 0, deitou = false, naCama = false, cocado = false, coceira = 0, bentoEmpurra = false, trocaDeTurno = 0, fimDaCorrida: ((ganhou: boolean | null) => void) | null = null;
  const corposDeles: Collider[] = CORPO.map(({ r }) => ({ kind: 'circle', x: 0, z: 0, r })), corpoDoPibble: Collider = { kind: 'circle', x: CAMA.x, z: CAMA.z, r: 0.3 }, corpoDoJuiz: Collider = { kind: 'circle', x: 19.45, z: 4.75, r: 0.28 };
  const ligar = (c: Collider, sim: boolean): void => { const i = w.colliders.indexOf(c); if (sim && i < 0) w.colliders.push(c); else if (!sim && i >= 0) w.colliders.splice(i, 1); };

  // ---- as vozes por cima da corrida: o alto-falante e os gritos, sem amontoar (o que é importante passa na frente)
  let calado = 0; const fila: Array<[string, string]> = [];
  const narra = (texto: string, icone = '📢'): void => { fila.push([texto, icone]); };
  let fala = '', quemFala = '', falaAte = 0; const diz = (texto: string, icone: string, s: number): void => { fala = texto; quemFala = icone; falaAte = relogio + s; calado = s - 0.35; };
  const solta = (texto: string, icone: string): boolean => { if (calado > 0 || fila.length) return false; diz(texto, icone, 1.9); return true; };
  const rostinho = (quem: string): string => (quem === A ? '🧑🏼‍🦱' : '🧑🏻‍🦱');
  const avisa = (texto: string, icone: string, tom: typeof avisoTom, s: number): void => { avisoTexto = texto; avisoIcone = icone; avisoTom = tom; avisoAte = relogio + s; };

  // ============================================================ os porquinhos no carrinho deles
  const NO_BANCO = new THREE.Vector3(0, 0.1, 0.1), NA_BARRA = new THREE.Vector3(0, 0, -0.8);
  /** o rodopio na espuma: duas voltas, ou uma para quem pediu menos movimento no aparelho */
  const VOLTINHAS = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 2;
  let voo = 0, voando = false, cafune = 0;
  const vestir = (dt: number): void => {
    // o carrinho: o rodopio na espuma, e o balanço de quem corre
    const k = rival.parada === 'espuma' ? 1 - rival.falta / 1.3 : 0, gira = rival.parada === 'espuma' ? (1 - (1 - k) ** 2) * Math.PI * 2 * VOLTINHAS : 0; delesGrupo.position.set(rival.x, 0, rival.z); delesGrupo.rotation.y = rival.giro + gira;
    if (correndo && (trocaDeTurno > 0)) trocaDeTurno = Math.max(0, trocaDeTurno - dt); const troca = trocaDeTurno > 0 ? 1 - trocaDeTurno / 1.1 : 1;
    const embalo = Math.min(1, rival.v / 5), empurra = bentoEmpurra ? bento : beto, senta = bentoEmpurra ? beto : bento, e = suave(troca);
    // quem empurra mal alcança a barra: corre de braço esticado, e no embalo fica pendurado nela, com as pernas voando para trás (o giro é em volta das mãos: pelos pés, a cabeça atravessava a grade). Tudo por peso, que nada pode mudar de um quadro para o outro
    voando = troca >= 1 && rival.v > (voando ? 5.15 : 5.35); voo += ((voando ? 1 : 0) - voo) * (1 - Math.exp(-7 * dt)); const tomba = 0.16 + embalo * 0.14 + voo * 0.5, noAr = voo * (0.13 + Math.abs(Math.sin(relogio * 9)) * 0.05);
    // na troca, cada um pula para fora por um lado e dá a volta na barra girando: pelo meio, um passava por dentro do outro
    for (const [b, onde, de, cai, lado] of [[empurra, NA_BARRA, NO_BANCO, e, 1], [senta, NO_BANCO, NA_BARRA, 1 - e, -1]] as const) { const q = b.group.position.lerpVectors(de, onde, e), arco = troca < 1 ? Math.sin(e * Math.PI) : 0; q.x += lado * arco * 0.56; q.y += arco * 0.42 + noAr * cai; q.z -= voo * 0.31 * cai; b.group.rotation.set(tomba * cai, troca < 1 ? e * Math.PI * 2 * lado : 0, 0); }
    empurra.sentado = false;
    // na barriga do Pibble, quem empurra larga a barra, vai até ele e coça com as duas mãos; volta antes de o carrinho sair
    const coca = rival.parada === 'barriga' && rival.v < 1 && rival.falta > 0.5; cafune += ((coca ? 1 : 0) - cafune) * (1 - Math.exp(-6.5 * dt));
    if (cafune > 0.002) {
      const dx = CAMA.x - rival.x, dz = CAMA.z - rival.z, a = Math.sin(rival.giro), c = Math.cos(rival.giro), ax = dx * c - dz * a - NA_BARRA.x, az = dx * a + dz * c - NA_BARRA.z, d = Math.hypot(ax, az) || 1, anda = Math.max(0, d - 0.46) * cafune / d; // (o Pibble no quadro do carrinho)
      empurra.group.position.x += ax * anda; empurra.group.position.z += az * anda; empurra.group.rotation.y += Math.atan2(ax, az) * cafune; empurra.group.rotation.x += 0.34 * cafune;
    }
    const mao = (lado: number): { x: number; z: number } => ({ x: THREE.MathUtils.lerp(-2.35 - voo * 0.45, -1.05 + Math.sin(relogio * 15 + lado) * 0.42, cafune), z: 0.12 * lado }), vaiEVem = cafune > 0.04 && cafune < 0.93 ? 1.7 : 0;
    empurra.cena = { correndo: correndo || rival.v > 0.2 ? Math.max((bentoEmpurra ? 2.1 : 1.55) * embalo, vaiEVem) : vaiEVem, bracos: [mao(1), mao(-1)], cabeca: { x: -0.2 + 0.4 * cafune + Math.sin(relogio * 7) * 0.05 * embalo, z: Math.sin(relogio * 3.4) * 0.09 * embalo }, bola: empurra === beto ? bolaDeChiclete() : undefined };
    const susto = rival.parada === 'espuma', festa = voando || susto; senta.sentado = troca > 0.55; /* dobra as pernas ainda no ar */ senta.cena = { bracos: rival.parada === 'barriga' ? [{ x: -2.2 + Math.sin(relogio * 11) * 0.5, z: -0.2 }, { x: -2.2 - Math.sin(relogio * 11) * 0.5, z: 0.2 }] : festa ? [{ x: -2.7, z: -0.35 }, { x: -2.7, z: 0.35 }] : [{ x: -1.15, z: 0.2 }, { x: -1.15, z: -0.2 }], cabeca: { x: susto ? -0.3 : 0.04, z: susto ? Math.sin(relogio * 22) * 0.3 : Math.sin(relogio * 2.1) * 0.08 }, bola: senta === beto ? bolaDeChiclete() : undefined };
    // o corpo deles no caminho de quem joga
    const s = Math.sin(rival.giro), c = Math.cos(rival.giro); CORPO.forEach(({ d }, i) => { corposDeles[i].x = rival.x + s * d; corposDeles[i].z = rival.z + c * d; });
  };
  let chiclete = 0, estourou = 0; const bolaDeChiclete = (): number => (estourou > 0 ? -1 : chiclete);

  // ============================================================ o Tião e o Pibble na pista
  const atravessar = (g: GameAPI, volta: boolean): void => {
    rolando = { de: volta ? TRILHO_DO_TIAO.ate : TRILHO_DO_TIAO.de, ate: volta ? TRILHO_DO_TIAO.de : TRILHO_DO_TIAO.ate, v: 5.6, bateu: false }; tiao.pararDeEncarar(); tiao.virarBola(true); tiao.group.position.set(TRILHO_DO_TIAO.x, 0, rolando.de); tiao.group.rotation.y = volta ? Math.PI : 0;
    if (volta) { avisa('Lá vem o Tião de volta!', '🎳', 'atencao', 1.8); } else { narra('E um viva ao Tião, o maleiro mais CAPRICHOSO do Brasil!'); narra('…Ele virou bolinha. ¡Eu não devia ter dito!'); avisa('Olha o Tião rolando!', '🎳', 'atencao', 2.2); } g.som('nhac');
  };
  const rolar = (g: GameAPI, dt: number): void => {
    if (!rolando) return; const p = tiao.group.position, passo = Math.min(Math.abs(rolando.ate - p.z), rolando.v * dt); p.z += Math.sign(rolando.ate - p.z) * passo; tiao.rolar(passo);
    const c = dupla.carrinho.position, a = g.playerFacing(); if (!rolando.bateu && ileso <= 0 && CORPO.some(({ d, r }) => Math.hypot(c.x + Math.sin(a) * d - p.x, c.z + Math.cos(a) * d - p.z) < r + 0.3)) { rolando.bateu = true; g.som('quicar'); rodopiar(g, 'Desculpa! Com jeitinho!', '🧳'); }
    if (Math.abs(rolando.ate - p.z) < 0.02) { rolando = null; tiao.virarBola(false); tiao.tarefa = 'orgulho'; tiao.encarar(TRILHO_DO_TIAO.x - 3, 0); }
  };
  const rodopiar = (g: GameAPI, texto: string, icone: string): void => { if (!carrinho || ileso > 0) return; carrinho.pirueta = { dura: 1.05, voltas: VOLTINHAS }; ileso = 2.6; tonto = 1.05; turbo = 0; g.som('derrapagemNaNeve'); g.som('grito'); fila.length = 0; diz(texto, icone, 1.6); };

  // ============================================================ um quadro da corrida
  const euAqui = (g: GameAPI): QuemJoga => { const c = dupla.carrinho.position; contador.passo(c.x, c.z); return { s: contador.s, l: contador.l, x: c.x, z: c.z, giro: g.playerFacing() }; };
  const passo = (g: GameAPI, dt: number): void => {
    relogio += dt; calado -= dt; ileso -= dt; turbo -= dt; tonto -= dt; estourou -= dt; if (calado <= 0 && fila.length) { const [x, i] = fila.shift()!; diz(x, i, Math.max(1.7, x.length * 0.052)); }
    const c = dupla.carrinho.position, eu = euAqui(g), evento = rival.passo(dt, eu); acontece(g, evento);
    chiclete = estourou > 0 ? 0 : Math.min(1, chiclete + dt * 0.24); if (chiclete >= 1) { chiclete = 0; estourou = 0.35; if (Math.hypot(rival.x - c.x, rival.z - c.z) < 7) g.som('estouro'); }
    vestir(dt); rolar(g, dt);

    // ---- o café: pressa por um tempinho
    for (const k of cafes) { k.volta -= dt; const tem = k.volta <= 0; k.g.visible = tem; if (!tem) continue; k.copo.rotation.y += dt * 2.2; k.copo.position.y = 0.42 + Math.sin(relogio * 3 + k.x) * 0.06; if (Math.hypot(k.x - c.x, k.z - c.z) < 0.85 && tonto <= 0) { k.volta = 5; turbo = 1.35; g.som('gluglu'); g.som('assobio'); avisa('CAFEZINHO DA PRESSA!', '☕', 'bom', 1.1); solta(['O meu coração tá em outro fuso!', 'Bebe e segura a tampa!', 'Eu tô ouvindo as cores!'][++pressa % 3], rostinho(dupla.quemSenta())); } else if (Math.hypot(k.x - rival.x, k.z - rival.z) < 0.7) k.volta = 5; }
    // ---- a espuma
    if (ileso <= 0) for (const q of espumas) if (Math.hypot(q.x - c.x, q.z - c.z) < 0.78) { rodopiar(g, ['Quem deu banho em quem AQUI?', 'Tá tudo rodandoooo!', 'De novo! De novo! …Não, chega.'][carinhos++ % 3], rostinho(dupla.quemSenta())); break; }
    // ---- o Pibble na cama dele: dá para desviar; encostou, é carinho (e a barriga limpa empurra)
    if (naCama && !cocado && Math.hypot(CAMA.x - c.x, CAMA.z - c.z) < 1.05 && tonto <= 0) { cocado = true; cocando = 1.15; g.lockPlayer(true); g.som('washMyBelly'); g.soltarCoracoes(3, 'parceiro'); avisa('LAVAGEM EXPRESSA!', '🛁', 'bom', 1.3); }
    coceira += ((cocando > 0.2 ? 1 : 0) - coceira) * (1 - Math.exp(-9 * dt)); if (cocando > 0) { cocando -= dt; chefe.pibble.coceguinha += (1 - chefe.pibble.coceguinha) * Math.min(1, dt * 9); if (cocando <= 0) { g.lockPlayer(false); turbo = 2.6; g.som('assobio'); solta('Barriga limpa. Pibble abençoa.', '🐾'); } } else if (deitou) chefe.pibble.coceguinha += ((rival.parada === 'barriga' ? 1 : 0) - chefe.pibble.coceguinha) * Math.min(1, dt * 4);

    if (carrinho) carrinho.passo = turbo > 0 ? TURBO : PASSO;
    // ---- quem está na frente, a volta, e a hora de cada graça
    const frente = Math.sign(eu.s - rival.s); if (frente && Math.abs(eu.s - rival.s) > 0.7 && frente !== lider) { if (lider) { passada++; if (frente > 0) { solta(['Tchau, planilha!', 'Com licença, bagagem especial!', 'Passando pela esquerda!'][passada % 3], rostinho(dupla.quemSenta())); g.som('acertou'); } else { solta(['Ultrapassagem às dez e catorze. No horário.', 'Dá licencinha. Obrigado.', 'Não é nada pessoal. É a planilha.'][passada % 3], '🐷'); } } lider = frente; }
    const maior = Math.max(1, Math.min(VOLTAS, Math.floor(Math.max(eu.s, rival.s) / T) + 1)); if (maior !== ultima) { ultima = maior; if (maior === 2) narra('Segunda volta! Eles se olham. Ninguém pisca.'); else { avisa('ÚLTIMA VOLTA!', '🏁', 'atencao', 1.8); narra('¡ÚLTIMA VOLTA! E o presidente… DEITOU na pista.'); g.som('apito'); } }
    // (ele sai do tapete antes de a última volta começar: quem chega na cama já o encontra deitado, e o carinho só vale assim)
    if (!deitou && Math.max(eu.s, rival.s) > (VOLTAS - 1) * T - 16) { deitou = true; ligar(corpoDoPibble, true); void chefe.deitar(CAMA.x, CAMA.z, 0.9).then(() => t.esperar(0.4)).then(() => { naCama = deitou; if (correndo && !cocado) g.som('cleanMyBelly'); }); }
    const naVolta = ((eu.s % T) + T) % T; if (travessias === 0 && eu.s > T && naVolta > cruza - 8.6 && naVolta < cruza - 5) { travessias = 1; atravessar(g, false); } else if (travessias === 1 && !rolando && eu.s > 2 * T && naVolta > cruzaVolta - 8.6 && naVolta < cruzaVolta - 5) { travessias = 2; atravessar(g, true); }
    if (globos < maior && naVolta > 0.42 * T && naVolta < 0.6 * T) { globos = maior; narra(['Eles contornam o MUNDO! …O de mentira. Mas com sentimento!', 'O globo gira. O carrinho gira. ¡A VIDA gira!', 'Última curva do mundo. ¡Ay, eu não vou olhar!'][maior - 1]); }

    // ---- parado de verdade: a porta de saída aparece onde quem joga está
    parado = Math.hypot(c.x - antes.x, c.z - antes.z) < 0.5 * dt && cocando <= 0 && tonto <= 0 ? parado + dt : 0; antes.copy(c); const quer = parado > 3; if (quer !== desistir.enabled) { desistir.enabled = quer; const p = g.playerPosition(); desistir.moveTo(p.x, p.z); }
    const aviso = contador.perdido ? { aviso: 'A volta é pelo globo!', icone: '🌎', tom: 'atencao' as const } : relogio < avisoAte ? { aviso: avisoTexto, icone: avisoIcone, tom: avisoTom } : {}; g.painelDaCorrida({ volta: contador.volta, voltas: VOLTAS, naFrente: eu.s >= rival.s, eu: eu.s / F, eles: rival.s / F, ...(relogio < falaAte ? { fala, quemFala } : {}), ...aviso });
    if (eu.s >= F || rival.s >= F) { correndo = false; fimDaCorrida?.(eu.s >= F); }
  };
  let globos = 0; const antes = new THREE.Vector3();
  /** o que os dois aprontaram agora */
  const acontece = (g: GameAPI, q: Parada | 'andou' | null): void => {
    if (!q) return; const perto = Math.hypot(rival.x - dupla.carrinho.position.x, rival.z - dupla.carrinho.position.z) < 9;
    if (q === 'espuma') { if (perto) g.som('derrapagemNaNeve'); narra('Escorregão registrado. Às dez e doze.', '🐷'); narra('¡ESPUMA! O banho do presidente… ESCAPOU!'); }
    else if (q === 'troca') { trocaDeTurno = 1.1; bentoEmpurra = !bentoEmpurra; if (perto) g.som('quicar'); avisa('Troca de turno dos porquinhos!', '🔁', 'bom', 1.6); narra('Troca de turno. Está na planilha.', '🐷'); narra('Eles trocaram de lugar! E… de DESTINO?'); }
    else if (q === 'barriga') { narra('Eu não consigo passar reto. Não consigo!', '🐷'); narra('Pararam pela BARRIGA! Isso é amor ou é regulamento?'); }
    else if (perto) g.som('rodinhas');
  };

  // o Tião sendo levado pela cena, a rodada, e tudo o que se mexe sem corrida
  w.onUpdate((dt) => {
    confete.update(dt); if (correndo) { if (!w.game.emDialogo()) passo(w.game, dt); return; } if (!w.root.userData.corrida) return;
    relogio += dt; if (rival.acabou) rival.passo(dt, euAqui(w.game)); vestir(dt);
  });
  const desistir = w.interact({ id: 'aeroporto:desistir', x: 0, z: 0, radius: 1.2, label: 'Desistir da corrida', icon: '🏳️', onInteract: async (g) => { if (await g.ask('Desistir da corrida?', ['Continuar', 'Desistir']) === 1) { correndo = false; fimDaCorrida?.(null); } else parado = -4; } }); desistir.enabled = false;

  // ============================================================ a largada, a corrida e a chegada
  const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  // (no celular em pé o quadro é estreito: fica com os dois carrinhos, e o juiz tem a tomada dele)
  const emPe = innerWidth / innerHeight < 0.8, tomadas = {
    grid: { de: v(17.85, 1.75, 1.3), para: v(emPe ? 17.2 : 17.6, 0.72, 5.9), fov: 50, fovEmPe: 66 },
    juiz: { de: v(17.95, 0.95, 3.15), para: v(19.45, 0.62, 4.6), fov: 40, fovEmPe: 50 },
    podio: { de: v(emPe ? 17.0 : 15.9, 1.5, 2.1), para: v(emPe ? 17.25 : 17.5, 0.75, 6.0), fov: 48, fovEmPe: 72 },
  };
  const JUIZ = { x: 19.45, z: 4.75, giro: -2.3 } as const;
  /** todo mundo no grid, prontos (por baixo da tela escura ou de um corte) */
  const alinhar = (g: GameAPI): void => {
    fila.length = 0; calado = turbo = ileso = tonto = parado = relogio = lider = pressa = carinhos = cocando = passada = trocaDeTurno = travessias = globos = avisoAte = falaAte = chiclete = estourou = voo = cafune = coceira = 0; voando = false; ultima = 1; rolando = null; deitou = naCama = cocado = bentoEmpurra = false; ligar(corpoDoPibble, false); chefe.preparar(); tiaoNoPosto();
    const n = pista.naPista(GRID, FAIXA.nos); dupla.por(g, n.x, n.z, n.giro); contador = new Contador(pista, GRID); antes.set(n.x, 0, n.z); for (const k of cafes) k.volta = 0;
    rival = new Rival(pista, GRID, FAIXA.eles, Math.max(0.84, 1 - perdidas * 0.04), { espuma: espumas[1].s - 0.4, troca: 0.5 * T, barriga: cama.s - 0.35, aoLado: cama.l + 0.86 }); vestir(0); for (const c of corposDeles) ligar(c, true);
    bandeira.rotation.set(0, JUIZ.giro + Math.PI / 2, 0); bandeira.position.set(JUIZ.x - 0.3, 0.42, JUIZ.z - 0.12); coala.cena = { bracos: [{ x: -1.0, z: -0.1 }, { x: -1.0, z: 0.1 }], cabeca: { x: 0, z: 0 } };
  };
  const postoDoTiao = tiao.group.position.clone(), giroDoTiao = tiao.group.rotation.y, postoDoCoala = coala.group.position.clone(), giroDoCoala = coala.group.rotation.y;
  const tiaoNoPosto = (): void => { tiao.virarBola(false); tiao.tarefa = 'esperar'; tiao.group.position.copy(postoDoTiao); tiao.group.rotation.y = giroDoTiao; tiao.encarar(postoDoTiao.x + Math.sin(giroDoTiao) * 5, postoDoTiao.z + Math.cos(giroDoTiao) * 5); };

  /** a contagem do coala: "três… dois…" e ele dorme; a cabeça cai, derruba a bandeira, e é isso que vale */
  const largar = async (g: GameAPI, estreia: boolean): Promise<void> => {
    if (estreia) {
      await conversa(g, [[BENTO, 'Cinto de segurança?'], [dupla.quemSenta(), 'É um carrinho de MALA, Bento.'], [BETO, 'Ele amarrou uma boia na frente do nosso. Diz que é airbag.'], [BENTO, 'É airbag.']]);
      await cam.ir(tomadas.juiz, 0.8); await conversa(g, [[BETO, 'E o juiz é ele. Era o único acordado.'], [COALA, '…hã? Ah. Oi. Três…']]);
    } else { cam.cortar(tomadas.juiz); await conversa(g, [[COALA, '…hã? De novo? Tá. Três…']]); }
    g.som('teclaDoOrelhao'); await t.esperar(0.35); await conversa(g, [[COALA, 'Dois…']]); await t.durante(1.1, (k) => { coala.cena = { bracos: coala.cena!.bracos, cabeca: { x: 0.16 * k, z: 0.14 * k } }; }); await conversa(g, [[COALA, 'Zzz…']]);
    await cam.ir(tomadas.grid, 0.7); if (estreia) await conversa(g, [[dupla.quemEmpurra(), 'Ele dormiu.'], [BENTO, 'No dois. Isso não está na planilha.'], [dupla.quemSenta(), 'A gente espera ou…']]); else await t.esperar(0.4);
    cam.cortar(tomadas.juiz); await t.durante(0.42, (k) => { const q = k * k; coala.cena = { bracos: coala.cena!.bracos, cabeca: { x: 0.16 + 0.5 * q, z: 0.14 } }; bandeira.rotation.x = q * 1.75; }); g.som('batidaDoCarrinho');
  };

  /** com a tela escura: o carrinho sai da mão e os corpos saem do caminho */
  const encostar = (g: GameAPI): void => { g.empurrarCarrinho(null); carrinho = null; rival.acabou = false; for (const c of corposDeles) ligar(c, false); ligar(corpoDoPibble, false); };

  const correr = async (g: GameAPI): Promise<void> => {
    if (!g.flag(CONVIDARAM)) { await conversa(g, [[BETO, 'Bora apostar corrida de carrinho?'], [BENTO, 'Três voltas no globo. Largada e chegada na fila. Já medi.'], [R, 'Você mediu o AEROPORTO?'], [BENTO, 'Com régua.'], [A, 'E o que ganha quem ganhar?'], [BETO, 'A gente não pensou nisso.'], [BENTO, 'Eu pensei. Página quatro: glória.']]); g.setFlag(CONVIDARAM); }
    const quem = await g.ask('Quem vai sentado?', ['O Ari', 'O Renan', 'Melhor não']); if (quem === 2) return;
    g.lockPlayer(true); await g.escurecerTela(true); w.root.userData.corrida = true; gemeos.sair(); aparecer(true);
    for (const b of [bento, beto]) { delesGrupo.add(b.group); b.group.position.set(0, 0, 0); b.group.rotation.set(0, 0, 0, 'YXZ'); } // (o tombo é sempre para a frente dele, seja qual for o giro)
    coala.pararDeEncarar(); coala.group.position.set(JUIZ.x, 0, JUIZ.z); coala.group.rotation.y = JUIZ.giro; ligar(corpoDoJuiz, true);
    dupla.subirEm(g, quem === 0, 16.7, 6.05, Math.PI); pista.medir(w.colliders, w.bounds); let estreia = !g.flag(GANHARAM) && perdidas === 0, outra = true;
    try {
      while (outra) {
        alinhar(g); cam.cortar(tomadas.grid); await g.escurecerTela(false); g.trocarMusica('corrida-de-carrinho'); g.som('avisoDoAeroporto'); g.toast('Senhores passageiros: ¡o GRANDE PRÊMIO do Saguão!', '📢'); await t.esperar(0.5); await largar(g, estreia);
        // ---- valendo
        g.som('apito'); g.enquadrar(9.5, 15); void cam.voltar(0.7); avisa('VALENDO!', '🏁', 'bom', 1.2); carrinho = { ...dupla.corpo, passo: PASSO, valem: [desistir.id], aoAndar: (v, dt) => dupla.andar(carrinho?.pirueta ? 4.6 : v, dt, coceira), /* no rodopio os braços sobem */ aoBater: () => { g.som('batidaDoCarrinho'); const nele = Math.hypot(rival.x - dupla.carrinho.position.x, rival.z - dupla.carrinho.position.z) < 1.9; solta(nele ? 'Distância de segurança! Página dois!' : 'Ai! Isso era uma parede!', nele ? '🐷' : rostinho(dupla.quemSenta())); } };
        g.empurrarCarrinho(carrinho); g.lavarNaCena('jogador', 'empurrar'); g.lockPlayer(false); correndo = true;
        const ganhou = await new Promise<boolean | null>((r) => { fimDaCorrida = r; }); fimDaCorrida = null; correndo = false; desistir.enabled = false;
        // passada a linha, ninguém para de estalo: os dois carrinhos soltam e vão morrendo, até a tela escurecer
        g.lockPlayer(true); rival.acabou = true; g.painelDaCorrida(null); fila.length = 0;
        if (ganhou === null) { g.trocarMusica(null); await g.escurecerTela(true); encostar(g); break; }
        outra = await chegar(g, ganhou); estreia = false;
      }
    } finally {
      g.empurrarCarrinho(null); cam.cortar(tomadas.grid); await cam.voltar(0.01); g.setZoom(13); g.trocarMusica(null); dupla.guardar(g); g.lockPlayer(true); for (const c of corposDeles) ligar(c, false); ligar(corpoDoPibble, false); ligar(corpoDoJuiz, false); tiaoNoPosto(); chefe.voltar(); aparecer(false); gemeos.voltar();
      coala.cena = null; coala.group.position.copy(postoDoCoala); coala.group.rotation.y = giroDoCoala; coala.encarar(postoDoCoala.x + Math.sin(giroDoCoala) * 5, postoDoCoala.z + Math.cos(giroDoCoala) * 5); w.root.userData.corrida = false; await g.escurecerTela(false); g.lockPlayer(false);
    }
  };

  /** a bandeirada: a foto da chegada, o pódio na fila e a conversa; devolve se tem revanche */
  const chegar = async (g: GameAPI, ganhou: boolean): Promise<boolean> => {
    const S = dupla.quemSenta(), E = dupla.quemEmpurra(), apertado = Math.abs(contador.s - rival.s) < 2.5; g.som('fotoFlash'); g.toast(ganhou ? '¡Y GANAN… los BEBITOS! Eu estou chorando na cabine.' : 'Ganham os porquinhos! A planilha venceu o amor. Por HOJE.', '📢'); await t.esperar(0.9);
    await g.escurecerTela(true); encostar(g); const n = pista.naPista(GRID, FAIXA.nos); dupla.por(g, n.x, n.z, n.giro); rival.x = pista.naPista(GRID, FAIXA.eles).x; rival.z = pista.naPista(GRID, FAIXA.eles).z; rival.giro = n.giro; rival.v = 0; rival.parada = null; bandeira.rotation.x = 0; cam.cortar(tomadas.podio); if (ganhou) campeao.visible = true; await g.escurecerTela(false);
    if (ganhou) { perdidas = 0; g.som('aplausos'); g.poseNoCarro('parceiro', 'carrinho', 1); chover(n.x, n.z); g.soltarCoracoes(4, 'parceiro'); } else { perdidas++; const a = pista.naPista(GRID, FAIXA.eles); g.som('aplausos'); chover(a.x, a.z); }
    await t.esperar(1.1); if (apertado) await conversa(g, [[BENTO, ganhou ? 'Por um focinho. Eu tenho a foto. Número 216.' : 'Por um focinho. O nosso. Que é maior.']]);
    const primeira = ganhou && !g.flag(GANHARAM);
    if (primeira) { await conversa(g, [[BETO, 'PERDEMOS!'], [BENTO, 'Estava previsto. “Primeiro ou segundo lugar.”'], [S, 'A gente ganhou uma corrida em cima de um carrinho de MALA!'], [E, 'Conta pra todo mundo. Menos pra minha coluna.']]); await cam.ir(tomadas.juiz, 0.7); coala.cena = { bracos: coala.cena!.bracos, cabeca: { x: -0.1, z: 0 } }; await conversa(g, [[COALA, '…hã? UM! Pode ir!'], [S, 'Já acabou, coala.'], [COALA, 'Nossa. Como eu sou rápido.']]); await cam.ir(tomadas.podio, 0.7); await conversa(g, [[BETO, 'O carrinho campeão ganha roseta. E bandeirinha.'], [BENTO, 'Página quatro, item dois: a glória tem alfinete.']]); g.setFlag(GANHARAM); g.unlock({ id: 'viagem-corrida', title: 'Grande Prêmio do Saguão', place: 'Aeroporto', note: 'Três voltas no mundo de carrinho de mala, contra uma planilha e um chiclete. O juiz dormiu.', icon: '🏁' }); }
    else if (ganhou) await conversa(g, vitorias++ % 2 ? [[BENTO, 'Vou recalcular a rota.'], [BETO, 'É um círculo, Bento.'], [BENTO, 'Vou recalcular o círculo.']] : [[BETO, 'De novo! Como vocês fazem isso?'], [S, 'É o meu motor. Ele faz perna todo dia.'], [E, 'Eu não faço, não.']]);
    else await conversa(g, perdidas % 2 ? [[BENTO, '“Vitória por mérito.” Página nove.'], [BETO, 'Foi o chiclete. Dá sustentação.'], [S, 'Revanche. AGORA.'], [E, 'Deixa eu achar as minhas pernas.']] : [[BETO, 'A gente pode ir mais devagarinho.'], [BENTO, 'Está na planilha: “misericórdia”.'], [S, 'Eu não quero misericórdia. Eu quero CAFÉ.']]);
    g.poseNoCarro('parceiro', 'carrinho', 0); const i = await g.ask(ganhou ? 'Mais uma corrida?' : 'Revanche?', [ganhou ? 'Mais uma!' : 'Revanche!', 'Chega por hoje']); g.trocarMusica(null); await g.escurecerTela(true); return i === 0;
  };
  let vitorias = 0;
  const chover = (x: number, z: number): void => { const cores = [P.balaLaranja, P.balaVerde, P.balaAmarela, P.balaRosa, P.aeroMarcaClara, P.balaBranca]; for (let i = 0; i < 220; i++) { const a = i * 2.39996, r = 0.15 + (i % 11) * 0.12; confete.emitir({ x: x + Math.cos(a) * r, y: 2.7 + (i % 7) * 0.22, z: z + Math.sin(a) * r, vx: Math.cos(a) * 0.5, vy: 0.9, vz: Math.sin(a) * 0.5, vida: 4, tamanho: 0.022 + (i % 3) * 0.008, cor: cores[i % 6], gravidade: 1.7, arrasto: 1.4, balanco: 0.8 }); } };

  gemeos.convite = { rotulo: 'Apostar corrida', fazer: correr }; dupla.oferecer({ rotulo: 'Corrida contra o Bento e o Beto', pode: () => gemeos.bento.group.visible, fazer: correr });
  // ---- para o teste: a pista, o estado e um piloto de mentira
  w.root.userData.corridaDeCarrinho = { pista, T, F, espumas, cama: cama.s, get estado() { return { correndo, s: contador.s, l: contador.l, perdido: contador.perdido, rival: { s: rival.s, l: rival.l, x: rival.x, z: rival.z, giro: rival.giro, v: rival.v, parada: rival.parada }, travessias, deitou, naCama, cocado, turbo, pirueta: !!carrinho?.pirueta, bentoEmpurra }; }, corposDeles, adiantar: (s: number) => { contador.s = s; } };
}
