# Prototipo app · Caja Los Andes

App real (Expo · React Native). Cada pantalla es la exportación exacta del diseño en Figma (página **proto** del archivo `KYkGyj4aPR543B9RTYtMZq`). Encima de cada pantalla van las zonas táctiles, los campos donde se escribe de verdad y los temporizadores.

## Cómo abrirla en tu celular

1. Instala **Expo Go** en el celular, desde App Store o Google Play.
2. En tu computador, con Node 20 o superior, ejecuta:

   ```bash
   git checkout claude/modest-hypatia-eeo6c2
   cd app-proto
   npm install
   npx expo start --tunnel
   ```

3. Escanea el QR:
   - **iPhone:** con la cámara.
   - **Android:** desde Expo Go.

Si el celular y el computador están en la misma red wifi, puedes usar `npx expo start` sin `--tunnel`.

## Flujos

- **Home público:** «Ingresar» lleva al login. La pestaña «Sucursales» lleva a sucursales.
- **Login:**
  1. Escribe el RUT. El formato se arma solo y se valida el dígito verificador.
  2. Si el RUT está incompleto o no es válido, aparece el error.
  3. Luego vienen «Validando» y «Ingresa tu clave». Ahí el ojo muestra u oculta la clave.
  4. «Ingresar» lleva a la bienvenida con el switch y luego al walking tour.
- **Olvidé mi clave:**
  1. «¡Hola, María!» → «Comenzar».
  2. Biometría: liveness, cédula y chip NFC avanzan solos, sin tocar nada.
  3. Identidad verificada → «Crea tu clave». La clave se valida con las reglas y la confirmación.
  4. Ingresa tu clave → bienvenida.
- **No afiliado:** usa el RUT 22.222.222-2.
- **Sucursales:**
  - **Permiso:** «Permitir» lleva al skeleton y luego al mapa. «No permitir» lleva a «Activa tu ubicación» y de ahí a la lista.
  - **Mapa y lista:** el switch alterna Mapa / Lista. Las tarjetas abren el detalle, y «Cómo llegar» abre Google Maps.
  - **Búsqueda:** escribe en el buscador. «Mall…» muestra resultados; cualquier otro texto muestra «Sin resultados».
- **Mi perfil (v4):** en el home privado, toca el avatar. Tiene tres áreas:
  - **Datos de contacto:** correo y teléfono se cambian en una hoja. Después llega **un solo código**: al correo si cambió el correo (o los dos), o por SMS si solo cambió el teléfono. Al final se pide la biometría una sola vez.
  - **Domicilio:** se cambia en su propia hoja (región, comuna, calle y depto). Se guarda sin código ni biometría.
  - **Medios de pago:** tienen su propia pantalla. Para cambiar la cuenta seleccionada o agregar una (hasta 3) se pide huella o rostro, o la clave. El menú ⋮ permite recibir los pagos en esa cuenta o eliminarla.
  - **Versión por campo:** abajo, en Mi perfil, «ver cada dato por separado» cambia a la otra versión. Ahí correo y teléfono tienen cada uno su Editar, su hoja y su propio código. También se puede abrir directo con `?perfil=separado`.
  - **Casos para probar:**
    - «Pegar código» pega el código correcto, `Hb7Kq2Xm9P`. Cualquier otro código de 10 caracteres es incorrecto, y al tercer intento se pausa la verificación.
    - El código `Vencido123` simula un código vencido.
    - Un correo que contenga «falla» hace fallar la primera biometría.
    - Un correo o una calle que contenga «error» simula un error al guardar.
- **Mi perfil v2 · verificar cada dato:** ábrelo con `?perfil=verificar`, o abajo en Mi perfil toca «ver verificar cada dato».
  - «Editar datos» abre la pantalla «Editar mis datos». Ahí se cambian correo, teléfono y dirección, y se guarda todo de una vez.
  - Cada dato cambiado muestra «Sin verificar» y su botón «Verificar». El correo y la dirección se verifican con un código al correo, y el teléfono con un código por SMS.
  - «Guardar cambios» se activa cuando todos los datos cambiados están verificados. Pide la biometría una sola vez y vuelve a Mi perfil con «¡Listo! Guardamos tus datos».
  - «Editar datos» se abre en la misma pantalla: el encabezado y el avatar quedan fijos y el contenido pasa por un skeleton. Si sales con cambios sin guardar, te avisa antes.
  - **Correo:** el error dice qué falta (la @, el dominio, el .com…). Al escribir la @ ofrece @gmail.com, @hotmail.com, @outlook.com, etc. Si el dominio viene mal escrito (gmial.com), sugiere corregirlo.
  - **Celular:** el +56 va fijo y solo se escriben los 9 números, que empiezan con 9. «Verificar» aparece solo cuando el número está completo.
  - **Dirección:** se valida en duro mientras no tengamos Google Maps. Pide calle, número y una comuna conocida, y sugiere direcciones de una lista fija.
  - Sirven los mismos casos de prueba: `Hb7Kq2Xm9P`, tres códigos incorrectos para pausar la verificación, «falla» en el correo y «error» en el correo o la dirección.
- **Vitrina de beneficios** (flujos del Figma, página «vitrina»):
  - **Pública:**
    - Un beneficio **presencial** muestra «Cómo obtener», que abre la hoja «¿Cómo obtenerlo?» con el botón al sitio del comercio.
    - Un beneficio **online** muestra «Obtener beneficio», que lleva al login con RUT y luego a «Conectando con tu bienestar».
    - Con **12.345.678-5** sigue a «Ingresa tu clave». Con **33.333.333-3** (afiliado sin clave) sigue a «activa tu clave», «Crea tu clave», «Ingresa tu clave», la oferta de Face ID en el home privado y vuelve al beneficio. Con **22.222.222-2** sigue a «No afiliado».
    - Al ingresar vuelves al detalle con la hoja del código abierta: deslizas el dedo sobre «DESLIZA AQUÍ» y aparece el código, con copiar, «Ir a tienda» y «Descargar cupón».
  - **Privada:** desde el home privado (mosaico o pestaña «Beneficios»), la vitrina tiene el header «← Beneficios» y «Obtener beneficio» abre directo la hoja del código, sin login.
- **Volver al inicio del prototipo:** en el home privado, toca el logo.

## Actualizar pantallas

Las imágenes están en `assets/s/` (2x, 750 px de ancho). Si cambia una pantalla en Figma, hay que volver a exportarla con el mismo nombre. La lista de pantallas y nodos está en `src/kit.tsx` y en `docs/PANTALLAS.md`.

## Instalarla como app desde la pantalla de inicio (Vercel)

1. En vercel.com elige **Add New → Project** e importa el repo `calculadora`.
2. Configura el proyecto:
   - **Branch:** `claude/modest-hypatia-eeo6c2`. Si Vercel no te deja elegirla al importar, cámbiala después en Settings → Git → Production Branch.
   - **Root Directory:** `app-proto`.
3. Toca **Deploy**. `vercel.json` ya trae el comando de build y la carpeta de salida.
4. Abre el link en el celular y agrégala a la pantalla de inicio:
   - **iPhone (Safari):** Compartir → «Agregar a pantalla de inicio».
   - **Android (Chrome):** menú ⋮ → «Instalar app».

Queda con ícono propio y a pantalla completa. Vercel publica la carpeta `web/`, que ya viene compilada. Si cambias la app, ejecuta `npm run build:web` y copia `dist/` a `web/` antes de subir los cambios.
