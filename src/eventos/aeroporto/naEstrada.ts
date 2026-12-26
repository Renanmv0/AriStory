import * as THREE from 'three';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Vento } from '../../core/shaders';
import type { NaPista } from '../../world/estrada';
import { beiraDaExpressa, montarAvenida, placaSobreAVia, type AvenidaMontada } from '../../world/aeroporto/avenidaDoAeroporto';
import { fundir } from '../../world/fundir';
import { AVENIDA_DO_AEROPORTO, destinoDaRota, type Rota } from '../bebitoMobile/rota';
import { AvioesNaEstrada, TOCA } from './avioesNaEstrada';
import { NuvensAoLonge } from '../../world/aeroporto/nuvensAoLonge';
import { PreguicaNaFaixa } from './preguicaNaFaixa';

/**
 * ================================= O AEROPORTO VISTO DA ESTRADA (a rota de carro)
 *
 * Tudo o que a viagem de carro ganha na rota do aeroporto (`docs/VIAGEM-DOS-BEBITOS.md`,
 * pedido do Renan, 2026-12-23: "quando estivermos chegando perto poderemos ver aviões ou
 * aterrissando ou decolando"): a via expressa ajardinada, a avenida do terminal
 * (`world/aeroporto/avenidaDoAeroporto.ts`), a névoa que se abre nela, os aviões
 * (`avioesNaEstrada.ts`) e a Dona Preguiça na faixa (`preguicaNaFaixa.ts`).
 *
 * A cena da viagem (`scenes/viagemDeCarro.ts`) só chama esta classe: as outras rotas
 * continuam exatamente como eram.
 */

/** as falas de quem vai de carona (escritas por mim, à espera do aval do Renan) */
const FALAS: Record<'ari' | 'renan', Record<'avenida' | 'preguica' | 'passou' | 'pousou' | 'jaFoi' | 'obrigado' | 'decolou' | 'deFrente', string>> = {
  ari: {
    avenida: 'Nossa, que avenida chique! Tem até espelho d\'água!',
    preguica: 'É a Dona Preguiça! E o Tiquinho em cima da mala!',
    passou: 'OLHA O AVIÃÃÃO! Passou em cima da gente!',
    pousou: 'Pousou! Você viu a fumacinha?',
    jaFoi: 'Já pousou, Dona Preguiça! Olha lá a fumacinha!',
    obrigado: 'Tchau, Tiquinho! A gente se vê lá dentro!',
    decolou: 'Lá vai ele! A próxima é a nossa!',
    deFrente: 'Olha lá, olha lá! Ele vem vindo!',
  },
  renan: {
    avenida: 'Olha esse jardim. Já tô me sentindo importante.',
    preguica: 'Dona Preguiça na faixa. Pode desligar o motor, bebito.',
    passou: 'Abaixa, bebito! …Ah, é. A gente tá dentro do carro.',
    pousou: 'Pouso liso. Nota dez.',
    jaFoi: 'Já pousou, Dona Preguiça. Pouso nota dez.',
    obrigado: 'Nem vi o tempo passar. Mentira, vi sim.',
    decolou: 'E lá vai ele. Daqui a pouco é a gente.',
    deFrente: 'Tem um avião vindo na nossa direção. Um avião, bebito.',
  },
};

export class AeroportoNaEstrada {
  readonly avenida: AvenidaMontada;
  readonly avioes: AvioesNaEstrada;
  private readonly nuvens = new NuvensAoLonge();
  /** a travessia da avenida (só indo): a cena a trata como as outras */
  readonly preguica: PreguicaNaFaixa | null = null;
  /** até quantos metros à frente a cena desenha a pista (cresce na avenida, com a névoa) */
  alcance = 160;
  private readonly chegando: boolean;
  private readonly L: number;
  private readonly falas: (typeof FALAS)['ari'];
  private readonly ditas = new Set<string>();
  private readonly desvio = new THREE.Vector3();
  private pesoDoOlhar = 0;
  /** o avião passou pertinho: o carro balança nas molas (quem tem o carro é a cena) */
  aoSoprar: (() => void) | null = null;

