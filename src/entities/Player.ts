import * as THREE from 'three';
import type { CharacterRig } from '../characters/CharacterRig';
import { circuloEncosta, clampToBounds, resolveCollisions } from '../world/collision';
import type { Bounds, CarrinhoNaMao, Collider } from '../core/types';

/** o quanto os patins multiplicam a velocidade de quem os calca */
export const BONUS_PATINS = 1.3;

/**
 * O personagem controlado: fisica simples no plano XZ.
 *
 * O corpo (CharacterRig) e trocavel — e assim que a tecla T alterna entre o Ari
 * e o Renan sem ninguem sair do lugar. O grupo externo carrega a POSICAO; a
 * rotacao mora no rig, para o corpo trocado nao herdar giro errado.
 */
export class Player {
  readonly object = new THREE.Group();
  readonly position: THREE.Vector3;

  readonly radius = 0.42;
  private readonly maxSpeed = 4.4;
  private readonly accel = 26;
  private readonly friction = 18;
  private readonly velocity = new THREE.Vector3();

  private body: CharacterRig;

  locked = false;
  /** dentro de um veiculo/cabine: a fisica de chao nao se aplica */
  riding = false;
  /** 0 = seco, 1 = submerso ate o pescoco */
  submersion = 0;
  /**
   * De patins anda mais rapido. Quem liga isto e o `Game`, lendo a vaga de
   * acessorio — o Player nao conhece inventario.
   */
  patins = false;
  /**
   * 0 = chao seco, 1 = gelo.
   *
   * O que muda no gelo nao e a velocidade, e o CONTROLE: o empurrao do pe pega
   * menos (menos aceleracao) e nada segura quem ja esta em movimento (quase
   * nenhum atrito). Solte a tecla no gelo e a dupla desliza sozinha por uns
   * metros; mude de direcao correndo e ela faz a curva aberta.
   *
   * Quem liga isto e a CENA, quadro a quadro, comparando a posicao com o piso
   * — do mesmo jeito que a agua liga a submersao. O motor nao sabe onde tem
   * gelo, e nao precisa saber.
   */
  derrapagem = 0;
  /**
   * Para onde ele olha quando esta PARADO. E o regador da rodada do jardim
   * apontando para o bicho: andando, a tecla continua mandando no giro.
   */
  mira: { x: number; z: number } | null = null;
  /** multiplica a velocidade maxima (as cartas de passo do jardim); 1 = normal */
  multiplicador = 1;
  /** o que ele empurra (ver `GameAPI.empurrarCarrinho`); `null` = mãos livres */
  carrinho: CarrinhoNaMao | null = null;
  private embalo = 0;
  /** quanto falta da ré que ele dá sozinho quando a volta não cabe */
  private re = 0;
  /** o pulinho em curso: tempo que falta, duracao e altura (a carta Pulinho) */
  private salto = { resta: 0, dur: 0.45, alto: 0.6 };

  /** Um pulinho no lugar: o corpo sobe num arco e volta. */
  pular(altura = 0.6, duracao = 0.45): void {
    if (this.salto.resta > 0) return;
    this.salto = { resta: duracao, dur: duracao, alto: altura };
  }

  constructor(rig: CharacterRig) {
    this.body = rig;
    this.object.add(rig.group);
    this.position = this.object.position;
  }

  get rig(): CharacterRig {
    return this.body;
  }

  get name(): string {
    return this.body.spec.name;
  }

  /** Troca o corpo mantendo posicao e direcao. Devolve o corpo antigo. */
  swapRig(novo: CharacterRig): CharacterRig {
    const antigo = this.body;
    const olhando = antigo.group.rotation.y;
    this.object.remove(antigo.group);
    novo.group.rotation.y = olhando;
    novo.setFacing(olhando);
    this.object.add(novo.group);
    this.body = novo;
    return antigo;
  }

