# Cultiva cosas bonitas · raíz

Una iniciativa de **ClaBe (Claudia y Belén)**.

Un regalo físico con un pequeño rincón digital: cada etiqueta NFC abre la URL permanente de un regalo. HTML, CSS y JavaScript puro, sin dependencias, base de datos, compilación ni servicios externos.

**Prototipo local sin publicar.** Solo contiene las personas facilitadas. Los regalos conservan sus identificadores 7–19; sus datos se están completando según se reciben. Las fichas confirmadas se detallan más abajo. No se ha creado un repositorio remoto. El nombre previsto del repositorio es `raiz`.

## Ver la aplicación

Abre `index.html` en un navegador. Los recursos son locales y los scripts clásicos, así que también funciona directamente desde el archivo.

Para probar las URL de forma más cómoda, desde esta carpeta y con Python instalado:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8000/?r=7`. Para detener el servidor, pulsa `Ctrl+C` en su terminal. El servidor solo es una herramienta local de desarrollo; la aplicación publicada no necesita Python ni backend.

| URL local | Persona | Planta |
| --- | --- | --- |
| `/?r=7` | Claudia | Orquídea |
| `/?r=10` | Mari Carmen | Rosa |
| `/?r=15` | Antonio | Romero |
| `/?r=18` | Montse | Girasol |
| `/` o `/?r=inexistente` | Versión genérica | Olivo |

La tabla completa de personas y URL está más abajo. Los antiguos identificadores de prueba 1–6 se han retirado y muestran la versión genérica. Las URL personales mantienen sus identificadores.

## Personas y grupos

En `js/regalos.js` hay tres niveles independientes:

- `PERSONAS`: una ficha por persona, con su nombre visible y un cumpleaños opcional.
- `GRUPOS`: listas de identificadores personales. Una persona puede pertenecer a varios grupos.
- `REGALOS`: URL permanentes, destinatarios, planta y dedicatoria. Los destinatarios pueden referenciar una ficha con `{ personaId: 'belen' }` para evitar repetir datos.

Grupos configurados:

- **Familia**: Claudia, Belén, Mari, Mari Carmen, los dos Joaquín, Juan, Javi y Antonio.
- **Amigos**: Antonio, Ismael, Alberto, Montse, Belén y Rafa.

Antonio y Belén comparten ambos grupos. Son 13 personas distintas. Los cumpleaños no facilitados están en `null`; no se han inventado fechas.

**Claudia (`?r=7`)**: cumpleaños el 14 de mayo, santo el 30 de octubre, Día de la Madre y orquídea. Su cumpleaños aparece también para Familia; su santo y Día de la Madre se muestran solo en su regalo. Tiene una dedicatoria personal de hija a madre, con cariño y humor.

**Antonio (`?r=15`)**: cumpleaños el 3 de noviembre, aniversario de novios el 11 de febrero, aniversario de casados el 5 de noviembre, santo el 13 de junio y romero como planta. Su cumpleaños aparece para Familia y Amigos, una sola vez por visitante; los aniversarios y el santo se muestran solo en su regalo. Tiene una dedicatoria de pareja propuesta.

**Mari Carmen (`?r=10`)**: cumpleaños el 2 de diciembre, santo el 16 de julio y rosa como planta. Pertenece a Familia. Su cumpleaños aparece para el grupo; el santo se muestra solo en su regalo. Comparte la dedicatoria familiar firmada por Claudia y Belén.

**Mari (`?r=9`)**: cumpleaños el 28 de noviembre, santo el 16 de julio y margarita como planta. Pertenece a Familia y comparte la dedicatoria de Claudia y Belén. Su cumpleaños aparece para Familia y el santo solo en su regalo. Su ficha es independiente de la de Mari Carmen, aunque compartan santo.

**Joaquín, ID `joaquinDV` (`?r=11`)**: cumpleaños el 22 de marzo, santo el 16 de agosto y olivo como planta confirmada. Pertenece a Familia y comparte la dedicatoria de Claudia y Belén. En pantalla se muestra solo «Joaquín». Su cumpleaños aparece para Familia y el santo solo en su regalo.

**Joaquín, ID `joaquinDC` (`?r=12`)**: cumpleaños el 27 de enero, santo el 26 de julio y helecho como planta. Pertenece a Familia y comparte la dedicatoria de Claudia y Belén. En pantalla se muestra solo «Joaquín». Su cumpleaños aparece para Familia y el santo solo en su regalo. Su ficha es independiente de `joaquinDV`.

**Juan (`?r=13`)**: santo el 24 de junio (San Juan Bautista), lavanda como planta y cumpleaños pendiente, conservado como `null`. Pertenece a Familia y comparte la dedicatoria de Claudia y Belén. El santo se muestra solo en su regalo. La fecha corresponde al día de San Juan, no a la noche de la víspera ([referencia de Turismo Asturias](https://www.turismoasturias.es/descubre/fiestas-de-interes-turistico/procesion-marinera-de-san-juan)).

**Javi (`?r=14`)**: cumpleaños el 11 de febrero, santo el 3 de diciembre (San Francisco Javier) y monstera como planta. Pertenece a Familia y comparte la dedicatoria de Claudia y Belén. Su cumpleaños aparece para Familia y el santo solo en su regalo. En el regalo de Antonio, el 11 de febrero se muestran tanto el cumpleaños de Javi como el aniversario de novios. Fecha del santo comprobada en la [Conferencia Episcopal Española](https://www.conferenciaepiscopal.es/creemos/adviento/medita-con-santos-de-adviento/).

**Montse (`?r=18`)**: cumpleaños el 4 de mayo, santo el 27 de abril y girasol como planta. Pertenece a Amigos. Su cumpleaños aparece para Amigos y el santo solo en su regalo. Usa el mismo texto de dedicatoria que los regalos familiares, firmado por Antonio y Belén mediante `DEDICATORIA_AMIGOS`.

**Alberto (`?r=17`)**: cumpleaños el 30 de mayo. Pertenece a Amigos y su cumpleaños aparece para el grupo. El santo, la planta definitiva y la dedicatoria están pendientes; conserva el romero y los textos genéricos provisionales.

**Dedicatoria familiar compartida:** los regalos de Mari, Mari Carmen, Joaquín DV, Joaquín DC, Juan y Javi incorporan `DEDICATORIA_FAMILIAR`, en `js/regalos.js`. El texto es «Las cosas bonitas se cultivan: con tiempo, con cariño y con ratos compartidos.» y la firma es «Con cariño, Claudia y Belén». Basta editar esa constante para actualizar los seis regalos. Las plantas, fechas y URL siguen siendo propias de cada regalo; las dedicatorias personales de Claudia y Antonio se mantienen.

`DEDICATORIA_AMIGOS` reutiliza ese texto y cambia la firma a «Con cariño, Antonio y Belén». Montse ya la incorpora; se puede aplicar a otros regalos de Amigos cuando se configuren.

### URL de cada persona

Estos enlaces abren la vista previa en este ordenador mientras esté activo el servidor local del puerto 8000. Para generar una URL personal, añade `?r=` y la clave de su regalo a la dirección de la web. Las claves están en `REGALOS`, dentro de `js/regalos.js`. Cuando se publique, la dirección base cambiará a la de GitHub Pages; los identificadores se conservarán.

| URL local | Identificador de persona | Nombre en pantalla |
| --- | --- | --- |
| [http://127.0.0.1:8000/?r=7](http://127.0.0.1:8000/?r=7) | `claudia` | Claudia |
| [http://127.0.0.1:8000/?r=8](http://127.0.0.1:8000/?r=8) | `belen` | Belén |
| [http://127.0.0.1:8000/?r=9](http://127.0.0.1:8000/?r=9) | `mari` | Mari |
| [http://127.0.0.1:8000/?r=10](http://127.0.0.1:8000/?r=10) | `mariCarmen` | Mari Carmen |
| [http://127.0.0.1:8000/?r=11](http://127.0.0.1:8000/?r=11) | `joaquinDV` | Joaquín |
| [http://127.0.0.1:8000/?r=12](http://127.0.0.1:8000/?r=12) | `joaquinDC` | Joaquín |
| [http://127.0.0.1:8000/?r=13](http://127.0.0.1:8000/?r=13) | `juan` | Juan |
| [http://127.0.0.1:8000/?r=14](http://127.0.0.1:8000/?r=14) | `javi` | Javi |
| [http://127.0.0.1:8000/?r=15](http://127.0.0.1:8000/?r=15) | `antonio` | Antonio |
| [http://127.0.0.1:8000/?r=16](http://127.0.0.1:8000/?r=16) | `ismael` | Ismael |
| [http://127.0.0.1:8000/?r=17](http://127.0.0.1:8000/?r=17) | `alberto` | Alberto |
| [http://127.0.0.1:8000/?r=18](http://127.0.0.1:8000/?r=18) | `montse` | Montse |
| [http://127.0.0.1:8000/?r=19](http://127.0.0.1:8000/?r=19) | `rafa` | Rafa |

### Distinguir personas con el mismo nombre

```js
const PERSONAS = {
  joaquinDV: { nombre: 'Joaquín', cumple: { dia: 22, mes: 3 } },
  joaquinDC: { nombre: 'Joaquín', cumple: { dia: 27, mes: 1 } }
};
```

El identificador sirve para enlazar las fichas y no se muestra en el saludo, la dedicatoria ni las felicitaciones. En ambos casos se ve solo «Joaquín». Las URL 11 y 12 son distintas. Los sufijos no necesitan representar apellidos: son etiquetas internas de configuración. Como el sitio es estático y público, las claves se pueden leer en el código fuente; no son secretos.

Para añadir una fecha, cambia solamente `cumple: null` por `cumple: { dia: 12, mes: 5 }` en la ficha correspondiente. Esos números son un ejemplo de formato, no una fecha real. El dato se mantiene en un solo sitio.

### Avisos de cumpleaños de los grupos

Al abrir una URL personal, la web encuentra los grupos de sus destinatarios y muestra los cumpleaños de ese día de las personas de esos grupos. El cumpleaños propio recibe una felicitación personal; los demás aparecen como «Hoy es el cumpleaños de…». Cada persona aparece una sola vez aunque se compartan dos grupos.

Ejemplos: el cumpleaños de Antonio aparece para Familia y Amigos; el de Claudia aparece para Familia, pero no para Ismael o Rafa por el mero hecho de conocer a Antonio. En la URL genérica no aparecen estos cumpleaños. Si un regalo tiene varios destinatarios, usa la unión de sus grupos.

**Solo son avisos dentro de la web.** No hay notificaciones externas, correos, tareas programadas ni envíos a otras personas. Se calculan al entrar o al cambiar el día con la web abierta. Para ver un cumpleaños hay que acceder ese día. Los grupos organizan los mensajes, no restringen la lectura del código público.

## Personalización sin base de datos

La URL contiene una clave corta: `?r=7`. En `js/regalos.js`, `REGALOS['7']` contiene los datos del regalo de Claudia. La web vuelve a leerlos en cada visita y muestra el saludo con los nombres, la bienvenida, la dedicatoria, la planta y las fechas correspondientes.

La planta **la asigna quien prepara el regalo**, con `planta: 'rosa'`, por ejemplo. Está escrita en la configuración, por lo que aparece en cualquier móvil y después de recargar. No necesita cookies ni almacenamiento local. Varios regalos pueden compartir planta. Las asignaciones actuales de las fichas personales son propuestas iniciales que se pueden cambiar.

Para diez personas esta configuración es pequeña y suficiente; no existe un límite de diez en el código. Un JSON también sería posible, pero exigiría cargarlo con `fetch` desde un servidor. El archivo JavaScript actual contiene los mismos datos estructurados y permite además abrir `index.html` directamente.

### Añadir un regalo

Añade una propiedad nueva dentro de `REGALOS`, con un identificador que no se haya usado. Este ejemplo muestra la estructura de otro regalo para la ficha existente de Rafa; no está añadido a la configuración:

```js
'20': {
  ...DEDICATORIA_AMIGOS,
  destinatarios: [{ personaId: 'rafa' }],
  planta: 'amapola',
  fechasEspeciales: []
}
```

Separa las propiedades con comas. Usa un array con una, dos o más personas; no hace falta que sean pareja ni familia. El cumpleaños es opcional: deja `cumple: null` en la ficha de `PERSONAS` si lo desconoces. Para no tener fechas especiales, usa `fechasEspeciales: []`.

La URL será `https://TU_USUARIO.github.io/raiz/?r=20`. **Conserva el identificador:** puedes cambiar los nombres, los textos, la planta y las fechas de ese regalo sin regrabar el NFC. Cambiar el dominio, usuario de GitHub o nombre del repositorio sí cambia la dirección. No reutilices un identificador entregado para otra persona.

