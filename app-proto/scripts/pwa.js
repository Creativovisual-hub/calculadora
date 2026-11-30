// Convierte la exportación web de Expo en una web app instalable (pantalla de inicio).
const fs = require('fs');
const p = require('path').join(__dirname, '..', 'dist', 'index.html');
let h = fs.readFileSync(p, 'utf8');
const tags = [
  '<link rel="manifest" href="/manifest.json">',
  '<meta name="theme-color" content="#131252">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="Los Andes">',
  '<link rel="apple-touch-icon" href="/icon-180.png">',
  '<style>html,body{background:#fff;overscroll-behavior:none;-webkit-user-select:none;user-select:none}body{touch-action:manipulation}</style>',
].join('\n');
h = h.replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">');
h = h.replace('</head>', tags + '\n</head>');
h = h.replace(/<title>[^<]*<\/title>/, '<title>Caja Los Andes · Prototipo</title>');
fs.writeFileSync(p, h);
console.log('PWA lista: dist/index.html');
