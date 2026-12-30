/* Fechas en formato humano: enero = 1, diciembre = 12. Se permiten coincidencias.
   El 29 de febrero se celebra el 28 de febrero en años no bisiestos. */
const CELEBRACIONES = [
  { dia: 1, mes: 1, titulo: 'Un año por estrenar', mensaje: 'Feliz año. Que traiga conversaciones pendientes, mesas compartidas y unas cuantas sorpresas de las buenas.' },
  { dia: 25, mes: 12, titulo: 'Un poquito de Navidad', mensaje: 'Feliz Navidad. Que hoy haya un lugar cómodo, algo rico y alguna forma de sentir cerca a quien {quieres}.' },
  { dia: 31, mes: 12, titulo: 'Gracias por lo compartido', mensaje: 'No hace falta hacer balance de todo. Esta noche también se puede brindar por haber llegado hasta aquí. Feliz despedida de año.' }
];
