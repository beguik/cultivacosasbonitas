const FS = require('node:fs');
const PATH = require('node:path');
const VM = require('node:vm');
const TEST = require('node:test');
const ASSERT = require('node:assert/strict');
const RAIZ = PATH.join(__dirname, '..');
const CONTEXTO = VM.createContext({});
['regalos', 'crecimiento'].forEach(function (archivo) {
  VM.runInContext(FS.readFileSync(PATH.join(RAIZ, 'js', archivo + '.js'), 'utf8'), CONTEXTO);
});
function evaluar(codigo) { return VM.runInContext(codigo, CONTEXTO); }
function etapaEnDia(anio, dia) {
  return evaluar('obtenerAspectoPlanta({planta:"amapola",inicioCrecimiento:"' + anio + '-01-01"},new Date(' + anio + ',0,' + (dia + 1) + ')).etapa');
}

TEST('Solo se aceptan fechas reales de inicio, sin normalizar días inexistentes', function () {
  ASSERT.equal(evaluar('leerFechaCrecimiento("2028-02-29").getUTCDate()'), 29);
  for (let fecha of ['2027-02-29', '2027-04-31', '2027-13-01', '31/12/2026', '', null]) {
    ASSERT.equal(evaluar('leerFechaCrecimiento(' + JSON.stringify(fecha) + ')'), null);
  }
});

TEST('La amapola recorre cuatro etapas durante un año ordinario', function () {
  for (let caso of [[0, 1], [91, 1], [92, 2], [182, 2], [183, 3], [273, 3], [274, 4], [365, 4]]) {
    ASSERT.equal(etapaEnDia(2027, caso[0]), caso[1]);
  }
});

TEST('El año bisiesto se reparte sobre sus 366 días', function () {
  for (let caso of [[0, 1], [91, 1], [92, 2], [182, 2], [183, 3], [274, 3], [275, 4], [366, 4]]) {
    ASSERT.equal(etapaEnDia(2028, caso[0]), caso[1]);
  }
});

TEST('Antes del inicio permanece joven y después del año se mantiene adulta', function () {
  ASSERT.equal(evaluar('obtenerAspectoPlanta(REGALO_BELEN,new Date(2026,11,30)).etapa'), 1);
  ASSERT.equal(evaluar('obtenerAspectoPlanta(REGALO_BELEN,new Date(2026,11,31)).progreso'), 0);
  ASSERT.equal(evaluar('obtenerAspectoPlanta(REGALO_BELEN,new Date(2027,0,1)).etapa'), 1);
  ASSERT.equal(evaluar('obtenerAspectoPlanta(REGALO_BELEN,new Date(2027,11,31)).etapa'), 4);
  ASSERT.equal(evaluar('obtenerAspectoPlanta(REGALO_BELEN,new Date(2030,0,1)).progreso'), 1);
});

TEST('Una entrega en 29/2 completa su año el 28/2 siguiente', function () {
  ASSERT.equal(evaluar('obtenerAspectoPlanta({planta:"amapola",inicioCrecimiento:"2028-02-29"},new Date(2029,1,28)).progreso'), 1);
});

TEST('La misma fecha produce la misma etapa, independiente de la hora y la URL antigua', function () {
  ASSERT.equal(evaluar('obtenerAspectoPlanta(REGALOS[1],new Date(2027,3,15,0,1)).ilustracion'), evaluar('obtenerAspectoPlanta(REGALOS[8],new Date(2027,3,15,23,59)).ilustracion'));
});

TEST('Las plantas no configuradas para crecer mantienen su ilustración habitual', function () {
  ASSERT.equal(evaluar('obtenerAspectoPlanta({planta:"orquidea"},new Date(2027,5,1)).ilustracion'), 'recursos/orquidea.svg');
  ASSERT.equal(evaluar('obtenerAspectoPlanta({planta:"amapola"},new Date(2027,5,1)).ilustracion'), 'recursos/amapola.svg');
  ASSERT.equal(evaluar('obtenerAspectoPlanta({planta:"amapola",inicioCrecimiento:"incorrecta"},new Date(2027,5,1)).etapa'), null);
});

TEST('Las cuatro ilustraciones tienen una flor desde el inicio y comparten maceta y encuadre', function () {
  let etapas = JSON.parse(evaluar('JSON.stringify(PLANTAS.amapola.crecimiento.etapas)'));
  let macetaAnterior;
  etapas.forEach(function (etapa, indice) {
    let svg = FS.readFileSync(PATH.join(RAIZ, etapa.ilustracion), 'utf8');
    ASSERT.ok(svg.includes('viewBox="0 0 340 390"'));
    ASSERT.equal(Array.from(svg.matchAll(/data-etapa=/g)).length, 1);
    ASSERT.ok(svg.includes('data-etapa="' + (indice + 1) + '"'));
    ASSERT.equal(Array.from(svg.matchAll(/href="#flor"/g)).length, [1, 1, 2, 4][indice]);
    let maceta = svg.match(/<g id="maceta">[\s\S]*?<\/g>/)[0];
    if (macetaAnterior) ASSERT.equal(maceta, macetaAnterior);
    macetaAnterior = maceta;
    ASSERT.ok(svg.includes('href="#maceta"'));
  });
});

