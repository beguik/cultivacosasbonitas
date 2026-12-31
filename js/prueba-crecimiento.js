/* Comparador visual independiente: no modifica regalos ni sus fechas. */
function iniciarPruebaCrecimiento() {
  let elegirPlanta = document.getElementById('elegir-planta');
  let claveInicial = new URLSearchParams(window.location.search).get('planta');
  if (Object.prototype.hasOwnProperty.call(PLANTAS, claveInicial)) elegirPlanta.value = claveInicial;
  let etapas;
  let imagen = document.getElementById('imagen-etapa');
  let nombre = document.getElementById('nombre-etapa');
  let numero = document.getElementById('numero-etapa');
  let selector = document.getElementById('elegir-etapa');
  let botones = Array.from(document.querySelectorAll('[data-etapa]'));
  let miniaturas = Array.from(document.querySelectorAll('.comparacion img'));
  let leyendas = Array.from(document.querySelectorAll('figcaption'));
  let enlaceRegalo = document.getElementById('abrir-regalo');
  function mostrarEtapa(valor) {
    let indice = Math.max(0, Math.min(etapas.length - 1, Number(valor) - 1));
    let etapa = etapas[indice];
    imagen.src = '../' + etapa.ilustracion;
    imagen.alt = etapa.alt;
    nombre.textContent = etapa.nombre;
    numero.textContent = 'Etapa ' + (indice + 1) + ' de ' + etapas.length;
    selector.value = String(indice + 1);
    selector.setAttribute('aria-valuetext', etapa.nombre);
    botones.forEach(function (boton) { boton.setAttribute('aria-pressed', String(Number(boton.dataset.etapa) === indice + 1)); });
  }
  function mostrarPlanta() {
    let clave = elegirPlanta.value;
    etapas = PLANTAS[clave].crecimiento.etapas;
    etapas.forEach(function (etapa, indice) {
      botones[indice].textContent = etapa.nombre;
      miniaturas[indice].src = '../' + etapa.ilustracion;
      miniaturas[indice].alt = etapa.alt;
      leyendas[indice].textContent = etapa.nombre;
    });
    let id = Object.keys(REGALOS).find(function (claveRegalo) { return REGALOS[claveRegalo].planta === clave; });
    enlaceRegalo.hidden = !id;
    if (id) enlaceRegalo.href = '../?r=' + encodeURIComponent(id);
    mostrarEtapa(selector.value);
  }
  elegirPlanta.addEventListener('change', mostrarPlanta);
  selector.addEventListener('input', function () { mostrarEtapa(selector.value); });
  botones.forEach(function (boton) { boton.addEventListener('click', function () { mostrarEtapa(boton.dataset.etapa); }); });
  mostrarPlanta();
}
if (typeof document !== 'undefined') iniciarPruebaCrecimiento();
