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
  4. «Ingresar» lleva a la bienvenida: se enciende el switch y aparece «Te damos la Bienvenida»; eso sale y entra la animación del splash tal cual; luego pasa al home privado.
- **Olvidé mi clave:**
  1. «¡Hola, María!» → «Comenzar».
  2. Biometría: liveness, cédula y chip NFC avanzan solos, sin tocar nada.
  3. Identidad verificada → «Crea tu clave». La clave se valida con las reglas y la confirmación. Al continuar aparece «¡Creaste tu clave con éxito!» por 3 segundos y sigue sola a «Ingresa tu clave».
  4. Ingresa tu clave → bienvenida.
- **No afiliado:** usa el RUT 22.222.222-2.
- **Sucursales:**
  - **Permiso:** «Permitir» lleva al skeleton y luego al mapa. «No permitir» lleva a «Activa tu ubicación» y de ahí a la lista.
  - **Mapa:** es una ilustración de ejemplo de Santiago (`web-src/public/a/suc/mapa-ilustrado.svg`) que se arrastra, se acerca con los dedos y cada pin abre su sucursal. El botón de ubicación centra el mapa en ti (ubicación simulada en Providencia) y las distancias se calculan desde ahí.
  - **Mapa y lista:** el switch alterna Mapa / Lista. Las tarjetas abren el detalle, y «Cómo llegar» abre Google Maps.
  - **Búsqueda:** busca por sucursal o comuna. Un texto sin coincidencias muestra «Sin resultados».
- **Home privado (Figma · 1_Bienvenida HOME):** aviso «¿Tus datos siguen al día?» (lleva a Mi perfil; la X lo cierra), banner de crédito pre aprobado, accesos directos (Beneficios lleva a la vitrina; Turismo muestra «Abriremos nuestro portal web» y con «Continuar» abre cajalosandes.cl/turismo; el resto avisa que viene pronto) y «Beneficios para ti» (abre el detalle). Al bajar, el saludo sube con el scroll y se oculta bajo la fila del logo (sin cambiar tamaños ni posiciones) y el encabezado queda fijo y compacto con el logo, tu avatar (lleva a Mi perfil), notificaciones y el menú. Arriba del todo, al tirar hacia abajo se actualiza con el mismo indicador y velo de carga que el home público, sin mover nada de lugar (el carrusel y lo que cerraste se mantienen). El menú ☰ abre el drawer: la tarjeta con tu nombre lleva a Mi perfil y «Cerrar sesión» pide confirmación («¿Deseas cerrar sesión?» con «Cerrar sesión» o «Cancelar») y luego vuelve al espacio público; el resto de las opciones avisa que vienen pronto. El drawer también se cierra deslizándolo hacia la derecha.
- **Sesión:** una vez que ingresas, toda la app es la privada. «Inicio» lleva al home privado y los beneficios ya no piden la clave.
- **Mi perfil · verificar cada dato:** en el home privado, toca el avatar o la tarjeta del drawer.
  - **Pictograma de perfil:** por defecto se ven tus iniciales. Toca el avatar para elegir tus iniciales o uno de los 7 pictogramas y toca «Guardar cambios» (no pide código ni rostro). El pictograma se ve en Mi perfil, en el home privado y en el drawer. Para probar el error, guarda «Idea»: la primera vez falla con «No pudimos guardar. Inténtalo de nuevo.».
  - «Editar datos» abre «Editar mis datos» en la misma pantalla. Ahí se cambian correo, teléfono y dirección, y se guarda todo de una vez. «Cancelar» sale sin cambios; si ya cambiaste algo, primero pregunta.
  - Cada dato cambiado muestra «Sin verificar» y su botón «Verificar». El correo y la dirección se verifican con un código al correo, y el teléfono con un código por SMS.
  - «Guardar cambios» se activa cuando todos los datos cambiados están verificados. Pide la biometría una sola vez y vuelve a Mi perfil con «¡Listo! Guardamos tus datos».
  - **Correo:** el error dice qué falta (la @, el dominio, el .com…). Al escribir la @ ofrece @gmail.com, @hotmail.com, @outlook.com, etc. Si el dominio viene mal escrito (gmial.com), sugiere corregirlo.
  - **Celular:** el +56 va fijo y solo se escriben los 9 números, que empiezan con 9. «Verificar» aparece solo cuando el número está completo.
  - **Dirección:** se valida en duro mientras no tengamos Google Maps. Pide calle, número y una comuna conocida, y sugiere direcciones de una lista fija.
  - **Cuentas bancarias:** Mi perfil muestra tus cuentas y en cuál recibes los pagos. «Editar cuentas» abre su pantalla: elegir otra cuenta para tus pagos o agregar una (hasta 3) pide huella o rostro, o la clave. El menú ⋮ permite recibir los pagos en esa cuenta o eliminarla. Eliminar va en dos pasos: primero «¿Eliminar X?» y «Sí, eliminar»; luego la pantalla «Eliminamos tu X», que dura 3 segundos y sigue sola; solo si era la cuenta de tus pagos y te queda otra, aparece después la hoja «¿Dónde quieres recibir tus pagos?» (o «Elegir más tarde»). Sin cuentas, se ofrece «Agregar cuenta».
  - **Casos para probar:**
    - Cualquier código de 10 caracteres sirve, escrito o pegado (al pegar se limpian espacios y saltos de línea). Si lo pegado no es un código, se pega uno de ejemplo; al tocar el campo, ese código queda copiado para que «Pegar» del teclado funcione. El código vence a los 2 minutos (lo dice el texto, sin conteo); solo se muestra el conteo de «Reenviar en».
    - El código `Incorrecto` simula uno que no coincide. Al tercer intento se pausa la verificación.
    - El código `Vencido123` simula un código vencido.
    - Un correo que contenga «falla» hace fallar la primera biometría.
    - Un correo o una dirección que contenga «error» simula un error al guardar.
- **Vitrina de beneficios** (flujos del Figma, página «vitrina»):
  - **Pública:**
    - Un beneficio **presencial** muestra «Cómo obtener», que abre la hoja «¿Cómo obtenerlo?» con confeti y el botón al sitio del comercio.
    - Un beneficio **online** muestra «Obtener beneficio», que lleva al login con RUT y luego a «Conectando con tu bienestar».
    - Con **12.345.678-5** sigue a «Ingresa tu clave». Con **33.333.333-3** (afiliado sin clave) sigue a «activa tu clave», «Crea tu clave», «¡Creaste tu clave con éxito!», «Ingresa tu clave», la oferta de Face ID en el home privado y vuelve al beneficio. Con **22.222.222-2** sigue a «No afiliado».
    - Al ingresar vuelves al detalle con la hoja del código abierta: deslizas el dedo sobre «DESLIZA AQUÍ» y aparece el código, con copiar, «Ir a tienda» y «Descargar cupón».
  - **Privada:** desde la pestaña «Beneficios» con la sesión iniciada, la vitrina tiene el header «← Beneficios» y «Obtener beneficio» abre directo la hoja del código, sin login.
- **Volver al inicio del prototipo:** en el drawer del home privado, toca «Cerrar sesión» y confirma.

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
