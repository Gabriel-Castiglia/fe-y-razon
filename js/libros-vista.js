(function () {
  'use strict';

  var C = window.FYRLibros;
  var raiz = document.getElementById('lb-app');
  if (!C || !raiz) return;

  var T = {
    es: {
      vistas: 'Vistas de la biblioteca', estantes: 'Estantes', lista: 'Lista', tiempo: 'Línea del tiempo', tiempoCorto: 'Tiempo',
      planes: 'Planes de lectura', planesCorto: 'Planes',
      buscar: 'Buscar libros', buscarPh: 'Título, autor o tema', filtros: 'Filtros', quitar: 'Quitar filtros', cerrar: 'Cerrar',
      verN: 'Ver {n} libros', ver1: 'Ver 1 libro', todos: 'Todos', colecciones: 'Colecciones',
      autor: 'Autor', todosAutores: 'Todos los autores', epoca: 'Época', todasEpocas: 'Todas las épocas',
      lengua: 'Lengua original', todasLenguas: 'Todas las lenguas', tema: 'Tema', todosTemas: 'Todos los temas',
      estado: 'Estado', todosEstados: 'Todos los estados', ordenar: 'Ordenar',
      oColeccion: 'Por colección', oTitulo: 'Título (A–Z)', oAutor: 'Autor (A–Z)',
      nLibros: '{n} libros', unLibro: '1 libro', nVenta: '{n} a la venta', nPronto: '{n} muy pronto',
      publicado: 'A la venta', anunciado: 'Muy pronto',
      verColeccion: 'Ver la colección', masN: '+{n} más', todasColecciones: 'Todas las colecciones',
      planColeccion: 'Plan de lectura de esta colección', repartida: 'Los libros de esta colección están ahora en:',
      sinResultados: 'Ningún libro coincide con la búsqueda.',
      anterior: 'Anterior', siguiente: 'Siguiente', libroAnterior: 'Libro anterior', libroSiguiente: 'Libro siguiente',
      posicion: '{i} de {n}', cerrarFicha: 'Cerrar la ficha', verFicha: 'Ver la ficha',
      cTapa: 'Tapa', cTitulo: 'Título', cColeccion: 'Colección', ordenarPor: 'Ordenar por',
      planTodo: 'Todo el catálogo', planTiempo: 'En orden cronológico', gGeneral: 'Para todo', gColeccion: 'Por colección', gTema: 'Por tema',
      etapa1: 'Para empezar', etapa2: 'Para seguir', etapa3: 'Para profundizar', elegirPlan: 'Elegir un plan', planDe: 'Plan de lectura',
      siglo: 'Siglo', siglos: 'Siglos', sigloCorto: 's.', ac: 'a. C.',
      griego: 'Griego', latin: 'Latín', espanol: 'Español',
      eAc: 'Antes de Cristo', e13: 'Siglos I a III', e45: 'Siglos IV y V', e610: 'Siglos VI a X', e1116: 'Siglos XI a XVI', e21: 'Siglo XXI',
      tiempoIntro: 'Un plan de lectura en el orden en que se escribieron los libros, del más antiguo al más nuevo. Cada color es una colección, y cada colección se puede apagar.',
      encenderTodas: 'Encender todas', todasApagadas: 'Todas las colecciones están apagadas.',
      cargando: 'Cargando los libros…'
    },
    en: {
      vistas: 'Library views', estantes: 'Shelves', lista: 'List', tiempo: 'Timeline', tiempoCorto: 'Timeline',
      planes: 'Reading plans', planesCorto: 'Plans',
      buscar: 'Search books', buscarPh: 'Title, author or subject', filtros: 'Filters', quitar: 'Clear filters', cerrar: 'Close',
      verN: 'Show {n} books', ver1: 'Show 1 book', todos: 'All', colecciones: 'Collections',
      autor: 'Author', todosAutores: 'All authors', epoca: 'Period', todasEpocas: 'All periods',
      lengua: 'Original language', todasLenguas: 'All languages', tema: 'Subject', todosTemas: 'All subjects',
      estado: 'Status', todosEstados: 'Any status', ordenar: 'Sort',
      oColeccion: 'By collection', oTitulo: 'Title (A–Z)', oAutor: 'Author (A–Z)',
      nLibros: '{n} books', unLibro: '1 book', nVenta: '{n} available', nPronto: '{n} coming soon',
      publicado: 'Available', anunciado: 'Coming soon',
      verColeccion: 'See the collection', masN: '+{n} more', todasColecciones: 'All collections',
      planColeccion: 'Reading plan for this collection', repartida: 'The books of this collection are now in:',
      sinResultados: 'No book matches your search.',
      anterior: 'Previous', siguiente: 'Next', libroAnterior: 'Previous book', libroSiguiente: 'Next book',
      posicion: '{i} of {n}', cerrarFicha: 'Close', verFicha: 'See details',
      cTapa: 'Cover', cTitulo: 'Title', cColeccion: 'Collection', ordenarPor: 'Sort by',
      planTodo: 'The whole catalog', planTiempo: 'In chronological order', gGeneral: 'For everything', gColeccion: 'By collection', gTema: 'By subject',
      etapa1: 'To begin', etapa2: 'To continue', etapa3: 'To go deeper', elegirPlan: 'Choose a plan', planDe: 'Reading plan',
      siglo: 'century', siglos: 'century', sigloCorto: 'c.', ac: 'BC',
      griego: 'Greek', latin: 'Latin', espanol: 'Spanish',
      eAc: 'Before Christ', e13: '1st to 3rd century', e45: '4th and 5th century', e610: '6th to 10th century', e1116: '11th to 16th century', e21: '21st century',
      tiempoIntro: 'A reading plan in the order the books were written, from the oldest to the newest. Each color is a collection, and each collection can be switched off.',
      encenderTodas: 'Switch all on', todasApagadas: 'All the collections are switched off.',
      cargando: 'Loading the books…'
    }
  };

  var EPOCAS = [
    { id: 'ac', clave: 'eAc', de: -9999, a: 0 },
    { id: '1-3', clave: 'e13', de: 1, a: 300 },
    { id: '4-5', clave: 'e45', de: 301, a: 500 },
    { id: '6-10', clave: 'e610', de: 501, a: 1000 },
    { id: '11-16', clave: 'e1116', de: 1001, a: 1600 },
    { id: '21', clave: 'e21', de: 2001, a: 9999 }
  ];
  var VISTAS = [
    { id: 'estantes', hash: '#estantes', clave: 'estantes', corto: 'estantes', icono: '<path d="M4 5v14M9 5v14M14 6l4 13M3 19h18"/>' },
    { id: 'lista', hash: '#lista', clave: 'lista', corto: 'lista', icono: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>' },
    { id: 'tiempo', hash: '#linea-del-tiempo', clave: 'tiempo', corto: 'tiempoCorto', icono: '<path d="M3 12h18M7 12V8M12 12V6M17 12V9"/><circle cx="7" cy="7" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="17" cy="8" r="1"/>' },
    { id: 'planes', hash: '#planes', clave: 'planes', corto: 'planesCorto', icono: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/>' }
  ];
  var BANDERA = {
    es: 'Recursos/Im%C3%A1genes/spain-flag-png-large.webp',
    en: 'Recursos/Im%C3%A1genes/united-states-of-america-flag-png-large.webp'
  };
  var ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.6" y1="10.5" x2="15.4" y2="6.5"></line><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"></line></svg>';
  var ICONO_BUSCAR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>';
  var ICONO_FILTROS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M4 7h16M7 12h10M10 17h4"></path></svg>';

  var TEL = window.matchMedia('(max-width: 760px)');
  var E = {
    vista: 'estantes', coleccion: null, plan: 'todo', ficha: null,
    q: '', autor: '', epoca: '', lengua: '', tema: '', estado: '', orden: 'coleccion', dir: 1,
    apagadas: {}
  };
  var L = [], COLS = [], porId = {}, idiomaDelModelo = null;
  var secuencia = [], disparador = null, entroPorDentro = false, tituloBase = null, primera = true;
  var ficha = null, hoja = null;

  function lang() {
    return (typeof currentLang !== 'undefined' && T[currentLang]) ? currentLang : 'es';
  }
  function dic() {
    var d = (typeof translations !== 'undefined') ? translations[lang()] : null;
    return d && d.topicPages && d.topicPages['del-autor'] ? d : null;
  }
  function d(ruta) {
    var v = dic().topicPages['del-autor'];
    ruta.split('.').forEach(function (k) { v = v && v[k]; });
    return v;
  }
  function t(k, vars) {
    var s = T[lang()][k];
    if (s === undefined && C.textosPrevistos) s = C.textosPrevistos[lang()][k];
    if (s === undefined) s = k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }
  function h(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function plano(html) {
    var caja = document.createElement('div');
    caja.innerHTML = html || '';
    return caja.textContent.replace(/\s+/g, ' ').trim();
  }
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function romano(n) {
    var r = '', tabla = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    tabla.forEach(function (p) { while (n >= p[0]) { r += p[1]; n -= p[0]; } });
    return r;
  }
  function ordinal(n) {
    var u = n % 10, dd = n % 100;
    return n + (u === 1 && dd !== 11 ? 'st' : u === 2 && dd !== 12 ? 'nd' : u === 3 && dd !== 13 ? 'rd' : 'th');
  }
  function sigloTexto(siglos, corto) {
    var ac = siglos[0] < 0, abs = siglos.map(Math.abs);
    if (lang() === 'en') {
      return abs.map(ordinal).join('–') + ' ' + (corto ? t('sigloCorto') : t('siglo')) + (ac ? ' ' + t('ac') : '');
    }
    var cab = corto ? t('sigloCorto') : (abs.length > 1 ? t('siglos') : t('siglo'));
    return cab + ' ' + abs.map(romano).join('–') + (ac ? ' ' + t('ac') : '');
  }
  function sigloDe(anio) {
    return anio < 0 ? -Math.ceil(-anio / 100) : Math.ceil(anio / 100);
  }
  function mini(src, ancho) {
    return src.replace(/([^/]+)\.jpe?g$/, 'mini/$1-' + ancho + '.webp');
  }

  function coleccionesActivas() {
    return C.colecciones.filter(function (c) { return c.reparto.indexOf(C.reparto) !== -1; });
  }
  function nombreCol(c) {
    if (C.reparto === 'nuevo' && c.nombreNuevo) return c.nombreNuevo[lang()];
    if (c.nombreClave) return d(c.nombreClave);
    return c.nombreNuevo ? c.nombreNuevo[lang()] : c.id;
  }
  function etiquetaCol(c) {
    if (C.reparto === 'nuevo' && c.nombreNuevo) return c.nombreNuevo[lang()];
    return (c.etiquetaClave && d(c.etiquetaClave)) || nombreCol(c);
  }
  function lineaCol(c) {
    if (c.lineaClave && d(c.lineaClave)) return { html: d(c.lineaClave) };
    var b = C.lineasNuevas && C.lineasNuevas[c.id];
    return b ? { html: h(b[lang()]) } : null;
  }
  function colPorId(id) {
    return C.colecciones.filter(function (c) { return c.id === id; })[0] || null;
  }
  function temaNombre(id) {
    var x = C.temas.filter(function (z) { return z.id === id; })[0];
    return x ? x.nombre[lang()] : id;
  }

  function armarModelo() {
    idiomaDelModelo = lang();
    var idioma = lang();
    L = C.libros.map(function (r) {
      var s = r.clave ? d(r.clave) : null;
      var tx = r.texto ? r.texto[idioma] : null;
      var b = { r: r, s: s, id: r.id };
      b.col = C.reparto === 'nuevo' ? (r.coleccionNueva || r.coleccion) : (r.coleccion || r.coleccionNueva);
      b.colOtra = C.reparto === 'nuevo' ? r.coleccion : r.coleccionNueva;
      if (s) {
        var partes = String(s.title || '').split(/<span/);
        b.titulo = plano(partes[0]);
        b.subtitulo = partes.length > 1 ? plano('<span' + partes.slice(1).join('<span')) : '';
        b.tituloHtml = s.title;
        b.autor = r.autor || (r.autorClave ? d(r.autorClave) : s.author) || '';
        b.escrito = s.written || sigloTexto(r.siglo, false);
        b.paginas = parseInt(s.factPages, 10) || null;
        b.tapa = s.coverSrc;
        b.tapaAlt = s.coverAlt || b.titulo;
        b.lomo = s.spineSrc || null;
        b.compraUrl = s.buyUrl || (r.compra && (r.compra[idioma] || r.compra.es)) || null;
        b.estado = b.compraUrl ? 'publicado' : 'anunciado';
        b.resumen = plano(String(s.desc || '').split('</p>')[0]);
      } else {
        b.titulo = tx.titulo;
        b.subtitulo = tx.subtitulo || '';
        b.tituloHtml = h(tx.titulo) + (b.subtitulo ? '<span class="rec-book-subtitle">' + h(b.subtitulo) + '</span>' : '');
        b.autor = tx.autor;
        b.escrito = sigloTexto(r.siglo, false);
        b.paginas = r.paginas || null;
        b.tapa = r.tapa ? 'Recursos/Im%C3%A1genes/mini/' + r.tapa + '-700.webp' : null;
        b.tapaAlt = t('tapaProvisoria') + ' ' + tx.titulo;
        b.lomo = null;
        b.compraUrl = null;
        b.estado = r.estado || 'previsto';
        b.resumen = tx.nota;
      }
      b.lanzamiento = (r.numero === undefined ? -100 : r.numero) + (r.orden || 0) / 100;
      b.temasTexto = (r.temas || []).map(temaNombre);
      b.lenguaTexto = (r.lengua || []).map(function (x) { return t(x); }).join(' / ');
      b.autorNorm = norm(b.autor);
      return b;
    });
    porId = {};
    L.forEach(function (b) { porId[b.id] = b; });
    COLS = coleccionesActivas();
    L.forEach(function (b) {
      var c = colPorId(b.col);
      b.colNombre = c ? nombreCol(c) : '';
      b.colIndice = COLS.indexOf(c);
      b.busca = norm([b.titulo, b.subtitulo, b.autor, b.colNombre, b.temasTexto.join(' '), b.escrito, b.lenguaTexto].join(' '));
    });
  }

  function colEsActiva(id) {
    return COLS.some(function (c) { return c.id === id; });
  }
  function coleccionValida(id) {
    return colEsActiva(id) || (C.reparto === 'nuevo' && L.some(function (b) { return b.colOtra === id; }));
  }
  function hayFiltros() {
    return !!(E.q || E.autor || E.epoca || E.lengua || E.tema || E.estado);
  }
  function cuantosFiltros() {
    return [E.autor, E.epoca, E.lengua, E.tema, E.estado].filter(Boolean).length;
  }
  function pasa(b, sinColeccion) {
    if (!sinColeccion && E.coleccion) {
      if (colEsActiva(E.coleccion) ? b.col !== E.coleccion : b.colOtra !== E.coleccion) return false;
    }
    if (E.q && norm(E.q).split(/\s+/).some(function (p) { return b.busca.indexOf(p) === -1; })) return false;
    if (E.autor && b.autorNorm !== E.autor) return false;
    if (E.lengua && b.r.lengua.indexOf(E.lengua) === -1) return false;
    if (E.tema && (b.r.temas || []).indexOf(E.tema) === -1) return false;
    if (E.estado && b.estado !== E.estado) return false;
    if (E.epoca) {
      var ep = EPOCAS.filter(function (x) { return x.id === E.epoca; })[0];
      if (ep && (b.r.anio < ep.de || b.r.anio > ep.a)) return false;
    }
    return true;
  }
  function comparar(criterio, dir) {
    var col = new Intl.Collator(lang(), { sensitivity: 'base', numeric: true });
    var base = function (a, b) { return (a.colIndice - b.colIndice) || (a.lanzamiento - b.lanzamiento); };
    var f = {
      coleccion: base,
      lanzamiento: function (a, b) { return a.lanzamiento - b.lanzamiento; },
      nuevos: function (a, b) { return b.lanzamiento - a.lanzamiento; },
      escrito: function (a, b) { return (a.r.anio - b.r.anio) || base(a, b); },
      titulo: function (a, b) { return col.compare(a.titulo, b.titulo); },
      autor: function (a, b) { return col.compare(a.autor, b.autor) || col.compare(a.titulo, b.titulo); },
      paginas: function (a, b) { return ((a.paginas || 99999) - (b.paginas || 99999)) || base(a, b); }
    }[criterio] || base;
    return function (a, b) { return dir * f(a, b); };
  }
  function visibles() {
    if (E.vista === 'tiempo') {
      return L.filter(function (b) { return !E.apagadas[b.col] && pasa(b, true); }).sort(comparar('escrito', 1));
    }
    return L.filter(function (b) { return pasa(b); }).sort(comparar(E.orden, E.dir));
  }
  function ordenDePlan(a, b) {
    var pa = a.col === 'autoria-propia' ? 0 : 1, pb = b.col === 'autoria-propia' ? 0 : 1;
    return ((a.r.nivel || 2) - (b.r.nivel || 2)) || (pa - pb) || ((a.paginas || 99999) - (b.paginas || 99999)) || (a.lanzamiento - b.lanzamiento);
  }

  function resumenCuenta(lista) {
    var n = lista.length, partes = [n === 1 ? t('unLibro') : t('nLibros', { n: n })];
    var venta = lista.filter(function (b) { return b.estado === 'publicado'; }).length;
    var pronto = lista.filter(function (b) { return b.estado === 'anunciado'; }).length;
    var prev = lista.filter(function (b) { return b.estado === 'previsto'; }).length;
    if (venta) partes.push(t('nVenta', { n: venta }));
    if (pronto) partes.push(t('nPronto', { n: pronto }));
    if (prev) partes.push(t('nPrevisto', { n: prev }));
    return partes.join(' · ');
  }
  function estadoTexto(b) {
    return t(b.estado);
  }

  function tapaImg(b, ancho, clase) {
    var r = b.r, alto = Math.round(ancho * (r.tapaAlto || 1050) / 700);
    if (b.s) {
      return '<img class="' + clase + '" src="' + h(mini(b.tapa, ancho)) + '" data-g="' + h(b.tapa) + '" alt="' + h(b.tapaAlt) +
        '" width="' + ancho + '" height="' + alto + '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=this.dataset.g">';
    }
    var c = colPorId(b.col);
    var estilo = c && c.color ? ' style="--lb-c:' + h(c.color) + '"' : '';
    var foto = r.tapa ? '<img src="Recursos/Im%C3%A1genes/mini/' + h(r.tapa) + '-' + (ancho > 360 ? 700 : ancho) + '.webp" alt="" width="' + ancho + '" height="' + alto + '" loading="lazy" decoding="async">' : '';
    return '<span class="lb-prov ' + clase + (r.tapa ? ' lb-prov--img' : '') + (r.tapaClara ? ' lb-prov--clara' : '') + '"' + estilo +
      ' role="img" aria-label="' + h(b.tapaAlt) + '">' + foto +
      '<span class="lb-prov-t" aria-hidden="true">' + h(b.titulo) + '</span><span class="lb-prov-a" aria-hidden="true">' + h(b.autor) + '</span></span>';
  }
  function pastilla(b) {
    return '<span class="lb-estado lb-estado--' + b.estado + '">' + h(estadoTexto(b)) + '</span>';
  }
  function tapaHTML(b, dato) {
    return '<li class="lb-tapa-li"><a class="lb-tapa" href="#' + b.id + '" data-libro="' + b.id + '">' +
      '<span class="lb-tapa-marco">' + tapaImg(b, 360, 'lb-tapa-img') + '</span>' +
      '<span class="lb-tapa-titulo">' + h(b.titulo) + '</span>' +
      (b.autor ? '<span class="lb-tapa-autor">' + h(b.autor) + '</span>' : '') +
      (dato ? '<span class="lb-tapa-dato">' + h(dato) + '</span>' : '') +
      pastilla(b) + '</a></li>';
  }
  function compraHTML(b, clase) {
    if (b.estado === 'publicado') {
      return '<a class="lb-comprar ' + (clase || '') + '" href="' + h(b.compraUrl) + '" target="_blank" rel="noopener">' +
        (b.s.buyLabel || d('sec4.buyLabel')) + '</a>';
    }
    if (b.estado === 'anunciado') return '<span class="lb-pronto ' + (clase || '') + '">' + d('sec4b.soonLabel') + '</span>';
    return '<span class="lb-pronto lb-pronto--previsto ' + (clase || '') + '">' + h(t('previsto')) + '</span>';
  }
  function destacadoHTML(b) {
    return '<li class="lb-dest">' +
      '<a class="lb-dest-tapa" href="#' + b.id + '" data-libro="' + b.id + '" tabindex="-1" aria-hidden="true">' + tapaImg(b, 360, 'lb-tapa-img') + '</a>' +
      '<div class="lb-dest-texto">' +
      (b.r.insignia ? '<p class="lb-insignia">' + d(b.r.insignia) + '</p>' : '') +
      '<h3 class="lb-dest-titulo"><a href="#' + b.id + '" data-libro="' + b.id + '">' + h(b.titulo) + '</a></h3>' +
      (b.subtitulo ? '<p class="lb-dest-sub">' + h(b.subtitulo) + '</p>' : '') +
      (b.autor ? '<p class="lb-dest-autor">' + h(b.autor) + '</p>' : '') +
      '<p class="lb-dest-resumen">' + h(b.resumen) + '</p>' +
      '<div class="lb-dest-acciones">' + compraHTML(b) +
      '<a class="lb-enlace" href="#' + b.id + '" data-libro="' + b.id + '" aria-label="' + h(t('verFicha') + ': ' + b.titulo) + '">' + h(t('verFicha')) + '</a></div>' +
      '</div></li>';
  }
  function renglonHTML(b, dato, numero) {
    return '<li class="lb-renglon-li"><a class="lb-renglon" href="#' + b.id + '" data-libro="' + b.id + '">' +
      (numero ? '<span class="lb-r-num" aria-hidden="true">' + numero + '</span>' : '') +
      '<span class="lb-r-tapa">' + tapaImg(b, 120, 'lb-r-img') + '</span>' +
      '<span class="lb-r-titulo">' + h(b.titulo) + '</span>' +
      '<span class="lb-r-autor">' + h([b.autor, dato].filter(Boolean).join(' · ')) + '</span>' +
      pastilla(b) + '</a></li>';
  }

  function estanteHTML(id, nombre, enlace, lista, modo, dato) {
    var cuerpo;
    if (modo === 'destacados') cuerpo = '<ul class="lb-destacados">' + lista.map(destacadoHTML).join('') + '</ul>';
    else if (modo === 'renglones') cuerpo = '<ul class="lb-renglones lb-renglones--dos">' + lista.map(function (b) { return renglonHTML(b, b.escrito); }).join('') + '</ul>';
    else cuerpo = '<ul class="lb-tapas' + (modo === 'fila' ? ' lb-tapas--fila' : '') + '"' + (enlace ? ' data-mas="' + enlace + '"' : '') + '>' +
      lista.map(function (b) { return tapaHTML(b, dato ? b.escrito : ''); }).join('') + '</ul>';
    return '<section class="lb-estante" aria-labelledby="lb-e-' + id + '">' +
      '<div class="lb-estante-cab"><h2 class="lb-estante-nombre" id="lb-e-' + id + '">' +
      (enlace ? '<a href="' + enlace + '">' + nombre + '</a>' : nombre) + '</h2>' +
      '<p class="lb-estante-dato">' + h(resumenCuenta(lista)) + '</p>' +
      (enlace ? '<a class="lb-enlace lb-estante-ver" href="' + enlace + '" aria-label="' + h(t('verColeccion')) + ': ' + h(plano(nombre)) + '">' + h(t('verColeccion')) + '</a>' : '') +
      '</div>' + cuerpo + '</section>';
  }
  function vacioHTML() {
    return '<div class="lb-vacio"><p>' + h(t('sinResultados')) + '</p>' +
      (hayFiltros() ? '<button type="button" class="lb-boton" data-accion="quitar">' + h(t('quitar')) + '</button>' : '') + '</div>';
  }

  function cabColeccionHTML(lista) {
    var c = colPorId(E.coleccion);
    if (!c) return '';
    var activa = colEsActiva(c.id), linea = activa ? lineaCol(c) : null;
    var destinos = '';
    if (!activa) {
      var ids = [];
      lista.forEach(function (b) { if (ids.indexOf(b.col) === -1) ids.push(b.col); });
      destinos = '<p class="lb-col-linea">' + h(t('repartida')) + ' ' + ids.map(function (id) {
        return '<a class="lb-enlace" href="#coleccion-' + id + '">' + nombreCol(colPorId(id)) + '</a>';
      }).join(' · ') + '</p>';
    }
    var todos = L.filter(function (b) { return activa ? b.col === c.id : b.colOtra === c.id; });
    return '<div class="lb-col">' +
      '<a class="lb-enlace lb-col-volver" href="#estantes">← ' + h(t('todasColecciones')) + '</a>' +
      '<h2 class="lb-col-nombre" id="lb-col-nombre" tabindex="-1">' + nombreCol(c) + '</h2>' +
      '<p class="lb-col-dato">' + h(resumenCuenta(todos)) + '</p>' +
      (linea ? '<p class="lb-col-linea">' + linea.html + '</p>' : '') +
      destinos +
      '<div class="lb-col-acciones">' +
      '<button type="button" class="lb-compartir" data-accion="compartir-coleccion" data-foco="compartir-coleccion">' + ICONO_COMPARTIR + '<span class="share-label">' +
      h(textoCompartir(c.compartirClave || 'collection')) + '</span></button>' +
      (activa && todos.length > 1 ? '<a class="lb-enlace" href="#plan-coleccion-' + c.id + '">' + h(t('planColeccion')) + ' →</a>' : '') +
      '</div></div>';
  }
  function textoCompartir(clave) {
    var dd = dic();
    return (dd && dd.share && dd.share[clave]) || clave;
  }

  function vistaEstantes(lista) {
    if (!lista.length) return vacioHTML();
    if (E.coleccion) {
      var cuerpo = lista.length <= 3 && !TEL.matches || lista.length <= 2
        ? '<ul class="lb-destacados lb-destacados--ancho">' + lista.map(destacadoHTML).join('') + '</ul>'
        : '<ul class="lb-tapas lb-tapas--grilla">' + lista.map(function (b) { return tapaHTML(b); }).join('') + '</ul>';
      return cuerpo;
    }
    var recortar = lista.length > 24;
    return COLS.map(function (c) {
      var suyos = lista.filter(function (b) { return b.col === c.id; });
      if (!suyos.length) return '';
      var modo = suyos.length <= 2 ? 'destacados' : (recortar ? 'fila' : 'tapas');
      return estanteHTML(c.id, nombreCol(c), '#coleccion-' + c.id, suyos, modo);
    }).join('');
  }

  function colorPunto(c) {
    return (c && (c.punto || c.color)) || '#6b5a50';
  }
  function llavesHTML() {
    var hay = COLS.filter(function (c) { return L.some(function (b) { return b.col === c.id; }); });
    var alguna = hay.some(function (c) { return E.apagadas[c.id]; });
    return '<div class="lb-llaves" role="group" aria-label="' + h(t('colecciones')) + '">' + hay.map(function (c) {
      var n = L.filter(function (b) { return b.col === c.id; }).length;
      return '<button type="button" class="lb-llave" data-accion="apagar" data-col="' + c.id + '" data-foco="llave-' + c.id + '" aria-pressed="' + !E.apagadas[c.id] +
        '" style="--lb-p:' + h(colorPunto(c)) + '"><span class="lb-llave-punto" aria-hidden="true"></span><span>' + nombreCol(c) + '</span> <span class="lb-chip-n">' + n + '</span></button>';
    }).join('') + (alguna ? '<button type="button" class="lb-enlace lb-llave-todas" data-accion="encender-todas">' + h(t('encenderTodas')) + '</button>' : '') + '</div>';
  }
  function hitoHTML(b, numero, siglo) {
    var fecha = norm(b.escrito) === norm(siglo) ? '' : b.escrito;
    return '<li class="lb-hito" style="--lb-p:' + h(colorPunto(colPorId(b.col))) + '"><a class="lb-hito-a" href="#' + b.id + '" data-libro="' + b.id + '">' +
      '<span class="lb-hito-fecha">' + h(fecha) + '</span>' +
      '<span class="lb-hito-punto" aria-hidden="true">' + numero + '</span>' +
      '<span class="lb-hito-tapa">' + tapaImg(b, 120, 'lb-r-img') + '</span>' +
      '<span class="lb-hito-texto"><span class="lb-hito-titulo">' + h(b.titulo) + '</span>' +
      '<span class="lb-hito-autor">' + (b.autor ? h(b.autor) + '\u00a0· ' : '') + (fecha ? '<span class="lb-hito-fecha-tel">' + h(fecha) + '\u00a0· </span>' : '') + '<span class="lb-hito-col">' + h(plano(b.colNombre)) + '</span></span>' +
      '<span class="lb-hito-resumen">' + h(b.resumen) + '</span></span>' +
      pastilla(b) + '</a></li>';
  }
  function vistaTiempo(lista) {
    var cab = '<p class="lb-tiempo-intro">' + h(t('tiempoIntro')) + '</p>' + llavesHTML();
    if (!lista.length) {
      var apagadas = COLS.every(function (c) { return E.apagadas[c.id] || !L.some(function (b) { return b.col === c.id; }); });
      return cab + (apagadas ? '<div class="lb-vacio"><p>' + h(t('todasApagadas')) + '</p></div>' : vacioHTML());
    }
    var grupos = [], actual = null, numero = 0;
    lista.forEach(function (b) {
      var s = sigloDe(b.r.anio);
      if (!actual || actual.s !== s) { actual = { s: s, libros: [] }; grupos.push(actual); }
      actual.libros.push(b);
    });
    return cab + '<div class="lb-tiempo">' + grupos.map(function (g) {
      var nombre = sigloTexto([g.s], false), id = 'lb-e-s' + g.s;
      return '<section class="lb-siglo" aria-labelledby="' + id + '"><h2 class="lb-siglo-nombre" id="' + id + '">' + h(nombre) + '</h2>' +
        '<ol class="lb-hitos" start="' + (numero + 1) + '">' + g.libros.map(function (b) { return hitoHTML(b, ++numero, nombre); }).join('') + '</ol></section>';
    }).join('') + '</div>';
  }

  var COLUMNAS = [
    { id: 'titulo', clave: 'cTitulo' }, { id: 'autor', clave: 'autor' }, { id: 'escrito', clave: 'epoca' },
    { id: 'coleccion', clave: 'cColeccion' }, { id: 'tema', clave: 'tema', fija: true }, { id: 'paginas', clave: null }
  ];
  function vistaLista(lista) {
    if (!lista.length) return vacioHTML();
    if (TEL.matches) {
      var grupos = COLS.map(function (c) {
        return { c: c, libros: lista.filter(function (b) { return b.col === c.id; }) };
      }).filter(function (g) { return g.libros.length; });
      var abrir = hayFiltros() || !!E.coleccion || grupos.length === 1 || lista.length <= 14;
      return '<div class="lb-plegados">' + grupos.map(function (g) {
        return '<details class="lb-plegado"' + (abrir ? ' open' : '') + '><summary><span class="lb-plegado-nombre">' + nombreCol(g.c) +
          '</span><span class="lb-plegado-n">' + g.libros.length + '</span></summary><ul class="lb-renglones">' +
          g.libros.map(function (b) { return renglonHTML(b, b.escrito); }).join('') + '</ul></details>';
      }).join('') + '</div>';
    }
    var cab = '<th scope="col" class="lb-t-tapa"><span class="lb-oculto">' + h(t('cTapa')) + '</span></th>' + COLUMNAS.map(function (c) {
      var nombre = c.clave ? t(c.clave) : d('sec4.factPagesLabel');
      if (c.fija) return '<th scope="col">' + h(nombre) + '</th>';
      var activa = E.orden === c.id, sentido = activa ? (E.dir === 1 ? 'ascending' : 'descending') : 'none';
      return '<th scope="col" aria-sort="' + sentido + '"' + (c.id === 'paginas' ? ' class="lb-t-num"' : '') + '><button type="button" class="lb-t-orden" data-orden="' + c.id +
        '" data-foco="orden-' + c.id + '" title="' + h(t('ordenarPor') + ' ' + nombre.toLowerCase()) + '">' + h(nombre) +
        '<span class="lb-t-flecha" aria-hidden="true">' + (activa ? (E.dir === 1 ? '▲' : '▼') : '') + '</span></button></th>';
    }).join('') + '<th scope="col">' + h(t('estado')) + '</th>';
    var filas = lista.map(function (b) {
      return '<tr data-libro="' + b.id + '">' +
        '<td class="lb-t-tapa">' + tapaImg(b, 120, 'lb-r-img') + '</td>' +
        '<th scope="row" class="lb-t-titulo"><a href="#' + b.id + '" data-libro="' + b.id + '">' + h(b.titulo) + '</a>' +
        (b.subtitulo ? '<span class="lb-t-sub">' + h(b.subtitulo) + '</span>' : '') + '</th>' +
        '<td>' + h(b.autor) + '</td><td class="lb-t-epoca">' + h(b.escrito) + '</td><td>' + b.colNombre + '</td>' +
        '<td>' + h(b.temasTexto.join(', ')) + '</td><td class="lb-t-num">' + (b.paginas || '—') + '</td><td>' + pastilla(b) + '</td></tr>';
    }).join('');
    return '<div class="lb-tabla-caja"><table class="lb-tabla"><thead><tr>' + cab + '</tr></thead><tbody>' + filas + '</tbody></table></div>';
  }

  function planes() {
    var grupos = [{ clave: 'gGeneral', planes: [] }, { clave: 'gColeccion', planes: [] }, { clave: 'gTema', planes: [] }];
    var todos = L.slice().sort(ordenDePlan);
    var etapas = [1, 2, 3].map(function (n) {
      return { nombre: t('etapa' + n), libros: todos.filter(function (b) { return (b.r.nivel || 2) === n; }) };
    }).filter(function (e) { return e.libros.length; });
    grupos[0].planes.push({ id: 'todo', nombre: t('planTodo'), etapas: etapas, n: todos.length });
    grupos[0].planes.push({ id: 'tiempo', nombre: t('planTiempo'), etapas: [], n: todos.length });
    var enEtapas = function (lista) {
      if (lista.length <= 6) return [{ nombre: '', libros: lista }];
      return [1, 2, 3].map(function (n) {
        return { nombre: t('etapa' + n), libros: lista.filter(function (b) { return (b.r.nivel || 2) === n; }) };
      }).filter(function (e) { return e.libros.length; });
    };
    COLS.forEach(function (c) {
      var suyos = todos.filter(function (b) { return b.col === c.id; });
      if (suyos.length > 1) grupos[1].planes.push({ id: 'coleccion-' + c.id, nombre: plano(nombreCol(c)), etapas: enEtapas(suyos), n: suyos.length });
    });
    C.temas.forEach(function (x) {
      var suyos = todos.filter(function (b) { return (b.r.temas || []).indexOf(x.id) !== -1; });
      if (suyos.length > 1) grupos[2].planes.push({ id: 'tema-' + x.id, nombre: x.nombre[lang()], etapas: enEtapas(suyos), n: suyos.length });
    });
    return grupos.filter(function (g) { return g.planes.length; });
  }
  function planActual(grupos) {
    var hallado = null;
    grupos.forEach(function (g) { g.planes.forEach(function (p) { if (p.id === E.plan) hallado = p; }); });
    return hallado || grupos[0].planes[0];
  }
  function vistaPlanes() {
    var grupos = planes(), plan = planActual(grupos);
    var indice = '<nav class="lb-planes-indice" aria-label="' + h(t('planes')) + '">' + grupos.map(function (g) {
      return '<p class="lb-planes-grupo">' + h(t(g.clave)) + '</p><ul>' + g.planes.map(function (p) {
        return '<li><a href="#plan-' + p.id + '"' + (p.id === plan.id ? ' aria-current="true"' : '') + '><span>' + h(p.nombre) + '</span><span class="lb-plegado-n">' + p.n + '</span></a></li>';
      }).join('') + '</ul>';
    }).join('') + '</nav>';
    var selector = '<label class="lb-campo lb-planes-selector"><span>' + h(t('elegirPlan')) + '</span><select data-accion="plan" data-foco="plan">' + grupos.map(function (g) {
      return '<optgroup label="' + h(t(g.clave)) + '">' + g.planes.map(function (p) {
        return '<option value="' + p.id + '"' + (p.id === plan.id ? ' selected' : '') + '>' + h(p.nombre) + ' (' + p.n + ')</option>';
      }).join('') + '</optgroup>';
    }).join('') + '</select></label>';
    var numero = 0, todosLosDelPlan = [];
    plan.etapas.forEach(function (e) { todosLosDelPlan = todosLosDelPlan.concat(e.libros); });
    var plegar = TEL.matches && plan.n > 14 && plan.etapas.length > 1;
    var cuerpo = plan.etapas.map(function (e, i) {
      var lista = '<ol class="lb-renglones lb-pasos" start="' + (numero + 1) + '">' + e.libros.map(function (b) {
        numero += 1;
        return renglonHTML(b, b.paginas ? b.paginas + ' ' + plano(d('sec4.factPagesLabel')).toLowerCase() : '', numero);
      }).join('') + '</ol>';
      if (!e.nombre) return lista;
      var cab = '<span class="lb-plegado-nombre">' + h(e.nombre) + '</span><span class="lb-plegado-n">' + e.libros.length + '</span>';
      return plegar
        ? '<details class="lb-plegado"' + (i === 0 ? ' open' : '') + '><summary>' + cab + '</summary>' + lista + '</details>'
        : '<section class="lb-etapa"><h3 class="lb-etapa-nombre">' + cab + '</h3>' + lista + '</section>';
    }).join('');
    return '<div class="lb-planes">' + indice + '<div class="lb-plan">' + selector +
      '<p class="lb-plan-sobre">' + h(t('planDe')) + '</p><h2 class="lb-plan-nombre" id="lb-plan-nombre" tabindex="-1">' + h(plan.nombre) + '</h2>' +
      '<p class="lb-col-dato">' + h(resumenCuenta(todosLosDelPlan)) + '</p>' + cuerpo + '</div></div>';
  }

  function opciones(lista, valor, primeraOpcion) {
    return '<option value="">' + h(primeraOpcion) + '</option>' + lista.map(function (o) {
      return '<option value="' + h(o[0]) + '"' + (o[0] === valor ? ' selected' : '') + '>' + h(o[1]) + '</option>';
    }).join('');
  }
  function filtrosHTML(prefijo) {
    var col = new Intl.Collator(lang(), { sensitivity: 'base' });
    var autores = {}, lenguas = {}, temas = {}, estados = {};
    L.forEach(function (b) {
      if (b.autor) autores[b.autorNorm] = b.autor;
      b.r.lengua.forEach(function (x) { lenguas[x] = true; });
      (b.r.temas || []).forEach(function (x) { temas[x] = true; });
      estados[b.estado] = true;
    });
    var campo = function (id, etiqueta, contenido) {
      return '<label class="lb-campo"><span>' + h(etiqueta) + '</span><select data-filtro="' + id + '" data-foco="' + prefijo + id + '">' + contenido + '</select></label>';
    };
    var listaAutores = Object.keys(autores).map(function (k) { return [k, autores[k]]; }).sort(function (a, b) { return col.compare(a[1], b[1]); });
    var listaEpocas = EPOCAS.filter(function (ep) { return L.some(function (b) { return b.r.anio >= ep.de && b.r.anio <= ep.a; }); }).map(function (ep) { return [ep.id, t(ep.clave)]; });
    var listaLenguas = ['griego', 'latin', 'espanol'].filter(function (x) { return lenguas[x]; }).map(function (x) { return [x, t(x)]; });
    var listaTemas = C.temas.filter(function (x) { return temas[x.id]; }).map(function (x) { return [x.id, x.nombre[lang()]]; });
    var listaEstados = ['publicado', 'anunciado', 'previsto'].filter(function (x) { return estados[x]; }).map(function (x) { return [x, t(x)]; });
    var orden = [['coleccion', t('oColeccion')], ['lanzamiento', d('sort.launch')], ['nuevos', d('sort.newest')], ['escrito', d('sort.written')], ['titulo', t('oTitulo')], ['autor', t('oAutor')]];
    return campo('tema', t('tema'), opciones(listaTemas, E.tema, t('todosTemas'))) +
      campo('autor', t('autor'), opciones(listaAutores, E.autor, t('todosAutores'))) +
      campo('epoca', t('epoca'), opciones(listaEpocas, E.epoca, t('todasEpocas'))) +
      campo('lengua', t('lengua'), opciones(listaLenguas, E.lengua, t('todasLenguas'))) +
      campo('estado', t('estado'), opciones(listaEstados, E.estado, t('todosEstados'))) +
      '<label class="lb-campo lb-campo--orden"><span>' + h(d('sort.label')) + '</span><select data-filtro="orden" data-foco="' + prefijo + 'orden">' +
      orden.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === E.orden && E.dir === 1 ? ' selected' : '') + '>' + h(o[1]) + '</option>'; }).join('') +
      (['paginas'].indexOf(E.orden) !== -1 || E.dir === -1 ? '<option value="" selected>' + h(plano(d('sort.label'))) + '…</option>' : '') +
      '</select></label>';
  }
  function chipsHTML() {
    var todos = (dic().topics && dic().topics.filter && dic().topics.filter.all) || t('todos');
    return '<a href="#estantes" data-chip=""' + (!E.coleccion ? ' aria-current="true"' : '') + '>' + todos + '</a>' + COLS.map(function (c) {
      var n = L.filter(function (b) { return b.col === c.id; }).length;
      return '<a href="#coleccion-' + c.id + '" data-chip="' + c.id + '"' + (E.coleccion === c.id ? ' aria-current="true"' : '') + '>' + nombreCol(c) +
        ' <span class="lb-chip-n">' + n + '</span></a>';
    }).join('');
  }
  function pintarBarra() {
    var barra = raiz.querySelector('.lb-barra');
    barra.innerHTML =
      '<div class="lb-fija"><nav class="lb-vistas" aria-label="' + h(t('vistas')) + '">' + VISTAS.map(function (v) {
        return '<a href="' + v.hash + '" data-vista="' + v.id + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + v.icono + '</svg>' +
          '<span class="lb-v-largo">' + h(t(v.clave)) + '</span><span class="lb-v-corto" aria-hidden="true">' + h(t(v.corto)) + '</span></a>';
      }).join('') + '</nav>' +
      '<label class="lb-buscar"><span class="lb-oculto">' + h(t('buscar')) + '</span>' + ICONO_BUSCAR +
      '<input type="search" id="lb-q" data-foco="q" autocomplete="off" enterkeyhint="search" placeholder="' + h(t('buscarPh')) + '" value="' + h(E.q) + '"></label>' +
      '<button type="button" class="lb-boton lb-abrir-filtros" data-accion="abrir-filtros" data-foco="abrir-filtros" aria-haspopup="dialog">' + ICONO_FILTROS +
      '<span>' + h(t('filtros')) + '</span><span class="lb-cuantos" hidden></span></button></div>' +
      '<div class="lb-filtros">' + filtrosHTML('f-') +
      '<button type="button" class="lb-enlace lb-quitar" data-accion="quitar" data-foco="quitar" hidden>' + h(t('quitar')) + '</button></div>' +
      '<div class="lb-chips" role="group" aria-label="' + h(t('colecciones')) + '">' + chipsHTML() + '</div>';
    marcarBarra();
  }
  function marcarBarra() {
    var barra = raiz.querySelector('.lb-barra');
    [].forEach.call(barra.querySelectorAll('[data-vista]'), function (a) {
      if (a.getAttribute('data-vista') === E.vista) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      if (a.getAttribute('data-vista') === 'estantes') a.setAttribute('href', E.coleccion ? '#coleccion-' + E.coleccion : '#estantes');
    });
    [].forEach.call(barra.querySelectorAll('[data-chip]'), function (a) {
      if ((a.getAttribute('data-chip') || null) === (E.vista === 'planes' ? '?' : E.coleccion)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    [].forEach.call(barra.querySelectorAll('.lb-filtros [data-filtro]'), function (s) {
      var k = s.getAttribute('data-filtro');
      if (k !== 'orden') s.value = E[k];
    });
    var n = cuantosFiltros(), cuantos = barra.querySelector('.lb-cuantos'), quitar = barra.querySelector('.lb-quitar');
    cuantos.hidden = !n;
    cuantos.textContent = n || '';
    quitar.hidden = !hayFiltros();
    raiz.classList.toggle('lb-en-planes', E.vista === 'planes');
    raiz.classList.toggle('lb-en-tiempo', E.vista === 'tiempo');
    var q = barra.querySelector('#lb-q');
    if (q && q.value !== E.q && document.activeElement !== q) q.value = E.q;
  }

  function recortarFilas() {
    [].forEach.call(raiz.querySelectorAll('.lb-tapas--fila'), function (ul) {
      var viejo = ul.querySelector('.lb-mas-li');
      if (viejo) viejo.remove();
      var items = [].slice.call(ul.children);
      items.forEach(function (li) { li.hidden = false; });
      var columnas = getComputedStyle(ul).gridTemplateColumns.split(' ').filter(Boolean).length;
      var caben = columnas * (TEL.matches ? 3 : 1);
      if (!columnas || items.length <= caben) return;
      var resto = items.length - (caben - 1);
      items.slice(caben - 1).forEach(function (li) { li.hidden = true; });
      var li = document.createElement('li');
      li.className = 'lb-mas-li';
      li.innerHTML = '<a class="lb-mas" href="' + ul.getAttribute('data-mas') + '"><span class="lb-mas-n">' + h(t('masN', { n: resto })) +
        '</span><span class="lb-mas-ver">' + h(t('verColeccion')) + ' →</span></a>';
      ul.appendChild(li);
    });
  }

  function pintarContenido() {
    var foco = document.activeElement && raiz.contains(document.activeElement) ? document.activeElement.getAttribute('data-foco') : null;
    var caja = raiz.querySelector('.lb-contenido'), cuenta = raiz.querySelector('.lb-cuenta');
    var lista = visibles(), html;
    if (E.vista === 'planes') {
      html = vistaPlanes();
      cuenta.textContent = '';
    } else {
      html = (E.coleccion ? cabColeccionHTML(lista) : '') +
        (E.vista === 'lista' ? vistaLista(lista) : E.vista === 'tiempo' ? vistaTiempo(lista) : vistaEstantes(lista));
      cuenta.textContent = E.coleccion && !hayFiltros() ? '' : resumenCuenta(lista);
    }
    caja.className = 'lb-contenido lb-contenido--' + E.vista + (E.coleccion ? ' lb-contenido--coleccion' : '');
    caja.innerHTML = html;
    recortarFilas();
    marcarBarra();
    if (foco) {
      var el = raiz.querySelector('[data-foco="' + foco + '"]');
      if (el && el !== document.activeElement) el.focus({ preventScroll: true });
    }
  }

  function secuenciaActual() {
    if (E.vista === 'planes') {
      var plan = planActual(planes()), ids = [];
      plan.etapas.forEach(function (e) { e.libros.forEach(function (b) { ids.push(b.id); }); });
      return ids;
    }
    var lista = visibles();
    if (E.vista === 'estantes' && !E.coleccion) lista = lista.slice().sort(function (a, b) { return (a.colIndice - b.colIndice) || comparar(E.orden, E.dir)(a, b); });
    return lista.map(function (b) { return b.id; });
  }

  function urlParaCompartir(tipo, id, conPuente) {
    var en = lang() === 'en';
    if (conPuente) return new URL('libro/' + (en ? 'en/' : '') + (tipo === 'coleccion' ? 'coleccion-' : '') + id + '.html', location.href).toString();
    var u = new URL(location.href);
    u.hash = (tipo === 'coleccion' ? 'coleccion-' : '') + id;
    return u.toString();
  }
  function compartir(btn, url, titulo) {
    var avisar = function () {
      var etiqueta = btn.querySelector('.share-label');
      if (!etiqueta || btn.getAttribute('data-avisando') === '1') return;
      var original = etiqueta.textContent;
      btn.setAttribute('data-avisando', '1');
      etiqueta.textContent = textoCompartir('copied');
      btn.classList.add('copiado');
      setTimeout(function () {
        etiqueta.textContent = original;
        btn.classList.remove('copiado');
        btn.setAttribute('data-avisando', '0');
      }, 2200);
    };
    var copiar = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(avisar, function () {});
        return;
      }
      var area = document.createElement('textarea');
      area.value = url;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      (btn.closest('dialog') || document.body).appendChild(area);
      area.select();
      var bien = false;
      try { bien = document.execCommand('copy'); } catch (_) {}
      area.remove();
      if (bien) avisar();
    };
    if (navigator.share) {
      navigator.share({ title: titulo, url: url }).catch(function (err) {
        if (!err || err.name !== 'AbortError') copiar();
      });
      return;
    }
    copiar();
  }

  function fichaHTML(b) {
    var r = b.r, s = b.s, c = colPorId(b.col), i = secuencia.indexOf(b.id);
    var ant = porId[secuencia[i - 1]], sig = porId[secuencia[i + 1]];
    var tapa;
    if (s) {
      var img = '<img class="lb-f-img" src="' + h(b.tapa) + '" srcset="' + h(mini(b.tapa, 360)) + ' 360w, ' + h(b.tapa) + ' 700w" sizes="(max-width: 760px) 170px, 280px" alt="' + h(b.tapaAlt) +
        '" width="700" height="' + (r.tapaAlto || 1050) + '" decoding="async" onerror="this.onerror=null;this.removeAttribute(\'srcset\')">';
      var libro = '<span class="lb-libro3d' + (b.lomo ? '' : ' lb-libro3d--plano') + '">' +
        (b.lomo ? '<img class="lb-lomo" src="' + h(b.lomo) + '" alt="" aria-hidden="true">' : '') + img + '</span>';
      tapa = b.estado === 'publicado'
        ? '<a class="lb-f-tapa" href="' + h(b.compraUrl) + '" target="_blank" rel="noopener" aria-label="' + h(plano(s.buyAria || b.titulo)) + '">' + libro + '</a>'
        : '<div class="lb-f-tapa">' + libro + '</div>';
    } else {
      tapa = '<div class="lb-f-tapa"><span class="lb-libro3d lb-libro3d--plano">' + tapaImg(b, 700, 'lb-f-img') + '</span></div>';
    }
    var cuerpo = '<p class="lb-f-coleccion"><a href="#coleccion-' + b.col + '">' + (c ? etiquetaCol(c) : '') + '</a></p>';
    var datos = '';
    var dato = function (dt, dd) { datos += '<div><dt>' + dt + '</dt><dd>' + dd + '</dd></div>'; };
    if (s) {
      if (r.insignia && d(r.insignia)) cuerpo += '<p class="lb-insignia">' + d(r.insignia) + '</p>';
      cuerpo += '<h2 class="lb-f-titulo" id="lb-f-titulo" tabindex="-1">' + s.title + '</h2>';
      if (s.edition) cuerpo += '<p class="lb-f-edicion">' + s.edition + '</p>';
      if (b.autor && !r.autor) cuerpo += '<p class="lb-f-autor">' + b.autor + '</p>';
      if (s.written) cuerpo += '<p class="lb-f-escrito"><span>' + d('sec4.factWrittenLabel') + '</span> <span>' + s.written + '</span></p>';
      if (s.epigraph) {
        cuerpo += '<blockquote class="lb-f-epigrafe"><p>' + s.epigraph + '</p>' +
          (s.epigraphAuthor || s.epigraphRef ? '<cite>' + (s.epigraphAuthor || s.epigraphRef) + '</cite>' : '') +
          (s.epigraphNote ? '<p class="lb-f-epigrafe-nota">' + s.epigraphNote + '</p>' : '') + '</blockquote>';
      }
      cuerpo += '<div class="lb-f-desc">' + (s.desc || '') + '</div>';
      if (s.close) cuerpo += '<p class="lb-f-cierre">' + s.close + '</p>';
      if (s.editions) dato(d('sec13.factEditionsLabel'), s.editions);
      else dato(d('sec4.factFormatsLabel'), s.factFormats || d('sec6.factFormats'));
      if (s.factPages) dato(s.factPagesLabel || d('sec4.factPagesLabel'), s.factPages);
      dato(d('sec4.factLangsLabel'), '<ul class="lb-f-idiomas">' + ['es', 'en'].map(function (codigo) {
        var nombre = '<img src="' + BANDERA[codigo] + '" alt="" width="20" height="14" loading="lazy"><span>' + d('sec4.langs.' + codigo) + '</span>';
        var url = r.compra && r.compra[codigo];
        if (url) return '<li><a href="' + h(url) + '" target="_blank" rel="noopener">' + nombre + '</a></li>';
        return '<li>' + nombre + (b.estado === 'publicado' ? ' <span>' + d('sec6.soon') + '</span>' : '') + '</li>';
      }).join('') + '</ul>');
    } else {
      cuerpo += '<h2 class="lb-f-titulo" id="lb-f-titulo" tabindex="-1">' + b.tituloHtml + '</h2>';
      cuerpo += '<p class="lb-f-autor">' + h(b.autor) + '</p>';
      cuerpo += '<p class="lb-f-escrito"><span>' + d('sec4.factWrittenLabel') + '</span> <span>' + h(b.escrito) + '</span></p>';
      cuerpo += '<div class="lb-f-desc"><p>' + h(b.resumen) + '</p></div>';
      if (b.paginas) dato(h(t('paginasEstimadas')), b.paginas);
    }
    dato(h(t('lengua')), h(b.lenguaTexto));
    if (b.temasTexto.length) dato(h(t('tema')), h(b.temasTexto.join(' · ')));
    cuerpo += '<dl class="lb-f-datos">' + datos + '</dl>';
    var flecha = function (otro, clase, clave, simbolo) {
      return '<button type="button" class="lb-f-nav ' + clase + '" data-accion="' + clase + '"' + (otro ? '' : ' disabled') +
        ' aria-label="' + h(t(clave) + (otro ? ': ' + otro.titulo : '')) + '"><span aria-hidden="true">' + simbolo + '</span><span class="lb-f-nav-texto">' + h(t(clase === 'lb-f-ant' ? 'anterior' : 'siguiente')) + '</span></button>';
    };
    return '<div class="lb-f-cab"><span class="lb-f-pos">' + (i !== -1 ? h(t('posicion', { i: i + 1, n: secuencia.length })) : '') + '</span>' +
      '<button type="button" class="lb-compartir lb-f-compartir" data-accion="compartir-libro" aria-label="' + h(textoCompartir('bookAria') + ': ' + b.titulo) + '">' + ICONO_COMPARTIR +
      '<span class="share-label">' + h(textoCompartir('book')) + '</span></button>' +
      '<button type="button" class="lb-f-cerrar" data-accion="cerrar-ficha" aria-label="' + h(t('cerrarFicha')) + '"><span aria-hidden="true">×</span></button></div>' +
      '<div class="lb-f-cuerpo"><div class="lb-f-lado">' + tapa + '</div><div class="lb-f-texto">' + cuerpo + '</div></div>' +
      '<div class="lb-f-pie">' +
      '<button type="button" class="lb-f-nav lb-f-cerrar-pie" data-accion="cerrar-ficha" aria-label="' + h(t('cerrarFicha')) + '"><span aria-hidden="true">×</span></button>' +
      flecha(ant, 'lb-f-ant', 'libroAnterior', '‹') +
      compraHTML(b, 'lb-f-comprar') +
      flecha(sig, 'lb-f-sig', 'libroSiguiente', '›') +
      '</div>';
  }
  function asegurarFicha() {
    if (ficha) return ficha;
    ficha = document.createElement('dialog');
    ficha.className = 'lb-ficha';
    ficha.id = 'lb-ficha';
    ficha.setAttribute('aria-labelledby', 'lb-f-titulo');
    document.body.appendChild(ficha);
    ficha.addEventListener('cancel', function (e) { e.preventDefault(); cerrarFicha(); });
    ficha.addEventListener('click', function (e) {
      if (e.target === ficha) { cerrarFicha(); return; }
      var accion = e.target.closest('[data-accion]');
      var enlace = e.target.closest('a[href^="#"]');
      if (enlace) { e.preventDefault(); salirA(enlace.getAttribute('href')); return; }
      if (!accion) return;
      var a = accion.getAttribute('data-accion');
      if (a === 'cerrar-ficha') cerrarFicha();
      else if (a === 'lb-f-ant') moverFicha(-1);
      else if (a === 'lb-f-sig') moverFicha(1);
      else if (a === 'compartir-libro') {
        var b = porId[E.ficha];
        compartir(accion, urlParaCompartir('libro', b.id, b.r.puente), b.titulo);
      }
    });
    ficha.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); moverFicha(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); moverFicha(1); }
    });
    return ficha;
  }
  function mostrarFicha(id, cambio) {
    var b = porId[id];
    if (!b) return false;
    asegurarFicha();
    if (!ficha.open || secuencia.indexOf(id) === -1) {
      secuencia = secuenciaActual();
      if (secuencia.indexOf(id) === -1) secuencia = L.slice().sort(comparar('coleccion', 1)).map(function (x) { return x.id; });
    }
    var teniaFoco = ficha.open && ficha.contains(document.activeElement) ? document.activeElement.getAttribute('data-accion') : null;
    ficha.innerHTML = fichaHTML(b);
    if (!ficha.open) {
      ficha.showModal();
      document.documentElement.classList.add('lb-con-ficha');
      ficha.querySelector('#lb-f-titulo').focus({ preventScroll: true });
    } else if (cambio) {
      var boton = teniaFoco && ficha.querySelector('[data-accion="' + teniaFoco + '"]:not([disabled])');
      (boton || ficha.querySelector('#lb-f-titulo')).focus({ preventScroll: true });
    }
    ficha.querySelector('.lb-f-cuerpo').scrollTop = 0;
    var texto = ficha.querySelector('.lb-f-texto');
    if (texto) texto.scrollTop = 0;
    if (tituloBase === null) tituloBase = document.title;
    document.title = b.titulo + ' | ' + ((dic() && dic().logo) || 'Fe y Razón');
    return true;
  }
  function ocultarFicha(cerrado) {
    if (!ficha || !ficha.open) return;
    ficha.close();
    document.documentElement.classList.remove('lb-con-ficha');
    if (tituloBase !== null) { document.title = tituloBase; tituloBase = null; }
    var tapa = cerrado ? raiz.querySelector('[data-libro="' + cerrado + '"]') : null;
    var vuelve = tapa && tapa.getClientRects().length ? tapa : (disparador && document.contains(disparador) ? disparador : null);
    if (vuelve) vuelve.focus({ preventScroll: true });
    disparador = null;
  }
  function hashBase() {
    if (E.vista === 'planes') return E.plan && E.plan !== 'todo' ? '#plan-' + E.plan : '#planes';
    if (E.coleccion && E.vista === 'estantes') return '#coleccion-' + E.coleccion;
    var v = VISTAS.filter(function (x) { return x.id === E.vista; })[0];
    return v ? v.hash : '#estantes';
  }
  function cerrarFicha() {
    if (entroPorDentro) { history.back(); return; }
    location.replace(hashBase());
  }
  function salirA(hash) {
    entroPorDentro = false;
    location.replace(hash);
  }
  function moverFicha(paso) {
    var i = secuencia.indexOf(E.ficha), otro = secuencia[i + paso];
    if (i === -1 || !otro) return;
    location.replace('#' + otro);
  }

  function abrirHoja() {
    if (!hoja) {
      hoja = document.createElement('dialog');
      hoja.className = 'lb-hoja';
      hoja.setAttribute('aria-labelledby', 'lb-hoja-titulo');
      document.body.appendChild(hoja);
      hoja.addEventListener('click', function (e) {
        if (e.target === hoja) { hoja.close(); return; }
        var a = e.target.closest('[data-accion]');
        if (!a) return;
        if (a.getAttribute('data-accion') === 'cerrar-hoja') hoja.close();
        if (a.getAttribute('data-accion') === 'quitar') { quitarFiltros(); pintarHoja(); }
      });
      hoja.addEventListener('change', function (e) { alCambiarFiltro(e); });
      hoja.addEventListener('close', function () {
        document.documentElement.classList.remove('lb-con-ficha');
        var b = raiz.querySelector('[data-accion="abrir-filtros"]');
        if (b) b.focus({ preventScroll: true });
      });
    }
    pintarHoja();
    hoja.showModal();
    document.documentElement.classList.add('lb-con-ficha');
  }
  function pintarHoja() {
    var n = visibles().length;
    hoja.innerHTML = '<div class="lb-hoja-cab"><h2 id="lb-hoja-titulo">' + h(t('filtros')) + '</h2>' +
      '<button type="button" class="lb-f-cerrar" data-accion="cerrar-hoja" aria-label="' + h(t('cerrar')) + '"><span aria-hidden="true">×</span></button></div>' +
      '<div class="lb-hoja-cuerpo lb-filtros">' + filtrosHTML('h-') + '</div>' +
      '<div class="lb-hoja-pie"><button type="button" class="lb-boton" data-accion="quitar"' + (cuantosFiltros() ? '' : ' disabled') + '>' + h(t('quitar')) + '</button>' +
      '<button type="button" class="lb-comprar" data-accion="cerrar-hoja">' + h(n === 1 ? t('ver1') : t('verN', { n: n })) + '</button></div>';
  }
  function quitarFiltros() {
    E.q = ''; E.autor = ''; E.epoca = ''; E.lengua = ''; E.tema = ''; E.estado = '';
    var q = raiz.querySelector('#lb-q');
    if (q) q.value = '';
    pintarContenido();
  }
  function alCambiarFiltro(e) {
    var s = e.target.closest('[data-filtro]');
    if (!s) return false;
    var k = s.getAttribute('data-filtro');
    if (k === 'orden') {
      if (!s.value) return true;
      E.orden = s.value; E.dir = 1;
    } else E[k] = s.value;
    if (E.vista === 'planes') { location.hash = '#lista'; return true; }
    pintarContenido();
    if (hoja && hoja.open && k !== 'orden') {
      var foco = s.getAttribute('data-foco');
      pintarHoja();
      var otra = hoja.querySelector('[data-foco="' + foco + '"]');
      if (otra) otra.focus({ preventScroll: true });
    }
    return true;
  }

  function leerHash() {
    var crudo = '';
    try { crudo = decodeURIComponent(location.hash.replace(/^#/, '')); } catch (_) { crudo = location.hash.replace(/^#/, ''); }
    return crudo;
  }
  function ruta(inicial) {
    var x = leerHash(), eraFicha = E.ficha;
    var antes = E.vista + '|' + E.coleccion + '|' + E.plan;
    E.ficha = null;
    if (porId[x]) {
      E.ficha = x;
    } else if (x.indexOf('coleccion-') === 0 && coleccionValida(x.slice(10))) {
      E.coleccion = x.slice(10);
      E.vista = 'estantes';
    } else if (x === 'linea-del-tiempo' || x === 'plan-tiempo') {
      E.vista = 'tiempo';
      E.coleccion = null;
    } else if (x.indexOf('plan-') === 0) {
      E.vista = 'planes';
      E.plan = x.slice(5);
    } else if (x === 'planes') {
      E.vista = 'planes';
      E.plan = 'todo';
    } else if (x === 'lista') {
      E.vista = 'lista';
    } else if (x === 'estantes' || x === '') {
      if (x === 'estantes' || !inicial) { E.vista = 'estantes'; E.coleccion = null; }
    } else if (!inicial) {
      return;
    }
    var cambio = antes !== E.vista + '|' + E.coleccion + '|' + E.plan;
    if (cambio || inicial) pintarContenido();
    if (E.ficha) {
      mostrarFicha(E.ficha, !!eraFicha);
    } else {
      ocultarFicha(eraFicha);
      entroPorDentro = false;
      if (cambio && !inicial) alCambiarDeVista();
      else if (inicial && x) alCambiarDeVista(true);
    }
  }
  function alCambiarDeVista(sinFoco) {
    var arriba = raiz.getBoundingClientRect().top;
    var cabecera = document.getElementById('header');
    var alto = cabecera ? cabecera.getBoundingClientRect().height : 0;
    if (arriba < alto - 4 || arriba > window.innerHeight * 0.6) {
      window.scrollTo({ top: Math.max(0, arriba + window.scrollY - alto - 8), behavior: 'auto' });
    }
    if (sinFoco) return;
    var titulo = raiz.querySelector('#lb-col-nombre, #lb-plan-nombre');
    if (titulo && E.vista !== 'planes' && E.coleccion) titulo.focus({ preventScroll: true });
  }

  function pintarTodo() {
    if (!dic()) return;
    armarModelo();
    if (!raiz.querySelector('.lb-barra')) {
      raiz.innerHTML = '<div class="lb-barra"></div><p class="lb-cuenta" role="status"></p><div class="lb-contenido"></div>';
    }
    pintarBarra();
    if (primera) {
      primera = false;
      var estatico = document.getElementById('lb-estatico');
      if (estatico) estatico.remove();
      window.FYRLibrosListo = true;
      document.documentElement.classList.remove('lb-sin-app');
      document.documentElement.classList.add('lb-listo');
      ruta(true);
    } else {
      pintarContenido();
      if (hoja && hoja.open) pintarHoja();
      if (E.ficha && ficha && ficha.open) {
        tituloBase = null;
        mostrarFicha(E.ficha, true);
      }
    }
  }

  var esperaBusqueda = null, esperaAncho = null;
  raiz.addEventListener('input', function (e) {
    if (e.target.id !== 'lb-q') return;
    clearTimeout(esperaBusqueda);
    esperaBusqueda = setTimeout(function () {
      E.q = e.target.value.trim();
      if (E.vista === 'planes') { location.hash = E.q ? '#lista' : '#planes'; return; }
      pintarContenido();
    }, 140);
  });
  raiz.addEventListener('search', function (e) {
    if (e.target.id === 'lb-q' && TEL.matches) e.target.blur();
  });
  raiz.addEventListener('change', function (e) {
    var plan = e.target.closest('[data-accion="plan"]');
    if (plan) { location.hash = '#plan-' + plan.value; return; }
    alCambiarFiltro(e);
  });
  raiz.addEventListener('click', function (e) {
    var libro = e.target.closest('a[data-libro]');
    if (libro) { disparador = libro; entroPorDentro = true; return; }
    var chip = e.target.closest('a[data-chip]');
    if (chip && E.vista === 'lista') {
      e.preventDefault();
      E.coleccion = chip.getAttribute('data-chip') || null;
      pintarContenido();
      return;
    }
    var fila = e.target.closest('tr[data-libro]');
    if (fila && !e.target.closest('a, button')) {
      var enlace = fila.querySelector('a[data-libro]');
      if (enlace) enlace.click();
      return;
    }
    var boton = e.target.closest('[data-accion], [data-orden]');
    if (!boton) return;
    var orden = boton.getAttribute('data-orden');
    if (orden) {
      if (E.orden === orden) E.dir = -E.dir; else { E.orden = orden; E.dir = 1; }
      pintarBarra();
      pintarContenido();
      return;
    }
    var a = boton.getAttribute('data-accion');
    if (a === 'quitar') quitarFiltros();
    else if (a === 'abrir-filtros') abrirHoja();
    else if (a === 'apagar') {
      var id = boton.getAttribute('data-col');
      if (E.apagadas[id]) delete E.apagadas[id]; else E.apagadas[id] = true;
      pintarContenido();
    } else if (a === 'encender-todas') {
      E.apagadas = {};
      pintarContenido();
      var primero = raiz.querySelector('.lb-llave');
      if (primero) primero.focus({ preventScroll: true });
    } else if (a === 'compartir-coleccion') {
      var c = colPorId(E.coleccion);
      compartir(boton, urlParaCompartir('coleccion', c.id, c.puente), plano(nombreCol(c)));
    }
  });

  window.addEventListener('hashchange', function () { if (!primera) ruta(false); });
  function medirCabecera() {
    var cabecera = document.getElementById('header');
    if (cabecera) raiz.style.setProperty('--lb-cabecera', Math.round(cabecera.getBoundingClientRect().height) + 'px');
  }
  window.addEventListener('resize', function () {
    clearTimeout(esperaAncho);
    esperaAncho = setTimeout(function () { medirCabecera(); recortarFilas(); }, 120);
  });
  medirCabecera();
  var alCambiarPantalla = function () {
    if (primera) return;
    if (!TEL.matches && hoja && hoja.open) hoja.close();
    pintarContenido();
  };
  if (TEL.addEventListener) TEL.addEventListener('change', alCambiarPantalla); else TEL.addListener(alCambiarPantalla);
  document.addEventListener('langChange', function () { pintarTodo(); });

  if (dic()) pintarTodo();
})();
