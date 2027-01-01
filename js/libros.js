window.FYRLibros = {
  reparto: 'nuevo',

  lineasNuevas: {
    'defensa-de-la-fe': {
      es: 'Las respuestas que la Iglesia dio a quienes la atacaron: paganos, herejes y emperadores. Los mismos argumentos vuelven hoy con otro nombre.',
      en: 'The answers the Church gave to those who attacked her: pagans, heretics and emperors. The same arguments return today under other names.'
    },
    'maestros-catolicos': {
      es: 'Los maestros que siguieron a los Padres.',
      en: 'The masters who came after the Fathers.'
    },
    'platon-y-la-academia': {
      es: 'Platón y quienes pensaron detrás de él, de la Academia a Plotino: la filosofía que leyeron los Padres.',
      en: 'Plato and those who thought in his wake, from the Academy to Plotinus: the philosophy the Fathers read.'
    },
    'estoicos': {
      es: 'Epicteto y Marco Aurelio: la razón aplicada a vivir bien.',
      en: 'Epictetus and Marcus Aurelius: reason applied to living well.'
    },
    'santo-tomas': {
      es: 'Obras de santo Tomás de Aquino más allá de la Suma teológica.',
      en: 'Works of Saint Thomas Aquinas beyond the Summa Theologiae.'
    },
    'historiadores-de-la-iglesia': {
      es: 'La historia de los primeros siglos contada por quienes la tuvieron cerca.',
      en: 'The history of the early centuries told by those who stood close to it.'
    }
  },

  colecciones: [
    {
      id: 'autoria-propia',
      punto: '#8a6116',
      reparto: ['actual', 'nuevo'],
      nombreClave: 'filter.propia',
      etiquetaClave: 'tags.propia',
      lineaClave: 'lineaPropia',
      compartirClave: 'books',
      puente: true
    },
    {
      id: 'defensa-de-la-fe',
      punto: '#b3261e',
      reparto: ['nuevo'],
      nombreNuevo: { es: 'Defensa de la fe', en: 'Defense of the Faith' },
      color: '#7a2a1e'
    },
    {
      id: 'padres-de-la-iglesia',
      punto: '#1f5fbf',
      reparto: ['actual', 'nuevo'],
      nombreClave: 'filter.iglesia',
      etiquetaClave: 'tags.iglesia',
      nombreNuevo: { es: 'Padres de la Iglesia', en: 'Church Fathers' },
      lineaClave: 'lineaIglesia',
      puente: true,
      color: '#1f3a68'
    },
    {
      id: 'clasicos-cristianos',
      reparto: ['actual'],
      nombreClave: 'filter.padres',
      etiquetaClave: 'tags.padres',
      lineaClave: 'lineaPadres',
      puente: true
    },
    {
      id: 'maestros-catolicos',
      punto: '#7b3aa6',
      reparto: ['nuevo'],
      nombreNuevo: { es: 'Maestros católicos', en: 'Catholic Masters' },
      color: '#5b2a5e'
    },
    {
      id: 'platon-y-la-academia',
      punto: '#0b7468',
      reparto: ['nuevo'],
      nombreNuevo: { es: 'Platón y la Academia', en: 'Plato and the Academy' },
      color: '#2c2c34'
    },
    {
      id: 'estoicos',
      punto: '#46566b',
      reparto: ['nuevo'],
      nombreNuevo: { es: 'Estoicos', en: 'Stoics' },
      color: '#46566b'
    },
    {
      id: 'santo-tomas',
      punto: '#b0256f',
      reparto: ['nuevo'],
      nombreNuevo: { es: 'Santo Tomás', en: 'Saint Thomas Aquinas' },
      color: '#2a2a2a'
    },
    {
      id: 'historiadores-de-la-iglesia',
      punto: '#b84f08',
      reparto: ['nuevo'],
      nombreNuevo: { es: 'Historiadores de la Iglesia', en: 'Church Historians' },
      color: '#5a3a1a'
    }
  ],

  temas: [
    { id: 'razon', nombre: { es: 'Razón y fe', en: 'Reason and faith' } },
    { id: 'paganismo', nombre: { es: 'Frente al paganismo', en: 'Answering paganism' } },
    { id: 'herejias', nombre: { es: 'Frente a las herejías', en: 'Answering heresies' } },
    { id: 'dios', nombre: { es: 'Dios y la providencia', en: 'God and providence' } },
    { id: 'trinidad', nombre: { es: 'La Trinidad y Cristo', en: 'The Trinity and Christ' } },
    { id: 'iglesia', nombre: { es: 'La Iglesia y el papa', en: 'The Church and the pope' } },
    { id: 'biblia', nombre: { es: 'La Biblia', en: 'The Bible' } },
    { id: 'maria', nombre: { es: 'María, los santos y las imágenes', en: 'Mary, the saints and images' } },
    { id: 'vida', nombre: { es: 'Vida cristiana', en: 'Christian life' } },
    { id: 'historia', nombre: { es: 'Historia de la Iglesia', en: 'Church history' } },
    { id: 'virtud', nombre: { es: 'Alma y virtud', en: 'Soul and virtue' } },
    { id: 'conocimiento', nombre: { es: 'Conocimiento y naturaleza', en: 'Knowledge and nature' } }
  ],

  libros: [
    {
      id: 'la-puerta-falsa',
      clave: 'sec4',
      autor: 'M. Gabriel Castiglia',
      coleccion: 'autoria-propia',
      coleccionNueva: 'autoria-propia',
      orden: 1,
      siglo: [21],
      anio: 2026,
      lengua: ['espanol'],
      temas: ['razon'],
      nivel: 1,
      compra: { es: 'https://www.amazon.com/dp/B0HF1JGL9C', en: 'https://www.amazon.com/dp/B0HF4M77S5' },
      tapaAlto: 1072,
      puente: true
    },
    {
      id: 'fe-y-razon',
      clave: 'sec4b',
      autor: 'M. Gabriel Castiglia',
      insignia: 'sec4b.badge',
      coleccion: 'autoria-propia',
      coleccionNueva: 'autoria-propia',
      orden: 2,
      siglo: [21],
      anio: 2026,
      lengua: ['espanol'],
      temas: ['razon'],
      nivel: 1,
      compra: { es: 'https://www.amazon.com/dp/B0HMFPRGDG', en: 'https://www.amazon.com/dp/B0HMWSW8T1' },
      puente: true
    },
    {
      id: 'fuente-del-conocimiento',
      numero: 0,
      clave: 'sec6',
      coleccion: 'padres-de-la-iglesia',
      coleccionNueva: 'padres-de-la-iglesia',
      orden: 1,
      siglo: [8],
      anio: 743,
      lengua: ['griego'],
      temas: ['dios', 'herejias'],
      nivel: 3,
      compra: { es: 'https://www.amazon.com/dp/B0HQG4QM8J', en: 'https://www.amazon.com/dp/B0HV1GKZJC' },
      puente: true
    },
    {
      id: 'tratados-polemicos',
      numero: 1,
      clave: 'sec7',
      autorClave: 'sec6.author',
      coleccion: 'padres-de-la-iglesia',
      coleccionNueva: 'defensa-de-la-fe',
      orden: 2,
      siglo: [8],
      anio: 701,
      lengua: ['griego'],
      temas: ['herejias', 'trinidad'],
      nivel: 3,
      compra: { es: 'https://www.amazon.com/dp/B0HV3R9Q2K', en: 'https://www.amazon.com/dp/B0HVX529MR' },
      puente: true
    },
    {
      id: 'sobre-la-encarnacion',
      numero: 2,
      clave: 'sec8',
      coleccion: 'padres-de-la-iglesia',
      coleccionNueva: 'padres-de-la-iglesia',
      orden: 3,
      siglo: [4],
      anio: 318,
      lengua: ['griego'],
      temas: ['trinidad'],
      nivel: 1,
      compra: { es: 'https://www.amazon.com/dp/B0HVXRYK2V' },
      puente: true
    },
    {
      id: 'elogio-nueva-milicia',
      numero: 3,
      clave: 'sec9',
      coleccion: 'clasicos-cristianos',
      coleccionNueva: 'maestros-catolicos',
      orden: 4,
      siglo: [12],
      anio: 1128,
      lengua: ['latin'],
      temas: ['vida', 'historia'],
      nivel: 1,
      compra: { es: 'https://www.amazon.com/dp/B0HX13VHQV' },
      puente: true
    },
    {
      id: 'tres-discursos',
      numero: 4,
      clave: 'sec10',
      autorClave: 'sec6.author',
      coleccion: 'padres-de-la-iglesia',
      coleccionNueva: 'defensa-de-la-fe',
      orden: 5,
      siglo: [8],
      anio: 726,
      lengua: ['griego'],
      temas: ['maria'],
      nivel: 2,
      compra: { es: 'https://www.amazon.com/dp/B0HX1N6L4Q' },
      puente: true
    },
    {
      id: 'apologistas-griegos',
      numero: 5,
      clave: 'sec11',
      coleccion: 'padres-de-la-iglesia',
      coleccionNueva: 'defensa-de-la-fe',
      orden: 6,
      siglo: [2],
      anio: 165,
      lengua: ['griego'],
      temas: ['paganismo'],
      nivel: 2,
      puente: true
    },
    {
      id: 'curacion-enfermedades-griegos',
      numero: 6,
      clave: 'sec12',
      coleccion: 'padres-de-la-iglesia',
      coleccionNueva: 'defensa-de-la-fe',
      orden: 7,
      siglo: [5],
      anio: 420,
      lengua: ['griego'],
      temas: ['paganismo'],
      nivel: 2,
      puente: true
    },
    {
      id: 'contra-celso',
      numero: 7,
      clave: 'sec13',
      coleccion: 'clasicos-cristianos',
      coleccionNueva: 'defensa-de-la-fe',
      orden: 8,
      siglo: [3],
      anio: 248,
      lengua: ['griego'],
      temas: ['paganismo'],
      nivel: 3,
      puente: true
    },
    {
      id: 'contra-iconoclastas',
      numero: 8,
      clave: 'sec14',
      coleccion: 'clasicos-cristianos',
      coleccionNueva: 'defensa-de-la-fe',
      orden: 9,
      siglo: [9],
      anio: 815,
      lengua: ['griego'],
      temas: ['maria'],
      nivel: 3,
      puente: true
    },
    {
      id: 'contra-juliano',
      numero: 9,
      clave: 'sec15',
      coleccion: 'padres-de-la-iglesia',
      coleccionNueva: 'defensa-de-la-fe',
      orden: 10,
      siglo: [5],
      anio: 430,
      lengua: ['griego'],
      temas: ['paganismo'],
      nivel: 3,
      puente: true
    },
    {
      id: 'la-lucha-del-alma',
      numero: 10,
      clave: 'sec16',
      coleccion: 'platon-y-la-academia',
      coleccionNueva: 'platon-y-la-academia',
      orden: 11,
      siglo: [-4],
      anio: -380,
      lengua: ['griego'],
      temas: ['virtud'],
      nivel: 2,
      compra: { es: 'https://www.amazon.com/dp/B0HY2VJNQJ', en: 'https://www.amazon.com/dp/B0HY37DX7C' },
      puente: true
    },
    {
      id: 'concordancia-de-los-evangelistas',
      numero: 11,
      clave: 'sec17',
      coleccion: 'defensa-de-la-fe',
      coleccionNueva: 'defensa-de-la-fe',
      orden: 12,
      siglo: [4],
      anio: 400,
      lengua: ['latin'],
      temas: ['biblia'],
      nivel: 2,
      puente: true
    },
    {
      id: 'meditaciones',
      numero: 12,
      clave: 'sec18',
      coleccion: 'estoicos',
      coleccionNueva: 'estoicos',
      orden: 13,
      siglo: [2],
      anio: 175,
      lengua: ['griego'],
      temas: ['virtud'],
      nivel: 1,
      puente: true
    },
    {
      id: 'razones-de-la-fe',
      numero: 13,
      clave: 'sec19',
      coleccion: 'santo-tomas',
      coleccionNueva: 'santo-tomas',
      orden: 14,
      siglo: [13],
      anio: 1264,
      lengua: ['latin'],
      temas: ['razon'],
      nivel: 2,
      puente: true
    },
    {
      id: 'la-consideracion',
      numero: 14,
      clave: 'sec20',
      coleccion: 'maestros-catolicos',
      coleccionNueva: 'maestros-catolicos',
      orden: 15,
      siglo: [12],
      anio: 1150,
      lengua: ['latin'],
      temas: ['iglesia', 'vida'],
      nivel: 1,
      puente: true
    },
    {
      id: 'disertaciones-y-manual',
      numero: 15,
      clave: 'sec21',
      coleccion: 'estoicos',
      coleccionNueva: 'estoicos',
      orden: 16,
      siglo: [1, 2],
      anio: 108,
      lengua: ['griego'],
      temas: ['virtud'],
      nivel: 2,
      puente: true
    },
    {
      id: 'vida-de-constantino',
      numero: 19,
      clave: 'sec22',
      coleccion: 'historiadores-de-la-iglesia',
      coleccionNueva: 'historiadores-de-la-iglesia',
      orden: 17,
      siglo: [4],
      anio: 337,
      lengua: ['griego'],
      temas: ['historia'],
      nivel: 2,
      puente: true
    }
  ]
};
