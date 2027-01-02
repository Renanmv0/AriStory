import * as THREE from 'three';
import { Vento } from '../core/shaders';
import type { SceneAmbient, SceneDef } from '../core/types';
import { PALETTE as P } from '../palette';
import { colisoresDosChales, pisoDoAvesso } from '../eventos/chales/colisores';
import { CeuDoAvesso } from '../world/avesso/ceu';
import { comONarizEm } from '../world/avesso/carpaDoCeu';
import { Lurdes } from '../world/avesso/lurdes';
import { doAvesso } from '../world/avesso/cores';
import { MataDoAvesso } from '../world/avesso/mata';
import { Barragem, OBSTACULOS_DA_BARRAGEM } from '../world/chales/barragem';
import { Cachoeira } from '../world/chales/cachoeira';
import { porticoDeTroncos } from '../world/chales/cantinhos';
import { CasaGrande } from '../world/chales/casaGrande';
import { ChaleVip } from '../world/chales/chaleVip';
import { Chalezinho, JEITOS } from '../world/chales/chalezinho';
import { RodaDeCogumelos } from '../world/chales/rodaDeCogumelos';
import { ANEL, floresta, livreNaMata } from '../world/chales/floresta';
import { CASA, CHALES, LIMITES, LUGARES, PEDRAS_DE_PULAR, S, VIP } from '../world/chales/planta';
import { RECEPCAO, recepcaoDoGravetinho } from '../world/chales/recepcao';
import { barranco, gramadoDasMargens, rioDosChales } from '../world/chales/terreno';
import { pesqueiro } from '../world/chales/pesqueiro';
import { POCO } from '../world/chales/pocoDaSubidaPlanta';
import { PILASTRAS_DA_PONTE, caisDaBoia, pedrasDePular, ponteDosChales } from '../world/chales/travessias';
import { lampioesDoAvesso } from '../world/avesso/lampioes';
import { LAMPIOES, pintarAsTrilhas } from '../world/chales/trilhas';
import { fundirComoFundo } from '../world/fundir';
import { repintar } from '../world/halloween/repintar';
import { Aquininho, DoutorNemesio } from '../entities/bichos/avesso/DoutorNemesio';
import { Cogumelinhos } from '../entities/bichos/avesso/Cogumelinhos';
import { CameraDePerto, relogio } from '../eventos/aeroporto/ajudantes';
import { aRodaDoAvesso } from '../eventos/avesso/aTravessia';
import { ORDEM, VAZIO, aPrimeiraVisita } from '../eventos/avesso/aPrimeiraVisita';
import { CENA_DO_ESCRITORIO, RODA_FUGIU } from '../eventos/avesso/fase';
import { naRecepcaoDoAvesso } from '../eventos/avesso/naRecepcao';
import { oCogumelaoNoAvesso } from '../eventos/avesso/oCogumelao';
import { oQuadroDosEsquisitos } from '../eventos/avesso/oQuadro';
import { DE_VOLTA_DO_VAZIO, naBeiraDoVazio } from '../eventos/avesso/ofuroVazio/naBeira';
import { DE_VOLTA_DO_ESCURO, naBeiraDoEscuro } from '../eventos/avesso/noEscuro/naBeira';
import { NO_PESQUEIRO, pescariaQueDanca } from '../eventos/avesso/pescariaQueDanca';
import { quemGuardaOLugar } from '../eventos/avesso/asCarpas/naVillaKoisa';
import { aLuaEncheu } from '../eventos/avesso/asCarpas/passos';
import { osMoradores } from '../eventos/avesso/osMoradores';
import { osCantosDoAvesso, pecasDosCantos } from '../eventos/avesso/osCantos';

/**
 * A VILLA KOISA (`docs/O-AVESSO.md`): o resort do outro lado da roda de cogumelos. A mesma planta e as mesmas peças dos chalés, repintadas
 * (`world/avesso/cores.ts`), de noite, com o rio correndo para trás. O Ari conhece cada canto, e é isso que deixa estranho.
 *
 * Só no link de teste até terminar (`eventos/Avesso.ts`).
 */
const AMBIENTE: SceneAmbient = { sky: P.avessoCeu, fog: P.avessoNevoa, fogNear: 62, fogFar: 165, sunColor: P.avessoSol, sunIntensity: 1.55, ambientColor: P.avessoLuz, ambientIntensity: 1.6, sunDir: [-7, 10, 4] };
/** onde os cogumelinhos dormem plantados */
const CANTEIROS: ReadonlyArray<readonly [number, number]> = [[-18.0, -21.8], [-20.6, -2.0], [-13.8, 4.6], [9.2, 4.2], [16.4, 2.6]];
/** na varanda do último chalé, de costas para a porta */
const U = CHALES[CHALES.length - 1], DO_ULTIMO = { x: U.x + Math.cos(U.giro) * -0.83 + Math.sin(U.giro) * 4.5, z: U.z - Math.sin(U.giro) * -0.83 + Math.cos(U.giro) * 4.5, facing: U.giro };
/** o relógio ao contrário: a peça já rodou muito, e daqui em diante desconta */
function aoContrario<T extends { update(dt: number): void }>(peca: T, muito = 9000): T { peca.update(muito); return peca; }

