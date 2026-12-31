/* Pruebas de interacción sin dependencias. El DOM mínimo comprueba eventos y
   estados; la maquetación y el gesto físico requieren revisión en navegador. */
const FS = require('node:fs');
const PATH = require('node:path');
const VM = require('node:vm');
const TEST = require('node:test');
const ASSERT = require('node:assert/strict');
const RAIZ = PATH.join(__dirname, '..');
const HTML = FS.readFileSync(PATH.join(RAIZ, 'index.html'), 'utf8');

function preparar(opciones = {}) {
  let nodos = {};
  let temporizadores = new Map();
  let siguienteTemporizador = 0;
  let documento;
  function elemento(id) {
    let atributos = new Map();
    let clases = new Set();
    let eventos = {};
    return {
      id: id, dataset: {}, disabled: false, inert: false, textContent: '', hidden: false,
      clientWidth: 390, scrollLeft: 0, offsetWidth: 390, hijos: [],
      style: { setProperty: function () {} },
      classList: {
        add: function (valor) { clases.add(valor); },
        remove: function (valor) { clases.delete(valor); },
        contains: function (valor) { return clases.has(valor); },
        toggle: function (valor, activar) { if (activar) clases.add(valor); else clases.delete(valor); }
      },
      setAttribute: function (clave, valor) { atributos.set(clave, valor); },
      getAttribute: function (clave) { return atributos.get(clave); },
      removeAttribute: function (clave) { atributos.delete(clave); },
      addEventListener: function (tipo, callback) { (eventos[tipo] ||= []).push(callback); },
      emitir: function (tipo, evento = {}) {
        evento.target ||= this;
        (eventos[tipo] || []).forEach(function (callback) { callback(evento); });
      },
      click: function () { if (!this.disabled) this.emitir('click'); },
      closest: function () { return null; },
      contains: function (nodo) { return nodo === this || Boolean(nodo && nodo.tarjeta === this); },
      focus: function () { documento.activeElement = this; },
      append: function (...hijos) { this.hijos.push(...hijos); },
      replaceChildren: function () { this.hijos = []; },
      showModal: function () { this.open = true; },
      scrollTo: function (datos) { this.ultimoDesplazamiento = datos; this.scrollLeft = datos.left; this.emitir('scroll'); }
    };
  }
  Array.from(HTML.matchAll(/\bid="([^"]+)"/g)).forEach(function (coincidencia) { nodos[coincidencia[1]] = elemento(coincidencia[1]); });
  let secciones = Array.from(HTML.matchAll(/<section class="tarjeta-historia[^\"]*" id="([^\"]+)" data-nombre="([^\"]+)"/g));
  let tarjetas = secciones.map(function (coincidencia, indice) {
    let nodo = nodos[coincidencia[1]];
    nodo.dataset.nombre = coincidencia[2];
    let fragmento = HTML.slice(coincidencia.index, secciones[indice + 1]?.index || HTML.indexOf('</main>'));
    Array.from(fragmento.matchAll(/\bid="([^"]+)"/g)).forEach(function (id) { nodos[id[1]].tarjeta = nodo; });
    return nodo;
  });
  let pasos = [0, 1, 2, 3].map(function (indice) {
    let paso = elemento('paso-' + indice);
    paso.dataset.tarjeta = String(indice);
    return paso;
  });
  let salto = elemento('saltar');
  documento = {
    activeElement: null, hidden: false,
    getElementById: function (id) { ASSERT.ok(nodos[id], 'Existe el nodo ' + id); return nodos[id]; },
    querySelectorAll: function (selector) { return selector === '.tarjeta-historia' ? tarjetas : pasos; },
    querySelector: function () { return salto; },
    createElement: function (tipo) { return elemento(tipo); },
    addEventListener: function () {}
  };
  let eventosVentana = {};
  let ventana = {
    location: { search: opciones.busqueda || '?r=7' },
    matchMedia: function () { return { matches: Boolean(opciones.reducido), addEventListener: function () {} }; },
    addEventListener: function (tipo, callback) { (eventosVentana[tipo] ||= []).push(callback); }
  };
  let fecha = opciones.fecha || [2027, 4, 10, 12];
  let FechaDePrueba = class extends Date {
    constructor(...argumentos) { super(...(argumentos.length ? argumentos : fecha)); }
  };
  let contexto = VM.createContext({
    URLSearchParams, Date: FechaDePrueba,
    setTimeout: function (callback, demora) { let id = ++siguienteTemporizador; temporizadores.set(id, { callback, demora }); return id; },
    clearTimeout: function (id) { temporizadores.delete(id); }
  });
  ['regalos', 'mensajes', 'fechas', 'crecimiento', 'app'].forEach(function (archivo) {
    VM.runInContext(FS.readFileSync(PATH.join(RAIZ, 'js', archivo + '.js'), 'utf8'), contexto);
  });
  contexto.document = documento;
  contexto.window = ventana;
  VM.runInContext('iniciarAplicacion(); iniciarGaleria();', contexto);
  return {
    nodos, tarjetas, pasos, documento, salto,
    terminarGesto: function () {
      Array.from(temporizadores.entries()).forEach(function (entrada) {
        if (entrada[1].demora === 140) { temporizadores.delete(entrada[0]); entrada[1].callback(); }
      });
    },
    redimensionar: function (ancho) { nodos.galeria.clientWidth = ancho; (eventosVentana.resize || []).forEach(function (callback) { callback(); }); },
    enfocar: function () { (eventosVentana.focus || []).forEach(function (callback) { callback(); }); },
    tecla: function (valor, objetivo) {
      let evento = { key: valor, target: objetivo || nodos.galeria, prevenido: false, preventDefault: function () { this.prevenido = true; } };
      nodos.galeria.emitir('keydown', evento);
      return evento;
    }
  };
}

