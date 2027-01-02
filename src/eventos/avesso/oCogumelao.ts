import * as THREE from 'three';
import type { SomNome } from '../../audio/efeitos';
import { misturar, pose, type PoseLivre } from '../../characters/poseLivre';
import { raiosDeLuz } from '../../core/materials';
import type { GameAPI } from '../../core/types';
import type { Cogumelinhos } from '../../entities/bichos/avesso/Cogumelinhos';
import type { OQueEspirrou } from '../../minigames/cogumelao';
import { PALETTE as P } from '../../palette';
import { Pressa, cartaoDaSorte, clarao, mostrarKoisinhas } from '../../ui/cartaoDaSorte';
import { COGUMELAO, Cogumelao, penaDeCocega, type CorDaPinta } from '../../world/avesso/cogumelao';
import { koisinha } from '../../world/avesso/koisinha';
import { BolotaDaVez, RAIO_DA_BOLOTA } from '../../world/chales/bolotas';
import { chaveiro } from '../../world/chaveiros';
import { chaveiroPorId, grauDe, type FiguraDoChaveiro, type RaridadeDoChaveiro } from '../../world/chaveirosData';
import { GritoNoAr } from '../../world/natal/faixaDaTorcida';
import { Particulas } from '../../world/particulas';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, CameraDePerto, R, conversa, relogio, ritmoDoAeroporto, suave, type Fala, type Tomada } from '../aeroporto/ajudantes';

/**
 * A CÓCEGA NO COGUMELÃO (`docs/O-AVESSO.md`, §11): do lado de lá não há roda d'água; há um cogumelo de três metros que dorme sentado.
 *
 * Uma KOISINHA na mão dele, uma cócega de pena no nariz, e ele começa: "a… a… A…". As pintas do chapéu acendem e dizem o que vem
 * (azuis, roxas, ou abrem os olhos). Aí ele para. "Passou." Volta a dormir. E ENTÃO espirra: o vento joga os dois para trás de
 * cabelo em pé, a touca voa, e uma bolota preta cai do céu de ponta-cabeça e abre por baixo.
 *
 * O que saiu já está no save antes da primeira tomada. Ninguém aperta nada na hora certa; segurar o E (ou o dedo) apressa, e PULAR vai
 * direto para a bolota. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export const LUGAR_DO_COGUMELAO = { x: 4.1, z: -6.1, giro: 0.74 } as const;
export const CONHECEU_O_COGUMELAO = 'avesso:cogumelao';
/** o que o teste lê e força */
export const depuracaoDoCogumelao = { marcos: [] as string[], marco: '', forcar: null as OQueEspirrou | null, cocega: false };

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), lerp = THREE.MathUtils.lerp;
const L = LUGAR_DO_COGUMELAO, COS = Math.cos(L.giro), SEN = Math.sin(L.giro);
/** do quadro dele para o mundo */
const no = (x: number, y: number, z: number): THREE.Vector3 => v(L.x + COS * x + SEN * z, y, L.z - SEN * x + COS * z);
const tomada = (de: readonly [number, number, number], para: readonly [number, number, number], fov: number, fovEmPe: number, fixa = false): Tomada => ({ de: no(...de), para: no(...para), fov, fovEmPe, fixa });
/** onde cada um fica: quem dá a moeda, quem faz a cócega, e até onde o espirro joga os dois */
const PAGA = { x: 1.36, z: 1.78 }, COCA = { x: -1.14, z: 1.42 }, VOOU_J = { x: 1.25, z: 3.35 }, VOOU_P = { x: -1.3, z: 3.2 };
const T = {
  chega: tomada([2.9, 2.2, 5.6], [0, 1.35, 0.4], 46, 60), mao: tomada([-0.35, 1.95, 4.3], [0.72, 0.98, 1.1], 42, 54), nariz: tomada([0.95, 1.5, 3.25], [-0.3, 1.18, 0.85], 44, 56),
  sobe: tomada([0.5, 3.2, 5.0], [0, 1.75, 0.3], 48, 62), passou: tomada([-0.4, 1.55, 4.3], [0, 1.3, 0.4], 46, 58), espirro: tomada([0.15, 1.95, 7.3], [0, 1.55, 1.2], 50, 64), ceu: tomada([1.9, 1.15, 6.4], [-0.5, 2.5, 2.4], 54, 68), premio: tomada([0.3, 2.0, 5.9], [0, 1.22, 3.0], 46, 60),
} as const;
const PARADO = pose({}), ESTICA = pose({ bracoD: { frente: 1.5, abre: -0.04 }, tronco: { frente: 0.12 }, cabeca: { frente: 0.06 } }), ASSISTE = pose({ cabeca: { frente: -0.08 }, bracoE: { frente: 0.9, abre: -0.3 }, bracoD: { frente: 0.9, abre: -0.3 } });
const COCEGA = (k: number): PoseLivre => pose({ bracoD: { frente: 1.52 + 0.16 * Math.sin(k), abre: -0.06 + 0.1 * Math.cos(k * 0.5) }, tronco: { frente: 0.13 }, cabeca: { frente: -0.02, lado: 0.06 * Math.sin(k * 0.5) } });
const AFASTA = pose({ bracoE: { frente: 1.2, abre: 0.3 }, bracoD: { frente: 1.2, abre: 0.3 }, tronco: { frente: -0.16 }, cabeca: { frente: -0.2 } }), VENTO = pose({ bracoE: { frente: 1.85, abre: 0.5 }, bracoD: { frente: 1.85, abre: 0.5 }, tronco: { frente: -0.42 }, cabeca: { frente: -0.28 }, pernaE: { frente: 0.5 }, pernaD: { frente: 0.28 }, olhos: 1 });
const TONTO = pose({ bracoE: { abre: 0.5 }, bracoD: { abre: 0.5 }, tronco: { frente: 0.1 } }), PRO_CEU = pose({ cabeca: { frente: -0.34 }, bracoE: { frente: 0.4, abre: 0.12 }, bracoD: { frente: 0.4, abre: 0.12 } }), UAU = pose({ cabeca: { frente: -0.08 }, tronco: { frente: -0.05 }, bracoE: { frente: 2.4, abre: 0.42 }, bracoD: { frente: 2.4, abre: 0.42 } }), SEGURA = pose({ bracoE: { frente: 0.75, abre: 0.02 }, bracoD: { frente: 0.75, abre: 0.02 } });
const LUZ: Record<RaridadeDoChaveiro, number> = { comum: P.pintaAzul, rara: P.pintaRoxa, dourada: P.pintaRoxa, secreta: P.pintaFinal };
const METAL: Record<RaridadeDoChaveiro, number> = { comum: P.esqMetal, rara: P.esqMetalRoxo, dourada: P.esqMetalRoxo, secreta: P.esqMetalFinal };

