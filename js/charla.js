// charla.js — La conversación de cada escena, turno por turno.
//
// Lo que te dicen llega SOLO en audio (el texto se puede pedir). Tú eliges qué contestar.
// Si la respuesta no tiene sentido, la otra persona no entiende y lo intentas otra vez: nunca se pierde.
//
// Para sumar una IA más adelante: basta con otra función con la misma forma (caja, escena, { listo }).

import { esc, rellenar, barajar } from "./datos.js";
import { decir, hayVozInglesa } from "./voz.js";
import { icono } from "./iconos.js";
import * as sonido from "./sonido.js";
import { $, pie } from "./ejercicios.js";

const NO_ENTIENDE = ["Sorry?", "Sorry, I don't understand.", "Excuse me?"];

export function charla(caja, esc_, { listo }) {
    const acento = esc_.ciudad.acento;
    const sinVoz = !hayVozInglesa();
    let i = 0, vivo = true, tropiezos = 0;
    caja.innerHTML = `<h2 class="pregunta" tabindex="-1">${esc(esc_.quien)}</h2>
        <div class="cuerpo charla" aria-live="polite"></div><div class="pie"></div>`;
    const hilo = $(caja, ".charla");
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Baja hasta el final, para que el último mensaje nunca quede detrás de los botones.
    const bajar = () => requestAnimationFrame(() => caja.scrollTo({ top: caja.scrollHeight, behavior: suave ? "smooth" : "auto" }));

    const hablan = (en, lento) => decir(rellenar(en), { acento, tono: esc_.tono, lento });

    // Globo de la otra persona: tapado hasta que pidas el texto.
    function globo(en, es, { tapado = !sinVoz } = {}) {
        const g = document.createElement("div");
        g.className = "globo ellos";
        g.innerHTML = `<p class="dicho" ${tapado ? "hidden" : ""}>${esc(rellenar(en))}</p>
            <p class="traducido" hidden>${esc(rellenar(es))}</p>
            <div class="globo-botones">
                <button data-b="oir" aria-label="Escuchar otra vez">${icono("parlante")}</button>
                <button data-b="lento">Lento</button>
                ${tapado ? `<button data-b="texto">Ver texto</button>` : ""}
                <button data-b="trad">Traducir</button>
            </div>`;
        g.addEventListener("click", (e) => {
            const b = e.target.closest("[data-b]");
            if (!b) return;
            if (b.dataset.b === "oir") hablan(en);
            if (b.dataset.b === "lento") hablan(en, true);
            if (b.dataset.b === "texto") { $(g, ".dicho").hidden = false; b.remove(); }
            if (b.dataset.b === "trad") { $(g, ".dicho").hidden = false; $(g, ".traducido").hidden = false; $(g, '[data-b="texto"]')?.remove(); b.remove(); }
        });
        hilo.append(g);
        bajar();
        return g;
    }
    function globoMio(en, nota, tipo) {
        const g = document.createElement("div");
        g.className = "globo yo " + tipo;
        g.innerHTML = `<p class="dicho">${esc(rellenar(en))}</p>`;
        hilo.append(g);
        if (nota) {
            const n = document.createElement("p");
            n.className = "consejo";
            n.textContent = rellenar(nota);
            hilo.append(n);
        }
        bajar();
    }

    // Lo que ya contestaste queda escrito, para leer la charla completa.
    function destapar() {
        hilo.querySelectorAll(".globo.ellos").forEach((g) => {
            $(g, ".dicho").hidden = false;
            $(g, '[data-b="texto"]')?.remove();
        });
    }

    function turno() {
        const t = esc_.charla[i];
        globo(t.en, t.es);
        hablan(t.en);
        responder(t, barajar(t.opciones));
    }

    function responder(t, opciones) {
        let enEspanol = false;
        const p = $(caja, ".pie");
        p.className = "pie respuestas";
        const pintar = () => {
            p.innerHTML = `<div class="respuestas-cab"><span>¿Qué le contestas? Dilo en voz alta.</span>
                <button class="enlace" data-es>${enEspanol ? "Ocultar español" : "Ver en español"}</button></div>
                ${opciones.map((o, k) => `<button class="opcion" data-k="${k}">${esc(rellenar(o.en))}${enEspanol ? `<small>${esc(rellenar(o.es))}</small>` : ""}</button>`).join("")}`;
        };
        pintar();
        bajar();
        p.onclick = async (e) => {
            if (e.target.closest("[data-es]")) { enEspanol = !enEspanol; pintar(); return; }
            const b = e.target.closest("[data-k]");
            if (!b) return;
            p.onclick = null;
            const o = opciones[b.dataset.k];
            p.innerHTML = "";
            p.className = "pie";
            globoMio(o.en, o.nota, o.tipo);
            await decir(rellenar(o.en), { acento });
            if (!vivo) return;
            if (o.tipo === "mal") {
                tropiezos++;
                sonido.fallo();
                const perdon = NO_ENTIENDE[tropiezos % NO_ENTIENDE.length];
                globo(perdon, "Perdón, no entiendo.", { tapado: false });
                await hablan(perdon);
                if (!vivo) return;
                responder(t, opciones.filter((x) => x !== o));
                return;
            }
            sonido.acierto();
            destapar();
            if (o.reaccion) {
                globo(...o.reaccion);
                await hablan(o.reaccion[0]);
                if (!vivo) return;
            }
            i++;
            if (i < esc_.charla.length) {
                pie(caja, { boton: "Seguir la charla", alSeguir: () => { $(caja, ".pie").innerHTML = ""; destapar(); turno(); } });
            } else {
                pie(caja, { estado: "bien", titulo: "Lo lograste: te entendieron", boton: "Terminar", alSeguir: () => listo(null) });
            }
            bajar();
        };
    }

    turno();
    return () => { vivo = false; };
}
