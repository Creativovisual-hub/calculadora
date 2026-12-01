/**
 * Equipo DXD en pantalla completa con Google Apps Script.
 * Copia este código en script.google.com → Nuevo proyecto → Code.gs,
 * y publícalo como "Aplicación web" (ver README).
 * Siempre carga la última versión publicada en GitHub (se actualiza sola).
 */
var FUENTE = 'https://raw.githubusercontent.com/creativovisual-hub/calculadora/claude/quirky-hypatia-sqppy3/equipo-dxd/google-sites.html';

function doGet() {
  var cache = CacheService.getScriptCache();
  var html = cache.get('equipo-dxd');
  if (!html) {
    html = UrlFetchApp.fetch(FUENTE, { muteHttpExceptions: true }).getContentText('UTF-8');
    if (html.length < 90000) cache.put('equipo-dxd', html, 300); // guarda 5 min si cabe en la caché
  }
  return HtmlService.createHtmlOutput(html)
    .setTitle('Equipo DXD')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
