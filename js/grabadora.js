// grabadora.js — Grabarte para compararte con la voz original.
// La grabación vive solo en memoria: no se guarda ni se envía, y se borra al pasar de frase.

const MAXIMO = 12000;   // corta sola a los 12 s

export const puedeGrabar = () => Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

export function crearGrabadora({ alCambiar }) {
    let rec = null, micro = null, url = null, sonando = null, reloj = 0, viva = true;

    const soltarMicro = () => { micro?.getTracks().forEach((t) => t.stop()); micro = null; };
    const olvidar = () => { sonando?.pause(); sonando = null; if (url) URL.revokeObjectURL(url); url = null; };

    return {
        async empezar() {
            olvidar();
            alCambiar("pidiendo");
            try {
                micro = await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch {
                if (viva) alCambiar("sin-permiso");
                return;
            }
            if (!viva) { soltarMicro(); return; }
            const partes = [];
            rec = new MediaRecorder(micro);
            rec.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
            rec.onstop = () => {
                clearTimeout(reloj);
                soltarMicro();
                if (!viva) return;
                url = URL.createObjectURL(new Blob(partes, { type: rec.mimeType }));
                alCambiar("lista");
            };
            rec.start();
            reloj = setTimeout(() => this.parar(), MAXIMO);
            alCambiar("grabando");
        },
        parar() { if (rec?.state === "recording") rec.stop(); },
        oir() {
            if (!url) return;
            sonando?.pause();
            sonando = new Audio(url);
            sonando.play().catch(() => {});
        },
        cerrar() {
            viva = false;
            clearTimeout(reloj);
            if (rec?.state === "recording") rec.stop();
            soltarMicro();
            olvidar();
        },
    };
}
