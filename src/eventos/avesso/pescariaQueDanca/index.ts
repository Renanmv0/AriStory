import * as THREE from 'three';
import type { AguaDoRio } from '../../../core/aguaDoRio';
import type { GameAPI } from '../../../core/types';
import { DURA_A_TROCA, POCO, POCO_EM_PE, SUBIDA } from '../../../minigames/pescaria';
import { JEITOS_DE_DANCAR, MUSICAS, PREMIO_DA_DANCA, PescariaQueDanca, PilotoDaDanca, missaoDaDanca, type Achado, type Bailarina, type PeixeDeBaile, type Presente } from '../../../minigames/pescariaQueDanca';
import { hoje } from '../../../minigames/rodaDagua';
import { PALETTE as P } from '../../../palette';
import { mostrarKoisinhas } from '../../../ui/cartaoDaSorte';
import { PlacarDaPescaria } from '../../../ui/placarDaPescaria';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { doAvesso } from '../../../world/avesso/cores';
import { CeuDoLago, chaveDoPresente, modeloDoPresente, notinha } from '../../../world/avesso/pescariaQueDanca';
import { Cardume, PULO } from '../../../world/chales/peixes';
import { POCO_DO_PESQUEIRO as Q, doPoco, noPesqueiro } from '../../../world/chales/pesqueiro';
import { NIVEL } from '../../../world/chales/planta';
import { VaraDeCestinha } from '../../../world/chales/varaDeCestinha';
import { repintar } from '../../../world/halloween/repintar';
import { GritoNoAr } from '../../../world/natal/faixaDaTorcida';
import { Particulas } from '../../../world/particulas';
import { retratoDe } from '../../../world/retrato';
import { FICHA_DO_SENHOR_GRAVETO } from '../../../entities/bichos/chales/Castor';
import { A, R, conversa, ritmoDoAeroporto, suave, type CameraDePerto, type Fala, type Relogio } from '../../aeroporto/ajudantes';
import { BALDE, DEITADA, DuplaNaBeira, GIRO, MOSTRA, NO_FUNDO, TOMADAS as T, emPe } from '../../chales/naBeiraDoPesqueiro';
import { diaDoOfuro } from '../../chales/ofuro/guardada';
import type { Moradores } from '../osMoradores';
import { FIM_DA_DANCA, JA_DANCOU, MISSAO_DA_DANCA, NOITES, RECORDE_DA_DANCA, missaoDaDancaFeita } from './guardada';