  /** ponto na altura do peito, bom alvo para a camera */
  get chest(): THREE.Vector3 {
    // montado numa âncora, a posição é a do quadro DELA: a câmera quer o mundo
    // (sem isso, a isométrica seguia um ponto perto da origem durante a tomada
    // de cena, e voltava de lá — do outro lado do parque — quando ela acabava)
    if (this.riding && this.object.parent) {
      const p = this.object.getWorldPosition(new THREE.Vector3());
      p.y += 1.0;
      return p;
    }
    return new THREE.Vector3(this.position.x, this.position.y + 1.0, this.position.z);
  }

  /**
   * @param altura o `y` do PISO em que ele vai parar. Zero em quase todo lugar;
   * o mezanino da boutique e o unico chao do jogo que nao esta no zero.
   *
   * A fisica desta classe so escreve `x` e `z` — o `y` fica onde for posto, e e
   * isso que deixa um segundo andar existir sem o motor saber o que e um andar.
   */
  teleport(x: number, z: number, facing = 0, altura = 0): void {
    this.position.set(x, altura, z);
    this.velocity.set(0, 0, 0);
    this.submersion = 0;
    // trocar de cena com o pe no gelo nao pode deixar a cena seguinte
    // escorregadia: quem liga a derrapagem e a cena, quadro a quadro
    this.derrapagem = 0;
    this.body.group.rotation.y = facing;
    this.body.setFacing(facing);
  }

  setVisible(visible: boolean): void {
    this.object.visible = visible;
  }

  /** @param dir direcao desejada ja em espaco de mundo (nao precisa normalizada) */
  update(dir: THREE.Vector3, dt: number, colliders: readonly Collider[], bounds: Bounds): void {
    if (this.riding) {
      this.body.update(dt, 0);
      return;
    }

    if (this.carrinho) {
      this.empurrar(this.carrinho, dir, dt, colliders, bounds);
      return;
    }
    this.embalo = this.re = 0;

    const naAgua = this.submersion > 0.05;
    // na agua o patins nao ajuda em nada: roda nao empurra agua
    const rodas = this.patins && !naAgua ? BONUS_PATINS : 1;
    const wants = !this.locked && dir.lengthSq() > 0.0001;

    /**
     * O GELO: menos pega no empurrao e quase nenhum atrito para frear.
     *
     * Na agua a derrapagem nao conta — quem esta nadando nao esta apoiado em
     * nada para escorregar.
     */
    const gelo = naAgua ? 0 : this.derrapagem;
    /**
     * A LAMINA: patins EM CIMA DO GELO sao outra coisa.
     *
     * De sapato no gelo a pessoa nao anda, ela escorrega: o pe patina no lugar
     * (pouca aceleracao) e nada freia (quase nenhum atrito). Com o patins a
     * lamina CRAVA de lado, e e isso que devolve o controle — quase toda a
     * aceleracao de terra firme de volta, e um freio que existe. O que sobra
     * de gelo e o deslize longo, que ali passa a ser a graca e nao o castigo.
     *
     * E ela so vale NO GELO. Patins no asfalto ja tem o bonus de velocidade
     * (`BONUS_PATINS`) e nada mais: e no gelo que a lamina faz sentido.
     */
    const lamina = this.patins ? gelo : 0;
    // no gelo com patins o teto sobe mais um quarto: e a passada longa de quem
    // patina de verdade, e sem ela patinar seria so andar com outra animacao
    const teto = (naAgua ? this.maxSpeed * 0.55 : this.maxSpeed * rodas * (1 + 0.25 * lamina)) * this.multiplicador;
    const empurrao = this.accel * (1 - 0.72 * gelo + 0.67 * lamina);
    const freio = this.friction * (1 - 0.86 * gelo + 0.34 * lamina);

    if (wants) {
      const d = dir.clone().normalize();
      this.velocity.x += d.x * empurrao * dt;
      this.velocity.z += d.z * empurrao * dt;
      const speed = Math.hypot(this.velocity.x, this.velocity.z);
      if (speed > teto) {
        this.velocity.x = (this.velocity.x / speed) * teto;
        this.velocity.z = (this.velocity.z / speed) * teto;
      }
      // No gelo o corpo olha para onde ESTA INDO, e nao para onde a tecla
      // aponta: e a diferenca entre virar de costas no meio da curva (que e o
      // que patinador faz) e girar no lugar como pino.
      const derrapando = gelo > 0.35 && speed > 0.8;
      this.body.setFacing(derrapando
        ? Math.atan2(this.velocity.x, this.velocity.z)
        : Math.atan2(d.x, d.z));
    } else {
      const drop = Math.max(0, 1 - (freio * dt) / Math.max(0.001, this.velocity.length()));
      this.velocity.multiplyScalar(drop);
      if (this.velocity.lengthSq() < 0.0004) this.velocity.set(0, 0, 0);
      // deslizando solto ele continua olhando para a frente do deslize
      if (gelo > 0.35 && this.velocity.lengthSq() > 0.64) {
        this.body.setFacing(Math.atan2(this.velocity.x, this.velocity.z));
      }
      // parado e mirando: vira para o alvo (o regador da rodada do jardim)
      else if (this.mira && !this.locked) {
        const dx = this.mira.x - this.position.x;
        const dz = this.mira.z - this.position.z;
        if (dx * dx + dz * dz > 0.01) this.body.setFacing(Math.atan2(dx, dz));
      }
    }

    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;

    resolveCollisions(this.position, this.radius, colliders);
    clampToBounds(this.position, this.radius, bounds);

    // afunda o corpo na agua; na superficie da a impressao de estar nadando
    // o pulinho soma por cima: um arco, sem mexer na posicao do chao
    let pulo = 0;
    if (this.salto.resta > 0) {
      this.salto.resta = Math.max(0, this.salto.resta - dt);
      pulo = Math.sin((1 - this.salto.resta / this.salto.dur) * Math.PI) * this.salto.alto;
    }
    this.body.group.position.y = -this.submersion * 0.72 + pulo;
    this.body.setSwimming(naAgua);
    this.body.update(dt, Math.hypot(this.velocity.x, this.velocity.z));
  }

