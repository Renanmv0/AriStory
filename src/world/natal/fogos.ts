import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { flat } from '../../core/materials';
import { Particulas } from '../particulas';

/*
 * OS FOGOS DA MEIA-NOITE DE NATAL (`eventos/natal/meiaNoite.ts`): vistos pela
 * janela da sala, por cima do muro da rua. Um pool de partículas só (uma
 * malha para todos os fogos): o foguete sobe esticado, deixando um rastro de
 * fagulhas, e no alto estoura numa esfera de estrelas que caem devagar — e
 * metade dos estouros ganha um segundo anel, mais claro e mais rápido, e o
 * pisca-pisca das fagulhas que sobram (o "crepitar").
 */

interface Foguete {
  p: THREE.Vector3;
  v: THREE.Vector3;
  apice: number;
  cor: number;
  rastro: number;
  duplo: boolean;
}

const CORES = [P.fogoDourado, P.fogoVermelho, P.fogoVerde, P.fogoRosa, P.fogoAzul, P.fogoBranco];

export class FogosNaRua {
  readonly group = new THREE.Group();
  private readonly brilho = new Particulas(900, 0.95, 1, 5);
  private readonly foguetes: Foguete[] = [];
  private semente = 7;
  /** chamado quando um foguete estoura (a cena toca o som) */
  aoEstourar: ((p: THREE.Vector3) => void) | null = null;
  /** chamado quando um foguete sobe (o assobio) */
  aoSubir: (() => void) | null = null;

  constructor() {
    this.group.name = 'fogos-na-rua';
    // fogo é LUZ: sem sombreado (o toon com brilho clareava tudo para branco, e a cor de cada fagulha sumia)
    this.brilho.malha.material = flat(P.fogoBranco);
    this.brilho.malha.castShadow = false;
    this.brilho.malha.userData.semSombra = true;
    this.group.add(this.brilho.malha);
  }

  private sorte(): number {
    this.semente = (this.semente * 16807) % 2147483647;
    return this.semente / 2147483647;
  }

  /** lança um foguete do chão em (x, z) até a altura `alto` (no referencial do grupo) */
  lancar(x: number, z: number, alto: number, cor = CORES[Math.floor(this.sorte() * CORES.length)]): void {
    const tempo = 0.9 + this.sorte() * 0.3;
    this.foguetes.push({
      p: new THREE.Vector3(x, 0, z),
      v: new THREE.Vector3((this.sorte() - 0.5) * 0.6, alto / tempo + 4.9 * tempo * 0.5, (this.sorte() - 0.5) * 0.3),
      apice: alto,
      cor,
      rastro: 0,
      duplo: this.sorte() < 0.5,
    });
    this.aoSubir?.();
  }

  private estourar(f: Foguete): void {
    const { x, y, z } = f.p;
    const N = 56;
    for (let i = 0; i < N; i++) {
      // as direções numa esfera bem distribuída (a espiral de ouro)
      const k = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - k * k);
      const a = i * 2.39996;
      const vel = 3.2 + this.sorte() * 0.6;
      this.brilho.emitir({
        x, y, z,
        vx: Math.cos(a) * r * vel, vy: k * vel, vz: Math.sin(a) * r * vel,
        vida: 1.5 + this.sorte() * 0.5, tamanho: 0.07, cor: f.cor,
        gravidade: 1.6, arrasto: 1.4, esticar: 0.05,
      });
    }
    if (f.duplo) {
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        this.brilho.emitir({
          x, y, z,
          vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, vz: 0,
          vida: 1.1, tamanho: 0.055, cor: P.fogoBranco,
          gravidade: 1.2, arrasto: 1.6, esticar: 0.03,
        });
      }
    }
    this.aoEstourar?.(f.p.clone());
  }

  update(dt: number): void {
    for (let i = this.foguetes.length - 1; i >= 0; i--) {
      const f = this.foguetes[i];
      f.v.y -= 4.9 * dt;
      f.p.addScaledVector(f.v, dt);
      // o rastro: fagulhas pequenas, quentes, que caem logo
      f.rastro += dt;
      while (f.rastro > 0.025) {
        f.rastro -= 0.025;
        this.brilho.emitir({
          x: f.p.x, y: f.p.y, z: f.p.z,
          vx: (this.sorte() - 0.5) * 0.3, vy: -0.4, vz: (this.sorte() - 0.5) * 0.3,
          vida: 0.45, tamanho: 0.035, cor: P.fogoDourado, gravidade: 2, arrasto: 2,
        });
      }
      if (f.p.y >= f.apice || f.v.y <= 0.4) {
        this.estourar(f);
        this.foguetes.splice(i, 1);
      }
    }
    this.brilho.update(dt);
  }

  /** quantas fagulhas estão no ar (o teste mede) */
  get vivas(): number {
    return this.brilho.vivas;
  }

  dispose(): void {
    this.brilho.dispose();
  }
}