export const villaDoAvesso: SceneDef = {
  id: 'villa-do-avesso', name: '???', subtitle: '', semCartao: true, ambient: AMBIENTE, musica: (g) => (aLuaEncheu(g) ? 'villa-de-lua-cheia' : undefined),
  spawn: { x: ANEL.x + 0.5, z: ANEL.z + 0.5, facing: Math.PI / 4 },
  entries: { 'do-vazio': DE_VOLTA_DO_VAZIO, 'do-escuro': DE_VOLTA_DO_ESCURO, pesqueiro: NO_PESQUEIRO, 'do-ultimo': DO_ULTIMO, 'do-escritorio': { x: (CASA.dentro + CASA.fora) / 2, z: CASA.z + CASA.fundo + 1.5, facing: 0 } },
  build(w) {
    const g = w.game, vento = new Vento(); w.setBounds(LIMITES.x0, LIMITES.z0, LIMITES.x1, POCO.z1);
    w.root.add(gramadoDasMargens(), barranco()); pintarAsTrilhas(w, vento, (x, z) => livreNaMata(x, z, -0.4));
    const rio = rioDosChales([...PEDRAS_DE_PULAR.map(([s, l, r]) => ({ s, l, r, esteira: 0.42 })), ...PILASTRAS_DA_PONTE.map((l) => ({ s: S.ponte, l, r: 0.62, esteira: 0.7 })), ...OBSTACULOS_DA_BARRAGEM]);
    const queda = new Cachoeira(rio.agua.uniforms.uTempo), dique = new Barragem(rio.agua.uniforms.uTempo), panos = queda.panos; panos.removeFromParent(); w.add(fundirComoFundo(w.place(queda.group, 3.2, 0, -33.2))); w.add(w.place(fundirComoFundo(panos), 3.2, 0, -33.2)); w.add(dique.group);
    const casa = new CasaGrande(vento); w.add(w.place(casa.group, CASA.x, 0, CASA.z));
    const casinhas = CHALES.map((c, i) => { const k = new Chalezinho(i === CHALES.length - 1 ? { ...JEITOS[c.nome], semPorta: true } : JEITOS[c.nome]); w.add(w.place(k.group, c.x, 0, c.z, c.giro)); return k; }), vip = new ChaleVip(vento); w.add(w.place(vip.group, VIP.x, 0, VIP.z, VIP.giro));
    w.add(ponteDosChales()); w.add(pedrasDePular()); w.add(caisDaBoia()); w.add(pesqueiro());
    const mata = floresta(vento); w.root.add(mata.grupo, mata.longe);
    // a prancha do pórtico nasce espelhada: a placa é lida do outro lado
    const portico = porticoDeTroncos(); portico.traverse((o) => { const geo = (o as THREE.Mesh).geometry as THREE.PlaneGeometry | undefined; if (geo?.type === 'PlaneGeometry' && geo.parameters.width > 2) { const q = (o as THREE.Mesh).geometry = geo.clone(), uv = q.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); } });
    w.add(w.place(portico, LUGARES.portico.x, 0, LUGARES.portico.z, LUGARES.portico.giro)); w.add(w.place(recepcaoDoGravetinho(true), RECEPCAO.x, 0, RECEPCAO.z, RECEPCAO.giro));
    const pecas = pecasDosCantos(w);
    colisoresDosChales(w, mata.troncos, true);
    // ---------------------------------------------------------------- tudo o que veio de cá muda de cor
    const t0 = performance.now(); repintar(w.root, doAvesso); depuracaoDoAvesso.repintura = performance.now() - t0;
    const u = rio.agua.uniforms; for (const [k, c] of [['uRaso', P.avessoRioRaso], ['uMeio', P.avessoRioMeio], ['uFundo', P.avessoRioFundo], ['uMaisFundo', P.avessoRioMaisFundo], ['uCrista', P.avessoRioCrista], ['uEspuma', P.avessoRioEspuma], ['uCeu', P.avessoHorizonte], ['uMata', P.avessoCeu]] as const) (u[k].value as THREE.Color).setHex(c);
    w.root.add(rio.malha); u.uTempo.value = 900; depuracaoDoAvesso.tempoDoRio = () => u.uTempo.value;
    // ---------------------------------------------------------------- o que só existe do lado de lá
    const nova = new MataDoAvesso(), ceu = new CeuDoAvesso(); depuracaoDoAvesso.ceu = ceu; w.root.add(nova.group, ceu.group, ceu.carpa.sombra); for (const [x, z, r] of nova.troncos) w.blockCircle(x, z, r);
    const lampioes = lampioesDoAvesso(LAMPIOES); w.add(lampioes);
    aoContrario(queda); aoContrario(casa); aoContrario(vip); casinhas.forEach((c) => aoContrario(c));
    // a luz morna que anda com os dois: o rosto continua da cor certa
    const luz = new THREE.PointLight(P.avessoLanterna, 16, 7.5, 1.6); luz.castShadow = false; w.root.add(luz);
    const t = relogio(w), cam = new CameraDePerto(g, t), cantos = osCantosDoAvesso(w, { ...pecas, cam, t });
    // ---------------------------------------------------------------- os cogumelinhos
    const turma = new Cogumelinhos(CANTEIROS, pisoDoAvesso, [...ORDEM, VAZIO].map((i) => mata.anelDeCogumelos[i])); w.root.add(turma.group); depuracaoDoAvesso.turma = turma;
    const SONS = { passinho: 'passinhoDeCogumelo', plantou: 'cogumeloPlantou', espirro: 'espirrinho', cochicho: 'cochicho', tropeco: 'tropecinho' } as const; turma.aoSoar = (q, longe) => { if (longe < 8) g.som(SONS[q]); };
    const moradores = osMoradores(w, { cam, t });
    const acesos = new RodaDeCogumelos(mata.anelDeCogumelos); w.root.add(acesos.group); const visita = aPrimeiraVisita(w, { turma, mata, acesos, lampioes, moradores, panos }), recepcao = naRecepcaoDoAvesso(w, { cam, t, moradores }), cogumelao = oCogumelaoNoAvesso(w, { turma, piso: pisoDoAvesso }), vazio = naBeiraDoVazio(w, { cam, t }), quadro = oQuadroDosEsquisitos(w, { cam, t }), danca = pescariaQueDanca(w, { agua: rio.agua, cam, t, moradores }), escuro = naBeiraDoEscuro(w, { cam, t, vento }), final = quemGuardaOLugar(w, { cam, t, ceu, turma, pe: cantos.pe, moradores, lampioes, breu: cantos.breuDoUltimo, ambiente: AMBIENTE });
    // (quem chega pela primeira vez vê a roda sair andando assim que desce do cogumelão; quem nasce aqui, no primeiro quadro)
    const roda = aRodaDoAvesso(w, (q) => visita.fugir(q)); let fugiu = roda.chegando || g.flag(RODA_FUGIU);
    w.door({ x: (CASA.dentro + CASA.fora) / 2, z: CASA.z + CASA.fundo + 0.9, radius: 1.3, to: CENA_DO_ESCRITORIO, entry: 'porta', label: 'Entrar', icon: '🚪' });
    let primeiro = true;
    w.onUpdate((dt) => {
      if (primeiro) { primeiro = false; g.relevo(pisoDoAvesso); } else if (!fugiu) { fugiu = true; void visita.fugir(g).then((foi) => { if (foi) { g.setCameraOmbro(null); g.freeCompanion(); g.lockPlayer(false); } }); }
      const p = g.playerPosition(), q = g.companionPosition(); luz.intensity = aLuaEncheu(g) ? 9 : 16; luz.position.set((p.x + q.x) / 2 + 0.9, p.y + 2.5, (p.z + q.z) / 2 + 1.1);
      mata.longe.visible = g.emCameraDeCena(); ceu.update(dt, g.emCameraDeCena()); nova.update(dt);
      rio.agua.tique(-dt); vento.tique(dt); queda.update(-dt); casa.update(-dt); vip.update(-dt); for (const c of casinhas) c.update(-dt); cantos.update(dt); moradores.update(dt); cogumelao.update(dt); vazio.update(dt); escuro.update(dt); danca.update(dt); quadro.update(dt); roda.update(dt); visita.update(dt); recepcao.update(); final.update(dt); acesos.update(dt); turma.quietos = g.emCameraDeCena() && !depuracaoDoAvesso.filmar; turma.update(dt, { x: p.x, z: p.z, giro: g.playerFacing() });
    });
  },
};
/** o que o teste lê */
export const depuracaoDoAvesso = { repintura: 0, turma: null as Cogumelinhos | null, ceu: null as CeuDoAvesso | null, comONarizEm, /** (para filmar) eles vivem mesmo com a câmera de cena */ filmar: false, tempoDoRio: (): number => 0, /** (para olhar de perto) um morador solto */ modelo: (q: 'doutor' | 'aquininho' | 'lurdes') => (q === 'lurdes' ? new Lurdes() : q === 'doutor' ? new DoutorNemesio({ minX: 0, maxX: 0.1, minZ: 0, maxZ: 0.1 }) : new Aquininho({ minX: 0, maxX: 0.1, minZ: 0, maxZ: 0.1 })) };
