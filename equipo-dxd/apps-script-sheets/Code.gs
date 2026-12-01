/**
 * Equipo DXD con Google Sheets como base de datos.
 *
 * Instalación (con la cuenta de Google de Caja):
 *  1. Crea una hoja de cálculo nueva: "Equipo DXD – datos".
 *  2. En la hoja: Extensiones → Apps Script. Pega este archivo en Code.gs.
 *     Agrega dos archivos HTML: Index (estructura y lógica) y Estilos (CSS).
 *     (Opcional) Agrega un archivo Datos.gs con los datos actuales del equipo.
 *  3. Arriba elige la función "instalar" y toca Ejecutar. Autoriza los permisos.
 *     Crea las pestañas, importa los datos y programa el aviso diario de cumpleaños.
 *  4. En la pestaña "Personas" escribe el correo de Caja de cada integrante.
 *  5. Implementar → Nueva implementación → Aplicación web.
 *     Ejecutar como: Yo · Quién tiene acceso: Cualquier persona de tu organización.
 *
 * Seguridad: la hoja queda privada (solo la abre la cuenta dueña). Cada persona entra
 * con su cuenta de Google de Caja; el script revisa su correo en "Personas" y decide
 * qué puede ver o editar. Dirección y contacto de emergencia solo los ve la persona
 * y los administradores.
 */

var ZONA = 'America/Santiago';

var ESQUEMA = {
  Personas: ['correo', 'usuario', 'admin'],
  Fichas: ['usuario', 'full_name', 'birthday', 'email', 'phone', 'role_title', 'area', 'reports_to', 'color', 'fun_fact',
           'gift_ideas', 'extra', 'emergency_name', 'emergency_relation', 'emergency_phone', 'address', 'updated_at'],
  Anuncios: ['id', 'title', 'kind', 'body', 'event_at', 'end_at', 'place', 'url', 'cover_url', 'created_by', 'created_at', 'avisado'],
  Stakeholders: ['id', 'name', 'org', 'role', 'kind', 'email', 'phone', 'owner', 'notes'],
  Recursos: ['id', 'cat', 'title', 'url', 'descr']
};

