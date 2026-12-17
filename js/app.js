// app.js — Las pestañas de Rumbo y cómo se conectan.
//
// Cada pestaña es una función que devuelve HTML. render() la pone en la página.
// Los botones llevan data-accion="nombre" y se registran al final con registrarAcciones().

import { datos, guardar, dia, esc, rellenar, nuevoId, exportarTexto, importarTexto, borrarTodo } from "./datos.js";
import { hoy, sumarDias, fechaCorta, diasEntre } from "./fechas.js";
import { CIUDADES, ESCENAS, TEMAS, escena } from "./contenido.js";
import { registrarAcciones, abrirHoja, cerrarHoja, aviso, quitarAviso } from "./ui.js";
import { registrarServiceWorker, textoVersion } from "./actualizacion.js";
import { vocesInglesas, decir, hayVozInglesa } from "./voz.js";
import { abrirEscena, abrirRepaso, abrirTema, repasoDeHoy, todasLasFrases, MAXIMO_REPASO } from "./practica.js";
import { hechasDe, pendientesDe, atrasada, faltanHoy, marcar, ordenar } from "./reparto.js";
import { icono } from "./iconos.js";
import { sello } from "./sellos.js";
import { enFichas } from "./ejercicios.js";

const TABS = [["hoy", "Hoy"], ["viaje", "Viaje"], ["frases", "Frases"], ["curso", "Curso"], ["ajustes", "Ajustes"]];
let pantalla = "hoy";
let vistaViaje = "ruta";   // "ruta" | "pasaporte"

const $app = document.getElementById("app");
const $tabs = document.getElementById("tabs");
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

function render() {
    const d = datos();
    $tabs.hidden = !d.iniciado;
    if (!d.iniciado) { $app.innerHTML = vistaBienvenida(); return; }
    $tabs.innerHTML = TABS.map(([id, nombre]) =>
        `<button class="tab" data-accion="ir" data-id="${id}" ${id === pantalla ? 'aria-current="page"' : ""}>${icono(id)}<span>${nombre}</span></button>`).join("");
    $app.innerHTML = { hoy: vistaHoy, viaje: vistaDeViaje, frases: vistaFrases, curso: vistaCurso, ajustes: vistaAjustes }[pantalla]();
}

// ---------- Bienvenida ----------
function vistaBienvenida() {
    return `<section class="bienvenida">
        <img src="iconos/icono-192.png" width="88" height="88" alt="">
        <h1>Rumbo</h1>
        <p>Aprendes inglés como en un viaje: oyes lo que te dicen, respondes y cada lugar te deja un sello. Sin reglas para memorizar.</p>
        <form data-form="bienvenida">
            <label>¿Cómo te llamas?<input name="nombre" maxlength="30" autocomplete="given-name" required></label>
            <label>¿De qué país vienes? (en inglés)<input name="pais" maxlength="30" placeholder="Por ejemplo: Mexico" required></label>
            <p class="nota">Así los diálogos hablan de ti. Todo se guarda solo en este teléfono.</p>
            <button class="btn">Empezar el viaje</button>
        </form></section>`;
}

// ---------- Hoy ----------
function siguienteEscena() {
    const d = datos();
    return (d.enCurso && escena(d.enCurso.escena)) || ESCENAS.find((e) => !d.sellos[e.id]) || null;
}

