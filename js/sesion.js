// sesion.js — La pantalla completa donde se practica: barra de avance, un paso a la vez y cerrar cuando quieras.
//
// Un paso = { pintar(caja, listo) → función para limpiar (opcional), repetir: true si al fallar vuelve al final }.

import { dia, guardar } from "./datos.js";
import { callar, despertarVoz } from "./voz.js";
import { icono } from "./iconos.js";
import { quitarAviso } from "./ui.js";

let actual = null;

export function cerrarSesion() { actual?.cerrar(); }

// Práctica = tiempo entre toques, con tope de 90 s: si dejas el teléfono quieto, no cuenta.
let ultimoToque = 0;
function latido() {
    const ahora = Date.now();
    if (ultimoToque) dia().seg += Math.min(90, (ahora - ultimoToque) / 1000);
    ultimoToque = ahora;
}

export function abrirSesion({ nombre, pasos, desde = 0, finales = 0, alPaso, alResultado, alTerminar, alCerrar }) {
    cerrarSesion();
    quitarAviso();
    despertarVoz();   // se llama desde el toque que abrió la sesión: el iPhone lo exige
    const volver = document.activeElement;
    const cola = pasos.map((p, n) => ({ ...p, n }));
    let i = desde, limpiar = null, abierta = true;
    const capa = document.createElement("div");
    capa.className = "sesion";
    capa.setAttribute("role", "dialog");
    capa.setAttribute("aria-modal", "true");
    capa.setAttribute("aria-label", nombre);
    capa.innerHTML = `<header class="sesion-cab">
            <button class="cerrar" aria-label="Cerrar">${icono("cerrar")}</button>
            <div class="avance" role="progressbar" aria-label="Avance" aria-valuemin="0" aria-valuemax="100"><i></i></div>
        </header><div class="sesion-cuerpo"></div>`;
    const caja = capa.querySelector(".sesion-cuerpo");
    const barra = capa.querySelector(".avance");

    function soltarPaso() { limpiar?.(); limpiar = null; callar(); }

    function cerrar() {
        if (!abierta) return;
        abierta = false;
        actual = null;
        soltarPaso();
        latido();
        ultimoToque = 0;
        guardar();
        document.removeEventListener("keydown", tecla);
        document.body.classList.remove("sin-scroll");
        document.getElementById("app").inert = false;
        document.getElementById("tabs").inert = false;
        capa.remove();
        if (volver?.isConnected) volver.focus();
        alCerrar?.();
    }
    const tecla = (e) => { if (e.key === "Escape") cerrar(); };

    function mostrar() {
        soltarPaso();
        const pct = Math.round((i / cola.length) * 100);
        barra.firstElementChild.style.transform = `scaleX(${i / cola.length})`;
        barra.setAttribute("aria-valuenow", pct);
        if (i >= cola.length) { alTerminar(caja, cerrar); return; }
        const n = i, paso = cola[n];
        let contestado = false;
        caja.scrollTop = 0;
        limpiar = paso.pintar(caja, (resultado) => {
            if (contestado || !abierta || n !== i) return;
            contestado = true;
            if (resultado) alResultado?.(paso, resultado);
            i++;
            // Lo que falló vuelve más tarde, pero antes de los pasos finales (en una escena: el molde y la charla).
            if (resultado === "mal" && paso.repetir) cola.splice(Math.max(i, cola.length - finales), 0, { ...paso, repetir: false, n: null });
            if (paso.n !== null) alPaso?.(paso.n + 1);
            latido();
            guardar();
            mostrar();
        }) || null;
        // Que el lector de pantalla empiece por la pregunta nueva, no por el botón de seguir.
        caja.querySelector(".pregunta")?.focus({ preventScroll: true });
    }

    capa.querySelector(".cerrar").addEventListener("click", cerrar);
    capa.addEventListener("click", latido);
    document.addEventListener("keydown", tecla);
    document.body.append(capa);
    document.body.classList.add("sin-scroll");
    document.getElementById("app").inert = true;
    document.getElementById("tabs").inert = true;
    ultimoToque = Date.now();
    actual = { cerrar };
    mostrar();
}
