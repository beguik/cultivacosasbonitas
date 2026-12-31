/* IDs permanentes: cambia los datos, nunca reutilices un ID para otro regalo.
   PERSONAS y GRUPOS contienen únicamente los nombres facilitados.
   Todo este archivo será público, incluso regalos sin enlazar. */
/* Crea las rutas y los textos de las cuatro etapas de cada especie. */
function crearCrecimientoPlanta(clave, nombres, descripciones) {
  return {
    etapas: nombres.map(function (nombre, indice) {
      return { nombre: nombre, ilustracion: 'recursos/crecimiento/' + clave + '-' + (indice + 1) + '.svg', alt: descripciones[indice] };
    })
  };
}

const PLANTAS = {
  olivo: {
    nombre: 'Un olivo para {ti}',
    latin: 'Olea europaea',
    ilustracion: 'recursos/olivo.svg',
    alt: 'Ilustración de un pequeño olivo en una maceta de terracota',
    simbolo: 'De raíces tranquilas y hojas que se quedan. Un pequeño recordatorio de lo que merece tiempo.',
    crecimiento: crearCrecimientoPlanta("olivo",
      ["Primeras hojas", "Nuevas ramas", "Una copa verde", "Un pequeño olivo"],
      ["Olivo joven con un tallo corto y hojas estrechas verde grisáceo", "Olivo con nuevas ramas laterales y más hojas", "Olivo de copa más abierta, ramas altas y hojas abundantes", "Olivo adulto con copa frondosa y pequeñas aceitunas"]
    )
  },
  lavanda: {
    nombre: 'Un poquito de lavanda',
    latin: 'Lavandula angustifolia',
    ilustracion: 'recursos/lavanda.svg',
    alt: 'Ilustración de una lavanda con flores violetas en una maceta',
    simbolo: 'Una pausa que huele a campo. Para hacer sitio a los ratos tranquilos y a las conversaciones largas.',
    crecimiento: crearCrecimientoPlanta("lavanda",
      ["Primeras espigas", "Nuevos tallos", "Más lavanda", "En plena flor"],
      ["Lavanda joven con una pequeña espiga violeta y dos hojas", "Lavanda con tres espigas violetas y nuevos tallos", "Lavanda más alta, con cinco espigas y más hojas", "Lavanda adulta con siete espigas violetas y follaje abundante"]
    )
  },
  margarita: {
    nombre: 'Margaritas para {ti}',
    latin: 'Leucanthemum vulgare',
    ilustracion: 'recursos/margarita.svg',
    alt: 'Ilustración de margaritas blancas en una maceta de terracota',
    simbolo: 'Flores sencillas, de las que alegran una mesa sin pedir protagonismo. Como muchos de los mejores días.',
    crecimiento: crearCrecimientoPlanta("margarita",
      ["La primera flor", "Nuevos brotes", "Más margaritas", "En plena flor"],
      ["Margarita joven con una flor blanca de centro amarillo", "Margarita con dos flores y nuevos brotes", "Margarita más alta con tres flores blancas y nuevas hojas", "Margarita adulta con cuatro flores y hojas abundantes"]
    )
  },
  helecho: {
    nombre: 'Un helecho para {ti}',
    latin: 'Nephrolepis exaltata',
    ilustracion: 'recursos/helecho.svg',
    alt: 'Ilustración de un helecho de frondas verdes en una maceta',
    simbolo: 'Un pequeño bosque junto a la ventana. Hojas que se despliegan a su ritmo y hacen sitio a otras nuevas.',
    crecimiento: crearCrecimientoPlanta("helecho",
      ["La primera fronda", "Nuevas hojas", "Un rincón frondoso", "Un pequeño bosque"],
      ["Helecho joven con una fronda verde y sus pequeños foliolos", "Helecho con tres frondas abiertas", "Helecho con cuatro frondas más altas y frondosas", "Helecho adulto con cinco grandes frondas de hojas verdes"]
    )
  },
  romero: {
    nombre: 'Una ramita de romero',
    latin: 'Salvia rosmarinus',
    ilustracion: 'recursos/romero.svg',
    alt: 'Ilustración de un romero de hojas finas y pequeñas flores azules',
    simbolo: 'Un poco de monte en casa. Para recordar los paseos, las cocinas con vida y los lugares a los que apetece volver.',
    crecimiento: crearCrecimientoPlanta("romero",
      ["Una ramita", "Nuevos brotes", "Más verde", "Un romero frondoso"],
      ["Romero joven con una ramita y hojas finas", "Romero con dos ramas y una pequeña flor azul", "Romero más alto con tres ramas y pequeñas flores azules", "Romero adulto con cuatro ramas de hojas finas y varias flores azules"]
    )
  },
  monstera: {
    nombre: 'Una monstera para {ti}',
    latin: 'Monstera deliciosa',
    ilustracion: 'recursos/monstera.svg',
    alt: 'Ilustración de una monstera de grandes hojas recortadas en una maceta',
    simbolo: 'Hojas grandes que van encontrando su forma. Una compañera para dar un toque de selva a los días de casa.',
    crecimiento: crearCrecimientoPlanta("monstera",
      ["La primera hoja", "Una hoja más", "Tomando forma", "Un rincón de selva"],
      ["Monstera joven con una hoja recortada característica", "Monstera con dos hojas recortadas de distintos tamaños", "Monstera con tres hojas grandes y nuevos tallos", "Monstera adulta con cuatro grandes hojas recortadas"]
    )
  },
  amapola: {
    nombre: 'Una amapola para {ti}',
    latin: 'Papaver rhoeas',
    ilustracion: 'recursos/amapola.svg',
    alt: 'Ilustración de amapolas de pétalos rojos delicados en una maceta',
    simbolo: 'Un recuerdo de los caminos de campo. Pétalos ligeros y un rojo que alegra incluso los días nublados.',
    crecimiento: {
      etapas: [
        { nombre: 'Primeros pétalos', ilustracion: 'recursos/crecimiento/amapola-1.svg', alt: 'Amapola joven, de tallo corto, con dos hojas y una pequeña flor roja' },
        { nombre: 'Nuevos brotes', ilustracion: 'recursos/crecimiento/amapola-2.svg', alt: 'Amapola con un tallo más alto, nuevas hojas, una flor roja y un capullo' },
        { nombre: 'Tomando forma', ilustracion: 'recursos/crecimiento/amapola-3.svg', alt: 'Amapola frondosa con dos flores rojas y nuevos capullos' },
        { nombre: 'En plena flor', ilustracion: 'recursos/crecimiento/amapola-4.svg', alt: 'Amapola adulta con varios tallos, abundantes hojas y cuatro flores rojas' }
      ]
    }
  },
  girasol: {
    nombre: 'Un girasol para {ti}',
    latin: 'Helianthus annuus',
    ilustracion: 'recursos/girasol.svg',
    alt: 'Ilustración de un girasol de pétalos dorados y hojas verdes en una maceta',
    simbolo: 'Una pequeña porción de verano junto a la ventana. De esas flores que hacen que una habitación parezca más luminosa.',
    crecimiento: crearCrecimientoPlanta("girasol",
      ["Un pequeño girasol", "Nuevas hojas", "Buscando la luz", "En todo su esplendor"],
      ["Girasol joven con una pequeña flor amarilla de centro oscuro", "Girasol más alto con dos hojas y una flor amarilla mayor", "Girasol con tallo alto, dos hojas grandes y una flor dorada", "Girasol adulto con una gran flor amarilla y tres hojas verdes"]
    )
  },
  orquidea: {
    nombre: 'Una orquídea para {ti}',
    latin: 'Phalaenopsis',
    ilustracion: 'recursos/orquidea.svg',
    alt: 'Ilustración de una orquídea de flores rosadas y hojas anchas en una maceta',
    simbolo: 'Flores que llegan sin prisa y se quedan un buen rato. Una compañía delicada para los rincones tranquilos.',
    crecimiento: crearCrecimientoPlanta("orquidea",
      ["La primera flor", "Nuevos capullos", "Una vara en flor", "En plena flor"],
      ["Orquídea joven con dos hojas anchas y una pequeña flor rosada", "Orquídea con más hojas, una flor rosada y un capullo", "Orquídea con dos flores rosadas y un nuevo capullo", "Orquídea adulta con tres flores rosadas y hojas anchas"]
    )
  },
  rosa: {
    nombre: 'Una rosa para {ti}',
    latin: 'Rosa',
    ilustracion: 'recursos/rosa.svg',
    alt: 'Ilustración de un rosal de flores rosa empolvado en una maceta',
    simbolo: 'Una flor de las de siempre, con sitio en muchas historias. Para las personas y los momentos que apetece seguir cuidando.',
    crecimiento: crearCrecimientoPlanta("rosa",
      ["La primera rosa", "Nuevos brotes", "Más rosas", "Un rosal en flor"],
      ["Rosal joven con una pequeña rosa de tono empolvado y dos hojas", "Rosal con una rosa mayor, nuevas hojas y un capullo", "Rosal con dos rosas y un nuevo capullo", "Rosal adulto con tres rosas de tono empolvado y follaje verde"]
    )
  }
};