TEST('La primera tarjeta saluda a la persona y solo ella es interactiva', function () {
  let vista = preparar();
  ASSERT.equal(vista.nodos.saludo.textContent, 'Hola, Claudia.');
  ASSERT.equal(vista.nodos['ilustracion-planta'].src, 'recursos/crecimiento/orquidea-2.svg');
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '1 / 4');
  ASSERT.equal(vista.nodos['tarjeta-anterior'].disabled, true);
  ASSERT.equal(vista.nodos['tarjeta-siguiente'].disabled, false);
  ASSERT.deepEqual(vista.tarjetas.map(function (tarjeta) { return tarjeta.inert; }), [false, true, true, true]);
});

TEST('La tarjeta de Belén muestra la amapola en ambas URL sin un olivo provisional', function () {
  let imagenInicial = HTML.match(/<img[^>]+id="ilustracion-planta"[^>]*>/)[0];
  ASSERT.equal(imagenInicial.includes('recursos/olivo.svg'), false);
  ASSERT.ok(imagenInicial.includes('hidden'));
  for (let id of [1, 8]) {
    let vista = preparar({ busqueda: '?r=' + id });
    ASSERT.equal(vista.nodos.saludo.textContent, 'Hola, Belén.');
    ASSERT.equal(vista.nodos['ilustracion-planta'].src, 'recursos/crecimiento/amapola-2.svg');
    ASSERT.equal(vista.nodos['ilustracion-planta'].hidden, false);
    ASSERT.equal(vista.nodos['nombre-planta'].textContent, 'Una amapola para ti');
  }
});

TEST('La amapola cambia de etapa al volver otro día sin cambiar de tarjeta', function () {
  let reloj = [2027, 3, 1, 23, 59];
  let vista = preparar({ busqueda: '?r=1', fecha: reloj });
  ASSERT.equal(vista.nodos['ilustracion-planta'].src, 'recursos/crecimiento/amapola-1.svg');
  vista.pasos[1].click();
  reloj[2] = 2;
  reloj[3] = 0;
  vista.enfocar();
  ASSERT.equal(vista.nodos['ilustracion-planta'].src, 'recursos/crecimiento/amapola-2.svg');
  ASSERT.equal(vista.nodos['etapa-planta'].textContent, 'Nuevos brotes · Etapa 2 de 4');
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '2 / 4');
});

TEST('Los botones recorren las cuatro tarjetas sin cambiar mensaje ni dedicatoria', function () {
  let vista = preparar();
  let mensaje = vista.nodos['texto-mensaje'].textContent;
  let dedicatoria = vista.nodos.dedicatoria.textContent;
  for (let indice = 1; indice < 4; indice += 1) {
    vista.nodos['tarjeta-siguiente'].click();
    vista.terminarGesto();
    ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, (indice + 1) + ' / 4');
  }
  ASSERT.equal(vista.nodos['tarjeta-siguiente'].disabled, true);
  vista.nodos['tarjeta-anterior'].click();
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '3 / 4');
  ASSERT.equal(vista.nodos['texto-mensaje'].textContent, mensaje);
  ASSERT.equal(vista.nodos.dedicatoria.textContent, dedicatoria);
});

