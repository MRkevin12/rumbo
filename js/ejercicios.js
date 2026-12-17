// ejercicios.js — Los ejercicios con una frase. Los usan las escenas, el repaso y la práctica por tema.
//
// Cada ejercicio es una función (caja, frase, { pool, listo }) que dibuja dentro de `caja` y, al terminar,
// llama a listo(resultado): "bien" | "ayuda" | "mal" | null (null = no se califica).

import { esc, rellenar, barajar } from "./datos.js";
import { decir, hayVozInglesa } from "./voz.js";
import { crearGrabadora, puedeGrabar } from "./grabadora.js";
import { icono } from "./iconos.js";
import * as sonido from "./sonido.js";

export const $ = (caja, sel) => caja.querySelector(sel);

// ---------- Piezas que comparten ----------
export const htmlAudio = () => `<div class="audio">
    <button class="oir" data-oir="normal" aria-label="Escuchar">${icono("parlante")}</button>
    <button class="btn2" data-oir="lento">Más lento</button>
</div>`;

export function activarAudio(caja, frase) {
    const decirla = (lento) => decir(rellenar(frase.en), { lento, acento: frase.acento, tono: frase.tono });
    caja.querySelectorAll("[data-oir]").forEach((b) => b.addEventListener("click", () => {
        b.classList.add("sonando");
        decirla(b.dataset.oir === "lento").then(() => b.classList.remove("sonando"));
    }));
    return decirla;
}

// El pie con el resultado y el botón para seguir.
export function pie(caja, { estado = "", titulo = "", texto = "", boton = "Seguir", alSeguir }) {
    const el = $(caja, ".pie");
    el.className = "pie " + estado;
    el.innerHTML = `${titulo ? `<p class="pie-titulo">${estado === "bien" ? icono("listo") : ""}${esc(titulo)}</p>` : ""}
        ${texto ? `<p class="pie-texto">${esc(texto)}</p>` : ""}
        <button class="btn" data-seguir>${esc(boton)}</button>`;
    const b = $(el, "[data-seguir]");
    b.addEventListener("click", alSeguir, { once: true });
    b.focus({ preventScroll: true });
}

const marco = (pregunta, cuerpo) =>
    `<h2 class="pregunta" tabindex="-1">${esc(pregunta)}</h2><div class="cuerpo">${cuerpo}</div><div class="pie" aria-live="polite"></div>`;

// Grabarte y oírte. Devuelve una función para soltar el micrófono al salir.
function ponerGrabadora(caja, { alGrabar } = {}) {
    const sitio = $(caja, ".grabar");
    if (!puedeGrabar()) {
        sitio.innerHTML = `<p class="nota">Aquí no se puede grabar. Dila en voz alta igual: es lo que más ayuda.</p>`;
        return () => {};
    }
    const textos = { quieta: "Grabarme", pidiendo: "Un momento…", grabando: "Parar", lista: "Grabar otra vez" };
    let estado = "quieta";
    const g = crearGrabadora({ alCambiar: (e) => { estado = e; pintar(); if (e === "lista") { g.oir(); alGrabar?.(); } } });
    function pintar() {
        if (estado === "sin-permiso") {
            sitio.innerHTML = `<p class="nota">No hay permiso para el micrófono. Puedes darlo en los ajustes del teléfono, o decir la frase en voz alta sin grabarte.</p>`;
            return;
        }
        sitio.innerHTML = `<button class="btn2 ${estado === "grabando" ? "grabando" : ""}" data-g="mic" ${estado === "pidiendo" ? "disabled" : ""}>${icono("micro")}${textos[estado]}</button>
            ${estado === "lista" ? `<button class="btn2" data-g="oir">${icono("parlante")}Oír mi voz</button>` : ""}`;
        $(sitio, '[data-g="mic"]').addEventListener("click", () => {
            decir("");   // calla la voz del teléfono antes de abrir el micrófono
            if (estado === "grabando") g.parar(); else g.empezar();
        });
        $(sitio, '[data-g="oir"]')?.addEventListener("click", () => g.oir());
    }
    pintar();
    return () => g.cerrar();
}

