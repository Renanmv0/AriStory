import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { fundir } from '../fundir';
import { flocoDePapel, festaoDeCasa, piscaPelaCasa } from './casaDeNatal';
import { geoEstrela, geoLaco, geoSino } from './arvoreDaSala';
import { embrulho, gorroDeNoel, balancarOPompom } from './papaiNoel';
import { capaceteDoCapy, type MotoDoCapy } from '../motoDoCapy';

/*
 * A MOTO DO CAPY ENFEITADA PARA A CEIA DE NATAL (pedido do Renan, 2026-12-03: "a moto dele enfeitada para o Natal
 * (…) Deixe a moto bem bonita e enfeitada"). Por cima da esportiva vermelha de sempre (`world/motoDoCapy.ts`), sem
 * mexer nela — a da estrada e a do estacionamento do clube continuam as mesmas:
 *
 *  - o PISCA-PISCA contornando as duas carenagens e a rabeta (o mesmo lote de fio, lâmpada e mancha de luz da casa,
 *    `piscaPelaCasa`), colorido e correndo;
 *  - o FESTÃO de pinheiro com laço e pinha abraçando o bico, na frente do para-brisa;
 *  - a GUIRLANDINHA no nariz, embaixo dos faróis, com as frutinhas vermelhas e o laço de veludo;
 *  - as BENGALAS DOCES: a fita vermelha em espiral nas duas bengalas da suspensão, por cima de uma luva branca;
 *  - o SININHO dourado pendurado no retrovisor da esquerda, com o lacinho, balançando com o vento;
 *  - o PRESENTE amarrado na garupa com dois elásticos (a caixa e a tampa do kit do Papai Noel);
 *  - a ANTENA de fibra na rabeta, com a bandeirinha listrada e a estrela dourada na ponta, balançando;
 *  - os FLOCOS de papel colados na carenagem, atrás do emblema de salva-vidas.
 *
 * O que fica parado é fundido numa malha por material (`fundir`); o que se mexe (o pisca, o sininho e a antena) mora
 * em grupo com nome, fora da junção. `update(dt, vel)` corre o pisca e balança o que pende (mais quanto mais rápido).
 */

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

export interface MotoDeNatal {
  readonly group: THREE.Group;
  /** `vel` em m/s: o vento balança o sininho e a antena */
  update(dt: number, vel: number): void;
  dispose(): void;
}

