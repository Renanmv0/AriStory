import * as THREE from 'three';
import { toon } from './materials';

/**
 * ================================================== A ÁGUA DO RIO (os chalés, `docs/CHALES.md`)
 *
 * Água que ANDA. O lago do parque (`AguaDoLago`) é água parada: o desenho dela vive no lugar. Um rio desce — e o
 * que faz ler "correnteza" é tudo andar junto na direção dele, mais rápido no meio, mais devagar na beira, e a
 * espuma se abrir atrás de cada pedra.
 *
 * O TRUQUE É O QUADRO DO RIO. Cada vértice da malha sabe três números (`aRio`): `s`, o quanto se desceu desde a
 * nascente, `l`, o lado, e a meia largura ali. O shader desenha nesse quadro, então a curva do rio vem de graça:
 * o desenho corre em `s` e segue o leito.
 *
 *  - **a correnteza em duas fases**: o ruído anda com a água, mas cada faixa anda numa velocidade, e em um minuto
 *    ele viraria um borrão esticado. Por isso são duas cópias, cada uma andando 4 s e voltando ao começo quando a
 *    outra está no auge (a volta nunca se vê);
 *  - **a pedra e o que vem atrás dela** não custam laço nenhum: a distância até o obstáculo mais perto, a esteira
 *    de cada pedra e onde é corredeira vêm ASSADOS numa textura pequena no quadro do rio (`mapaDoRio`). Vinte
 *    pedras ou duas, o preço é o mesmo;
 *  - **o leito**: na beira a água é clara e se vê o seixo do fundo, deslocado pela fundura (paralaxe) e tremendo
 *    com a onda; no meio ela fecha em esmeralda;
 *  - **o reflexo** só aparece na câmera baixa das cenas (a mata escura e o céu, pelo ângulo de quem olha): na
 *    isométrica, de cima, a água é transparente;
 *  - **a faísca do sol** entra pela LUZ (o `RE_Direct`, como no lago): some na sombra das árvores.
 *
 * A malha também ondula: 2 cm no remanso, mais na corredeira. É o que faz a linha d'água respirar no barranco.
 */

const MAROLAS = 8;
const RASTROS = 6;

export interface CoresDoRio { raso: number; meio: number; fundo: number; maisFundo: number; crista: number; espuma: number; ceu: number; mata: number }

// ================================================================== o ruído assado

let ruidoPronto: THREE.DataTexture | null = null;
/**
 * O ruído dos rios e das quedas, numa textura que se repete sem emenda: R e G são nuvem (duas, para distorcer), B é
 * CÉLULA (o miolo claro e a borda escura: a renda da espuma e o veio de luz do fundo) e A é nuvem miúda.
 */
export function ruidoDoRio(): THREE.DataTexture {
  if (ruidoPronto) return ruidoPronto;
  const N = 256, d = new Uint8Array(N * N * 4);
  const sorte = (i: number, j: number, k: number): number => { let n = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const liso = (x: number, y: number, per: number, k: number): number => {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), m = (a: number): number => ((a % per) + per) % per;
    const a = sorte(m(i), m(j), k), b = sorte(m(i + 1), m(j), k), c = sorte(m(i), m(j + 1), k), e = sorte(m(i + 1), m(j + 1), k);
    return (a + (b - a) * u) * (1 - v) + (c + (e - c) * u) * v;
  };
  const nuvem = (x: number, y: number, per: number, k: number): number => liso(x * per, y * per, per, k) * 0.54 + liso(x * per * 2, y * per * 2, per * 2, k + 1) * 0.29 + liso(x * per * 4, y * per * 4, per * 4, k + 2) * 0.17;
  const C = 9;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / N, y = j / N, o = (j * N + i) * 4;
    let f1 = 9, f2 = 9;
    const cx = Math.floor(x * C), cy = Math.floor(y * C);
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const m = (q: number): number => ((q % C) + C) % C, px = cx + a + 0.15 + sorte(m(cx + a), m(cy + b), 71) * 0.7, py = cy + b + 0.15 + sorte(m(cx + a), m(cy + b), 72) * 0.7, q = Math.hypot(x * C - px, y * C - py);
      if (q < f1) { f2 = f1; f1 = q; } else if (q < f2) f2 = q;
    }
    d[o] = Math.min(255, Math.max(0, (nuvem(x, y, 5, 11) - 0.5) * 1.5 + 0.5) * 255);
    d[o + 1] = Math.min(255, Math.max(0, (nuvem(x, y, 6, 23) - 0.5) * 1.5 + 0.5) * 255);
    d[o + 2] = Math.min(1, (f2 - f1) * 1.35) * 255;
    d[o + 3] = nuvem(x, y, 20, 37) * 255;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
  t.needsUpdate = true;
  return (ruidoPronto = t);
}

