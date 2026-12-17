// repaso.js — Cuándo vuelve cada frase (repetición espaciada). Solo reglas, sin pantalla.
//
// Cada frase es una tarjeta con un nivel. Si te sale, vuelve más tarde; si no, vuelve mañana.

import { sumarDias } from "./fechas.js";

// Días que espera una frase según su nivel.
export const ESPERA = [1, 2, 4, 8, 16, 35];

// resultado: "bien" | "ayuda" (la sacaste mirando o a medias) | "mal". Devuelve la tarjeta nueva.
export function anotar(tarjeta, resultado, hoy) {
    const t = tarjeta || { nivel: 0, toca: hoy, ultimo: null };
    let nivel = t.nivel;
    // Acertar varias veces el mismo día no sube varios niveles: lo que cuenta es recordarla otro día.
    if (resultado === "bien" && t.ultimo !== hoy) nivel = Math.min(nivel + 1, ESPERA.length - 1);
    if (resultado === "mal") nivel = Math.max(0, nivel - 2);
    const espera = resultado === "bien" ? ESPERA[nivel] : 1;
    return { nivel, toca: sumarDias(hoy, espera), ultimo: hoy };
}

// Las frases que tocan hoy: primero las más atrasadas.
export function pendientes(tarjetas, frases, hoy) {
    return frases
        .filter((f) => tarjetas[f.id] && tarjetas[f.id].toca <= hoy)
        .sort((a, b) => tarjetas[a.id].toca.localeCompare(tarjetas[b.id].toca));
}

// De reconocer a producir: primero la entiendes, luego la armas, luego la dices sin ayuda.
export function tipoDeEjercicio(nivel, en, hayVozInglesa = true) {
    const unaPalabra = en.trim().split(/\s+/).length < 3;
    let tipo = ["escucha", "arma", "recuerda", "dictado", "recuerda", "dictado"][nivel] || "escucha";
    if (unaPalabra && (tipo === "arma" || tipo === "dictado")) tipo = "recuerda";
    if (!hayVozInglesa && tipo === "dictado") tipo = "arma";
    if (!hayVozInglesa && tipo === "escucha") tipo = "recuerda";
    return tipo;
}
