// practica.js — Arma las tres sesiones: una escena del viaje, el repaso del día y la práctica de un tema.

import { datos, guardar, dia, esc, rellenar, barajar } from "./datos.js";
import { hoy } from "./fechas.js";
import { FRASES, escena as buscarEscena } from "./contenido.js";
import { anotar, pendientes, tipoDeEjercicio } from "./repaso.js";
import { abrirSesion } from "./sesion.js";
import { charla } from "./charla.js";
import { molde, pie, $, escucha, repite, recuerda, arma, dictado } from "./ejercicios.js";
import { hayVozInglesa } from "./voz.js";
import { icono } from "./iconos.js";
import { sello } from "./sellos.js";
import * as sonido from "./sonido.js";

const EJERCICIOS = { escucha, repite, recuerda, arma, dictado };
export const MAXIMO_REPASO = 15;

// Todas las frases: las de la app y las que agregó la persona.
export const todasLasFrases = () => [...FRASES, ...datos().misFrases];
export const repasoDeHoy = () => pendientes(datos().tarjetas, todasLasFrases(), hoy());

const paso = (tipo, frase, pool) => ({
    frase, tipo, repetir: tipo !== "repite",
    pintar: (caja, listo) => EJERCICIOS[tipo](caja, frase, { pool, listo }),
});

// ---------- Escena ----------
// Orden fijo (así se puede seguir donde quedaste): entiendes, repites, armas, cambias piezas y conversas.
export function pasosDeEscena(e) {
    const oye = e.frases.filter((f) => f.de === "ellos").map((f) => paso("escucha", f, e.frases));
    const di = e.frases.filter((f) => f.de === "tu");
    const repites = di.map((f) => paso("repite", f));
    const armas = di.map((f) => paso(f.en.split(" ").length < 4 ? "recuerda" : "arma", f));
    const orden = [];
    while (oye.length || repites.length || armas.length) {
        if (oye.length) orden.push(oye.shift());
        orden.push(...repites.splice(0, 2));
        // Se arma una frase solo después de haberla repetido, con algo en medio.
        if (armas.length > repites.length) orden.push(armas.shift());
        if (!oye.length && !repites.length) orden.push(...armas.splice(0));
    }
    return [
        { pintar: (caja, listo) => llegada(caja, e, listo) },
        ...orden,
        { pintar: (caja, listo) => molde(caja, e.molde, { acento: e.ciudad.acento, listo }) },
        { pintar: (caja, listo) => charla(caja, e, { listo }) },
    ];
}

function llegada(caja, e, listo) {
    caja.innerHTML = `<div class="cuerpo llegada">
            <div class="cartel">${icono(e.icono)}</div>
            <h2 class="pregunta" tabindex="-1">${esc(e.titulo)}</h2>
            <p class="lugar">${esc(e.ciudad.nombre)}</p>
            <p>${esc(e.meta)}</p>
            <p class="nota">Primero practicas las frases y al final viene la charla. Ponte audífonos si puedes.</p>
        </div><div class="pie"></div>`;
    pie(caja, { boton: "Empezar", alSeguir: () => listo(null) });
}