  constructor(
    private readonly w: WorldBuilder, private readonly rota: Rota, private readonly vento: Vento, private readonly naPista: NaPista,
    private readonly naBeira: (s: number, lado: number, afasta: number) => THREE.Vector3,
    private readonly rumoEm: (s: number) => number, altoDaCalcada: number,
    private readonly carona: { readonly name: string; readonly id: string },
  ) {
    const g = w.game;
    this.L = rota.comprimento;
    this.chegando = destinoDaRota(rota.sentido) === 'aeroporto';
    this.falas = FALAS[carona.id === 'renan' ? 'renan' : 'ari'];
    this.avenida = montarAvenida(vento, this.chegando);
    this.avioes = new AvioesNaEstrada(!this.chegando);
    this.avenida.group.add(this.avioes.group);
    // o quadro da avenida: indo, o fim dela é o fim da rota; voltando, é o começo
    if (this.chegando) this.avenida.group.position.z = -this.L;
    else this.avenida.group.rotation.y = Math.PI;
    w.add(this.avenida.group);
    w.aoDesmontar(() => this.avenida.agua.dispose());
    w.root.add(this.nuvens.group);
    this.avioes.aoSoar = (som) => g.som(som);
    // (o deslocamento de ar: as palmeiras e o capim deitam. A carona só comenta depois, com o alto da tela livre para ele passar)
    this.avioes.aoPassar = () => { vento.soprar(5); this.aoSoprar?.(); if (this.chegando) this.dizer('passou', '✈️', 2.4); };
    // (com a Dona Preguiça na faixa, quem avisa que ele pousou é a resposta a ela)
    this.avioes.aoTocar = () => { if (this.chegando && this.preguica?.estado !== 'atravessando') this.dizer('pousou', '🛬'); };
    this.avioes.aoSubir = () => this.dizer('decolou', '🛫');
    if (!this.chegando) return;
    // a placa grande por cima da via expressa, um pouco antes da avenida
    const placa = placaSobreAVia('Aeroporto', [['decolagem', 'Embarque'], ['chegada', 'Desembarque'], ['mala', 'Bagagem']]);
    placa.position.copy(naPista(596, 0));
    placa.rotation.y = rumoEm(596) + Math.PI;
    w.add(fundir(placa));
    const faixa = rota.eventos.find((e) => e.tipo === 'preguica');
    if (!faixa) return;
    this.preguica = new PreguicaNaFaixa(naPista, faixa.s, faixa.lado ?? 1, altoDaCalcada);
    // ela repara quando ele já está lá na frente, e termina a frase com ele no chão
    this.preguica.aoParar = () => {
      this.fila.push({ em: 0.8, texto: 'Dona Preguiça: Olha, Tiquinho… um avião…', icone: '🦥' });
      this.dizer('jaFoi', '🛬', 3.6);
    };
    w.add(this.preguica.group);
  }

  private readonly fila: Array<{ em: number; texto: string; icone: string }> = [];
  /** o comentário de quem vai de carona, uma vez por viagem (`em` segundos depois) */
  dizer(qual: keyof (typeof FALAS)['ari'], icone: string, em = 0): void {
    if (this.ditas.has(qual)) return;
    this.ditas.add(qual);
    this.fila.push({ em, texto: `${this.carona.name}: ${this.falas[qual]}`, icone });
  }

  /** os metros até o fim da avenida, a partir do quanto se andou */
  z(s: number): number { return this.chegando ? this.L - s : s; }

  /** dali em diante não tem mais pista (é a esplanada do terminal) */
  acabou(s0: number): boolean { return this.chegando && s0 >= this.L; }

  /** o trecho é de asfalto premium: a via expressa e a avenida */
  premium(s0: number): boolean {
    const t = this.rota.trechos.find((e) => s0 + 20 >= e.de && s0 + 20 < e.ate) ?? this.rota.trechos[this.chegando ? this.rota.trechos.length - 1 : 0];
    return t.bioma === 'expressa' || t.bioma === 'aeroporto';
  }

  /** a beira da via expressa: o que é fundo entra em `cenario`, e as plantas de vento são devolvidas */
  beira(s0: number, s1: number, cenario: THREE.Group): THREE.Object3D[] {
    const { fundo, plantas } = beiraDaExpressa(s0, s1, this.vento, this.naBeira, this.rumoEm);
    cenario.add(fundo);
    return plantas;
  }

  /** a carona viu a Dona Preguiça entrar na faixa: é a deixa do pouso */
  comecouATravessia(): void {
    this.dizer('preguica', '🦥');
    this.avioes.pousar(7.4);
  }

