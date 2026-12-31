/* Calendario local del dispositivo. No se guarda información en cookies ni localStorage.
   Funciones de calendario separadas de la vista para poder probarlas sin navegador. */
const DIA_MS = 86400000;
const COLORES_CONFETI = ['#8caa7b', '#d2ad79', '#baabce', '#de9e8d', '#a8bd91'];

function esBisiesto(anio) {
  return anio % 4 === 0 && (anio % 100 !== 0 || anio % 400 === 0);
}

function coincideFecha(fecha, hoy) {
  // Fechas móviles: semana 1–5 y día de la semana 0–6 (domingo–sábado).
  if (Number.isInteger(fecha.semana) && Number.isInteger(fecha.diaSemana)) {
    return hoy.getMonth() + 1 === fecha.mes
      && hoy.getDay() === fecha.diaSemana
      && Math.floor((hoy.getDate() - 1) / 7) + 1 === fecha.semana;
  }
  let dia = fecha.dia;
  if (fecha.mes === 2 && dia === 29 && !esBisiesto(hoy.getFullYear())) dia = 28;
  return hoy.getDate() === dia && hoy.getMonth() + 1 === fecha.mes;
}

/* Calendario fijo de 365 posiciones: el 29/2 comparte mensaje con el 28/2.
   Desde el 1/3 cada fecha conserva su mensaje también en años bisiestos.
   UTC solo se usa para la resta, evitando cambios de horario de verano. */
function indiceDelDia(hoy) {
  let anio = hoy.getFullYear();
  let indice = Math.floor((Date.UTC(anio, hoy.getMonth(), hoy.getDate()) - Date.UTC(anio, 0, 1)) / DIA_MS);
  if (esBisiesto(anio) && hoy.getMonth() >= 2) indice -= 1;
  if (hoy.getMonth() === 1 && hoy.getDate() === 29) indice -= 1;
  return indice;
}

function obtenerRegalo(busqueda) {
  let id = new URLSearchParams(busqueda).get('r');
  return Object.prototype.hasOwnProperty.call(REGALOS, id) ? resolverRegalo(REGALOS[id]) : REGALO_GENERICO;
}

/* Admite destinatarios directos y referencias a fichas personales compartidas.
   Resolver no modifica la configuración ni duplica los cumpleaños almacenados. */
function resolverRegalo(regalo) {
  let destinatarios = (regalo.destinatarios || []).map(function (persona) {
    if (!persona.personaId) return persona;
    if (!Object.prototype.hasOwnProperty.call(PERSONAS, persona.personaId)) return null;
    return { ...PERSONAS[persona.personaId], personaId: persona.personaId };
  }).filter(function (persona) { return persona && persona.nombre; });
  return { ...REGALO_GENERICO, ...regalo, destinatarios: destinatarios };
}

function gruposDelRegalo(regalo) {
  let ids = resolverRegalo(regalo).destinatarios.map(function (persona) { return persona.personaId; }).filter(Boolean);
  return Object.values(GRUPOS).filter(function (grupo) {
    return grupo.miembros.some(function (id) { return ids.includes(id); });
  });
}

function adaptar(texto, regalo) {
  let plural = regalo.destinatarios.length > 1;
  let formas = {
    te: plural ? 'os' : 'te',
    ti: plural ? 'vosotros' : 'ti',
    tu: plural ? 'vuestro' : 'tu',
    tus: plural ? 'vuestros' : 'tus',
    tienes: plural ? 'tenéis' : 'tienes',
    puedes: plural ? 'podéis' : 'puedes',
    quieres: plural ? 'queréis' : 'quieres',
    os: plural ? 'os' : 'te'
  };
  return texto.replace(/\{([^{}]+)\}/g, function (coincidencia, clave) {
    // {singular|plural} permite adaptar también frases completas e imperativos.
    if (clave.includes('|')) return clave.split('|')[plural ? 1 : 0];
    return formas[clave] || coincidencia;
  });
}

function unirNombres(destinatarios) {
  let nombres = destinatarios.map(function (persona) { return persona.nombre; });
  return new Intl.ListFormat('es', { style: 'long', type: 'conjunction' }).format(nombres);
}

