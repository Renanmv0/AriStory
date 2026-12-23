import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { relogioDeParede } from '../../world/furniture';
import { FogosNaRua } from '../../world/natal/fogos';
import { anoitecerEmCasa } from '../halloween/casaDeNoite';
import { LUZ_DA_NOITE_DE_NATAL, LUZ_NO_SOFA, luzDeNatalNaSala } from './luzDeNatalDeNoite';
import { lenteEmPe } from './lenteEmPe';
import { DIA_DE_NATAL, NATAL_NO_JOGO, TESTE_DE_NATAL } from '../Natal';

/*
 * A NOITE DE NATAL DOS DOIS (`docs/NATAL.md`, §4): depois da ceia, a dupla
 * volta para a casa do Ari e espera a meia-noite na sala (o Renan: não trocam
 * presentes, esperam a meia-noite, sem tradição de família em especial, na
 * sala). A casa de noite (o abajur, a árvore acesa, a neve na janela), o
 * relógio em cima da TV, os dois no sofá, a contagem pelo ponteiro, o sino e
 * os fogos por cima do muro da rua — e a dança lenta na frente da árvore.
 *
 * É uma CAMADA da casa (como o Halloween): sem o Natal, ou fora da noite,
 * ela não monta nada.
 */

/** a dupla saiu da ceia para casa: a sala está de noite, esperando a meia-noite */
export const NOITE_EM_CASA = 'natal:2026:noite-em-casa';
/** já deu meia-noite (a memória e a dança) */
export const MEIA_NOITE = 'natal:2026:meia-noite';

/** a música da sala na noite de Natal (de volta da ceia até amanhecer o dia 25; `audio/musica.ts`) */
export function musicaDaNoiteEmCasa(g: Pick<GameAPI, 'flag'>): string | undefined {
  return (NATAL_NO_JOGO || TESTE_DE_NATAL) && g.flag(NOITE_EM_CASA) && !g.flag(DIA_DE_NATAL) ? 'noite-de-natal' : undefined;
}

export interface PecasDaSala {
  /** a âncora do sofá (os dois sentam nela) */
  assento: THREE.Object3D;
  /** as janelas (com o vidro) e as claridades do chão, que viram noite */
  janelas: readonly THREE.Object3D[];
  claridades: readonly THREE.Object3D[];
  /** onde fica a parede da TV (o `x` dela) e o `z` da TV: o relógio vai em cima */
  paredeDaTv: { x: number; z: number };
  /** a janela da frente por onde se veem os fogos (o `x`) e a linha da parede da rua (o `z`) */
  janelaDaRua: { x: number; z: number };
  /** onde a dupla dança, na frente da árvore */
  pista: { x: number; z: number };
}

export interface NatalNaSalaDeNoite {
  /** o sofá oferece esperar a meia-noite agora? */
  esperaAMeiaNoite(): boolean;
  /** a cena inteira, do sofá à dança */
  esperarAMeiaNoite(g: GameAPI): Promise<void>;
}

const NADA: NatalNaSalaDeNoite = { esperaAMeiaNoite: () => false, esperarAMeiaNoite: async () => {} };

/** ponto e alvo de uma tomada de câmera */
type Tomada = readonly [THREE.Vector3, THREE.Vector3];
const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const suave = (t: number): number => THREE.MathUtils.smoothstep(t, 0, 1);

/** o ângulo dos três ponteiros (em `rotation.z`, horário é negativo) para uma hora em segundos desde a meia-noite */
function angulos(segundos: number): { hora: number; minuto: number; segundo: number } {
  const s = ((segundos % 43200) + 43200) % 43200;
  return {
    hora: -(s / 43200) * Math.PI * 2,
    minuto: -((s % 3600) / 3600) * Math.PI * 2,
    segundo: -((Math.floor(s) % 60) / 60) * Math.PI * 2,
  };
}