function vistaHoy() {
    const d = datos(), h = hoy(), hechoHoy = d.dias[h] || {};
    const sig = siguienteEscena(), porRepasar = Math.min(repasoDeHoy().length, MAXIMO_REPASO);
    const curso = d.curso.reduce((s, a) => s + faltanHoy(a, h), 0);
    const quedanCurso = d.curso.reduce((s, a) => s + pendientesDe(a), 0);

    const filas = [];
    if (porRepasar) filas.push(fila("repasar", "frases", "Repaso", `${plural(porRepasar, "frase", "frases")} · unos ${Math.max(2, Math.round(porRepasar * 0.6))} min`, "Abordar"));
    else if (Object.keys(d.tarjetas).length) filas.push(fila("ir", "frases", "Repaso", hechoHoy.repaso ? "Listo por hoy" : "Hoy no toca ninguna frase", "Al día", { id: "frases", listo: true }));
    if (sig) filas.push(fila("abrir-escena", sig.icono, sig.titulo, d.enCurso?.escena === sig.id ? `${sig.ciudad.nombre} · a medio camino` : `${sig.ciudad.nombre} · unos 12 min`, d.enCurso?.escena === sig.id ? "Seguir" : "Abordar", { id: sig.id }));
    else filas.push(fila("ir", "viaje", "Viaje completo", "Repite la charla que quieras", "Ver", { id: "viaje" }));
    if (!d.curso.length) filas.push(fila("ir", "curso", "Tu curso", "Anota las actividades que debes", "Anotar", { id: "curso" }));
    else if (curso) filas.push(fila("ir", "curso", "Tu curso", `${plural(curso, "actividad", "actividades")} para hoy`, "Pendiente", { id: "curso" }));
    else filas.push(fila("ir", "curso", "Tu curso", quedanCurso ? "Cumpliste lo de hoy" : "Todo terminado", "Al día", { id: "curso", listo: true }));

    const min = Math.round((hechoHoy.seg || 0) / 60);
    const semana = [6, 5, 4, 3, 2, 1, 0].map((n) => sumarDias(h, -n));
    const activo = (f) => { const x = d.dias[f]; return x && (x.escenas || x.repaso || x.curso || x.seg >= 60); };
    const LETRAS = ["D", "L", "M", "M", "J", "V", "S"];
    return `<header class="cab"><h1>Hola, ${esc(d.nombre)}</h1>
            <p class="suave">${min ? `Hoy llevas ${min} min de práctica.` : "Esto es lo que sale hoy."}</p></header>
        <section class="tablero" aria-label="Plan de hoy">
            <div class="tablero-cab"><span>Salidas</span><span>${esc(fechaCorta(h))}</span></div>
            ${filas.join("")}
        </section>
        <section class="semana-caja"><h2>Últimos 7 días</h2>
            <div class="semana">${semana.map((f) => `<div class="dia ${activo(f) ? "activo" : ""} ${f === h ? "es-hoy" : ""}">
                <i>${activo(f) ? icono("listo") : ""}</i><span aria-label="${fechaCorta(f)}${activo(f) ? ", practicaste" : ""}">${LETRAS[new Date(f + "T12:00:00").getDay()]}</span></div>`).join("")}</div>
            <p class="nota">Si un día no puedes, no pierdes nada: el viaje te espera donde lo dejaste.</p>
        </section>`;
}

function fila(accion, ico, titulo, detalle, estado, { id = "", listo = false } = {}) {
    return `<button class="vuelo ${listo ? "listo" : ""}" data-accion="${accion}" data-id="${esc(id)}">
        ${icono(ico)}<span class="vuelo-texto"><b>${esc(titulo)}</b><small>${esc(detalle)}</small></span><span class="estado">${esc(estado)}</span></button>`;
}

// ---------- Viaje ----------
const abierta = (e) => datos().todoAbierto || datos().sellos[e.id] || datos().enCurso?.escena === e.id || ESCENAS.find((x) => !datos().sellos[x.id]) === e;

function vistaDeViaje() {
    const d = datos(), n = Object.keys(d.sellos).length;
    const cab = `<header class="cab"><h1>Viaje</h1></header>
        <div class="selector" role="group" aria-label="Qué ver">
            <button data-accion="viaje-ver" data-id="ruta" aria-pressed="${vistaViaje === "ruta"}">Ruta</button>
            <button data-accion="viaje-ver" data-id="pasaporte" aria-pressed="${vistaViaje === "pasaporte"}">Pasaporte (${n})</button></div>`;
    if (vistaViaje === "pasaporte") {
        return cab + `<section class="pasaporte">${n
            ? ESCENAS.filter((e) => d.sellos[e.id]).map((e) => sello(e, d.sellos[e.id])).join("")
            : `<p>Todavía no hay sellos. Ganas uno al terminar cada escena.</p>`}</section>`;
    }
    return cab + CIUDADES.map((c) => `<section class="tablero">
        <div class="tablero-cab"><span>${esc(c.nombre)}</span><span>${esc(c.codigo)}</span></div>
        ${c.escenas.map((e) => {
            const si = abierta(e), hecho = d.sellos[e.id];
            const estado = hecho ? "Sellado" : d.enCurso?.escena === e.id ? "Seguir" : si ? "Abordar" : "";
            return `<button class="vuelo ${hecho ? "listo" : ""} ${si ? "" : "cerrado"}" data-accion="${hecho ? "menu-escena" : "abrir-escena"}" data-id="${e.id}">
                ${icono(e.icono)}<span class="vuelo-texto"><b>${esc(e.titulo)}</b><small>${esc(e.meta)}</small></span>
                <span class="estado">${estado ? esc(estado) : `${icono("candado")}<span class="oculto">Cerrada</span>`}</span></button>`;
        }).join("")}</section>`).join("");
}

