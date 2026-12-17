// datos.js — Guarda y lee todo en el teléfono (localStorage, clave "rumbo").
//
// No hay servidor ni cuentas: nada sale del teléfono, salvo que exportes una copia.

import { hoy } from "./fechas.js";

const CLAVE = "rumbo";

function estadoInicial() {
    return {
        version: 1,
        iniciado: false,       // ¿ya pasó la bienvenida?
        nombre: "",            // se usa en los diálogos: "My name is …"
        pais: "",
        sonido: true,
        voz: "",               // nombre de la voz elegida; "" = automática según la ciudad
        ritmo: 0.9,            // velocidad normal de la voz
        todoAbierto: false,    // permite entrar a cualquier escena sin ir en orden
        creado: hoy(),
        sellos: {},            // { idEscena: fecha en que se completó }
        enCurso: null,         // { escena, paso } para seguir donde quedaste
        tarjetas: {},          // repaso: { idFrase: { nivel, toca, ultimo } }
        misFrases: [],         // { id, en, es, tema } las que agregas tú (por ejemplo, del curso)
        curso: [],             // { id, nombre, tema, total, limite, creada, hechas: { fecha: n } }
        dias: {},              // { fecha: { seg, escenas, repaso, curso } }
    };
}

let estado = cargar();

// Mezcla lo guardado con el estado inicial: si una versión nueva agrega un campo, lo recibe.
function mezclar(guardado) {
    const base = estadoInicial();
    const r = { ...base, ...guardado };
    for (const k of ["sellos", "tarjetas", "dias"]) if (!r[k] || typeof r[k] !== "object") r[k] = {};
    for (const k of ["misFrases", "curso"]) if (!Array.isArray(r[k])) r[k] = [];
    return r;
}

function cargar() {
    try {
        const texto = globalThis.localStorage?.getItem(CLAVE);
        return texto ? mezclar(JSON.parse(texto)) : estadoInicial();
    } catch (e) {
        console.error("No se pudo leer lo guardado", e);
        return estadoInicial();
    }
}

export const datos = () => estado;

export function guardar() {
    try {
        localStorage.setItem(CLAVE, JSON.stringify(estado));
        return true;
    } catch (e) {
        console.error("No se pudo guardar", e);
        return false;
    }
}

// El registro de un día (lo crea si no existe).
export function dia(fecha = hoy()) {
    estado.dias[fecha] ??= { seg: 0, escenas: 0, repaso: 0, curso: 0 };
    return estado.dias[fecha];
}

// ---------- Copia de seguridad ----------
export const exportarTexto = () => JSON.stringify(estado, null, 2);

export function importarTexto(texto) {
    const nuevo = JSON.parse(texto);
    if (!nuevo || typeof nuevo !== "object" || !nuevo.tarjetas || !nuevo.dias) {
        throw new Error("El archivo no parece una copia de Rumbo");
    }
    estado = mezclar(nuevo);
    guardar();
}

export function borrarTodo() {
    localStorage.removeItem(CLAVE);
    estado = estadoInicial();
}

export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Escapa texto antes de meterlo en HTML. Úsalo siempre con lo que escribió la persona.
export function esc(texto) {
    return String(texto ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Pone tu nombre y tu país en las frases.
export function rellenar(texto) {
    return texto.replaceAll("{nombre}", estado.nombre || "Alex").replaceAll("{pais}", estado.pais || "Latin America");
}

export function barajar(lista) {
    const r = [...lista];
    for (let i = r.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
}
