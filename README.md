# Cultiva cosas bonitas

Una iniciativa de **ClaBe · Claudia y Belén**. Una maceta con NFC que abre un regalo personalizado: planta virtual, mensajes diarios y fechas especiales.

HTML, CSS y JavaScript puro. Sin dependencias, base de datos ni backend. La interfaz tiene cuatro tarjetas horizontales y está pensada para móviles.

**Web:** [beguik.github.io/cultivacosasbonitas](https://beguik.github.io/cultivacosasbonitas/)

## Ver en local

Abre `index.html` o, desde la carpeta del proyecto, inicia un servidor con Python:

```sh
python -m http.server 8001 --bind 127.0.0.1
```

Abre [la vista de Claudia](http://127.0.0.1:8001/?r=7). Funciona en ese ordenador mientras el servidor esté activo; `Ctrl+C` lo detiene.

## URL de cada regalo

El parámetro `?r=` identifica el regalo. **Conserva su identificador** para poder cambiar los datos sin regrabar la etiqueta NFC. Sin un identificador válido aparece la versión genérica.

| Persona | ID del regalo | Web |
| --- | --- | --- |
| Claudia | 7 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=7) |
| Belén | 1 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=1) |
| Mari | 9 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=9) |
| Mari Carmen | 10 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=10) |
| Joaquín (`joaquinDV`) | 11 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=11) |
| Joaquín (`joaquinDC`) | 12 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=12) |
| Juan | 13 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=13) |
| Javi | 14 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=14) |
| Antonio | 15 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=15) |
| Ismael | 16 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=16) |
| Alberto | 17 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=17) |
| Montse | 18 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=18) |
| Rafa | 19 | [Abrir](https://beguik.github.io/cultivacosasbonitas/?r=19) |

Para probar cualquiera en local, usa `http://127.0.0.1:8001/?r=ID`.

La URL principal de Belén es `?r=1`; `?r=8` se conserva como acceso al mismo regalo. Su planta y fechas especiales se editan una sola vez en `REGALO_BELEN`.

## Editar los datos

Todo se configura en [js/regalos.js](js/regalos.js):

- **`PERSONAS`**: nombre y cumpleaños de cada persona. Ejemplo: `claudia: { nombre: 'Claudia', cumple: { dia: 14, mes: 5 } }`. Usa `cumple: null` si no conoces la fecha.
- **`GRUPOS`**: miembros de Familia y Amigos mediante sus identificadores. Una persona puede estar en ambos.
- **`REGALOS`**: destinatarios, planta, dedicatoria, firma y `fechasEspeciales` —santos, aniversarios y otras celebraciones— de cada URL.
- **`DEDICATORIA_FAMILIAR` y `DEDICATORIA_AMIGOS`**: texto compartido y firmas de Claudia y Belén, o de Antonio y Belén. Cada regalo puede tener su propia dedicatoria.
- **`PLANTAS`**: ilustración, nombre botánico y descripción de cada especie.

Las fechas usan `dia` y `mes`, con meses del **1 al 12**, sin año de nacimiento. Las fechas móviles admiten `mes`, `semana` y `diaSemana`: el Día de la Madre usa `{ mes: 5, semana: 1, diaSemana: 0 }` —primer domingo de mayo—.

`joaquinDV` y `joaquinDC` son fichas distintas; ambas muestran solo «Joaquín» en la web. Las claves internas son públicas en el código.

Plantas disponibles: `olivo`, `lavanda`, `margarita`, `helecho`, `romero`, `monstera`, `amapola`, `girasol`, `orquidea` y `rosa`.

### Añadir un regalo

Añade la persona a `PERSONAS`, inclúyela en sus grupos y crea una entrada en `REGALOS` con un ID nuevo. Los destinatarios son un array: puede ser una persona, una pareja o un grupo.

Ejemplo de estructura usando la ficha existente de Rafa:

```js
'20': {
  ...DEDICATORIA_AMIGOS,
  destinatarios: [{ personaId: 'rafa' }],
  planta: 'amapola',
  fechasEspeciales: []
}
```

Los campos omitidos usan los valores de `REGALO_GENERICO`. Los textos pueden adaptarse con `{ti}`, `{te}` o `{singular|plural}`.

### Crecimiento de las plantas

Las diez plantas tienen cuatro etapas durante doce meses desde `inicioCrecimiento`, en cada regalo de `REGALOS` (Belén se configura en `REGALO_BELEN`). La fecha provisional es `2026-12-31`; cámbiala por la fecha de entrega en formato `AAAA-MM-DD`. Crecen por el paso del tiempo, sin guardar visitas, y se quedan adultas al completar el año. El cambio de enero no reinicia las plantas. Sin una fecha válida se muestra la ilustración habitual.

[Comparar las cuatro etapas en local](http://127.0.0.1:8001/pruebas/crecimiento.html): elige una planta y mueve el deslizador. La prueba visual no cambia la fecha ni la etapa de tu regalo.

Las imágenes se generan desde `recursos/<planta>-etapas.svg`; tras editarlas, ejecuta `python scripts/generar-crecimiento.py`. Las versiones estáticas de `recursos/crecimiento/` funcionan directamente en GitHub Pages; Python solo es necesario para regenerarlas.

## Mensajes y fechas

- [js/mensajes.js](js/mensajes.js): 365 mensajes. Cada fecha conserva su mensaje al recargar; la colección se repite cada año. Edita los textos sin reordenarlos para mantener su asociación al calendario.
- [js/fechas.js](js/fechas.js): celebraciones generales.
- [js/app.js](js/app.js): lógica del calendario, personalización y navegación.

Prioridad: **cumpleaños propios → cumpleaños de los grupos → fechas del regalo → celebraciones generales → mensaje diario**. Se muestran todas las celebraciones coincidentes, sin duplicar a una persona por compartir dos grupos. Los santos y aniversarios de cada regalo aparecen solo en su URL.

Los avisos se muestran dentro de la web al acceder o al cambiar el día con la página abierta. Se usa la fecha local del dispositivo. El 29 de febrero comparte mensaje con el 28; sus cumpleaños y fechas especiales se celebran el 28 en años no bisiestos.

## Comprobar cambios

Con Node instalado, sin descargar paquetes:

```sh
node --test tests/calendario.test.cjs tests/galeria.test.cjs tests/crecimiento.test.cjs
```

Las pruebas verifican la lógica y los eventos; la apariencia y el gesto físico deben revisarse en móvil. Comprueba las cuatro tarjetas, textos largos, varias felicitaciones, orientación horizontal y ampliación del texto.

## Actualizar la web

Revisa los cambios en local y, cuando quieras publicarlos, ejecuta desde esta carpeta:

```sh
git add .
git commit -m "Actualiza Cultiva cosas bonitas"
git push origin main
```

GitHub Pages publica desde **`main` → `/(root)`**. El progreso se consulta en **Actions**. Los cambios locales no aparecen en la web hasta subirlos y completar el despliegue. Mantén `.nojekyll` en la raíz.

## Etiquetas NFC

Graba la URL pública completa del regalo, por ejemplo `https://beguik.github.io/cultivacosasbonitas/?r=7`. Comprueba que abre el regalo correcto desde el móvil y con la etiqueta colocada en la maceta. Mantén la etiqueta regrabable durante las pruebas.

## Privacidad

Sin analítica, publicidad, registros, cookies ni almacenamiento local. Los nombres, grupos, fechas e identificadores del código son públicos; usa solo nombres de pila y cumpleaños sin año. El identificador de la URL no protege el acceso. El alojamiento puede tratar datos técnicos de conexión según sus propias condiciones.
