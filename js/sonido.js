// sonido.js — Sonidos cortos hechos con código (Web Audio), sin archivos.

import { datos } from "./datos.js";

let ctx = null;
function audio() {
    if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
}

function tono(frecuencia, duracion, volumen, tipo = "sine", retraso = 0) {
    if (!datos().sonido) return;
    const a = audio();
    if (!a) return;
    const t = a.currentTime + retraso;
    const osc = a.createOscillator();
    const vol = a.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(frecuencia, t);
    vol.gain.setValueAtTime(0, t);
    vol.gain.linearRampToValueAtTime(volumen, t + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    osc.connect(vol).connect(a.destination);
    osc.start(t);
    osc.stop(t + duracion + 0.05);
}

export function acierto() { tono(784, 0.18, 0.08); tono(1175, 0.28, 0.06, "sine", 0.08); }
export function fallo() { tono(294, 0.22, 0.07, "triangle"); }
// El «ding-dong» de los aeropuertos, para el sello.
export function campana() { tono(98, 0.16, 0.25, "triangle"); tono(880, 0.9, 0.08, "sine", 0.25); tono(698.5, 1.2, 0.08, "sine", 0.65); }