/** enfeita a moto (por cima dela, no `group` dela) */
export function enfeitarAMotoDeNatal(moto: MotoDoCapy): MotoDeNatal {
  const g = new THREE.Group();
  g.name = 'enfeites-de-natal-da-moto';
  const parado = new THREE.Group();

  // ------------------------------------------------ o pisca-pisca
  const trechos = [];
  for (const lado of [-1, 1]) {
    // a volta da carenagem, um fio por fora da borda (a carenagem acaba em |x| ≈ 0,378)
    const x = lado * .392;
    trechos.push({
      pregos: [[-.5, .56], [.47, .57], [.67, 1.13], [.42, 1.2], [.1, .97], [-.32, .9]].map(([z, y]) => V(x, y, z)),
      fora: V(lado, 0, 0), caida: .035, cada: .085, folga: .012,
    });
    // a rabeta
    trechos.push({
      pregos: [[-.62, 1.0], [-1.1, 1.13], [-1.33, 1.05]].map(([z, y]) => V(lado * .285, y, z)),
      fora: V(lado, 0, 0), caida: .02, cada: .085, folga: .012,
    });
  }
  const pisca = piscaPelaCasa(trechos);
  pisca.acender(1, true);
  g.add(pisca.group);

  // ------------------------------------------------ o festão no bico
  // o bico é um elipsoide (0; 1,23; 0,78) de raios (0,43; 0,3; 0,35): o festão dá a volta nele a 0,14 do meio
  const arco: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = -1.75 + (3.5 * i) / 10;
    const y = .135, k = Math.sqrt(1 - (y / .3) ** 2) + .07;
    arco.push(V(Math.sin(a) * .43 * k, 1.23 + y + Math.cos(a) * .015, .78 + Math.cos(a) * .35 * k));
  }
  const festao = festaoDeCasa(arco, V(0, .35, 1), .45);
  parado.add(festao);

  // ------------------------------------------------ a guirlandinha no nariz
  const guirlanda = guirlandinha(.085);
  guirlanda.position.set(0, .99, 1.13);
  guirlanda.rotation.x = -.5;
  parado.add(guirlanda);

  // ------------------------------------------------ as bengalas na suspensão
  for (const lado of [-1, 1]) {
    const de = V(lado * .22, .46, 1.02), ate = V(lado * .22, 1.23, .58);
    const eixo = ate.clone().sub(de), comp = eixo.length(), dir = eixo.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
    const u0 = .34, u1 = .86;
    const luva = new THREE.Mesh(new THREE.CylinderGeometry(.052, .052, comp * (u1 - u0), 14), toon(P.flocoDePapel));
    luva.quaternion.copy(q);
    luva.position.copy(de).addScaledVector(eixo, (u0 + u1) / 2);
    parado.add(luva);
    // a fita em espiral: uma hélice em volta da luva
    const pontos: THREE.Vector3[] = [];
    const lado1 = V(1, 0, 0), lado2 = dir.clone().cross(lado1).normalize();
    for (let i = 0; i <= 96; i++) {
      const u = i / 96, a = u * Math.PI * 2 * 5 * lado;
      pontos.push(de.clone().addScaledVector(eixo, u0 + (u1 - u0) * u)
        .addScaledVector(lado1, Math.cos(a) * .054).addScaledVector(lado2, Math.sin(a) * .054));
    }
    parado.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 160, .014, 6), toon(P.fitaDeBengala)));
  }

  // ------------------------------------------------ o presente na garupa
  const presente = embrulho(.23, P.bolaVermelha, P.festaoDourado);
  presente.position.set(0, 1.3, -1.09);
  presente.rotation.y = .32;
  parado.add(presente);
  // os dois elásticos pretos, passando por cima da caixa e descendo até os lados da rabeta
  for (const dz of [-.06, .06]) {
    const z = -1.09 + dz;
    const curva = new THREE.CatmullRomCurve3([
      V(-.27, 1.12, z), V(-.2, 1.37, z), V(-.08, 1.54, z), V(.08, 1.54, z), V(.2, 1.37, z), V(.27, 1.12, z),
    ]);
    parado.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 30, .011, 5), toon(P.pneu)));
    for (const lado of [-1, 1]) {
      const gancho = new THREE.Mesh(new THREE.TorusGeometry(.017, .006, 5, 10), toon(P.churrascoInox));
      gancho.position.set(lado * .275, 1.11, z);
      gancho.rotation.y = Math.PI / 2;
      parado.add(gancho);
    }
  }

  // ------------------------------------------------ os flocos na carenagem
  for (const lado of [-1, 1]) {
    for (const [z, y, tam, s] of [[-.3, .74, .17, 1], [-.05, .575, .085, 2]] as const) {
      const floco = flocoDePapel(tam, s + (lado > 0 ? 3 : 0));
      floco.position.set(lado * .384, y, z);
      floco.rotation.set(0, lado * Math.PI / 2, s * .4);
      parado.add(floco);
    }
  }
  g.add(fundir(parado));

  // ------------------------------------------------ o sininho no retrovisor
  // a haste do retrovisor vai de (-0,34; 1,24; 0,23) a (-0,47; 1,47; 0,47): o sininho pende do meio dela
  const sininho = new THREE.Group();
  sininho.name = 'sininho-da-moto';
  sininho.position.set(-.405, 1.355, .35);
  const cordao = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .07, 5), toon(P.fitaDeVeludo));
  cordao.position.y = -.035;
  sininho.add(cordao);
  const sino = new THREE.Mesh(geoSino(), toon(P.sininhoDourado));
  sino.scale.setScalar(.07);
  sino.position.y = -.105;
  sininho.add(sino);
  const lacinho = new THREE.Mesh(geoLaco(), toon(P.fitaDeVeludo));
  lacinho.scale.setScalar(.04);
  lacinho.position.set(0, -.03, 0);
  lacinho.rotation.y = -Math.PI / 2;
  sininho.add(lacinho);
  g.add(sininho);

  // ------------------------------------------------ a antena com a bandeirinha e a estrela
  const antena = new THREE.Group();
  antena.name = 'antena-da-moto';
  antena.position.set(-.17, 1.16, -1.3);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(.006, .01, .95, 6), toon(P.pneu));
  haste.position.y = .475;
  antena.add(haste);
  const bandeira = new THREE.Group();
  bandeira.position.y = .78;
  for (let i = 0; i < 4; i++) {
    const tira = new THREE.Mesh(new THREE.PlaneGeometry(.2, .03), toon(i % 2 ? P.flocoDePapel : P.fitaDeBengala, { doubleSide: true }));
    tira.position.set(0, -i * .03, -.1);
    tira.rotation.y = Math.PI / 2;
    bandeira.add(tira);
  }
  antena.add(bandeira);
  const estrela = new THREE.Mesh(geoEstrela(5, .45, .25, .06), toon(P.festaoDourado, { glow: .35 }));
  estrela.scale.setScalar(.065);
  estrela.position.y = .97;
  estrela.rotation.y = Math.PI / 2;
  antena.add(estrela);
  g.add(antena);

  moto.group.add(g);
  let t = 0, vento = 0;
  return {
    group: g,
    update(dt, vel) {
      t += dt;
      vento += (Math.min(1, vel / 10) - vento) * Math.min(1, dt * 3);
      pisca.update(dt);
      // o sininho vai e vem (mais com o vento, e para trás)
      sininho.rotation.x = -vento * .6 + Math.sin(t * (4 + vento * 9)) * (.12 + vento * .18);
      sininho.rotation.z = Math.sin(t * 3.1) * .08;
      // a antena verga para trás com o vento e chicoteia; a bandeirinha tremula
      antena.rotation.x = -vento * .35 + Math.sin(t * (3 + vento * 10)) * (.03 + vento * .05);
      bandeira.rotation.y = Math.sin(t * (5 + vento * 14)) * (.15 + vento * .25);
    },
    dispose() { pisca.dispose(); },
  };
}

