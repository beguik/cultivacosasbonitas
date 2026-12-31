/* Pruebas opcionales de desarrollo: Node, sin instalar paquetes.
   No forman parte de la aplicación ni se ejecutan en los dispositivos visitantes. */
const FS = require('node:fs');
const VM = require('node:vm');
const PATH = require('node:path');
const TEST = require('node:test');
const ASSERT = require('node:assert/strict');
const CONTEXTO = VM.createContext({ URLSearchParams });
['regalos', 'mensajes', 'fechas', 'crecimiento', 'app'].forEach(function (archivo) {
  VM.runInContext(FS.readFileSync(PATH.join(__dirname, '../js', archivo + '.js'), 'utf8'), CONTEXTO);
});
function evaluar(codigo) { return VM.runInContext(codigo, CONTEXTO); }

TEST('Hay exactamente 365 mensajes completos y diferentes', function () {
  ASSERT.equal(evaluar('MENSAJES.length'), 365);
  ASSERT.equal(evaluar('new Set(MENSAJES.map(function(m) { return m.texto; })).size'), 365);
  ASSERT.ok(evaluar('MENSAJES.every(function(m) { return m.texto.length > 30 && m.categoria; })'));
});

TEST('Cada año ordinario recorre las 365 posiciones sin saltos', function () {
  for (let anio of [2026, 2027, 2100]) {
    for (let indice = 0; indice < 365; indice += 1) {
      ASSERT.equal(evaluar('indiceDelDia(new Date(' + anio + ', 0, ' + (indice + 1) + '))'), indice);
    }
  }
});

TEST('Los años bisiestos repiten el 28/2 y conservan el calendario desde marzo', function () {
  ASSERT.equal(evaluar('esBisiesto(2000)'), true);
  ASSERT.equal(evaluar('esBisiesto(2100)'), false);
  for (let anio of [2028, 2000, 2400]) {
    ASSERT.equal(evaluar('indiceDelDia(new Date(' + anio + ', 1, 28))'), 58);
    ASSERT.equal(evaluar('indiceDelDia(new Date(' + anio + ', 1, 29))'), 58);
    ASSERT.equal(evaluar('indiceDelDia(new Date(' + anio + ', 2, 1))'), 59);
    ASSERT.equal(evaluar('indiceDelDia(new Date(' + anio + ', 11, 31))'), 364);
  }
});

TEST('Todos los días bisiestos están dentro de la colección', function () {
  for (let indice = 0; indice < 366; indice += 1) {
    ASSERT.ok(evaluar('MENSAJES[indiceDelDia(new Date(2028, 0, ' + (indice + 1) + '))]'));
  }
});

TEST('La misma fecha mantiene mensaje aunque cambie la hora o se repita la consulta', function () {
  ASSERT.equal(evaluar('indiceDelDia(new Date(2026, 2, 29, 0, 1))'), evaluar('indiceDelDia(new Date(2026, 2, 29, 23, 59))'));
  ASSERT.notEqual(evaluar('indiceDelDia(new Date(2026, 5, 1))'), evaluar('indiceDelDia(new Date(2026, 5, 2))'));
});

TEST('Un identificador inexistente o heredado muestra el regalo genérico', function () {
  for (let busqueda of ['', '?r=', '?r=2', '?r=3', '?r=4', '?r=5', '?r=6', '?r=404', '?r=constructor', '?r=__proto__', '?r=toString', '?r=%3Cscript%3E']) {
    ASSERT.equal(evaluar('obtenerRegalo(' + JSON.stringify(busqueda) + ') === REGALO_GENERICO'), true);
  }
  ASSERT.equal(evaluar('obtenerRegalo("?r=7").destinatarios[0].nombre'), 'Claudia');
});

TEST('Se muestran dos cumpleaños y una fecha especial coincidentes', function () {
  // Datos de prueba locales: no se añaden regalos ni se cambian fichas reales.
  let caso = '{destinatarios:[{nombre:"Claudia",cumple:{dia:21,mes:2}},{nombre:"Belén",cumple:{dia:21,mes:2}}],fechasEspeciales:[{dia:21,mes:2,titulo:"Coincidencia",mensaje:"Celebración de prueba"}]}';
  ASSERT.equal(evaluar('obtenerFelicitaciones(' + caso + ', new Date(2026, 1, 21)).length'), 3);
  ASSERT.equal(evaluar('obtenerFelicitaciones(' + caso + ', new Date(2026, 1, 21)).map(function(f){ return f.tipo; }).join(",")'), 'cumpleanos,cumpleanos,especial');
});