const REGALO_GENERICO = {
  destinatarios: [],
  bienvenida: 'Las cosas bonitas también se cultivan.',
  dedicatoria: 'Hay regalos que no se terminan al abrirlos. Ojalá este {te} acompañe muchos días, con un poco de verde y unas palabras a tiempo.',
  firma: 'Con cariño, de quien {te} regala este rincón.',
  planta: 'olivo',
  fechasEspeciales: []
};

/* Texto compartido para los regalos familiares de Claudia y Belén.
   Cambiarlo aquí actualiza todos los regalos que lo incorporan. */
const DEDICATORIA_FAMILIAR = {
  dedicatoria: 'Las cosas bonitas se cultivan: con tiempo, con cariño y con ratos compartidos.',
  firma: 'Con cariño, Claudia y Belén.'
};

/* El mismo texto para los regalos de amigos, con su propia firma. */
const DEDICATORIA_AMIGOS = {
  ...DEDICATORIA_FAMILIAR,
  firma: 'Con cariño, Antonio y Belén.'
};

/* Una sola ficha por persona, aunque pertenezca a varios grupos.
   Sustituye null por { dia: 12, mes: 5 } cuando conozcas el cumpleaños.
   Los dos Joaquín tienen IDs distintos que no se muestran en la interfaz.
   Son claves de configuración públicas, no datos secretos ni apellidos. */