/**
 * A PESCARIA QUE DANÇA (`docs/O-AVESSO.md`, §11): o pesqueiro da Villa Koisa. O lago é o céu, e os peixes nadam entre as estrelas. De cá a
 * pressa assusta; de lá o peixe se aborrece com calma e quer dançar. Os dois sentados na beira do tablado, um levando a cestinha em roda
 * em volta do peixe, atrás da estrelinha que mostra o passo, e o outro marcando o compasso na palma.
 *
 * As regras são contas puras (`minigames/pescariaQueDanca`); a beira, a vara e os dois sentados são os da Pescaria sem Anzol
 * (`eventos/chales/naBeiraDoPesqueiro.ts`). As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), lerp = THREE.MathUtils.lerp, limita = THREE.MathUtils.clamp;
export const depuracaoDaDanca = { jogo: null as PescariaQueDanca | null, piloto: null as keyof typeof JEITOS_DE_DANCAR | null, acaso: null as (() => number) | null, noites: 0, subida: -1, cardume: null as Cardume | null, ceu: null as CeuDoLago | null, cesta: null as THREE.Vector3 | null, dupla: null as DuplaNaBeira | null, fala: 0, modelo: modeloDoPresente };
const G = FICHA_DO_SENHOR_GRAVETO.nome, NOME: Record<Bailarina, string> = { carpa: 'UMA VALSA!', lambari: 'UM RODOPIO!', listrado: 'O VAI E VOLTA!', bigode: 'UM BOLERO…' }, ACHOU: Record<Achado, string> = { meia: 'A OUTRA MEIA!', 'patinho-mu': 'ELE DISSE MU?', 'colher-torta': 'ELA TÁ CORADA!', sete: 'UM SETE!' };
const ELOGIO = { 1: ['ISSO!', 'ELE GOSTOU!'], 2: ['BONITO!', 'OLHA O PASSO!'], 3: ['QUE LINDO!', 'DANÇA MUITO!', 'UAU!'] } as const, COMPASSO = 104 / 60 / 3;

export function pescariaQueDanca(w: WorldBuilder, o: { agua: AguaDoRio; cam: CameraDePerto; t: Relogio; moradores: Moradores }): { update(dt: number): void } {
  const { agua, cam, t } = o, g0 = w.game, D = depuracaoDaDanca, estreita = emPe(), poco = estreita ? POCO_EM_PE : POCO, alem = estreita ? 0.55 : 0;
  const cardume = new Cardume(agua, { agua: P.dancaCeu, luz: P.avessoRioCrista, sombra: P.avessoSombra, aceso: 0.3, tinge: 0.2, coracao: { cheio: P.dancaCheio, vazio: P.dancaVazio, borda: P.avessoEstrela } }), vara = new VaraDeCestinha(agua, { agua: P.avessoRioFundo, luz: P.avessoRioCrista }), ceu = new CeuDoLago(poco, alem), gotas = new Particulas(70, 0.35, 1, 5), brilhos = new Particulas(120, 0.5, 1, 5); D.cardume = cardume; D.ceu = ceu;
  gotas.malha.userData.semSombra = brilhos.malha.userData.semSombra = true; repintar(vara.group, doAvesso); vara.miolo.visible = false; w.root.add(cardume.group, vara.group, ceu.group, gotas.malha, brilhos.malha); const grito = new GritoNoAr(P.avessoAcesoRosa), doPeixe = new GritoNoAr(P.avessoAcesoAzul); w.root.add(grito.sprite, doPeixe.sprite);
  const dupla = new DuplaNaBeira(w), { bancos, punho } = dupla, mao = v3(0, 0, 0), alvo = v3(0, NO_FUNDO, 0), mira = v3(0, 0, 0), corre = v3(0, 0, 0), a = v3(0, 0, 0), b = v3(0, 0, 0); D.cesta = alvo; D.dupla = dupla;
  let jogo: PescariaQueDanca | null = null, placar: PlacarDaPescaria | null = null, piloto: PilotoDaDanca | null = null, parado = true, sobra = 0, gritou = -9, tempo = 0, rastro = 0, passo = 0, nota = 0, pagas = 0, fezAMissao = false, jaFeita = false, missao = missaoDaDanca(hoje()), noBaile = false, vez = 0;
  const cargas = new Map<number, THREE.Group>(); let subindo: { item: THREE.Group; x: Presente; fez: number; de: THREE.Vector3 } | null = null; const voando: Array<{ item: THREE.Group; de: THREE.Vector3; t: number; x: Presente }> = []; let terminou: (() => void) | null = null, ultima = 0;

  const dizer = (texto: string, s = 1.5, forte = false): void => { if (!forte && tempo - gritou < 1.3) return; gritou = tempo; const p = doPoco(-Q.adiante - 0.2, estreita ? -0.5 : -0.95, 0); grito.sprite.position.copy(p); grito.sprite.userData.altura = estreita ? 1.42 : 1.08; grito.gritar(texto, s); };
  const falaDoPeixe = (p: PeixeDeBaile, texto: string, s = 1.4): void => { doPoco(p.u + alem + 0.25, p.v, NIVEL.alto, doPeixe.sprite.position); doPeixe.sprite.userData.altura = 0.55; doPeixe.gritar(texto, s); };
  const respingar = (p: THREE.Vector3, n: number, forca: number): void => { for (let i = 0; i < n; i++) { const c = Math.random() * 6.283; gotas.emitir({ x: p.x, y: NIVEL.alto + 0.05, z: p.z, vx: Math.cos(c) * forca * 0.6, vy: (0.8 + Math.random()) * forca, vz: Math.sin(c) * forca * 0.6, vida: 0.65, tamanho: 0.017 + Math.random() * 0.016, cor: Math.random() < 0.4 ? P.avessoRioEspuma : P.avessoRioCrista, esticar: 0.05 }); } };
  const brilhar = (p: THREE.Vector3, n: number, cores: readonly number[], f0 = 1): void => { for (let i = 0; i < n; i++) { const c = Math.random() * 6.283, f = (0.5 + Math.random() * 0.7) * f0; brilhos.emitir({ x: p.x, y: p.y, z: p.z, vx: Math.cos(c) * f, vy: (0.5 + Math.random() * 1.1) * f0, vz: Math.sin(c) * f, vida: 0.7 + Math.random() * 0.5, tamanho: 0.014 + Math.random() * 0.014, cor: cores[i % cores.length], gravidade: 2.2, arrasto: 1.4 }); } };
  const FESTA = [P.dancaEstrela, P.avessoAcesoRosa, P.avessoAceso, P.avessoEstrela] as const;

  // ---------------------------------------------------------------- o que já é da dupla (sair no meio não perde nada)
  const pagar = (): void => {
    if (!jogo) return; const j = jogo; if (!jaFeita && !fezAMissao && missao.quanto(j) >= missao.meta) { fezAMissao = true; g0.bump(MISSAO_DA_DANCA, diaDoOfuro() - g0.stat(MISSAO_DA_DANCA)); placar?.aMissao(missao.texto, true); void t.esperar(3).then(() => placar?.aMissao(null)); g0.som('acertou'); }
    const devidas = j.koisinhas + (fezAMissao ? PREMIO_DA_DANCA : 0); if (devidas > pagas) { g0.ganharKoisinhas(devidas - pagas); pagas = devidas; } const antes = g0.stat(RECORDE_DA_DANCA); if (j.dancas > antes) g0.bump(RECORDE_DA_DANCA, j.dancas - antes);
  };
  const naTela = (x: Presente): void => placar?.achouFigura(retratoDe(`danca-${chaveDoPresente(x)}`, () => modeloDoPresente(x), -0.45));
  const limpar = (): void => { for (const c of cargas.values()) w.root.remove(c); cargas.clear(); if (subindo) { w.root.remove(subindo.item); subindo = null; } for (const q of voando.splice(0)) w.root.remove(q.item); };
  /** (a carpa preta do céu passa por cima do lago: de perto, a sombra dela seria um canto escuro cortando as estrelas) */
  const sombraDaCarpa = (v: boolean): void => { const q = w.root.getObjectByName('sombra-da-carpa'); if (q) q.visible = v; };
  const sentar = (g: GameAPI): void => { dupla.sentar(g); sombraDaCarpa(false); vara.group.visible = cardume.group.visible = ceu.group.visible = true; ceu.esquecer(); g.trocarMusica('pescaria-que-danca'); };
  const levantar = (g: GameAPI): void => { dupla.levantar(g); sombraDaCarpa(true); vara.group.visible = cardume.group.visible = ceu.group.visible = false; limpar(); cardume.esquecer(); jogo = D.jogo = null; dupla.embalo = 0; g.trocarMusica(null); };

  // ---------------------------------------------------------------- o manche: para onde a tela aponta, na água
  const manche = (dt: number): [number, number] => {
    if (!jogo) return [0, 0]; if (piloto) return piloto.manche(dt); const m = g0.olharLivre(); if (!m.x && !m.y) return [0, 0];
    const f = a.copy(cam.vista.para).sub(cam.vista.de).setY(0).normalize(), dx = -f.z * m.x + f.x * m.y, dz = f.x * m.x + f.z * m.y; return [dx * Q.nx + dz * Q.nz, dx * Q.tx + dz * Q.tz];
  };

  // ---------------------------------------------------------------- o que acontece na água
  const novaCarga = (p: PeixeDeBaile): THREE.Group => { const c = modeloDoPresente(p.presente); vara.molharTudo(c); w.root.add(c); cargas.set(p.n, c); return c; };
  const avisar = (): void => {
    if (!jogo) return; for (const s of jogo.avisos.splice(0)) {
      if (s.tipo === 'baile') { noBaile = true; g0.som('globoDoBaile'); dizer('BAILE!!!', 2.4, true); dupla.vibra = 1.6; placar?.restam(jogo.musicas); naTela({ tipo: 'koisinha', quantas: 1 }); g0.som('koisinha'); pagar(); continue; } if (s.tipo === 'fimDoBaile') { noBaile = false; continue; }
      if (!('peixe' in s)) continue; const p = s.peixe; doPoco(p.u + alem, p.v, NIVEL.alto, b);
      if (s.tipo === 'comecou') { g0.som('estrelinha', 100); falaDoPeixe(p, NOME[p.especie as Bailarina], 1.5); agua.marola(b.x, b.z, 0.5); passo = nota = 0; }
      else if (s.tipo === 'inverteu') { ceu.virou(); g0.som('estrelinha', 200); falaDoPeixe(p, 'PRA LÁ!', 0.9); brilhar(ceu.onde, 8, [P.dancaEstrela, P.dancaEstrelaClara], 0.7); }
      else if (s.tipo === 'bocejo') { g0.som('peixeBoceja'); falaDoPeixe(p, 'UÁÁÁ…', 1.6); } else if (s.tipo === 'dormiu') { falaDoPeixe(p, 'ZZZ…', 2.2); dizer('ELE DORMIU!'); } else if (s.tipo === 'largou') g0.som('gota');
      else if (s.tipo === 'dancou') { g0.som('peixeTonto'); const e = ELOGIO[s.estrelas]; dizer(e[vez++ % e.length], 1.3, true); brilhar(b.setY(NIVEL.alto + 0.15), 8 + s.estrelas * 9, FESTA, 0.7 + s.estrelas * 0.22); agua.marola(b.x, b.z, 0.7); if (s.estrelas === 3) { g0.som('acertou'); dupla.vibra = 0.8; } placar?.calarADica(); pagar(); }
      else if (s.tipo === 'encostou') g0.som('peixinhoTroca');
      else if (s.tipo === 'deu') { const item = cargas.get(p.n) ?? novaCarga(p); cargas.delete(p.n); subindo = { item, x: p.presente, fez: 0, de: alvo.clone() }; g0.som('cestinhaSobe'); pagar(); }
      else if (s.tipo === 'vagao') { g0.som('trenzinho', jogo.trem.length); agua.marola(b.x, b.z, 0.3); } else if (s.tipo === 'trem') { const item = cargas.get(p.n) ?? novaCarga(p); cargas.delete(p.n); voando.push({ item, de: item.position.clone(), t: 0, x: p.presente }); g0.som('trenzinho', 2); dizer('PIUÍ!', 1.4); respingar(b, 12, 1); pagar(); }
    }
  };
  const apareceu = (x: Presente): void => { naTela(x); brilhar(b.copy(MOSTRA).setY(0.72), x.tipo === 'koisinha' ? 16 : 9, FESTA); if (x.tipo === 'koisinha') { g0.som('koisinha'); if (x.quantas > 1) g0.som('sorteRara'); dupla.vibra = 0.9; dizer(x.quantas > 1 ? 'TRÊS DE UMA VEZ!' : 'KOISINHA!', 1.4, true); } else { g0.som(x.qual === 'patinho-mu' ? 'mu' : 'pegar'); dizer(ACHOU[x.qual], 1.7, true); } };
  const subir = (): void => {
    if (!jogo || !subindo) return; const k = 1 - Math.max(0, jogo.vazia) / SUBIDA, s = subindo, volta = doPoco(jogo.cesta.u + alem, jogo.cesta.v, NO_FUNDO, b); D.subida = k;
    if (k < 0.3) { const q = suave(k / 0.3); alvo.lerpVectors(s.de, MOSTRA, q); alvo.y += Math.sin(q * Math.PI) * 0.12; } else if (k < 0.66) alvo.copy(MOSTRA).y += Math.sin(tempo * 3) * 0.012; else { const q = suave((k - 0.66) / 0.34); alvo.lerpVectors(MOSTRA, volta, q); alvo.y += Math.sin(q * Math.PI) * 0.1; }
    if (s.fez < 1 && alvo.y + 0.12 > NIVEL.alto) { s.fez = 1; agua.marola(alvo.x, alvo.z, 0.55); respingar(alvo, 14, 1.0); } if (s.fez === 1 && k > 0.29) { s.fez = 2; apareceu(s.x); } if (s.fez === 2 && k > 0.6) { s.fez = 3; g0.som(s.x.tipo === 'achado' ? 'tralhaNoBalde' : 'fichaNoBalde'); } if (s.fez === 3 && k > 0.9) { s.fez = 4; g0.som('cestinhaDesce'); agua.marola(alvo.x, alvo.z, 0.45); respingar(alvo, 8, 0.7); }
    const c = s.item; if (k < 0.3) { c.position.copy(alvo).y += 0.05; c.scale.setScalar(1); } else if (k < 0.48) { const q = suave(Math.min(1, (k - 0.3) / 0.12)); c.position.copy(MOSTRA).y += 0.05 + q * 0.42; c.scale.setScalar(1 + q * 0.55); c.rotation.set(0, GIRO + (1 - q) * 5, 0); } else { const q = limita((k - 0.48) / 0.12, 0, 1); a.copy(MOSTRA).y += 0.47; c.position.lerpVectors(a, BALDE, q); c.position.y += Math.sin(q * Math.PI) * 0.34; c.scale.setScalar(lerp(1.55, 0.7, q)); c.rotation.x = q * 5; c.visible = q < 1; }
    if (jogo.vazia <= 0) { w.root.remove(c); subindo = null; D.subida = -1; }
  };
  /** a troca: ele ainda tonto, encosta e deixa o achado na cestinha; e manda um beijinho */
  const trocar = (p: PeixeDeBaile): void => {
    const N = cardume.nariz.get(p.n), item = cargas.get(p.n); if (!N || !item) return; const s = p.t, antes = ultima; ultima = s; const em = (x: number): boolean => antes < x && s >= x, q = suave(limita((s - 0.12) / 0.4, 0, 1));
    item.position.lerpVectors(N.p, a.copy(alvo).setY(alvo.y + 0.05), q); item.position.y += Math.sin(q * Math.PI) * 0.1; item.rotation.set(item.userData.deitada ? DEITADA * (1 - q * 0.35) : 0, N.giro + q * 0.6, 0, 'YXZ'); if (em(0.5)) agua.marola(alvo.x, alvo.z, 0.3);
    if (em(1.0)) { g0.som('peixinhoBeijo'); brilhar(a.copy(N.p).setY(NIVEL.alto + 0.08), 8, [P.dancaCheio, P.dancaEstrela, P.avessoEstrela]); agua.marola(N.p.x, N.p.z, 0.35); } if (s >= DURA_A_TROCA - 0.001) ultima = 0;
  };
  const pulou = new Map<number, number>();

  // ================================================================== A NOITE (uma partida)
  const DICA = (primeira: boolean): string | null => (primeira || g0.stat(NOITES) < 3 ? (matchMedia('(pointer: coarse)').matches ? 'Arraste o dedo em roda e siga a estrelinha em volta do peixe. O ✨ guarda a vara' : 'Com as setas, siga a estrelinha em volta do peixe. A tecla E guarda a vara') : null);
  const noite = async (g: GameAPI, primeira: boolean): Promise<PescariaQueDanca> => {
    const j = jogo = D.jogo = new PescariaQueDanca(D.acaso ?? Math.random, poco, g.stat(RECORDE_DA_DANCA)); piloto = D.piloto ? new PilotoDaDanca(j, JEITOS_DE_DANCAR[D.piloto], D.acaso ?? Math.random) : null; cardume.esquecer(); limpar(); pulou.clear(); ultima = pagas = 0; fezAMissao = noBaile = false; jaFeita = missaoDaDancaFeita(g); missao = missaoDaDanca(hoje()); parado = true;
    placar = new PlacarDaPescaria(MUSICAS, DICA(primeira), { classe: 'que-danca', nome: 'músicas', figura: () => retratoDe('notinha-da-danca', notinha, 0) }); mostrarKoisinhas(null); const esta = placar; if (!jaFeita) { placar.aMissao(missao.texto); void t.esperar(7).then(() => { if (placar === esta && !fezAMissao) esta.aMissao(null); }); }
    const de = MOSTRA.clone(), ate = doPoco(j.cesta.u + alem, j.cesta.v, NO_FUNDO); alvo.copy(de); void cam.ir(estreita ? T.pocoEmPe : T.poco, 1.7); await t.esperar(0.5); let entrou = false;
    await t.durante(1.1, (k) => { alvo.lerpVectors(de, ate, suave(k)); alvo.y += Math.sin(k * Math.PI) * 0.1; if (!entrou && alvo.y < NIVEL.alto) { entrou = true; g.som('cestinhaDesce'); agua.marola(alvo.x, alvo.z, 0.8); respingar(alvo, 10, 0.8); } });
    parado = false; desde = tempo; g.bump(NOITES); await new Promise<void>((pronto) => { terminou = pronto; }); terminou = null; D.noites++;
    // (o que o Senhor Graveto paga já fica guardado antes de ele falar)
    pagar(); if (j.acabou) g.setFlag(FIM_DA_DANCA); if (j.dosAchados) g.ganharKoisinhas(j.dosAchados); placar.fechar(); placar = null; parado = true; noBaile = false; cardume.recolher = true; return j;
  };
  let desde = 0, perguntando = false; const olharOE = (): void => {
    if (perguntando || tempo - desde < 0.6 || !g0.acaoCrua()) return; perguntando = true; void g0.ask('Guardar a vara?', ['Continuar dançando', 'Guardar']).then((q) => { perguntando = false; desde = tempo; if (q === 1) terminou?.(); });
  };

  // ================================================================== O SENHOR GRAVETO, com água pela cintura e sem se abalar
  const FUNDA = -0.13, c = o.moradores.graveto.castor; let molhado = false;
  const chegar = async (g: GameAPI): Promise<void> => {
    molhado = true; const q = doPoco(-1.25, -0.35, NIVEL.alto + FUNDA), K = c.group; c.tarefa = 'lista'; K.position.copy(q); a.copy(T.prosa.de); K.rotation.y = Math.atan2(lerp(bancos[0].position.x, a.x, 0.42) - q.x, lerp(bancos[0].position.z, a.z, 0.42) - q.z); K.position.y = NIVEL.alto - 0.95;
    agua.marola(q.x, q.z, 1.0); respingar(q, 12, 0.8); g.som('ploft'); await t.durante(1.1, (k) => { K.position.y = NIVEL.alto - 0.95 + (0.95 + FUNDA) * suave(k); });
  };
  const ir = async (g: GameAPI): Promise<void> => { const K = c.group, y = K.position.y; c.falando = false; agua.marola(K.position.x, K.position.z, 0.8); g.som('ploft'); await t.durante(0.9, (k) => { K.position.y = y - 0.9 * suave(k); }); o.moradores.graveto.posto(); molhado = false; };
  const diz = async (g: GameAPI, falas: readonly Fala[]): Promise<void> => { for (const [q, x] of falas) { c.falando = q === G; await g.say([x], q); } c.falando = false; };
  const primeiraVez = async (g: GameAPI): Promise<void> => {
    await diz(g, [[A, 'O lago tá cheio de estrela.'], [R, 'E os peixes nadando no meio.']]); await chegar(g);
    await diz(g, [[G, 'Boa noite. É proibido pescar com calma.'], [R, 'Com… calma?'], [G, 'Eles se aborrecem. Na última vez dormiram quarenta e dois. Tenho a lista.'], [A, 'E o que a gente faz, então?'], [G, 'Dançam. A estrelinha mostra o passo. Cada um tem o seu.'], [R, 'Dançar com a cestinha?'], [G, 'O senhor pretendia dançar com o quê?'], [A, 'O senhor tá todo molhado.'], [G, 'Não estou.'], [G, 'O que eles acharem no fundo vem para registro. Pago em koisinha.']]); await ir(g); g.setFlag(JA_DANCOU);
  };
  const SOBRE: Record<Achado, ReadonlyArray<readonly Fala[]>> = {
    meia: [[[G, 'Uma meia. A outra.'], [A, 'A outra de qual?'], [G, 'Da que os senhores perderam.']], [[G, 'Meia. Pé esquerdo.'], [R, 'Como o senhor sabe?'], [G, 'Ela me disse.']]],
    'patinho-mu': [[[G, 'Um patinho.'], [R, 'Ele disse mu.'], [G, 'Consta. "Diz mu."'], [A, 'E a vaca?'], [G, 'Está sendo averiguada.']], [[G, 'Outro que diz mu.'], [A, 'Será que eles conversam?'], [G, 'Reclamam.']]],
    'colher-torta': [[[G, 'Uma colher torta.'], [A, 'Entortou por quê?'], [G, 'De vergonha. Não perguntem na frente dela.']], [[G, 'A colher. De novo.'], [R, 'Ela tá mais torta.'], [G, 'Ela ouviu.']]],
    sete: [[[G, 'Um sete.'], [R, 'Sete o quê?'], [G, 'Só o sete. Estava fazendo falta.']], [[G, 'Outro sete.'], [A, 'Agora são catorze?'], [G, 'São dois setes. Não complique.']]],
  };
  const registrar = async (g: GameAPI, j: PescariaQueDanca): Promise<void> => {
    await chegar(g); const qual = j.achados[j.achados.length - 1], lista = SOBRE[qual], m = modeloDoPresente({ tipo: 'achado', qual }); w.root.add(m); m.scale.setScalar(1.15); g.som('pegar'); const K = c.group.position;
    await t.durante(0.7, (k) => { m.position.lerpVectors(BALDE, b.set(K.x, 0.5, K.z).addScaledVector(a.set(Math.sin(c.group.rotation.y), 0, Math.cos(c.group.rotation.y)), 0.42), suave(k)); m.position.y += Math.sin(k * Math.PI) * 0.35; m.rotation.set(0, c.group.rotation.y + (1 - k) * 6, 0); });
    if (qual === 'patinho-mu') g.som('mu'); const n = j.dosAchados, mais = j.achados.length - 1; await diz(g, [...lista[D.fala++ % lista.length], [G, `${mais ? `Com ${mais === 1 ? 'o outro' : `os outros ${mais}`}, ` : ''}${mais ? 'dá' : 'Dá'} ${n === 1 ? 'uma koisinha' : n === 2 ? 'duas koisinhas' : `${n} koisinhas`}. Assinem.`]]);
    mostrarKoisinhas(g.avesso().koisinhas); g.som('koisinha'); w.root.remove(m); await ir(g);
  };
  const outras: ReadonlyArray<readonly Fala[]> = [[[A, 'O lambari me deixou tonto.'], [R, 'Foi ele que ficou tonto.'], [A, 'Então foi nós três.']], [[R, 'Você contava um, dois, três baixinho.'], [A, 'Você ouviu?'], [R, 'Eu tava contando junto.']], [[A, 'Ele fechou o olho no bolero.'], [R, 'Peixe não fecha o olho.'], [A, 'Esse fechou.']], [[R, 'A gente devia dançar mais.'], [A, 'Agora?'], [R, 'Agora eu tô com o pé na água.']]];
  let prosa = 0; const resumo = (j: PescariaQueDanca): string => `${j.temRecorde ? 'Recorde! ' : ''}${j.dancas === 1 ? 'Uma dança' : `${j.dancas} danças`}${j.contas.bailes ? ` e ${j.contas.bailes === 1 ? 'um baile' : `${j.contas.bailes} bailes`}` : ''}. ${pagas + j.dosAchados ? `${pagas + j.dosAchados} ${pagas + j.dosAchados === 1 ? 'koisinha' : 'koisinhas'}.` : 'Nenhuma koisinha.'}`;

  const prompt = w.interact({
    id: 'avesso:pescaria-que-danca', x: noPesqueiro(1.2, 0)[0], z: noPesqueiro(1.2, 0)[1], radius: 1.55, label: 'Tirar um peixe pra dançar', icon: '💃',
    onInteract: async (g) => {
      const primeira = !g.flag(JA_DANCOU); g.lockPlayer(true); prompt.enabled = false; document.body.classList.add('pescando'); alvo.copy(MOSTRA); sentar(g); parado = true; g.som('sentar'); await cam.ir(primeira ? T.prosa : T.chegada, 1.3); if (primeira) await primeiraVez(g);
      for (let n = 0; ; n++) {
        const j = await noite(g, primeira && n === 0); await cam.ir(T.prosa, 1.4); mostrarKoisinhas(g.avesso().koisinhas - j.dosAchados); if (j.achados.length) await registrar(g, j); else mostrarKoisinhas(g.avesso().koisinhas);
        if (n === 0 && !(primeira && j.achados.length)) await conversa(g, outras[prosa++ % outras.length]); const mais = await g.ask(resumo(j), ['Dançar mais um pouco', 'Já deu por hoje']); mostrarKoisinhas(null); if (mais !== 0) break;
      }
      levantar(g); await cam.voltar(1.2); document.body.classList.remove('pescando'); g.freeCompanion(); g.lockPlayer(false); prompt.enabled = true;
      g.unlock({ id: 'avesso-danca', title: 'Tirar um peixe pra dançar', place: '???', note: 'O lago de lá é um pedaço de céu. Os peixes não querem pão, querem par. A gente levou a cestinha em roda até eles ficarem tontos.', icon: '💃' });
    },
  });

  return {
    update(quadro) {
      const dt = quadro * ritmoDoAeroporto.vezes; gotas.update(dt); brilhos.update(dt); grito.update(dt); doPeixe.update(dt); if (!vara.group.visible) return; tempo += dt; if (molhado) c.encarar(c.x + Math.sin(c.group.rotation.y), c.z + Math.cos(c.group.rotation.y));
      const j = jogo; if (j && terminou && !parado) olharOE(); dupla.compasso += dt * COMPASSO; dupla.embalo += ((j && !parado ? (noBaile ? 1.25 : 1) : 0) - dupla.embalo) * (1 - Math.exp(-dt * 2));
      if (j && !parado && !perguntando && !g0.emDialogo()) {
        sobra = Math.min(sobra + dt, 0.5); while (sobra >= 1 / 60) { sobra -= 1 / 60; const [mu, mv] = manche(1 / 60); j.passo(1 / 60, mu, mv); } avisar(); if (!subindo) doPoco(j.cesta.u + alem, j.cesta.v, NO_FUNDO + 0.06 + Math.sin(tempo * 1.8) * 0.012, alvo); placar?.restam(j.musicas);
        // a melodia da estrelinha: uma nota a cada oitavo de roda, e o rastro dela
        const p = j.par; if (p && p.tonto <= 0) { const n = Math.floor(p.feito / (Math.PI / 4)); if (n !== passo) { passo = n; g0.som('estrelinha', nota++ % 100); if (n % 2 === 0) agua.marola(ceu.onde.x, ceu.onde.z, 0.16); } rastro -= dt; if (rastro <= 0) { rastro = 0.07; brilhos.emitir({ x: ceu.onde.x, y: ceu.onde.y, z: ceu.onde.z, vx: 0, vy: 0.12, vz: 0, vida: 0.6, tamanho: 0.016, cor: P.dancaEstrela, gravidade: 0.3, arrasto: 1 }); } }
        if (noBaile) { rastro -= dt; if (rastro <= 0) { rastro = 0.05; doPoco(alem + (Math.random() - 0.5) * 3.4, (Math.random() - 0.5) * 3.4, NIVEL.alto + 1.5 + Math.random() * 0.6, a); brilhos.emitir({ x: a.x, y: a.y, z: a.z, vx: 0, vy: -0.2, vz: 0, vida: 1.1, tamanho: 0.014 + Math.random() * 0.012, cor: FESTA[Math.floor(Math.random() * 4)], gravidade: 0.7, arrasto: 1.2 }); } }
      }
      for (let i = voando.length - 1; i >= 0; i--) { const q = voando[i], k = Math.min(1, (q.t += dt) / 0.9), e = suave(k); q.item.position.lerpVectors(q.de, BALDE, e); q.item.position.y += Math.sin(e * Math.PI) * 1.0; q.item.rotation.y += dt * 7; q.item.scale.setScalar(lerp(1, 0.7, e) + Math.sin(e * Math.PI) * 0.6); if (k >= 1) { w.root.remove(q.item); voando.splice(i, 1); naTela(q.x); g0.som('tralhaNoBalde'); if (q.x.tipo === 'achado') { if (q.x.qual === 'patinho-mu') g0.som('mu'); dizer(ACHOU[q.x.qual], 1.6); } } }
      if (j) {
        cardume.update(j.peixes, dt, j.poco, alem); if (subindo) subir();
        for (const p of j.peixes) {
          if (p.estado === 'feliz') { const N = cardume.nariz.get(p.n), fez = pulou.get(p.n) ?? 0; if (N && fez === 0 && p.t > PULO.sai) { pulou.set(p.n, 1); g0.som('peixePula', 0); agua.marola(N.p.x, N.p.z, 0.4); respingar(N.p, 9, 1.0); brilhar(N.p, 6, FESTA, 0.6); } else if (N && fez === 1 && p.t > PULO.entra) { pulou.set(p.n, 2); g0.som('peixePula', 1); agua.marola(N.p.x, N.p.z, 0.6); respingar(N.p, 12, 1.0); } continue; }
          const item = cargas.get(p.n) ?? novaCarga(p), N = cardume.nariz.get(p.n); if (!N) continue; if (p.estado === 'trocando') { trocar(p); continue; } item.position.copy(N.p); item.position.y -= 0.02; item.rotation.set(item.userData.deitada ? DEITADA : 0, N.giro, 0, 'YXZ'); item.scale.setScalar(Math.max(0.001, N.tam));
        }
        if (j.acabou && terminou && !parado && !subindo && !voando.length) terminou();
      }
      const p = j?.par ?? null; ceu.update(dt, { cesta: alvo, roda: j && p ? { u: p.u, v: p.v, estrela: p.estrela, sentido: p.sentido, cesta: Math.atan2(j.cesta.v - p.v, j.cesta.u - p.u), quanto: j.quanto(p), tonto: p.tonto } : null, baile: noBaile, abre: true, compasso: dupla.compasso });
      dupla.quadro(dt, tempo, { lado: j && !parado ? j.cesta.v : 0, vazia: j ? j.vazia : 0, jogando: !!j }); punho.updateWorldMatrix(true, false); punho.getWorldPosition(mao); corre.set(0, 0, 0); if (j && !subindo) corre.set(Q.nx * j.cesta.vu + Q.tx * j.cesta.vv, 0, Q.nz * j.cesta.vu + Q.tz * j.cesta.vv); mira.copy(alvo).lerp(mao, 0.16); mira.y = 1.25 + dupla.ergue * 0.75; vara.update(dt, mao, alvo, mira, corre);
    },
  };
}
/** onde a dupla nasce pelo atalho `&danca` */
export const NO_PESQUEIRO = ((): { x: number; z: number; facing: number } => { const [x, z] = noPesqueiro(1.5, -0.2); return { x, z, facing: GIRO }; })();