// ---------------------------------------------------------------- página
// El dashboard vive en el archivo Index.html de este mismo proyecto (nada se descarga desde fuera de Caja).
function doGet() {
  // Index.html (estructura y lógica) + Estilos.html (CSS): se unen aquí.
  var css = HtmlService.createHtmlOutputFromFile('Estilos').getContent();
  var app = HtmlService.createHtmlOutputFromFile('Index').getContent()
    .replace('<!--ESTILOS-->', function () { return css; });
  var html =
    '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Equipo DXD</title>' +
    '<style>html,body{margin:0;min-height:100%;background:#05062a;color:#fff;font:16px system-ui,sans-serif}' +
    '#m{display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px;box-sizing:border-box}</style></head>' +
    '<body><div id="m" role="status">Cargando Equipo DXD…</div><script>' +
    'var T=' + JSON.stringify(app).replace(/</g, '\\u003c') + ';' +
    // Inserta el dashboard en esta misma ventana para conservar google.script.run.
    'function poner(t){var d=new DOMParser().parseFromString(t,"text/html"),D=document;' +
    'Array.prototype.forEach.call(d.documentElement.attributes,function(a){D.documentElement.setAttribute(a.name,a.value)});' +
    'D.title=d.title;D.body.textContent="";' +
    'Array.prototype.forEach.call(d.body.attributes,function(a){D.body.setAttribute(a.name,a.value)});' +
    'var nuevos=[];Array.prototype.slice.call(d.head.childNodes).concat(Array.prototype.slice.call(d.body.childNodes)).forEach(function(n,i){' +
    'var c=D.importNode(n,true);(i<d.head.childNodes.length&&n.nodeName!=="SCRIPT"?D.head:D.body).appendChild(c);nuevos.push(c)});' +
    'var s=[];nuevos.forEach(function(n){if(n.nodeName==="SCRIPT")s.push(n);else if(n.querySelectorAll)Array.prototype.push.apply(s,n.querySelectorAll("script"))});' +
    '(function corre(i){if(i>=s.length)return;var v=s[i],x=D.createElement("script");' +
    'Array.prototype.forEach.call(v.attributes,function(a){x.setAttribute(a.name,a.value)});' +
    'if(v.src){x.onload=x.onerror=function(){corre(i+1)};v.parentNode.replaceChild(x,v)}else{x.textContent=v.textContent;v.parentNode.replaceChild(x,v);corre(i+1)}})(0)}' +
    'poner(T);</script></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setTitle('Equipo DXD')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ---------------------------------------------------------------- API para el dashboard
// El dashboard llama google.script.run.api('equipo_list', {...}) y recibe {data} o {error}.
function api(fn, args) {
  args = args || {};
  try {
    var u = quien_();
    var f = ACCIONES[fn];
    if (!f) throw falla_('accion_desconocida');
    if (ESCRIBE[fn]) {
      var lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try { return { data: f(u, args) }; } finally { lock.releaseLock(); }
    }
    return { data: f(u, args) };
  } catch (e) {
    return { error: { message: String(e && e.message || e), code: (e && e.code) || '' } };
  }
}

var ESCRIBE = {
  equipo_save: 1, equipo_admin_add_user: 1, equipo_admin_set_email: 1, equipo_admin_remove_user: 1,
  equipo_anuncio_save: 1, equipo_anuncio_delete: 1, equipo_anuncio_avisar: 1,
  equipo_stakeholder_save: 1, equipo_stakeholder_delete: 1, equipo_recurso_save: 1, equipo_recurso_delete: 1
};

var ACCIONES = {
  // Todo lo que el dashboard necesita al abrir, en una sola llamada (más rápido).
  equipo_inicio: function (u) {
    return {
      me: ACCIONES.equipo_me(u), team: ACCIONES.equipo_list(u), stakes: ACCIONES.equipo_stakeholders_list(u),
      recursos: ACCIONES.equipo_recursos_list(u), anuncios: ACCIONES.equipo_anuncios_list(u)
    };
  },
  equipo_me: function (u) {
    return { user: u.usuario, is_admin: u.admin, must_change: false, email: u.correo, app_url: ScriptApp.getService().getUrl() };
  },

  equipo_list: function (u) {
    var personas = filas_('Personas'), fichas = indice_(filas_('Fichas'), 'usuario');
    var out = personas.filter(function (p) { return p.usuario; }).map(function (p) {
      var t = fichas[p.usuario] || {}, priv = p.usuario === u.usuario || u.admin;
      var o = {
        username: p.usuario, is_admin: esSi_(p.admin),
        full_name: t.full_name || '', birthday: t.birthday || null, email: t.email || '', phone: t.phone || '',
        role_title: t.role_title || '', gift_ideas: t.gift_ideas || '', updated_at: t.updated_at || null,
        emoji: '', color: t.color || '', fun_fact: t.fun_fact || '', extra: json_(t.extra),
        area: t.area || '', reports_to: t.reports_to || null, private: priv,
        emergency_name: priv ? (t.emergency_name || '') : null,
        emergency_relation: priv ? (t.emergency_relation || '') : null,
        emergency_phone: priv ? (t.emergency_phone || '') : null,
        address: priv ? (t.address || '') : null
      };
      if (u.admin) o.correo = p.correo || '';
      return o;
    });
    out.sort(function (a, b) { return (a.full_name || a.username).localeCompare(b.full_name || b.username, 'es'); });
    return out;
  },

  equipo_save: function (u, a) {
    var d = a.p_data || {}, target = String(a.p_username || u.usuario).toLowerCase();
    if (target !== u.usuario && !u.admin) throw falla_('sin_permiso');
    if (!buscar_('Personas', 'usuario', target)) throw falla_('no_existe');
    var actual = buscar_('Fichas', 'usuario', target) || {};
    var bd = String(d.birthday || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(bd)) bd = '';
    var col = String(d.color || ''); if (!/^#[0-9a-fA-F]{6}$/.test(col)) col = '';
    var ex = {}, src = (d.extra && typeof d.extra === 'object') ? d.extra : {};
    ['talla_ropa', 'talla_calzado', 'comida', 'bebida', 'hobbies', 'evitar', 'restricciones', 'musica'].forEach(function (k) {
      var v = String(src[k] || '').trim(); if (v) ex[k] = v.slice(0, 120);
    });
    var rt, ar;
    if (u.admin) {
      rt = String(d.reports_to || '').toLowerCase();
      if (rt === target || (rt && !buscar_('Personas', 'usuario', rt))) rt = '';
      ar = String(d.area || '').slice(0, 60);
    } else { rt = actual.reports_to || ''; ar = actual.area || ''; }
    guardar_('Fichas', 'usuario', target, {
      usuario: target, full_name: corta_(d.full_name, 80), birthday: bd, email: corta_(d.email, 120), phone: corta_(d.phone, 40),
      role_title: corta_(d.role_title, 60), area: ar, reports_to: rt, color: col, fun_fact: corta_(d.fun_fact, 160),
      gift_ideas: corta_(d.gift_ideas, 600), extra: JSON.stringify(ex),
      emergency_name: corta_(d.emergency_name, 80), emergency_relation: corta_(d.emergency_relation, 40),
      emergency_phone: corta_(d.emergency_phone, 40), address: corta_(d.address, 200), updated_at: new Date().toISOString()
    });
    return null;
  },

  // ---- administración de personas (por correo de Caja, sin claves)
  equipo_admin_add_user: function (u, a) {
    soloAdmin_(u);
    var nu = String(a.p_username || '').trim().toLowerCase(), mail = String(a.p_email || '').trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,20}$/.test(nu)) throw falla_('usuario_invalido');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) throw falla_('correo_invalido');
    if (buscar_('Personas', 'usuario', nu)) throw falla_('usuario_existe');
    if (buscar_('Personas', 'correo', mail)) throw falla_('correo_existe');
    agregar_('Personas', { correo: mail, usuario: nu, admin: a.p_admin ? 'sí' : 'no' });
    if (!buscar_('Fichas', 'usuario', nu)) agregar_('Fichas', { usuario: nu, extra: '{}', updated_at: new Date().toISOString() });
    return null;
  },
  equipo_admin_set_email: function (u, a) {
    soloAdmin_(u);
    var nu = String(a.p_username || '').toLowerCase(), mail = String(a.p_email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) throw falla_('correo_invalido');
    var otro = buscar_('Personas', 'correo', mail);
    if (otro && otro.usuario !== nu) throw falla_('correo_existe');
    var p = buscar_('Personas', 'usuario', nu); if (!p) throw falla_('no_existe');
    guardar_('Personas', 'usuario', nu, { correo: mail });
    return null;
  },
  equipo_admin_remove_user: function (u, a) {
    soloAdmin_(u);
    var nu = String(a.p_username || '').toLowerCase();
    if (nu === u.usuario) throw falla_('no_a_ti_mismo');
    borrar_('Personas', 'usuario', nu); borrar_('Fichas', 'usuario', nu);
    return null;
  },

  // ---- stakeholders
  equipo_stakeholders_list: function () {
    return filas_('Stakeholders').map(function (s) {
      return { id: +s.id, name: s.name, org: s.org, role: s.role, kind: s.kind, email: s.email, phone: s.phone, owner: s.owner || null, notes: s.notes };
    }).sort(function (a, b) { return (a.org + a.name).localeCompare(b.org + b.name, 'es'); });
  },
  equipo_stakeholder_save: function (u, a) {
    soloAdmin_(u);
    var d = a.p_data || {};
    if (!String(d.name || '').trim()) throw falla_('falta_nombre');
    var ow = String(d.owner || '').toLowerCase(); if (ow && !buscar_('Personas', 'usuario', ow)) ow = '';
    var o = { name: corta_(String(d.name).trim(), 80), org: corta_(d.org, 80), role: corta_(d.role, 80), kind: corta_(d.kind, 30),
              email: corta_(d.email, 120), phone: corta_(d.phone, 40), owner: ow, notes: corta_(d.notes, 300) };
    return conId_('Stakeholders', a.p_id, o);
  },
  equipo_stakeholder_delete: function (u, a) { soloAdmin_(u); borrar_('Stakeholders', 'id', String(a.p_id)); return null; },

  // ---- recursos de Workflow
  equipo_recursos_list: function () {
    return filas_('Recursos').map(function (r) { return { id: +r.id, cat: r.cat, title: r.title, url: r.url, descr: r.descr }; })
      .sort(function (a, b) { return (a.cat + a.title).localeCompare(b.cat + b.title, 'es'); });
  },
  equipo_recurso_save: function (u, a) {
    soloAdmin_(u);
    var d = a.p_data || {};
    if (!String(d.title || '').trim()) throw falla_('falta_titulo');
    if (['tools', 'wow', 'dops', 'gems'].indexOf(d.cat) < 0) throw falla_('categoria_invalida');
    var url = urlOk_(d.url);
    return conId_('Recursos', a.p_id, { cat: d.cat, title: corta_(String(d.title).trim(), 100), url: url, descr: corta_(d.descr, 400) });
  },
  equipo_recurso_delete: function (u, a) { soloAdmin_(u); borrar_('Recursos', 'id', String(a.p_id)); return null; },

  // ---- anuncios y eventos
  equipo_anuncios_list: function () {
    var fichas = indice_(filas_('Fichas'), 'usuario');
    return filas_('Anuncios').map(function (x) {
      return { id: +x.id, title: x.title, kind: x.kind, body: x.body, event_at: x.event_at || null, end_at: x.end_at || null,
               place: x.place, url: x.url, cover_url: x.cover_url, created_by: x.created_by, created_at: x.created_at,
               author: (fichas[x.created_by] && fichas[x.created_by].full_name) || x.created_by };
    }).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); }).slice(0, 100);
  },
  equipo_anuncio_save: function (u, a) {
    soloAdmin_(u);
    var d = a.p_data || {};
    if (!String(d.title || '').trim()) throw falla_('falta_titulo');
    var kind = ['anuncio', 'evento', 'team_building', 'celebracion'].indexOf(d.kind) >= 0 ? d.kind : 'anuncio';
    var at = fecha_(d.event_at), end = fecha_(d.end_at); if (at && end && end < at) end = '';
    var o = { title: corta_(String(d.title).trim(), 120), kind: kind, body: corta_(d.body, 2000), event_at: at, end_at: end,
              place: corta_(d.place, 120), url: urlOk_(d.url), cover_url: urlOk_(d.cover_url) };
    if (!a.p_id) { o.created_by = u.usuario; o.created_at = new Date().toISOString(); }
    return conId_('Anuncios', a.p_id, o);
  },
  equipo_anuncio_delete: function (u, a) { soloAdmin_(u); borrar_('Anuncios', 'id', String(a.p_id)); return null; },

  // Avisa por correo a todo el equipo (reemplaza las notificaciones push).
  equipo_anuncio_avisar: function (u, a) {
    soloAdmin_(u);
    var x = buscar_('Anuncios', 'id', String(a.p_id)); if (!x) throw falla_('no_existe');
    if (x.avisado) return { enviadas: 0, ya_enviado: true };
    var KIND = { anuncio: 'Anuncio', evento: 'Evento', team_building: 'Team building', celebracion: 'Celebración' };
    var cuando = x.event_at ? Utilities.formatDate(new Date(x.event_at), ZONA, "dd/MM/yyyy 'a las' HH:mm") : '';
    var n = correo_(
      (KIND[x.kind] || 'Anuncio') + ': ' + x.title,
      [cuando ? 'Cuándo: ' + cuando : '', x.place ? 'Dónde: ' + x.place : '', x.body || ''].filter(String).join('\n'),
      '#/anuncios', null);
    guardar_('Anuncios', 'id', String(x.id), { avisado: new Date().toISOString() });
    return { enviadas: n };
  },

  // Sube una portada a Google Drive (carpeta "Equipo DXD · portadas").
  equipo_portada: function (u, a) {
    soloAdmin_(u);
    var m = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(a.p_data || '');
    if (!m) throw falla_('formato_invalido');
    var bytes = Utilities.base64Decode(m[3]);
    if (bytes.length > 3 * 1024 * 1024) throw falla_('muy_grande');
    var it = DriveApp.getFoldersByName('Equipo DXD · portadas');
    var carpeta = it.hasNext() ? it.next() : DriveApp.createFolder('Equipo DXD · portadas');
    var f = carpeta.createFile(Utilities.newBlob(bytes, m[1], 'portada-' + Date.now() + '.' + (m[2] === 'jpeg' ? 'jpg' : m[2])));
    try { f.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); }
    catch (e) { try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e2) {} }
    return { url: 'https://drive.google.com/thumbnail?id=' + f.getId() + '&sz=w1600' };
  }
};

