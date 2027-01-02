import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { uvDeParede } from '../acabamento';
import { fundir, juntarCores } from '../fundir';
import { extrudar, geoFlor, geoFolha, Lote } from '../lojaDeRoupas';
import { hex, macia, por, texturaDePlaca, torneado, tubo } from '../moveisDaBoutique';
import { aguaDeTelhas } from '../restauranteDoClube';
import { novaTextura, sorteio } from '../texturasDeChao';
import { veioDeMadeira } from '../texturasDeCasa';
import { reboco } from '../texturasDeFachada';
import { FumacaDeChamine } from '../chales/construcao';
import { haste, rolo } from '../aeroporto/kit';

/**
 * A ESTAÇÃO do aeroportinho, por fora (`scenes/aeroportinho.ts`): uma casa térrea de cidade pequena que também é terminal.
 * Reboco creme com a barra azul, telha de barro, duas portas (a de quem chega do avião e a de quem vai para a rua), as
 * janelas com flor, a chaminé do fogão a lenha e a placa pintada à mão, que é a piada: "Aeroporto Internacional".
 *
 * As janelas têm SALA de verdade atrás (a lição da casa grande: o Renan não quer janela que é desenho). A frente é o `+Z`,
 * em `z = ESTACAO.fundo / 2`; o beiral avança pouco (cada metro dele esconde 95 cm de parede da câmera).
 */
export const ESTACAO = { largura: 12, fundo: 6, parede: 3.05, cumeeira: 5.05, portaDaPista: -3.35, portaDaRua: 3.35, porta: 1.36, altoDaPorta: 2.25 } as const;
const E = ESTACAO, L = E.largura / 2, F = E.fundo / 2;
export const madeiraDaEstacao = (cor: number): THREE.MeshToonMaterial => toon(cor, { mapa: veioDeMadeira() });
export const ret = (x0: number, y0: number, x1: number, y1: number): THREE.Vector2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => new THREE.Vector2(x, y));

/** a letra da placa: pintada à mão, um tico torta */
export function pintarPlaca(c: CanvasRenderingContext2D, w: number, h: number): void {
  c.fillStyle = hex(P.estacaoParede); c.fillRect(0, 0, w, h); c.strokeStyle = hex(P.estacaoFaixa); c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28);
  c.fillStyle = hex(P.estacaoFaixa); c.textAlign = 'center'; c.textBaseline = 'middle'; let x = 0; const frase = 'AEROPORTO INTERNACIONAL'; c.font = '700 84px Fredoka, Nunito, sans-serif'; const W = c.measureText(frase).width, k = Math.min(1, (w - 190) / W); x = w / 2 - (W * k) / 2;
  const r = sorteio(77); for (const l of frase) { const lw = c.measureText(l).width * k; c.save(); c.translate(x + lw / 2, h * 0.4 + (r() - 0.5) * 7); c.rotate((r() - 0.5) * 0.07); c.scale(k, 1); c.fillText(l, 0, 0); c.restore(); x += lw; }
  c.fillStyle = hex(P.carameloEscuro); c.font = '600 40px Nunito, sans-serif'; c.fillText('(veio um voo de Portugal em 1987)', w / 2, h * 0.76);
  for (const s of [-1, 1]) { c.save(); c.translate(w / 2 + s * (w / 2 - 62), h * 0.42); c.scale(s, 1); c.fillStyle = hex(P.birutaListra); c.beginPath(); c.ellipse(0, 0, 26, 8, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-6, 0); c.lineTo(-18, -24); c.lineTo(-10, -24); c.lineTo(10, 0); c.lineTo(-10, 22); c.lineTo(-18, 22); c.fill(); c.restore(); }
}

export class Estacao {
  readonly group = new THREE.Group();
  private readonly fumaca = new FumacaDeChamine(9, 0.8, 0.3);
  private readonly flores = new Lote(geoFlor(), toon(0xffffff, { doubleSide: true }));
  private readonly folhas = new Lote(geoFolha(), toon(0xffffff, { doubleSide: true }));
  private readonly raiz = new THREE.Object3D();