// ---------- Frases ----------
const ESTADO_FRASE = ["Nueva", "Nueva", "En camino", "En camino", "Firme", "Firme"];

function vistaFrases() {
    const d = datos(), tocan = repasoDeHoy().length;
    const vistas = todasLasFrases().filter((f) => d.tarjetas[f.id]);
    return `<header class="cab"><h1>Frases</h1><p class="suave">Vuelven justo cuando las ibas a olvidar.</p></header>
        ${tocan ? `<button class="btn" data-accion="repasar">Repasar ${plural(Math.min(tocan, MAXIMO_REPASO), "frase", "frases")}</button>` : `<p class="nota">${vistas.length ? "Por hoy no toca repasar ninguna." : "Cuando termines tu primera escena, sus frases llegan aquí."}</p>`}
        <button class="btn2 ancho" data-accion="frase-nueva">${icono("mas")}Agregar una frase mía</button>
        ${vistas.length ? `<h2>Tu equipaje (${vistas.length})</h2><ul class="lista">${vistas.map((f) => `<li>
            <button class="oir chico" data-accion="oir-frase" data-id="${esc(f.id)}" aria-label="Escuchar: ${esc(rellenar(f.en))}">${icono("parlante")}</button>
            <span class="lista-texto"><b>${esc(rellenar(f.en))}</b><small>${esc(rellenar(f.es))}</small></span>
            ${d.misFrases.includes(f) ? `<button class="enlace" data-accion="frase-editar" data-id="${esc(f.id)}">Editar</button>` : `<span class="etiqueta">${ESTADO_FRASE[d.tarjetas[f.id].nivel] || "Firme"}</span>`}</li>`).join("")}</ul>` : ""}`;
}

const opcionesTema = (elegido) => Object.entries(TEMAS).map(([id, t]) => `<option value="${id}" ${id === elegido ? "selected" : ""}>${esc(t)}</option>`).join("");

function hojaFrase(f) {
    abrirHoja(`<h2>${f ? "Editar frase" : "Una frase mía"}</h2>
        <p class="nota">Por ejemplo, una de tu curso. Entra al repaso con las demás.</p>
        <form data-form="frase" data-id="${esc(f?.id || "")}">
            <label>En inglés<input name="en" maxlength="90" required autocapitalize="sentences" autocomplete="off" lang="en" value="${esc(f?.en || "")}"></label>
            <label>Qué significa<input name="es" maxlength="90" required autocomplete="off" value="${esc(f?.es || "")}"></label>
            <label>Tema<select name="tema"><option value="">Sin tema</option>${opcionesTema(f?.tema)}</select></label>
            <button class="btn">Guardar frase</button>
            ${f ? `<button type="button" class="btn2 ancho peligro" data-accion="frase-borrar" data-id="${esc(f.id)}">Borrar frase</button>` : ""}
        </form>`);
}