/** o que os dois dizem na primeira vez de cada um */
const FESTAS: Partial<Record<FiguraDoChaveiro, readonly Fala[]>> = {
  'pibble-cubo': [[A, 'O Pibble ficou quadrado.'], [R, 'Dá pra empilhar.']], 'casquinha-pra-cima': [[R, 'O sorvete derrete pra cima.'], [A, 'Então não suja a mão.'], [R, 'Suja o teto.']], 'frisbee-quadrado': [[A, 'Quadrado?'], [R, 'Deve ir, mas não volta.']],
  'bebito-de-roda-quadrada': [[R, 'O Bebito!'], [A, 'Roda quadrada não fura.'], [R, 'Nem anda.']], 'seven-six': [[A, 'Seven six.'], [R, 'Não. Não tem graça ao contrário.'], [A, 'Tem sim.']], 'drooling-capy': [[A, 'A DROOLING CAPY!'], [R, 'Ela tá babando.'], [A, 'É por isso que é ela.']],
  'cogumelo-com-joelho': [[R, 'Tem joelho.'], [A, 'Todo mundo devia ter.']], bunni: [[A, 'A BUNNI!'], [R, 'Olha a cara dela.'], [A, 'Ela tá ótima.']], 'patinho-de-ponta-cabeca': [[A, 'Ele tá mergulhando pra cima.'], [R, 'Deixa ele.']], 'xicara-quente': [[R, 'Ainda tá quente.'], [A, 'Quem fez?'], [R, '…']],
  'abobora-envergonhada': [[A, 'Que foi, abobrinha?'], [R, 'Não olha que piora.']], 'chave-de-nada': [[R, 'Abre o quê?'], [A, 'Nada.'], [R, 'Tentou?'], [A, 'Tentei em nada. Abriu.']], 'peixe-de-sapato': [[A, 'Peixe de sapato.'], [R, 'Social, ainda.'], [A, 'Ele tem uma reunião.']], 'unicornio-de-capivara': [[A, 'É o unicórnio que tá de capivara!'], [R, 'Faz mais sentido assim.']],
  'cinnamoroll-de-costas': [[A, 'Cinnamoroll?'], [R, 'Ele não vira.'], [A, 'Eu espero.']], 'gina-sem-pescoco': [[R, 'Cadê o pescoço?'], [A, 'Não conta pra Gina.']], 'raquete-de-boina': [[A, 'O Jean-Luc ia querer.'], [R, 'O Jean-Luc não pode saber.']], 'drooling-capy-bobo': [[A, 'De bobo da corte!'], [R, 'E babando no uniforme.']], 'bunni-rainha': [[A, 'Majestade.'], [R, 'Faz reverência.'], [A, 'Já fiz.']],
  orelhona: [[R, 'É um orelhão.'], [A, 'É uma orelha GRANDE com telefone.'], [R, 'Foi o que eu falei.']], koisa: [[A, 'O que é isso?'], [R, 'É uma koisa.'], [A, 'Que coisa?'], [R, 'Com K.']], cadeira: [[R, '…'], [A, 'É uma cadeira.'], [R, 'Não faz nada?'], [A, 'É uma cadeira.'], [R, 'É o melhor de todos.']], nada: [[A, 'Veio vazio.'], [R, 'Não. Tá escrito aqui: "nada".'], [A, 'Ah. Então veio certo.']],
  'nos-dois-trocados': [[A, 'Somos nós!'], [R, 'Meu cabelo tá em você.'], [A, 'O seu ficou melhor em mim.'], [R, 'Ei.']],
};
class Pulou extends Error {}