TEST('Prioridad: cumpleaños, todas las fechas del regalo y todas las generales', function () {
  ASSERT.equal(evaluar('obtenerFelicitaciones({ destinatarios: [{nombre:"Claudia", cumple:{dia:25,mes:12}}], fechasEspeciales:[{dia:25,mes:12,titulo:"Uno",mensaje:"Uno"},{dia:25,mes:12,titulo:"Dos",mensaje:"Dos"}] }, new Date(2026,11,25)).map(function(f){return f.tipo;}).join(",")'), 'cumpleanos,especial,especial,general');
  ASSERT.equal(evaluar('obtenerFelicitaciones(REGALO_GENERICO, new Date(2026,11,25)).length'), 1);
  ASSERT.equal(evaluar('obtenerFelicitaciones(REGALO_GENERICO, new Date(2026,5,4)).length'), 0);
});

TEST('Los cumpleaños del 29/2 se celebran una sola vez cada año', function () {
  let caso = '{destinatarios:[{nombre:"Claudia",cumple:{dia:29,mes:2}}],fechasEspeciales:[]}';
  ASSERT.equal(evaluar('obtenerFelicitaciones(' + caso + ', new Date(2026,1,28)).length'), 1);
  ASSERT.equal(evaluar('obtenerFelicitaciones(' + caso + ', new Date(2028,1,28)).length'), 0);
  ASSERT.equal(evaluar('obtenerFelicitaciones(' + caso + ', new Date(2028,1,29)).length'), 1);
  ASSERT.equal(evaluar('obtenerFelicitaciones(' + caso + ', new Date(2026,2,1)).length'), 0);
});

TEST('Los textos se adaptan a una persona, pareja o grupo', function () {
  ASSERT.equal(evaluar('adaptar("Para {ti}: {puedes} {te} {os} {Busca|Buscad}", {destinatarios:[{nombre:"Claudia"}]})'), 'Para ti: puedes te te Busca');
  ASSERT.equal(evaluar('adaptar("Para {ti}: {puedes} {te} {os} {Busca|Buscad}", {destinatarios:[{nombre:"Claudia"},{nombre:"Belén"}]})'), 'Para vosotros: podéis os os Buscad');
  ASSERT.equal(evaluar('adaptar("{te} {quieres}", {destinatarios:[{}, {}, {}]})'), 'os queréis');
  ASSERT.equal(evaluar('unirNombres([{nombre:"Claudia"},{nombre:"Belén"},{nombre:"Mari"}])'), 'Claudia, Belén y Mari');
});

TEST('Los regalos y sus recursos mantienen una configuración válida', function () {
  let plantas = JSON.parse(evaluar('JSON.stringify(PLANTAS)'));
  ASSERT.equal(Object.keys(plantas).length, 10);
  Object.values(plantas).forEach(function (planta) {
    ASSERT.ok(FS.existsSync(PATH.join(__dirname, '..', planta.ilustracion)));
  });
  ASSERT.ok(evaluar('Object.values(REGALOS).map(resolverRegalo).every(function(r){return Array.isArray(r.destinatarios) && Array.isArray(r.fechasEspeciales) && PLANTAS[r.planta];})'));
  ASSERT.ok(evaluar('Object.values(REGALOS).map(resolverRegalo).flatMap(function(r){return r.destinatarios;}).every(function(p){return !p.cumple || (!p.cumple.anio && p.cumple.mes >= 1 && p.cumple.mes <= 12 && coincideFecha(p.cumple,new Date(2028,p.cumple.mes-1,p.cumple.dia)));})'));
});

TEST('Todos los marcadores de los mensajes tienen una forma singular y plural', function () {
  ASSERT.ok(evaluar('MENSAJES.every(function(m){return !/[{}]/.test(adaptar(m.texto,REGALO_GENERICO)) && !/[{}]/.test(adaptar(m.texto,{destinatarios:[{},{}]}));})'));
});

TEST('Los dos grupos tienen las personas indicadas y dos miembros compartidos', function () {
  ASSERT.equal(evaluar('GRUPOS.familia.miembros.length'), 9);
  ASSERT.equal(evaluar('GRUPOS.amigos.miembros.length'), 6);
  ASSERT.equal(evaluar('GRUPOS.familia.miembros.filter(function(id){return GRUPOS.amigos.miembros.includes(id);}).sort().join(",")'), 'antonio,belen');
  ASSERT.equal(evaluar('Object.keys(PERSONAS).length'), 13);
  ASSERT.ok(evaluar('Object.values(GRUPOS).every(function(g){return new Set(g.miembros).size === g.miembros.length && g.miembros.every(function(id){return Object.prototype.hasOwnProperty.call(PERSONAS,id);});})'));
});