/** uma coisa que fura a água, no quadro do rio */
export interface Obstaculo { s: number; l: number; r: number; /** 0 a 1: quanto de esteira ela deixa (a pilastra parada no remanso deixa pouca) */ esteira?: number }

export interface OpcoesDoMapa { comprimento: number; /** até onde o mapa vai para cada lado */ lado: number; obstaculos: readonly Obstaculo[]; /** 0 a 1: quanto a água está brava em (s, l) */ corredeira: (s: number, l: number) => number }

/** até quantos metros a distância do obstáculo é medida */
const ALCANCE = 1.5;

/** o MAPA DO RIO, no quadro dele: R a distância do obstáculo mais perto, G a esteira, B a corredeira */
export function mapaDoRio(o: OpcoesDoMapa): THREE.DataTexture {
  const L = 1024, A = 128, d = new Uint8Array(L * A * 4);
  for (let i = 0; i < L; i++) {
    const s = ((i + 0.5) / L) * o.comprimento, perto = o.obstaculos.filter((p) => s > p.s - 3 && s < p.s + p.r * 7 + 3);
    for (let j = 0; j < A; j++) {
      const l = (((j + 0.5) / A) * 2 - 1) * o.lado, q = (j * L + i) * 4;
      let dist = ALCANCE, rastro = 0;
      for (const p of perto) {
        const ds = s - p.s, dl = l - p.l, forca = p.esteira ?? 1, fora = Math.hypot(ds, dl) - p.r;
        dist = Math.min(dist, Math.max(0, fora));
        if (forca <= 0) continue;
        if (ds > 0) {
          const longo = p.r * 6.5 * forca + 0.6, some = Math.pow(Math.max(0, 1 - ds / longo), 1.25);
          const braco = Math.exp(-(((Math.abs(dl) - p.r * 0.86 - ds * 0.2) / (0.1 + ds * 0.055)) ** 2)) * some;
          const miolo = Math.exp(-((dl / (p.r * 0.75)) ** 2)) * Math.max(0, 1 - ds / (p.r * 3.4)) * 0.8;
          rastro = Math.max(rastro, (braco * 0.95 + miolo) * forca);
        } else if (fora > -0.1) rastro = Math.max(rastro, Math.exp(-((fora / 0.17) ** 2)) * forca);
      }
      d[q] = (dist / ALCANCE) * 255; d[q + 1] = Math.min(1, rastro) * 255; d[q + 2] = Math.min(1, Math.max(0, o.corredeira(s, l))) * 255; d[q + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(d, L, A, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

// ================================================================== a água

export interface OpcoesDoRio { comprimento: number; lado: number; mapa: THREE.DataTexture; leito: THREE.Texture; ladoDoLeito: number; cores: CoresDoRio; /** a velocidade da água no meio, em m/s */ velocidade?: number; /** a MAQUETE: a malha está em metros do rio de verdade e o grupo dela encolhe por aqui (o desenho encolhe junto) */ escala?: number }

export class AguaDoRio {
  readonly material: THREE.MeshToonMaterial;
  private readonly marolas = Array.from({ length: MAROLAS }, () => new THREE.Vector4(0, 0, -99, 0));
  private readonly rastros = Array.from({ length: RASTROS }, () => new THREE.Vector4(0, 0, 0, 0));
  private proxima = 0;
  readonly uniforms: Record<string, { value: unknown }> & { uTempo: { value: number } };

  constructor(o: OpcoesDoRio) {
    const cor = (c: number): { value: THREE.Color } => ({ value: new THREE.Color(c) });
    this.uniforms = {
      uTempo: { value: 0 }, uEscala: { value: o.escala ?? 1 }, uVel: { value: o.velocidade ?? 1.15 }, uTamanho: { value: new THREE.Vector2(o.comprimento, o.lado) }, uLadoDoLeito: { value: o.ladoDoLeito },
      uRuidoDoRio: { value: ruidoDoRio() }, uMapaDoRio: { value: o.mapa }, uLeito: { value: o.leito }, uMarolas: { value: this.marolas }, uRastros: { value: this.rastros },
      uRaso: cor(o.cores.raso), uMeio: cor(o.cores.meio), uFundo: cor(o.cores.fundo), uMaisFundo: cor(o.cores.maisFundo), uCrista: cor(o.cores.crista), uEspuma: cor(o.cores.espuma), uCeu: cor(o.cores.ceu), uMata: cor(o.cores.mata),
    };
    const mat = toon(o.cores.meio).clone();
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 aRio;
          varying vec3 vRio;
          varying vec3 vNoMundo;
          uniform float uTempo;
          uniform vec2 uTamanho;
          uniform float uEscala;
          uniform sampler2D uMapaDoRio;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vRio = aRio;
          {
            float bravo = texture2D(uMapaDoRio, vec2(aRio.x / uTamanho.x, aRio.y / uTamanho.y * 0.5 + 0.5)).b;
            float o1 = sin(aRio.x * 1.55 - uTempo * 2.1 + aRio.y * 0.7) + 0.6 * sin(aRio.y * 2.1 + aRio.x * 0.8 - uTempo * 1.5);
            float o2 = sin(aRio.x * 4.1 - uTempo * 6.3 + aRio.y * 2.6);
            transformed.y += o1 * 0.011 + o2 * 0.035 * bravo;
          }
          vNoMundo = (modelMatrix * vec4(transformed, 1.0)).xyz / uEscala;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vRio;
          varying vec3 vNoMundo;
          uniform float uTempo;
          uniform float uVel;
          uniform float uEscala;
          uniform vec2 uTamanho;
          uniform float uLadoDoLeito;
          uniform sampler2D uRuidoDoRio;
          uniform sampler2D uMapaDoRio;
          uniform sampler2D uLeito;
          uniform vec4 uMarolas[${MAROLAS}];
          uniform vec4 uRastros[${RASTROS}];
          uniform vec3 uRaso; uniform vec3 uMeio; uniform vec3 uFundo; uniform vec3 uMaisFundo;
          uniform vec3 uCrista; uniform vec3 uEspuma; uniform vec3 uCeu; uniform vec3 uMata;
          /* o ruído que desce com a água: duas cópias, cada uma recomeçando quando não se vê */
          vec4 rioDesce(vec2 p, vec2 escala, float v, float t) {
            float f = fract(t * 0.25), g = fract(t * 0.25 + 0.5), w = abs(f * 2.0 - 1.0);
            vec4 a = texture2D(uRuidoDoRio, vec2(p.x, p.y - v * (f - 0.5) * 4.0) * escala);
            vec4 b = texture2D(uRuidoDoRio, vec2(p.x, p.y - v * (g - 0.5) * 4.0) * escala + 0.37);
            // (misturar duas nuvens apaga o contraste: a raiz devolve)
            return clamp((mix(a, b, w) - 0.5) / sqrt(w * w + (1.0 - w) * (1.0 - w)) + 0.5, 0.0, 1.0);
          }
          float rioTraco(float d, float largura, float px) { return 1.0 - smoothstep(largura - px, largura + px, abs(d)); }
          float rioSorte(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
          float rioFaisca(vec2 p, float escala, float tempo, float semente, float pxNoMundo) {
            vec2 c = p * escala, id = floor(c), f = fract(c) - 0.5;
            float h = rioSorte(id + semente), tem = step(0.76, rioSorte(id + semente + 7.7));
            vec2 onde = (vec2(rioSorte(id + semente + 1.7), rioSorte(id + semente + 3.1)) - 0.5) * 0.55;
            float vida = pow(max(0.0, sin(tempo * (1.4 + h * 2.0) + h * 6.2831)), 10.0);
            vec2 q = (f - onde) / max(vida, 0.001);
            float px = pxNoMundo * escala / max(vida, 0.001);
            float miolo = 1.0 - smoothstep(0.07, 0.07 + px * 1.5, length(q));
            float cruz = (1.0 - smoothstep(0.012, 0.012 + px, min(abs(q.x), abs(q.y)))) * (1.0 - smoothstep(0.08, 0.26, length(q)));
            return max(miolo, cruz * 0.8) * step(0.0001, vida) * tem;
          }`)
        .replace('#include <lights_toon_pars_fragment>', `#include <lights_toon_pars_fragment>
          vec3 rioBrilho = vec3(0.0);
          float rioFaiscas = 0.0;
          vec3 rioNormal = vec3(0.0, 0.0, 1.0);
          void RE_Direct_Rio( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
            RE_Direct_Toon( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
            vec3 meio = normalize( directLight.direction + geometryViewDir );
            float espelha = max( dot( rioNormal, meio ), 0.0 );
            rioBrilho += directLight.color * rioFaiscas * ( 0.4 + 1.4 * pow( espelha, 24.0 ) );
          }
          #undef RE_Direct
          #define RE_Direct RE_Direct_Rio`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            float t = uTempo;
            vec2 mundo = vNoMundo.xz;
            float px = max(length(fwidth(mundo)) * 0.7071, 1e-4);
            vec2 p = vec2(vRio.y, vRio.x);
            float d = vRio.z - abs(vRio.y);
            vec4 mapa = texture2D(uMapaDoRio, vec2(vRio.x / uTamanho.x, vRio.y / uTamanho.y * 0.5 + 0.5));
            float bravo = mapa.b;
            // onde o rio aperta a água corre, onde ele abre ela descansa; e na beira ela segura
            float v = uVel * (4.4 / max(vRio.z, 1.0)) * mix(0.42, 1.0, smoothstep(0.0, 2.4, d)) * (1.0 + bravo * 0.9);
            vec4 larga = rioDesce(p, vec2(0.105, 0.05), v, t);
            vec4 fina = rioDesce(p, vec2(0.21, 0.034), v, t + 1.3);
            vec4 renda = rioDesce(p, vec2(0.3, 0.2), v, t + 2.1);

            // ------------------------------------------- para onde se olha
            vec3 olho = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(cameraPosition / uEscala - vNoMundo);

            // ------------------------------------------- o fundo que se vê na beira
            float prof = min(max(d, 0.0) * 0.5, 1.25);
            vec2 noLeito = mundo - olho.xz / max(olho.y, 0.3) * prof * 0.72 + (larga.rg - 0.5) * 0.3 * (0.25 + prof);
            vec3 leito = texture2D(uLeito, noLeito / uLadoDoLeito).rgb;
            // o veio de luz dançando no seixo
            vec2 q1 = mundo * 0.23 + vec2(t * 0.022, -t * 0.017) + (larga.rg - 0.5) * 0.1, q2 = mundo * 0.29 - vec2(t * 0.019, t * 0.024) + 0.4;
            float veio = 1.0 - min(texture2D(uRuidoDoRio, q1).b, texture2D(uRuidoDoRio, q2).b);
            float caustica = smoothstep(0.86, 0.97, veio);

            // ------------------------------------------- as faixas de cor
            float fundura = d + (larga.r - 0.5) * 1.7;
            float aa = max(fwidth(fundura), 1e-4) + 0.05;
            vec3 agua = uRaso;
            agua = mix(agua, uMeio, smoothstep(0.75 - aa, 0.75 + aa, fundura));
            agua = mix(agua, uFundo, smoothstep(2.0 - aa, 2.0 + aa, fundura));
            agua = mix(agua, uMaisFundo, smoothstep(3.9 - aa, 3.9 + aa, fundura) * 0.8);
            float clara = 1.0 - smoothstep(0.1, 2.5, d + (larga.g - 0.5) * 0.7);
            vec3 peloFundo = leito * mix(vec3(1.0), uRaso, 0.34) + uCrista * caustica * 0.17 * smoothstep(0.1, 0.5, d);
            vec3 cor = mix(agua, peloFundo, clara * 0.9);

            // ------------------------------------------- o reflexo (só na câmera baixa)
            float rasante = pow(1.0 - clamp(olho.y, 0.0, 1.0), 2.6);
            vec3 reflexo = mix(uMata, uCeu, smoothstep(0.1, 0.42, olho.y + (fina.r - 0.5) * 0.34));
            cor = mix(cor, reflexo, clamp(rasante * 0.8 - 0.05, 0.0, 0.66));

            // ------------------------------------------- os fios da correnteza
            float crista = 1.0 - abs(fina.r * 2.0 - 1.0);
            float fio = smoothstep(0.9, 0.955, crista) * smoothstep(0.42, 0.6, fina.g) * smoothstep(0.35, 1.3, d);
            cor = mix(cor, uCrista, fio * (0.42 + bravo * 0.3));
            // a sombra mole ao lado do fio: dá corpo à onda
            cor *= 1.0 - smoothstep(0.62, 0.86, fina.r) * 0.09 * smoothstep(0.5, 1.6, d);

            // ------------------------------------------- a espuma
            float obst = mapa.r * ${ALCANCE.toFixed(1)};
            float pulso = 0.5 + 0.5 * sin(t * 1.9 + vRio.x * 1.7 + vRio.y * 2.3);
            float brava = bravo * 1.15 + mapa.g * 1.05 + (1.0 - smoothstep(0.0, 0.5, d + (renda.g - 0.5) * 0.35)) * 0.55;
            float pano = brava * 1.1 - 0.2 + (renda.b - 0.62) * -0.62 + (fina.g - 0.5) * 0.5;
            float espuma = smoothstep(0.42, 0.52, pano) * step(0.02, brava);
            float solta = smoothstep(0.24, 0.36, pano) * step(0.05, brava) * 0.3;
            // o colar da pedra e a linha da beira, indo e voltando
            float colar = rioTraco(obst - 0.035 - pulso * 0.05, 0.026, px) + rioTraco(obst - 0.17 - pulso * 0.1, 0.014, px) * 0.45;
            float beira = rioTraco(d - 0.05 - pulso * 0.05 - (larga.g - 0.5) * 0.12, 0.03, px) * 0.8 + rioTraco(d - 0.27 - pulso * 0.13 - (larga.r - 0.5) * 0.24, 0.016, px) * 0.4;

            // ------------------------------------------- o que toca a água
            float anel = 0.0;
            for (int i = 0; i < ${MAROLAS}; i++) {
              vec4 m = uMarolas[i];
              float idade = t - m.z;
              if (m.w <= 0.0 || idade < 0.0 || idade > 3.2) continue;
              float raio = idade * (0.8 + m.w * 0.35), r = distance(mundo, m.xy), some = exp(-idade * 1.2) * min(m.w, 1.6), largura = 0.035 + idade * 0.018;
              anel += (rioTraco(r - raio, largura, px) + rioTraco(r - (raio - 0.3), largura * 0.8, px) * 0.5 * step(0.3, raio)) * some;
            }
            for (int i = 0; i < ${RASTROS}; i++) {
              vec4 b = uRastros[i];
              if (b.w <= 0.0) continue;
              float tam = floor(b.w) / 10.0, vel = fract(b.w);
              vec2 rel = mundo - b.xy;
              if (abs(rel.x) > 5.0 || abs(rel.y) > 5.0) continue;
              vec2 frente = vec2(sin(b.z), cos(b.z));
              float atras = -dot(rel, frente), lado = abs(dot(rel, vec2(frente.y, -frente.x))), r = length(rel);
              anel += rioTraco(r - 0.3 * tam, 0.03, px) * (0.5 + 0.2 * sin(t * 3.0 + float(i)));
              if (vel > 0.02 && atras > 0.0) anel += rioTraco(lado - atras * 0.34 - 0.12 * tam, 0.02 + atras * 0.012, px) * smoothstep(0.0, 0.6, sin(atras * 11.0 / max(tam, 0.4) - t * 7.0)) * pow(max(0.0, 1.0 - atras / ((0.6 + vel * 1.8) * tam)), 1.4) * vel;
            }
            float branco = clamp(espuma * 0.94 + solta + colar + beira + anel, 0.0, 1.0);
            cor = mix(cor, uEspuma, branco * 0.93);
            diffuseColor.rgb = cor;

            // ------------------------------------------- a faísca do sol
            vec2 noRio = vec2(vRio.y, vRio.x - t * v * 0.22);
            rioFaiscas = (rioFaisca(noRio, 1.9, t, 0.0, px) + rioFaisca(noRio + 3.3, 3.1, t * 1.25, 17.0, px) * 0.6) * smoothstep(0.4, 1.4, d) * (1.0 - branco) * 0.85;
            vec3 normalNoMundo = normalize(vec3((larga.r - 0.5) * 0.5, 1.0, (larga.g - 0.5) * 0.5));
            rioNormal = normalize((viewMatrix * vec4(normalNoMundo, 0.0)).xyz);
          }`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          totalEmissiveRadiance += rioBrilho;`);
    };
    mat.customProgramCacheKey = () => 'agua-do-rio';
    this.material = mat;
  }

  /** algo tocou a água em (x, z): um anel que abre */
  marola(x: number, z: number, forca = 1): void { this.marolas[this.proxima].set(x, z, this.uniforms.uTempo.value, forca); this.proxima = (this.proxima + 1) % MAROLAS; }
  /** quem nada (ou boia) na vaga `i`: `velocidade` 0 a 1, `tamanho` em bichos; 0 apaga */
  rastro(i: number, x: number, z: number, rumo: number, velocidade: number, tamanho = 1): void {
    const v = this.rastros[i];
    if (!v) return;
    if (tamanho <= 0) { v.w = 0; return; }
    v.set(x, z, rumo, Math.round(Math.max(0.1, tamanho) * 10) + Math.min(0.99, Math.max(0, velocidade)));
  }
  get tempo(): number { return this.uniforms.uTempo.value; }
  tique(dt: number): void { this.uniforms.uTempo.value += dt; }
}

// ================================================================== a água que cai

/**
 * A QUEDA (a cachoeira e os fios que vazam da barragem): um pano com o atributo `aQueda` — quanto se está de lado, em
 * metros, quanto já se caiu, e a altura inteira da queda. O desenho desce ACELERANDO (corre na raiz do que já caiu),
 * que é o que separa água caindo de pano pintado; as bordas são rasgadas pelo ruído, e embaixo ela vira espuma.
 */
export function aguaQueCai(tempo: { value: number }, cores: { agua: number; crista: number; espuma: number }, borda = 0.35): THREE.MeshToonMaterial {
  const mat = toon(cores.agua, { doubleSide: true }).clone();
  mat.alphaTest = 0.5;
  mat.alphaToCoverage = true;
  const u = { uTempo: tempo, uRuidoDoRio: { value: ruidoDoRio() }, uCrista: { value: new THREE.Color(cores.crista) }, uEspuma: { value: new THREE.Color(cores.espuma) }, uBorda: { value: borda } };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aQueda;\nvarying vec4 vQueda;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQueda = aQueda;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec4 vQueda;
        uniform float uTempo; uniform float uBorda; uniform sampler2D uRuidoDoRio; uniform vec3 uCrista; uniform vec3 uEspuma;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          // vQueda: x o lado, y o quanto caiu, z a altura inteira, w a distância até a borda do pano
          float corre = sqrt(max(vQueda.y, 0.0) + 0.12) * 0.62 - uTempo * 0.62;
          vec4 a = texture2D(uRuidoDoRio, vec2(vQueda.x * 0.24, corre * 0.42));
          vec4 b = texture2D(uRuidoDoRio, vec2(vQueda.x * 0.61 + 0.3, corre * 0.8 + 0.2));
          float k = clamp(vQueda.y / vQueda.z, 0.0, 1.0);
          float veu = a.r * 0.62 + b.g * 0.38;
          float claro = smoothstep(0.44, 0.52, veu + k * 0.12);
          float branco = smoothstep(0.6, 0.68, veu + k * 0.2 - 0.04);
          float pe = smoothstep(0.78, 1.0, k + (b.a - 0.5) * 0.3);
          vec3 cor = diffuseColor.rgb * (0.9 + a.g * 0.2);
          cor = mix(cor, uCrista, claro * 0.85);
          cor = mix(cor, uEspuma, max(branco, pe));
          diffuseColor.rgb = cor;
          float beira = vQueda.w - uBorda * (0.35 + k * 0.65) * (b.r * 0.9 + a.a * 0.4);
          float aa = max(fwidth(beira), 1e-4);
          diffuseColor.a = clamp(0.5 + beira / aa * 0.5, 0.0, 1.0);
        }`);
  };
  mat.customProgramCacheKey = () => 'agua-que-cai';
  return mat;
}

// ================================================================== o que mora DENTRO da água

/**
 * O MERGULHO: a superfície do rio é opaca (ela pinta o próprio leito), então um peixe de verdade embaixo dela não se
 * veria. Este remendo põe a peça MAIS PERTO na profundidade (e só nela: o desenho não sai do lugar), o que a faz aparecer
 * através da água, e a tinge com a água que tem por cima: quanto mais fundo, mais da cor do rio, com o veio de luz
 * correndo por cima. Fora d'água (o pulo, a cestinha subindo) ela é uma peça comum.
 *
 * Com `nada`, o corpo ondula: `aNado` (a fase e a força, por cópia) dobra a peça de lado, mais no rabo que na cabeça. A
 * peça que nada é desenhada com meio comprimento 1 e o nariz no `+Z`.
 */
export function mergulhar(base: THREE.Material, o: { nivel: number; agua: number; luz: number; tempo: { value: number }; nada?: boolean; /** quanto a água tinge o que está no fundo (0 a 1) */ tinge?: number }): THREE.Material {
  const mat = base.clone(), u = { uNivel: { value: o.nivel }, uAguaPorCima: { value: new THREE.Color(o.agua) }, uLuzPorCima: { value: new THREE.Color(o.luz) }, uTempo: o.tempo, uRuidoDoRio: { value: ruidoDoRio() }, uTinge: { value: o.tinge ?? 0.52 } };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vMergulho;
        ${o.nada ? 'attribute vec2 aNado;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${o.nada ? `{ float rabo = clamp((0.55 - position.z) / 1.7, 0.0, 1.0); transformed.x += sin(aNado.x + position.z * 2.3) * aNado.y * (0.16 + rabo * rabo) ; }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        {
          vec4 noMundo = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            noMundo = instanceMatrix * noMundo;
          #endif
          vMergulho = (modelMatrix * noMundo).xyz;
          vec4 maisPerto = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + 0.8, 1.0);
          gl_Position.z = maisPerto.z / maisPerto.w * gl_Position.w;
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vMergulho;
        uniform float uNivel; uniform float uTempo; uniform float uTinge; uniform vec3 uAguaPorCima; uniform vec3 uLuzPorCima; uniform sampler2D uRuidoDoRio;`)
      .replace('#include <opaque_fragment>', `
        {
          float fundo = clamp((uNivel - vMergulho.y) / 0.5, 0.0, 1.0);
          float veio = texture2D(uRuidoDoRio, vMergulho.xz * 0.34 + vec2(uTempo * 0.021, -uTempo * 0.034)).b;
          outgoingLight = mix(outgoingLight, uAguaPorCima, fundo * uTinge) + uLuzPorCima * smoothstep(0.62, 0.95, 1.0 - veio) * 0.1 * step(0.001, fundo);
        }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => `mergulho${o.nada ? '-nada' : ''}`;
  return mat;
}

/**
 * O PEIXE DE AQUÁRIO, visto de lado: o corpo ondula do nariz ao rabo (`aNado` é a fase e a força de cada cópia). O desenho
 * tem o nariz no `+Z` e meio comprimento 1. Um material para todos (a cor vem nos vértices).
 */
let nadoDeAquario: THREE.MeshToonMaterial | null = null;
export function nadar(): THREE.MeshToonMaterial {
  if (nadoDeAquario) return nadoDeAquario;
  const mat = toon(0xffffff, { corPorVertice: true, doubleSide: true }).clone();
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n attribute vec2 aNado;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float rabo = clamp((0.55 - position.z) / 1.7, 0.0, 1.2); transformed.x += sin(aNado.x + position.z * 2.3) * aNado.y * (0.12 + rabo * rabo); }`);
  };
  mat.customProgramCacheKey = () => 'nado-de-aquario';
  return (nadoDeAquario = mat);
}