  /**
   * EMPURRANDO: o corpo é a fila de círculos dele e do carrinho, todos na linha do olhar. Vira em arco (nunca de estalo), só
   * anda para onde aponta, e cada passo é testado inteiro: o que o cenário empurra para fora empurra o conjunto; se nem assim
   * couber, tenta sem virar, e se não der fica onde estava. Volta que não cabe (corredor estreito) vira uma ré curta.
   */
  private empurrar(c: CarrinhoNaMao, dir: THREE.Vector3, dt: number, colliders: readonly Collider[], bounds: Bounds): void {
    if (c.pirueta) {
      // roda em volta do meio do conjunto e acaba exatamente na pose em que começou (a que cabia)
      const q = c.pirueta, o = (q.de ??= { x: this.position.x, z: this.position.z, giro: this.body.group.rotation.y }), k = Math.min(1, (q.t = (q.t ?? 0) + dt) / q.dura), e = 1 - (1 - k) ** 2, braco = (c.frente[0] ?? 0) * 0.75, g = o.giro + q.voltas * Math.PI * 2 * e;
      this.position.x = o.x + (Math.sin(o.giro) - Math.sin(g)) * braco; this.position.z = o.z + (Math.cos(o.giro) - Math.cos(g)) * braco; this.embalo = 0; this.velocity.set(0, 0, 0);
      if (k >= 1) { c.pirueta = undefined; this.position.x = o.x; this.position.z = o.z; }
      const a = k >= 1 ? o.giro : g; this.body.group.rotation.y = a; this.body.setFacing(a); this.body.group.position.y = 0; this.body.update(dt, 5 * (1 - k)); c.aoAndar?.(0, dt); return;
    }
    const quer = !this.locked && dir.lengthSq() > 0.0001, teto = this.maxSpeed * c.passo, corpo = [{ d: 0, r: this.radius }, ...c.frente.map((d) => ({ d, r: c.raio }))];
    let a = this.body.group.rotation.y;
    const antes = this.embalo, passos = 3, h = dt / passos;
    const cabe = (x: number, z: number, giro: number): boolean => corpo.every(({ d, r }) => {
      const cx = x + Math.sin(giro) * d, cz = z + Math.cos(giro) * d, f = r - 0.03;
      return cx >= bounds.minX + f && cx <= bounds.maxX - f && cz >= bounds.minZ + f && cz <= bounds.maxZ - f && !circuloEncosta(cx, cz, f, colliders);
    });
    const tentar = (giro: number, v: number): { x: number; z: number } | null => {
      const s = Math.sin(giro), k = Math.cos(giro), p = { x: this.position.x + s * v * h, z: this.position.z + k * v * h }, reto = { ...p };
      for (let i = 0; i < 6; i++) {
        let mexeu = 0;
        for (const { d, r } of corpo) {
          const q = { x: p.x + s * d, z: p.z + k * d }, x0 = q.x, z0 = q.z;
          resolveCollisions(q, r, colliders); clampToBounds(q, r, bounds);
          p.x += q.x - x0; p.z += q.z - z0; mexeu += Math.abs(q.x - x0) + Math.abs(q.z - z0);
        }
        if (mexeu < 0.0005) break;
      }
      if (cabe(p.x, p.z, giro) && Math.hypot(p.x - this.position.x, p.z - this.position.z) < 0.4) return p;
      // num canto apertado os empurrões brigam entre si e não assentam: o passo cru, se couber, é sempre o caminho de volta
      return cabe(reto.x, reto.z, giro) ? reto : null;
    };
    for (let i = 0; i < passos; i++) {
      const bruto = quer ? Math.atan2(dir.x, dir.z) - a : 0, falta = Math.atan2(Math.sin(bruto), Math.cos(bruto));
      this.re = Math.max(0, this.re - h);
      const deRe = this.re > 0 && quer, gira = deRe ? 0 : THREE.MathUtils.clamp(falta, -4 * h, 4 * h), alvo = !quer ? 0 : deRe ? -teto * 0.4 : teto * Math.max(0, Math.cos(falta));
      this.embalo += THREE.MathUtils.clamp(alvo - this.embalo, -15 * h, 15 * h);
      let p = tentar(a + gira, this.embalo);
      if (p) a += gira;
      else { p = tentar(a, this.embalo); if (Math.abs(falta) > 0.9 && !deRe) this.re = 0.4; }
      // de ré e enroscado: experimenta torcer um pouquinho para cada lado, e fica com o que mais recua
      if (deRe) {
        const recuo = (q: { x: number; z: number } | null, giro: number): number => (q ? (this.position.x - q.x) * Math.sin(giro) + (this.position.z - q.z) * Math.cos(giro) : -1);
        let melhor = recuo(p, a);
        if (melhor < -this.embalo * h * 0.5) for (const torce of [0.03, -0.03, 0.07, -0.07]) { const v = Math.min(this.embalo, -0.6), q = tentar(a + torce, v), r = recuo(q, a + torce); if (q && r > melhor + 0.002) { p = q; melhor = r; a += torce; this.embalo = v; break; } }
      }
      // (nascido preso, por um colisor que chegou depois: anda assim mesmo, para nunca ficar trancado)
      if (!p && !cabe(this.position.x, this.position.z, a)) p = { x: this.position.x + Math.sin(a) * this.embalo * h, z: this.position.z + Math.cos(a) * this.embalo * h };
      const foi = p ? ((p.x - this.position.x) * Math.sin(a) + (p.z - this.position.z) * Math.cos(a)) / h : 0;
      if (p) { this.position.x = p.x; this.position.z = p.z; }
      this.embalo = this.embalo >= 0 ? THREE.MathUtils.clamp(foi, 0, this.embalo) : THREE.MathUtils.clamp(foi, this.embalo, 0);
    }
    this.velocity.set(0, 0, 0);
    this.body.group.rotation.y = a; this.body.setFacing(a); this.body.group.position.y = 0;
    this.body.update(dt, Math.abs(this.embalo));
    c.aoAndar?.(this.embalo, dt);
    if (antes > 2.4 && this.embalo < antes - 1.6 && this.embalo < 1.4) c.aoBater?.();
  }
}