function obtenerFelicitaciones(regalo, hoy) {
  let configuracion = resolverRegalo(regalo);
  let felicitaciones = [];
  let grupos = gruposDelRegalo(configuracion);
  let idsPropios = new Set(configuracion.destinatarios.map(function (persona) { return persona.personaId; }).filter(Boolean));
  configuracion.destinatarios.forEach(function (persona) {
    if (persona.cumple && coincideFecha(persona.cumple, hoy)) {
      felicitaciones.push({
        titulo: '¡Feliz cumpleaños, ' + persona.nombre + '!',
        mensaje: 'Hoy hay una buena excusa para mimarte un poco, ' + persona.nombre + '. Que no falten algo rico, un abrazo querido y tiempo para celebrarlo a tu manera.',
        categoria: 'Un día para celebrar',
        tipo: 'cumpleanos'
      });
    }
  });
  /* Recorremos personas, no grupos, para evitar avisos duplicados. Solo se
     muestran los grupos compartidos con los destinatarios de esta URL. */
  Object.entries(PERSONAS).forEach(function (entrada) {
    let id = entrada[0];
    let persona = entrada[1];
    if (idsPropios.has(id) || !persona.cumple || !coincideFecha(persona.cumple, hoy)) return;
    let compartidos = grupos.filter(function (grupo) { return grupo.miembros.includes(id); });
    if (!compartidos.length) return;
    felicitaciones.push({
      titulo: 'Hoy es el cumpleaños de ' + persona.nombre,
      mensaje: persona.nombre + ' cumple años hoy. Una buena ocasión para mandarle unas palabras, hacer una llamada o compartir un rato.',
      categoria: compartidos.map(function (grupo) { return grupo.nombre; }).join(' · '),
      tipo: 'cumpleanos-grupo'
    });
  });
  configuracion.fechasEspeciales.forEach(function (fecha) {
    if (coincideFecha(fecha, hoy)) {
      felicitaciones.push({ ...fecha, categoria: 'Una fecha con raíces', tipo: 'especial' });
    }
  });
  CELEBRACIONES.forEach(function (fecha) {
    if (coincideFecha(fecha, hoy)) {
      felicitaciones.push({ ...fecha, categoria: 'Algo que celebrar', tipo: 'general' });
    }
  });
  return felicitaciones;
}

