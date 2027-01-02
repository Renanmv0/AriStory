import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { Clotilde } from '../../entities/bichos/aeroporto/Clotilde';
import type { Themba } from '../../entities/bichos/aeroporto/Themba';
import { PALETTE as P } from '../../palette';
import { BOTAO, CHAVE, CONSOLE } from '../../world/aeroporto/comandosDoCockpit';
import { GritoNoAr } from '../../world/natal/faixaDaTorcida';
import { ritmoDoAeroporto, suave } from './ajudantes';
import type { Palco } from './decolagem';
import { A, CLOTILDE, conversa, R, RAMON, THEMBA } from './prosa';
import { TOMADAS } from './tomadasDoVoo';

/**
 * ================================ A PARTIDA: os dois ligando o avião, botão por botão
 *
 * (Pedido do Renan, 2026-12-22: "quero que a animação do voo saindo seja muito bem feita… com quem está pilotando
 * apertando os botões pra ligar e checando tudo, ainda com a personalidade deles".)
 *
 * Cada um aperta do seu jeito. A CLOTILDE pula do assento para cima do console e BICA os botões, em fila, no compasso, e
 * confere tudo na lista. O THEMBA é da cerimônia: estica o pescoço até o painel do alto, namora a chave, encosta o bico
 * — e erra uma. O contato é de verdade: a ponta do bico no botão (`contatos` guarda a distância de cada um, em metros,
 * para o teste).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const NO_CONSOLE = CONSOLE.y + 0.002;

export class CabineEmServico {
  readonly contatos: Array<{ quem: string; botao: number; longe: number }> = [];
  private readonly casaC: THREE.Vector3; private readonly casaT: THREE.Vector3;
  private readonly gritos = [new GritoNoAr(P.falaClotilde), new GritoNoAr(P.falaThemba)];
  private readonly coracao = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  private noAssento = true; private limpou = 0;

  constructor(private readonly g: GameAPI, private readonly p: Palco) {
    this.casaC = this.c.group.position.clone(); this.casaT = this.t.group.position.clone(); const v = V(0, 0, 0);
    this.gritos.forEach((s, i) => { p.w.root.add(s.sprite); void i; }); const f = V(0, 0, 0), r = V(0, 0, 0), u = V(0, 0, 0);
    p.w.onUpdate((dt) => {
      this.gritos.forEach((s, i) => { if (!s.gritando) return; (i ? this.t : this.c).cabeca.getWorldPosition(v); v.y += i ? 0.26 : 0.2;
        // o balão do mesmo tamanho em toda tomada, e sempre inteiro dentro da tela (longe do botão do menu)
        const q = p.cam.vista; f.copy(q.para).sub(q.de).normalize(); r.crossVectors(f, V(0, 1, 0)).normalize(); u.crossVectors(r, f); v.sub(q.de); const reto = v.dot(f), fundo = Math.max(0.8, reto); v.addScaledVector(f, fundo - reto); const meia = fundo * Math.tan((q.fov * Math.PI) / 360), larga = meia * (innerWidth / innerHeight), W = Math.min(meia * 0.92, larga * 1.1); s.tamanho = W;
        const y = v.dot(u), x = v.dot(r), y1 = Math.min(y, meia * 0.94 - W * 0.5 - 0.12), lado = y - y1 > W * 0.12 ? (x > 0 ? -0.62 : 0.62) * W : 0, x1 = Math.min(larga * (innerWidth < innerHeight ? 0.56 : 0.82) - W * 0.5, Math.max(-larga * 0.97 + W * 0.5, x + lado)); v.addScaledVector(u, y1 - y).addScaledVector(r, x1 - x).add(q.de); s.sprite.position.set(v.x, 0, v.z); s.sprite.userData.altura = v.y; s.update(dt * ritmoDoAeroporto.vezes); });
      if (p.cockpit.comandos.chuva) { this.limpou -= dt; if (this.limpou <= 0) { this.limpou = 0.53; g.som('limpador'); } }
    });
  }
  private get c(): Clotilde { return this.p.turma.clotilde; }
  private get t(): Themba { return this.p.turma.themba; }

  /** um chamado curto, em balão: a cena não para */
  ela(texto: string, s = 1.3): void { this.gritos[0].gritar(texto, s); }
  ele(texto: string, s = 1.3): void { this.gritos[1].gritar(texto, s); }
  /** um item novo na tela do meio; devolve quem dá o visto */
  item(texto: string): () => void { const i = { texto, feito: false }; this.p.cockpit.telas.estado.lista.push(i); return () => { i.feito = true; }; }

  // ================================================================ a Clotilde
  /** o pulo de galinha (asas batendo) até um ponto */
  private async pular(para: THREE.Vector3, arco: number, s = 0.46): Promise<void> {
    const c = this.c, de = c.group.position.clone(); c.tarefa = 'pular'; this.g.som('asas');
    await this.p.t.durante(s, (k) => { c.group.position.lerpVectors(de, para, suave(k)); c.group.position.y += arco * 4 * k * (1 - k); });
  }
  async subirNoConsole(x = 8.9, z = 0): Promise<void> { this.noAssento = false; this.c.sentado = false; await this.pular(V(x, NO_CONSOLE, z), 0.2); this.c.tarefa = 'esperar'; }
  async voltarAoAssento(): Promise<void> { if (this.noAssento) return; this.noAssento = true; this.c.group.rotation.y = Math.PI / 2; await this.pular(this.casaC, 0.22); this.c.sentado = true; this.c.tarefa = 'pilotar'; }

  /** uma BICADA num ponto: anda até lá num passinho, tomba, bate e fica meio abaixada, pronta para a próxima */
  private async bicarEm(alvo: THREE.Vector3, bateu: () => void, passo = 0.17, rumo = Math.PI / 2): Promise<void> {
    const c = this.c, t = this.p.t, b = c.bicada; b.alto = alvo.y - NO_CONSOLE; const f = Clotilde.tombo(b.alto).frente, de = c.group.position.clone(), g0 = c.group.rotation.y, para = V(alvo.x - Math.sin(rumo) * f, NO_CONSOLE, alvo.z - Math.cos(rumo) * f), k0 = b.k; c.encarar(para.x + Math.sin(rumo) * 5, para.z + Math.cos(rumo) * 5);
    await t.durante(passo, (k) => { c.group.position.lerpVectors(de, para, k); c.group.position.y += Math.sin(k * Math.PI) * 0.03; c.group.rotation.y = g0 + (rumo - g0) * k; b.k = k0 + (0.42 - k0) * k; });
    await t.durante(0.075, (k) => { b.k = 0.42 + 0.58 * k * k; }); await t.esperar(0.04); bateu(); await t.durante(0.11, (k) => { b.k = 1 - 0.55 * suave(k); });
  }
  async bicar(i: number, acende = true, passo?: number): Promise<void> {
    const alvo = this.p.cockpit.comandos.ponto(i); await this.bicarEm(alvo, () => { this.contatos.push({ quem: 'clotilde', botao: i, longe: this.c.pontaDoBico().distanceTo(alvo) }); this.p.cockpit.comandos.apertar(i, acende); this.g.som('tecla'); }, passo);
  }
  async aprumar(): Promise<void> { const b = this.c.bicada, k0 = b.k; await this.p.t.durante(0.2, (k) => { b.k = k0 * (1 - suave(k)); }); b.k = 0; }

  // ================================================================ o Themba
  /** o bico dele numa chave do alto: chega, namora de perto, encosta */
  async encostar(i: number, op: { namora?: number; bateu?: () => void; acende?: boolean } = {}): Promise<void> {
    const t = this.p.t, k = this.p.cockpit.comandos, alvo = k.ponto(i); this.t.mira = { p: alvo, x: -0.33, y: 0.37, k: 0 }; await t.esperar(op.namora ?? 0.45); const m = this.t.mira;
    await t.durante(0.24, (q) => { m.k = suave(q); }); await t.esperar(0.12); this.contatos.push({ quem: 'themba', botao: i, longe: this.t.pontaDoBico().distanceTo(alvo) }); k.apertar(i, op.acende ?? true); this.g.som('chavinha'); op.bateu?.(); await t.esperar(0.1); await t.durante(0.22, (q) => { m.k = 1 - suave(q); });
  }
  recolherOPescoco(): void { this.t.mira = null; }
  /** chega para o lado do console (as asas são curtas) ou volta para o meio do assento */
  async chegarPerto(sim: boolean, s = 0.5): Promise<void> { const g = this.t.group, de = g.position.clone(), para = sim ? V(9.42, this.casaT.y, -0.56) : this.casaT; if (!sim) this.t.agarra[0] = this.t.agarra[1] = null; await this.p.t.durante(s, (k) => { g.position.lerpVectors(de, para, suave(k)); }); }

  // ================================================================ os dois
  /** as telas acordando, uma por uma */
  async acordarAsTelas(s = 2.0): Promise<void> { const l = this.p.cockpit.telas.estado.luz; this.g.som('telasLigando'); const ordem = [2, 1, 3, 0, 4]; await this.p.t.durante(s, (k) => { ordem.forEach((q, i) => { l[q] = Math.min(1, Math.max(0, (k * 1.5 - i * 0.12))); }); }); l.fill(1); }
  girarOManche(rola: number, puxa: number): void { this.p.cockpit.manche(rola, puxa); for (const b of [this.c, this.t]) { b.manche.rola = rola; b.manche.puxa = puxa; } }
  async manche(rola: number, puxa: number, s = 0.6): Promise<void> { const r0 = this.t.manche.rola, p0 = this.t.manche.puxa; await this.p.t.durante(s, (k) => { const q = suave(k); this.girarOManche(r0 + (rola - r0) * q, p0 + (puxa - p0) * q); }); }
  /** o ponteiro de um motor subindo junto com as pás */
  motor(i: 0 | 1, forca: number, s: number): Promise<void> { const e = this.p.cockpit.telas.estado, m0 = e.motor[i]; this.p.fora.motores[1 - i] = forca; return this.p.t.durante(s, (k) => { e.motor[i] = m0 + (forca - m0) * suave(k); }); }

  /**
   * AS MANETES, JUNTOS: ela empurra a dela com o corpo inteiro, em cima do console, as patas correndo; ele põe a asa na
   * outra. As duas sobem ao mesmo tempo.
   */
  async forcaTotal(primeira: boolean): Promise<void> {
    const { t, cockpit: k, fora } = this.p, c = this.c, T = this.t; const segurar = (): void => { k.coracao(0, this.coracao[0]); k.coracao(1, this.coracao[1]); this.coracao[2].copy(this.coracao[1]).add(V(-0.03, 0.02, 0.026)); this.coracao[3].copy(this.coracao[1]).add(V(-0.03, 0.02, -0.022)); this.coracao[0].add(V(-0.02, 0.04, -0.02)); c.agarra[0] = this.coracao[2]; c.agarra[1] = this.coracao[3]; T.agarra[0] = this.coracao[0]; c.group.position.set(this.coracao[1].x - 0.37, NO_CONSOLE, 0.05); };
    await Promise.all([this.subirNoConsole(k.coracao(1).x - 0.37, 0.05), this.chegarPerto(true)]); this.p.cam.cortar(TOMADAS.juntos); T.tarefa = 'manete'; T.agarra[1] = V(9.6, 0.82, -0.97); segurar(); c.tarefa = 'empurrar'; await t.esperar(primeira ? 0.7 : 0.25); if (primeira) { this.ela('Juntos?', 1.1); await t.esperar(1.2); this.ele('Juntos.', 1.1); await t.esperar(0.9); }
    this.g.som('manete'); this.g.som('turbina'); const e = k.telas.estado, m0 = e.motor[0]; fora.motores[0] = fora.motores[1] = 1; let cortou = false; await t.durante(primeira ? 1.9 : 1.2, (q) => { const s = suave(q); if (q > 0.4 && !cortou) { cortou = true; this.p.cam.cortar(TOMADAS.tras); } k.empurrar(s); e.motor[0] = e.motor[1] = m0 + (0.98 - m0) * s; fora.velocidade = s * 8; segurar(); c.group.position.y += Math.abs(Math.sin(q * 26)) * 0.012; });
    await t.esperar(0.35); c.agarra[0] = c.agarra[1] = null; await Promise.all([this.voltarAoAssento(), this.chegarPerto(false)]); T.tarefa = 'pilotar';
  }

  /** a alavanca do TREM: ela pula, dá uma bicada por baixo, e a rodinha sobe */
  async recolherOTrem(): Promise<void> {
    const a = this.p.cockpit.comandos.trem; await this.subirNoConsole(9.36, 0.12); const ponta = V(10.0 - Math.cos(0.5) * 0.14, 0.86 - Math.sin(0.5) * 0.14 + 0.03, 0.36), rumo = Math.atan2(ponta.x - 9.44, ponta.z - 0.12);
    await this.bicarEm(ponta, () => { this.contatos.push({ quem: 'clotilde', botao: -1, longe: this.c.pontaDoBico().distanceTo(ponta) }); this.g.som('chavinha'); }, 0.2, rumo); void this.aprumar(); await this.p.t.durante(0.32, (k) => { a.rotation.z = 0.5 - suave(k); });
  }

  /** o que se conta na tela enquanto corre e sobe */
  medir(): void { const e = this.p.cockpit.telas.estado, f = this.p.fora; e.velocidade = f.velocidade * 3.2; e.altura = f.altura * 12; e.nariz = f.nariz; }

  // ================================================================ A PARTIDA INTEIRA (no portão)
  async partida(primeira: boolean, porFora: (sim: boolean) => void, soMotores = false): Promise<void> {
    const { g } = this, { t, cam, fora, cockpit: k } = this.p, c = this.c, T = this.t, com = k.comandos; const fala = (l: Parameters<typeof conversa>[1]): Promise<void> => conversa(g, l);
    if (soMotores) k.telas.estado.luz.fill(1);
    else {
    if (primeira) { c.tarefa = 'lista'; T.tarefa = 'orgulho'; await fala([[CLOTILDE, 'Lista de partida. Trinta e oito itens. Sem suspirar, comandante.'], [THEMBA, 'Nem um?'], [CLOTILDE, '…Um.'], [THEMBA, 'Haaah.']]); }
    // ---- ela: a bateria, e o painel acorda
    T.tarefa = 'pilotar'; void cam.ir(TOMADAS.console, primeira ? 0.8 : 0.01); await this.subirNoConsole(); if (primeira) { this.ela('Bateria!'); await t.esperar(0.5); } await this.bicar(BOTAO.bateria); void this.aprumar(); com.acender(true, (i) => i < 24 && i % 7 === 3); await cam.ir(TOMADAS.telas, primeira ? 0.5 : 0.02); this.item('BATERIA')(); await this.acordarAsTelas(primeira ? 2.1 : 1.0); await t.esperar(primeira ? 0.5 : 0.1);
    // ---- ela: a fileira inteira, no compasso
    await cam.ir(TOMADAS.console, primeira ? 0.6 : 0.02); const fila: ReadonlyArray<readonly [number, string]> = [[BOTAO.luz, 'Luz!'], [BOTAO.radio, 'Rádio!'], [BOTAO.ar, 'Ar!'], [BOTAO.cafe, 'Café!'], [BOTAO.cinto, 'Cintos!']];
    for (const [i, nome] of fila) { const visto = this.item(nome.slice(0, -1).toUpperCase()); this.ela(nome, 0.75); await this.bicar(i, true, primeira ? 0.24 : 0.13); if (i === BOTAO.cinto) g.som('plimDoCinto'); visto(); if (primeira) await t.esperar(0.16); }
    for (const i of [19, 22, 23, 20]) await this.bicar(i, true, 0.09); await this.aprumar(); c.tarefa = 'bronca'; if (primeira) { this.ela('Pronto. Sua vez.', 1.5); await t.esperar(1.3); }
    // ---- ele: as bombas, com cerimônia
    void this.voltarAoAssento(); cam.cortar(TOMADAS.alto); await t.esperar(primeira ? 0.4 : 0.05); const bombas = this.item('BOMBAS');
    if (primeira) {
      await this.encostar(CHAVE.bomba1, { namora: 0.9 }); this.ele('Bom dia, bomba um.', 1.5); await t.esperar(0.9); await this.encostar(CHAVE.bomba2, { namora: 0.4 }); this.ele('Bom dia, bomba dois.', 1.3); await t.esperar(0.6);
      this.t.mira!.k = 0; await fala([[CLOTILDE, 'Comandante. Sem namorar o avião.'], [THEMBA, 'Ele acorda melhor com carinho.']]); await this.encostar(CHAVE.bomba3, { namora: 0.2 }); bombas();
      // o botão errado
      void cam.ir(TOMADAS.tras, 0.9); await this.encostar(CHAVE.chuva, { namora: 0.7, bateu: () => { com.chuva = true; } }); this.recolherOPescoco(); T.tarefa = 'discursar'; await t.esperar(1.0); await fala([[THEMBA, 'Vejam! O avião está acenando pra nós!'], [CLOTILDE, 'Isso é o limpador, comandante.'], [THEMBA, '…'], [THEMBA, 'Está acenando pra nós COM o limpador.']]); T.tarefa = 'pilotar'; await this.encostar(CHAVE.chuva, { namora: 0.1, acende: false, bateu: () => { com.chuva = false; } });
    } else { for (const b of [CHAVE.bomba1, CHAVE.bomba2, CHAVE.bomba3]) await this.encostar(b, { namora: 0.05 }); bombas(); }
    }
    // ---- ele: as duas partidas, de tampinha vermelha
    await cam.ir(TOMADAS.alto, primeira ? 0.7 : 0.4); const abrir = async (i: 0 | 1): Promise<void> => { const tp = com.tampinhas[i]; this.t.mira = { p: com.ponto(CHAVE.motor1 + i).add(V(0, 0.05, 0.03)), x: -0.33, y: 0.37, k: 0 }; await t.durante(0.4, (q) => { if (this.t.mira) this.t.mira.k = suave(q) * 0.7; }); g.som('clique'); await t.durante(0.2, (q) => { tp.rotation.x = -1.9 * suave(q); }); };
    if (primeira) { c.tarefa = 'lista'; this.ela('Motor um.', 1.2); await t.esperar(0.5); } const um = this.item('MOTOR UM'); await abrir(0); await this.encostar(CHAVE.motor1, { namora: primeira ? 0.5 : 0.05 });
    porFora(true); cam.cortar({ de: V(7.5, -1.3, 7.7), para: V(3.5, -1.72, 4.5), fov: 46, fovEmPe: 62, fixa: true }); g.som('motorPartindo'); await t.esperar(0.5); fora.baforar(1); void cam.ir({ de: V(6.5, -1.42, 6.6), para: V(3.5, -1.78, 4.6), fov: 46, fovEmPe: 62, fixa: true }, primeira ? 2.9 : 1.6); await this.motor(0, 0.42, primeira ? 3.0 : 1.7); porFora(false); um();
    // (das outras vezes o motor dois pega junto e o flape já sai armado: a pressa de quem quer voar de novo)
    if (!primeira) { com.tampinhas[1].rotation.x = -1.9; com.apertar(CHAVE.motor2, true); com.acender(true, (i) => i === CHAVE.luzes || i === CHAVE.gelo); this.recolherOPescoco(); com.flape.rotation.z = -0.35; fora.flape = 1; cam.cortar(TOMADAS.telas); g.som('motorPartindo'); await this.motor(1, 0.42, 1.0); this.item('MOTOR DOIS')(); this.item('FLAPES')(); await t.esperar(0.5); c.tarefa = T.tarefa = 'pilotar'; return; }
    cam.cortar(TOMADAS.telas); T.tarefa = 'orgulho'; await t.esperar(0.5); const dois = this.item('MOTOR DOIS'); await cam.ir(TOMADAS.alto, 0.6); await abrir(1); await this.encostar(CHAVE.motor2, { namora: 0.1 }); this.recolherOPescoco(); g.som('motorPartindo'); fora.baforar(0); void cam.ir(TOMADAS.telas, 0.5); await this.motor(1, 0.42, 2.0); dois(); com.acender(true, (i) => i === CHAVE.luzes || i === CHAVE.gelo);
    cam.cortar(TOMADAS.frente); T.tarefa = 'orgulho'; await fala([[THEMBA, 'Está ouvindo, Clotilde? Ele está cantando.'], [CLOTILDE, 'Está em fá. Dentro da tolerância.']]);
    // ---- os comandos: os dois manches juntos, e o flape
    c.tarefa = T.tarefa = 'pilotar'; const co = this.item('COMANDOS'); await cam.ir(TOMADAS.frente, 0.3); this.ela('Esquerda!', 0.9); await this.manche(-0.55, 0, 0.5); await t.esperar(0.25); this.ela('Direita!', 0.9); await this.manche(0.55, 0, 0.7); await t.esperar(0.25); this.ela('Puxa!', 0.8); await this.manche(0, 1, 0.5); await t.esperar(0.2); await this.manche(0, 0, 0.4); co();
    const flape = this.item('FLAPES'); this.ela('Flape, comandante.', 1.3); await cam.ir(TOMADAS.manetes, 0.7); await this.chegarPerto(true, 0.4); T.tarefa = 'manete'; const no = V(0, 0, 0), alav = (): void => { const a = com.flape.rotation.z; no.set(9.7 - Math.sin(a) * 0.15, 0.6 + Math.cos(a) * 0.15, -0.14); }; alav(); T.agarra[0] = no; await t.esperar(0.5); g.som('chavinha'); await t.durante(0.35, (q) => { com.flape.rotation.z = 0.35 - suave(q) * 0.7; alav(); }); T.agarra[0] = null;
    cam.cortar(TOMADAS.asa); g.som('portaoEletrico'); await t.durante(2.2, (q) => { fora.flape = suave(q); }); flape(); await this.chegarPerto(false, 0.05); T.tarefa = 'pilotar'; cam.cortar(TOMADAS.dois); await fala([[A, 'Renan. A asa ESTICOU.'], [R, 'É o flape. Ajuda a subir.'], [A, 'Que nem abrir os braços?'], [R, 'Igualzinho.']]);
    // ---- o rádio: o discurso dele, o corte dela, e a torre
    cam.cortar(TOMADAS.ele); T.tarefa = 'discursar'; await fala([[THEMBA, 'Senhoras, senhores… e bebitos. Aqui é o comandante. O céu não é um lugar. O céu é uma perg—']]); await this.subirNoConsole(8.84, 0); cam.cortar(TOMADAS.console); await this.bicar(BOTAO.microfone, false); await this.aprumar(); c.tarefa = 'bronca'; await fala([[CLOTILDE, 'Obrigada, comandante.']]); cam.cortar(TOMADAS.frente); g.som('avisoDoAeroporto');
      await fala([[RAMON, '(no rádio) ¡Atención, voo doze-doze! Pista livre. Meu coração, não.'], [CLOTILDE, 'Copiado, torre. A primeira parte.']]); await this.voltarAoAssento(); c.tarefa = 'lista';
  }

  /** o corredor recua, e o avião sai andando do portão */
  async sairDoPortao(porFora: (sim: boolean) => void, s = 1): Promise<void> {
    const { t, cam, fora } = this.p; porFora(true); this.g.som('portaoEletrico'); const em = V(20.5, 1.5, -8.2); cam.cortar({ de: em, para: V(8.2, 0.1, -4.2), fov: 50, fovEmPe: 74, fixa: true }); await t.durante(2.0 * s, (k) => { fora.recuo = suave(k); }); this.g.som('turbina'); const fov = innerWidth / innerHeight < 0.8 ? 74 : 50;
    await t.durante(3.6 * s, (k) => { fora.taxi = 13 * k * k; this.g.setCameraOmbro(em, V(8.2 + fora.taxi * 0.78, 0.1 + k * 0.2, -4.2 + suave(k) * 3.4), fov); });
  }
}