/** a guirlandinha de pinheiro (`r` é o raio do aro), de frente para `+Z`: o aro, os tufos, as frutinhas e o laço embaixo */
export function guirlandinha(r: number): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'guirlandinha';
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r, r * .22, 8, 28), toon(P.arvoreDaSalaEscura));
  g.add(aro);
  const geoTufo = new THREE.ConeGeometry(r * .13, r * .55, 5);
  geoTufo.translate(0, r * .22, 0);
  const n = 42;
  const tufos = new THREE.InstancedMesh(geoTufo, toon(0xffffff), n);
  const verdes = [P.arvoreDaSalaEscura, P.arvoreDaSalaClara, P.arvoreDaSalaPonta].map((c) => new THREE.Color(c));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i * 7) % 5) / 5 * Math.PI * 2;
    const radial = V(Math.cos(a), Math.sin(a), 0);
    const d = radial.clone().multiplyScalar(Math.cos(b)).add(V(0, 0, Math.abs(Math.sin(b)) * .9 + .2)).normalize();
    q.setFromUnitVectors(V(0, 1, 0), d);
    const s = .85 + ((i * 13) % 7) / 14;
    M.compose(radial.clone().multiplyScalar(r), q, V(s, s, s));
    tufos.setMatrixAt(i, M);
    tufos.setColorAt(i, verdes[i % 3]);
  }
  tufos.instanceMatrix.needsUpdate = true;
  tufos.instanceColor!.needsUpdate = true;
  tufos.computeBoundingSphere();
  g.add(tufos);
  const geoFruta = new THREE.SphereGeometry(r * .1, 8, 6);
  for (let i = 0; i < 9; i++) {
    const a = .9 + (i / 9) * Math.PI * 1.6 + (i % 2) * .1;
    const fruta = new THREE.Mesh(geoFruta, toon(P.bolaVermelha));
    fruta.position.set(Math.cos(a) * r * (1 + (i % 3 - 1) * .12), Math.sin(a) * r * (1 + (i % 3 - 1) * .12), r * .27);
    g.add(fruta);
  }
  const laco = new THREE.Mesh(geoLaco(), toon(P.fitaDeVeludo));
  laco.scale.setScalar(r * .75);
  laco.position.set(0, -r, r * .25);
  g.add(laco);
  return g;
}

/** o capacete com o gorro de Papai Noel por cima (o Capy vem de gorro na moto, e o capacete fica pendurado nela) */
export function gorroNoCapacete(): THREE.Group {
  const gorro = gorroDeNoel(.152);
  gorro.position.set(0, .118, -.018);
  // a ponta cai para trás (+X do gorro vira -Z) e acompanha a inclinação da cúpula
  gorro.rotation.set(-.3, Math.PI / 2, 0);
  balancarOPompom(gorro);
  return gorro;
}

/**
 * O capacete em cima do banco, depois da chegada (o Capy foi para a mesa e deixou ele ali), com o gorro por cima.
 * No espaço da moto.
 */
export function capaceteNoBanco(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'capacete-no-banco';
  const capacete = capaceteDoCapy();
  capacete.add(gorroNoCapacete());
  // o banco é uma quina de 0,49 × 0,12 × 0,54 em (0; 1,10; -0,64): a borda do capacete pousa no tampo dele
  capacete.position.set(.02, 1.13, -.6);
  capacete.rotation.set(.12, .5, -.06);
  capacete.scale.setScalar(2.4);
  g.add(capacete);
  return g;
}

/** a pegada de cada peça no chão, para o colisor da moto estacionada (no espaço da moto, frente `+Z`) */
export const MOTO_DE_NATAL = { meioComprimento: 1.55, meiaLargura: .5 };
