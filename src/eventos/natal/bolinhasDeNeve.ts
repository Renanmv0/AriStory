import { Walter } from '../../entities/bichos/Walter';
import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { ABAIXAR, ARREMESSO, MAOS_NO_CHAO, SOLTA_DO_ARREMESSO } from '../../characters/CharacterRig';
import { fofo } from '../../world/natal/papaiNoel';

/*
 * AS BOLINHAS DE NEVE DO DIA DE NATAL (`docs/NATAL.md`, §5.2; o pedido do
 * Renan: "poder pegar bolinhas de neve em qualquer lugar e jogar"). Em
 * qualquer ponto de neve do parque (fora dos caminhos varridos, da praça de
 * pedrinha e da água), quem joga ABAIXA, aperta a neve nas mãos e levanta com
 * a bolinha; o mesmo botão joga. A mira é a do corpo: quem estiver na frente
 * (o par, ou alguém da turma) leva a bolinha — ela persegue o alvo no ar, que
 * a corrida do Flynn não perdoa — e, sem ninguém, ela cai uns passos adiante.
 *
 * ACERTAR O PAR É DECLARAR GUERRA: ele ri, abaixa, faz a dele e devolve (uma
 * vez em quatro ele erra, de raspão). Na primeira troca, a memória. A turma
 * pula, solta o som dela e responde com uma fala curtinha.
 *
 * Tudo anda no relógio do jogo (`w.onUpdate`): o braço, a bolinha soltando da
 * mão e o voo chegam juntos até num celular lento.
 */

/** o que a brincadeira precisa saber do parque */
export interface PecasDaGuerraDeNeve {
  /** onde tem neve de pegar */
  naNeve(x: number, z: number): boolean;
  /** quem da turma pode levar uma bolinha */
  turma: Bicho[];
  /** a brincadeira solta fica de lado enquanto isto for verdade (a guerra no campinho) */
  suspensa?: () => boolean;
}

const MEMORIA = 'natal-2026-guerra-de-neve';
const RAIO = 0.075;
/** até onde a mira alcança, e o meio ângulo do cone na frente de quem joga */
const ALCANCE = 9.5;
const CONE = 0.75;

/** o que cada um da turma diz quando leva uma bolinha (falas minhas, provisórias, até o Renan mandar as dele) */
const REACOES: Record<string, string> = {
  noel: 'Ho, ho, ho! Papai Noel também sabe jogar, viu?',
  flynn: 'Ei! Bolinha de neve não vale ponto!',
  rocco: 'Acertou o lobo errado!',
  luna: 'Ai! Bem no pompom!',
  sol: 'Haha! De novo, de novo!',
  estrella: '…geladinho.',
  gatito: 'Six… seven… que frio!',
  valentina: 'O editorial! Cuidado com o gorro!',
  pietro: 'Senhor! A cauda não, por favor.',
  'tia-liz': '¡Ay, qué frío! Cuidado com o chocolate!',
  girafa: 'Prrrrii! Falta!',
  josefina: 'Opa! Bem no casco.',
  capy: 'Bolinha de neve no salva-vidas? Corajosos!',
  // o Walter não fala, só late (o Renan): o resto é a sacudida de cachorro molhado
  'garcom-canino': 'Au! Au! Auuu!',
  mano: 'Ei! Isso é sorvete de graça!',
  cookie: 'Fuuu! Tromba gelada!',
  'jean-luc': 'Sacré bleu! Ça caille!',
  estella: 'Na minha lã nova, não!',
};
const NOMES: Record<string, string> = {
  noel: 'Noel', flynn: 'Flynn', rocco: 'Rocco', luna: 'Luna', sol: 'Sol', estrella: 'Estrella', gatito: 'Gatito',
  valentina: 'Valentina', pietro: 'Pietro', 'tia-liz': 'Tia Liz', girafa: 'Gina', josefina: 'Josefina', capy: 'Capy',
  'garcom-canino': 'Walter', mano: 'Mano', cookie: 'Cookie', 'jean-luc': 'Jean-Luc', estella: 'Estella',
};
/** "no Noel", "na Gina" */
const ELAS = new Set(['luna', 'sol', 'estrella', 'valentina', 'tia-liz', 'girafa', 'josefina', 'estella']);