// ---------- Curso ----------
function vistaCurso() {
    const d = datos(), h = hoy();
    const total = d.curso.reduce((s, a) => s + a.total, 0), hechas = d.curso.reduce((s, a) => s + hechasDe(a), 0);
    const temas = [...new Set(d.curso.map((a) => a.tema).filter((t) => TEMAS[t]))];
    return `<header class="cab"><h1>Tu curso</h1><p class="suave">${d.curso.length
            ? `${hechas} de ${plural(total, "actividad", "actividades")}. Te digo cuántas hacer cada día para llegar a tiempo.`
            : "Anota las actividades que debes y la app las reparte en pedacitos, un poco cada día."}</p></header>
        ${total ? `<div class="avance fijo" role="progressbar" aria-label="Avance del curso" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${hechas}"><i style="transform:scaleX(${hechas / total})"></i></div>` : ""}
        ${ordenar(d.curso).map((a) => {
            const faltan = pendientesDe(a), tocan = faltanHoy(a, h);
            const cuando = !a.limite ? "Sin fecha" : atrasada(a, h) ? `Era para el ${fechaCorta(a.limite)}` : `Para el ${fechaCorta(a.limite)}${diasEntre(h, a.limite) === 0 ? " (hoy)" : ""}`;
            return `<article class="actividad ${faltan ? "" : "terminada"}">
                <div class="actividad-cab"><h2>${esc(a.nombre)}</h2><button class="enlace" data-accion="actividad-editar" data-id="${esc(a.id)}">Editar</button></div>
                <p class="suave">${hechasDe(a)} de ${a.total} · ${esc(cuando)}</p>
                <p class="toca">${!faltan ? "Terminada" : tocan ? `Hoy: ${tocan} más` : "Lo de hoy ya está"}</p>
                <div class="fila-botones">
                    ${faltan ? `<button class="btn" data-accion="actividad-hice" data-id="${esc(a.id)}">Hice una</button>` : ""}
                    ${a.hechas?.[h] ? `<button class="btn2" data-accion="actividad-deshacer" data-id="${esc(a.id)}">Quitar una</button>` : ""}
                    ${TEMAS[a.tema] ? `<button class="btn2" data-accion="practicar-tema" data-id="${a.tema}">Practicar el tema</button>` : ""}
                </div></article>`;
        }).join("")}
        <button class="${d.curso.length ? "btn2 ancho" : "btn"}" data-accion="actividad-nueva">${icono("mas")}Agregar actividades</button>
        <h2>Practicar por tema</h2>
        <p class="nota">Sin explicaciones: oyes, armas y dices frases de ese tema.</p>
        <div class="temas">${[...temas, ...Object.keys(TEMAS).filter((t) => !temas.includes(t))].map((t) =>
            `<button class="tema" data-accion="practicar-tema" data-id="${t}"><span>${esc(TEMAS[t])}</span>${icono("sigue")}</button>`).join("")}</div>`;
}

function hojaActividad(a) {
    abrirHoja(`<h2>${a ? "Editar actividades" : "Agregar actividades"}</h2>
        <form data-form="actividad" data-id="${esc(a?.id || "")}">
            <label>Nombre<input name="nombre" maxlength="60" required autocomplete="off" placeholder="Unidad 3, plataforma" value="${esc(a?.nombre || "")}"></label>
            <label>¿Cuántas actividades son?<input name="total" type="number" inputmode="numeric" min="${a ? Math.max(1, hechasDe(a)) : 1}" max="999" required value="${a?.total || ""}"></label>
            <label>¿Para cuándo? (opcional)<input name="limite" type="date" value="${esc(a?.limite || "")}"></label>
            <label>Tema (opcional)<select name="tema"><option value="">Sin tema</option>${opcionesTema(a?.tema)}</select></label>
            <button class="btn">Guardar</button>
            ${a ? `<button type="button" class="btn2 ancho peligro" data-accion="actividad-borrar" data-id="${esc(a.id)}">Borrar del curso</button>` : ""}
        </form>`);
}

// ---------- Ajustes ----------
function vistaAjustes() {
    const d = datos(), voces = vocesInglesas();
    const ritmos = [[0.75, "Pausada"], [0.9, "Normal"], [1.05, "Rápida"]];
    return `<header class="cab"><h1>Ajustes</h1></header>
        <form data-form="ajustes">
            <label>Tu nombre<input name="nombre" maxlength="30" value="${esc(d.nombre)}"></label>
            <label>Tu país, en inglés<input name="pais" maxlength="30" value="${esc(d.pais)}"></label>
            <label>Voz en inglés<select name="voz"><option value="">Automática (cambia con cada ciudad)</option>
                ${voces.map((v) => `<option value="${esc(v.name)}" ${v.name === d.voz ? "selected" : ""}>${esc(v.name)} · ${esc(v.lang)}</option>`).join("")}</select></label>
            ${voces.length ? "" : `<p class="nota">Este teléfono no tiene voces en inglés, así que las frases se muestran escritas. En iPhone se descargan en Ajustes → Accesibilidad → Contenido leído → Voces.</p>`}
            <label>Velocidad<select name="ritmo">${ritmos.map(([v, t]) => `<option value="${v}" ${v === d.ritmo ? "selected" : ""}>${t}</option>`).join("")}</select></label>
            <label class="interruptor"><span>Sonidos de la app</span><input type="checkbox" name="sonido" ${d.sonido ? "checked" : ""}></label>
            <label class="interruptor"><span>Abrir todas las escenas</span><input type="checkbox" name="todoAbierto" ${d.todoAbierto ? "checked" : ""}></label>
        </form>
        <button class="btn2 ancho" data-accion="probar-voz">${icono("parlante")}Probar la voz</button>
        <h2>Copia de seguridad</h2>
        <p class="nota">Tu avance vive solo en este teléfono. Guarda una copia de vez en cuando.</p>
        <div class="fila-botones"><button class="btn2" data-accion="exportar">Guardar copia</button>
            <label class="btn2">Recuperar copia<input type="file" class="oculto" accept=".json,application/json" data-importar></label></div>
        <h2>Versión</h2>
        <p class="nota" id="ajs-version-estado">${textoVersion()}</p>
        <button class="btn2 ancho" data-accion="buscar-actualizacion">Buscar actualización</button>
        <button class="btn2 ancho peligro" data-accion="borrar-preguntar">Borrar todo mi avance</button>`;
}

// ---------- Acciones ----------
const actividad = (el) => datos().curso.find((a) => a.id === el.dataset.id);
const alCerrar = () => render();

registrarAcciones({
    ir: (el) => { quitarAviso(); pantalla = el.dataset.id; render(); window.scrollTo(0, 0); },
    "viaje-ver": (el) => { vistaViaje = el.dataset.id; render(); },
    "abrir-escena": (el) => {
        const e = escena(el.dataset.id);
        if (!abierta(e)) {
            const antes = ESCENAS.find((x) => !datos().sellos[x.id]);
            aviso(`Primero termina «${antes.titulo}», en ${antes.ciudad.nombre}.`);
            return;
        }
        cerrarHoja();
        abrirEscena(e.id, { alCerrar });
    },
    "menu-escena": (el) => {
        const e = escena(el.dataset.id);
        abrirHoja(`<h2>${esc(e.titulo)}</h2><p class="nota">${esc(e.meta)}</p>
            <button class="btn" data-accion="solo-charla" data-id="${e.id}">Solo la charla</button>
            <button class="btn2 ancho" data-accion="abrir-escena" data-id="${e.id}">Repetir la escena completa</button>`);
    },
    "solo-charla": (el) => { cerrarHoja(); abrirEscena(el.dataset.id, { soloCharla: true, alCerrar }); },
    repasar: () => abrirRepaso({ alCerrar }),
    "practicar-tema": (el) => abrirTema(el.dataset.id, TEMAS[el.dataset.id], { alCerrar }),

    "oir-frase": (el) => {
        const f = todasLasFrases().find((x) => x.id === el.dataset.id);
        if (!hayVozInglesa()) { aviso("Este teléfono no tiene voz en inglés. Mira cómo descargarla en Ajustes."); return; }
        decir(rellenar(f.en), { acento: f.acento, tono: f.tono });
    },
    "frase-nueva": () => hojaFrase(null),
    "frase-editar": (el) => hojaFrase(datos().misFrases.find((f) => f.id === el.dataset.id)),
    "frase-borrar": (el) => {
        const d = datos();
        d.misFrases = d.misFrases.filter((f) => f.id !== el.dataset.id);
        delete d.tarjetas[el.dataset.id];
        guardar(); cerrarHoja(); render(); aviso("Frase borrada.");
    },

    "actividad-nueva": () => hojaActividad(null),
    "actividad-editar": (el) => hojaActividad(actividad(el)),
    "actividad-hice": (el) => cambiarActividad(el, 1),
    "actividad-deshacer": (el) => cambiarActividad(el, -1),
    "actividad-borrar": (el) => {
        datos().curso = datos().curso.filter((a) => a.id !== el.dataset.id);
        guardar(); cerrarHoja(); render(); aviso("Borrada de tu curso.");
    },

    "probar-voz": () => {
        if (!hayVozInglesa()) { aviso("Este teléfono no tiene voz en inglés."); return; }
        decir("Hi! Welcome aboard. Are you ready for your trip?");
    },
    exportar: exportar,
    "borrar-preguntar": () => abrirHoja(`<h2>¿Borrar todo tu avance?</h2>
        <p>Se borran tus sellos, frases y actividades del curso de este teléfono. No se puede deshacer.</p>
        <button class="btn2 ancho peligro" data-accion="borrar-si">Sí, borrar todo</button>
        <button class="btn" data-accion="cerrar-hoja">No, conservar mi avance</button>`),
    "borrar-si": () => { borrarTodo(); cerrarHoja(); pantalla = "hoy"; render(); window.scrollTo(0, 0); },
});

function cambiarActividad(el, n) {
    const a = actividad(el);
    const d = dia();
    d.curso = Math.max(0, d.curso + marcar(a, n, hoy()));
    guardar();
    render();
    if (n > 0 && !pendientesDe(a)) aviso(`Terminaste «${a.nombre}».`);
}

async function exportar() {
    const nombre = `rumbo-${hoy()}.json`;
    const archivo = new File([exportarTexto()], nombre, { type: "application/json" });
    // En el teléfono se abre «Compartir» (Archivos, correo…); en la compu se descarga.
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [archivo] })) {
        try { await navigator.share({ files: [archivo] }); } catch { /* la persona canceló */ }
        return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(archivo);
    a.download = nombre;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

document.addEventListener("submit", (ev) => {
    const form = ev.target.closest("[data-form]");
    if (!form) return;
    ev.preventDefault();
    const d = datos(), v = Object.fromEntries(new FormData(form)), id = form.dataset.id;
    for (const k in v) if (typeof v[k] === "string") v[k] = v[k].trim();

    if (form.dataset.form === "bienvenida") {
        if (!v.nombre) { form.nombre.focus(); return; }
        Object.assign(d, { nombre: v.nombre, pais: v.pais, iniciado: true });
        window.scrollTo(0, 0);
    }
    if (form.dataset.form === "frase") {
        if (!v.es || !/[a-z]/i.test(v.en) || !enFichas(v.en).length) { aviso("Escribe la frase en inglés y lo que significa."); return; }
        const vieja = d.misFrases.find((f) => f.id === id);
        if (vieja) Object.assign(vieja, { en: v.en, es: v.es, tema: v.tema });
        else {
            const f = { id: "mia-" + nuevoId(), en: v.en, es: v.es, tema: v.tema };
            d.misFrases.push(f);
            d.tarjetas[f.id] = { nivel: 0, toca: hoy(), ultimo: null };   // se puede repasar hoy mismo
        }
        aviso("Frase guardada.");
    }
    if (form.dataset.form === "actividad") {
        const a = d.curso.find((x) => x.id === id);
        const total = Math.round(Number(v.total));
        if (!v.nombre || !(total >= 1)) { aviso("Escribe el nombre y cuántas actividades son."); return; }
        const campos = { nombre: v.nombre, total: Math.max(total, a ? hechasDe(a) : 1), limite: v.limite, tema: v.tema };
        if (a) Object.assign(a, campos);
        else d.curso.push({ id: nuevoId(), creada: hoy(), hechas: {}, ...campos });
        aviso("Guardado en tu curso.");
    }
    if (form.dataset.form === "ajustes") return;   // se guarda al cambiar cada campo
    if (!guardar()) aviso("No se pudo guardar: el teléfono no tiene espacio para la app.");
    cerrarHoja();
    render();
});

document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.matches("[data-importar]")) {
        el.files[0]?.text().then((t) => { importarTexto(t); render(); aviso("Copia recuperada."); })
            .catch(() => aviso("Ese archivo no es una copia de Rumbo. Busca uno que empiece por «rumbo-»."));
        return;
    }
    if (!el.closest('[data-form="ajustes"]')) return;
    const d = datos();
    if (el.type === "checkbox") d[el.name] = el.checked;
    else if (el.name === "ritmo") d.ritmo = Number(el.value);
    else if (el.name === "voz") d.voz = el.value;
    else if (el.value.trim()) d[el.name] = el.value.trim();
    else el.value = d[el.name];
    guardar();
});

// Al volver a la app otro día, la pantalla debe mostrar el día nuevo.
let ultimoDia = hoy();
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && ultimoDia !== hoy()) {
        ultimoDia = hoy();
        if (!document.querySelector(".sesion, .hoja-fondo")) render();
    }
});

render();
registrarServiceWorker();
