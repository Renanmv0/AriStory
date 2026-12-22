import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { por, texturaDePlaca } from '../moveisDaBoutique';
import { veioDeMadeira } from '../texturasDeCasa';
import { caixa, comTextura, haste, impressa, juntas, pronta } from './kit';

/** o CAIXOTE DE INSPEÇÃO da Agatha: o tablado em que a coruja fica da altura de quem passa, com a lista de casos na frente */
export const posto = {
  alto: 0.42,
  montar(): THREE.Group {
    const g = new THREE.Group(), veio = veioDeMadeira(), H = 0.42;
    const base = comTextura(caixa(0.78, H - 0.05, 0.66, 0.03, 2), veio, P.aeroRipadoEscuro); base.position.y = (H - 0.05) / 2; g.add(base);
    const tampo = comTextura(caixa(0.86, 0.06, 0.74, 0.025, 2), veio, P.aeroRipado); tampo.position.y = H - 0.03; g.add(tampo);
    por(g, caixa(0.5, 0.012, 0.44, 0.005, 1), P.agathaTweed, 0, H - 0.001, 0);
    for (const s of [-1, 1]) for (const z of [-1, 1]) por(g, caixa(0.05, H - 0.06, 0.05, 0.012, 1), P.boutiqueOuro, s * 0.375, (H - 0.05) / 2, z * 0.315);
    impressa(g, texturaDePlaca('aero-casos-da-agatha', 512, 256, (c, w, h) => {
      c.fillStyle = '#fbf3df'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5b6442'; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#5b6442'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 50px Nunito, sans-serif'; c.fillText('INSPEÇÃO', w / 2, 66); c.font = '700 31px Nunito, sans-serif'; c.fillText('casos resolvidos: 1.212', w / 2, 128); c.fillText('casos em aberto: 1 meia', w / 2, 174); c.fillStyle = '#ff7a66'; c.fillRect(w / 2 - 60, 206, 120, 7);
    }), 0.56, 0.28, 0, H * 0.46, 0.3345);
    // o cabideiro com o guarda-chuva e a luminária de mesa
    haste(g, P.aeroRipadoEscuro, 0.013, 0.5, -0.34, H, -0.26, 8); por(g, new THREE.SphereGeometry(0.024, 10, 8), P.boutiqueOuro, -0.34, H + 0.51, -0.26); por(g, juntas([new THREE.ConeGeometry(0.032, 0.34, 12).rotateX(Math.PI).translate(0, 0.17, 0), new THREE.CylinderGeometry(0.007, 0.007, 0.14, 7).translate(0, 0.4, 0)]), P.agathaTweedEscuro, -0.3, H + 0.02, -0.22);
    return pronta(g, 'posto-da-agatha');
  },
};