Para usar grupos, añade primero la ficha a `PERSONAS`, incluye su identificador en `GRUPOS` y usa `destinatarios: [{ personaId: 'identificador' }]` en el regalo. Un regalo puede reunir varias referencias. Si omites bienvenida, dedicatoria, firma o fechas especiales, se usan los valores genéricos.

### Diez plantas disponibles

Todas tienen una ilustración SVG local propia, nombre botánico, descripción y texto alternativo. La representación es decorativa: no es una simulación de crecimiento ni una guía de cuidados de la planta física.

| Valor de `planta` | Planta |
| --- | --- |
| `olivo` | Olivo |
| `lavanda` | Lavanda |
| `margarita` | Margarita |
| `helecho` | Helecho |
| `romero` | Romero |
| `monstera` | Monstera |
| `amapola` | Amapola |
| `girasol` | Girasol |
| `orquidea` | Orquídea |
| `rosa` | Rosa |

Por ejemplo, cambiar `planta: 'olivo'` por `planta: 'orquidea'` en el regalo `1` conserva su URL y cambia su planta. Las claves no llevan tildes; los nombres que ve el visitante sí.

Para ampliar el catálogo, añade un SVG en `recursos/` y una entrada a `PLANTAS` con los mismos campos que las existentes. Si una clave no existe, la web usa el olivo.