TEST('Las URL personales resuelven nombres, planta y textos por defecto', function () {
  ASSERT.equal(evaluar('obtenerRegalo("?r=8").destinatarios[0].nombre'), 'Belén');
  ASSERT.equal(evaluar('gruposDelRegalo(obtenerRegalo("?r=8")).map(function(g){return g.nombre;}).join(",")'), 'Familia,Amigos');
  ASSERT.equal(evaluar('gruposDelRegalo(obtenerRegalo("?r=16")).map(function(g){return g.nombre;}).join(",")'), 'Amigos');
  ASSERT.equal(evaluar('gruposDelRegalo(REGALO_GENERICO).length'), 0);
  ASSERT.equal(evaluar('obtenerRegalo("?r=8").planta'), 'amapola');
  ASSERT.equal(evaluar('obtenerRegalo("?r=8").dedicatoria'), evaluar('REGALO_GENERICO.dedicatoria'));
  ASSERT.equal(evaluar('REGALOS["8"].destinatarios[0].nombre'), undefined);
});

TEST('Las fechas pendientes no generan cumpleaños inventados', function () {
  conCumples({}, function () {
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=8"),new Date(2026,6,9)).length'), 0);
  });
});

TEST('La URL principal de Belén y la anterior comparten datos y felicitaciones', function () {
  ASSERT.equal(evaluar('REGALOS["1"] === REGALOS["8"]'), true);
  ASSERT.equal(evaluar('JSON.stringify(obtenerRegalo("?r=1"))'), evaluar('JSON.stringify(obtenerRegalo("?r=8"))'));
  ASSERT.equal(evaluar('obtenerRegalo("?r=1").destinatarios[0].nombre'), 'Belén');
  ASSERT.equal(evaluar('obtenerRegalo("?r=1").planta'), 'amapola');
  ASSERT.equal(evaluar('gruposDelRegalo(obtenerRegalo("?r=1")).map(function(g){return g.nombre;}).join(",")'), 'Familia,Amigos');
  for (let id of ['1', '8']) {
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=' + id + '"),new Date(2027,10,7))[0].titulo'), '¡Feliz cumpleaños, Belén!');
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=' + id + '"),new Date(2027,10,7)).length'), 1);
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=' + id + '"),new Date(2027,8,8))[0].titulo'), '¡Feliz santo, Belén!');
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=' + id + '"),new Date(2027,10,5))[0].titulo'), 'Feliz aniversario, Belén y Antonio');
  }
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2027,10,7))[0].titulo'), 'Hoy es el cumpleaños de Belén');
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=18"),new Date(2027,10,7))[0].titulo'), 'Hoy es el cumpleaños de Belén');
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2027,8,8)).length'), 0);
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2027,10,5)).length'), 0);
});

function conCumples(fechas, comprobar) {
  let anterior = evaluar('JSON.stringify(PERSONAS)');
  try {
    evaluar('Object.values(PERSONAS).forEach(function(persona){persona.cumple = null;})');
    Object.entries(fechas).forEach(function (entrada) {
      evaluar('PERSONAS[' + JSON.stringify(entrada[0]) + '].cumple = ' + JSON.stringify(entrada[1]));
    });
    comprobar();
  } finally {
    evaluar('Object.assign(PERSONAS, JSON.parse(' + JSON.stringify(anterior) + '))');
  }
}

TEST('Un cumpleaños compartido avisa a todos los miembros y una sola vez por URL', function () {
  conCumples({ antonio: {dia: 9, mes: 7} }, function () {
    for (let id = 7; id <= 19; id += 1) {
      ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=' + id + '"),new Date(2026,6,9)).length'), 1);
    }
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=8"),new Date(2026,6,9))[0].categoria'), 'Familia · Amigos');
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=15"),new Date(2026,6,9))[0].tipo'), 'cumpleanos');
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=404"),new Date(2026,6,9)).length'), 0);
    ASSERT.equal(evaluar('obtenerFelicitaciones(REGALO_GENERICO,new Date(2026,6,9)).length'), 0);
  });
});

TEST('El cumpleaños de Claudia solo aparece al grupo Familia, sin propagarse por amigos de amigos', function () {
  conCumples({ claudia: {dia: 9, mes: 7} }, function () {
    for (let id = 7; id <= 15; id += 1) {
      ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=' + id + '"),new Date(2026,6,9)).length'), 1);
    }
    for (let id = 16; id <= 19; id += 1) {
      ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=' + id + '"),new Date(2026,6,9)).length'), 0);
    }
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=8"),new Date(2026,6,9))[0].categoria'), 'Familia');
  });
});

TEST('Los dos Joaquín son independientes y se conservan cumpleaños coincidentes', function () {
  conCumples({ joaquinDV: {dia: 9, mes: 7}, joaquinDC: {dia: 9, mes: 7}, montse: {dia: 9, mes: 7} }, function () {
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=8"),new Date(2026,6,9)).length'), 3);
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2026,6,9)).length'), 2);
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=16"),new Date(2026,6,9)).length'), 1);
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=11"),new Date(2026,6,9)).map(function(f){return f.tipo;}).join(",")'), 'cumpleanos,cumpleanos-grupo');
  });
});

