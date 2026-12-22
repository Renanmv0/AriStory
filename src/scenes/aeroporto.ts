import * as THREE from 'three';
import { ARI, RENAN } from '../characters/cast';
import { toon } from '../core/materials';
import type { GameAPI, SceneDef } from '../core/types';
import { A, CameraDePerto, conversa, R, relogio, ritmoDoAeroporto, sentarAqui, suave, type Fala } from '../eventos/aeroporto/ajudantes';
import { cartaoDeEmbarque } from '../eventos/aeroporto/cartaoDeEmbarque';
import { MalasNaMao } from '../eventos/aeroporto/malasNaMao';
import { FILO, TIAO } from '../eventos/aeroporto/prosa';
import { radioDoAeroporto } from '../eventos/aeroporto/radioDoRamon';
import { montarOCeo } from '../eventos/aeroporto/ceo';
import { montarTurmaDoSaguao, type TurmaDoSaguao } from '../eventos/aeroporto/turmaDoSaguao';
import { CHECKIN_FEITO, EMBARCADOS, MALAS_DESPACHADAS, NA_PORTA_DO_AVIAO, PASSOU_NA_SEGURANCA, VOANDO } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import { BebitoMobile } from '../world/bebitoMobile/BebitoMobile';
import { fundir, fundirComoFundo } from '../world/fundir';
import { OnibusDaCidade } from '../world/onibusDaCidade';
import { lamp, tree } from '../world/props';
import { pocaDeLuz, sombrasDeContato, type SombraNoChao } from '../world/furniture';
import { hex, texturaDePlaca } from '../world/moveisDaBoutique';
import { asfalto, pisoDePlacas } from '../world/texturasDeChao';
import {
  BALCAO, bocaDaEsteira, carrinhoDeBagagem, casuloDeFilme, DESPACHO, despachoAutomatico, EsteiraDeMalas, filaDeFitas, ilhaDeCheckin,
  Plastificadora, totemDeCheckin,
} from '../world/aeroporto/checkin';
import { colunaArvore, muretaDeVidro, paredeDoTerminal, placaDeParede, placaEmPe, PortaAutomatica } from '../world/aeroporto/estrutura';
import { achadosEPerdidos, CAFE, cafeDoEmbarque, EntradaDoEmbarque, LojinhaDeLembrancas, mesinhaDoCafe, MESINHA_DO_CAFE, NOMES_DOS_POSTAIS } from '../world/aeroporto/lojas';
import { caixa, juntas } from '../world/aeroporto/kit';
import { LUGARES } from '../world/aeroporto/mapaDoMundo';
import {
  amostraDaCabine, BANCO_DE_ESPERA, bancoDeEspera, bebedouro, CABINE, cabineDeFotos, caixaDeCambio, canteiroDeBambu, GloboDosDestinos, horaEm,
  lixeirasDeReciclar, orelhao, PainelDePalhetas, RelogiosDoMundo,
} from '../world/aeroporto/mobiliario';
import { BASE_DO_14_BIS, QuatorzeBis } from '../world/aeroporto/quatorzeBis';
import { granitoDoSaguao, pisoTatil, silhuetaDeAviao } from '../world/aeroporto/texturasDoAeroporto';
import type { WorldBuilder } from '../world/WorldBuilder';

/**
 * =============================================== O AEROPORTO — O SAGUÃO
 *
 * A primeira parte da viagem dos bebitos (`docs/VIAGEM-DOS-BEBITOS.md`): o saguão do
 * terminal, inspirado em Guarulhos. SEM PERSONAGENS por enquanto (pedido do Renan): os
 * balcões do check-in continuam vazios (o totem faz sozinho), e a turma mora em `eventos/aeroporto/turmaDoSaguao.ts`.
 *
 * Só existe com o `?aeroporto` no endereço (`eventos/ViagemDosBebitos.ts`).
 *
 * A PLANTA (44 × 30; a câmera vê `−Z` subindo à direita e `−X` à esquerda):
 *
 *   fundo (−Z) ..... o painel de palhetas, a ilha de check-in com a esteira de malas, o
 *                    despacho automático, os relógios do mundo
 *   esquerda (−X) .. a entrada do embarque, os achados e perdidos, o café, as lembrancinhas
 *   meio ........... o globo dos destinos, os canteiros de bambu, os bancos
 *   direita (+X) ... os totens, a plastificadora, o câmbio, a cabine de fotos, os carrinhos
 *   frente (+Z) .... a porta automática da rua
 */
const W = 44, D = 30, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
const PORTA_X = 2;
const ILHA = { x: 1, z: Z0 + 2.95, n: 6 } as const;
const EMBARQUE_Z = -7.6, ACHADOS_Z = -2.7, CAFE_Z = 3.4, LEMBRANCAS_Z = 10.7;
const DESPACHOS = [{ x: 13.0, n: 1 }, { x: 15.4, n: 2 }] as const;
const GLOBO = { x: -5.2, z: 3.2 } as const;

/** tudo que se mexe e o teste precisa achar */
export const depuracaoDoAeroporto: { malas?: MalasNaMao; globo?: GloboDosDestinos; painel?: PainelDePalhetas; ritmo: typeof ritmoDoAeroporto } = { ritmo: ritmoDoAeroporto };

function chao(w: WorldBuilder): void {
  w.ground({ width: W + 0.3, depth: D + 0.3, color: P.aeroGranito, textura: granitoDoSaguao(), brilho: 0.2 });
  // lá fora: a calçada do desembarque, a rua com as faixas e o pátio do lado
  w.patch(8, Z1 + 3.4, 80, 6.5, P.concrete, 0, 0.004, pisoDePlacas(2));
  w.patch(8, Z1 + 13, 80, 12.7, P.aeroAsfalto, 0, 0.004, asfalto());
  w.patch(X1 + 9.4, 0, 18.4, D + 0.3, P.concrete, 0, 0.004, pisoDePlacas(2));
  const faixas: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 26; i++) faixas.push(new THREE.PlaneGeometry(1.6, 0.14).translate(-30 + i * 3, 0, 0));
  for (let i = 0; i < 9; i++) faixas.push(new THREE.PlaneGeometry(0.5, 3.4).translate(PORTA_X - 8 - 3.6 + i * 0.9, 4.2, 0));
  const pintura = w.patch(8, Z1 + 13, 1, 1, P.aeroTaxi, 0, 0.01); pintura.geometry = juntas(faixas);
  // a faixa de granito escuro que contorna o saguão e as duas ruas que se cruzam nele
  const cor = P.aeroGranitoEscuro, g = granitoDoSaguao();
  for (const [x, z, l, p] of [[0, Z1 - 1.5, W - 3, 0.35], [0, Z0 + 5.05, W - 3, 0.35], [X0 + 3.4, 1.75, 0.35, D - 6.6], [X1 - 1.5, 1.75, 0.35, D - 6.6]] as const) w.patch(x, z, l, p, cor, 0, 0.012, g);
  // o medalhão da entrada: a rosa dos ventos com o avião
  const r = 2.5;
  const medalha = texturaDePlaca('aero-medalhao', 1024, 1024, (c, s) => {
    const m = s / 2; const disco = (raio: number, f: string): void => { c.fillStyle = f; c.beginPath(); c.arc(m, m, raio * m, 0, 7); c.fill(); };
    disco(1, hex(P.aeroGranitoEscuro)); disco(0.94, hex(P.aeroSeda)); disco(0.9, hex(P.aeroMarca)); disco(0.72, hex(P.aeroSeda));
    c.save(); c.translate(m, m);
    for (let i = 0; i < 48; i++) { c.save(); c.rotate(i * Math.PI / 24); c.fillStyle = hex(P.aeroSeda); c.fillRect(-3, -0.88 * m, 6, i % 6 ? 0.05 * m : 0.12 * m); c.restore(); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + (k ? 0 : Math.PI / 4)); const L = (k ? 0.7 : 0.5) * m, l = (k ? 0.13 : 0.1) * m; c.fillStyle = hex(k ? P.aeroMarcaClara : P.aeroRipado); c.beginPath(); c.moveTo(0, -L); c.lineTo(l, -l); c.lineTo(0, 0); c.fill(); c.fillStyle = hex(k ? P.aeroMarca : P.aeroRipadoEscuro); c.beginPath(); c.moveTo(0, -L); c.lineTo(-l, -l); c.lineTo(0, 0); c.fill(); c.restore(); }
    c.fillStyle = hex(P.aeroCoral); c.beginPath(); c.arc(0, 0, 0.24 * m, 0, 7); c.fill(); c.rotate(-Math.PI / 2); c.scale(0.4 * m, 0.4 * m); c.fillStyle = '#ffffff'; silhuetaDeAviao(c); c.restore();
  });
  const mancha = w.disc(PORTA_X, 9.3, r, 0xffffff, 0.014); mancha.material = toon(0xffffff, { decal: true, mapa: medalha }); mancha.geometry = new THREE.CircleGeometry(r, 64);
  // o piso tátil: da porta até a fila, e dali até o embarque
  const guia = pisoTatil('guia'), alerta = pisoTatil('alerta');
  const linha = (x: number, z: number, comp: number, deitada: boolean): void => { w.patch(x, z, 0.5, comp, P.aeroTatil, deitada ? Math.PI / 2 : 0, 0.016, guia); };
  linha(PORTA_X, 12.75, 1.9, false); linha(PORTA_X, 1.0, 11.6, false); linha((PORTA_X + X0 + 4.05) / 2, -5.2, PORTA_X - X0 - 5.0, true);
  for (const [x, z] of [[PORTA_X, 13.9], [PORTA_X, -5.2], [X0 + 4.05, -5.2]] as const) w.patch(x, z, 1, 1, P.aeroTatil, 0, 0.018, alerta);
}