function iniciarAplicacion() {
  let regalo = obtenerRegalo(window.location.search);
  let hoy = new Date();
  let claveHoy = hoy.toDateString();
  let felicitaciones = [];
  let mensajeActual = -1;
  let bolsa = [];
  let temporizadorFecha;
  let temporizadorConfeti;
  let movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let nodos = {};
  ['saludo', 'bienvenida', 'introduccion', 'lema', 'fecha', 'titulo-mensaje', 'texto-mensaje', 'categoria', 'felicitaciones', 'otro-mensaje', 'volver-hoy', 'nota-mensaje', 'dedicatoria', 'firma', 'ilustracion-planta', 'nombre-latino', 'etapa-planta', 'nombre-planta', 'simbolo-planta', 'mensaje', 'celebracion', 'privacidad', 'abrir-privacidad'].forEach(function (id) {
    nodos[id] = document.getElementById(id);
  });

  function ponerTexto(id, texto) { nodos[id].textContent = adaptar(texto, regalo); }

  function personalizar() {
    let cantidad = regalo.destinatarios.length;
    if (cantidad) {
      ponerTexto('saludo', 'Hola, ' + unirNombres(regalo.destinatarios) + '.');
      ponerTexto('bienvenida', regalo.bienvenida);
      ponerTexto('introduccion', cantidad > 1
        ? 'Un poco de agua, algo de luz y unas palabras para acompañaros. Este rincón crece con vosotros, día a día.'
        : 'Un poco de agua, algo de luz y unas palabras para acompañarte. Este rincón crece contigo, día a día.');
    }
    ponerTexto('dedicatoria', regalo.dedicatoria);
    ponerTexto('lema', 'Un poquito de verde. Un ratito para {ti}.');
    ponerTexto('firma', regalo.firma);
    let planta = PLANTAS[regalo.planta] || PLANTAS.olivo;
    ponerTexto('nombre-latino', planta.latin);
    ponerTexto('nombre-planta', planta.nombre);
    ponerTexto('simbolo-planta', planta.simbolo);
  }

  function actualizarPlanta() {
    let aspecto = obtenerAspectoPlanta(regalo, hoy);
    nodos['ilustracion-planta'].src = aspecto.ilustracion;
    nodos['ilustracion-planta'].alt = aspecto.alt;
    nodos['ilustracion-planta'].hidden = false;
    nodos['etapa-planta'].hidden = aspecto.etapa === null;
    ponerTexto('etapa-planta', aspecto.etapa === null ? '' : aspecto.nombreEtapa + ' · Etapa ' + aspecto.etapa + ' de ' + PLANTAS[regalo.planta].crecimiento.etapas.length);
  }

  function animarMensaje() {
    nodos.mensaje.classList.remove('cambio');
    // Reinicia una animación breve incluso al pulsar varias veces.
    void nodos.mensaje.offsetWidth;
    nodos.mensaje.classList.add('cambio');
  }

  function crearFelicitaciones() {
    nodos.felicitaciones.replaceChildren();
    felicitaciones.forEach(function (felicitacion) {
      let articulo = document.createElement('article');
      let titulo = document.createElement('h2');
      let texto = document.createElement('p');
      articulo.className = 'felicitacion';
      titulo.textContent = adaptar(felicitacion.titulo, regalo);
      texto.textContent = adaptar(felicitacion.mensaje, regalo);
      articulo.append(titulo, texto);
      nodos.felicitaciones.append(articulo);
    });
    nodos.felicitaciones.hidden = felicitaciones.length === 0;
  }

  function mostrarHoy(animar) {
    mensajeActual = indiceDelDia(hoy);
    let mensaje = MENSAJES[mensajeActual];
    // Todas las felicitaciones se muestran en orden, sin descartar coincidencias.
    ponerTexto('texto-mensaje', felicitaciones.length ? felicitaciones[0].titulo : mensaje.texto);
    ponerTexto('categoria', felicitaciones.length ? felicitaciones[0].categoria : mensaje.categoria);
    ponerTexto('titulo-mensaje', felicitaciones.length ? 'HOY CELEBRAMOS' : 'PARA HOY');
    ponerTexto('nota-mensaje', 'Una nueva semilla cada día. Vuelve cuando quieras.');
    nodos['volver-hoy'].hidden = true;
    crearFelicitaciones();
    nodos.felicitaciones.classList.add('con-titulo-principal');
    if (animar) animarMensaje();
  }

  /* Barajado Fisher–Yates: sin repeticiones hasta agotar los otros 364 mensajes. */
  function renovarBolsa() {
    bolsa = MENSAJES.map(function (mensaje, indice) { return indice; }).filter(function (indice) {
      return indice !== indiceDelDia(hoy) && indice !== mensajeActual;
    });
    for (let i = bolsa.length - 1; i > 0; i -= 1) {
      let j = Math.floor(Math.random() * (i + 1));
      [bolsa[i], bolsa[j]] = [bolsa[j], bolsa[i]];
    }
  }

  function descubrirMensaje() {
    actualizarFecha();
    if (!bolsa.length) renovarBolsa();
    mensajeActual = bolsa.pop();
    ponerTexto('texto-mensaje', MENSAJES[mensajeActual].texto);
    ponerTexto('categoria', MENSAJES[mensajeActual].categoria);
    ponerTexto('titulo-mensaje', 'OTRA SEMILLA');
    ponerTexto('nota-mensaje', 'El mensaje de hoy sigue aquí, por si {quieres} volver.');
    nodos['volver-hoy'].hidden = false;
    nodos.felicitaciones.classList.remove('con-titulo-principal');
    // Las felicitaciones siguen visibles también al descubrir otros mensajes.
    animarMensaje();
  }

  function celebrar() {
    clearTimeout(temporizadorConfeti);
    nodos.celebracion.replaceChildren();
    if (movimientoReducido.matches || !felicitaciones.length) return;
    for (let i = 0; i < 38; i += 1) {
      let petalo = document.createElement('span');
      petalo.className = i % 5 === 0 ? 'petalo flor' : 'petalo';
      if (i % 5 === 0) petalo.textContent = '✿';
      petalo.style.setProperty('--x', Math.random() * 100 + '%');
      petalo.style.setProperty('--color', COLORES_CONFETI[i % COLORES_CONFETI.length]);
      petalo.style.setProperty('--duracion', 4 + Math.random() * 3 + 's');
      petalo.style.setProperty('--demora', Math.random() * 1.5 + 's');
      nodos.celebracion.append(petalo);
    }
    temporizadorConfeti = setTimeout(function () { nodos.celebracion.replaceChildren(); }, 9000);
  }

  function prepararDia() {
    actualizarPlanta();
    nodos.fecha.dateTime = [hoy.getFullYear(), String(hoy.getMonth() + 1).padStart(2, '0'), String(hoy.getDate()).padStart(2, '0')].join('-');
    nodos.fecha.textContent = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long' }).format(hoy);
    felicitaciones = obtenerFelicitaciones(regalo, hoy);
    bolsa = [];
    mostrarHoy(false);
    celebrar();
  }

  function actualizarFecha() {
    let nuevaFecha = new Date();
    if (nuevaFecha.toDateString() !== claveHoy) {
      hoy = nuevaFecha;
      claveHoy = hoy.toDateString();
      prepararDia();
    }
  }

  function programarMedianoche() {
    clearTimeout(temporizadorFecha);
    let ahora = new Date();
    let manana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
    temporizadorFecha = setTimeout(function () {
      actualizarFecha();
      programarMedianoche();
    }, manana - ahora + 100);
  }

  nodos['otro-mensaje'].addEventListener('click', descubrirMensaje);
  nodos['volver-hoy'].addEventListener('click', function () {
    actualizarFecha();
    mostrarHoy(true);
    // El botón que recibió el clic desaparece: devolver el foco al contenido.
    nodos.mensaje.focus({ preventScroll: true });
  });
  nodos['abrir-privacidad'].addEventListener('click', function () { nodos.privacidad.showModal(); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { actualizarFecha(); programarMedianoche(); }
  });
  window.addEventListener('focus', actualizarFecha);
  movimientoReducido.addEventListener('change', function () {
    if (movimientoReducido.matches) nodos.celebracion.replaceChildren();
  });
  personalizar();
  prepararDia();
  programarMedianoche();
}