// ---------- Entender: oyes la frase y eliges qué te dijeron ----------
export function escucha(caja, frase, { pool, listo }) {
    const en = rellenar(frase.en), es = rellenar(frase.es);
    // Las opciones falsas salen de las otras frases, sin repetir significado.
    const otras = [...new Set(barajar(pool).map((f) => rellenar(f.es)))].filter((t) => t !== es).slice(0, 2);
    const opciones = barajar([es, ...otras]);
    let ayuda = !hayVozInglesa();
    caja.innerHTML = marco("¿Qué te dijeron?", `${htmlAudio()}
        <p class="frase-en" ${ayuda ? "" : "hidden"}>${esc(en)}</p>
        <button class="enlace" data-ver ${ayuda ? "hidden" : ""}>Ver el texto</button>
        <div class="opciones">${opciones.map((o) => `<button class="opcion">${esc(o)}</button>`).join("")}</div>`);
    const decirla = activarAudio(caja, frase);
    decirla(false);
    $(caja, "[data-ver]").addEventListener("click", (e) => {
        ayuda = true;
        e.target.hidden = true;
        $(caja, ".frase-en").hidden = false;
    });
    caja.querySelectorAll(".opcion").forEach((b, i) => b.addEventListener("click", () => {
        const ok = opciones[i] === es;
        caja.querySelectorAll(".opcion").forEach((x, j) => {
            x.disabled = true;
            if (opciones[j] === es) x.classList.add("bien");
        });
        if (!ok) b.classList.add("mal");
        $(caja, ".frase-en").hidden = false;
        $(caja, "[data-ver]").hidden = true;
        ok ? sonido.acierto() : sonido.fallo();
        if (!ok) setTimeout(() => decirla(true), 350);
        pie(caja, {
            estado: ok ? "bien" : "mal",
            titulo: ok ? "Entendiste" : "Era otra cosa",
            texto: ok ? "" : "Escúchala otra vez mirando el texto.",
            alSeguir: () => listo(ok ? (ayuda ? "ayuda" : "bien") : "mal"),
        });
    }));
}

// ---------- Hablar: la oyes, la repites y te comparas ----------
export function repite(caja, frase, { listo }) {
    caja.innerHTML = marco("Escúchala y repítela en voz alta", `
        <p class="frase-en grande">${esc(rellenar(frase.en))}</p>
        <p class="frase-es">${esc(rellenar(frase.es))}</p>
        ${htmlAudio()}<div class="grabar"></div>`);
    activarAudio(caja, frase)(false);
    const soltar = ponerGrabadora(caja);
    pie(caja, { boton: "Ya la dije", alSeguir: () => listo(null) });
    return soltar;
}

// ---------- Hablar sin ayuda: ves el español y la dices en inglés ----------
export function recuerda(caja, frase, { listo }) {
    caja.innerHTML = marco("¿Cómo lo dirías en inglés?", `
        <p class="frase-es grande">${esc(rellenar(frase.es))}</p>
        <div class="grabar"></div><div class="respuesta" hidden>
            <p class="frase-en grande">${esc(rellenar(frase.en))}</p>${htmlAudio()}</div>`);
    const decirla = activarAudio(caja, frase);
    const soltar = ponerGrabadora(caja);
    pie(caja, { texto: "Dila en voz alta antes de mirar.", boton: "Ver la frase", alSeguir: () => {
        $(caja, ".respuesta").hidden = false;
        decirla(false);
        const p = $(caja, ".pie");
        p.innerHTML = `<p class="pie-titulo">¿Te salió?</p><div class="tres">
            <button class="btn2" data-r="mal">No</button><button class="btn2" data-r="ayuda">Casi</button><button class="btn" data-r="bien">Sí</button></div>`;
        p.querySelectorAll("[data-r]").forEach((b) => b.addEventListener("click", () => listo(b.dataset.r), { once: true }));
    } });
    return soltar;
}

// ---------- Armar la frase con palabras sueltas ----------
const SIEMPRE_MAYUSCULA = /^(I|I'm|I'd|I'll|I've)$/;

// Quita los signos del final y la mayúscula inicial, para que no den pistas.
export function enFichas(en) {
    return en.replace(/[.,!?]/g, "").split(/\s+/).filter(Boolean)
        .map((p, i) => (i === 0 && !SIEMPRE_MAYUSCULA.test(p) ? p[0].toLowerCase() + p.slice(1) : p));
}

// «please» puede ir al principio o al final: las dos formas valen.
export function mismaFrase(a, b) {
    const limpia = (l) => {
        const t = l.map((p) => p.toLowerCase());
        const i = t.indexOf("please");
        if (i === 0 || i === t.length - 1) { t.splice(i, 1); t.push("please"); }
        return t.join(" ");
    };
    return limpia(a) === limpia(b);
}