export function abrirEscena(id, { soloCharla = false, alCerrar } = {}) {
    const e = buscarEscena(id);
    const d = datos();
    if (soloCharla) {
        abrirSesion({
            nombre: e.titulo, alCerrar,
            pasos: [{ pintar: (caja, listo) => charla(caja, e, { listo }) }],
            alTerminar: (caja, cerrar) => cerrar(),
        });
        return;
    }
    const pasos = pasosDeEscena(e);
    const desde = d.enCurso?.escena === id ? Math.min(d.enCurso.paso, pasos.length - 1) : 0;
    const falladas = new Set();
    abrirSesion({
        nombre: e.titulo, pasos, desde, alCerrar, finales: 2,
        alPaso: (i) => { d.enCurso = { escena: id, paso: i }; },
        alResultado: (p, r) => { if (r === "mal") falladas.add(p.frase.id); },
        alTerminar: (caja, cerrar) => {
            const primera = !d.sellos[id];
            d.enCurso = null;
            d.sellos[id] ??= hoy();
            dia().escenas++;
            // Las frases entran al repaso y vuelven mañana. Las que ya estaban conservan su nivel.
            for (const f of e.frases) {
                d.tarjetas[f.id] = falladas.has(f.id)
                    ? anotar(d.tarjetas[f.id], "mal", hoy())
                    : d.tarjetas[f.id] || anotar(null, "ayuda", hoy());
            }
            guardar();
            caja.innerHTML = `<div class="cuerpo llegada">
                    <div class="sello-nuevo">${sello(e, d.sellos[id])}</div>
                    <h2 class="pregunta" tabindex="-1">${primera ? "Nuevo sello en tu pasaporte" : "Escena repetida"}</h2>
                    <p>Ya puedes decir:</p>
                    <ul class="ya-puedes">${e.frases.filter((f) => f.de === "tu").slice(0, 3).map((f) => `<li>${esc(rellenar(f.en))}</li>`).join("")}</ul>
                    <p class="nota">Mañana te las pregunto otra vez, para que no se te olviden.</p>
                </div><div class="pie"></div>`;
            sonido.campana();
            pie(caja, { boton: "Listo", alSeguir: cerrar });
        },
    });
}

// ---------- Repaso y temas ----------
function sesionDeFrases(nombre, pasos, alCerrar) {
    const d = datos();
    let bien = 0, total = 0;
    const vistas = new Set();
    abrirSesion({
        nombre, pasos, alCerrar,
        alResultado: (p, r) => {
            // Solo cuenta la primera respuesta de cada frase: el segundo intento es para practicar.
            if (vistas.has(p.frase.id)) return;
            vistas.add(p.frase.id);
            total++;
            if (r === "bien") bien++;
            d.tarjetas[p.frase.id] = anotar(d.tarjetas[p.frase.id], r, hoy());
            dia().repaso++;
        },
        alTerminar: (caja, cerrar) => {
            caja.innerHTML = `<div class="cuerpo llegada"><div class="cartel">${icono("listo")}</div>
                <h2 class="pregunta" tabindex="-1">${bien === total ? "Te salieron todas" : `Te salieron ${bien} de ${total}`}</h2>
                <p>${bien === total ? "Van a volver dentro de unos días." : "Las que te costaron vuelven mañana."}</p></div><div class="pie"></div>`;
            sonido.acierto();
            pie(caja, { boton: "Listo", alSeguir: cerrar });
        },
    });
}

export function abrirRepaso({ alCerrar } = {}) {
    const d = datos(), todas = todasLasFrases(), conVoz = hayVozInglesa();
    const pasos = repasoDeHoy().slice(0, MAXIMO_REPASO)
        .map((f) => paso(tipoDeEjercicio(d.tarjetas[f.id].nivel, f.en, conVoz), f, todas));
    if (pasos.length) sesionDeFrases("Repaso", pasos, alCerrar);
}

// Seis frases de un tema: las nuevas se presentan primero y luego se practican.
export function pasosDeTema(tema) {
    const todas = todasLasFrases(), d = datos(), conVoz = hayVozInglesa();
    const elegidas = barajar(todas.filter((f) => f.tema === tema))
        .sort((a, b) => (d.tarjetas[a.id]?.nivel ?? -1) - (d.tarjetas[b.id]?.nivel ?? -1)).slice(0, 6);
    const nuevas = elegidas.filter((f) => !d.tarjetas[f.id]).map((f) => paso("repite", f));
    return [...nuevas, ...barajar(elegidas).map((f, i) => paso(tipoDeEjercicio(d.tarjetas[f.id]?.nivel ?? i % 2, f.en, conVoz), f, todas))];
}
export function abrirTema(tema, nombre, { alCerrar } = {}) {
    sesionDeFrases(nombre, pasosDeTema(tema), alCerrar);
}