/** a bolinha: uma esfera de neve apertada à mão, fofa e meio torta */
export function geometriaDaBolinha(): THREE.BufferGeometry {
  const geo = fofo(new THREE.SphereGeometry(RAIO, 16, 12), RAIO * 0.14, 2.2 / RAIO, 5);
  geo.scale(1, 0.92, 1.04);
  return geo;
}

interface Alvo { tipo: 'par' | 'bicho'; bicho?: Bicho; altura: number; artigo: string }

interface Voo {
  bola: THREE.Mesh;
  de: THREE.Vector3;
  /** para onde ela vai (andando com o alvo) */
  ate: () => THREE.Vector3;
  t: number;
  duracao: number;
  arco: number;
  chegou: () => void;
}

/** os farelos de neve do impacto: um lote só, cada um com a sua velocidade e o seu tempo */
export class Farelos {
  readonly lote: THREE.InstancedMesh;
  private readonly vivos: Array<{ p: THREE.Vector3; v: THREE.Vector3; t: number; s: number }> = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Vector3();
  constructor(private readonly max = 72) {
    this.lote = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), toon(P.flocoDeNeve), max);
    this.lote.name = 'farelos-de-neve';
    this.lote.count = 0;
    this.lote.frustumCulled = false;
    this.lote.userData.semSombra = true;
    this.lote.castShadow = false;
  }
  /** espirra uma bolinha: `n` farelos para cima e para os lados, um pouco para `contra` */
  espirrar(onde: THREE.Vector3, n = 14, contra?: THREE.Vector3): void {
    for (let i = 0; i < n; i++) {
      if (this.vivos.length >= this.max) this.vivos.shift();
      const a = Math.random() * Math.PI * 2, f = 0.8 + Math.random() * 1.6;
      const v = new THREE.Vector3(Math.cos(a) * f, 1.2 + Math.random() * 1.8, Math.sin(a) * f);
      if (contra) v.addScaledVector(contra, -1.2);
      this.vivos.push({ p: onde.clone(), v, t: 0.55 + Math.random() * 0.35, s: RAIO * (0.25 + Math.random() * 0.3) });
    }
  }
  update(dt: number): void {
    let n = 0;
    for (let i = this.vivos.length - 1; i >= 0; i--) {
      const f = this.vivos[i];
      f.t -= dt;
      f.v.y -= 9 * dt;
      f.p.addScaledVector(f.v, dt);
      if (f.p.y < 0.02) { f.p.y = 0.02; f.v.set(0, 0, 0); }
      if (f.t <= 0) { this.vivos.splice(i, 1); continue; }
    }
    for (const f of this.vivos) {
      const s = f.s * Math.min(1, f.t / 0.2);
      this.lote.setMatrixAt(n++, this.m.compose(f.p, this.q, this.e.set(s, s, s)));
    }
    this.lote.count = n;
    this.lote.instanceMatrix.needsUpdate = true;
  }
}

