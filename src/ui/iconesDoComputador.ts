/** Os ícones DESENHADOS da área de trabalho do computador do Ari (no lugar de emoji, que muda de desenho em cada aparelho). */
const pasta = (miolo: string, cor = '#ffcf5c', fundo = '#e8a62f', aba = '#f3b842'): string => `<svg viewBox="0 0 64 56" aria-hidden="true">
<path d="M5 13c0-3 2-5 5-5h13c2 0 3 .6 4.200 2l3 3.600H54c3 0 5 2 5 5V46c0 3-2 5-5 5H10c-3 0-5-2-5-5z" fill="${fundo}"/>
<path d="M10 17h44v14H10z" fill="#fffaf0"/><path d="M13 14.500h38v10H13z" fill="#fff" opacity=".8"/>
<path d="M5 24c0-2.500 1.800-4 4.200-4h45.600c2.400 0 4.200 1.500 4.200 4v22.500c0 2.700-1.800 4.500-4.500 4.500h-45C6.800 51 5 49.200 5 46.500z" fill="${cor}"/>
<path d="M5 24c0-2.500 1.800-4 4.200-4h45.600c2.400 0 4.200 1.500 4.200 4v2H5z" fill="#fff" opacity=".35"/><path d="M5 45.500h54v1c0 2.700-1.800 4.500-4.500 4.500h-45C6.800 51 5 49.200 5 46.500z" fill="${aba}"/>${miolo}</svg>`;

export const ICONES_DO_COMPUTADOR = {
  fotos: pasta('<rect x="22" y="26.500" width="20" height="17" rx="2" fill="#fff"/><rect x="24" y="28.500" width="16" height="10" fill="#8fc9ec"/><path d="M24 38.500l5-5.500 4 3.800 2.600-2.300 4.400 4z" fill="#69a765"/><circle cx="36.500" cy="31.300" r="1.600" fill="#ffd95a"/>'),
  musicas: pasta('<path d="M28 41V29.500l11-2.300v11.300" fill="none" stroke="#fff" stroke-width="2.800" stroke-linejoin="round"/><ellipse cx="25.300" cy="41" rx="3.500" ry="2.700" fill="#fff"/><ellipse cx="36.300" cy="38.600" rx="3.500" ry="2.700" fill="#fff"/>', '#f08aa8', '#c4567a', '#dd6f90'),
  teste: pasta('<path d="M28.500 26.500h7M30 26.500v6l-5.700 9c-1 1.700 0 3 1.700 3h12c1.700 0 2.700-1.300 1.700-3l-5.700-9v-6" fill="#eef9ff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M27.700 38.500h8.600l2.200 3.700c.5.900 0 1.300-.8 1.300H26.300c-.8 0-1.300-.4-.8-1.300z" fill="#57d6b2"/><circle cx="31" cy="36" r="1" fill="#57d6b2"/>', '#6fa8ef', '#3f74c2', '#5790dc'),
  papita: `<svg viewBox="0 0 64 56" aria-hidden="true"><rect x="5" y="2" width="54" height="52" rx="14" fill="#ffd25a"/><rect x="7" y="4" width="50" height="48" rx="12" fill="none" stroke="#4fae6a" stroke-width="3.500"/>
<path d="M22 14.500c6-4.300 15-3.300 19.500 2.500 4.500 5.700 5.300 14.500 1.700 20.500-3.700 6.200-12 8.300-18.700 6-7.200-2.500-10-9.500-8.500-16 1-4.700 2.200-10.200 6-13z" fill="#c98f4e"/><path d="M23.500 17c4.500-3 10-2.600 13.700.3" fill="none" stroke="#e6b77d" stroke-width="2.600" stroke-linecap="round"/>
<circle cx="25.500" cy="28" r="2.100" fill="#3b2415"/><circle cx="36.500" cy="28" r="2.100" fill="#3b2415"/><circle cx="26.200" cy="27.300" r=".7" fill="#fff"/><circle cx="37.200" cy="27.300" r=".7" fill="#fff"/><path d="M27.500 33.500c2 2.300 5 2.300 7 0" fill="none" stroke="#3b2415" stroke-width="1.900" stroke-linecap="round"/><ellipse cx="22.300" cy="32.300" rx="2.200" ry="1.400" fill="#ef9d86"/><ellipse cx="39.700" cy="32.300" rx="2.200" ry="1.400" fill="#ef9d86"/></svg>`,
};
