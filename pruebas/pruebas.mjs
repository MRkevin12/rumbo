// pruebas.mjs — Revisa las reglas y el contenido. Se corre con: node pruebas/pruebas.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { CIUDADES, ESCENAS, FRASES, TEMAS } from "../js/contenido.js";
import { anotar, pendientes, tipoDeEjercicio, ESPERA } from "../js/repaso.js";
import { cuotaDeHoy, faltanHoy, marcar, pendientesDe, hechasDe, ordenar } from "../js/reparto.js";
import { trazo } from "../js/iconos.js";
import { enFichas, mismaFrase } from "../js/ejercicios.js";
import { pasosDeEscena, pasosDeTema } from "../js/practica.js";
import { VERSION_APP } from "../js/version.js";

const raiz = new URL("../", import.meta.url);
const leer = (r) => readFileSync(new URL(r, raiz), "utf8");
const H = "2026-12-17";

test("contenido: cada escena está completa", () => {
    assert.equal(new Set(ESCENAS.map((e) => e.id)).size, ESCENAS.length);
    assert.equal(CIUDADES.length, 3);
    for (const e of ESCENAS) {
        assert.ok(e.titulo && e.meta && e.quien && trazo(e.icono), e.id);
        assert.ok(e.frases.filter((f) => f.de === "ellos").length >= 3, `${e.id}: frases para oír`);
        assert.ok(e.frases.filter((f) => f.de === "tu").length >= 3, `${e.id}: frases para decir`);
        assert.equal(new Set(e.frases.map((f) => f.es)).size, e.frases.length, `${e.id}: significados repetidos`);
        for (const f of e.frases) assert.ok(TEMAS[f.tema], `${f.id}: tema ${f.tema}`);
        assert.ok(e.molde.piezas.length >= 3);
        assert.equal(e.molde.en.split("___").length, 2);
        assert.equal(e.molde.es.split("___").length, 2);
        for (const t of e.charla) {
            assert.equal(t.opciones.length, 3, `${e.id}: ${t.en}`);
            assert.ok(t.opciones.some((o) => o.tipo === "bien"));
            assert.ok(t.opciones.some((o) => o.tipo !== "bien"), `${e.id}: ${t.en} no tiene respuesta para pensar`);
            for (const o of t.opciones) {
                assert.ok(o.en && o.es);
                if (o.tipo !== "bien") assert.ok(o.nota, `${e.id}: «${o.en}» sin explicación`);
                if (o.reaccion) assert.equal(o.reaccion.length, 2);
            }
        }
    }
});

test("contenido: hay frases para practicar cada tema", () => {
    for (const t in TEMAS) assert.ok(FRASES.filter((f) => f.tema === t).length >= 4, t);
    for (const t in TEMAS) assert.ok(pasosDeTema(t).length >= 4, t);
});

test("escena: ninguna frase se arma antes de haberla repetido, y la charla va al final", () => {
    for (const e of ESCENAS) {
        const pasos = pasosDeEscena(e), tu = e.frases.filter((f) => f.de === "tu");
        assert.equal(pasos.length, 1 + e.frases.length + tu.length + 2, e.id);
        for (const f of tu) {
            const orden = pasos.map((p, i) => (p.frase?.id === f.id ? [p.tipo, i] : null)).filter(Boolean);
            assert.equal(orden[0][0], "repite");
            assert.ok(orden[1][1] > orden[0][1]);
        }
    }
});

test("repaso: subir, bajar y volver mañana", () => {
    let t = anotar(null, "ayuda", H);
    assert.deepEqual(t, { nivel: 0, toca: "2026-12-18", ultimo: H });
    t = anotar(t, "bien", "2026-12-18");
    assert.deepEqual([t.nivel, t.toca], [1, "2026-12-20"]);
    assert.equal(anotar(t, "bien", "2026-12-18").nivel, 1);              // el mismo día no sube dos veces
    assert.deepEqual([anotar({ nivel: 4, ultimo: null }, "mal", H).nivel, anotar({ nivel: 4, ultimo: null }, "mal", H).toca], [2, "2026-12-18"]);
    assert.equal(anotar({ nivel: 5, ultimo: null }, "bien", H).nivel, ESPERA.length - 1);
    const fr = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
    assert.deepEqual(pendientes({ a: { toca: H }, b: { toca: "2026-12-10" }, c: { toca: "2026-12-18" } }, fr, H).map((f) => f.id), ["b", "a"]);
    assert.equal(tipoDeEjercicio(1, "Thank you"), "recuerda");
    assert.equal(tipoDeEjercicio(0, "Where is it?", false), "recuerda");
    assert.equal(tipoDeEjercicio(3, "Where is the gate?"), "dictado");
});

test("armar frases: fichas sin pistas y «please» en cualquier extremo", () => {
    assert.deepEqual(enFichas("Could you repeat that, please?"), ["could", "you", "repeat", "that", "please"]);
    assert.deepEqual(enFichas("I'm here on vacation."), ["I'm", "here", "on", "vacation"]);
    assert.ok(mismaFrase(["please", "stop", "here"], ["stop", "here", "please"]));
    assert.ok(!mismaFrase(["here", "stop", "please"], ["stop", "here", "please"]));
});

test("curso: reparte, cuenta lo de hoy y no se pasa", () => {
    const a = { total: 10, hechas: {}, limite: "2026-12-21" };   // 5 días contando hoy
    assert.equal(cuotaDeHoy(a, H), 2);
    marcar(a, 1, H);
    assert.equal(faltanHoy(a, H), 1);
    marcar(a, 1, H); marcar(a, 1, H);
    assert.equal(faltanHoy(a, H), 0);
    assert.equal(cuotaDeHoy(a, "2026-12-18"), 2);                // quedan 7 en 4 días
    assert.equal(cuotaDeHoy({ total: 9, hechas: {}, limite: H }, H), 9);
    assert.equal(cuotaDeHoy({ total: 9, hechas: {}, limite: "2026-12-01" }, H), 3);
    assert.equal(cuotaDeHoy({ total: 9, hechas: {}, limite: "" }, H), 1);
    const b = { total: 1, hechas: {} };
    assert.equal(marcar(b, 1, H), 1);
    assert.equal(marcar(b, 1, H), 0);
    assert.equal(pendientesDe(b), 0);
    assert.equal(marcar(b, -1, H), -1);
    assert.equal(marcar(b, -1, H), 0);
    assert.equal(hechasDe(b), 0);
    assert.deepEqual(ordenar([{ id: 1, total: 1, hechas: { x: 1 } }, { id: 2, total: 1, hechas: {} }, { id: 3, total: 1, hechas: {}, limite: H }]).map((x) => x.id), [3, 2, 1]);
});

test("sin internet: sw.js guarda todos los archivos y la versión coincide", () => {
    const sw = leer("sw.js");
    assert.match(sw, new RegExp(`"rumbo-v${VERSION_APP}"`));
    for (const f of readdirSync(new URL("js/", raiz))) assert.ok(sw.includes(`"./js/${f}"`), f);
    for (const r of [...sw.matchAll(/"\.\/([^"]+\.\w+)"/g)].map((m) => m[1])) assert.ok(readFileSync(new URL(r, raiz)).length, r);
});