// ---------------------------------------------------------------- aviso diario de cumpleaños
function cumpleanosDiario() {
  var hoy = Utilities.formatDate(new Date(), ZONA, 'MM-dd'), dia = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');
  var props = PropertiesService.getScriptProperties();
  filas_('Fichas').forEach(function (f) {
    if (!f.birthday || f.birthday.slice(5, 10) !== hoy) return;
    var clave = 'cumple-' + dia + '-' + f.usuario;
    if (props.getProperty(clave)) return;
    props.setProperty(clave, '1');
    var nombre = f.full_name || f.usuario;
    correo_('Hoy está de cumpleaños ' + nombre.split(' ')[0],
            'Pasa a saludar a ' + nombre + ' y revisa sus ideas de regalo en el dashboard.', '#/cumpleanos', f.usuario);
  });
}

function correo_(asunto, cuerpo, ruta, excepto) {
  var lista = filas_('Personas').filter(function (p) { return p.correo && p.usuario !== excepto; }).map(function (p) { return p.correo; });
  if (!lista.length) return 0;
  var url = ScriptApp.getService().getUrl();
  var texto = cuerpo + (url ? '\n\nAbrir Equipo DXD: ' + url + (ruta || '') : '');
  var html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1d1d2b">' +
    '<p style="font-size:18px;font-weight:bold;margin:0 0 12px">' + esc_(asunto) + '</p>' +
    '<p style="white-space:pre-line;margin:0 0 16px">' + esc_(cuerpo) + '</p>' +
    (url ? '<p><a href="' + url + (ruta || '') + '" style="background:#2448e0;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Abrir Equipo DXD</a></p>' : '') +
    '</div>';
  for (var i = 0; i < lista.length; i += 40) {
    MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), bcc: lista.slice(i, i + 40).join(','), subject: asunto, body: texto, htmlBody: html, name: 'Equipo DXD' });
  }
  return lista.length;
}

