import type { SceneAmbient, SceneDef } from '../core/types';
import type { Obstaculo } from '../core/aguaDoRio';
import { Vento } from '../core/shaders';
import { CameraDePerto, relogio } from '../eventos/aeroporto/ajudantes';
import { taxiNoEstacionamento } from '../eventos/chales/noEstacionamento';
import { DESCIDA, estacionamentoDeTerra, LAMPIOES_DO_LOTE, LOTE, noEstacionamento } from '../world/chales/estacionamentoDeTerra';
import { RECEBIDOS } from '../eventos/chales/acesso';
import { chegadaDosChales } from '../eventos/chales/chegada';
import { castores, type TurmaDosCastores } from '../eventos/chales/castores';
import { colisoresDosChales, pisoDosChales } from '../eventos/chales/colisores';
import { depuracaoDaBoia, descerORio } from '../eventos/chales/descerORio';
import { oQueFazerNosChales, type QueFazer } from '../eventos/chales/oQueFazer';
import { depuracaoDaRoda, rodaDaSorteNosChales } from '../eventos/chales/girarARoda';
import { chaleVipPorFora } from '../eventos/chales/chaleVip';
import { pisoDoSalao } from '../eventos/chales/dentroDoVip';
import { muralDosChaveiros } from '../eventos/chales/mural';
import { osPrimeiros } from '../eventos/chales/osPrimeiros';
import { GRAVETOS, obraDosCastores } from '../eventos/chales/obraDosCastores';
import { depuracaoDaPescaria, pescariaSemAnzol } from '../eventos/chales/pescaria';
import { NuvensAoLonge } from '../world/aeroporto/nuvensAoLonge';
import { Barragem, OBSTACULOS_DA_BARRAGEM, pilhaDeGravetos } from '../world/chales/barragem';
import { Cachoeira } from '../world/chales/cachoeira';
import { oCapyDeMolho } from '../eventos/aeroporto/feriasDoCapy/naViagem';
import { Ofuro, arvoreRoida, lampioesDaTrilha, porticoDeTroncos, rodaDaFogueira } from '../world/chales/cantinhos';
import { CasaGrande } from '../world/chales/casaGrande';
import { Chalezinho, JEITOS } from '../world/chales/chalezinho';
import { ChaleVip } from '../world/chales/chaleVip';
import { ANEL, floresta, livreNaMata } from '../world/chales/floresta';
import { pesqueiro } from '../world/chales/pesqueiro';
import { FonteDaCarpa, Koinobori } from '../world/chales/peixesDoAquino';
import { RECEPCAO, recepcaoDoGravetinho } from '../world/chales/recepcao';
import { RodaDaSorte } from '../world/chales/rodaDaSorte';
import type { MuralDeChaveiros } from '../world/chales/muralDeChaveiros';
import { oUltimoChale } from '../eventos/chales/ultimoChale';
import { CASA, CHALES, LIMITES, LUGARES, PEDRAS_DE_PULAR, S, VIP, doRio, doVip } from '../world/chales/planta';
import { barranco, gramadoDasMargens, rioDosChales } from '../world/chales/terreno';
import { LAMPIOES, pintarAsTrilhas, pintarCom, terraBatida } from '../world/chales/trilhas';
import { PILASTRAS_DA_PONTE, boiaDeDois, caisDaBoia, pedrasDePular, ponteDosChales } from '../world/chales/travessias';
import { fundirComoFundo } from '../world/fundir';
import { animarFogueira, fogueiraDeChao, redeComSuporte } from '../world/moveisDeUsar';
import { NOME_DO_RESORT } from '../world/chales/nome';
import { pedidoNosChales } from '../eventos/chales/pedidoDoDia/noResort';
import { oFinalNaVillaKoi } from '../eventos/avesso/asCarpas/naVillaKoi';
import { osPeixesDoAquino } from '../eventos/chales/osPeixes';
import { DE_VOLTA, noPeDaCachoeira } from '../eventos/chales/cachoeira/noPe';
import { DE_VOLTA_DO_OFURO, naBeiraDoOfuroLotado } from '../eventos/chales/ofuro/naBeira';
import { POCO } from '../world/chales/pocoDaSubidaPlanta';

/**
 * OS CHALÉS DO RIO, o destino da viagem dos bebitos (`docs/CHALES.md`; o nome é provisório): um condomínio de chalés na
 * floresta, com o rio passando no meio, a casa grande por cima dele e a família de castores na barragem. A planta é uma
 * conta só (`world/chales/planta.ts`), as peças moram em `world/chales/` e o que se faz lá em `eventos/chales/`.
 */
const AMBIENTE: SceneAmbient = {
  sky: 0xcdeaf2, fog: 0xd3ecee, fogNear: 95, fogFar: 260, sunColor: 0xfff0d0, sunIntensity: 1.95, ambientColor: 0xdcf0ea, ambientIntensity: 1.1,
};

