// reparto.js — Reparte las actividades del curso en pedacitos por día. Solo reglas, sin pantalla.

import { diasEntre } from "./fechas.js";

export const hechasDe = (a) => Object.values(a.hechas || {}).reduce((s, n) => s + n, 0);
export const pendientesDe = (a) => Math.max(0, a.total - hechasDe(a));
export const atrasada = (a, hoy) => Boolean(a.limite) && a.limite < hoy && pendientesDe(a) > 0;

// Cuántas tocan hoy en total (contando las que ya hiciste hoy).
export function cuotaDeHoy(a, hoy) {
    const hechasHoy = a.hechas?.[hoy] || 0;
    const alEmpezar = pendientesDe(a) + hechasHoy;   // lo que faltaba al empezar el día
    if (!alEmpezar) return 0;
    if (!a.limite) return 1;                          // sin fecha: una por día
    if (a.limite < hoy) return Math.min(alEmpezar, 3); // atrasada: de a poco, no todo de golpe
    return Math.ceil(alEmpezar / (diasEntre(hoy, a.limite) + 1));
}

export function faltanHoy(a, hoy) {
    return Math.max(0, cuotaDeHoy(a, hoy) - (a.hechas?.[hoy] || 0));
}

// Suma (o quita) actividades hechas hoy, sin pasarse del total ni bajar de cero.
export function marcar(a, n, hoy) {
    const antes = a.hechas?.[hoy] || 0;
    const ahora = Math.max(0, antes + Math.min(n, pendientesDe(a)));
    a.hechas = { ...a.hechas, [hoy]: ahora };
    if (!ahora) delete a.hechas[hoy];
    return ahora - antes;
}

// Las más urgentes primero; las terminadas al final.
export function ordenar(lista) {
    return [...lista].sort((a, b) =>
        (pendientesDe(a) === 0) - (pendientesDe(b) === 0) ||
        (a.limite || "9999").localeCompare(b.limite || "9999"));
}