// ---------------------------------------------------------------- instalación
function instalar() {
  var ss = libro_();
  Object.keys(ESQUEMA).forEach(function (n) { hoja_(n); });

  if (typeof DATOS !== 'undefined') {
    ['Personas', 'Fichas', 'Anuncios', 'Stakeholders', 'Recursos'].forEach(function (n) {
      var clave = n.toLowerCase();
      if (filas_(n).length || !DATOS[clave] || !DATOS[clave].length) return;
      var cols = ESQUEMA[n], sh = hoja_(n);
      var vals = DATOS[clave].map(function (o) {
        return cols.map(function (c) { var v = o[c]; if (c === 'admin') return v === true || v === 'sí' ? 'sí' : 'no'; return v == null ? '' : String(v); });
      });
      sh.getRange(2, 1, vals.length, cols.length).setValues(vals);
      limpiarCache_(n);
    });
  }

  // La persona que instala queda registrada con su correo (si su fila no lo tiene).
  var yo = Session.getEffectiveUser().getEmail().toLowerCase();
  if (typeof DUENO_USUARIO !== 'undefined' && yo && !buscar_('Personas', 'correo', yo) && buscar_('Personas', 'usuario', DUENO_USUARIO)) {
    guardar_('Personas', 'usuario', DUENO_USUARIO, { correo: yo, admin: 'sí' });
  }

  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'cumpleanosDiario') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('cumpleanosDiario').timeBased().everyDays(1).atHour(9).inTimezone(ZONA).create();
  Logger.log('Listo. Completa los correos en la pestaña Personas y luego implementa como Aplicación web.');
}