TEST('Las diez especies cambian de imagen durante el año y todos los recursos existen', function () {
  let plantas = JSON.parse(evaluar('JSON.stringify(PLANTAS)'));
  ASSERT.equal(Object.keys(plantas).length, 10);
  for (let [clave, planta] of Object.entries(plantas)) {
    ASSERT.equal(planta.crecimiento.etapas.length, 4);
    let macetaAnterior;
    for (let [indice, etapa] of planta.crecimiento.etapas.entries()) {
      let resultado = JSON.parse(evaluar('JSON.stringify(obtenerAspectoPlanta({planta:' + JSON.stringify(clave) + ',inicioCrecimiento:"2027-01-01"},new Date(2027,0,' + (indice * 92 + 1) + ')))'));
      ASSERT.equal(resultado.etapa, indice + 1, clave);
      ASSERT.equal(resultado.ilustracion, etapa.ilustracion);
      ASSERT.ok(etapa.alt.length > 20);
      let svg = FS.readFileSync(PATH.join(RAIZ, etapa.ilustracion), 'utf8');
      ASSERT.ok(svg.includes('viewBox="0 0 340 390"'));
      ASSERT.equal(Array.from(svg.matchAll(/data-etapa=/g)).length, 1);
      ASSERT.ok(svg.includes('data-etapa="' + (indice + 1) + '"'));
      let maceta = svg.match(/<g id="maceta">[\s\S]*?<\/g>/)[0];
      if (macetaAnterior) ASSERT.equal(maceta, macetaAnterior, clave);
      macetaAnterior = maceta;
      let ids = new Set(Array.from(svg.matchAll(/\bid="([^"]+)"/g), function (coincidencia) { return coincidencia[1]; }));
      for (let referencia of svg.matchAll(/href="#([^"]+)"/g)) ASSERT.ok(ids.has(referencia[1]), clave + ': ' + referencia[1]);
    }
  }
});

TEST('Todos los regalos personales tienen una fecha de crecimiento válida e independiente', function () {
  ASSERT.ok(evaluar('Object.values(REGALOS).every(function(regalo){return leerFechaCrecimiento(regalo.inicioCrecimiento) !== null;})'));
  ASSERT.equal(evaluar('obtenerAspectoPlanta(Object.assign({},REGALOS[7],{inicioCrecimiento:"2027-12-31"}),new Date(2027,11,31)).etapa'), 1);
  ASSERT.equal(evaluar('obtenerAspectoPlanta(REGALOS[1],new Date(2027,11,31)).etapa'), 4);
});

TEST('El comparador cambia de especie, etapa y enlace sin modificar los regalos', function () {
  function nodo(valor) {
    return { value: valor, dataset: {}, atributos: {}, eventos: {},
      setAttribute: function (clave, texto) { this.atributos[clave] = texto; },
      addEventListener: function (tipo, accion) { this.eventos[tipo] = accion; }
    };
  }
  let nodos = {};
  for (let id of ['elegir-planta', 'imagen-etapa', 'nombre-etapa', 'numero-etapa', 'elegir-etapa', 'abrir-regalo']) nodos[id] = nodo(id === 'elegir-planta' ? 'amapola' : '1');
  let botones = Array.from({ length: 4 }, function (_, indice) { let boton = nodo(); boton.dataset.etapa = String(indice + 1); return boton; });
  let miniaturas = Array.from({ length: 4 }, function () { return nodo(); });
  let leyendas = Array.from({ length: 4 }, function () { return nodo(); });
  let contexto = VM.createContext({ URLSearchParams: URLSearchParams, window: { location: { search: '?planta=orquidea' } }, document: {
    getElementById: function (id) { return nodos[id]; },
    querySelectorAll: function (selector) { return selector === '[data-etapa]' ? botones : selector === '.comparacion img' ? miniaturas : leyendas; }
  } });
  VM.runInContext(FS.readFileSync(PATH.join(RAIZ, 'js/regalos.js'), 'utf8'), contexto);
  let regalosAntes = VM.runInContext('JSON.stringify(REGALOS)', contexto);
  VM.runInContext(FS.readFileSync(PATH.join(RAIZ, 'js/prueba-crecimiento.js'), 'utf8'), contexto);
  ASSERT.equal(nodos['elegir-planta'].value, 'orquidea');
  ASSERT.equal(nodos['abrir-regalo'].href, '../?r=7');
  for (let clave of JSON.parse(evaluar('JSON.stringify(Object.keys(PLANTAS))'))) {
    nodos['elegir-planta'].value = clave;
    nodos['elegir-planta'].eventos.change();
    for (let indice of [0, 3]) {
      botones[indice].eventos.click();
      ASSERT.equal(nodos['imagen-etapa'].src, '../recursos/crecimiento/' + clave + '-' + (indice + 1) + '.svg');
      ASSERT.equal(botones[indice].atributos['aria-pressed'], 'true');
      ASSERT.equal(miniaturas[indice].src, nodos['imagen-etapa'].src);
    }
    nodos['elegir-etapa'].value = '2';
    nodos['elegir-etapa'].eventos.input();
    ASSERT.equal(nodos['numero-etapa'].textContent, 'Etapa 2 de 4');
    ASSERT.equal(nodos['imagen-etapa'].src, '../recursos/crecimiento/' + clave + '-2.svg');
  }
  ASSERT.equal(VM.runInContext('JSON.stringify(REGALOS)', contexto), regalosAntes);
});
