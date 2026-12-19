import * as THREE from 'three';

/*
 * A LENTE DO CELULAR EM PÉ. As tomadas das cenas de Natal são compostas na tela deitada (o computador): no celular em
 * pé o quadro é estreito, e a mesma tomada cortava os dois pelas beiradas (a noite no sofá, a montagem da casa). Lá a
 * câmera recua um pouco na linha da tomada e abre o campo até caber quase a largura de antes. Na tela deitada nada
 * muda.
 *
 * `recuo` é o máximo que a câmera pode andar para trás (1,22 na sala aberta da montagem; menos onde há parede ou móvel
 * logo atrás da câmera, como na frente do sofá).
 */
export function lenteEmPe(de: THREE.Vector3, para: THREE.Vector3, fov: number, recuo = 1.22, saida = new THREE.Vector3()): { de: THREE.Vector3; fov: number } {
  const aspecto = typeof innerWidth === 'number' && innerHeight > 0 ? innerWidth / innerHeight : 16 / 9;
  if (aspecto >= 1.2) return { de: saida.copy(de), fov };
  const largura = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * 1.4 * 0.98 / (aspecto * recuo);
  const campo = Math.min(88, Math.max(fov, THREE.MathUtils.radToDeg(2 * Math.atan(largura))));
  return { de: saida.copy(de).sub(para).multiplyScalar(recuo).add(para), fov: campo };
}
