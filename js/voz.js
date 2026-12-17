// voz.js — Inglés hablado con la voz del propio teléfono (speechSynthesis). Funciona sin internet.
//
// Cada ciudad tiene su acento (en-US, en-GB, en-CA). Si el teléfono no trae ese, usa otro inglés.

import { datos } from "./datos.js";

const hay = () => Boolean(globalThis.speechSynthesis && globalThis.SpeechSynthesisUtterance);

// El iPhone y el Mac traen voces de broma en inglés: nunca se eligen solas.
const BROMA = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph)\b/i;

let voces = [];
function cargarVoces() {
    voces = (window.speechSynthesis.getVoices() || []).filter((v) => /^en/i.test(v.lang) && !BROMA.test(v.name));
}
if (hay()) {
    cargarVoces();
    // Muchos navegadores cargan las voces un momento después de abrir la página.
    window.speechSynthesis.addEventListener?.("voiceschanged", cargarVoces);
}

export function vocesInglesas() {
    if (hay()) cargarVoces();
    return voces;
}
export const hayVozInglesa = () => vocesInglesas().length > 0;

function elegirVoz(acento) {
    const elegida = voces.find((v) => v.name === datos().voz);
    if (elegida) return elegida;
    const puntos = (v) =>
        (v.lang.replace("_", "-").toLowerCase() === acento.toLowerCase() ? 6 : /en[-_]US/i.test(v.lang) ? 2 : 0) +
        (/natural|neural|premium|enhanced|mejorada|google/i.test(v.name) ? 3 : 0) +
        (/samantha|daniel|aaron|ava|zoe/i.test(v.name) ? 1 : 0);
    return [...voces].sort((a, b) => puntos(b) - puntos(a))[0] || null;
}

let turno = 0;   // cada frase nueva cancela la anterior

export function callar() {
    turno++;
    if (hay()) window.speechSynthesis.cancel();
}

// El iPhone solo deja hablar si la primera vez fue justo después de un toque. Llamar al abrir una sesión.
export function despertarVoz() {
    if (!hay()) return;
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    window.speechSynthesis.speak(u);
}

// Dice una frase. La promesa termina cuando acaba, cuando otra la cancela o si no hay voz.
export function decir(texto, { lento = false, acento = "en-US", tono = 1 } = {}) {
    callar();
    const mio = turno;
    return new Promise((resolve) => {
        if (!hayVozInglesa()) { setTimeout(resolve, 350); return; }
        // Chrome a veces se queda mudo si se habla justo después de cancel().
        setTimeout(() => {
            if (mio !== turno) { resolve(); return; }
            const u = new SpeechSynthesisUtterance(texto);
            const v = elegirVoz(acento);
            if (v) u.voice = v;
            u.lang = v ? v.lang : acento;
            u.rate = lento ? 0.6 : datos().ritmo;
            u.pitch = tono;
            u.onend = resolve;
            u.onerror = resolve;
            window.speechSynthesis.speak(u);
            setTimeout(resolve, texto.length * 160 + 3000);   // algunos navegadores nunca avisan que terminaron
        }, 60);
    });
}