/* Deslizamiento nativo con CSS Scroll Snap: no se bloquean el gesto vertical
   ni la ampliación. Botones, teclado y gestos comparten el mismo estado. */
function iniciarGaleria() {
  let galeria = document.getElementById('galeria');
  let tarjetas = Array.from(document.querySelectorAll('.tarjeta-historia'));
  let pasos = Array.from(document.querySelectorAll('.paso'));
  let anterior = document.getElementById('tarjeta-anterior');
  let siguiente = document.getElementById('tarjeta-siguiente');
  let nombre = document.getElementById('nombre-tarjeta');
  let contador = document.getElementById('contador-tarjetas');
  let pista = document.getElementById('pista-gesto');
  let movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let indiceActual = 0;
  let temporizadorDesplazamiento;

  function marcarTarjeta(indice) {
    let nuevoIndice = Math.max(0, Math.min(tarjetas.length - 1, indice));
    let tarjetaAnterior = tarjetas[indiceActual];
    // Evita dejar el foco dentro de una tarjeta que va a ser inerte.
    if (nuevoIndice !== indiceActual && tarjetaAnterior.contains(document.activeElement)) {
      galeria.focus({ preventScroll: true });
    }
    indiceActual = nuevoIndice;
    tarjetas.forEach(function (tarjeta, posicion) {
      let activa = posicion === indiceActual;
      tarjeta.inert = !activa;
      tarjeta.setAttribute('aria-hidden', String(!activa));
    });
    pasos.forEach(function (paso, posicion) {
      paso.disabled = false;
      if (posicion === indiceActual) paso.setAttribute('aria-current', 'step');
      else paso.removeAttribute('aria-current');
      paso.classList.toggle('paso-visitado', posicion < indiceActual);
    });
    anterior.disabled = indiceActual === 0;
    siguiente.disabled = indiceActual === tarjetas.length - 1;
    nombre.textContent = tarjetas[indiceActual].dataset.nombre;
    contador.textContent = (indiceActual + 1) + ' / ' + tarjetas.length;
    pista.textContent = indiceActual === tarjetas.length - 1 ? 'Desliza para volver' : 'Desliza para descubrir más';
  }

  function irATarjeta(indice) {
    marcarTarjeta(indice);
    galeria.scrollTo({
      left: indiceActual * galeria.clientWidth,
      behavior: movimientoReducido.matches ? 'auto' : 'smooth'
    });
  }

  anterior.addEventListener('click', function () { irATarjeta(indiceActual - 1); });
  siguiente.addEventListener('click', function () { irATarjeta(indiceActual + 1); });
  pasos.forEach(function (paso) {
    paso.addEventListener('click', function () { irATarjeta(Number(paso.dataset.tarjeta)); });
  });
  galeria.addEventListener('scroll', function () {
    clearTimeout(temporizadorDesplazamiento);
    // Esperar al final del gesto evita anunciar tarjetas intermedias.
    temporizadorDesplazamiento = setTimeout(function () {
      if (galeria.clientWidth) marcarTarjeta(Math.round(galeria.scrollLeft / galeria.clientWidth));
    }, 140);
  }, { passive: true });
  galeria.addEventListener('keydown', function (evento) {
    if (evento.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    let destino;
    if (evento.key === 'ArrowRight') destino = indiceActual + 1;
    if (evento.key === 'ArrowLeft') destino = indiceActual - 1;
    if (evento.key === 'Home') destino = 0;
    if (evento.key === 'End') destino = tarjetas.length - 1;
    if (destino === undefined) return;
    evento.preventDefault();
    irATarjeta(destino);
  });
  window.addEventListener('resize', function () {
    // Al girar el móvil se conserva la tarjeta elegida y se ajusta su ancho.
    clearTimeout(temporizadorDesplazamiento);
    galeria.scrollTo({ left: indiceActual * galeria.clientWidth, behavior: 'auto' });
  });
  document.querySelector('.saltar').addEventListener('click', function (evento) {
    evento.preventDefault();
    irATarjeta(0);
    document.getElementById('mensaje').focus({ preventScroll: true });
  });
  marcarTarjeta(0);
  galeria.scrollTo({ left: 0, behavior: 'auto' });
}

if (typeof document !== 'undefined') {
  iniciarAplicacion();
  iniciarGaleria();
}
