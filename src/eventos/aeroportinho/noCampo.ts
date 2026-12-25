import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Caramelo } from '../../entities/bichos/aeroportinho/Caramelo';
import { FICHA_DA_BURRINHA, FICHAS_DAS_CABRITAS, QuatroPatas } from '../../entities/bichos/aeroportinho/QuatroPatas';
import { BirutaDeMeia, escadaDoAviao, type TorreDoCaramelo } from '../../world/aeroportinho/campo';
import { LUGARES as L, PARADO, PE_DA_ESCADA, PORTA_DO_AVIAO } from '../../world/aeroportinho/planta';
import { Taxi } from '../../world/aeroportinho/taxi';
import { aviaoBebito } from '../../world/aeroporto/aviaoBebito';
import { mala } from '../../world/aeroporto/malas';
import { fundir } from '../../world/fundir';
import { AviaoNaEstrada } from '../aeroporto/avioesNaEstrada';
import { sentarAqui, type CameraDePerto, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { A, CARAMELO as C, conversa, prosaDePerto, R, type Fala } from '../aeroporto/prosa';
import { dePosto } from '../aeroporto/turmaDoSaguao';
import { MalasNaMao } from '../aeroporto/malasNaMao';
import { CENA_DO_TAXI, CHEGARAM_NA_CIDADEZINHA, JA_FORAM_DE_TAXI, LA_NO_DESTINO, MALAS_DESPACHADAS, TAXI_DE_VOLTA, VOANDO } from '../ViagemDosBebitos';
import { NOME_DO_RESORT, RESORT } from '../../world/chales/nome';
import { voosDoCampo } from './chegadaDoAviao';
import { EmCena, type Passo } from './oCaramelo';

/**
 * O CAMPO E A RUA do aeroportinho: o avião e a escada, a Esteira (a burrinha), as cabritas, a biruta, o táxi, e o Caramelo de
 * posto do lado em que a dupla estiver. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), LUGAR = 'O aeroportinho';

export interface DoCampo { t: Relogio; cam: CameraDePerto; torre: TorreDoCaramelo }
export interface Campo {
  caramelo: Caramelo; esteira: QuatroPatas; cabritas: QuatroPatas[]; biruta: BirutaDeMeia; taxi: Taxi; aviao: AviaoNaEstrada; escada: THREE.Group; malas: MalasNaMao;
  /** a cena manda no avião e na escada (`null`: eles estão lá quando os dois estão) */
  aviaoNaTela: boolean | null; escadaNaTela: boolean | null;
  /** a Esteira na roda e as cabritas no pasto (a cena desliga quando as leva) */
  solta: boolean;
  /** as malas nos cestos da Esteira (`null`: quando estão com ela) */
  cestosCheios: boolean | null;
  /** a Esteira espera parada num ponto da roda (a cena não quer orelha na frente da lente); `null` solta */
  pararEsteira(em: number | null): void;
  /** o Caramelo vai para o posto do lado em que quem joga está */
  acomodar(jaLa?: boolean): void;
  update(dt: number): void;
}