### Singular y plural

El número de destinatarios determina la forma del texto. Hay marcadores breves como `{te}`, `{ti}`, `{puedes}` y `{quieres}`. Para cualquier otra construcción usa `{singular|plural}`:

```js
dedicatoria: 'Este rincón es para {ti}. {Disfruta|Disfrutad} de los pequeños ratos.'
```

La bienvenida y las dedicatorias particulares también se pueden escribir directamente para sus destinatarios. Los cumpleaños se felicitan individualmente, aunque haya varios en el mismo regalo.

## Mensajes y calendario

- Hay 365 mensajes completos y diferentes en `js/mensajes.js`: reflexiones, afecto, humor, invitaciones pequeñas y buenos deseos.
- Cada fecha tiene una posición fija. La misma fecha muestra el mismo mensaje al recargar, con independencia del regalo y sin almacenar visitas. El calendario se repite cada año.
- El día se calcula con el reloj y la zona horaria del dispositivo. También se actualiza al llegar la medianoche o al volver a una pestaña abierta.
- El 29 de febrero comparte el mensaje del 28. Desde el 1 de marzo, las fechas conservan su correspondencia en años bisiestos.
- Los cumpleaños y fechas especiales del 29 de febrero se celebran el **28 de febrero** en años no bisiestos. Para cambiar este criterio, modifica `coincideFecha` en `js/app.js` y su prueba.
- Los mensajes aleatorios se barajan, excluyendo el diario y evitando repeticiones hasta agotar la bolsa. Al recargar se reinicia la bolsa. El botón «Volver a hoy» recupera el mensaje o celebración del día.
- Para conservar la asociación fecha/mensaje, edita textos en su posición en lugar de reordenar la colección.