export function oCogumelaoNoAvesso(w: WorldBuilder, o: { turma: Cogumelinhos; piso: (x: number, z: number) => number }): { update(dt: number): void; cogumelao: Cogumelao } {
  const g0 = w.game, { turma } = o, cog = new Cogumelao(); w.add(w.place(cog.group, L.x, 0, L.z, L.giro));
  { const c = no(0, 0, 0), p = no(0, 0, 1.38); w.blockCircle(c.x, c.z, COGUMELAO.corpo + 0.05); w.blockBox(p.x, p.z, 0.74, 0.66, -L.giro); }
  /** na cócega, a ponta da pena fica NO NARIZ, e a mão escorrega um pouco pelo cabo (de um quadro para o outro o braço anda) */
  let mirando = false, mexe = 0; const PONTA = v(0.1, 0.78, 0.03), RUMO = PONTA.clone().normalize(), alvo = v(0, 0, 0), giroDaMao = new THREE.Quaternion();
  const mirarAPena = (dt: number): void => {
    const mao = pena.parent; if (!mirando || !mao || mao === w.root) return; mexe += dt * 15; cog.group.localToWorld(alvo.set(Math.sin(mexe * 0.5) * 0.05, 1.02 + Math.sin(mexe) * 0.035, 1.02)); mao.updateWorldMatrix(true, false); mao.worldToLocal(alvo); alvo.sub(pena.position.set(0, -0.05, 0.02)); const l = alvo.length() || 1; alvo.divideScalar(l); pena.quaternion.copy(giroDaMao.setFromUnitVectors(RUMO, alvo)); pena.position.addScaledVector(alvo, THREE.MathUtils.clamp(l - PONTA.length(), -0.45, 0.1));
  };
  let pressa: Pressa | null = null; const vezes = (): number => pressa?.vezes ?? 1, som = (n: SomNome, qual?: number): void => { if (!pressa?.pulando) g0.som(n, qual); };
  const t = relogio(w, vezes), cam = new CameraDePerto(g0, t), po = new Particulas(170, 0.3, 1, 5), grito = new GritoNoAr(P.pintaRoxa), gritoB = new GritoNoAr(P.gritoContorno); po.malha.userData.semSombra = true; w.root.add(po.malha, grito.sprite, gritoB.sprite);
  const bolota = new BolotaDaVez(), moeda = koisinha(0.13), pena = penaDeCocega(), fincada = penaDeCocega(); bolota.group.scale.setScalar(1.3); w.root.add(bolota.group); { const q = no(-1.5, 0, 0.55); fincada.position.copy(q).setY(0.1); fincada.rotation.set(0.1, L.giro, 0.22); w.add(fincada); }
  const raios = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), raiosDeLuz(0xffffff)); raios.visible = false; raios.renderOrder = 6; raios.userData.semSombra = true; w.root.add(raios);
  cog.aoRoncar = () => { const p = g0.playerPosition(); if (!emCena && Math.hypot(p.x - L.x, p.z - L.z) < 9 && !g0.emDialogo()) g0.som('roncoDoCogumelao'); };
  let emCena = false;

  // ---------------------------------------------------------------- os dois, cada um numa âncora (o espirro arrasta os dois)
  const ancoras = { jogador: new THREE.Object3D(), parceiro: new THREE.Object3D() }; w.root.add(ancoras.jogador, ancoras.parceiro);
  const poses = { jogador: PARADO as PoseLivre, parceiro: PARADO as PoseLivre }; type Quem = keyof typeof ancoras;
  const posar = (g: GameAPI, q: Quem, p: PoseLivre): void => { poses[q] = p; g.poseLivreNaCena(q, p); };
  const paraAPose = (g: GameAPI, s: number, j: PoseLivre, p: PoseLivre): Promise<void> => { const a = poses.jogador, b = poses.parceiro; return t.durante(s, (k) => { const q = suave(k); posar(g, 'jogador', misturar(a, j, q)); posar(g, 'parceiro', misturar(b, p, q)); }); };
  /** põe alguém num ponto do quadro dele, olhando para outro */
  const por = (q: Quem, x: number, z: number, olhaX: number, olhaZ: number): void => { const p = no(x, 0, z), a = no(olhaX, 0, olhaZ), o3 = ancoras[q]; o3.position.set(p.x, o.piso(p.x, p.z), p.z); o3.rotation.y = Math.atan2(a.x - p.x, a.z - p.z); };
  const noLugar = (): void => { por('jogador', PAGA.x, PAGA.z, 0.55, 0.9); por('parceiro', COCA.x, COCA.z, 0.0, 0.92); };
  const ancorar = (g: GameAPI): void => { noLugar(); g.ridePlayer(ancoras.jogador, v(0, 0, 0), 1, 0); g.rideCompanion(ancoras.parceiro, v(0, 0, 0), 1, 0); posar(g, 'jogador', PARADO); posar(g, 'parceiro', PARADO); };
  const gritar = (s: GritoNoAr, p: THREE.Vector3, texto: string, dura: number, tam = 1): void => { s.sprite.position.copy(p); s.sprite.userData.altura = p.y; s.escalaBase = 0.9 * tam; s.gritar(texto, dura); };
  const soprar = (n: number): void => { for (let i = 0; i < n; i++) { const a = (Math.random() - 0.5) * 1.5, f = 5 + Math.random() * 6, p = no((Math.random() - 0.5) * 0.5, 0.75 + Math.random() * 0.5, 1.1), d = no(Math.sin(a), 0, Math.cos(a)).sub(no(0, 0, 0)); po.emitir({ x: p.x, y: p.y, z: p.z, vx: d.x * f, vy: 0.4 + Math.random() * 2.6, vz: d.z * f, vida: 0.8 + Math.random() * 1.3, tamanho: 0.014 + Math.random() * 0.03, cor: [P.avessoAcesoRosa, P.avessoAceso, P.avessoAcesoAzul, P.cogumelaoMeia][i % 4], gravidade: 1.1, arrasto: 1.9, balanco: 0.4 }); } };
  const brilhar = (p: THREE.Vector3, n: number, cor: number): void => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 1.4 - 0.4, f = 1 + Math.random() * 1.4; po.emitir({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * Math.cos(b) * f, vy: Math.sin(b) * f + 0.5, vz: Math.sin(a) * Math.cos(b) * f, vida: 0.8 + Math.random() * 0.7, tamanho: 0.012 + Math.random() * 0.018, cor: i % 3 ? cor : P.cogumelaoMeia, gravidade: 1.6, arrasto: 1.6 }); } };
  const pairar = no(0, 1.72, 3.05); let mostra: { p: THREE.Group; base: THREE.Vector3; rumo: number; t: number } | null = null;

  // ================================================================== UMA CÓCEGA
  const cocega = async (g: GameAPI, saiu: OQueEspirrou, curta: boolean): Promise<THREE.Group> => {
    const D = depuracaoDoCogumelao, marco = (n: string): void => { D.marco = n; D.marcos.push(n); }; D.cocega = true; D.marcos = [];
    pressa?.soltar(); const daVez = (pressa = new Pressa(curta)), quer = saiu.raridade, cor: CorDaPinta = quer === 'comum' ? 'azul' : quer === 'secreta' ? 'olho' : 'roxa', eu = g.playerId(), par = g.companionId(); let pulou = false;
    const pulo = new Promise<never>((_, larga) => { daVez.aoPular = () => larga(new Pulou()); }); pulo.catch(() => {}); const ate = <X>(q: Promise<X>): Promise<X> => Promise.race([q, pulo]);
    bolota.fechar(); bolota.group.visible = false; bolota.cor(P.bolotaPreta, METAL[quer], 0.1); cog.pressa = 5;
    try {
      // ---------------------------------------------------- 1. a koisinha na mão dele
      marco('moeda'); cam.cortar(T.mao); noLugar(); posar(g, 'parceiro', PARADO); moeda.userData.olho(0); moeda.position.set(0, -0.04, 0.03); moeda.rotation.set(-1.3, 0.4, 0); moeda.scale.setScalar(1); g.segurarNaCena(eu, moeda, 'none'); cog.quer.mao = 1;
      await ate(paraAPose(g, curta ? 0.45 : 0.75, ESTICA, PARADO)); await ate(t.esperar(0.15)); const de = moeda.getWorldPosition(v(0, 0, 0)), palma = cog.palma.getWorldPosition(v(0, 0, 0)); g.segurarNaCena(eu, null); w.root.add(moeda);
      await ate(t.durante(0.42, (k) => { moeda.position.lerpVectors(de, palma, k); moeda.position.y += Math.sin(k * Math.PI) * 0.22; moeda.rotation.set(-Math.PI / 2 * k, k * 6, 0); })); som('koisinha'); cog.palma.add(moeda); moeda.position.set(0, 0, 0.02); moeda.rotation.set(0, 0, 0);
      // (o olho da moeda abre, vê onde foi parar, e a mão fecha)
      await ate(t.durante(0.3, (k) => moeda.userData.olho(suave(k)))); await ate(t.esperar(curta ? 0.15 : 0.5)); cog.quer.mao = 0; void paraAPose(g, 0.4, ASSISTE, poses.parceiro); await ate(t.durante(0.5, (k) => { moeda.scale.setScalar(Math.max(0.001, 1 - suave(k))); })); moeda.removeFromParent();
      // ---------------------------------------------------- 2. a pena no nariz
      marco('pena'); cam.cortar(T.nariz); pena.position.set(0, -0.05, 0.02); pena.rotation.set(Math.PI - 0.42, 0, 0); g.segurarNaCena(par, pena, 'none'); mirando = true; fincada.visible = false; await ate(paraAPose(g, 0.35, ASSISTE, COCEGA(0)));
      cog.quer.coceira = 1; let fez = 0; const cocegar = (s: number): Promise<void> => t.durante(s, (_k, dt) => { const a = fez; fez += dt * 15; posar(g, 'parceiro', COCEGA(fez)); if (Math.floor(fez / 4.2) !== Math.floor(a / 4.2)) som('cocega'); }); await ate(cocegar(curta ? 0.7 : 1.3));
      // ---------------------------------------------------- 3. a… a… A…
      const emPe = innerWidth / innerHeight < 0.8, boca = emPe ? no(0.2, 2.3, 1.3) : no(0.62, 2.0, 1.2), A3: ReadonlyArray<readonly [string, number, number, number]> = [['a…', 0.34, 0.45, 0.3], ['a…', 0.66, 0.65, 0.62], ['AAA…', 1, 0.95, 1]]; cog.pressa = 7;
      for (const [i, [texto, ar, abre, quanto]] of A3.entries()) {
        marco(`a${i + 1}`); if (i === 1) { void cam.ir(T.sobe, curta ? 0.7 : 1.2); void paraAPose(g, 0.5, AFASTA, AFASTA); mirando = false; g.segurarNaCena(par, null); fincada.visible = true; }
        if (i === 2) cog.quer.aperta = 1; cog.quer.ar = ar; cog.quer.boca = abre; som('puxaOAr', i); gritar(grito, i ? (emPe ? no(0.55, 2.45, 1.0) : no(0.9, 2.15, 1.0)) : boca, texto, 0.85 + i * 0.3, 0.8 + i * 0.22);
        // as pintas: azuis primeiro; se for dos mais esquisitos, roxas; se for dos quatro, elas abrem os olhos
        cog.acender(i === 0 || cor === 'azul' ? 'azul' : i === 1 || cor === 'roxa' ? 'roxa' : 'olho', quanto); if (i < 2) { cog.quer.coceira = 1; await ate(i === 0 ? cocegar(curta ? 0.5 : 0.75) : t.esperar(curta ? 0.55 : 0.95)); cog.quer.ar = ar * 0.72; await ate(t.esperar(curta ? 0.08 : 0.2)); } else await ate(t.esperar(curta ? 0.7 : 1.25));
      }
      // ---------------------------------------------------- 4. …e para. "Passou."
      marco('parou'); cog.quer.coceira = 0; await ate(t.esperar(curta ? 0.3 : 0.7)); marco('passou'); cam.cortar(T.passou); cog.pressa = 2.2; Object.assign(cog.quer, { ar: 0, boca: 0.16, aperta: 0 }); cog.acender('dormindo'); som('passou'); gritar(grito, emPe ? no(0.25, 2.2, 1.3) : no(0.95, 1.55, 1.2), 'Passou.', 1.5, 0.8);
      await ate(t.esperar(curta ? 0.7 : 1.1)); void paraAPose(g, 0.5, PARADO, PARADO); if (!curta) { som('roncoDoCogumelao'); void t.durante(0.6, (k) => { ancoras.jogador.rotation.y = lerp(ancoras.jogador.rotation.y, L.giro - Math.PI / 2, k * 0.3); ancoras.parceiro.rotation.y = lerp(ancoras.parceiro.rotation.y, L.giro + Math.PI / 2, k * 0.3); }); await ate(t.esperar(1.5)); } else await ate(t.esperar(0.45));
      // ---------------------------------------------------- 5. ENTÃO ele espirra
      marco('espirro'); cam.cortar(T.espirro); noLugar(); cog.acender(cor); cog.quer.boca = 1; cog.quer.aperta = 1; cog.pressa = 30; cog.espirrar(); cog.perderATouca(); som('espirrao'); soprar(95); gritar(grito, no(0.15, 2.5, 1.6), 'ATCHIM!', 1.6, 2.5); void cam.tremer(0.8, 2.4);
      posar(g, 'jogador', VENTO); posar(g, 'parceiro', VENTO); const pj = ancoras.jogador.position.clone(), pp = ancoras.parceiro.position.clone(), fj = no(VOOU_J.x, 0, VOOU_J.z), fp = no(VOOU_P.x, 0, VOOU_P.z); fj.y = o.piso(fj.x, fj.z); fp.y = o.piso(fp.x, fp.z);
      await ate(t.durante(0.95, (k) => { const q = 1 - Math.pow(1 - k, 2.6), salto = Math.sin(Math.min(1, k * 1.5) * Math.PI) * 0.34; ancoras.jogador.position.lerpVectors(pj, fj, q); ancoras.parceiro.position.lerpVectors(pp, fp, q); ancoras.jogador.position.y += salto; ancoras.parceiro.position.y += salto * 0.8; const c = Math.min(1, k * 6); g.arrepiarCabelo('jogador', c); g.arrepiarCabelo('parceiro', c); if (k > 0.2 && Math.random() < 0.5) soprar(3); }));
      cog.quer.boca = 0.16; cog.pressa = 3; await ate(paraAPose(g, 0.4, TONTO, TONTO)); cog.quer.aperta = 0;
      // ---------------------------------------------------- 6. uma bolota preta cai do céu, de ponta-cabeça
      marco('cai'); cam.cortar(T.ceu); noChao(g); void paraAPose(g, 0.35, PRO_CEU, PRO_CEU); som('apitoDeQueda'); bolota.group.visible = true; const alto = pairar.clone().setY(8.5); bolota.miolo.rotation.set(Math.PI, 0, 0);
      await ate(t.durante(curta ? 1.0 : 1.5, (k) => { const q = 1 - Math.pow(1 - k, 2.4); bolota.group.position.lerpVectors(alto, pairar, q); bolota.miolo.rotation.set(Math.PI, k * 9, Math.sin(k * 11) * 0.3 * (1 - k)); }));
      marco('treme'); void cam.ir(T.premio, 0.9); bolota.group.position.copy(pairar); for (let i = 0; i < (curta ? 2 : 3); i++) { som('bolotaTreme'); await ate(t.durante(0.34, (k) => { const f = Math.sin(k * Math.PI); bolota.miolo.rotation.set(Math.PI + Math.sin(k * 26) * 0.14 * f, 0, Math.sin(k * 31 + 1) * 0.18 * f); bolota.vazar((i + k) / 3, LUZ[quer]); })); await ate(t.esperar(0.16)); }
    } catch (e) {
      if (!(e instanceof Pulou)) throw e;
      pulou = true; clarao(); for (let i = 0; i < 3; i++) await t.esperar(0.01); grito.gritar('', 0.01); g.segurarNaCena(eu, null); g.segurarNaCena(par, null); moeda.removeFromParent(); fincada.visible = true; Object.assign(cog.quer, { ar: 0, boca: 0.16, aperta: 0, coceira: 0, mao: 0 }); cog.acender(cor); if (cog.temTouca) cog.perderATouca();
      cam.cortar(T.premio); por('jogador', VOOU_J.x, VOOU_J.z, 0, 3.05); por('parceiro', VOOU_P.x, VOOU_P.z, 0, 3.05); noChao(g); posar(g, 'jogador', PRO_CEU); posar(g, 'parceiro', PRO_CEU); g.arrepiarCabelo('jogador', 1); g.arrepiarCabelo('parceiro', 1); bolota.group.visible = true; bolota.group.position.copy(pairar); bolota.miolo.rotation.set(Math.PI, 0, 0); bolota.vazar(1, LUZ[quer]); daVez.pulando = false;
    }
    // ---------------------------------------------------- 7. ela abre por baixo: o chapéu despenca, e o chaveiro fica
    marco('abre'); daVez.semBotao(); som('bolotaAbre'); som(quer === 'secreta' ? 'sorteSecreta' : 'sorteEsquisita'); const chao = o.piso(pairar.x, pairar.z), e0 = RAIO_DA_BOLOTA * 1.3, c0 = bolota.chapeu.position.y, cai = (pairar.y - chao) / e0 - 0.4;
    void t.durante(0.95, (k) => { const s = k * 0.95, q = 15 * s * s, y = q < cai ? q : cai - Math.abs(Math.sin((s - Math.sqrt(cai / 15)) * 9)) * 2.2 * Math.exp(-(s - Math.sqrt(cai / 15)) * 5); bolota.chapeu.position.set(q < cai ? 0 : (s - Math.sqrt(cai / 15)) * 5, c0 + y, 0); bolota.chapeu.rotation.set(0, 0, -s * 5); if (k >= 1) bolota.chapeu.visible = false; }); void t.esperar(0.5).then(() => som('bolotaNaPalha'));
    const premio = chaveiro(saiu.id), comprido = (premio.userData.comprido as number) + 0.42, tam = 0.6 / Math.max(0.9, comprido), base = no(0, 1.44, 3.42), nasce = pairar.clone().setY(pairar.y - 0.05), rumo = Math.atan2(T.premio.de.x - base.x, T.premio.de.z - base.z); premio.name = 'premio'; w.root.add(premio); brilhar(nasce, 34, LUZ[quer]);
    const mr = raios.material as THREE.MeshBasicMaterial; mr.color.setHex(LUZ[quer]); raios.visible = true; void t.durante(0.5, (k) => { mr.opacity = 0.5 * suave(k); raios.scale.setScalar(4.2 * (0.4 + 0.6 * suave(k))); });
    void paraAPose(g, 0.25, UAU, UAU).then(() => paraAPose(g, 0.6, SEGURA, SEGURA)); await t.durante(pulou ? 0.55 : 1.1, (k) => { const s = 1 - Math.pow(1 - k, 3); premio.position.lerpVectors(nasce, base, s); premio.scale.setScalar(tam * (0.15 + 0.85 * s) * (1 + Math.sin(k * Math.PI) * 0.12)); premio.rotation.y = rumo - (1 - s) * Math.PI * 5; }); mostra = { p: premio, base, rumo, t: 0 };
    marco('cartao'); pressa.soltar(); pressa = null; const f = chaveiroPorId(saiu.id)!; mostrarKoisinhas(g.avesso().koisinhas); if (saiu.devolveu) g.som('koisinha');
    await cartaoDaSorte({ nome: f.nome, raridade: saiu.raridade, grau: grauDe(f), novo: saiu.novo, vezes: g.quantosChaveiros(saiu.id), moedinhas: 0, repetido: saiu.devolveu ? 'repetido: era o terceiro, e ele devolveu uma koisinha' : `repetido (${saiu.repetidos} de 3; no terceiro ele devolve uma koisinha)` }); D.cocega = false; return premio;
  };
  /** os dois no lugar onde o vento largou, virados para a bolota */
  const noChao = (_g: GameAPI): void => { por('jogador', VOOU_J.x, VOOU_J.z, 0, 2.6); por('parceiro', VOOU_P.x, VOOU_P.z, 0, 2.6); };

  const guardar = async (g: GameAPI, premio: THREE.Group, usa: boolean): Promise<void> => {
    mostra = null; const mr = raios.material as THREE.MeshBasicMaterial, f0 = mr.opacity, de = premio.position.clone(), e = premio.scale.x, para = ancoras.jogador.position.clone(); para.y += usa ? 0.62 : 0.85; const r = premio.rotation.y; g.som('pegar');
    await t.durante(0.55, (k) => { const s = suave(k); premio.position.lerpVectors(de, para, s); premio.position.y += Math.sin(k * Math.PI) * 0.22; premio.scale.setScalar(lerp(e, usa ? 0.12 : 0.02, s)); premio.rotation.y = r + s * 6.283; mr.opacity = f0 * (1 - k); bolota.miolo.scale.setScalar(RAIO_DA_BOLOTA * (1 - s)); }); premio.removeFromParent(); raios.visible = false; bolota.group.visible = false; if (usa) { g.pendurarNaCintura(premio.userData.chaveiro as string); brilhar(para, 14, P.avessoAceso); g.som('moeda'); }
    void t.durante(0.7, (k) => { g.arrepiarCabelo('jogador', 1 - suave(k)); g.arrepiarCabelo('parceiro', 1 - suave(k)); }); cog.acender('dormindo'); cog.porATouca();
  };

  // ================================================================== a da casa: o cogumelinho que se arrepende no meio do caminho
  const daCasa = async (g: GameAPI, primeira: boolean): Promise<void> => {
    if (!g.avesso().doDia) return; const u = turma.todos.find((q) => q.modo === 'vida' && q.fila < 0) ?? turma.todos.find((q) => q.modo === 'vida'); if (!u) { g.pegarKoisinhaDoDia(); mostrarKoisinhas(g.avesso().koisinhas); return; }
    const antes = { x: u.x, z: u.z, giro: u.giro, fila: u.fila }, vem = no(3.1, 0, 2.5), para = no(2.0, 0, 2.15), leva = koisinha(0.11), ir = (q: { x: number; z: number }, vel: number): Promise<void> => new Promise((pronto) => { u.alvo = { x: q.x, z: q.z, v: vel, chegou: pronto }; });
    u.modo = 'cena'; u.fila = -1; u.x = vem.x; u.z = vem.z; u.y = o.piso(u.x, u.z); u.quer = { pe: 1, olho: 1, encara: null }; u.pe = 1; w.root.add(leva); let levando = true; const acompanha = t.durante(60, () => { if (levando) { leva.position.set(u.x, u.y + 0.62 * u.tam + 0.06 + Math.abs(Math.sin(u.passo)) * 0.03 * u.anda, u.z); leva.rotation.y = u.giro; } }); void acompanha;
    cam.cortar(tomada([2.7, 0.95, 4.3], [1.85, 0.62, 1.95], 42, 52)); por('jogador', PAGA.x, PAGA.z, 2.2, 2.3); await ir(para, 1.3); const pj = ancoras.jogador.position; u.quer.encara = Math.atan2(pj.x - u.x, pj.z - u.z); await t.esperar(0.35); void paraAPose(g, 0.4, ESTICA, poses.parceiro); await t.esperar(0.5);
    // estende… puxa de volta… pensa… e deixa
    u.quer.encara = null; await ir(no(2.55, 0, 2.4), 2.2); g.som('cochicho'); u.quer.encara = Math.atan2(pj.x - u.x, pj.z - u.z); if (primeira) { await conversa(g, [[R, 'Ele se arrependeu.'], [A, 'Não olha que ele volta.']]); } else await t.esperar(0.6);
    await ir(para, 1.0); u.quer.encara = Math.atan2(pj.x - u.x, pj.z - u.z); await t.esperar(0.3); levando = false; const de = leva.position.clone(), mao = pj.clone().setY(pj.y + 0.85); g.pegarKoisinhaDoDia(); await t.durante(0.45, (k) => { leva.position.lerpVectors(de, mao, suave(k)); leva.position.y += Math.sin(k * Math.PI) * 0.25; leva.rotation.y += 0.2; leva.scale.setScalar(1 - 0.7 * k); }); leva.removeFromParent(); g.som('koisinha'); mostrarKoisinhas(g.avesso().koisinhas);
    u.quer.encara = null; void ir(vem, 3.0).then(() => { u.modo = 'vida'; u.alvo = null; u.x = antes.x; u.z = antes.z; u.giro = antes.giro; u.fila = -1; u.quer = { pe: 0, olho: 0, encara: null }; u.pe = 0; u.y = o.piso(u.x, u.z); turma.dispersar(); }); await paraAPose(g, 0.4, PARADO, poses.parceiro); noLugar();
  };

  const ponto = no(0.0, 0, 2.65), it = w.interact({ id: 'avesso:cogumelao', x: ponto.x, z: ponto.z, radius: 1.75, label: 'Chegar perto do nariz', icon: '🪶', highlight: cog.group, onInteract: async (g) => {
    const primeira = !g.flag(CONHECEU_O_COGUMELAO); emCena = true; g.lockPlayer(true); ancorar(g); mostrarKoisinhas(g.avesso().koisinhas); await cam.ir(T.chega, 1.4);
    if (primeira) await conversa(g, [[R, 'Aqui era a roda do vovô.'], [A, 'Agora é um cogumelo dormindo.'], [R, 'De touca.'], [A, 'Em cima do chapéu.']]);
    await daCasa(g, primeira); if (primeira) { cam.cortar(T.mao); cog.quer.mao = 1; await t.esperar(0.9); await conversa(g, [[R, 'Olha essa ficha. O coração tá de cabeça pra baixo.'], [A, 'É uma koisinha.'], [R, 'Como você sabe?'], [A, 'Não sei.'], [R, 'Ele abriu a mão. Dormindo.'], [A, 'Então dá pra ele. E me passa aquela pena.'], [R, 'Pena pra quê?'], [A, 'Olha o tamanho desse nariz.']]); g.setFlag(CONHECEU_O_COGUMELAO); }
    let vezesHoje = 0; for (;;) {
      const s = g.avesso(), n = s.koisinhas, op: string[] = []; if (n) op.push(vezesHoje ? `Mais uma cócega (${n})` : 'Dar a koisinha e fazer cócega'); op.push(vezesHoje ? 'Deixar ele dormir' : 'Agora não');
      const q = op[await g.ask(n ? `Vocês têm ${n} ${n === 1 ? 'koisinha' : 'koisinhas'}. Ele está de mão aberta.` : vezesHoje ? 'As koisinhas acabaram. A tina de ponta-cabeça sempre perde algumas.' : 'Ele está de mão aberta, mas vocês estão sem koisinha. A tina de ponta-cabeça sempre perde algumas.', op)]; if (!n || q === op[op.length - 1]) break;
      const saiu = depuracaoDoCogumelao.forcar ?? g.fazerCocega(); if (!saiu) break; const premio = await cocega(g, saiu, s.cocegas > 2), f = chaveiroPorId(saiu.id)!; vezesHoje++; const falas = FESTAS[f.figura]; if (saiu.novo && falas) await conversa(g, falas);
      if (s.cocegas === 0) { await conversa(g, [[R, 'Um chaveiro.'], [A, 'Que não tá no quadro.'], [R, 'Nem pode. Olha isso.']]); g.unlock({ id: 'avesso-cogumelao', title: 'Saúde!', place: '???', note: 'Uma moeda na mão dele, uma pena no nariz, e um cogumelo de três metros espirrou um chaveiro na nossa frente.', icon: '🤧' }); }
      await guardar(g, premio, saiu.novo && await g.ask(`${f.nome}: pendurar na cintura?`, ['Pendurar', 'Só guardar']) === 0); void paraAPose(g, 0.4, PARADO, PARADO); await cam.ir(T.chega, 0.9); noLugar();
    }
    cog.quer.mao = 0; mostrarKoisinhas(null); for (const q of ['jogador', 'parceiro'] as const) { g.poseLivreNaCena(q, null); g.arrepiarCabelo(q, 0); } const a = no(-0.55, 0, 2.75), b = no(0.6, 0, 2.95); g.releasePlayer(a.x, a.z, L.giro); g.releaseCompanion(b.x, b.z, L.giro); g.lockPlayer(true); await cam.voltar(1.2); g.freeCompanion(); g.lockPlayer(false); emCena = false;
  } });
  void it; const eixo = v(0, 0, 1), vira = new THREE.Quaternion(), olho = v(0, 0, 0); let giroDosRaios = 0;
  return {
    cogumelao: cog,
    update(quadro) {
      const dt = quadro * ritmoDoAeroporto.vezes * vezes(); cog.update(dt); mirarAPena(dt); po.update(dt); grito.update(dt); gritoB.update(dt);
      if (mostra) { const m = mostra; m.t += dt; m.p.rotation.y = m.rumo + Math.sin(m.t * 1.25) * 0.4; m.p.position.y = m.base.y + Math.sin(m.t * 1.7) * 0.018; (m.p.userData.bobo as ((t: number) => void) | undefined)?.(m.t); raios.position.copy(m.base).addScaledVector(olho.copy(m.base).sub(cam.vista.de).normalize(), 1.6); raios.position.y -= 0.15; raios.lookAt(cam.vista.de); raios.quaternion.multiply(vira.setFromAxisAngle(eixo, (giroDosRaios += dt * 0.24))); }
    },
  };
}