  /** `v` é a velocidade do carro */
  update(dt: number, s: number, l: number, v: number): void {
    const z = this.z(s), a = this.avioes, aqui = this.naPista(s, l);
    this.nuvens.update(dt, aqui.x, aqui.z);
    // a névoa se abre chegando na avenida, e fecha de novo saindo dela
    const dentro = THREE.MathUtils.smoothstep(AVENIDA_DO_AEROPORTO.comprimento + 60 - z, 0, 90);
    this.w.game.nevoaAte(60 + 60 * dentro, 165 + 175 * dentro);
    this.alcance = 160 + 180 * dentro;
    for (let i = this.fila.length - 1; i >= 0; i--) {
      const f = this.fila[i];
      f.em -= dt;
      if (f.em <= 0) { this.fila.splice(i, 1); this.w.game.toast(f.texto, f.icone); }
    }
    const perto = z < AVENIDA_DO_AEROPORTO.comprimento + 330;
    this.avenida.group.visible = perto;
    if (!perto) return;
    for (const t of this.avenida.trechos) {
      const frente = this.chegando ? z - t.z1 : t.z0 - z, atras = this.chegando ? t.z0 - z : z - t.z1;
      t.grupo.visible = frente < this.alcance && atras < 26;
      const longe = frente > 46;
      if (t.grupo.userData.longe !== longe) { t.grupo.userData.longe = longe; for (const o of t.grupo.children) o.userData.aLonge?.(longe); }
    }
    this.avenida.update(dt, z);
    // ---- os aviões: o pouso entra com a Dona Preguiça (ou sozinho, se por acaso o carro já passou dela); o que esperava
    // entra na pista assim que o outro toca o chão, e levanta voo na frente de quem chega, por cima do terminal
    if (this.chegando) {
      if (z < 318) this.dizer('avenida', '🌴');
      if (a.relogios.pouso > TOCA + 0.2) a.decolar();
      if (z < 226) { a.pousar(3.2); a.decolar(); }
    } else if (s > 62) a.pousar(7.6);
    a.update(dt, { x: this.chegando ? l : -l, z, v: this.chegando ? v : -v });
    if (!this.chegando && a.falta < 5.4) this.dizer('deFrente', '✈️');
    if (this.preguica) this.preguica.animado = a.pousando && a.relogios.pouso > -2.6 && a.relogios.pouso < TOCA + 1.4;
  }

  /** ele está passando por cima do carro: a cena tira o aviso do alto da tela, que ficava bem na frente dele */
  get ceuLivre(): boolean { const { pouso } = this.avioes.relogios; return this.chegando && this.avioes.pousando && pouso > -0.8 && pouso < 2.1; }

  /**
   * Para onde a câmera se inclina um pouco (o avião da vez), já macio: o carro parado olha mais, andando quase nada.
   * Devolve o desvio do olhar, em metros, e nunca tira o carro do quadro.
   */
  olharPara(dt: number, olho: THREE.Vector3, alvo: THREE.Vector3, v: number): THREE.Vector3 {
    const { ponto, peso } = this.avioes.atencao();
    const quer = peso * (v < 1.5 ? 0.62 : 0.3);
    this.pesoDoOlhar += (quer - this.pesoDoOlhar) * (1 - Math.exp(-dt * 1.7));
    if (this.pesoDoOlhar < 0.002) return this.desvio.set(0, 0, 0);
    // a direção do avião, vista do olho: no máximo ~22° para o lado e ~7° para cima
    const dx = alvo.x - olho.x, dz = alvo.z - olho.z, longe = Math.hypot(dx, dz), base = Math.atan2(dx, dz);
    let giro = Math.atan2(ponto.x - olho.x, ponto.z - olho.z) - base;
    giro = Math.atan2(Math.sin(giro), Math.cos(giro));
    if (Math.abs(giro) > 1.6) giro = 0; // (atrás do carro: espera ele aparecer)
    const k = this.pesoDoOlhar, a = base + THREE.MathUtils.clamp(giro, -0.4, 0.4) * k;
    const sobe = THREE.MathUtils.clamp((ponto.y - olho.y) / Math.max(20, Math.hypot(ponto.x - olho.x, ponto.z - olho.z)), 0, 0.3) * longe * k;
    return this.desvio.set(olho.x + Math.sin(a) * longe - alvo.x, sobe, olho.z + Math.cos(a) * longe - alvo.z);
  }
}