function paredes(w: WorldBuilder): void {
  const fundo = paredeDoTerminal(W);
  w.add(fundir(w.place(fundo, 0, 0, Z0)));
  const lado = paredeDoTerminal(D, [{ x: -EMBARQUE_Z, l: EntradaDoEmbarque.LARGURA, a: 2.7 }]);
  w.add(fundir(w.place(lado, X0, 0, 0, Math.PI / 2)));
  w.blockBox(0, Z0 - 0.2, W / 2, 0.3); w.blockBox(X0 - 0.2, 0, 0.3, D / 2);
  for (const [x, z] of [[X0 + 1.7, Z0 + 1.7], [X1 - 1.5, Z0 + 1.6], [X0 + 1.4, 0.0], [X0 + 1.4, 7.2]] as const) { w.add(fundir(w.place(colunaArvore(), x, 0, z))); w.blockCircle(x, z, 0.42); }
  // os lados da câmera: a mureta de vidro e a porta da rua
  const vao = 3.35;
  for (const [a, b] of [[X0, PORTA_X - vao], [PORTA_X + vao, X1]] as const) { w.add(fundir(w.place(muretaDeVidro(b - a), (a + b) / 2, 0, Z1))); w.blockBox((a + b) / 2, Z1, (b - a) / 2, 0.15); }
  w.add(fundir(w.place(muretaDeVidro(D), X1, 0, 0, Math.PI / 2))); w.blockBox(X1, 0, 0.15, D / 2);
}