TEST('Los identificadores de los dos Joaquín no aparecen en sus nombres ni felicitaciones', function () {
  conCumples({ joaquinDV: {dia: 9, mes: 7}, joaquinDC: {dia: 10, mes: 7} }, function () {
    ASSERT.equal(evaluar('unirNombres(obtenerRegalo("?r=11").destinatarios)'), 'Joaquín');
    ASSERT.equal(evaluar('unirNombres(obtenerRegalo("?r=12").destinatarios)'), 'Joaquín');
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=11"), new Date(2026,6,9))[0].titulo'), '¡Feliz cumpleaños, Joaquín!');
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"), new Date(2026,6,10))[0].titulo'), 'Hoy es el cumpleaños de Joaquín');
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"), new Date(2026,6,9)).length'), 1);
  });
});

TEST('Un regalo de varias personas usa la unión de sus grupos sin duplicados', function () {
  conCumples({ antonio: {dia: 9, mes: 7}, montse: {dia: 9, mes: 7}, claudia: {dia: 9, mes: 7} }, function () {
    ASSERT.equal(evaluar('obtenerFelicitaciones({destinatarios:[{personaId:"claudia"},{personaId:"ismael"}]},new Date(2026,6,9)).length'), 3);
    ASSERT.equal(evaluar('gruposDelRegalo({destinatarios:[{personaId:"belen"},{personaId:"antonio"}]}).length'), 2);
  });
});

TEST('Cumpleaños propios y del grupo preceden a fechas especiales y celebraciones generales', function () {
  conCumples({ antonio: {dia: 25, mes: 12}, belen: {dia: 25, mes: 12} }, function () {
    ASSERT.equal(evaluar('obtenerFelicitaciones({destinatarios:[{personaId:"belen"}],fechasEspeciales:[{dia:25,mes:12,titulo:"Otra fecha",mensaje:"Otro motivo"}]},new Date(2026,11,25)).map(function(f){return f.tipo;}).join(",")'), 'cumpleanos,cumpleanos-grupo,especial,general');
  });
});

TEST('El 29 de febrero también se contempla en los avisos de grupo', function () {
  conCumples({ antonio: {dia: 29, mes: 2} }, function () {
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2026,1,28)).length'), 1);
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2028,1,28)).length'), 0);
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2028,1,29)).length'), 1);
  });
});

TEST('Claudia tiene el cumpleaños y la orquídea indicados', function () {
  ASSERT.equal(evaluar('PERSONAS.claudia.cumple.dia'), 14);
  ASSERT.equal(evaluar('PERSONAS.claudia.cumple.mes'), 5);
  ASSERT.equal(evaluar('obtenerRegalo("?r=7").planta'), 'orquidea');
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2027,4,14))[0].titulo'), '¡Feliz cumpleaños, Claudia!');
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=8"),new Date(2027,4,14))[0].titulo'), 'Hoy es el cumpleaños de Claudia');
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=16"),new Date(2027,4,14)).length'), 0);
});

TEST('El santo de Claudia se muestra solo en su regalo y en la fecha indicada', function () {
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2027,9,30))[0].titulo'), '¡Feliz santo, Claudia!');
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(2027,9,29)).length'), 0);
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=8"),new Date(2027,9,30)).length'), 0);
});

TEST('El Día de la Madre se ajusta cada año al primer domingo de mayo', function () {
  for (let anio = 2026; anio <= 2040; anio += 1) {
    let diasConCelebracion = [];
    for (let dia = 1; dia <= 31; dia += 1) {
      let esDia = evaluar('coincideFecha({mes:5,semana:1,diaSemana:0},new Date(' + anio + ',4,' + dia + '))');
      if (esDia) diasConCelebracion.push(dia);
    }
    ASSERT.equal(diasConCelebracion.length, 1);
    ASSERT.ok(diasConCelebracion[0] <= 7);
    ASSERT.equal(new Date(anio, 4, diasConCelebracion[0]).getDay(), 0);
    ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=7"),new Date(' + anio + ',4,' + diasConCelebracion[0] + '))[0].titulo'), 'Feliz Día de la Madre, Claudia');
    ASSERT.equal(evaluar('coincideFecha({mes:5,semana:1,diaSemana:0},new Date(' + anio + ',5,' + diasConCelebracion[0] + '))'), false);
  }
  ASSERT.equal(evaluar('obtenerFelicitaciones(obtenerRegalo("?r=8"),new Date(2027,4,2)).length'), 0);
});