Orden de aparición: **cumpleaños de destinatarios → cumpleaños de sus grupos → fechas del regalo → celebraciones generales**. Si no hay celebraciones, se muestra el mensaje diario. Si coinciden varias, el título principal destaca la primera y debajo aparecen todas sus felicitaciones, también mientras se exploran mensajes aleatorios.

`js/fechas.js` contiene Año Nuevo, Navidad y despedida de año. Admite otras celebraciones y varias entradas con la misma fecha. Los meses van del 1 al 12; no incluyas años de nacimiento. Escribe fechas reales: el formulario de configuración es el propio archivo y no hay un editor que valide errores al guardarlo.

Las fechas móviles admiten `mes`, `semana` (1–5) y `diaSemana` (0 domingo, 6 sábado). El Día de la Madre de Claudia usa `{ mes: 5, semana: 1, diaSemana: 0 }`, para ajustarse al primer domingo de mayo cada año, siguiendo la celebración en España ([referencia](https://www.rtve.es/play/videos/telediario-1/se-celebra-dia-madre-espana/4009979/)). No se añade como celebración general para los demás regalos.

## Archivos

```text
index.html                 Estructura semántica y diálogo de privacidad
css/estilos.css             Paleta, tipografía, disposición móvil y animaciones
js/regalos.js              Personas, grupos, regalos y catálogo de plantas
js/mensajes.js             Los 365 mensajes
js/fechas.js               Celebraciones generales
js/app.js                  Calendario, personalización e interacción
recursos/                  Diez ilustraciones SVG y el icono del brote
tests/calendario.test.cjs  Pruebas opcionales con Node
.nojekyll                  Publicación estática sin procesamiento Jekyll
```

Se usa `let` para las variables y `const` para constantes con nombres en mayúsculas. Los eventos se gestionan con `addEventListener`. Los datos se insertan con `textContent`, sin interpretar los nombres o mensajes como HTML.

## Revisión por fases

| Fase | Estado de este prototipo |
| --- | --- |
| 1. Estructura y diseño | Implementada; pendiente de tu revisión visual |
| 2. Mensajes diarios y aleatorios | Implementada; colección de 365 mensajes |
| 3. Regalos personalizados | Implementada; personas, grupos compartidos y diez plantas |
| 4. Cumpleaños y fechas | Implementada; lógica cubierta por pruebas |
| 5. Animaciones | Implementadas; se respeta la preferencia de movimiento reducido |
| 6. Pruebas móviles | Pendientes en dispositivos reales y de revisión visual en navegador |
| 7. GitHub Pages | Pendiente de autorización |
| 8. NFC | Pendiente de publicación y prueba física |

### Pruebas automáticas

Con Node instalado, sin descargar paquetes:

```sh
node --test tests/calendario.test.cjs
```

Comprueban la colección, el calendario ordinario y bisiesto, el 29/2, cumpleaños coincidentes, prioridades, identificadores inválidos, singular/plural, recursos de plantas, los grupos, la deduplicación de avisos y los dos Joaquín. Las fechas temporales de las pruebas nunca se guardan en la configuración. No sustituyen la revisión visual o el ensayo en móviles.

La página se ha servido en local con respuesta HTTP 200. No se pudo completar la inspección visual: la herramienta de control de Chrome se detuvo porque no pudo verificar la URL activa. No se ha realizado una prueba en móvil físico.

### Lista de revisión manual

- Probar en Safari de iPhone y Chrome de Android, en vertical y horizontal, incluyendo un ancho de 320 px y aumento del texto.
- Abrir las URL de las personas configuradas y una inválida; comprobar nombres, planta y dedicatoria.
- Abrir `?r=8`: debe saludar a Belén y mostrar Familia y Amigos. Las URL `?r=11` y `?r=12` deben mostrar solo Joaquín, sin sufijos.
- Recargar varias veces: el mensaje de hoy se mantiene. Explorar mensajes y volver al diario.
- Revisar teclado, foco visible, diálogo de privacidad, cierre con Escape y lectura con lector de pantalla.
- Probar movimiento reducido: no debe aparecer confeti animado.
- Para simular fechas sin cambiar el reloj del dispositivo, usar temporalmente `let hoy = new Date(2026, 1, 21)` al inicio de `iniciarAplicacion`, solo en una copia local. `new Date` usa meses de 0 a 11. Restaurar `let hoy = new Date()` antes de publicar.
- Con `?r=15`, el 11 de febrero deben aparecer el cumpleaños de Javi y el aniversario de novios. Revisar también el 1/1, 25/12 y 31/12. Las coincidencias de varios cumpleaños, el singular/plural y el 29 de febrero se comprueban con casos aislados en las pruebas, sin modificar datos reales.

## Publicar más adelante en GitHub Pages

**No ejecutar esta fase hasta aprobar el diseño y los datos.**

1. Crear un repositorio público llamado `raiz` en la cuenta elegida. GitHub Free admite Pages en repositorios públicos, según la [guía oficial](https://docs.github.com/en/pages/quickstart).
2. Subir esta carpeta manteniendo `index.html` en la raíz y sin incluir datos privados.
3. En **Settings → Pages**, seleccionar **Deploy from a branch**, la rama que contiene los archivos (por ejemplo `main`) y la carpeta **/(root)**; guardar. Véase la [configuración oficial de publicación](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Esperar a que GitHub muestre el despliegue correcto y abrir la URL que proporcione.
5. Comprobar `https://TU_USUARIO.github.io/raiz/?r=7` y los demás regalos antes de grabar las etiquetas.

Las rutas de los recursos son relativas para funcionar bajo `/raiz/`. No hace falta configurar un dominio, instalar paquetes ni añadir claves. Los cambios que subas después a la rama de publicación actualizarán también los regalos existentes.

## Etiquetas NFC, después de publicar

Grabar un registro NDEF de tipo URL con la dirección completa y HTTPS, por ejemplo `https://TU_USUARIO.github.io/raiz/?r=7`. No grabar `localhost`, una ruta del ordenador ni solo `?r=7`.

1. Abrir la URL final en el móvil y comprobar que corresponde al regalo correcto.
2. Escribirla con una aplicación o dispositivo de grabación NFC compatible con las etiquetas disponibles.
3. Leer de nuevo la etiqueta y comprobar los nombres y la planta desde otro móvil, sin sesiones iniciadas.
4. Probarla ya colocada en la maceta, con su funda o etiqueta final. El material y la posición pueden afectar a la lectura.
5. Mantener la etiqueta regrabable durante las pruebas. No bloquearla de forma permanente hasta haber verificado todo y decidido que se quiere hacer irreversible.

La compatibilidad NFC y el espacio disponible dependen del teléfono y la etiqueta. La URL corta evita ocupar espacio con nombres o datos personales. Si cambia un cumpleaños o una dedicatoria, basta con actualizar la configuración publicada; la etiqueta permanece igual.

## Privacidad

La aplicación no incorpora analítica, anuncios, registros, cookies ni almacenamiento local. Las fuentes y las ilustraciones son locales. El alojamiento puede procesar datos técnicos de conexión según sus propias condiciones.

Todo lo publicado es accesible, incluidos `regalos.js`, los identificadores, las pertenencias a grupos, los nombres, las fechas y los regalos que no estén enlazados. `?r=7` identifica un regalo, pero no protege el acceso. Usa solo nombres de pila, cumpleaños sin año y dedicatorias que puedan ser públicas. No guardes direcciones, teléfonos, apellidos, secretos ni información sensible. Considera también que el historial de un repositorio público puede conservar versiones anteriores de sus datos.