export const aeroporto: SceneDef = {
  id: 'aeroporto',
  name: 'Aeroporto',
  subtitle: 'terminal dos bebitos · saguão',
  ambient: { sky: P.aeroCeu, fog: P.aeroCeu, fogNear: 70, fogFar: 150, sunColor: 0xfff4de, sunIntensity: 2.1, sunDir: [7, 15, 9], ambientColor: 0xdfeaf0, ambientIntensity: 1.35 },
  spawn: { x: PORTA_X, z: 12, facing: Math.PI },
  entries: { porta: { x: PORTA_X, z: 12.4, facing: Math.PI }, embarque: { x: X0 + 3.4, z: EMBARQUE_Z, facing: Math.PI / 2 } },
  build(w) {
    chao(w);
    paredes(w);
    const t = relogio(w), g0 = w.game, cam = new CameraDePerto(g0, t);
    const sombras: SombraNoChao[] = [];
    const sombra = (x: number, z: number, l: number, p: number, giro = 0): void => { sombras.push({ x, y: 0.02, z, largura: l, fundura: p, giro }); };
    const malas = new MalasNaMao(w);
    depuracaoDoAeroporto.malas = malas;

    // ============================================================ a porta da rua
    const porta = new PortaAutomatica({ pt: 'Saída', en: 'Exit · Táxi', picto: ['taxi'] }, { pt: 'Embarque', en: 'Departures', picto: ['decolagem'] });
    w.add(fundir(w.place(porta.group, PORTA_X, 0, Z1)));
    for (const s of [-1, 1]) w.blockBox(PORTA_X + s * 2.4, Z1, 0.95, 0.2);
    w.blockBox(PORTA_X, Z1 + 0.5, 1.6, 0.2);
    w.onUpdate((dt) => { const p = g0.playerPosition(); porta.alvo = Math.hypot(p.x - PORTA_X, p.z - Z1) < 3.4 ? 1 : 0; porta.update(dt); });
    w.interact({
      id: 'aeroporto:rua', x: PORTA_X, z: 13.6, radius: 1.5, label: 'Olhar a rua', icon: '🚕',
      onInteract: async (g) => {
        await conversa(g, [[A, 'Ainda dá tempo de voltar pra casa e esquecer tudo.'], [R, 'Esquecer a viagem?'], [A, 'Não! Esquecer o que eu esqueci de pôr na mala.']]);
        if (!g.flag(CHECKIN_FEITO) && !g.flag(MALAS_DESPACHADAS)) return;
        if (await g.ask('(Ambiente de teste) Começar o aeroporto de novo, com as malas na mão?', ['Começar de novo', 'Deixa assim']) !== 0) return;
        g.setFlag(CHECKIN_FEITO, false); g.setFlag(MALAS_DESPACHADAS, false); g.setFlag(PASSOU_NA_SEGURANCA, false); for (const f of [NA_PORTA_DO_AVIAO, EMBARCADOS, VOANDO]) g.setFlag(f, false); malas.pegar(); g.toast('As malas voltaram pra mão de vocês', '🧳');
      },
    });

    // ============================================================ o check-in
    const falasDaIlha: Array<readonly [string, string]> = [['Despacho de malas', 'só com cartão na mão'], ['Caracas', 'e quem quiser voltar'], ['Todos os destinos', 'até os inventados'], ['Clientes do coração', 'fila de dois'], ['Todos os destinos', 'até os inventados'], ['Volumes especiais', 'cuatro, prancha, saudade']];
    const ilha = w.add(fundir(w.place(ilhaDeCheckin(ILHA.n, falasDaIlha), ILHA.x, 0, ILHA.z)));
    const Li = ILHA.n * BALCAO.passo;
    w.blockBox(ILHA.x, ILHA.z - 0.75, Li / 2 + 0.05, 1.28);
    const esteira = new EsteiraDeMalas(Li + 1.6, 1, 9);
    w.add(fundir(w.place(esteira.group, ILHA.x, 0, ILHA.z + BALCAO.fundo)));
    w.blockBox(ILHA.x, ILHA.z + BALCAO.fundo, Li / 2 + 2.0, 0.8);
    // as duas casinhas de máquina por onde a esteira entra e sai
    for (const s of [-1, 1]) {
      const c = new THREE.Group(); c.userData.peca = 'casa-da-esteira';
      const corpo = new THREE.Mesh(caixa(1.3, 1.75, 1.3, 0.06, 3), toon(P.aeroAluminio)); corpo.position.y = 0.875; c.add(corpo);
      const boca = bocaDaEsteira(); boca.rotation.y = -s * Math.PI / 2; boca.position.set(-s * 0.66, -0.04, 0); c.add(boca);
      const tampa = new THREE.Mesh(caixa(1.36, 0.08, 1.36, 0.03), toon(P.aeroPlaca)); tampa.position.y = 1.78; c.add(tampa);
      w.add(fundir(w.place(c, ILHA.x + s * (Li / 2 + 1.42), 0, ILHA.z + BALCAO.fundo)));
    }
    w.onUpdate((dt) => esteira.update(dt));
    for (let i = 0; i < ILHA.n; i++) sombra(ILHA.x - Li / 2 + (i + 0.5) * BALCAO.passo, ILHA.z - 0.4, 2.4, 2.9);
    // a fila de fita, em vaivém
    const fz = ILHA.z + 0.42;
    w.add(fundir(filaDeFitas([
      [-5, fz + 5.1], [-1.7, fz + 5.1], [1.6, fz + 5.1], [4.9, fz + 5.1], null,
      [-3.4, fz + 3.75], [-0.3, fz + 3.75], [2.8, fz + 3.75], [5.9, fz + 3.75], null,
      [-5, fz + 5.1], [-5, fz + 2.4], [-1.7, fz + 2.4], [1.6, fz + 2.4], [4.9, fz + 2.4],
    ])));
    w.blockBox(-0.05, fz + 5.1, 5.0, 0.08); w.blockBox(1.25, fz + 3.75, 4.7, 0.08); w.blockBox(-0.05, fz + 2.4, 5.0, 0.08); w.blockBox(-5, fz + 3.75, 0.08, 1.35);

    let pesada = 0;
    w.interact({
      id: 'aeroporto:balcao', x: ILHA.x + 1.4, z: ILHA.z + 1.35, radius: 1.9, label: 'Pesar as malas no balcão', icon: '⚖️', highlight: ilha,
      onInteract: async (g) => {
        if (!malas.comEles) { await conversa(g, [[R, 'As malas já foram. Quer pesar o quê?'], [A, 'Você.']]); return; }
        const falas: Fala[][] = [
          [[R, 'A minha deu onze quilos. Certinho.'], [A, 'A minha deu vinte e dois vírgula nove.'], [R, 'O limite é vinte e tres!'], [A, 'Viu? Sobrou espaço.']],
          [[A, 'Pesa de novo, que eu tirei um casaco.'], [R, 'Você VESTIU o casaco.'], [A, 'Tirei da mala, ué.']],
        ];
        g.som('clique'); await conversa(g, falas[pesada++ % falas.length]);
      },
    });

    // ============================================================ os totens
    const totens = [11.6, 13.3, 15.0, 16.7].map((x) => { const o = w.add(fundir(w.place(totemDeCheckin(), x, 0, -3.6))); w.blockBox(x, -3.6, 0.36, 0.3); sombra(x, -3.6, 1, 0.9); return o; });
    w.interact({
      id: 'aeroporto:totem', x: 13.3, z: -2.5, radius: 2.3, label: 'Fazer o check-in no totem', icon: '🎫', highlight: totens[1], priority: 1,
      onInteract: async (g) => {
        if (g.flag(CHECKIN_FEITO)) { if (await g.ask('O check-in já está feito.', ['Ver os cartões de embarque', 'Deixa']) === 0) await g.lerCarta(cartaoDeEmbarque()); return; }
        g.lockPlayer(true);
        await cam.ir({ de: new THREE.Vector3(14.5, 2.0, -1.2), para: new THREE.Vector3(13.3, 1.2, -3.5), fov: 44 });
        g.som('clique');
        await conversa(g, [[R, 'Nome completo dos passageiros…'], [A, 'Põe "os bebitos".'], [R, 'Não cabe "os bebitos" num passaporte.']]);
        const lugar = await g.ask('Escolham os assentos:', ['12A e 12B, na janela', '12B e 12C, no corredor']);
        g.som('clique');
        await conversa(g, lugar === 0 ? [[A, 'A janela é minha!'], [R, 'E o meu ombro também, pelo visto.']] : [[R, 'Corredor? Você sempre quer a janela.'], [A, 'Eu quero ir no banheiro sem pular ninguém.']]);
        g.setFlag('viagem:na-janela', lugar === 0);
        g.som('carimbo'); g.setFlag(CHECKIN_FEITO);
        await g.lerCarta(cartaoDeEmbarque(lugar === 0));
        await conversa(g, [[A, 'O destino está escrito "a surpresa".'], [R, 'É que a gente ainda não escolheu.'], [A, 'Melhor ainda.']]);
        g.unlock({ id: 'viagem-checkin', title: 'Check-in', place: 'Aeroporto', note: 'Dois cartões de embarque e nenhum destino escrito.', icon: '🎫' });
        await cam.voltar(); g.lockPlayer(false);
        g.toast('Agora é despachar as malas', '🧳');
      },
    });

    // ============================================================ o despacho das malas
    DESPACHOS.forEach((d) => {
      w.add(fundir(w.place(despachoAutomatico(d.n), d.x, 0, Z0 + 1.95)));
      const boca = bocaDaEsteira(); w.add(fundir(w.place(boca, d.x - 0.22, 0, Z0 + 0.12)));
      w.blockBox(d.x, Z0 + 1.6, 0.82, 1.5); sombra(d.x - 0.1, Z0 + 1.6, 2, 3.4);
    });
    w.add(fundir(w.place(placaDeParede({ pt: 'Despacho rápido', en: 'Bag drop', picto: ['mala'] }, 3.6), 14.2, 2.75, Z0)));
    w.interact({
      id: 'aeroporto:despacho', x: DESPACHOS[0].x, z: Z0 + 4.0, radius: 1.8, label: 'Despachar as malas', icon: '🧳', priority: 1,
      onInteract: async (g) => {
        if (g.flag(MALAS_DESPACHADAS)) { await conversa(g, [[A, 'Tchau, malinha…'], [R, 'Ela volta. É só uma esteira.'], [A, 'É o que dizem de toda mala.']]); return; }
        if (!g.flag(CHECKIN_FEITO)) { await conversa(g, [[R, 'Tá pedindo a etiqueta.'], [A, 'Então antes é o check-in. Ali, nos totens amarelos.']]); return; }
        await despachar(g);
      },
    });
    async function despachar(g: GameAPI): Promise<void> {
      g.lockPlayer(true);
      const d = DESPACHOS[0], xb = d.x - 0.22, z0 = Z0 + 1.95;
      // os dois do lado esquerdo da esteira, junto do Tião: a câmera vem da direita e vê os três rostos e as malas indo
      const euSouAri = g.playerName() === ARI.name, lugar = { ari: [d.x - 1.32, z0 + 1.62], renan: [d.x - 1.62, z0 + 2.5] } as const, eu = euSouAri ? lugar.ari : lugar.renan, par = euSouAri ? lugar.renan : lugar.ari;
      const olha = (q: readonly [number, number]): number => Math.atan2(xb + 0.9 - q[0], z0 + 1.0 - q[1]);
      g.releasePlayer(eu[0], eu[1], olha(eu)); g.releaseCompanion(par[0], par[1], olha(par)); g.lockPlayer(true);
      g.holdCompanion(xb + 0.9, z0 + 1.0); const { tiao } = turma; tiao.conversando = true; tiao.encarar(xb, z0 + 0.6);
      await cam.ir({ de: new THREE.Vector3(d.x + 1.75, 2.25, z0 + 3.35), para: new THREE.Vector3(d.x - 1.35, 0.66, z0 + 0.35), fov: 50 });
      const levar = async (de: 'ari' | 'renan', falas: readonly Fala[]): Promise<void> => {
        const m = malas.soltar(de), de0 = m.position.clone(), q0 = m.rotation.y;
        const sobe = new THREE.Vector3(xb, DESPACHO.lona + 0.16, z0 + 0.72);
        await t.durante(0.9, (k) => { const q = suave(k); m.position.lerpVectors(de0, sobe, q); m.position.y = sobe.y * q + Math.sin(k * Math.PI) * 0.45; m.rotation.set(-Math.PI / 2 * q, q0 * (1 - q), 0); });
        g.som('quicar'); tiao.tarefa = 'etiquetar'; await t.esperar(1.3); g.som('clique');
        await conversa(g, falas);
        g.som('confirma');
        await t.durante(3.0, (k) => { m.position.z = sobe.z - k * 2.9; });
        m.visible = false; g.som('porta'); tiao.tarefa = 'esperar';
      };
      await conversa(g, [[TIAO, 'Pode soltar. Eu seguro.']]);
      await levar('renan', [[R, 'Vai com Deus, malinha.'], [A, 'Você colou um FRÁGIL na mala.'], [R, 'É pra ela se sentir especial.'], [TIAO, 'E ela é. Vai na janelinha.']]);
      await levar('ari', [[A, 'A minha vai com o Pelusa colado na frente. Ninguém confunde.'], [TIAO, 'Boa tarde, seu gato. O senhor vai de frente, pra não enjoar.'], [R, 'Ninguém tem coragem de mexer, com essa cara dele.']]);
      g.setFlag(MALAS_DESPACHADAS); malas.pegar();
      g.unlock({ id: 'viagem-malas', title: 'Boa viagem, malinhas', place: 'Aeroporto', note: 'Duas malas cheias de adesivo sumindo pela cortininha de borracha.', icon: '🧳' });
      await turma.elogiarOTiao(g); tiao.conversando = false; tiao.encarar(xb + 3, z0 + 5);
      await conversa(g, [[A, 'E se a gente tivesse mandado o passaporte dentro?'], [R, '…'], [A, 'Brincadeira! Tá aqui.']]);
      await cam.voltar(); g.lockPlayer(false);
      g.toast('Mãos livres! O embarque fica do outro lado do saguão', '✈️');
    }

    // ============================================================ o painel de palhetas
    const painel = new PainelDePalhetas(); depuracaoDoAeroporto.painel = painel;
    w.add(fundir(w.place(painel.group, -13.6, 2.72, Z0 + 0.02)));
    let tac = 0; painel.aoBater = () => { if (tac++ % 2 === 0 && Math.hypot(g0.playerPosition().x + 13.6, g0.playerPosition().z - Z0) < 13) g0.som('palheta'); };
    let quando = 14; w.onUpdate((dt) => { quando -= dt; if (quando < 0) { quando = 26; painel.bater(); } painel.update(dt); });
    w.interact({
      id: 'aeroporto:painel', x: -13.6, z: Z0 + 2.4, radius: 2.8, label: 'Ler o painel de partidas', icon: '🛫', highlight: painel.group,
      onInteract: async (g) => {
        g.lockPlayer(true); await cam.ir({ de: new THREE.Vector3(-12.6, 2.6, Z0 + 5.6), para: new THREE.Vector3(-13.6, 2.6, Z0), fov: 50 });
        painel.bater(); await t.esperar(2.6);
        await conversa(g, [[A, 'Caracas, portão sete… embarcando agora.'], [R, 'Um dia é esse.'], [A, 'Um dia é esse.'], [R, 'Olha o último. "Ainda não sei", portão coração.'], [A, 'Esse é o nosso!']]);
        g.unlock({ id: 'viagem-painel', title: 'Portão ♥', place: 'Aeroporto', note: 'Voo A+R 1212, destino "ainda não sei", situação "juntinhos".', icon: '🛫' });
        await cam.voltar(); g.lockPlayer(false);
      },
    });

    // ============================================================ o globo
    const globo = new GloboDosDestinos(); depuracaoDoAeroporto.globo = globo;
    w.add(fundir(w.place(globo.group, GLOBO.x, 0, GLOBO.z))); w.blockCircle(GLOBO.x, GLOBO.z, 1.12); sombra(GLOBO.x, GLOBO.z, 3.2, 3.2);
    w.onUpdate((dt) => globo.update(dt));
    const COMENTARIOS: Record<string, readonly Fala[]> = {
      'São Paulo': [[R, 'São Paulo. A gente viajou zero quilômetro.'], [A, 'E economizou muito.']], Caracas: [[A, 'Caracas! O dedo sabe.'], [R, 'O dedo tem saudade.']],
      Paris: [[R, 'Paris!'], [A, 'O Jean-Luc ia querer vir junto de mala e raquete.']], 'Tóquio': [[A, 'Tóquio. Eu quero ver as cerejeiras.'], [R, 'E eu quero ver você tentando ler o cardápio.']],
      'Nova York': [[R, 'Nova York. Dá pra patinar no gelo lá.'], [A, 'Depois daquele tombo?']], Lisboa: [[R, 'Lisboa. Pastel de nata às oito da manhã.'], [A, 'E às nove. E às dez.']],
      'Cidade do Cabo': [[A, 'Tem pinguim na praia, sabia?'], [R, 'Já quero morar.']], Sydney: [[R, 'Sydney é do outro lado do mundo.'], [A, 'Então a gente chega ontem?'], [R, 'Amanhã.']],
      Reykjavik: [[A, 'Islândia! Aurora boreal!'], [R, 'E sete casacos.']], Salvador: [[R, 'Salvador. Acarajé na beira do mar.'], [A, 'Vou de canga já no avião.']],
      Cartagena: [[A, 'Cartagena é pertinho de casa.'], [R, 'De qual casa?'], [A, 'Das duas.']], Bariloche: [[R, 'Bariloche tem chocolate em toda esquina.'], [A, 'É uma cidade ou um sonho?']],
    };
    let ultimo = -1;
    w.interact({
      id: 'aeroporto:globo', x: GLOBO.x + 1.25, z: GLOBO.z + 1.25, radius: 1.7, label: 'Girar o mundo', icon: '🌎', highlight: globo.group,
      onInteract: async (g) => {
        let i = Math.floor(Math.random() * LUGARES.length); if (i === ultimo) i = (i + 1) % LUGARES.length; ultimo = i;
        g.lockPlayer(true); await cam.ir({ de: new THREE.Vector3(GLOBO.x + 2.7, 2.9, GLOBO.z + 2.7), para: new THREE.Vector3(GLOBO.x, 1.85, GLOBO.z), fov: 50 });
        g.som('assobio'); await t.esperar(globo.girar(LUGARES[i]) + 0.3); g.som('acertou');
        await conversa(g, [[A, `Parou! ${LUGARES[i].nome}, ${LUGARES[i].pais}.`], ...COMENTARIOS[LUGARES[i].nome]]);
        if (g.bump('viagem.globo') === 3) g.unlock({ id: 'viagem-globo', title: 'Onde o dedo parar', place: 'Aeroporto', note: 'O jogo de girar o mundo e prometer ir.', icon: '🌎' });
        await cam.voltar(); g.lockPlayer(false);
      },
    });

    // ============================================================ a plastificadora
    const maquina = new Plastificadora(); const PL = { x: 18.6, z: -9.2 };
    w.add(fundir(w.place(maquina.group, PL.x, 0, PL.z))); w.blockBox(PL.x, PL.z, 1.0, 0.6); sombra(PL.x, PL.z, 2.5, 1.7);
    const casulos = { ari: casuloDeFilme(), renan: casuloDeFilme() };
    for (const d of ['ari', 'renan'] as const) { malas.pecas[d].add(casulos[d]); }
    w.onUpdate(() => { for (const d of ['ari', 'renan'] as const) if (!g0.flag(MALAS_DESPACHADAS)) casulos[d].visible = g0.flag(`viagem:embrulhada:${d}`); });
    let embrulho = 0, ligada = false; w.onUpdate((dt) => maquina.passo(dt * ritmoDoAeroporto.vezes, embrulho, ligada));
    w.interact({
      id: 'aeroporto:plastificadora', x: PL.x, z: PL.z + 1.35, radius: 1.7, label: 'Embrulhar uma mala', icon: '🌀', highlight: maquina.group,
      onInteract: async (g) => {
        if (!malas.comEles) { await conversa(g, [[A, 'Dá pra embrulhar o Renan?'], [R, 'Não cabe no prato.'], [A, 'Cabe se dobrar.']]); return; }
        const qual = await g.ask('Qual mala vai pro prato?', ['A do Ari', 'A do Renan', 'Nenhuma']); if (qual === 2) return;
        const de = qual === 0 ? 'ari' : 'renan';
        if (g.flag(`viagem:embrulhada:${de}`)) { g.setFlag(`viagem:embrulhada:${de}`, false); g.som('caixa'); await conversa(g, [[A, 'Tira, tira! Não dá pra ver os adesivos.'], [R, 'Quinze minutos pra pôr, dois segundos pra tirar.']]); return; }
        g.lockPlayer(true); await cam.ir({ de: new THREE.Vector3(PL.x + 2.0, 2.4, PL.z + 3.6), para: new THREE.Vector3(PL.x, 1.0, PL.z), fov: 46 });
        const m = malas.soltar(de), p0 = m.position.clone(), topo = new THREE.Vector3(PL.x + 0.2, 0.26, PL.z);
        await t.durante(0.7, (k) => { m.position.lerpVectors(p0, topo, suave(k)); m.position.y = topo.y * suave(k) + Math.sin(k * Math.PI) * 0.35; m.rotation.set(0, m.rotation.y * (1 - k), 0); });
        ligada = true; g.som('esfrega'); let volta = 0;
        await t.durante(4.4, (k, dt) => { embrulho = k; m.rotation.y = maquina.prato.rotation.y; volta += dt; if (volta > 0.9) { volta = 0; g.som('esfrega'); } if (k > 0.35 && !g.flag(`viagem:embrulhada:${de}`)) g.setFlag(`viagem:embrulhada:${de}`); });
        ligada = false; g.som('confirma');
        await conversa(g, de === 'ari' ? [[A, 'Ficou um presente!'], [R, 'Ficou uma mala com frio.']] : [[R, 'Agora ninguém descola o meu Kuduro.'], [A, 'Ninguém queria, bebito.']]);
        malas.pegar(de); await cam.voltar(); g.lockPlayer(false);
      },
    });

    // ============================================================ os carrinhos: um empurra, o outro vai sentado
    const CX = 20.4;
    for (let i = 0; i < 5; i++) w.add(fundir(w.place(carrinhoDeBagagem(), CX, 0, 7.6 - i * 0.48, Math.PI)));
    w.blockBox(CX, 6.7, 0.42, 1.5); sombra(CX, 6.7, 1.1, 3.6);
    const carrinho = w.add(fundir(w.place(carrinhoDeBagagem(), CX, 0, 4.4, Math.PI)));
    w.blockBox(CX, 4.4, 0.4, 0.55);
    w.interact({
      id: 'aeroporto:carrinho', x: CX - 0.9, z: 4.2, radius: 1.5, label: 'Passear de carrinho', icon: '🛒', highlight: carrinho,
      onInteract: async (g) => {
        const quem = await g.ask('Quem vai sentado?', ['O Ari', 'O Renan', 'Melhor não']); if (quem === 2) return;
        const ariSenta = quem === 0, euSento = (g.playerName() === ARI.name) === ariSenta;
        g.lockPlayer(true);
        const tinha = malas.comEles; if (tinha) { malas.soltar('ari').visible = false; malas.soltar('renan').visible = false; }
        const banco = new THREE.Object3D(); banco.position.set(0, 0.27 - 0.53 + 0.02, 0.16); carrinho.add(banco);
        const atras = new THREE.Object3D(); atras.position.set(0, 0, -0.95); carrinho.add(atras);
        const zero = new THREE.Vector3();
        if (euSento) { g.ridePlayer(banco, zero, 1, 0); g.rideCompanion(atras, zero, 1, 0); } else { g.rideCompanion(banco, zero, 1, 0); g.ridePlayer(atras, zero, 1, 0); }
        
        const curva = new THREE.CatmullRomCurve3([[CX, 4.4], [18, 0.8], [12, 0.2], [4, -1.6], [-6, -2], [-10.4, 1.5], [-9.4, 6.4], [-4.6, 8.2], [1.5, 5.6], [8, 1.4], [15, 0.8], [CX - 1.6, 2.6]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
        const p = new THREE.Vector3(), d = new THREE.Vector3(), olho = new THREE.Vector3(), alvo = new THREE.Vector3(); let prox = 0;
        const gritos: Array<readonly [number, string, string]> = [[0.08, ariSenta ? R : A, 'Segura!'], [0.3, ariSenta ? A : R, 'Mais rápido!'], [0.52, ariSenta ? R : A, 'Curva do globoooo!'], [0.8, ariSenta ? A : R, 'Senhores passageiros, preparem-se para o pouso.']];
        await t.durante(15, (k) => {
          const u = k < 0.1 ? k * k * 5 : k > 0.9 ? 1 - (1 - k) * (1 - k) * 5 : 0.05 + (k - 0.1) * (0.9 / 0.8);
          curva.getPointAt(Math.min(1, u), p); curva.getTangentAt(Math.min(1, u), d); const giro = Math.atan2(d.x, d.z);
          carrinho.position.set(p.x, 0, p.z); carrinho.rotation.y = giro;
          alvo.set(p.x, 1.0, p.z); olho.set(p.x + 4.4, 4.4, p.z + 6.2); g.setCameraOmbro(olho, alvo, 52);
          if (prox < gritos.length && k > gritos[prox][0]) { g.toast(gritos[prox][2], gritos[prox][1] === ARI.name ? '🧑🏼‍🦱' : '🧑🏻‍🦱'); g.som(prox === 2 ? 'grito' : 'assobio'); prox++; }
        });
        g.setCameraOmbro(null); g.som('acertou');
        g.releasePlayer(CX - 2.6, 3.4, Math.PI / 2); g.releaseCompanion(CX - 2.6, 4.6, Math.PI / 2); g.lockPlayer(true);
        carrinho.remove(banco, atras); carrinho.position.set(CX, 0, 4.4); carrinho.rotation.y = Math.PI; if (tinha) malas.pegar();
        await conversa(g, ariSenta ? [[A, 'De novo!'], [R, 'Minhas pernas pediram demissão.']] : [[R, 'Nota dez pro piloto.'], [A, 'O piloto quer gorjeta.']]);
        g.unlock({ id: 'viagem-carrinho', title: 'Primeira classe', place: 'Aeroporto', note: 'Uma volta inteira no saguão sentado no carrinho de mala.', icon: '🛒' });
        g.lockPlayer(false);
      },
    });

    // ============================================================ a cabine de fotos
    const css = (n: number): string => hex(n);
    const CB = { x: 13.6, z: 4.6 };
    w.add(fundir(w.place(cabineDeFotos(amostraDaCabine({ pele: css(ARI.skin), cabelo: css(ARI.hair.color) }, { pele: css(RENAN.skin), cabelo: css(RENAN.hair.color) })), CB.x, 0, CB.z)));
    w.blockBox(CB.x, CB.z, CABINE.largura / 2 + 0.05, CABINE.fundura / 2 + 0.05); sombra(CB.x, CB.z, 2.7, 1.9);
    w.interact({
      id: 'aeroporto:cabine', x: CB.x + 0.3, z: CB.z + 1.3, radius: 1.6, label: 'Tirar foto na cabine', icon: '📸',
      onInteract: async (g) => {
        g.lockPlayer(true); const eu = g.playerName() === ARI.name ? -1 : 1;
        g.releasePlayer(CB.x + 0.36 + eu * 0.34, CB.z + 1.0, 0); g.releaseCompanion(CB.x + 0.36 - eu * 0.34, CB.z + 1.0, 0); g.lockPlayer(true); g.holdCompanion(CB.x + 0.36 - eu * 0.34, CB.z + 5);
        await cam.ir({ de: new THREE.Vector3(CB.x + 0.36, 1.75, CB.z + 3.5), para: new THREE.Vector3(CB.x + 0.36, 1.3, CB.z + 1), fov: 42 });
        await conversa(g, [[A, 'São quatro fotos. Uma cara diferente em cada!'], [R, 'Eu só tenho duas caras.']]);
        g.visorDeFoto(true);
        for (const f of ['Séria!', 'Língua pra fora!', 'Apaixonados!', 'Beijinho!']) { g.toast(f, '📸'); await t.esperar(1.0); await g.baterFoto(); await t.esperar(0.5); }
        g.visorDeFoto(false);
        await conversa(g, [[R, 'Eu pisquei em tres.'], [A, 'E na quarta você tá olhando pra mim.'], [R, 'Então ficou boa.']]);
        g.unlock({ id: 'viagem-cabine', title: 'Quatro caras', place: 'Aeroporto', note: 'A tirinha da cabine: séria, língua, apaixonados e beijinho.', icon: '📸' });
        await cam.voltar(); g.lockPlayer(false);
      },
    });

    // ============================================================ o orelhão, o câmbio, o bebedouro, os relógios
    const OR = { x: 8.6, z: 10.6 };
    const fone = w.add(fundir(w.place(orelhao(), OR.x, 0, OR.z))); w.blockCircle(OR.x, OR.z - 0.05, 0.45); sombra(OR.x, OR.z - 0.1, 1.3, 1.3);
    let ligacao = 0;
    w.interact({
      id: 'aeroporto:orelhao', x: OR.x, z: OR.z + 0.95, radius: 1.4, label: 'Ligar do orelhão', icon: '☎️', highlight: fone,
      onInteract: async (g) => {
        const ligacoes: Array<() => Promise<void>> = [
          async () => { await conversa(g, [[A, 'Isso ainda funciona?'], [R, 'Disca aí. Eu tenho uma ficha desde 2009.']]); g.som('latido'); await g.say(['Au! Au, au!'], 'Walter'); await conversa(g, [[A, 'É do Mania! Oi, Walter! A gente vai viajar!']]); g.som('latido'); await g.say(['Auuu…'], 'Walter'); await conversa(g, [[R, 'Ele quer que traga petisco.']]); },
          async () => { await conversa(g, [[A, 'Agora eu ligo pra casa.']]); g.som('miado'); await g.say(['…Miau.'], 'Pelusa'); await conversa(g, [[R, 'Quem ensinou o Pelusa a atender?'], [A, 'A pergunta é quem ensinou ele a desligar na nossa cara.']]); },
          async () => { await conversa(g, [[R, 'Alô? Quem fala?'], [A, 'Fala o seu passageiro da 12A.'], [R, 'Você tá do meu lado.'], [A, 'Mas no telefone eu fico com saudade.']]); },
        ];
        g.som('clique'); await ligacoes[ligacao++ % 3](); g.unlock({ id: 'viagem-orelhao', title: 'Alô, é do orelhão', place: 'Aeroporto', note: 'O último orelhão do Brasil atende em latido.', icon: '☎️' });
      },
    });
    const CA = { x: 20.3, z: -4.6 };
    const cambio = w.add(fundir(w.place(caixaDeCambio(), CA.x, 0, CA.z))); w.blockBox(CA.x, CA.z, 0.55, 0.38); sombra(CA.x, CA.z, 1.5, 1.2);
    let troca = 0;
    w.interact({
      id: 'aeroporto:cambio', x: CA.x, z: CA.z + 1.05, radius: 1.5, label: 'Ver a cotação do câmbio', icon: '💱', highlight: cambio,
      onInteract: async (g) => { g.som('moeda'); const f: Fala[][] = [[[R, 'Um beijo está valendo dois beijos.'], [A, 'Compra! Compra tudo!']], [[A, 'Uma arepa por tres pães de queijo?'], [R, 'Absurdo. São quatro, no mínimo.']], [[R, '"Saudade: sem cotação".'], [A, 'É que não vende. A gente só leva.']]]; await conversa(g, f[troca++ % 3]); },
    });
    const bica = w.add(fundir(w.place(bebedouro(), 18.4, 0, Z0 + 0.5))); w.blockBox(18.4, Z0 + 0.5, 0.7, 0.35); sombra(18.4, Z0 + 0.6, 1.7, 1);
    w.interact({
      id: 'aeroporto:bebedouro', x: 18.4, z: Z0 + 1.35, radius: 1.3, label: 'Beber água', icon: '💧', highlight: bica,
      onInteract: async (g) => { const agua = bica.getObjectByName('agua'); if (agua) agua.visible = true; g.som('gluglu'); await t.esperar(1.5); if (agua) agua.visible = false; await conversa(g, [[A, 'Espirrou no meu nariz.'], [R, 'Hidratação completa.']]); },
    });
    const relogios = new RelogiosDoMundo(); w.add(fundir(w.place(relogios.group, 8.55 + 2.05, 2.2, Z0 + 0.0))); relogios.group.scale.setScalar(0.66); w.onUpdate((dt) => relogios.update(dt));
    w.interact({
      id: 'aeroporto:relogios', x: 10.6, z: Z0 + 1.7, radius: 1.3, label: 'Ver a hora no mundo', icon: '🕰️', highlight: relogios.group,
      onInteract: async (g) => { await conversa(g, [[A, `Aqui são ${horaEm(-3)}. Em Caracas, ${horaEm(-4)}.`], [R, `Em Tóquio, ${horaEm(9)}. Lá a gente já viajou.`]]); },
    });

    // ============================================================ o 14-Bis
    const BI = { x: 14.4, z: 10.3 };
    const quatorze = new QuatorzeBis(); w.add(fundir(w.place(quatorze.group, BI.x, 0, BI.z, 0.42))); w.blockBox(BI.x, BI.z, BASE_DO_14_BIS.hw, BASE_DO_14_BIS.hd, -0.42); sombra(BI.x, BI.z, 5.6, 4.6, 0.42);
    w.onUpdate((dt) => quatorze.update(dt));
    let voou = 0;
    w.interact({
      id: 'aeroporto:14bis', x: BI.x + 1.9, z: BI.z + 2.35, radius: 1.8, label: 'Ver o 14-Bis de perto', icon: '🛩️', highlight: quatorze.group,
      onInteract: async (g) => {
        g.lockPlayer(true); await cam.ir({ de: new THREE.Vector3(BI.x + 3.6, 2.5, BI.z + 4.4), para: new THREE.Vector3(BI.x, 1.15, BI.z), fov: 48 });
        quatorze.ligar(); g.som('motorDoBebito');
        const f: Fala[][] = [[[R, 'O Santos Dumont pilotava em pé, dentro de uma cestinha.'], [A, 'De chapéu?'], [R, 'De chapéu e gravata.'], [A, 'Ele era muito mais chique que a gente.']], [[A, 'Seis meses pra fazer e voou sessenta metros.'], [R, 'E a gente reclamando de nove horas sentado.']]];
        await conversa(g, f[voou++ % 2]);
        g.unlock({ id: 'viagem-14bis', title: 'O 14-Bis', place: 'Aeroporto', note: 'Seda, bambu e uma cestinha. Favor não pilotar.', icon: '🛩️' });
        await cam.voltar(); g.lockPlayer(false);
      },
    });

    // ============================================================ lá fora: o Bebito esperando na calçada e o ônibus
    const bebito = new BebitoMobile(g0.fichaDoBebitoMobile()); w.add(fundir(w.place(bebito.group, 9.2, 0, Z1 + 8.4, Math.PI / 2)));
    w.add(fundir(w.place(new OnibusDaCidade({ destino: 'Aeroporto' }).group, -14.5, 0, Z1 + 8.9, Math.PI / 2)));
    for (const grupo of [[-20, -11, -3.4], [16, 24, 31]]) { const v = new THREE.Group(); grupo.forEach((x, i) => { v.add(w.place(tree(i % 2 ? 'florida' : 'redonda', 0.8, 40 + x), x, 0, Z1 + 5.4)); v.add(w.place(lamp(), x + 3.4, 0, Z1 + 5.6)); }); w.add(fundirComoFundo(v)); }

    // ============================================================ o lado das lojas
    const emX = X0 + 0.12;
    const entrada = new EntradaDoEmbarque(); w.add(fundir(w.place(entrada.group, emX, 0, EMBARQUE_Z, Math.PI / 2)));
    w.blockBox(emX + 0.3, EMBARQUE_Z, 0.5, 2.9); for (let i = 0; i < 4; i++) w.blockBox(emX + 0.78, EMBARQUE_Z + EntradaDoEmbarque.LARGURA / 2 - 0.2 - i * (EntradaDoEmbarque.LARGURA - 0.4) / 3, 0.68, 0.16);
    w.onUpdate((dt) => entrada.update(dt));
    w.interact({
      id: 'aeroporto:embarque', x: emX + 2.2, z: EMBARQUE_Z, radius: 2.0, label: 'Ir para o embarque', icon: '🛂', priority: 1,
      onInteract: async (g) => {
        if (!g.flag(CHECKIN_FEITO)) { await conversa(g, [[R, 'Precisa do cartão de embarque.'], [A, 'Os totens ficam do outro lado. Vamos!']]); return; }
        if (!g.flag(MALAS_DESPACHADAS)) { await conversa(g, [[A, 'Com essas malas a gente entala na catraca.'], [R, 'Primeiro o despacho.']]); return; }
        entrada.alvos[1] = 1; g.som('confirma'); await t.esperar(0.9);
        g.goTo('sala-de-embarque', 'do-saguao');
      },
    });
    const vitrine = w.add(fundir(w.place(achadosEPerdidos(), emX, 0, ACHADOS_Z, Math.PI / 2))); w.blockBox(emX + 0.35, ACHADOS_Z, 0.42, 1.35); sombra(emX + 0.45, ACHADOS_Z, 1.2, 3.2);
    const COISAS: ReadonlyArray<readonly [string, readonly Fala[]]> = [
      ['O patins sozinho', [[A, 'Um patins só. Cadê a outra pessoa?'], [R, 'Girando em algum lugar.']]], ['A bota de astronauta', [[R, 'Alguém voltou da Lua de meia.'], [A, 'E de um pé só.']]],
      ['A melancia etiquetada', [[A, 'A melancia despachou a si mesma.'], [R, 'Com etiqueta e tudo. Mais organizada que a gente.']]], ['O cuatro', [[A, 'Um cuatro! Quem esquece um cuatro?'], [R, 'Quer que eu pergunte se tem dono?'], [A, 'Ele está me esperando. Eu sinto.']]],
      ['O bolo de aniversário', [[R, 'O bolo ainda está com a vela acesa.'], [A, 'Então foi AGORA. Corre!']]], ['A dentadura no copo', [[A, '…'], [R, '…'], [A, 'Ela está sorrindo pra mim.']]],
    ];
    w.interact({
      id: 'aeroporto:achados', x: emX + 1.6, z: ACHADOS_Z, radius: 1.5, label: 'Espiar os achados e perdidos', icon: '🔎', highlight: vitrine,
      onInteract: async (g) => {
        g.lockPlayer(true); await cam.ir({ de: new THREE.Vector3(emX + 3.5, 1.75, ACHADOS_Z + 0.5), para: new THREE.Vector3(emX, 1.4, ACHADOS_Z), fov: 46 });
        let pag = 0;
        for (;;) {
          const tres = COISAS.slice(pag * 3, pag * 3 + 3);
          const i = await g.ask('O que será que esqueceram?', [...tres.map((c) => c[0]), 'Outra prateleira', 'Chega']);
          if (i === tres.length + 1) break; if (i === tres.length) { pag = (pag + 1) % 2; continue; }
          await conversa(g, tres[i][1]); g.setFlag(`viagem:achado:${pag * 3 + i}`);
        }
        if (COISAS.every((_, i) => g.flag(`viagem:achado:${i}`))) g.unlock({ id: 'viagem-achados', title: 'Achados e perdidos', place: 'Aeroporto', note: 'Uma melancia com etiqueta, um cuatro com saudade e uma dentadura feliz.', icon: '🔎' });
        await cam.voltar(); g.lockPlayer(false);
      },
    });
    const cafe = w.add(fundir(w.place(cafeDoEmbarque(), emX, 0, CAFE_Z, Math.PI / 2))); w.blockBox(emX + 1.0, CAFE_Z, 1.05, CAFE.largura / 2 + 0.05); w.blockBox(emX + CAFE.balcao + 0.78, CAFE_Z - 1.15, 0.2, 1.1); sombra(emX + 1.2, CAFE_Z, 2.8, 6.4);
    let pediu = 0;
    w.interact({
      id: 'aeroporto:cafe', x: emX + CAFE.balcao + 1.3, z: CAFE_Z + 1.5, radius: 1.9, label: 'Cafezinho da Dona Filó', icon: '☕', highlight: cafe,
      onInteract: async (g) => {
        if (!g.flag('viagem:conheceu-a-filo')) { await turma.prosearComAFilo(g); return; }
        const i = await g.ask('O que vai ser?', ['Café coado (R$ 6)', 'Pão de queijo (R$ 8)', 'Arepa de queso (R$ 14)', 'Só uma prosa']); if (i === 3) { await turma.prosearComAFilo(g); return; }
        const preco = [6, 8, 14][i]; if (!g.gastar(preco)) { await conversa(g, [[A, 'Acabou o dinheirinho…'], [R, 'A gente cheira e finge.'], [FILO, 'Que finge o quê. Senta aí que eu anoto na caderneta… e perco a caderneta.']]); return; }
        await turma.servir(g, i, () => conversa(g, ([[[A, 'Café de aeroporto é sempre melhor.'], [R, 'É a ansiedade. Ela tempera.']], [[R, 'Quentinho! Eu te amo, pão de queijo.'], [A, 'E eu?'], [R, 'Você eu amo sem mastigar.']], [[A, 'Hmmm. Quase igual à da minha mãe.'], [R, 'Quase?'], [A, 'Falta a minha mãe.']]] as Fala[][])[i]));
        if (++pediu === 1) g.unlock({ id: 'viagem-cafe', title: 'Cafezinho da Saudade', place: 'Aeroporto', note: 'O lanche de antes de qualquer viagem.', icon: '☕' });
      },
    });
    for (const [x, z] of [[-17.0, 1.6], [-16.4, 5.0]] as const) {
      w.add(fundir(w.place(mesinhaDoCafe(), x, 0, z))); w.blockCircle(x, z, 0.42); sombra(x, z, 1.9, 1.1);
      for (const s of [-1, 1]) w.blockCircle(x + s * MESINHA_DO_CAFE.raio, z, 0.22);
    }
    const lojinha = new LojinhaDeLembrancas(); w.add(fundir(w.place(lojinha.group, emX, 0, LEMBRANCAS_Z, Math.PI / 2))); w.onUpdate((dt) => lojinha.update(dt));
    w.blockBox(emX + 0.25, LEMBRANCAS_Z, 0.3, 2.55); w.blockBox(emX + 1.35, LEMBRANCAS_Z + 0.9, 0.45, 0.9); w.blockCircle(emX + 1.35, LEMBRANCAS_Z - 1.5, 0.34); sombra(emX + 0.4, LEMBRANCAS_Z, 1, 5.6); sombra(emX + 1.35, LEMBRANCAS_Z + 0.9, 1.2, 2.2);
    let postal = 0;
    w.interact({
      id: 'aeroporto:postais', x: emX + 2.15, z: LEMBRANCAS_Z - 1.5, radius: 1.3, label: 'Girar os postais', icon: '💌', highlight: lojinha.giratorio,
      onInteract: async (g) => {
        lojinha.girar(); g.som('folhear'); await t.esperar(1.8); const nome = NOMES_DOS_POSTAIS[(postal * 3) % NOMES_DOS_POSTAIS.length];
        const f: Fala[][] = [[[R, `Um postal de ${nome}! A gente manda pra quem?`], [A, 'Pra gente. Aí chega quando a gente voltar.']], [[A, `Esse é "${nome}". Só diz isso.`], [R, 'Às vezes é o que basta.']], [[A, 'Vou escrever atrás: "queria que você estivesse aqui".'], [R, 'Mas eu tô aqui.'], [A, 'Funcionou rápido!']]];
        await conversa(g, f[postal++ % 3]);
      },
    });
    // o Tião, a Dona Filó, o coala dos travesseiros, o Bento e o Beto
    const turma: TurmaDoSaguao = montarTurmaDoSaguao(w, t, cam, { despacho: { x: DESPACHOS[0].x, z: Z0 + 1.95, esteira: DESPACHOS[0].x - 0.22, lona: DESPACHO.lona }, cafe: { x: emX, z: CAFE_Z }, banca: { x: emX, z: LEMBRANCAS_Z } }, sombra);

    // o Pibble, o CEO, na mesa dele (e na banheira em cima dela)
    montarOCeo(w, t, cam, sombra);

    // ============================================================ os bancos, os canteiros, as placas
    const canteiros: ReadonlyArray<readonly [number, number, number, number, number]> = [[-11.4, -4.4, 5.2, 1.1, 1.9], [7.4, -1.6, 1.1, 3.6, 2.1], [-8.2, 11.4, 4.4, 1.1, 1.7], [19.8, 11.6, 2.6, 1.1, 1.8]];
    canteiros.forEach(([x, z, l, p, a], i) => { w.add(fundir(w.place(canteiroDeBambu(l, p, a, 11 + i * 7), x, 0, z))); w.blockBox(x, z, l / 2, p / 2); sombra(x, z, l * 1.2, p * 1.6); });
    const bancos: ReadonlyArray<readonly [number, number, number, number, number]> = [[-11.4, -3.1, 0, 5, P.aeroCourino], [-13.6, -8.0, Math.PI, 5, P.aeroCourinoAzul], [8.9, -1.6, Math.PI / 2, 4, P.aeroCourino], [-8.2, 12.7, 0, 5, P.aeroCourinoAzul], [-9.8, 7.2, Math.PI / 4, 3, P.aeroCourino]];
    const FALAS_DO_BANCO: readonly Fala[] = [[A, 'Eu gosto da parte de esperar.'], [R, 'Só você no mundo.'], [R, 'Inventa a história daquela mala vermelha.'], [A, 'Ela foge de casa toda terça.'], [A, 'Se o voo atrasar, eu não ligo.'], [R, 'Nem eu. Tem ombro e tem café.']];
    bancos.forEach(([x, z, rot, n, cor], i) => {
      const b = w.add(fundir(w.place(bancoDeEspera(n, cor), x, 0, z, rot))); const L = n * BANCO_DE_ESPERA.passo; w.blockBox(x, z, L / 2, 0.34, -rot); sombra(x, z, L * 1.12, 1.1, rot);
      sentarAqui(w, { id: `aeroporto:banco:${i}`, x, z, rot, assento: BANCO_DE_ESPERA.assento + 0.01, meia: BANCO_DE_ESPERA.passo / 2, falas: FALAS_DO_BANCO, alvo: b });
    });
    w.add(fundir(w.place(lixeirasDeReciclar(), 7.6, 0, 2.4))); w.blockBox(7.6, 2.4, 0.76, 0.26); sombra(7.6, 2.4, 1.9, 0.9);
    for (const [x, z, giro, d] of [[-2.6, 10.6, 0.5, { pt: 'Embarque', en: 'Departures', picto: ['decolagem'] as const, seta: 135 }], [6.9, 6.2, -0.1, { pt: 'Check-in', en: 'e despacho de malas', picto: ['mala'] as const, seta: 90 }], [-16.6, -4.0, 0.6, { pt: 'Café · Lojas', en: 'Coffee · Shops', picto: ['cafe'] as const, seta: -90 }]] as const) { w.add(fundir(w.place(placaEmPe(d), x, 0, z, giro))); for (const s of [-1, 1]) w.blockCircle(x + Math.cos(giro) * s * 1.12, z - Math.sin(giro) * s * 1.12, 0.14); }

    // a luz que se vê: as poças quentes debaixo da testeira e a sombra de contato de tudo
    for (const [x, z, r] of [[-13.6, Z0 + 2.2, 3.4], [ILHA.x - 3, ILHA.z + 1.6, 3.2], [ILHA.x + 3, ILHA.z + 1.6, 3.2], [14.2, Z0 + 4, 3], [X0 + 3, CAFE_Z, 3.2], [X0 + 3, LEMBRANCAS_Z, 3], [X0 + 3, EMBARQUE_Z, 3]] as const) w.add(w.place(pocaDeLuz(r, 0xffe2ae, 0.16), x, 0.012, z));
    w.add(sombrasDeContato(sombras, 0.42)); radioDoAeroporto(w, 'saguao'); if (g0.flag(VOANDO)) g0.setFlag(VOANDO, false);
    w.setBounds(X0 + 0.5, Z0 + 0.5, X1 - 0.5, Z1 - 0.6);
  },
};