export function montarBolinhasDeNeve(w: WorldBuilder, pecas: PecasDaGuerraDeNeve): void {
  const g0 = w.game;
  const geo = geometriaDaBolinha();
  const mat = toon(P.flocoDeNeve);
  const nova = (): THREE.Mesh => {
    const b = new THREE.Mesh(geo, mat);
    b.name = 'bolinha-de-neve';
    b.castShadow = true;
    return b;
  };
  const farelos = new Farelos();
  w.add(farelos.lote);

  // a altura de cada um da turma (o peito é onde a bolinha acerta)
  const alturas = new Map<Bicho, number>();
  const caixa = new THREE.Box3();
  for (const b of pecas.turma) {
    caixa.setFromObject(b.group);
    alturas.set(b, caixa.isEmpty() ? 1 : caixa.max.y - b.group.position.y);
  }

  // ------------------------------------------------- o relógio do jogo
  let agora = 0;
  const esperas: Array<{ quando: number; pronto: () => void }> = [];
  const esperar = (s: number): Promise<void> => new Promise((pronto) => esperas.push({ quando: agora + s, pronto }));
  const voos: Voo[] = [];
  const pulos: Array<{ b: Bicho; y0: number; t: number }> = [];

  const peitoDoPar = (): THREE.Vector3 => g0.companionPosition().clone().setY(1.05);
  const peitoDoJogador = (): THREE.Vector3 => g0.playerPosition().clone().setY(1.05);
  const peitoDe = (b: Bicho): THREE.Vector3 => b.group.position.clone().setY(b.group.position.y + (alturas.get(b) ?? 1) * 0.6);

  /** joga uma bolinha da mão até `ate`; resolve quando ela chega */
  const voar = (bola: THREE.Mesh, ate: () => THREE.Vector3): Promise<void> => {
    const de = bola.getWorldPosition(new THREE.Vector3());
    w.add(bola);
    bola.position.copy(de);
    const dist = de.distanceTo(ate());
    return new Promise((pronto) => {
      voos.push({ bola, de, ate, t: 0, duracao: THREE.MathUtils.clamp(dist / 10, 0.3, 0.95), arco: 0.25 + dist * 0.07, chegou: pronto });
    });
  };

  /** o pulinho de quem levou a bolinha (a base não mexe no `y`) */
  const pular = (b: Bicho): void => {
    if (pulos.some((p) => p.b === b)) return;
    pulos.push({ b, y0: b.group.position.y, t: 0 });
  };

  // ------------------------------------------------- quem está na mira
  const naMira = (g: GameAPI): Alvo & { ponto: () => THREE.Vector3; nome: string } | null => {
    const eu = g.playerPosition();
    const olho = g.playerFacing();
    let melhor: { alvo: Alvo; ponto: () => THREE.Vector3; nome: string; nota: number } | null = null;
    const avaliar = (x: number, z: number, alvo: Alvo, ponto: () => THREE.Vector3, nome: string): void => {
      const dx = x - eu.x, dz = z - eu.z, d = Math.hypot(dx, dz);
      if (d < 0.6 || d > ALCANCE) return;
      let da = Math.atan2(dx, dz) - olho;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) > CONE) return;
      const nota = d + Math.abs(da) * 4;
      if (!melhor || nota < melhor.nota) melhor = { alvo, ponto, nome, nota };
    };
    const par = g.companionPosition();
    avaliar(par.x, par.z, { tipo: 'par', altura: 1.75, artigo: 'no' }, peitoDoPar, g.companionName());
    for (const b of pecas.turma) {
      if (!b.group.visible || !b.group.parent) continue;
      const etiqueta = b.group.userData.peca as string;
      avaliar(b.group.position.x, b.group.position.z, { tipo: 'bicho', bicho: b, altura: alturas.get(b) ?? 1, artigo: ELAS.has(etiqueta) ? 'na' : 'no' }, () => peitoDe(b), NOMES[etiqueta] ?? 'alguém');
    }
    const m = melhor as { alvo: Alvo; ponto: () => THREE.Vector3; nome: string } | null;
    return m ? { ...m.alvo, ponto: m.ponto, nome: m.nome } : null;
  };

  // ------------------------------------------------- o botão: fazer a bolinha, ou jogar
  let naMao: THREE.Mesh | null = null;
  let ocupado = false;
  let devolvendo = false;
  const botao = w.interact({
    id: 'natal:dia:bolinha-de-neve',
    x: 0, z: 0, radius: 1.2,
    label: 'Fazer bolinha de neve', icon: '❄️',
    // a menor de todas: perto de quem tem conversa, a conversa ganha
    priority: -6,
    onInteract: async (g) => {
      if (ocupado) return;
      ocupado = true;
      try {
        if (!naMao) await fazer(g);
        else await jogar(g);
      } finally {
        ocupado = false;
      }
    },
  });
  botao.enabled = false;

  /** abaixa, aperta a neve e levanta com a bolinha */
  const fazer = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true);
    g.abaixarParaPegar('jogador');
    await esperar(ABAIXAR * MAOS_NO_CHAO);
    g.som('cavar');
    const p = g.playerPosition();
    farelos.espirrar(new THREE.Vector3(p.x + Math.sin(g.playerFacing()) * 0.35, 0.05, p.z + Math.cos(g.playerFacing()) * 0.35), 6);
    naMao = nova();
    g.segurarNaCena(g.playerId(), naMao, 'upright');
    await esperar(ABAIXAR * (1 - MAOS_NO_CHAO));
    g.lockPlayer(false);
    if (!g.flag('natal:dia:bolinha-dica')) {
      g.setFlag('natal:dia:bolinha-dica');
      g.toast('Vire para alguém e aperte de novo para jogar!', '❄️');
    }
  };

  /** vira para o alvo, joga e espera ela chegar */
  const jogar = async (g: GameAPI): Promise<void> => {
    const bola = naMao!;
    const mira = naMira(g);
    const eu = g.playerPosition();
    const f = g.playerFacing();
    const chao = new THREE.Vector3(eu.x + Math.sin(f) * 6, 0.05, eu.z + Math.cos(f) * 6);
    const ponto = mira?.ponto ?? ((): THREE.Vector3 => chao);
    g.lockPlayer(true);
    if (mira) {
      const p = ponto();
      g.mirarJogador({ x: p.x, z: p.z });
      await esperar(0.18);
    }
    g.arremessar('jogador');
    await esperar(ARREMESSO * SOLTA_DO_ARREMESSO);
    g.som('lancar');
    g.segurarNaCena(g.playerId(), null);
    naMao = null;
    const chegou = voar(bola, ponto);
    await esperar(ARREMESSO * (1 - SOLTA_DO_ARREMESSO));
    g.mirarJogador(null);
    g.lockPlayer(false);
    await chegou;
    g.som('ploc');
    const onde = bola.position.clone();
    bola.removeFromParent();
    g.bump('natal.bolinhas');
    if (!mira) {
      farelos.espirrar(onde.setY(0.05), 12);
      return;
    }
    const direcao = onde.clone().sub(eu).setY(0).normalize();
    farelos.espirrar(onde, 16, direcao.negate());
    if (mira.tipo === 'bicho' && mira.bicho) {
      const b = mira.bicho;
      pular(b);
      b.aoSoar?.();
      g.bump('natal.bolinhas.acertos');
      const etiqueta = b.group.userData.peca as string;
      // o Walter late e se sacode inteiro, a neve voando da bandeja
      if (b instanceof Walter) b.gesto('latir', 3, 'sacudir');
      g.toast(`${mira.nome}: “${REACOES[etiqueta] ?? 'Ei! Feliz Natal pra você também!'}”`, '❄️');
      return;
    }
    // o par: guerra declarada
    g.bump('natal.bolinhas.acertos');
    if (!devolvendo) void devolver(g);
  };

  /** o par ri, abaixa, faz a dele e devolve */
  const devolver = async (g: GameAPI): Promise<void> => {
    devolvendo = true;
    const ele = g.companionName();
    try {
      const falas = ['Ei! Ah, é guerra, é?', 'Bem no gorro! Agora você vai ver…', 'Essa doeu no orgulho. Lá vai!', 'Ahá! Minha vez!'];
      const n = g.stat('natal.bolinhas.trocas');
      g.toast(`${ele}: “${falas[n % falas.length]}”`, '❄️');
      g.comemorar('parceiro');
      await esperar(0.5);
      const eu0 = g.playerPosition();
      g.holdCompanion(eu0.x, eu0.z);
      g.abaixarParaPegar('parceiro');
      await esperar(ABAIXAR * MAOS_NO_CHAO);
      g.som('cavar');
      const bola = nova();
      g.segurarNaCena(g.companionId(), bola, 'upright');
      await esperar(ABAIXAR * (1 - MAOS_NO_CHAO) + 0.25);
      // vira para quem joga (de novo: ele pode ter andado) e espera o giro fechar
      const eu = g.playerPosition();
      g.holdCompanion(eu.x, eu.z);
      for (let i = 0; i < 20; i++) {
        const p = g.companionPosition();
        let da = Math.atan2(eu.x - p.x, eu.z - p.z) - g.companionFacing();
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < 0.2) break;
        await esperar(0.05);
      }
      g.arremessar('parceiro');
      await esperar(ARREMESSO * SOLTA_DO_ARREMESSO);
      g.som('lancar');
      g.segurarNaCena(g.companionId(), null);
      // uma vez em quatro ele erra, de raspão
      const errou = n % 4 === 2;
      const lado = new THREE.Vector3(Math.cos(g.playerFacing()), 0, -Math.sin(g.playerFacing())).multiplyScalar(0.9);
      await voar(bola, errou ? () => peitoDoJogador().add(lado).setY(0.05) : peitoDoJogador);
      g.som('ploc');
      const onde = bola.position.clone();
      bola.removeFromParent();
      g.bump('natal.bolinhas.trocas');
      if (errou) {
        farelos.espirrar(onde.setY(0.05), 12);
        g.toast(`${ele}: “Errei de propósito. Era aviso!”`, '❄️');
      } else {
        farelos.espirrar(onde, 16);
        g.pularJogador(0.12, 0.3);
        g.som('grito');
        if (!g.flag(MEMORIA)) {
          g.setFlag(MEMORIA);
          g.unlock({
            id: MEMORIA, title: 'Guerra de neve', place: 'Parque Villa Lobos', icon: '❄️',
            note: 'No dia de Natal, com o parque coberto de neve, uma bolinha jogada de brincadeira virou guerra: um acertou o gorro, o outro abaixou, apertou a neve e devolveu bem no peito.',
          });
        }
      }
    } finally {
      g.freeCompanion();
      devolvendo = false;
    }
  };

  // ------------------------------------------------- todo quadro
  w.onUpdate((dt) => {
    agora += dt;
    for (let i = esperas.length - 1; i >= 0; i--) {
      if (esperas[i].quando <= agora) esperas.splice(i, 1)[0].pronto();
    }
    // os voos: a reta entre a mão e o alvo (que anda), com o arco por cima
    for (let i = voos.length - 1; i >= 0; i--) {
      const v = voos[i];
      v.t = Math.min(1, v.t + dt / v.duracao);
      const fim = v.ate();
      v.bola.position.lerpVectors(v.de, fim, v.t);
      v.bola.position.y += v.arco * 4 * v.t * (1 - v.t);
      v.bola.rotation.x += dt * 9;
      if (v.t >= 1) { voos.splice(i, 1); v.chegou(); }
    }
    for (let i = pulos.length - 1; i >= 0; i--) {
      const p = pulos[i];
      p.t += dt / 0.42;
      p.b.group.position.y = p.y0 + Math.sin(Math.min(1, p.t) * Math.PI) * 0.16;
      if (p.t >= 1) { p.b.group.position.y = p.y0; pulos.splice(i, 1); }
    }
    farelos.update(dt);
    // na guerra do campinho a bolinha é a de lá: a solta larga a da mão e espera
    if (pecas.suspensa?.()) {
      botao.enabled = false;
      if (naMao && !ocupado) {
        g0.segurarNaCena(g0.playerId(), null);
        naMao = null;
      }
      return;
    }
    // o botão anda com quem joga: fazer na neve, jogar em qualquer lugar
    const eu = g0.playerPosition();
    botao.moveTo(eu.x, eu.z);
    const pode = !ocupado && (naMao ? true : pecas.naNeve(eu.x, eu.z));
    botao.enabled = pode;
    if (naMao) {
      const mira = naMira(g0);
      botao.label = mira ? `Jogar a bolinha ${mira.artigo} ${mira.nome}` : 'Jogar a bolinha de neve';
      botao.icon = '☃️';
    } else {
      botao.label = 'Fazer bolinha de neve';
      botao.icon = '❄️';
    }
  });
  w.root.userData.bolinhasDeNeve = { botao, naNeve: pecas.naNeve, mao: () => naMao, ocupado: () => ocupado || devolvendo, voos, farelos };
}