TEST('Un deslizamiento sincroniza tarjeta, indicador, contador y accesibilidad', function () {
  let vista = preparar();
  vista.nodos.galeria.scrollLeft = 2 * vista.nodos.galeria.clientWidth;
  vista.nodos.galeria.emitir('scroll');
  vista.terminarGesto();
  ASSERT.equal(vista.nodos['nombre-tarjeta'].textContent, 'Vuelve cada día');
  ASSERT.equal(vista.pasos[2].getAttribute('aria-current'), 'step');
  ASSERT.equal(vista.pasos[0].getAttribute('aria-current'), undefined);
  ASSERT.equal(vista.tarjetas[2].getAttribute('aria-hidden'), 'false');
  ASSERT.equal(vista.tarjetas[0].inert, true);
});

TEST('Indicadores y teclado permiten saltar y respetan los extremos', function () {
  let vista = preparar();
  vista.pasos[3].click();
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '4 / 4');
  ASSERT.equal(vista.tecla('Home').prevenido, true);
  vista.tecla('ArrowLeft');
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '1 / 4');
  vista.tecla('End');
  vista.tecla('ArrowRight');
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '4 / 4');
  ASSERT.equal(vista.tecla('Enter').prevenido, false);
});

TEST('El teclado de un campo editable no cambia de tarjeta', function () {
  let vista = preparar();
  let campo = { closest: function () { return this; } };
  ASSERT.equal(vista.tecla('ArrowRight', campo).prevenido, false);
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '1 / 4');
});

TEST('Movimiento reducido y cambio de orientación conservan la tarjeta', function () {
  let vista = preparar({ reducido: true });
  vista.pasos[2].click();
  ASSERT.equal(vista.nodos.galeria.ultimoDesplazamiento.behavior, 'auto');
  vista.redimensionar(844);
  vista.terminarGesto();
  ASSERT.equal(vista.nodos.galeria.scrollLeft, 1688);
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '3 / 4');
});

TEST('El foco sale de una tarjeta oculta y el salto al mensaje vuelve al inicio', function () {
  let vista = preparar();
  vista.nodos.mensaje.focus();
  vista.nodos['tarjeta-siguiente'].click();
  ASSERT.equal(vista.documento.activeElement, vista.nodos.galeria);
  vista.salto.emitir('click', { preventDefault: function () {} });
  ASSERT.equal(vista.documento.activeElement, vista.nodos.mensaje);
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '1 / 4');
});

TEST('Cumpleaños y aniversario coincidentes siguen visibles al explorar mensajes', function () {
  let vista = preparar({ busqueda: '?r=15', fecha: [2027, 1, 11, 12] });
  ASSERT.equal(vista.nodos.felicitaciones.hijos.length, 2);
  ASSERT.equal(vista.nodos['texto-mensaje'].textContent, 'Hoy es el cumpleaños de Javi');
  vista.nodos['otro-mensaje'].click();
  ASSERT.equal(vista.nodos.felicitaciones.hijos.length, 2);
  ASSERT.equal(vista.nodos.felicitaciones.classList.contains('con-titulo-principal'), false);
  vista.nodos['volver-hoy'].click();
  ASSERT.equal(vista.nodos['texto-mensaje'].textContent, 'Hoy es el cumpleaños de Javi');
  ASSERT.equal(vista.nodos.felicitaciones.hijos.length, 2);
  ASSERT.equal(vista.nodos.felicitaciones.classList.contains('con-titulo-principal'), true);
});

TEST('La última tarjeta mantiene accesible el diálogo de privacidad', function () {
  let vista = preparar();
  vista.pasos[3].click();
  vista.nodos['abrir-privacidad'].click();
  ASSERT.equal(vista.nodos.privacidad.open, true);
  ASSERT.equal(vista.tarjetas[3].inert, false);
});

TEST('La vista genérica permite recorrer la galería y el HTML no duplica IDs', function () {
  let vista = preparar({ busqueda: '?r=inexistente' });
  vista.nodos['tarjeta-siguiente'].click();
  ASSERT.equal(vista.nodos['contador-tarjetas'].textContent, '2 / 4');
  let ids = Array.from(HTML.matchAll(/\bid="([^"]+)"/g)).map(function (coincidencia) { return coincidencia[1]; });
  ASSERT.equal(new Set(ids).size, ids.length);
  ASSERT.equal(vista.tarjetas.length, 4);
});