const PERSONAS = {
  claudia: { nombre: 'Claudia', cumple: { dia: 14, mes: 5 } },
  belen: { nombre: 'Belén', cumple: { dia: 7, mes: 11 } },
  mari: { nombre: 'Mari', cumple: { dia: 28, mes: 11 } },
  mariCarmen: { nombre: 'Mari Carmen', cumple: { dia: 2, mes: 12 } },
  joaquinDV: { nombre: 'Joaquín', cumple: { dia: 22, mes: 3 } },
  joaquinDC: { nombre: 'Joaquín', cumple: { dia: 27, mes: 1 } },
  juan: { nombre: 'Juan', cumple: null },
  javi: { nombre: 'Javi', cumple: { dia: 11, mes: 2 } },
  antonio: { nombre: 'Antonio', cumple: { dia: 3, mes: 11 } },
  ismael: { nombre: 'Ismael', cumple: null },
  alberto: { nombre: 'Alberto', cumple: { dia: 30, mes: 5 } },
  montse: { nombre: 'Montse', cumple: { dia: 4, mes: 5 } },
  rafa: { nombre: 'Rafa', cumple: null }
};

const GRUPOS = {
  familia: {
    nombre: 'Familia',
    miembros: ['claudia', 'belen', 'mari', 'mariCarmen', 'joaquinDV', 'joaquinDC', 'juan', 'javi', 'antonio']
  },
  amigos: {
    nombre: 'Amigos',
    miembros: ['antonio', 'ismael', 'alberto', 'montse', 'belen', 'rafa']
  }
};

