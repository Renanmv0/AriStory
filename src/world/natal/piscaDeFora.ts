import * as THREE from 'three';

/*
 * O PISCA-PISCA DE FORA (o clube no Natal, `eventos/natal/noClube.ts`): o fio
 * preso de prego em prego no beiral de um prédio, no muro, no guarda-sol
 * fechado, caindo em barriguinhas, e as lâmpadas penduradas nele a cada
 * `cada` metros. Esta função só faz a CONTA: o tubo do fio (para a cena juntar
 * todos num lote de um material) e onde cada lâmpada fica (para a cena pôr
 * todas num `Pisca` só, `world/natal/cercaDeNatal.ts`, que respira as quatro
 * cores). O pisca de dentro de casa, menor e com a mancha na parede, é o
 * `piscaPelaCasa` (`world/natal/casaDeNatal.ts`).
 */

export interface OpcoesDoPisca {
  /** quanto o fio cai entre dois pregos a 1 m um do outro (0: esticado, como no fio que dá a volta num guarda-sol) */
  caida?: number;
  /** a distância entre duas lâmpadas */
  cada?: number;
  /** a grossura do fio */
  raio?: number;
  /** quanto a lâmpada fica abaixo do fio */
  pende?: number;
}

export interface FioDePisca {
  /** o tubo do fio, no espaço dos pregos */
  fio: THREE.BufferGeometry;
  /** o miolo de cada lâmpada, no espaço dos pregos */
  luzes: THREE.Vector3[];
}

const CIMA = new THREE.Vector3(0, 1, 0);

export function fioDePisca(pregos: readonly THREE.Vector3[], o: OpcoesDoPisca = {}): FioDePisca {
  const caida = o.caida ?? 0.16;
  const pontos: THREE.Vector3[] = [];
  for (let i = 0; i < pregos.length - 1; i++) {
    const a = pregos[i], b = pregos[i + 1];
    // a barriguinha é do vão na horizontal: um trecho de pé quase não cai
    const horizontal = Math.hypot(b.x - a.x, b.z - a.z);
    const cai = caida * Math.min(1.6, horizontal);
    const n = Math.max(3, Math.ceil(a.distanceTo(b) / 0.12));
    for (let k = i === 0 ? 0 : 1; k <= n; k++) {
      const u = k / n;
      pontos.push(new THREE.Vector3().lerpVectors(a, b, u).addScaledVector(CIMA, -cai * Math.sin(Math.PI * u)));
    }
  }
  const curva = new THREE.CatmullRomCurve3(pontos);
  const comprimento = curva.getLength();
  const fio = new THREE.TubeGeometry(curva, Math.max(8, Math.round(comprimento * 10)), o.raio ?? 0.012, 4, false);
  fio.deleteAttribute('uv');
  const cada = o.cada ?? 0.34;
  const N = Math.max(2, Math.round(comprimento / cada));
  const luzes: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) luzes.push(curva.getPointAt((i + 0.5) / N).addScaledVector(CIMA, -(o.pende ?? 0.045)));
  return { fio, luzes };
}