  constructor() {
    const g = this.group; g.userData.peca = 'estacao-da-cidadezinha'; g.add(this.raiz);
    this.paredes(); this.salaAtras(); this.telhado(); this.terraco(); this.flores.montar(g); this.folhas.montar(g);
    const pronta = fundir(juntarCores(g)); this.fumaca.malha.position.set(4.2, 5.55, -1.1); pronta.add(this.fumaca.malha);
  }

  private flor(x: number, y: number, z: number, tam: number, cor: number, gx: number, gy: number): void { this.flores.por(this.raiz, new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(gx, gy, 0)), tam, cor); }
  private folha(x: number, y: number, z: number, tam: number, cor: number, gx: number, gy: number): void { this.folhas.por(this.raiz, new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(gx, gy, 0)), tam, cor); }

  private paredes(): void {
    const g = this.group, mat = toon(P.estacaoParede, { mapa: reboco(1.6) }), barra = toon(P.estacaoFaixa, { mapa: reboco(1.6) }), esq = madeiraDaEstacao(P.estacaoMadeira), branco = P.pneuBranco, m = E.porta / 2;
    const forma = (pts: THREE.Vector2[], furos: THREE.Vector2[][]): THREE.Shape => { const f = new THREE.Shape(pts); for (const q of furos) f.holes.push(new THREE.Path(q)); return f; };
    const quadro = (x: number, z: number, giro: number): THREE.Group => { const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = giro; g.add(q); return q; };
    const janelas: Array<[number, number]> = [[-1.12, 1.24], [1.12, 1.24], [-5.12, 0.86], [5.12, 0.86]], Y0 = 0.98, Y1 = 2.12;
    const comPortas = (y0: number, y1: number, fora = 0): THREE.Vector2[] => { // o contorno da frente com as duas portas recortadas até o chão
      if (y0 > 0) return ret(-L - fora, y0, L + fora, y1); const p: Array<[number, number]> = [[-L - fora, 0]]; for (const x of [E.portaDaPista, E.portaDaRua]) p.push([x - m, 0], [x - m, Math.min(E.altoDaPorta, y1)], [x + m, Math.min(E.altoDaPorta, y1)], [x + m, 0]); p.push([L + fora, 0], [L + fora, y1], [-L - fora, y1]); return p.map(([x, y]) => new THREE.Vector2(x, y));
    };
    const fr = quadro(0, F, 0); por(fr, uvDeParede(extrudar(forma(comPortas(0, E.parede), janelas.map(([x, w]) => ret(x - w / 2, Y0, x + w / 2, Y1))), 0.24, -0.24)), mat);
    // a barra azul de baixo, com o friso (um pedaço entre cada vão)
    const pedacos: Array<[number, number]> = [[-L - 0.02, E.portaDaPista - m - 0.1], [E.portaDaPista + m + 0.1, E.portaDaRua - m - 0.1], [E.portaDaRua + m + 0.1, L + 0.02]];
    for (const [a, b] of pedacos) { por(fr, uvDeParede(new THREE.BoxGeometry(b - a, 0.72, 0.05), (a + b) / 2, 0.36, 0), barra, (a + b) / 2, 0.36, 0.0); por(fr, macia(b - a + 0.02, 0.06, 0.09, 0.02), branco, (a + b) / 2, 0.735, 0.01); }
    // as janelas: caixilho, cruz, veneziana aberta e a jardineira cheia
    for (const [x, w] of janelas) {
      for (const s of [-1, 1]) { por(fr, macia(0.085, Y1 - Y0 + 0.02, 0.13, 0.015), branco, x + s * (w / 2 - 0.02), (Y0 + Y1) / 2, -0.03); if (w > 1) { const v = por(fr, macia(0.4, Y1 - Y0 + 0.06, 0.05, 0.015), P.estacaoPorta, x + s * (w / 2 + 0.23), (Y0 + Y1) / 2, 0.035); void v; for (let i = 0; i < 9; i++) por(fr, new THREE.BoxGeometry(0.31, 0.045, 0.02), P.estacaoFaixa, x + s * (w / 2 + 0.23), Y0 + 0.13 + i * 0.112, 0.064).rotation.x = 0.4; } }
      por(fr, macia(w + 0.1, 0.09, 0.14, 0.015), branco, x, Y1 + 0.0, -0.028); por(fr, macia(0.045, Y1 - Y0, 0.05, 0.01), branco, x, (Y0 + Y1) / 2, -0.04); por(fr, macia(w, 0.045, 0.046, 0.01), branco, x, Y0 + 0.7, -0.041); por(fr, macia(w + 0.18, 0.07, 0.2, 0.02), branco, x, Y0 - 0.03, 0.03);
      por(fr, macia(w + 0.02, 0.19, 0.21, 0.025), esq, x, Y0 - 0.17, 0.15); this.floreira(x, Y0 - 0.075, F + 0.15, w, x * 13);
    }
    // as portas: o batente, a bandeira de vidro e as duas folhas abertas para dentro
    for (const x of [E.portaDaPista, E.portaDaRua]) {
      for (const s of [-1, 1]) { por(fr, macia(0.12, E.altoDaPorta + 0.04, 0.3, 0.02), P.estacaoPorta, x + s * (m - 0.02), E.altoDaPorta / 2, -0.11); const f = new THREE.Group(); f.position.set(x + s * (m - 0.09), 0, -0.27); f.rotation.y = s * 1.28; fr.add(f); por(f, macia(0.56, E.altoDaPorta - 0.14, 0.05, 0.015), P.estacaoPorta, -s * 0.28, E.altoDaPorta / 2 - 0.03, 0); por(f, macia(0.36, 0.9, 0.056, 0.01), P.estacaoVidro, -s * 0.28, 1.45, 0); por(f, macia(0.38, 0.6, 0.062, 0.02), P.estacaoFaixa, -s * 0.28, 0.5, 0); }
      por(fr, macia(E.porta + 0.24, 0.14, 0.34, 0.025), P.estacaoPorta, x, E.altoDaPorta + 0.03, -0.1); por(fr, macia(E.porta - 0.06, 0.04, 0.46, 0.012), P.estacaoMadeiraClara, x, 0.022, -0.1);
      // o capacho e o lampião de parede
      por(fr, macia(1.1, 0.03, 0.6, 0.014), 0xb98a4f, x, 0.016, 0.52); por(fr, macia(0.9, 0.012, 0.4, 0.005), 0xa06f38, x, 0.032, 0.52);
      const lx = x + (x < 0 ? 1 : -1) * (m + 0.26); por(fr, tubo([[lx, 2.0, 0], [lx, 2.12, 0.14], [lx, 2.06, 0.24]], 0.014, 10, 6), P.taxiPreto); por(fr, new THREE.CylinderGeometry(0.05, 0.12, 0.09, 14), P.estacaoPorta, lx, 2.02, 0.24); por(fr, new THREE.SphereGeometry(0.05, 12, 9), toon(P.taxiLuz, { glow: 0.7 }), lx, 1.965, 0.24);
    }
    // os lados com a empena, os fundos
    for (const s of [1, -1]) {
      const q = quadro(s * L, 0, s * Math.PI / 2), furo = ret(-0.55, Y0, 0.55, Y1), f = forma([[-F, 0], [F, 0], [F, E.parede], [0, E.cumeeira - 0.12], [-F, E.parede]].map(([x, y]) => new THREE.Vector2(x, y)), [furo]); const oc = new THREE.Path(); oc.absarc(0, 3.65, 0.34, 0, Math.PI * 2, true); f.holes.push(oc);
      por(q, uvDeParede(extrudar(f, 0.24, -0.24, 24)), mat); por(q, new THREE.TorusGeometry(0.35, 0.05, 9, 28), branco, 0, 3.65, 0.0); por(q, new THREE.CircleGeometry(0.34, 24), P.estacaoVidro, 0, 3.65, -0.12); por(q, macia(0.04, 0.68, 0.04, 0.01), branco, 0, 3.65, -0.09); por(q, macia(0.68, 0.04, 0.036, 0.01), branco, 0, 3.65, -0.09);
      por(q, uvDeParede(new THREE.BoxGeometry(E.fundo + 0.04, 0.72, 0.05), 0, 0.36, 0), barra, 0, 0.36, 0.0); por(q, macia(E.fundo + 0.06, 0.06, 0.09, 0.02), branco, 0, 0.735, 0.01);
      for (const k of [-1, 1]) por(q, macia(0.085, 1.16, 0.13, 0.015), branco, k * 0.53, (Y0 + Y1) / 2, -0.03); por(q, macia(1.2, 0.09, 0.14, 0.015), branco, 0, Y1, -0.028); por(q, macia(0.045, 1.14, 0.05, 0.01), branco, 0, (Y0 + Y1) / 2, -0.04); por(q, macia(1.1, 0.045, 0.046, 0.01), branco, 0, Y0 + 0.7, -0.041); por(q, macia(1.28, 0.07, 0.2, 0.02), branco, 0, Y0 - 0.03, 0.03); por(q, new THREE.PlaneGeometry(1.1, 1.14), toon(P.estacaoParede, { glow: 0.12 }), 0, (Y0 + Y1) / 2, -0.23);
      for (const k of [-1, 1]) { const c = por(q, new THREE.CylinderGeometry(0.17, 0.24, 1.12, 12, 1, true, 0, Math.PI * 2), 0xffffff, k * 0.38, (Y0 + Y1) / 2, -0.17); c.scale.z = 0.22; }
    }
    const fu = quadro(0, -F, Math.PI); por(fu, uvDeParede(extrudar(forma(ret(-L, 0, L, E.parede), []), 0.24, -0.24)), mat); por(fu, uvDeParede(new THREE.BoxGeometry(E.largura + 0.04, 0.72, 0.05), 0, 0.36, 0), barra, 0, 0.36, 0);
    // a caixa de correio, o extintor (um balde de areia) e o mapa da cidade na parede
    { const c = quadro(0, F, 0); por(c, macia(0.3, 0.42, 0.17, 0.05), P.fabricRed, -0.02 + 2.3, 1.42, 0.1); por(c, macia(0.2, 0.03, 0.02, 0.005), P.taxiPreto, 2.28, 1.53, 0.192); por(c, torneado([[0, 0], [0.12, 0], [0.16, 0.28], [0.145, 0.28], [0.11, 0.03], [0, 0.03]], 16), P.birutaListra, -2.28, 1.1, 0.2); por(c, new THREE.TorusGeometry(0.15, 0.009, 6, 18, Math.PI), P.taxiPreto, -2.28, 1.38, 0.2); por(c, new THREE.CylinderGeometry(0.138, 0.138, 0.02, 16), 0xe9cf9b, -2.28, 1.33, 0.2); }
  }
  private floreira(x: number, y: number, z: number, w: number, s: number): void {
    const r = sorteio(Math.abs(Math.round(s * 97)) + 5), cores = [P.fabricRed, P.casinhaRosa, 0xffffff, P.taxiAmarelo]; por(this.group, new THREE.BoxGeometry(w - 0.06, 0.04, 0.15), 0x7d5638, x, y - 0.01, z);
    for (let i = 0; i < w * 26; i++) { const u = x + (r() - 0.5) * (w - 0.04), cai = r() < 0.4; this.flor(u, y + (cai ? -0.02 - r() * 0.13 : 0.06 + r() * 0.13), z + (cai ? 0.115 : (r() - 0.5) * 0.14), 0.05 + r() * 0.03, cores[Math.floor(r() * 4)], 0.4 + r() * 0.8, (r() - 0.5) * 2); this.folha(u, y + (cai ? -0.06 : 0.02), z + (cai ? 0.1 : 0), 0.13 + r() * 0.07, r() < 0.5 ? P.leafMid : P.leafDark, cai ? 0.9 : -0.5 + r() * 0.6, r() * 6.28); }
  }

  /** o que se vê pelas janelas e pelas portas: a parede do fundo, o assoalho, a prateleira, o pendente e as cortininhas */
  private salaAtras(): void {
    const g = this.group, z = F - 1.9; por(g, new THREE.PlaneGeometry(E.largura - 0.5, E.parede), toon(P.casinhaVerde, { glow: 0.16 }), 0, E.parede / 2, z); por(g, new THREE.PlaneGeometry(E.largura - 0.5, 0.9), toon(P.estacaoMadeiraClara, { mapa: veioDeMadeira(), glow: 0.1 }), 0, 0.45, z + 0.01); por(g, new THREE.PlaneGeometry(E.largura - 0.5, 1.8).rotateX(-Math.PI / 2), toon(P.estacaoPiso, { glow: 0.12 }), 0, 0.012, F - 1.05);
    for (const s of [-1, 1]) por(g, new THREE.PlaneGeometry(1.8, E.parede).rotateY(-s * Math.PI / 2), toon(P.casinhaVerde, { glow: 0.12 }), s * (L - 0.26), E.parede / 2, F - 1.05);
    // o balcão com a boleira, as xícaras e a plantinha, atrás das duas do meio
    por(g, macia(3.6, 0.95, 0.5, 0.03), madeiraDaEstacao(P.estacaoMadeira), 0, 0.475, z + 0.35); por(g, macia(3.75, 0.06, 0.62, 0.02), madeiraDaEstacao(P.estacaoMadeiraClara), 0, 0.98, z + 0.36);
    { const b = new THREE.Group(); b.position.set(-1.15, 1.01, z + 0.42); g.add(b); por(b, torneado([[0, 0], [0.1, 0], [0.03, 0.03], [0.03, 0.11], [0.2, 0.13], [0.2, 0.145], [0, 0.145]], 18), 0xffffff); por(b, torneado([[0.05, 0], [0.16, 0], [0.165, 0.1], [0.05, 0.1]], 20), 0xd98e44, 0, 0.145, 0); por(b, torneado([[0.05, 0.1], [0.168, 0.1], [0.15, 0.125], [0.05, 0.12]], 20), P.birutaListra, 0, 0.145, 0); }
    for (let i = 0; i < 3; i++) por(g, torneado([[0, 0], [0.04, 0], [0.06, 0.075], [0.052, 0.075], [0, 0.01]], 12), [P.casinhaAzul, 0xffffff, P.casinhaRosa][i], 0.75 + i * 0.2, 1.01, z + 0.42);
    por(g, macia(2.6, 0.05, 0.22, 0.01), madeiraDaEstacao(P.estacaoMadeira), 0, 1.75, z + 0.12); const r = sorteio(9); for (let i = 0; i < 11; i++) por(g, new THREE.CylinderGeometry(0.055, 0.055, 0.12 + r() * 0.1, 10), [P.casinhaAzul, P.casinhaAmarela, P.fabricRed, 0xffffff, P.casinhaRosa][i % 5], -1.15 + i * 0.23, 1.86, z + 0.13);
    // as cortininhas de meia altura (o bandô de babado)
    for (const [x, w] of [[-1.12, 1.24], [1.12, 1.24], [-5.12, 0.86], [5.12, 0.86]] as const) for (const s of [-1, 1]) { const c = new THREE.PlaneGeometry(w * 0.36, 1.1, 14, 1), p = c.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w * 0.36) + 0.5, baixo = p.getY(i) < 0; p.setZ(i, Math.sin(u * Math.PI * 7) * 0.022); if (baixo) p.setX(i, p.getX(i) * 0.6 + s * w * 0.07); } c.computeVertexNormals(); por(g, c, toon(P.birutaClara, { doubleSide: true, glow: 0.12 }), x + s * w * 0.31, 1.55, F - 0.32); }
  }

  private telhado(): void {
    const g = this.group, sobe = E.cumeeira - E.parede, inc = Math.atan2(sobe, F), beiral = 0.5, agua = Math.hypot(sobe, F) + beiral, meia = L + 0.42, barro = toon(P.estacaoTelha);
    for (const s of [1, -1]) {
      const q = new THREE.Group(); q.position.set(0, E.cumeeira, 0); q.rotation.set(0, s > 0 ? 0 : Math.PI, 0); g.add(q); const a = new THREE.Group(); a.rotation.x = inc; q.add(a);
      por(a, aguaDeTelhas(meia, agua), barro, 0, 0.05, 0); por(a, macia(meia * 2, 0.09, agua, 0.02), madeiraDaEstacao(P.estacaoMadeira), 0, 0.0, agua / 2);
      por(a, macia(meia * 2 + 0.06, 0.17, 0.055, 0.02), P.pneuBranco, 0, 0.03, agua + 0.02); for (const k of [-1, 1]) por(a, macia(0.055, 0.2, agua + 0.04, 0.02), P.pneuBranco, k * (meia + 0.02), 0.055, agua / 2);
      for (let i = 0; i <= 14; i++) por(a, macia(0.07, 0.1, 0.42, 0.015), madeiraDaEstacao(P.estacaoMadeira), -meia + 0.24 + i * ((meia * 2 - 0.48) / 14), -0.08, agua - 0.22); // os caibros à mostra
    }
    const n = 30; for (let i = 0; i < n; i++) { const c = por(g, new THREE.CylinderGeometry(0.125, 0.15, (meia * 2) / n + 0.09, 10, 1, false, 0, Math.PI), P.estacaoTelhaClara, -meia + (i + 0.5) * (meia * 2) / n, E.cumeeira + 0.07, 0); c.rotation.set(0, 0, Math.PI / 2 + 0.02); }
    // a chaminé do fogão a lenha
    por(g, uvDeParede(new THREE.BoxGeometry(0.62, 1.58, 0.62)), toon(P.estacaoParede, { mapa: reboco(1.6) }), 4.2, 4.71, -1.1); por(g, macia(0.78, 0.12, 0.78, 0.03), P.estacaoFaixa, 4.2, 5.46, -1.1); for (const s of [-1, 1]) por(g, macia(0.08, 0.22, 0.6, 0.02), P.estacaoParede, 4.2 + s * 0.24, 5.6, -1.1); por(g, macia(0.76, 0.06, 0.74, 0.02), P.estacaoTelha, 4.2, 5.73, -1.1);
    // a PLACA em pé na beira do telhado, nos dois mourões, com as lampadinhas de baixo
    const zp = F + 0.18, yp = 3.62; por(g, macia(6.3, 1.12, 0.1, 0.03), madeiraDaEstacao(P.estacaoMadeira), 0, yp, zp); por(g, new THREE.PlaneGeometry(6.12, 0.96), toon(0xffffff, { mapa: texturaDePlaca('estacao-placa', 1530, 240, pintarPlaca), glow: 0.05 }), 0, yp, zp + 0.053); for (const s of [-1, 1]) { por(g, macia(0.13, 1.35, 0.13, 0.03), madeiraDaEstacao(P.estacaoMadeira), s * 2.7, yp - 0.1, zp - 0.09); }
    por(g, tubo(Array.from({ length: 13 }, (_, i) => [-3.1 + i * 0.517, yp + 0.62 + (i % 2 ? -0.05 : 0.02), zp + 0.05] as const), 0.008, 60, 5), P.taxiPreto); for (let i = 0; i < 12; i++) por(g, new THREE.SphereGeometry(0.045, 9, 7), toon(P.taxiLuz, { glow: 0.65 }), -2.85 + i * 0.517, yp + 0.55, zp + 0.06);
    // o galo do tempo na cumeeira: um cachorrinho
    const w = new THREE.Group(); w.position.set(-4.9, E.cumeeira + 0.1, 0); w.rotation.y = 0.6; g.add(w); haste(w, P.taxiPreto, 0.018, 0.75, 0, 0, 0, 7); por(w, macia(0.62, 0.02, 0.02, 0.005), P.taxiPreto, 0, 0.42, 0); por(w, macia(0.02, 0.018, 0.62, 0.005), P.taxiPreto, 0, 0.42, 0); { const f = new THREE.Shape(); f.moveTo(-0.22, 0); f.lineTo(-0.16, 0); f.lineTo(-0.15, 0.1); f.lineTo(0.08, 0.1); f.lineTo(0.09, 0); f.lineTo(0.15, 0); f.lineTo(0.16, 0.18); f.lineTo(0.3, 0.2); f.lineTo(0.3, 0.28); f.lineTo(0.2, 0.36); f.lineTo(0.17, 0.43); f.lineTo(0.13, 0.36); f.lineTo(0.08, 0.24); f.lineTo(-0.16, 0.24); f.quadraticCurveTo(-0.3, 0.34, -0.26, 0.42); f.quadraticCurveTo(-0.36, 0.3, -0.22, 0.18); f.closePath(); por(w, new THREE.ExtrudeGeometry(f, { depth: 0.02, bevelEnabled: false }), P.carameloPelo, 0, 0.72, -0.01); }
  }

  /** o terraço da frente: o banco de madeira, os vasos de lata, a balança de malas e o relógio de poste */
  private terraco(): void {
    const g = this.group, mad = madeiraDaEstacao(P.estacaoMadeiraClara), esc = madeiraDaEstacao(P.estacaoMadeira);
    const banco = (x: number): void => { for (const s of [-1, 1]) { por(g, macia(0.07, 0.46, 0.42, 0.02), esc, x + s * 0.78, 0.23, F + 0.42); por(g, macia(0.06, 0.55, 0.06, 0.02), esc, x + s * 0.78, 0.68, F + 0.24).rotation.x = -0.12; } for (let i = 0; i < 4; i++) por(g, macia(1.86, 0.035, 0.095, 0.012), mad, x, 0.475, F + 0.27 + i * 0.105); for (let i = 0; i < 2; i++) por(g, macia(1.86, 0.11, 0.03, 0.012), mad, x, 0.7 + i * 0.16, F + 0.275 - i * 0.02); }; banco(1.0);
    // os vasos de lata pintada
    const lata = (x: number, z: number, r: number, cor: number, s: number): void => { por(g, torneado([[0, 0], [r * 0.92, 0], [r, r * 1.7], [r * 0.9, r * 1.7], [r * 0.86, r * 1.5], [0, r * 1.5]], 20), cor, x, 0, z); por(g, new THREE.TorusGeometry(r * 0.96, 0.014, 6, 22).rotateX(Math.PI / 2), P.pneuBranco, x, r * 0.8, z); const q = sorteio(s); for (let i = 0; i < 26; i++) { const a = q() * 6.28, d = Math.sqrt(q()) * r * 0.95; this.folha(x + Math.sin(a) * d * 0.7, r * 1.55, z + Math.cos(a) * d * 0.7, 0.26 + q() * 0.16, q() < 0.5 ? P.leafMid : P.leafDark, -0.1 - (1 - d / r) * 0.7, a); if (i % 2) this.flor(x + Math.sin(a) * d * 1.15, r * 1.75 + 0.1 + q() * 0.2, z + Math.cos(a) * d * 1.15, 0.07 + q() * 0.03, [P.casinhaRosa, P.fabricRed, 0xffffff, P.taxiAmarelo][s % 4], 0.5, a); } };
    lata(-5.4, F + 0.5, 0.2, P.casinhaAzul, 1); lata(-4.95, F + 0.42, 0.15, P.casinhaAmarela, 2); lata(5.35, F + 0.5, 0.22, P.fabricRed, 3); lata(4.86, F + 0.4, 0.15, P.casinhaVerde, 4); lata(-1.1, F + 0.45, 0.17, P.casinhaRosa, 5);
    // a balança de feira que pesa mala
    { const b = new THREE.Group(); b.position.set(-1.75, 0, F + 0.7); g.add(b); por(b, macia(0.62, 0.12, 0.5, 0.03), P.estacaoFaixa, 0, 0.07, 0); por(b, macia(0.56, 0.03, 0.44, 0.012), P.taxiCromo, 0, 0.145, 0); haste(b, P.estacaoFaixa, 0.035, 1.0, 0, 0.1, -0.24, 10); por(b, new THREE.CylinderGeometry(0.2, 0.2, 0.1, 24).rotateX(Math.PI / 2), P.estacaoFaixa, 0, 1.22, -0.2); por(b, new THREE.CircleGeometry(0.17, 24), toon(0xffffff, { mapa: this.mostrador() }), 0, 1.22, -0.147); }
  }
  private mostrador(): THREE.CanvasTexture { return texturaDePlaca('estacao-balanca', 192, 192, (c, w) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.strokeStyle = '#3b3a40'; c.fillStyle = '#3b3a40'; c.lineWidth = 4; for (let i = 0; i < 24; i++) { c.save(); c.rotate(i * Math.PI / 12); c.beginPath(); c.moveTo(0, -84); c.lineTo(0, i % 6 ? -74 : -66); c.stroke(); c.restore(); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 19px Nunito, sans-serif'; c.fillText('LEVE', 0, -48); c.fillText('PESADA', 0, 32); c.fillText('SAUDADE', 0, 56); c.strokeStyle = '#d8453a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(-34, 44); c.stroke(); c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); }); }

  update(dt: number): void { this.fumaca.update(dt); }
}

/** o chão de LADRILHO HIDRÁULICO (o mesmo dentro e no terraço): a flor de quatro pontas, quase branca */
export function ladrilhoHidraulico(lado = 1.2): THREE.CanvasTexture {
  return novaTextura('ladrilho-hidraulico', lado, (c, s) => {
    const n = 2, u = s / n; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
      c.save(); c.translate(i * u, k * u); c.fillStyle = hex(P.estacaoPisoClaro); c.fillRect(0, 0, u, u);
      c.fillStyle = hex(P.estacaoPiso); c.globalAlpha = 0.78; for (const [x, y] of [[0, 0], [u, 0], [0, u], [u, u]] as const) { c.beginPath(); c.arc(x, y, u * 0.34, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = hex(P.estacaoPisoClaro); for (const [x, y] of [[0, 0], [u, 0], [0, u], [u, u]] as const) { c.beginPath(); c.arc(x, y, u * 0.2, 0, 7); c.fill(); }
      c.fillStyle = hex(P.estacaoFaixa); c.translate(u / 2, u / 2); for (let q = 0; q < 4; q++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(u * 0.17, -u * 0.17, 0, -u * 0.36); c.quadraticCurveTo(-u * 0.17, -u * 0.17, 0, 0); c.fill(); } c.fillStyle = hex(P.taxiAmarelo); c.beginPath(); c.arc(0, 0, u * 0.075, 0, 7); c.fill();
      c.restore(); c.strokeStyle = 'rgba(120,80,60,0.35)'; c.lineWidth = 2; c.strokeRect(i * u, k * u, u, u);
    }
  }, 256);
}
void rolo;
