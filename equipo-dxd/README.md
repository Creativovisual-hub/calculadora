# Equipo DXD · Dashboard

Directorio privado del equipo: cumpleaños, correos, teléfonos, ideas de regalo,
dirección y contacto de emergencia. Es un proyecto independiente, con sus propias cuentas.

## Acceso
- Cada integrante entra con su **usuario personal**. La primera vez debe crear su propia clave.
- Los administradores agregan integrantes, restablecen claves y quitan accesos
  desde la pestaña **Administración**.

## Privacidad
- Todo el equipo ve: nombre, cargo, cumpleaños, correo, teléfono e ideas de regalo.
- **Dirección y contacto de emergencia** solo los ven la propia persona y los
  administradores. Esto se controla en la base de datos (tablas y funciones `equipo_*`),
  no solo en la pantalla.

## Publicar en Netlify
Arrastra esta carpeta (`equipo-dxd`) a https://app.netlify.com/drop como un sitio
nuevo, o conecta el repo con **Base directory** = `equipo-dxd`.

## Fuente

El diseño usa **Averta**. Como es una fuente con licencia, no viene incluida:
copia `Averta-Regular.woff2`, `Averta-Semibold.woff2` y `Averta-Bold.woff2` en la carpeta `fonts/`.
Sin esos archivos se usa Figtree, que es muy parecida.

## Publicar en Vercel

Importa el repositorio en Vercel y en "Root Directory" elige `equipo-dxd` (Framework: Other, sin comando de build). `vercel.json` aplica las mismas cabeceras que `netlify.toml`.

## Mostrarlo dentro de Google Sites

1. Publica el sitio en Vercel (o Netlify) como siempre.
2. En Google Sites: **Insertar → Insertar → Por URL** y pega el link del sitio
   (puedes agregar `?estilo=claro` al final).
3. Agranda el recuadro para que se vea completo.

El sitio solo permite mostrarse dentro de Google Sites (cabecera `frame-ancestors`);
cualquier otra página que intente incrustarlo será bloqueada.

## Publicar en Firebase Hosting

1. Crea un proyecto en https://console.firebase.google.com (o usa uno existente).
2. En una terminal, dentro de esta carpeta (`equipo-dxd`):
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --only hosting --project TU-PROYECTO
   ```
3. La URL queda como `https://TU-PROYECTO.web.app`.

`firebase.json` aplica las mismas cabeceras que Netlify/Vercel (no indexar, solo incrustable en Google Sites).

## Pantalla completa con Google Apps Script (recomendado en la red de Caja)

1. Entra a https://script.google.com → **Nuevo proyecto**.
2. Borra lo que trae `Code.gs` y pega el contenido de `apps-script/Code.gs`. Guarda.
3. **Implementar → Nueva implementación → Tipo: Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona** (o "Cualquier usuario de tu organización").
4. **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`). No pide permisos.

Ese link abre el dashboard a pantalla completa y siempre muestra la última versión.
El navegador descarga el dashboard desde GitHub y, si esa dirección está bloqueada, desde jsDelivr.