/** o que o teste lê (`scripts/chales.mjs`): a conta do rio, o piso e a descida de boia */
export const depuracaoDosChales = { doRio, piso: pisoDosChales, pisoDoVip: pisoDoSalao, gravetos: GRAVETOS, boia: depuracaoDaBoia, roda: depuracaoDaRoda, pescaria: depuracaoDaPescaria, mural: null as MuralDeChaveiros | null, cogumelos: null as QueFazer['cogumelos'] | null, turma: null as TurmaDosCastores | null, recebidos: RECEBIDOS };

export const chales: SceneDef = {
  id: 'chales',
  name: NOME_DO_RESORT,
  subtitle: 'chalés do rio · aqui o relógio é a água',
  ambient: AMBIENTE,
  spawn: { x: LUGARES.portico.x + 1.4, z: LUGARES.portico.z, facing: Math.PI / 2 },
  // (quem sai do Chalé VIP pisa no deque, de costas para a porta)
  entries: { 'da-roda': { x: ANEL.x, z: ANEL.z, facing: Math.PI / 4 }, 'da-cachoeira': DE_VOLTA, 'do-ofuro': DE_VOLTA_DO_OFURO, 'do-taxi': { x: DESCIDA.x, z: DESCIDA.z, facing: Math.PI / 2 }, 'casa-grande': { x: (CASA.dentro + CASA.fora) / 2, z: CASA.z + CASA.fundo + 1.5, facing: 0 }, 'nosso-chale': { x: CHALES[0].x + Math.sin(CHALES[0].giro) * 5.3, z: CHALES[0].z + Math.cos(CHALES[0].giro) * 5.3, facing: CHALES[0].giro }, vip: { x: doVip(0, VIP.frente + 1.3)[0], z: doVip(0, VIP.frente + 1.3)[1], facing: VIP.giro } },
  build(w) {
    const g = w.game, vento = new Vento();
    w.setBounds(LOTE.x0, LIMITES.z0, LIMITES.x1, POCO.z1);
    // ---------------------------------------------------------------- o chão e a água
    w.root.add(gramadoDasMargens(), barranco());
    pintarAsTrilhas(w, vento, (x, z) => livreNaMata(x, z, -0.4) && !noEstacionamento(x, z, 0.2)); estacionamentoDeTerra(w, vento, pintarCom, terraBatida());
    const furos: Obstaculo[] = [...PEDRAS_DE_PULAR.map(([s, l, r]) => ({ s, l, r, esteira: 0.42 })), ...PILASTRAS_DA_PONTE.map((l) => ({ s: S.ponte, l, r: 0.62, esteira: 0.7 })), ...OBSTACULOS_DA_BARRAGEM];
    const rio = rioDosChales(furos); w.root.add(rio.malha);
    const queda = new Cachoeira(rio.agua.uniforms.uTempo); w.add(fundirComoFundo(w.place(queda.group, 3.2, 0, -33.2)));
    const dique = new Barragem(rio.agua.uniforms.uTempo); w.add(dique.group);
    // ---------------------------------------------------------------- as casas e as travessias
    const casa = new CasaGrande(vento), roda = new RodaDaSorte(), daVovo = new RodaDaSorte('vovó'); w.add(w.place(casa.group, CASA.x, 0, CASA.z), roda.palco, daVovo.palco);
    const casinhas = CHALES.map((c) => { const k = new Chalezinho(JEITOS[c.nome]); w.add(w.place(k.group, c.x, 0, c.z, c.giro)); return k; });
    const vip = new ChaleVip(vento); w.add(w.place(vip.group, VIP.x, 0, VIP.z, VIP.giro));
    w.add(ponteDosChales()); w.add(pedrasDePular()); w.add(caisDaBoia()); w.add(pesqueiro());
    const boia = boiaDeDois(); w.add(boia);
    // ---------------------------------------------------------------- a mata e os cantinhos
    const mata = floresta(vento), nuvens = new NuvensAoLonge(); w.root.add(mata.grupo, mata.longe, nuvens.group);
    w.add(w.place(porticoDeTroncos(), LUGARES.portico.x, 0, LUGARES.portico.z, LUGARES.portico.giro)); w.add(lampioesDaTrilha([...LAMPIOES, ...LAMPIOES_DO_LOTE]));
    const recepcao = w.add(w.place(recepcaoDoGravetinho(), RECEPCAO.x, 0, RECEPCAO.z, RECEPCAO.giro));
    // os peixes do Seu Aquino: as carpas de pano nadando no vento e a fonte
    const carpas = new Koinobori(), fonte = new FonteDaCarpa(); w.add(w.place(carpas.group, LUGARES.carpas.x, 0, LUGARES.carpas.z, LUGARES.carpas.giro)); w.add(w.place(fonte.group, LUGARES.fonte.x, 0, LUGARES.fonte.z, LUGARES.fonte.giro));
    w.blockCircle(LUGARES.carpas.x, LUGARES.carpas.z, 0.26); w.blockCircle(LUGARES.fonte.x, LUGARES.fonte.z, FonteDaCarpa.RAIO + 0.08);
    const ofuro = new Ofuro(); w.add(w.place(ofuro.group, LUGARES.ofuro.x, 0, LUGARES.ofuro.z, 0.7));
    const fogo = w.add(w.place(fogueiraDeChao(), LUGARES.fogueira.x, 0, LUGARES.fogueira.z, 0.78)); w.add(w.place(rodaDaFogueira(), LUGARES.fogueira.x, 0, LUGARES.fogueira.z));
    const rede = w.add(w.place(redeComSuporte(), LUGARES.rede.x, 0, LUGARES.rede.z, LUGARES.rede.giro));
    const roida = w.add(w.place(arvoreRoida(), LUGARES.roendo.x, 0, LUGARES.roendo.z)); w.add(w.place(pilhaDeGravetos(), LUGARES.roendo.x - 3.1, 0, LUGARES.roendo.z - 1.3, 0.5));
    colisoresDosChales(w, mata.troncos);
    const turma = castores(w, rio.agua); depuracaoDosChales.turma = turma;
    // ---------------------------------------------------------------- o que se faz
    const t0 = relogio(w), cam = new CameraDePerto(g, t0), comuns = { cam, t: t0, turma, agua: rio.agua };
    // o pedido do dia: a caixinha de recados da entrada, e quem pediu
    const pedido = pedidoNosChales(w, { cam, t: t0, turma });
    // o último chalé, afastado dos outros: a luz, a xícara e a porta em que ninguém atende
    const ultimo = oUltimoChale(w, { cam, t: t0 });
    const descida = descerORio(w, { agua: rio.agua, boia, turma }), obra = obraDosCastores(w, { ...comuns, arvore: roida, pedido }), capy = oCapyDeMolho(w, cam, t0), fazer = oQueFazerNosChales(w, { ...comuns, fogo, rede, ofuro: ofuro.group, anelDeCogumelos: mata.anelDeCogumelos, noOfuro: capy.respeitar }), mural = muralDosChaveiros(w, { cam, t: t0 }), pescaria = pescariaSemAnzol(w, { agua: rio.agua, turma }), sorte = rodaDaSorteNosChales(w, { roda, agua: rio.agua, turma, ambiente: AMBIENTE }), sorteDaVovo = rodaDaSorteNosChales(w, { roda: daVovo, agua: rio.agua, turma, ambiente: AMBIENTE }); depuracaoDosChales.mural = mural?.mural ?? null;
    // os 127 no quadro: quem espera os dois na frente dele (`docs/O-AVESSO.md`, guardado até a Villa Koisa existir)
    const primeiros = mural ? osPrimeiros(w, { cam, t: t0, mural: mural.mural }) : null;
    depuracaoDosChales.cogumelos = fazer.cogumelos;
    chaleVipPorFora(w, { cam, t: t0 });
    // a tina do Ofurô Lotado, atrás do ofurô
    const lotado = naBeiraDoOfuroLotado(w, { cam, t: t0 });
    const chegada = chegadaDosChales(w, { ...comuns, boia, balcao: recepcao, lotado: lotado.tina });
    // o táxi espera do lado de fora do pórtico, no estacionamento de terra
    osPeixesDoAquino(w, { cam, t: t0, fonte, carpas, pedido });
    const final = oFinalNaVillaKoi(w, { cam, t: t0, fonte }), taxi = taxiNoEstacionamento(w, { cam, t: t0, final });
    // o pé da Cachoeira Acima, no rio de baixo
    const cachoeira = noPeDaCachoeira(w, { cam, t: t0, vento });
    let primeiro = true, t = 0;
    w.onUpdate((dt) => {
      if (primeiro) { primeiro = false; g.relevo(pisoDosChales); }
      t += dt;
      mata.longe.visible = nuvens.group.visible = g.emCameraDeCena(); if (nuvens.group.visible) nuvens.update(dt, 0, 0);
      rio.agua.tique(dt); vento.tique(dt); queda.update(dt); casa.update(dt); vip.update(dt); for (const c of casinhas) c.update(dt);
      ofuro.update(dt); carpas.update(dt); fonte.update(dt); capy.update(dt); animarFogueira(fogo, t); turma.update(dt);
      descida.update(dt); obra.update(dt); fazer.update(dt); mural?.update(dt); sorte.update(dt); sorteDaVovo.update(dt); pescaria.update(dt); chegada.update(dt); taxi.update(dt); cachoeira.update(dt); lotado.update(dt); pedido.update(dt); ultimo.update(dt); primeiros?.update(dt); final?.update(dt);
    });
  },
};
