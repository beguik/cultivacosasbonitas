/* Crecimiento ilustrado durante doce meses desde la entrega. Solo fechas
   configuradas: no se registran visitas ni se usa almacenamiento del navegador. */
function leerFechaCrecimiento(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  let partes = texto.split('-').map(Number);
  let fecha = new Date(Date.UTC(partes[0], partes[1] - 1, partes[2]));
  if (fecha.getUTCFullYear() !== partes[0] || fecha.getUTCMonth() !== partes[1] - 1 || fecha.getUTCDate() !== partes[2]) return null;
  return fecha;
}

function obtenerAspectoPlanta(regalo, hoy) {
  let planta = PLANTAS[regalo.planta] || PLANTAS.olivo;
  let aspecto = { ilustracion: planta.ilustracion, alt: planta.alt, etapa: null, nombreEtapa: '', progreso: null };
  let etapas = planta.crecimiento && planta.crecimiento.etapas;
  let inicio = leerFechaCrecimiento(regalo.inicioCrecimiento);
  if (!inicio || !Array.isArray(etapas) || !etapas.length || !Number.isFinite(hoy.getTime())) return aspecto;

  // Componentes locales convertidos a UTC para contar días sin saltos por DST.
  let fechaActual = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  let anioFinal = inicio.getUTCFullYear() + 1;
  let mes = inicio.getUTCMonth();
  let ultimoDia = new Date(Date.UTC(anioFinal, mes + 1, 0)).getUTCDate();
  let final = Date.UTC(anioFinal, mes, Math.min(inicio.getUTCDate(), ultimoDia));
  let progreso = Math.max(0, Math.min(1, (fechaActual - inicio.getTime()) / (final - inicio.getTime())));
  let indice = Math.min(etapas.length - 1, Math.floor(progreso * etapas.length));
  let etapa = etapas[indice];
  return { ilustracion: etapa.ilustracion, alt: etapa.alt, etapa: indice + 1, nombreEtapa: etapa.nombre, progreso: progreso };
}