export function montarOCampo(w: WorldBuilder, d: DoCampo): Campo {
  const g0 = w.game, { t, cam, torre } = d;
  // ---- o avião e a escada (só existem com os dois lá)
  const aviao = new AviaoNaEstrada(fundir(aviaoBebito(true, true))); w.root.add(aviao.sombra); w.add(aviao.group); Object.assign(aviao.pose, { x: PARADO.x, y: 0, z: PARADO.z, giro: 0, nariz: 0, tomba: 0, v: 0 }); aviao.motor = 0;
  const escada = escadaDoAviao(); w.add(w.place(escada, PORTA_DO_AVIAO.x, 0, PORTA_DO_AVIAO.z)); w.blockBox((PORTA_DO_AVIAO.x + PE_DA_ESCADA.x) / 2 - 0.2, PE_DA_ESCADA.z, (PE_DA_ESCADA.x - PORTA_DO_AVIAO.x) / 2 - 0.2, 0.8);
  // ---- a Esteira, com as malas nos cestos
  const E = L.esteira, esteira = new QuatroPatas({ minX: -16, maxX: -4, minZ: -6, maxZ: 8 }, FICHA_DA_BURRINHA); w.add(esteira.group); esteira.entrarEmServico(); esteira.group.position.set(E.x + E.r, 0, E.z); let roda = 1.2, parada = 0;
  const nosCestos = (['ari', 'renan'] as const).map((q, i) => { const m = fundir(mala(q)); m.scale.setScalar(0.62); m.position.set(0, 0.02, 0); m.rotation.set(-0.12, i ? -0.2 : 0.2, i ? -0.1 : 0.1); esteira.cestos[i].add(m); return m; });
  // ---- as cabritas, a biruta e o táxi
  const pasto = { minX: L.pasto.x0, maxX: L.pasto.x1, minZ: L.pasto.z0, maxZ: L.pasto.z1 }, cabritas = FICHAS_DAS_CABRITAS.map((f) => { const c = new QuatroPatas(pasto, f); w.add(c.group); c.aoSoar = () => { if (!g0.emDialogo()) g0.som('balido'); }; return c; });
  const biruta = new BirutaDeMeia(); w.add(w.place(biruta.group, L.biruta.x, 0, L.biruta.z)); w.blockCircle(L.biruta.x, L.biruta.z, 0.34);
  const taxi = new Taxi(); taxi.comMalas(false); w.add(w.place(taxi.group, L.taxi.x, 0, L.taxi.z, L.taxi.giro)); w.blockBox(L.taxi.x, L.taxi.z, 2.3, 0.95);
  const caramelo = dePosto<Caramelo>(w, 'caramelo', L.malas.x, L.malas.z, 0.35), ele = new EmCena(caramelo, t); caramelo.vestir('malas', true); const malas = new MalasNaMao(w), POSTO_DO_TAXI = { x: 5.95, z: 8.45, giro: 0.5 };
  const postoDele = (): 'malas' | 'taxi' => (g0.playerPosition().x < 0.2 ? 'malas' : 'taxi');

  const campo: Campo = {
    caramelo, esteira, cabritas, biruta, taxi, aviao, escada, malas, aviaoNaTela: null, escadaNaTela: null, solta: true, cestosCheios: null,
    acomodar(jaLa = false) { const q = postoDele(); if (jaLa && q === 'malas') { caramelo.tarefa = 'esperar'; caramelo.encarar(L.malas.x + 1.5, L.malas.z + 5); return; } caramelo.vestir(q, true); if (q === 'malas') ele.por(L.malas.x, L.malas.z, 0.35); else ele.por(POSTO_DO_TAXI.x, POSTO_DO_TAXI.z, POSTO_DO_TAXI.giro); },
    pararEsteira(em) { if (em === null) { parada = 0; return; } roda = em; parada = Infinity; esteira.group.position.set(E.x + Math.sin(em) * E.r, 0, E.z + Math.cos(em) * E.r); esteira.group.rotation.y = em + Math.PI / 2; esteira.seguir(esteira.x, esteira.z); },
    update(dt) {
      if (primeiro) { primeiro = false; comecar(); } voos.update(dt); biruta.update(dt); taxi.update(dt, 0); for (const c of cabritas) { c.update(dt); if (campo.solta && c.tarefa !== 'alerta') c.tarefa = c.estado === 'andando' ? 'solto' : 'pastar'; }
      parada = Math.max(0, parada - dt); if (!parada) { roda += dt * 0.42 / E.r; esteira.seguir(E.x + Math.sin(roda + 0.35) * E.r, E.z + Math.cos(roda + 0.35) * E.r, 0.5); } esteira.update(dt);
      const la = g0.flag(LA_NO_DESTINO); aviao.group.visible = campo.aviaoNaTela ?? la; escada.visible = campo.escadaNaTela ?? la; const pt = campo.aviaoNaTela === null ? aviao.group.getObjectByName('porta-aberta') : null; if (pt) pt.visible = true; const q = g0.playerPosition(), longe = Math.hypot(aviao.pose.x + 6 - q.x, aviao.pose.z - q.z); aviao.update(dt, 1 - Math.min(1, Math.max(0, (longe - 22) / 10))); for (const m of nosCestos) m.visible = campo.cestosCheios ?? g0.flag(MALAS_DESPACHADAS);
      subir.enabled = la && campo.aviaoNaTela === null; naEsteira.moveTo(esteira.x, esteira.z); const tem = g0.flag(MALAS_DESPACHADAS); if (tem !== comMala) { comMala = tem; naEsteira.label = tem ? 'Pegar as malas na Esteira' : 'Fazer carinho na Esteira'; naEsteira.icon = tem ? '🧳' : '🫏'; }
      let perto = cabritas[0]; for (const c of cabritas) if (Math.hypot(c.x - q.x, c.z - q.z) < Math.hypot(perto.x - q.x, perto.z - q.z)) perto = c; naCabrita.moveTo(perto.x, perto.z); daVez = perto; naCabrita.label = `Fazer carinho ${{ 'cabrita-nata': 'na Nata', 'cabrita-canela': 'na Canela' }[perto.ficha.etiqueta] ?? 'na Carvão'}`;
      ate -= dt; if (ate <= 0) { ate = 9 + Math.random() * 14; if (!g0.emDialogo()) g0.som('passarinho'); }
    },
  };
  const voos = voosDoCampo(w, { t, cam, torre, campo, ele }); let primeiro = true, comMala: boolean | null = null, daVez = cabritas[0], ate = 5;
  /** quem chega voando vê o pouso; quem vem de dentro, ou de táxi, encontra o Caramelo de posto */
  const comecar = (): void => { if (g0.flag(VOANDO)) { void voos.chegar(g0, !g0.flag(CHEGARAM_NA_CIDADEZINHA)); return; } campo.acomodar(); };

  // ================================================================== a Esteira
  const deLado = (tomada: Tomada): Tomada => ({ ...tomada, fixa: true });
  const pararEsteira = async (g: GameAPI, corpo: () => Promise<void>): Promise<void> => {
    g.lockPlayer(true); parada = 999; esteira.pararDeEncarar(); esteira.seguir(esteira.x, esteira.z); await t.esperar(0.25); const f = esteira.group.rotation.y, u = { x: Math.sin(f), z: Math.cos(f) }, n = { x: u.z, z: -u.x }, q = g.playerPosition(), s = (q.x - esteira.x) * n.x + (q.z - esteira.z) * n.z >= 0 ? 1 : -1, em = (a: number, b: number, y = 0): THREE.Vector3 => V(esteira.x + u.x * a + n.x * b * s, y, esteira.z + u.z * a + n.z * b * s);
    const a = em(0.42, 0.86), b = em(-0.42, 0.98), o = em(0.45, 0); g.releasePlayer(a.x, a.z, Math.atan2(o.x - a.x, o.z - a.z)); g.releaseCompanion(b.x, b.z, Math.atan2(o.x - b.x, o.z - b.z)); g.lockPlayer(true); g.holdCompanion(o.x, o.z); await cam.ir(deLado({ de: em(2.85, -0.35, 1.6), para: em(0.1, 0.42, 0.78), fov: 46, fovEmPe: 60 }), 1.1); try { await corpo(); } finally { esteira.tarefa = 'solto'; await cam.voltar(); parada = 0.01; g.freeCompanion(); g.lockPlayer(false); }
  };
  const CARINHO: ReadonlyArray<readonly Fala[]> = [[[A, 'Oi, dona Esteira. Trabalhou bem hoje?'], [R, 'Duas malas em trinta e tantos anos. Está cansada.']], [[R, 'Ela fechou o olho.'], [A, 'Não para, Renan. Se parar ela anda.']], [[A, 'No outro aeroporto a esteira não tinha orelha.'], [R, 'Defeito de fábrica.']]]; let carinhos = 0;
  const naEsteira = w.interact({
    id: 'aeroportinho:esteira', x: E.x, z: E.z, radius: 1.35, label: 'Pegar as malas na Esteira', icon: '🧳', priority: 1, highlight: esteira.group,
    onInteract: async (g) => {
      if (!g.flag(MALAS_DESPACHADAS)) { await pararEsteira(g, async () => { esteira.receberCarinho(); g.som('coracao'); await conversa(g, CARINHO[carinhos++ % CARINHO.length]); if (carinhos % 2) { esteira.tarefa = 'zurrar'; g.som('zurro'); await t.esperar(1.2); } }); return; }
      await pararEsteira(g, async () => {
        await conversa(g, [[R, 'Com licença, dona Esteira.'], [A, 'Ela tá me olhando.']]); esteira.tarefa = 'zurrar'; g.som('zurro'); await t.esperar(1.3); esteira.tarefa = 'solto'; await conversa(g, [[A, 'Ela NÃO quer dar a minha mala.'], [R, 'Ela gostou da tua mala. Todo mundo gosta da tua mala.']]);
        await ele.falas(g, [[C, 'Tem que pedir “por favor”! E coçar a orelha! Faz parte do sistema!', 'apontar']]); await conversa(g, [[A, 'Por favor, dona Esteira.']]); esteira.receberCarinho(); g.som('coracao'); await t.esperar(1.4); g.setFlag(MALAS_DESPACHADAS, false); malas.pegar(); g.som('pegar'); await conversa(g, [[A, 'Obrigado! …Ela piscou pra mim.'], [R, 'Atendimento personalizado.']]); caramelo.tarefa = 'esperar';
        g.unlock({ id: 'viagem-esteira', title: 'A Esteira', place: LUGAR, note: 'Anda em círculos, leva as malas e só entrega com “por favor” e coçada na orelha.', icon: '🫏' });
      });
    },
  });

  // ================================================================== as cabritas, a biruta, o sino, a balança
  const FALAS_DA_CABRITA: Readonly<Record<string, ReadonlyArray<readonly Fala[]>>> = { 'cabrita-nata': [[[A, 'Nata, você é uma nuvem com perna.'], [R, 'E está comendo a tua manga.']], [[R, 'Essa é a simpática.'], [A, 'Ela é a relações públicas.']]], 'cabrita-canela': [[[A, 'A Canela encostou a cabeça em mim.'], [R, 'Isso é uma cabeçada, bebito.'], [A, 'É um carinho com impulso.']], [[R, 'Ela pulou de alegria.'], [A, 'Eu também pulo.']]], 'cabrita-carvao': [[[A, 'Oi, Carvão.'], [R, 'Ela não vai sair do lugar por você.'], [A, 'Nem por um avião ela saiu.'], [R, 'Respeito.']], [[A, 'A Carvão deixou eu encostar um dedo.'], [R, 'Um dedo já é um título.']]] }, vezes: Record<string, number> = {};
  const naCabrita = w.interact({ id: 'aeroportinho:cabrita', x: -11, z: 0, radius: 1.05, label: 'Fazer carinho na Nata', icon: '🐐', onInteract: async (g) => { const c = daVez, id = c.ficha.etiqueta, n = vezes[id] ?? 0; vezes[id] = n + 1; c.receberCarinho(); g.som('balido'); g.som('coracao'); await conversa(g, FALAS_DA_CABRITA[id][n % 2]); c.pular(); } });
  const ver = (id: string, x: number, z: number, raio: number, label: string, icon: string, tomada: Tomada, rodas: ReadonlyArray<readonly Fala[]>, antes?: (g: GameAPI, vez: number) => Promise<void>): void => { let n = 0; w.interact({ id: `aeroportinho:${id}`, x, z, radius: raio, label, icon, onInteract: async (g) => { g.lockPlayer(true); if (id === 'balanca') { g.releasePlayer(-2.6, 4.35, 0.75); g.releaseCompanion(-0.9, 4.35, -0.75); g.lockPlayer(true); g.holdCompanion(-5.4, 9.2); } await cam.ir(tomada, 1.2); const v = n++; await antes?.(g, v); await conversa(g, rodas[v % rodas.length]); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); } }); };
  ver('biruta', L.biruta.x + 0.7, L.biruta.z - 0.75, 0.95, 'Olhar a biruta', '🧦', { de: V(-8.6, 2.9, 10.6), para: V(-11.7, 3.7, 6.7), fov: 46, fovEmPe: 60, fixa: true }, [[[A, 'Renan, isso é uma MEIA.'], [R, 'É uma biruta. Mostra pra onde vai o vento.'], [A, 'É uma meia. Tem calcanhar.'], [R, '…Tem calcanhar.']], [[A, 'De quem será o pé?'], [R, 'De alguém que já perdeu a esperança.']]]);
  const chamarCabritas = async (g: GameAPI): Promise<void> => { g.som('sino'); torre.tocar(); await t.esperar(1.2); };
  ver('sino', L.torre.x + 1.05, L.torre.z + 1.95, 0.85, 'Puxar o sino da torre', '🔔', { de: V(14.6, 2.1, 7.6), para: V(10.6, 3.0, 1.2), fov: 52, fovEmPe: 70, fixa: true }, [[[A, 'Fez TÉIM!'], [C, '(lá longe) TEM AVIÃO?'], [R, 'NÃO!'], [C, '(lá longe) TÁ BOM!']], [[C, '(lá longe) E AGORA?'], [A, 'TAMBÉM NÃO!'], [C, '(lá longe) EU ESPERO!']]], chamarCabritas);
  ver('balanca', -1.75, 4.55, 0.8, 'Subir na balança', '⚖️', { de: V(-1.65, 1.6, 7.0), deEmPe: V(-1.7, 2.0, 8.5), para: V(-1.75, 0.98, 3.7), fov: 42, fovEmPe: 58, fixa: true }, [[[A, 'Ela só marca “leve”, “pesada” e “saudade”.'], [R, 'E deu o quê?'], [A, '…Saudade.'], [R, 'De casa?'], [A, 'Do Pelusa.']], [[R, 'Agora os dois juntos.'], [A, 'Continua “saudade”.'], [R, 'Então é a balança que está com saudade.']]]);
  sentarAqui(w, { id: 'aeroportinho:banco', x: 1.0, z: 3.5, rot: 0, assento: 0.475, meia: 0.42, raio: 0.95, frente: 1.05, label: 'Sentar no banco', icon: '🪑', falas: [[R, 'Escuta.'], [A, 'Não tem barulho nenhum.'], [A, 'Tem cheiro de café e de terra.'], [R, 'É a melhor sala de embarque que eu já vi.'], [A, '“Aeroporto Internacional. Veio um voo de Portugal em 1987.”'], [R, 'Até eu poria na placa.']] });

  // ================================================================== o avião de volta
  const subir = w.interact({ id: 'aeroportinho:subir', x: PE_DA_ESCADA.x + 0.5, z: PE_DA_ESCADA.z, radius: 1.15, label: 'Subir no avião', icon: '✈️', onInteract: async (g) => { if (await g.ask('A escada range um pouquinho. Voltar pro aeroporto grande?', ['Voltar', 'Ficar mais um pouco']) !== 0) return; if (postoDele() === 'malas') await conversa(g, [[A, 'Já?'], [R, 'A gente volta. Agora a gente sabe onde fica.']]); await voos.partir(g); } });

  // ================================================================== o Caramelo de posto, e o táxi
  const PAPO: Record<'malas' | 'taxi', ReadonlyArray<readonly Passo[]>> = {
    malas: [[[C, 'Eu cuido das malas, da esteira e da Esteira.', 'orgulho'], [R, 'E a pista?'], [C, 'Primo.', 'esperar']], [[A, 'Quantos primos você tem?'], [C, 'Depende do movimento.', 'procurar']], [[C, 'O terminal é aquela porta azul. Tem café. Fala com o meu primo.', 'apontar'], [A, 'Eu já amo todos.']]],
    taxi: [[[C, 'Táxi? Táxi! Táxi.', 'acenar'], [R, 'Tem fila?'], [C, 'Vocês são a fila.', 'orgulho']], [[A, 'Esse carro é lindo.'], [C, 'Foi do Seu Joaquim. Ele deixou pra eu cuidar “só até amanhã”.', 'esperar'], [R, 'Quando foi isso?'], [C, 'Mil novecentos e oitenta e sete.', 'procurar']], [[C, 'O sino tocou? Eu ouvi um sino.', 'procurar'], [A, 'Não foi ninguém.'], [C, 'Se for avião, é o meu primo. Se for bolo, sou eu.', 'cochichar']]],
  }; let papos = 0;
  const falar = w.interact({ id: 'aeroportinho:caramelo', x: L.malas.x, z: L.malas.z, radius: 1.2, label: 'Falar com o Caramelo', icon: '🐕', highlight: caramelo.group, onInteract: async (g) => { const q = postoDele(), P0 = q === 'malas' ? { ...L.malas, giro: 0.35 } : POSTO_DO_TAXI; await prosaDePerto(g, cam, { bicho: caramelo, x: P0.x, z: P0.z, rosto: 0.98, giro: P0.giro, frente: q === 'malas' ? 0.9 : -0.9, longe: 1.1, lado: q === 'malas' ? -1 : 1 }, async () => { await ele.falas(g, PAPO[q][papos++ % 3]); }); caramelo.tarefa = 'esperar'; } });
  w.onUpdate(() => falar.moveTo(caramelo.x, caramelo.z));
  const pegarOTaxi = async (g: GameAPI): Promise<void> => {
    if (g.flag(MALAS_DESPACHADAS)) { await conversa(g, [[A, 'Renan! As malas!'], [R, 'Estão com a Esteira, lá no campo.']]); return; }
    if (await g.ask('O táxi está livre. Pra onde?', [`${RESORT.artigo === 'a' ? 'Pra' : 'Pro'} ${NOME_DO_RESORT}`, 'Ainda não']) !== 0) return; g.lockPlayer(true); falar.enabled = false; const primeira = !g.flag(JA_FORAM_DE_TAXI), X = L.taxi.x, Z = L.taxi.z;
    g.releasePlayer(X - 0.35, Z - 1.78, 2.45); g.releaseCompanion(X - 1.2, Z - 1.68, 2.3); g.lockPlayer(true); g.holdCompanion(X + 1.0, Z - 3.6); caramelo.vestir('taxi', true); ele.por(X + 0.85, Z - 1.62, -2.6, 'esperar');
    await cam.ir({ de: V(X + 1.7, 1.7, Z - 4.6), deEmPe: V(X + 2.5, 2.05, Z - 6.2), para: V(X - 0.2, 0.95, Z - 1.2), fov: 48, fovEmPe: 66, fixa: true }, 1.2);
    if (primeira) await ele.falas(g, [[R, 'Você também é primo?'], [C, 'Eu? Não.', 'esperar'], [C, '…Sou.', 'procurar'], [C, 'Pra onde, meus queridos?', 'orgulho'], [A, 'Pros chalés do rio!'], [C, 'Conheço! É o único lugar que eu conheço.', 'apontar']]); else await ele.falas(g, [[C, 'Chalés? Já tô com o caminho na cabeça. Só cabe esse.', 'orgulho']]);
    caramelo.tarefa = 'servir'; malas.soltar('ari').visible = false; malas.soltar('renan').visible = false; g.som('batidaDoCarrinho'); taxi.tranco(0.6); taxi.comMalas(true); await t.esperar(0.6); await ele.falas(g, [[C, 'Pode entrar! A porta abre se puxar pra cima e pra trás e pedir.', 'continencia']]); g.som('portaDoBebito'); await g.escurecerTela(true); g.setFlag(TAXI_DE_VOLTA, false); g.setCameraOmbro(null); g.goTo(CENA_DO_TAXI);
  };
  w.interact({ id: 'aeroportinho:taxi', x: L.taxi.x - 0.2, z: L.taxi.z - 1.5, radius: 1.35, label: 'Pegar o táxi', icon: '🚕', highlight: taxi.group, priority: 1, onInteract: pegarOTaxi });
  return campo;
}
