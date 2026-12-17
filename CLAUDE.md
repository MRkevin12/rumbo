# Rumbo — notas del proyecto

PWA para aprender inglés de viajes, con la interfaz en español. HTML, CSS y JS puro (módulos ES, sin framework ni servidor).
Misma arquitectura que Brote y Vida RPG: funciona sin internet, guarda todo en el teléfono y avisa cuando hay versión nueva.

## Para quién y cómo enseña

- Nivel básico, para viajar, alrededor de una hora al día. La persona **no aprende memorizando reglas**:
  nada de explicaciones gramaticales; se aprende oyendo, repitiendo, armando frases y conversando.
- Los consejos de la charla son de una línea y van por el uso («con "Do you…?" se responde "Yes, I do"»), no por la regla.
- También lleva un curso aparte que debe terminar: la pestaña Curso reparte las actividades por día y practica sus temas.
- Sin castigos: no hay vidas ni rachas que se rompan. Equivocarse hace que la frase vuelva.
- Los textos en español no suponen el género de quien usa la app.

## Reglas que no se rompen

- No tocar Vida RPG ni Brote. Comparten dominio en GitHub Pages: aquí todo usa la clave `rumbo` y cachés `rumbo-vN`.
- Nada privado ni con derechos de autor dentro del repo (por ejemplo, textos de libros o del curso). Las frases del
  curso las agrega la persona en su teléfono (Frases → Agregar una frase mía).
- Todo texto de la persona pasa por `esc()` antes de ir a `innerHTML`.
- La grabación de voz vive solo en memoria: no se guarda ni se envía.

## Archivos

```
js/contenido.js    ciudades, escenas, frases, moldes y charlas (aquí se agrega contenido)
js/practica.js     arma las sesiones: escena, repaso del día y tema
js/sesion.js       pantalla completa, barra de avance, tiempo de práctica
js/ejercicios.js   escucha, repite, recuerda, arma, dictado, molde
js/charla.js       conversación por turnos. Una IA futura sería otra función con la misma forma
js/repaso.js       repetición espaciada (reglas puras)      js/reparto.js  actividades del curso por día (reglas puras)
js/voz.js          speechSynthesis en inglés, por acento    js/grabadora.js  grabarse y oírse
js/app.js          pestañas, formularios y acciones         js/datos.js    localStorage, copia de seguridad, esc()
js/sellos.js, js/iconos.js   dibujos SVG                    js/ui.js       data-accion, hoja, aviso
sw.js              copia sin internet; cada versión se descarga completa antes de usarse
```

## Correr y probar

- `python -m http.server 8080` en esta carpeta y abrir http://localhost:8080/. En localhost no se usa la copia
  guardada; para probarla: http://localhost:8080/?sw
- `node pruebas/pruebas.mjs` revisa el contenido, las reglas y que `sw.js` tenga todos los archivos.

## Publicar un cambio

1. Subir `VERSION_APP` en `js/version.js` y `VERSION` en `sw.js` (deben coincidir).
2. Archivos nuevos: sumarlos a `ARCHIVOS` en `sw.js`.
3. `node pruebas/pruebas.mjs` y probar en un navegador.

## Agregar una escena

Copiar una de `contenido.js`: 3 o más frases `oye` y 3 o más `di`, un molde con 5 piezas y 5 turnos de charla con
3 respuestas cada uno. Las frases nuevas de una escena existente van **al final** de la lista (el id sale del orden).

## Sin verificar

- En un teléfono real: cómo suenan las voces, el micrófono con la app instalada y la instalación.
