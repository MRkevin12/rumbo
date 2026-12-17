// ui.js — Piezas de interfaz que usan todas las pantallas (misma idea que en Brote).
//
// 1. ACCIONES: los botones llevan data-accion="nombre" y un solo listener las ejecuta.
// 2. HOJA: una ventana que sube desde abajo (formularios, opciones).
// 3. AVISO: un mensajito que aparece y se va solo.

const acciones = {};
export function registrarAcciones(nuevas) { Object.assign(acciones, nuevas); }

globalThis.document?.addEventListener("click", (e) => {
    const el = e.target.closest("[data-accion]");
    if (!el) return;
    const fn = acciones[el.dataset.accion];
    if (!fn) { console.warn("Acción sin registrar:", el.dataset.accion); return; }
    e.preventDefault();
    fn(el, e);
});

// ---------- Hoja inferior ----------
let volverA = null;
const teclaHoja = (e) => { if (e.key === "Escape") cerrarHoja(); };

export function abrirHoja(html) {
    cerrarHoja();
    quitarAviso();
    volverA = document.activeElement;
    const fondo = document.createElement("div");
    fondo.className = "hoja-fondo";
    fondo.innerHTML = `<div class="hoja" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
    fondo.addEventListener("click", (e) => { if (e.target === fondo) cerrarHoja(); });
    document.addEventListener("keydown", teclaHoja);
    document.body.append(fondo);
    document.body.classList.add("sin-scroll");
    requestAnimationFrame(() => fondo.classList.add("abierta"));
    fondo.firstElementChild.focus({ preventScroll: true });
}

export function cerrarHoja() {
    // :not(.cerrando): la que se está yendo sigue en la página 220 ms; no hay que tomarla de nuevo.
    const fondo = document.querySelector(".hoja-fondo:not(.cerrando)");
    if (!fondo) return;
    document.removeEventListener("keydown", teclaHoja);
    document.body.classList.remove("sin-scroll");
    fondo.classList.add("cerrando");
    fondo.classList.remove("abierta");
    setTimeout(() => fondo.remove(), 220);
    if (volverA?.isConnected) volverA.focus({ preventScroll: true });
    volverA = null;
}

registrarAcciones({ "cerrar-hoja": () => cerrarHoja() });

// ---------- Aviso ----------
export function quitarAviso() { document.querySelector(".aviso")?.remove(); }

export function aviso(texto) {
    quitarAviso();
    const el = document.createElement("div");
    el.className = "aviso";
    el.setAttribute("role", "status");
    el.textContent = texto;
    document.body.append(el);
    requestAnimationFrame(() => el.classList.add("visible"));
    setTimeout(() => { el.classList.remove("visible"); setTimeout(() => el.remove(), 300); }, 3200);
}
