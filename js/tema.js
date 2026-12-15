(function () {
  var CALENDARIO = [
    ['adviento-oscuro', '2026-11-19T00:00:00+01:00', '2026-12-25T00:00:00+01:00'],
    ['navidad',         '2026-12-25T00:00:00+01:00', '2027-01-11T00:00:00+01:00']
  ];
  var BARRA = {
    estandar: '#1a1410',
    'adviento-oscuro': '#160b22',
    navidad: '#fbf6ea'
  };
  var HERO = {
    adviento: {
      'index': [['corona01', 'center 50%'], ['velas01', 'center 34%'], ['penumbra01', 'center 55%']],
      'temas': [['roseton01', 'center 40%']],
      'del-autor': [['biblia01', 'center 60%']],
      'tema-recursos-recomendados': [['cirios01', 'center 45%']],
      'sobre-este-sitio': [['vaticano01', ''], ['incienso01', 'center 40%']],
      'tema-el-purgatorio': [['velas01', 'center 24%'], ['cirio01', 'center 35%']]
    },
    navidad: {
      'index': [['pesebre02', 'center 55%'], ['cirio02', 'center 30%'], ['rayos01', 'center 40%']],
      'temas': [['pesebre03', 'center 40%']],
      'del-autor': [['entrada01', 'center 40%']],
      'tema-recursos-recomendados': [['misal01', 'center 0%'], ['calis02', 'center 45%']]
    }
  };
  var MEDITACION = { adviento: 'cirios01', navidad: 'velas03' };
  var CLAVE = 'fyr-tema';

  function porFecha() {
    var ahora = Date.now();
    for (var i = 0; i < CALENDARIO.length; i++) {
      if (ahora >= Date.parse(CALENDARIO[i][1]) && ahora < Date.parse(CALENDARIO[i][2])) return CALENDARIO[i][0];
    }
    return 'estandar';
  }

  var pedido = null;
  try { pedido = new URLSearchParams(location.search).get('tema'); } catch (e) {  }
  try {
    if (pedido === 'auto') sessionStorage.removeItem(CLAVE);
    else if (pedido && BARRA[pedido]) sessionStorage.setItem(CLAVE, pedido);
    pedido = sessionStorage.getItem(CLAVE);
  } catch (e) {  }

  var tema = (pedido && BARRA[pedido]) ? pedido : porFecha();
  window.FYRTema = tema;
  if (tema === 'estandar') return;

  document.documentElement.setAttribute('data-tema', tema);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', BARRA[tema]);

  var familia = tema.split('-')[0];
  var porPagina = HERO[tema] || HERO[familia];
  window.FYRTemaVideos = function (pagina) {
    var l = porPagina && porPagina[pagina];
    return l ? l.map(function (x) { return x[0]; }) : null;
  };
  var pagina = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  var lista = porPagina && porPagina[pagina];
  var meditacion = MEDITACION[tema] || MEDITACION[familia];
  if (meditacion && pagina === 'index') {
    document.addEventListener('DOMContentLoaded', function () {
      var m = document.querySelector('.meditacion-video');
      if (!m) return;
      m.poster = 'Recursos/Videos/' + meditacion + '-poster.webp';
      var fuente = m.querySelector('source');
      if (fuente) fuente.src = 'Recursos/Videos/' + meditacion + '.mp4';
      m.load();
    });
  }
  if (!lista) return;
  document.addEventListener('DOMContentLoaded', function () {
    var todos = document.querySelectorAll('#hero .hero-video, .article-hero .hero-video');
    var videos = [];
    for (var k = 0; k < todos.length; k++) if (!todos[k].closest('#article-overlay')) videos.push(todos[k]);
    for (var i = 0; i < videos.length; i++) {
      var v = videos[i];
      if (i >= lista.length) { v.parentNode.removeChild(v); continue; }
      var base = 'Recursos/Videos/' + lista[i][0];
      v.style.objectPosition = lista[i][1];
      if (lista.length === 1) v.loop = true;
      v.poster = base + '-poster.webp';
      var src = v.querySelector('source');
      if (src) src.src = base + '.mp4';
      v.load();
    }
  });
})();
