// sellos.js — Los sellos del pasaporte, dibujados con SVG. Cada ciudad tiene su tinta y cada escena su forma.

import { esc } from "./datos.js";
import { fechaCorta } from "./fechas.js";
import { ESCENAS } from "./contenido.js";
import { trazo } from "./iconos.js";

const FORMAS = [
    (a) => `<circle cx="60" cy="60" r="${54 - a}"/>`,
    (a) => `<rect x="${5 + a}" y="${16 + a}" width="${110 - 2 * a}" height="${88 - 2 * a}" rx="10"/>`,
    (a) => `<polygon points="${[0, 1, 2, 3, 4, 5].map((k) => { const t = (Math.PI / 3) * k; return `${(60 + (57 - a) * Math.cos(t)).toFixed(1)},${(60 + (57 - a) * Math.sin(t)).toFixed(1)}`; }).join(" ")}"/>`,
    (a) => `<ellipse cx="60" cy="60" rx="${57 - a}" ry="${44 - a}"/>`,
];

export function sello(e, fecha) {
    const n = ESCENAS.indexOf(e);
    const giro = [-9, 6, -4, 11, 5, -7, 8, -11, -5, 9, -8, 4][n % 12];
    const forma = FORMAS[n % FORMAS.length];
    return `<svg class="sello tinta-${e.ciudad.id}" viewBox="0 0 120 120" role="img" aria-label="Sello: ${esc(e.titulo)}, ${esc(e.ciudad.nombre)}" style="--giro:${giro}deg">
        <g fill="none" stroke="currentColor" stroke-width="3">${forma(0)}</g>
        <g fill="none" stroke="currentColor" stroke-width="1">${forma(5)}</g>
        <g transform="translate(48 27)" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${trazo(e.icono)}</g>
        <text x="60" y="73" text-anchor="middle" font-size="20" letter-spacing="2" fill="currentColor">${esc(e.ciudad.codigo)}</text>
        <text x="60" y="89" text-anchor="middle" font-size="11" fill="currentColor">${esc(fechaCorta(fecha))}</text>
    </svg>`;
}