// ---------------------------------------------------------------- utilidades de hoja
function libro_() { return SpreadsheetApp.getActiveSpreadsheet(); }

var HOJAS_ = {};
function hoja_(n) {
  if (HOJAS_[n]) return HOJAS_[n];
  var ss = libro_(), sh = ss.getSheetByName(n);
  if (!sh) {
    sh = ss.insertSheet(n);
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).setNumberFormat('@'); // todo como texto: Sheets no cambia fechas ni números
    sh.getRange(1, 1, 1, ESQUEMA[n].length).setValues([ESQUEMA[n]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  } else {
    var head = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getDisplayValues()[0];
    ESQUEMA[n].forEach(function (c) {
      if (head.indexOf(c) < 0) { var col = sh.getLastColumn() + 1; sh.getRange(1, col).setValue(c).setFontWeight('bold'); sh.getRange(1, col, sh.getMaxRows(), 1).setNumberFormat('@'); head.push(c); }
    });
  }
  HOJAS_[n] = sh;
  return sh;
}

// Caché: dentro de una misma llamada y entre llamadas (2 minutos). Se borra al guardar
// desde el dashboard y al editar la hoja a mano (onEdit).
var FILAS_ = {};
var CACHE_SEG = 120;
function limpiarCache_(n) {
  delete FILAS_[n];
  try { CacheService.getScriptCache().remove('f:' + n); } catch (e) {}
}
function onEdit() {
  try { CacheService.getScriptCache().removeAll(Object.keys(ESQUEMA).map(function (n) { return 'f:' + n; })); } catch (e) {}
}
function filas_(n) {
  if (FILAS_[n]) return FILAS_[n];
  var c = null;
  try { c = CacheService.getScriptCache().get('f:' + n); } catch (e) {}
  if (c) { FILAS_[n] = JSON.parse(c); return FILAS_[n]; }
  var out = leer_(n);
  FILAS_[n] = out;
  try { var j = JSON.stringify(out); if (j.length < 90000) CacheService.getScriptCache().put('f:' + n, j, CACHE_SEG); } catch (e) {}
  return out;
}
function leer_(n) {
  var sh = hoja_(n), v = sh.getDataRange().getDisplayValues();
  if (v.length < 2) return [];
  var head = v[0].map(function (h) { return String(h).trim(); });
  var out = [];
  for (var i = 1; i < v.length; i++) {
    if (v[i].join('') === '') continue;
    var o = { _fila: i + 1 };
    head.forEach(function (h, j) { if (h) o[h] = String(v[i][j]).trim(); });
    if (o.usuario) o.usuario = o.usuario.toLowerCase();
    if (o.correo) o.correo = o.correo.toLowerCase();
    out.push(o);
  }
  return out;
}

function buscar_(n, col, val) {
  var l = filas_(n);
  for (var i = 0; i < l.length; i++) if (String(l[i][col]) === String(val)) return l[i];
  return null;
}

function guardar_(n, col, val, cambios) {
  var sh = hoja_(n), x = buscar_(n, col, val);
  if (!x) { var o = {}; o[col] = val; for (var k in cambios) o[k] = cambios[k]; agregar_(n, o); return; }
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  var fila = sh.getRange(x._fila, 1, 1, head.length), vals = fila.getDisplayValues()[0];
  head.forEach(function (h, j) { if (cambios.hasOwnProperty(h)) vals[j] = cambios[h] == null ? '' : String(cambios[h]); });
  fila.setNumberFormat('@').setValues([vals]);
  limpiarCache_(n);
}

function agregar_(n, o) {
  var sh = hoja_(n), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  var fila = sh.getLastRow() + 1;
  sh.getRange(fila, 1, 1, head.length).setNumberFormat('@').setValues([head.map(function (h) { return o[h] == null ? '' : String(o[h]); })]);
  limpiarCache_(n);
}

function borrar_(n, col, val) {
  var x = buscar_(n, col, val);
  if (x) { hoja_(n).deleteRow(x._fila); limpiarCache_(n); }
}

function conId_(n, id, o) {
  if (id) {
    if (!buscar_(n, 'id', String(id))) throw falla_('no_existe');
    guardar_(n, 'id', String(id), o);
    return +id;
  }
  var max = 0; filas_(n).forEach(function (x) { max = Math.max(max, +x.id || 0); });
  o.id = String(max + 1); agregar_(n, o);
  return max + 1;
}

function indice_(l, col) { var m = {}; l.forEach(function (x) { m[x[col]] = x; }); return m; }

// ---------------------------------------------------------------- utilidades
function quien_() {
  var correo = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!correo) throw falla_('sin_correo', 'no_registrado');
  var p = buscar_('Personas', 'correo', correo);
  if (!p || !p.usuario) throw falla_('no_registrado:' + correo, 'no_registrado');
  return { usuario: p.usuario, admin: esSi_(p.admin), correo: correo };
}
function soloAdmin_(u) { if (!u.admin) throw falla_('sin_permiso'); }
function falla_(m, code) { var e = new Error(m); e.code = code || ''; return e; }
function esSi_(v) { return /^(s[ií]|true|verdadero|1|x|admin)$/i.test(String(v || '').trim()); }
function corta_(v, n) { return String(v == null ? '' : v).slice(0, n); }
function json_(v) { try { var o = JSON.parse(v || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function urlOk_(v) { v = String(v || '').trim(); if (v && !/^https:\/\/\S+$/i.test(v)) throw falla_('url_invalida'); return v.slice(0, 500); }
function fecha_(v) { if (!v) return ''; var d = new Date(v); return isNaN(d) ? '' : d.toISOString(); }
function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
