/**
 * Equipo DXD en pantalla completa con Google Apps Script.
 * Copia este código en script.google.com → Nuevo proyecto → Code.gs,
 * y publícalo como "Aplicación web" (ver README).
 *
 * No pide permisos: el script solo entrega una página mínima y es el navegador
 * quien descarga el dashboard (igual que el código de Google Sites).
 * Siempre carga la última versión publicada en GitHub; si esa dirección está
 * bloqueada en la red, usa la copia de jsDelivr.
 */
var FUENTES = [
  'https://raw.githubusercontent.com/creativovisual-hub/calculadora/claude/quirky-hypatia-sqppy3/equipo-dxd/google-sites.html',
  'https://cdn.jsdelivr.net/gh/creativovisual-hub/calculadora@5246d8a6bacca5f0998097541e00eb17ac5bbd61/equipo-dxd/google-sites.html'
];

function doGet() {
  var html =
    '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Equipo DXD</title>' +
    '<style>html,body{margin:0;height:100%;background:#05062a;color:#fff;font:16px system-ui,sans-serif}' +
    '#m{display:grid;place-items:center;height:100%;text-align:center;padding:24px}</style></head>' +
    '<body><div id="m" role="status">Cargando Equipo DXD…</div><script>' +
    'var F=' + JSON.stringify(FUENTES) + ';' +
    '(function n(i){if(i>=F.length){document.getElementById("m").textContent="No se pudo cargar el dashboard. Revisa tu conexión y recarga la página.";return}' +
    'fetch(F[i]+(i===0?"?t="+Date.now():""),{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.text()})' +
    '.then(function(t){if(t.indexOf("<html")<0)throw 0;document.open();document.write(t);document.close()})' +
    '.catch(function(){n(i+1)})})(0);' +
    '</script></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setTitle('Equipo DXD')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
