// fechas.js — Fechas como texto "AAAA-MM-DD": fáciles de guardar y comparar.

export function fechaISO(d) {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${dia}`;
}

export const hoy = () => fechaISO(new Date());

// Días de A a B (B - A). Usa las 12:00 para que un cambio de horario no mueva el día.
export function diasEntre(a, b) {
    return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
}

export function sumarDias(iso, n) {
    const d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + n);
    return fechaISO(d);
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export function fechaCorta(iso) {
    const [, m, d] = iso.split("-").map(Number);
    return `${d} ${MESES[m - 1]}`;
}