function armador(caja, frase, { listo, deOido }) {
    const en = rellenar(frase.en);
    const buenas = enFichas(en);
    let fichas = barajar(buenas);
    for (let n = 0; n < 20 && mismaFrase(fichas, buenas); n++) fichas = barajar(buenas);   // que no salga ya armada
    const puestas = [];   // índices de fichas, en orden
    let cerrado = false;

    caja.innerHTML = marco(deOido ? "Arma lo que oyes" : "Arma la frase", `
        ${deOido ? htmlAudio() : `<p class="frase-es grande">${esc(rellenar(frase.es))}</p>`}
        <div class="renglon" aria-label="Tu frase"></div>
        <div class="fichas"></div>
        <div class="respuesta" hidden><p class="frase-en">${esc(en)}</p>${deOido ? `<p class="frase-es">${esc(rellenar(frase.es))}</p>` : htmlAudio()}</div>`);
    const decirla = activarAudio(caja, frase);
    if (deOido) decirla(false);

    function pintar() {
        $(caja, ".renglon").innerHTML = puestas.map((i) => `<button class="ficha" data-quitar="${i}" ${cerrado ? "disabled" : ""}>${esc(fichas[i])}</button>`).join("")
            || `<span class="nota">Toca las palabras en orden</span>`;
        $(caja, ".fichas").innerHTML = fichas.map((p, i) => `<button class="ficha" data-poner="${i}" ${puestas.includes(i) || cerrado ? "disabled" : ""}>${esc(p)}</button>`).join("");
        if (cerrado) return;
        const p = $(caja, ".pie");
        p.innerHTML = `<button class="btn" data-comprobar ${puestas.length < fichas.length ? "disabled" : ""}>Comprobar</button>`;
        $(p, "[data-comprobar]").addEventListener("click", comprobar);
    }
    $(caja, ".cuerpo").addEventListener("click", (e) => {
        const b = e.target.closest("[data-poner],[data-quitar]");
        if (!b || cerrado) return;
        if (b.dataset.poner) puestas.push(Number(b.dataset.poner));
        else puestas.splice(puestas.indexOf(Number(b.dataset.quitar)), 1);
        pintar();
    });
    function comprobar() {
        cerrado = true;
        const ok = mismaFrase(puestas.map((i) => fichas[i]), buenas);
        pintar();
        $(caja, ".renglon").classList.add(ok ? "bien" : "mal");
        $(caja, ".respuesta").hidden = false;
        ok ? sonido.acierto() : sonido.fallo();
        setTimeout(() => decirla(!ok), 350);
        pie(caja, {
            estado: ok ? "bien" : "mal",
            titulo: ok ? "Así se dice" : "Casi: cambia el orden",
            texto: ok ? "" : "Compárala con la de arriba y dila en voz alta.",
            alSeguir: () => listo(ok ? "bien" : "mal"),
        });
    }
    pintar();
}

export const arma = (caja, frase, op) => armador(caja, frase, { ...op, deOido: false });
export const dictado = (caja, frase, op) => armador(caja, frase, { ...op, deOido: true });

// ---------- Molde: una frase con un hueco que cambias ----------
export function molde(caja, m, { acento, listo }) {
    const falta = 3;
    const oidas = new Set();
    const hueco = (texto, pieza) => esc(texto).replace("___", `<mark>${esc(pieza)}</mark>`);
    caja.innerHTML = marco("Una frase, muchos usos", `
        <p class="frase-en grande" data-en></p><p class="frase-es" data-es></p>
        <p class="nota">Toca un pedazo para cambiarlo y repite la frase completa.</p>
        <div class="fichas piezas">${m.piezas.map(([en], i) => `<button class="ficha" data-i="${i}" aria-pressed="false">${esc(en)}</button>`).join("")}</div>`);
    const mostrar = (i) => {
        $(caja, "[data-en]").innerHTML = hueco(m.en, m.piezas[i][0]);
        $(caja, "[data-es]").innerHTML = hueco(m.es, m.piezas[i][1]);
    };
    const boton = () => {
        const quedan = falta - oidas.size;
        if (quedan > 0) $(caja, ".pie").innerHTML = `<button class="btn" disabled>${quedan === 1 ? "Prueba 1 más" : `Prueba ${quedan} más`}</button>`;
        else if (!$(caja, "[data-seguir]")) pie(caja, { alSeguir: () => listo(null) });
    };
    $(caja, "[data-en]").innerHTML = esc(m.en).replace("___", `<mark class="vacio">…</mark>`);
    $(caja, "[data-es]").innerHTML = esc(m.es).replace("___", `<mark class="vacio">…</mark>`);
    boton();
    caja.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => {
        const i = Number(b.dataset.i);
        caja.querySelectorAll("[data-i]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        mostrar(i);
        oidas.add(i);
        boton();
        decir(m.en.replace("___", m.piezas[i][0]), { acento });
    }));
}