/* Una sola configuración para la URL principal de Belén (?r=1) y su antigua
   URL (?r=8), que se conserva para no romper enlaces o etiquetas existentes. */
const REGALO_BELEN = {
  destinatarios: [{ personaId: 'belen' }],
  planta: 'amapola',
  inicioCrecimiento: '2026-12-31', // Fecha provisional de entrega, en formato AAAA-MM-DD.
  fechasEspeciales: [
    {
      dia: 8,
      mes: 9,
      titulo: '¡Feliz santo, Belén!',
      mensaje: 'Hoy también hay una excusa para dedicarte un rato y celebrar algo pequeño. Que tengas un buen día, Belén.'
    },
    {
      dia: 5,
      mes: 11,
      titulo: 'Feliz aniversario, Belén y Antonio',
      mensaje: 'Por aquel 5 de noviembre y por la vida que compartís. Que no falten las risas, los planes y un rato para vosotros.'
    }
  ]
};

const REGALOS = {
  '1': REGALO_BELEN,
  /* URL personales. Los campos omitidos usan los textos genéricos.
     Añade bienvenida, dedicatoria, firma o fechasEspeciales para personalizarlos.
     Las plantas son asignaciones iniciales que puedes cambiar libremente. */
  '7': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    destinatarios: [{ personaId: 'claudia' }],
    planta: 'orquidea',
    dedicatoria: 'Mamá, me encanta que seas mi madre. No lo has hecho muy mal… mira qué hija te ha salido. Te quiero.',
    firma: 'Con mucho cariño.',
    fechasEspeciales: [
      {
        dia: 30,
        mes: 10,
        titulo: '¡Feliz santo, Claudia!',
        mensaje: 'Una excusa más para acordarme de ti y desearte un buen día. Ojalá haya un ratito para algo que te guste.'
      },
      {
        // Primer domingo de mayo, Día de la Madre en España.
        mes: 5,
        semana: 1,
        diaSemana: 0,
        titulo: 'Feliz Día de la Madre, Claudia',
        mensaje: 'Por los cuidados de todos los días, los grandes y los que casi pasan sin darse cuenta. Gracias por tanto. Hoy ojalá te toque dejarte cuidar un poco.'
      }
    ]
  },
  '8': REGALO_BELEN, // Acceso anterior al mismo regalo, sin duplicar sus datos.
  '9': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    ...DEDICATORIA_FAMILIAR,
    destinatarios: [{ personaId: 'mari' }],
    planta: 'margarita',
    fechasEspeciales: [
      {
        dia: 16,
        mes: 7,
        titulo: '¡Feliz santo, Mari!',
        mensaje: 'Hoy te mandamos una felicitación con mucho cariño. Que tengas un buen día y algún rato para disfrutar de lo que más te apetezca.'
      }
    ]
  },
  '10': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    ...DEDICATORIA_FAMILIAR,
    destinatarios: [{ personaId: 'mariCarmen' }],
    planta: 'rosa',
    fechasEspeciales: [
      {
        dia: 16,
        mes: 7,
        titulo: '¡Feliz santo, Mari Carmen!',
        mensaje: 'Hoy va una felicitación con mucho cariño y ganas de verte. Que tengas un día agradable y algún ratito para celebrarlo a tu manera.'
      }
    ]
  },
  '11': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    ...DEDICATORIA_FAMILIAR,
    destinatarios: [{ personaId: 'joaquinDV' }],
    planta: 'olivo',
    fechasEspeciales: [
      {
        dia: 16,
        mes: 8,
        titulo: '¡Feliz santo, Joaquín!',
        mensaje: 'Te mandamos una felicitación con mucho cariño. Que tengas un buen día y algún rato para celebrarlo como más te apetezca.'
      }
    ]
  },
  '12': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    ...DEDICATORIA_FAMILIAR,
    destinatarios: [{ personaId: 'joaquinDC' }],
    planta: 'helecho',
    fechasEspeciales: [
      {
        dia: 26,
        mes: 7,
        titulo: '¡Feliz santo, Joaquín!',
        mensaje: 'Hoy nos acordamos de ti con mucho cariño. Que tengas un buen día y un rato agradable para celebrarlo a tu manera.'
      }
    ]
  },
  '13': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    ...DEDICATORIA_FAMILIAR,
    destinatarios: [{ personaId: 'juan' }],
    planta: 'lavanda',
    fechasEspeciales: [
      {
        dia: 24,
        mes: 6,
        titulo: '¡Feliz santo, Juan!',
        mensaje: 'Hoy te mandamos una felicitación con mucho cariño. Que este día de San Juan traiga un rato agradable y alguna buena excusa para celebrarlo.'
      }
    ]
  },
  '14': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    ...DEDICATORIA_FAMILIAR,
    destinatarios: [{ personaId: 'javi' }],
    planta: 'monstera',
    fechasEspeciales: [
      {
        dia: 3,
        mes: 12,
        titulo: '¡Feliz santo, Javi!',
        mensaje: 'Hoy te mandamos una felicitación con mucho cariño. Que tengas un buen día y algún rato para celebrarlo como más te guste.'
      }
    ]
  },
  '15': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    destinatarios: [{ personaId: 'antonio' }],
    planta: 'romero',
    dedicatoria: 'Antonio, por lo que empezó aquel 11 de febrero y por todo lo que hemos ido construyendo desde entonces. Por las risas, los planes y los días normales, que también son nuestros. Me gusta la vida contigo y todo lo que aún nos queda por compartir.',
    firma: 'Con amor.',
    fechasEspeciales: [
      {
        dia: 11,
        mes: 2,
        titulo: 'Feliz aniversario de novios',
        mensaje: 'Por aquel 11 de febrero y por todas las cosas que vinieron después. Me sigue gustando hacer planes contigo, también los pequeños.'
      },
      {
        dia: 5,
        mes: 11,
        titulo: 'Feliz aniversario de casados',
        mensaje: 'Por aquel 5 de noviembre y por la vida que seguimos haciendo juntos. Por lo vivido, lo cotidiano y todo lo que todavía tenemos por estrenar.'
      },
      {
        dia: 13,
        mes: 6,
        titulo: '¡Feliz santo, Antonio!',
        mensaje: 'Hoy también hay una excusa para mimarte un poco y recordarte que te quiero. Que no falte algún rato bueno para celebrarlo.'
      }
    ]
  },
  '16': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    destinatarios: [{ personaId: 'ismael' }],
    planta: 'lavanda'
  },
  '17': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    destinatarios: [{ personaId: 'alberto' }],
    planta: 'romero'
  },
  '18': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    ...DEDICATORIA_AMIGOS,
    destinatarios: [{ personaId: 'montse' }],
    planta: 'girasol',
    fechasEspeciales: [
      {
        dia: 27,
        mes: 4,
        titulo: '¡Feliz santo, Montse!',
        mensaje: 'Hoy te mandamos una felicitación con mucho cariño. Que tengas un buen día y un ratito para celebrarlo a tu manera.'
      }
    ]
  },
  '19': {
    inicioCrecimiento: '2026-12-31', // Provisional: cambiar por la fecha de entrega.
    destinatarios: [{ personaId: 'rafa' }],
    planta: 'margarita'
  }
};
