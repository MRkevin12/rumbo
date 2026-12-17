// iconos.js — Iconos dibujados con líneas (24×24, mismo grosor), como los letreros de un aeropuerto.

const T = {
    // pestañas
    hoy: `<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 9h6M7 12.5h10M8 21h8M12 17v4"/>`,
    viaje: `<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>`,
    frases: `<path d="M4 5h16v11H11l-4.5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>`,
    curso: `<path d="M5 4h14v17H5z"/><path d="m8.5 9 1.2 1.2L12 8M8.5 15l1.2 1.2L12 14M14.5 9.5H16M14.5 15.5H16"/>`,
    ajustes: `<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>`,
    // acciones
    cerrar: `<path d="M6 6l12 12M18 6 6 18"/>`,
    listo: `<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
    parlante: `<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>`,
    micro: `<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>`,
    mas: `<path d="M12 5v14M5 12h14"/>`,
    candado: `<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>`,
    sigue: `<path d="m9 6 6 6-6 6"/>`,
    // escenas
    pasaporte: `<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3.2"/><path d="M9 17h6"/>`,
    taxi: `<path d="M4 16v-3l2-5.5h12l2 5.5v3zM4 13h16M10 7.5V5h4v2.5"/><path d="M6 16v2M18 16v2"/>`,
    cama: `<path d="M3 6v13M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="12" r="1.8"/>`,
    taza: `<path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM16 11h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3"/>`,
    senal: `<path d="M12 3v18M12 5h6l2.5 2.5L18 10h-6M12 11H6l-2.5 2.5L6 16h6"/>`,
    tren: `<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8.5 17 6 21M15.5 17l2.5 4"/><path d="M9 14h.01M15 14h.01"/>`,
    cubiertos: `<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2 0-3-2-3-5s1-6 3-6z"/>`,
    camiseta: `<path d="M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3a3 3 0 0 1-6 0z"/>`,
    cruz: `<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>`,
    maleta: `<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5h6v3M9 8v12M15 8v12"/>`,
    personas: `<circle cx="8.5" cy="8" r="3"/><path d="M3 19v-1a5.5 5.5 0 0 1 11 0v1"/><circle cx="16.5" cy="9" r="2.3"/><path d="M16.5 14a4.5 4.5 0 0 1 4.5 4.5v.5"/>`,
    avion: `<path d="M12 3c1 0 1.7 1.400 1.7 3v3.5L21 14v2l-7.3-2.200V18l2.3 1.7V21l-4-1-4 1v-1.3L10.3 18v-4.200L3 16v-2l7.3-4.5V6c0-1.600.7-3 1.7-3z"/>`,
};

export const trazo = (nombre) => T[nombre] || "";
export const icono = (nombre) =>
    `<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trazo(nombre)}</svg>`;