export function montarMeiaNoiteNaSala(w: WorldBuilder, pecas: PecasDaSala): NatalNaSalaDeNoite {
  const g0 = w.game;
  if (!(NATAL_NO_JOGO || TESTE_DE_NATAL) || !g0.flag(NOITE_EM_CASA)) return NADA;
  if (g0.flag(MEIA_NOITE)) {
    // a página recarregou entre a dança e o amanhecer (a meia-noite marcada, o dia 25 não): sem isto o dia de
    // Natal nunca chegava. Eles cochilaram no sofá, e a casa abre já de manhã, no dia 25
    if (!g0.flag(DIA_DE_NATAL)) {
      g0.setFlag(DIA_DE_NATAL);
      let espera = 1.2;
      w.onUpdate((dt) => {
        if (espera < 0) return;
        espera -= dt;
        if (espera < 0) g0.toast('Vocês cochilaram no sofá depois da dança… Feliz Natal! A turma está no Villa-Lobos.', '🎄');
      });
    }
    return NADA;
  }

  // ------------------------------------------------- a sala de noite
  const noite = anoitecerEmCasa(w, { janelas: pecas.janelas, claridades: pecas.claridades }, LUZ_DA_NOITE_DE_NATAL);
  luzDeNatalNaSala(w, true);

  // ------------------------------------------------- o relógio em cima da TV
  // o de parede do kit, com os ponteiros achados pela ordem (as duas últimas
  // malhas são a hora e o minuto) e um ponteiro dos segundos, fino e vermelho
  const relogio = relogioDeParede(0.26);
  relogio.name = 'relogio-da-sala';
  const [pHora, pMinuto] = relogio.children.slice(-2);
  const segundos = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.22, 0.006), toon(P.ponteiroDosSegundos));
  segundos.geometry.translate(0, 0.08, 0);
  segundos.position.z = 0.04;
  relogio.add(segundos);
  const miolo = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 10), toon(P.ponteiroDosSegundos));
  miolo.rotation.x = Math.PI / 2;
  miolo.position.z = 0.045;
  relogio.add(miolo);
  relogio.position.set(pecas.paredeDaTv.x + 0.17, 2.18, pecas.paredeDaTv.z);
  relogio.rotation.y = Math.PI / 2;
  w.add(relogio);
  // 23:52 quando a dupla chega; anda sozinho no relógio do jogo até a cena
  let hora = 23 * 3600 + 52 * 60;
  let correndo = true;
  const acertar = (): void => {
    const a = angulos(hora);
    pHora.rotation.z = a.hora;
    pMinuto.rotation.z = a.minuto;
    segundos.rotation.z = a.segundo;
  };
  acertar();

  // ------------------------------------------------- os fogos, por cima do muro da rua
  const fogos = new FogosNaRua();
  fogos.group.position.set(pecas.janelaDaRua.x, 0, pecas.janelaDaRua.z + 9);
  w.add(fogos.group);
  fogos.aoEstourar = () => g0.som('estouro');
  fogos.aoSubir = () => g0.som('assobio');
  let festa = 0;
  let proximoFogo = 0;

  // ------------------------------------------------- as luzes da árvore em festa
  const luzes = w.root.getObjectByName('luzes-de-natal') as THREE.InstancedMesh | undefined;
  const coresDaFesta = [P.fogoDourado, P.fogoVermelho, P.fogoVerde, P.fogoRosa, P.fogoAzul].map((c) => new THREE.Color(c));
  const antesDasLuzes: THREE.Color[] = [];
  const tinta = new THREE.Color();

  // ------------------------------------------------- o relógio da cena
  const tarefas: Array<{ dur: number; t: number; f: (k: number) => void; fim: () => void }> = [];
  const animar = (dur: number, f: (k: number) => void = () => {}): Promise<void> =>
    new Promise((fim) => tarefas.push({ dur, t: 0, f, fim }));
  let camera: { de: THREE.Vector3; para: THREE.Vector3 } | null = null;
  let alvo: Tomada | null = null;
  let viva = true;
  w.aoDesmontar(() => { viva = false; fogos.dispose(); });

  let rotulado = false;
  w.onUpdate((dt) => {
    // o sofá avisa o que ele oferece agora (a cena criou a interação depois desta camada)
    if (!rotulado) {
      rotulado = true;
      const sofa = w.interactables.find((i) => i.id === 'casa:sofa');
      if (sofa && !g0.flag(MEIA_NOITE)) { sofa.label = 'Esperar a meia-noite'; sofa.icon = '🕛'; }
    }
    if (correndo) {
      hora = Math.min(hora + dt, 23 * 3600 + 58 * 60);
      acertar();
    }
    for (let i = tarefas.length - 1; i >= 0; i--) {
      const ta = tarefas[i];
      ta.t += dt;
      const k = Math.min(1, ta.t / ta.dur);
      ta.f(k);
      if (k >= 1) {
        tarefas.splice(i, 1);
        ta.fim();
      }
    }
    // os fogos: uma salva a cada 0,4–0,9 s enquanto dura a festa
    if (festa > 0) {
      festa -= dt;
      proximoFogo -= dt;
      if (proximoFogo <= 0) {
        proximoFogo = 0.4 + Math.random() * 0.5;
        fogos.lancar((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 4, 4.5 + Math.random() * 2.5);
      }
    }
    fogos.update(dt);
    // a árvore em festa: uma onda de cores subindo pelo fio, sem parar
    if (luzes && luzes.instanceColor && antesDasLuzes.length) {
      const t = performance.now() / 1000;
      for (let i = 0; i < luzes.count; i++) {
        const c = coresDaFesta[(i + Math.floor(t * 3)) % coresDaFesta.length];
        const brilho = 0.75 + 0.25 * Math.sin(t * 6 - i * 0.5);
        luzes.setColorAt(i, tinta.copy(c).multiplyScalar(brilho));
      }
      luzes.instanceColor.needsUpdate = true;
    }
    // a câmera desliza até a tomada pedida
    if (camera && alvo) {
      const k = Math.min(1, dt * 2.2);
      camera.de.lerp(alvo[0], k);
      camera.para.lerp(alvo[1], k);
      // no celular em pé, a lente abre e a câmera recua um tico (de perto, os rostos saíam cortados nas beiradas)
      const l = lenteEmPe(camera.de, camera.para, 50, 1.12, olhoEmPe);
      g0.setCameraOmbro(l.de, camera.para, l.fov);
    }
  });

  const olhoEmPe = new THREE.Vector3();
  const filmar = (t: Tomada, deUmaVez = false): void => {
    alvo = t;
    if (!camera || deUmaVez) camera = { de: t[0].clone(), para: t[1].clone() };
  };

  // as tomadas
  const S = pecas.assento.position;
  const NO_SOFA: Tomada = [v(S.x - 2.35, 1.5, S.z + 1.1), v(S.x - 0.05, 0.92, S.z)];
  const R = relogio.position;
  const NO_RELOGIO: Tomada = [v(R.x + 1.15, R.y - 0.12, R.z + 0.35), v(R.x, R.y, R.z)];
  const J = pecas.janelaDaRua;
  const NA_JANELA: Tomada = [v(J.x - 0.55, 1.3, J.z - 3.0), v(J.x + 0.1, 3.2, J.z + 6)];
  const PI_ = pecas.pista;
  const pista = new THREE.Object3D();
  pista.position.set(PI_.x, 0, PI_.z);
  w.root.add(pista);
  // a tomada da dança, escolhida em doze ângulos de foto: no abraço os rostos se encostam e somem no cabelo de QUALQUER
  // lado, então a dança é filmada de perfil, inteira, com a árvore acesa atrás — e a conversa vem depois da voltinha,
  // com os dois soltos, lado a lado, virados para a câmera (`DE_FRENTE`)
  const DANCA = 4.62;
  const LUZ_NA_DANCA: [number, number, number] = [Math.cos(DANCA) * 14, 8, Math.sin(DANCA) * 14];
  const NA_DANCA = (a: number): Tomada => [
    v(PI_.x + Math.cos(a) * 2.75, 1.75, PI_.z + Math.sin(a) * 2.75),
    v(PI_.x, 0.98, PI_.z),
  ];
  const DE_FRENTE: Tomada = [v(PI_.x + Math.cos(DANCA) * 2.15, 1.32, PI_.z + Math.sin(DANCA) * 2.15), v(PI_.x, 1.0, PI_.z)];

  return {
    esperaAMeiaNoite: () => viva && !g0.flag(MEIA_NOITE),
    async esperarAMeiaNoite(g: GameAPI): Promise<void> {
      const A = ARI.name, Rn = RENAN.name;
      const conversa = async (falas: Array<readonly [string, string]>): Promise<void> => {
        for (const [quem, texto] of falas) {
          if (!viva) return;
          await g.say([texto], quem);
        }
      };
      let manha = false;
      g.lockPlayer(true);
      g.ridePlayer(pecas.assento, v(-0.52, 0.02, 0), 1, 0);
      g.rideCompanion(pecas.assento, v(0.52, 0.02, 0), 1, 0);
      g.setSitting(true);
      noite.luzDe(LUZ_NO_SOFA);
      filmar(NO_SOFA, true);
      try {
        await animar(0.8);
        await conversa([
          [A, 'Olha o relógio: faltam cinco minutos pra meia-noite.'],
          [Rn, 'A gente aguentou a ceia inteira, o Papai Noel e os presentes. Cinco minutinhos a gente aguenta.'],
          [A, 'Só a gente, a árvore piscando e a neve na janela.'],
        ]);
        if (!viva) return;

        // o tempo passa: o relógio corre até 23:59:50
        correndo = false;
        filmar(NO_RELOGIO);
        const de = hora, ate = 23 * 3600 + 59 * 60 + 50;
        await animar(2.6, (k) => { hora = de + (ate - de) * suave(k); acertar(); });
        if (!viva) return;
        await g.say(['Dez segundos!'], Rn);
        if (!viva) return;
        // a contagem: o ponteiro dos segundos, um tique de cada vez
        for (let i = 0; i < 10; i++) {
          g.som('clique');
          const de2 = hora;
          await animar(0.62, (k) => { hora = de2 + Math.min(1, k * 6); acertar(); });
          if (!viva) return;
        }
        hora = 24 * 3600;
        acertar();

        // meia-noite: o sino, o relógio pulsando, a árvore em festa e os fogos
        g.som('sino');
        relogio.scale.setScalar(1);
        await animar(0.5, (k) => relogio.scale.setScalar(1 + 0.12 * Math.sin(k * Math.PI)));
        g.som('sino');
        if (luzes?.instanceColor) for (let i = 0; i < luzes.count; i++) { const c = new THREE.Color(); luzes.getColorAt(i, c); antesDasLuzes.push(c); }
        festa = 30;
        proximoFogo = 0;
        filmar(NA_JANELA);
        await animar(0.9);
        g.som('sino');
        await animar(1.6);
        if (!viva) return;
        await conversa([
          [Rn, 'Meia-noite! Feliz Natal, bebito.'],
          [A, 'Feliz Natal! Olha os fogos lá na rua…'],
        ]);
        if (!viva) return;

        // a dança, na frente da árvore: levantam por baixo da tela escura
        await g.escurecerTela(true);
        g.setSitting(false);
        pista.rotation.y = 0;
        g.ridePlayer(pista, v(-0.3, 0, 0), 1, Math.PI / 2);
        g.rideCompanion(pista, v(0.3, 0, 0), 1, -Math.PI / 2);
        g.dancaLenta(Rn);
        noite.luzDe(LUZ_NA_DANCA);
        filmar(NA_DANCA(DANCA), true);
        await g.escurecerTela(false);
        let giro = 0;
        await animar(9, (k) => {
          giro = k * 9;
          pista.rotation.y = Math.sin(giro * 0.35) * 0.18;
          filmar(NA_DANCA(DANCA + Math.sin(giro * 0.3) * 0.16));
        });
        if (!viva) return;
        await g.voltinhaNaDanca();
        g.soltarCoracoes(3);
        await animar(2.2);
        if (!viva) return;
        // soltam o abraço e viram para a câmera, um do lado do outro, para dizer o que importa olhando para nós
        g.dancaLenta(null);
        const deLado = pista.rotation.y;
        filmar(DE_FRENTE);
        await animar(1.1, (k) => {
          const s = suave(k);
          pista.rotation.y = deLado * (1 - s);
          const x = 0.3 + 0.16 * s, virar = Math.PI / 2 + (Math.PI / 2 - 0.38) * s;
          g.ridePlayer(pista, v(-x, 0, 0), 1, virar);
          g.rideCompanion(pista, v(x, 0, 0), 1, -virar);
        });
        if (!viva) return;
        await animar(0.5);
        await conversa([
          [A, 'O nosso primeiro Natal na nossa sala.'],
          // ("o primeiro de muitos" é a frase do cartão do Renan, na última noite: guardada para lá)
          [Rn, 'E eu não trocaria esse lugar por nenhum outro.'],
        ]);
        if (!viva) return;
        g.soltarCoracoes(3);
        await animar(0.9);
        g.setFlag(MEIA_NOITE);
        const sofa = w.interactables.find((i) => i.id === 'casa:sofa');
        if (sofa) { sofa.label = 'Sentar no sofá'; sofa.icon = '🛋️'; }
        g.unlock({
          id: 'natal-2026-meia-noite', title: 'Meia-noite na sala', place: 'Casa do Ari', icon: '🕛',
          note: 'Depois da ceia, os dois esperaram a meia-noite no sofá, contando o ponteiro do relógio. No sino, os fogos estouraram por cima da rua, e eles dançaram na frente da árvore.',
        });

        // o sono: voltam para o sofá e cochilam ali mesmo; o dia 25 chega por baixo da cortina
        await conversa([
          [Rn, 'Bora deitar? Amanhã é Natal o dia inteiro.'],
          [A, 'Só mais um pouquinho aqui no sofá, olhando a árvore…'],
        ]);
        if (!viva) return;
        await g.escurecerTela(true);
        g.ridePlayer(pecas.assento, v(-0.52, 0.02, 0), 1, 0);
        g.rideCompanion(pecas.assento, v(0.52, 0.02, 0), 1, 0);
        g.setSitting(true);
        noite.luzDe(LUZ_NO_SOFA);
        filmar(NO_SOFA, true);
        await g.escurecerTela(false);
        await animar(1.2);
        if (!viva) return;
        await g.escurecerTela(true, 'sono');
        // por baixo da cortina: amanhece no dia de Natal
        g.setFlag(DIA_DE_NATAL);
        g.trocarMusica(null); // a canção da noite dá lugar à música de sempre da casa
        noite.amanhecer();
        g.luzDoCeu({ sunDir: LUZ_NO_SOFA }); // (o bom dia ainda é filmado da TV)
        manha = true;
        luzDeNatalNaSala(w, false);
        festa = 0;
        relogio.visible = false;
        fogos.group.visible = false;
        if (luzes?.instanceColor) antesDasLuzes.forEach((c, i) => luzes.setColorAt(i, c));
        antesDasLuzes.length = 0;
        if (luzes?.instanceColor) luzes.instanceColor.needsUpdate = true;
        await animar(1.4);
        await g.escurecerTela(false, 'sono');
        g.som('passarinho');
        await animar(0.6);
        if (!viva) return;
        await conversa([
          [A, 'A gente dormiu no sofá… Bom dia. Feliz Natal!'],
          [Rn, 'Feliz Natal! Vamos ver o Villa-Lobos? Hoje a turma toda vai estar lá.'],
        ]);
        g.toast('O Villa-Lobos amanheceu enfeitado para o Natal 🎄', '🎄');
      } finally {
        if (viva) {
          g.dancaLenta(null);
          noite.luzDe(null);
          if (manha) g.luzDoCeu(null);
          g.setSitting(false);
          g.setCameraOmbro(null);
          alvo = null;
          camera = null;
          g.releasePlayer(S.x - 1.2, S.z - 0.5, -Math.PI / 2);
          g.releaseCompanion(S.x - 1.2, S.z + 0.6, -Math.PI / 2);
          g.lockPlayer(false);
        }
      }
    },
  };
}
