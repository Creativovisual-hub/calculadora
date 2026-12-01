# Mi Perfil · Mi Cuenta (hub privado)

> **Versión vigente: v2 (estilo app)** → https://www.figma.com/design/KYkGyj4aPR543B9RTYtMZq/?node-id=419-8405 · prototipo «Mi Perfil v2 (completo)» (inicia en MP-12).
> La v3 (fondo blanco, estilo Centro de ayuda) y la v1 (wireframe) quedan como referencia.

## Cobertura de la HU (v2)

| Requisito | Pantallas |
|---|---|
| US-01 Entrada desde Landing privado / menú de cuenta | MP-12, MP-13 |
| US-01 Hub (minimalista) y variantes por arquetipo | MP-01 · MP-25 pensionado (texto 130 %) · MP-26 carga familiar |
| US-01 Mis datos: ver y editar correo, teléfono, dirección | MP-14, MP-15 (validación), MP-16 (código SMS), MP-17 (dirección), MP-20 (guardado) |
| US-01 Medio de pago y cargas familiares | MP-18, MP-19 |
| US-02 Accesibilidad con vista previa y AA/AAA | MP-04, MP-11 |
| US-03 Bandeja por dominio, detalle con línea de tiempo, folio, fecha, acción requerida | MP-02, MP-03, MP-22 |
| US-03 Resolver la acción requerida en la app | MP-21 (subir documento), MP-22 (recibido + fecha estimada) |
| US-04 Soft login, cambio de dispositivo, consentimientos, notificaciones (campanita y push) | MP-05, MP-24, MP-07, MP-06, MP-12 |
| US-05 Vacío, skeleton, error parcial, validación | MP-08, MP-10, MP-09, MP-15 |
| US-05 Handoff (estados, validación, tokens, App Shell, eventos) | Tablero «US-05 · Handoff Mi Perfil v2» |
| Borde: legado embebido en el App Shell | MP-23 |
| Borde: escalado SO × app | MP-11, MP-25 + tabla de tokens (tope 1,5) |

> **Alcance: solo App** (iOS/Android). No se diseña versión Web.

**Valor agregado para bajar llamadas y visitas:**
- Fecha estimada del próximo paso en cada trámite.
- Subir el documento pedido desde la app.
- Folio copiable y ayuda con el folio precargado.
- «Avísame cuando avance».
- Barra de perfil completo con atajo al dato que falta.
- Hub adaptado al tipo de afiliado.

Componente nuevo: `v2/Campo`, con 5 estados (Default, Foco, Error, Verificado, Deshabilitado).
Respaldo del hub anterior: «MP-01 · versión anterior (respaldo)».

---

## Histórico

> **Versión vigente: v3 (fondo blanco · estilo Centro de ayuda iOS)** → https://www.figma.com/design/KYkGyj4aPR543B9RTYtMZq/?node-id=428-9224 · prototipo «Mi Perfil v3». Mismas 11 pantallas que la v2, con fondo blanco, encabezado azul y barra flotante del Centro de ayuda, tipografía Lexend, tarjetas blancas con sombra suave (radio 18) y destacados en gris #F2F4F9 (radio 20) con botón píldora azul.
>
> **Versión anterior: v2 (estilo app).** Sección «Mi Perfil · v2 (estilo app)» → https://www.figma.com/design/KYkGyj4aPR543B9RTYtMZq/?node-id=419-8405 · prototipo «Mi Perfil v2».
> Estilo tomado de «31 Mi perfil · completa» y «32 Certificados · completa»: fondo lavanda claro, contenedores blancos (radio 20, borde #E6EAF4, sombra suave), botón volver circular, baldosas de ícono celestes, héroe en degradado navy→azul, enlaces «Acción ›».
>
> | ID | Pantalla |
> |---|---|
> | MP-01 | Mi Perfil (hub): avatar, perfil 80 % completo, «Para ti» (acción requerida), trámites con barra de pasos, accesos rápidos, configuración |
> | MP-02 | Mis trámites en curso (resumen, filtros, tarjetas con pasos; vista clásica para dominios no migrados) |
> | MP-03 | Detalle del trámite (resumen, acción requerida, «Así va tu trámite», ayuda) |
> | MP-04 / MP-11 | Accesibilidad (100 %) y (150 % + alto contraste) |
> | MP-05 / 06 / 07 | Seguridad · Notificaciones · Consentimientos |
> | MP-08 / 09 / 10 | Vacío «Todo al día» · Error parcial por dominio · Cargando |
> | 31 / 32 | «Mis datos» y «Certificados» = pantallas de referencia existentes |
>
> La versión anterior (sección `404-7795`, P-01 a P-14) queda como **wireframe**; su tablero de handoff (estados, escalado, App Shell y eventos) sigue vigente.

**Figma:** sección «Mi Perfil · Mi Cuenta (hub privado)» → https://www.figma.com/design/KYkGyj4aPR543B9RTYtMZq/?node-id=404-7795
**Prototipo:** flujo «Mi Perfil» (inicia en P-01).

**Objetivo de negocio:**
- Bajar las llamadas al Call Center y las visitas a sucursal por estado de trámites.
- Subir la autogestión, sobre las 214.649 visitas/mes actuales a «Actualización de perfil».
- Mejorar el SNEX y cumplir accesibilidad AA/AAA.

## Pantallas

| ID | Pantalla | Historia | Nodo |
|---|---|---|---|
| P-01 | Mi perfil (hub) | US-01 | ver sección |
| P-02 | Mis datos | US-01 | |
| P-03 | Editar teléfono (validación) | US-01 / US-05 | |
| P-04 | Cargas familiares | US-01 | |
| P-05 | Accesibilidad (100 %) | US-02 | |
| P-06 | Accesibilidad (150 % + alto contraste) | US-02 | |
| P-07 | Mis solicitudes en curso | US-03 | |
| P-08 | Detalle de solicitud (línea de tiempo) | US-03 | |
| P-09 | Sin solicitudes (vacío) | US-03 / US-05 | |
| P-10 | Error parcial por dominio | US-03 / US-05 | |
| P-11 | Cargando (skeleton) | US-05 | |
| P-12 | Seguridad y dispositivos | US-04 | |
| P-13 | Notificaciones | US-04 | |
| P-14 | Consentimientos | US-04 | |
| — | Tablero «US-05 · Handoff Mi Perfil» | US-05 | |

## Decisiones de diseño

- **Hub por bloques:** tarjeta del afiliado y luego Mi cuenta → Seguimiento → Configuración. Si hay un trámite que requiere acción, aparece un aviso arriba con acceso directo.
- **Mis datos:** paridad AS-IS. Nombre y RUT se muestran bloqueados y se indica que se corrigen en sucursal. Correo, teléfono y dirección se editan con verificación.
- **Cargas familiares:** solo lectura. La app no crea afiliaciones, así que agregar o quitar cargas lo hace el empleador o una sucursal.
- **Accesibilidad:**
  - Vista previa en vivo con una tarjeta real de solicitud y el contraste calculado.
  - Escala de texto en 100 / 115 / 130 / 150 %.
  - Ajustes: seguir el tamaño del teléfono, alto contraste, reducir animaciones y modo lector de pantalla.
- **Solicitudes:**
  - Filtros por dominio con contador.
  - Tarjeta con pictograma, trámite, etiqueta de estado, folio y fecha.
  - Detalle con resumen, alerta de acción requerida con su llamado a la acción, y línea de tiempo de 5 pasos.
- **Etiquetas de estado:** se distinguen por ícono, texto y color, nunca solo por color. Sin verde ni amarillo, por regla de marca; el rojo se usa solo para «Rechazada».

  | Estado | Colores | Contraste |
  |---|---|---|
  | En revisión | Navy sobre celeste 10 % | 15,6:1 |
  | Aprobada | Blanco sobre azul #094AFF | 6,1:1 |
  | Requiere acción | Azul con borde | 6,1:1 |
  | Rechazada | Rojo oscuro #B0102A sobre rosa | 6,1:1 |

- **Excepciones:**
  - Vacío: invita a explorar beneficios.
  - Error parcial: solo falla el dominio afectado, que tiene su propio «Reintentar» que recarga solo ese dominio.
  - Skeleton: replica la forma real de la pantalla.
- **Seguridad:**
  - Ingreso con huella o rostro (soft login).
  - Cambio de clave.
  - Un dispositivo activo a la vez, con la opción «Cambiar de dispositivo», que pide validar la identidad.
- **Notificaciones:** push por categoría, más correo y SMS. La campanita muestra siempre todo, y los avisos de seguridad no se pueden apagar.
- **Consentimientos:** los opcionales se activan y desactivan con un switch. Los obligatorios se muestran con su fecha de aceptación y un enlace para verlos.

## Reglas para casos borde

**Convivencia entre módulos AS-IS y evolucionados**
- Mi Perfil es un App Shell: encabezado, barra inferior, fondo y espaciados.
- Cada módulo es un plugin que se pinta dentro del shell.
- Los dominios aún no migrados se abren como «Vista clásica ↗», embebida dentro del shell, con el mismo encabezado y botón volver.

| Módulo | Ene 2027 | Desde feb 2027 |
|---|---|---|
| Mis datos / Actualización de perfil | AS-IS | Evolucionado |
| Licencias médicas | Nativo | Nativo |
| Centro de notificaciones | Nativo | Nativo |
| Créditos, Seguros, Ahorro | Vista clásica | Nativo |

**Accesibilidad del SO y de la app al mismo tiempo**
- Escala efectiva = escala del SO × escala de la app, con tope de 1,5.
- Las tarjetas crecen en alto (nunca tienen alto fijo) y los títulos no se truncan.
- Desde 130 %, la tarjeta de solicitud pasa a layout vertical.
- El área táctil mínima es 48 px.

| Token | Base | Máximo |
|---|---|---|
| `text/title` | 17/24 | 26/36 |
| `text/heading` | 18/24 | 27/36 |
| `text/body` | 16/22 | 24/33 |
| `text/caption` | 13/18 | 19,5/27 |
| `text/tag` | 12/16 | 18/24 |

## Analítica (hiper-taggeo)

16 eventos en snake_case, iguales en iOS y Android y sin datos personales (el folio va con hash). El detalle de cada evento está en el tablero de handoff:

`perfil_view`, `perfil_menu_click`, `datos_editar_click`, `datos_guardar`, `accesibilidad_cambio`, `solicitudes_view`, `solicitudes_filtro`, `solicitud_detalle_view`, `solicitud_accion_click`, `solicitudes_error_dominio`, `solicitudes_reintentar`, `solicitudes_vacio_cta`, `seguridad_biometria`, `dispositivo_cambio_inicio`, `notificaciones_toggle`, `consentimiento_toggle`.

## Componentes nuevos (frame «Componentes · Mi Perfil»)

- `Solicitud/Estado`: 4 variantes.
- `Solicitud/Tarjeta`: con pictograma intercambiable.
- `Perfil/Fila menú`: con etiqueta, detalle, contador y pictograma intercambiable.
- `Control/Switch`: activo e inactivo.
- `Privado/Encabezado`: título como propiedad.
- `Privado/Barra inferior`.

Se reutilizan `Login/Botón`, `Login/Campo` y los pictogramas.

## Pendientes y supuestos para validar

- **Datos de ejemplo:** folios, fechas y nombres son ficticios. Falta confirmar el formato real de folio por dominio.
- **Pasos de la línea de tiempo:** confirmar con negocio los pasos por dominio. Por ahora solo está la licencia médica.
- **Código por SMS:** falta la pantalla de ingreso del código al editar el teléfono.
- **Tokens del Design System Runtime:** los colores y textos están como valores, no como variables. Hay que conectarlos cuando exista la librería.

## Drawer privado (entrada a Mi Perfil)
Pantalla «Drawer privado · Mi cuenta» `538:11353` (Page 1, a la derecha de la sección v2). Flujo de prototipo «Drawer privado → Mi Perfil».
- Tarjeta del afiliado → **Mi Perfil** (datos y medios de pago) → hoy enlaza a MP-14.
- Grupo «Mi cuenta», fuera de Mi Perfil: Certificados (→ 32), Cargas familiares (→ MP-19), Solicitudes (→ MP-02, contador «en curso»), Configuración (notificaciones, accesibilidad y seguridad; pantalla interna pendiente).
- «Tus productos» en grilla de 2 columnas (mismos íconos que «Panel del menú/Variant2») y «Cerrar sesión».
- Sin amarillo ni verde: el botón amarillo y el punto verde del panel original se reemplazaron.
- Opciones del drawer (para decidir):
  - **Opción A** `543:11357`: todo en vertical con el diseño de filas original, en secciones Mi cuenta / Tus productos / ¿Necesitas ayuda?
  - **Opción B** `543:11510`: por áreas: Mi cuenta / Mis finanzas (Créditos, Ahorro) / Salud (Licencias médicas, Seguros) / Bienestar (Beneficios, Pensionados) / Turismo / ¿Necesitas ayuda?
  - La línea punteada celeste marca el pliegue de 812 px; bajo ella el drawer hace scroll.
- **MP-27 · Mi Perfil (desde drawer)** `548:11203`: destino del botón «Mi perfil» del drawer (opción A). Contiene solo datos y medios de pago: avatar, barra «Tu perfil está al 80 %» con atajo a la dirección (→ MP-17), aviso de verificación, Datos de contacto (editar → MP-15), Medios de pago (→ MP-18). Nombre, estado «Afiliada activa» y RUT van bajo el avatar como identidad (nunca editables); el avatar se cambia con el botón lápiz. Cargas familiares salió de Mi Perfil porque ahora está en el drawer.
- **MP-27 v2 (experiencia y accesibilidad):** datos de contacto como filas tocables (ícono, etiqueta con «Verificado», valor de 16 px y flecha), sin el botón «Editar datos de contacto». La dirección pendiente es una fila destacada con borde punteado y botón «+» (→ MP-17). Medio de pago: «Cuenta RUT · BancoEstado · termina en 4521». Notas de accesibilidad en el frame `557:11294`. Respaldo: `556:11267`.
- Íconos en Font Awesome Regular: `envelope` (correo), `message` (teléfono; `mobile` es Pro y el plugin no tiene Font Awesome Pro, así que se cambia en Figma), `location-dot` (dirección, instancia Pro), `credit-card` (medio de pago), `pen-to-square` (avatar).
- Datos de contacto como lista limpia: ícono de 24 px | etiqueta de 14 px gris + valor de 16 px, con separadores. La dirección pendiente va en azul con su ayuda debajo. Medio de pago con el mismo patrón de ícono, sin baldosa.

## Flujo Mi Perfil desde el drawer (sección `580:11461`, «Flujo · Mi Perfil (desde drawer)»)
Pantallas conectadas con flechas estilo FigJam y con prototipo:
- Drawer A → **MP-27 Mi Perfil**. Las filas de contacto tienen «Editar» o «Agregar» y abren hojas inferiores:
  - MP-27c Cambiar correo · MP-27d Cambiar teléfono (→ código SMS MP-16)
  - MP-27e Buscar dirección (buscador con sugerencias y «Usar mi ubicación actual») → MP-27f Confirmar dirección (depto e indicaciones)
- **MP-29 Medio de pago:** lista de cuentas con el componente `Cuenta bancaria` (`584:11531`, Seleccionada Sí/No: radio, borde azul y etiqueta «Aquí recibes tus pagos»). Tocar otra cuenta lleva a MP-29c (selección cambiada + «Recibir mis pagos en…»). «Agregar otra cuenta» abre la **hoja inferior** MP-29b sobre Medio de pago (selectores de Banco y Tipo de cuenta, y Número). Banco abre la hoja MP-29d (buscador y todos los bancos) y Tipo de cuenta abre la hoja MP-29e (opciones con radio); al elegir, vuelven a MP-29b. Se quitó «Último depósito».
- **MP-30 Editar perfil:** avatar con pictogramas o foto, y nombre para saludarte (el nombre legal y el RUT no se editan).
- **Biometría obligatoria:** todo guardado pasa por **MP-31 Confirmar con biometría** (huella o rostro, con alternativa «Usar mi clave») → **MP-27g** aviso «¡Listo! Guardamos tu cambio», que vuelve solo a Mi Perfil a los 2,5 s.

### Resultados de guardado y alias
- Componente **`Aviso de cambio`** (`594:12086`): Estado Éxito/Error × Tipo (Correo, Teléfono, Dirección, Cuenta nueva, Cuenta de pago, Perfil). Éxito en verde `#006E62` y Error en rojo `#B42318`, con un solo ícono transversal por estado (`circle-check` en éxito, `circle-xmark` en error), igual para todos los tipos. Textos cortos y cercanos («¡Listo! Cambiamos tu correo» / «Ups, no pudimos…» + «Reintentar»). Éxito dura 4 s; Error no se cierra solo.
- Cada flujo tiene su biometría (MP-31a–f) y su pantalla de éxito con el dato nuevo destacado (MP-27g/h/i/j, MP-29f/g).
- **Alias** («Te saludamos como …» en Mi Perfil, se edita en MP-30). Tablero «¿Dónde se ve tu alias?» (`597:11976`): inicio privado («Hola, Mari»), tarjeta del drawer y push/campanita. Nunca en documentos, certificados ni pagos (ahí va el nombre legal). Vacío = primer nombre legal; máx. 20 caracteres.
- **Editar todo a la vez:** en MP-27 el título «Datos de contacto» tiene el enlace «Editar todo» → **MP-27k · Editar mis datos** `694:12068` (correo, teléfono, dirección con selector que abre el buscador MP-27e, y depto opcional; un solo «Guardar cambios») → **MP-31g** biometría una sola vez → **MP-27l** aviso «¡Listo! Guardamos tus datos». La edición por dato (hojas inferiores) se mantiene para cambios puntuales.
- **Editar mis datos · un solo CTA y casos** (sin «Cancelar»; volver = salir sin guardar). «Guardar cambios» solo se habilita con todo completo y válido:
  - A · Sin llenar `738:12165`: placeholders, CTA deshabilitado, «Completa correo, teléfono y dirección para guardar».
  - B · Completo `738:12246`: CTA habilitado, aviso de biometría una sola vez.
  - C · Falta un dato `738:12340`: teléfono vacío en foco con «Falta tu teléfono para guardar», CTA deshabilitado.
  - D · Con errores `738:12430`: correo sin dominio, teléfono incompleto y dirección sin elegir de la lista, en rojo con mensaje claro; CTA deshabilitado y «Corrige los 3 datos marcados».
- **Más de 1 medio de pago:** MP-27m `745:12296`. La tarjeta «Medios de pago» muestra el contador («2 cuentas»), la cuenta principal con la etiqueta «Aquí recibes tus pagos», las demás cuentas debajo y el enlace «Cambiar o agregar cuenta ›», que lleva a Medio de pago (MP-29). Con 1 sola cuenta se mantiene la fila simple de MP-27.
- **Errores de formulario (estándar de industria: Material, Apple HIG, GOV.UK):** mensaje bajo el campo, en rojo con ícono, que dice cómo corregir con un ejemplo del formato; se conserva lo escrito; se valida al salir del campo (no mientras se escribe); el campo usa teclado de correo o numérico según corresponda.
  - Correo: «Ingresa un correo válido, por ejemplo nombre@correo.cl». Vacío: «Ingresa tu correo».
  - Celular: «Ingresa un celular de 9 dígitos, por ejemplo 9 1234 5678». Vacío: «Ingresa tu celular para guardar, por ejemplo 9 1234 5678». El +56 va fijo como prefijo.
  - Dirección: «Elige tu dirección de la lista de sugerencias».

## Flujo v2 · editar todo junto (sección `756:12316`)

Flujo aparte, en el que los datos de contacto se editan todos en una sola pantalla. Incluye prototipo y flechas con etiqueta.

**1 · Datos de contacto**
- V2-01 Mi Perfil → V2-02 Editar mis datos → V2-05 Biometría → V2-06 Éxito, que vuelve sola a V2-01.
- Casos: V2-02b Primera vez (sin datos), V2-03 Falta un dato (CTA deshabilitado), V2-04 Con errores (mensajes de la industria) y V2-07 Error al guardar (aviso rojo; los cambios se conservan).
- Siempre se editan todos los datos a la vez. Solo el correo y el celular piden biometría.
- Si solo cambias la dirección, se guarda directo: V2-08 → V2-09 «¡Listo! Guardamos tu dirección».
- La dirección es un solo campo con buscador. Se quitó «Depto, casa u oficina (opcional)».
- El celular lleva el prefijo **+56 fijo** (no editable, con separador), así la persona escribe solo «9 1234 5678».
- Ícono del celular: un teléfono de trazo regular dibujado en vector, porque la versión Free de FA6 no trae `mobile` en Regular. Reemplaza al ícono `message`.

**2 · Medios de pago (hasta 3 cuentas)**
- V2-10 1 cuenta, V2-11 2 cuentas, V2-12 3 cuentas (máximo).
- Con 3 cuentas, «Agregar otra cuenta» queda deshabilitado y aparece la nota «Llegaste al máximo de 3 cuentas. Para agregar otra, primero elimina una.».
- Cambiar cuenta principal: V2-13 → V2-14 Biometría → V2-15 Éxito.

**3 · Agregar cuenta (hoja inferior)**
- V2-20 vacía (CTA deshabilitado) → V2-21 completa → V2-23 Biometría → V2-24 Éxito (3 de 3).
- V2-22 con errores: «Elige el tipo de cuenta» / «Ingresa solo números, entre 8 y 12 dígitos».
- V2-25 titular distinto: «Esta cuenta no está a tu nombre · Usa una cuenta con tu RUT 12.345.678-9.».
- Selectores: V2-20a Elegir banco y V2-20b Tipo de cuenta.
- **Borrar todo (X):** el componente Campo (`497:10193`) tiene la propiedad booleana «Mostrar borrar», que muestra un `circle-xmark` gris de 24 px. Está activa en los campos con texto en los estados Default, Foco y Error, y apagada en los vacíos (placeholder). En el estado Verificado no aparece: el campo está en reposo y el sello «Verificado» ocupa ese lugar.
- **Dirección en texto libre:** es un campo de texto normal (Campo), sin buscador ni sugerencias, porque es un dato secundario. Ejemplo de placeholder: «Ej.: Av. Los Andes 1234, Providencia». Ya no existe el error «Elige tu dirección de la lista de sugerencias».
- **«Editar datos» abajo:** en la tarjeta de Mi Perfil, «Editar datos» es un botón píldora secundario de ancho completo y 48 px de alto, ubicado bajo los 3 datos de contacto. Así queda en la zona del pulgar y con un área táctil amplia. Se quitó el enlace del encabezado. Aplica a V2-01, V2-06 y V2-09.

### Medios de pago v2 · tarjeta, selección y eliminar
- **Tarjeta de cuenta (`584:11531`):**
  - El ícono es `credit-card` (antes era `building`).
  - El chip «Seleccionada» es compacto y va en la misma línea del banco, sin ícono, para que todas las tarjetas tengan la misma altura (84/82 px).
  - Tiene un botón «Más opciones» ⋮ (24 × 44 px).
- **Cambiar la cuenta seleccionada (solo con el radio):**
  - V2-11 y V2-12: «Guardar» deshabilitado.
  - V2-13: eliges otra cuenta y «Guardar» se habilita.
  - V2-13b: hoja de contexto «¿Cambiar tu cuenta de pago?», que muestra la cuenta de hoy y la del próximo pago, y explica:
    - aplica desde el próximo pago;
    - un pago en curso llega a la cuenta actual;
    - llega un correo de confirmación;
    - se puede volver a cambiar.
  - V2-14: biometría.
  - V2-15: éxito.
- **⋮ solo para eliminar.** La selección se hace con el radio, así que el menú no la repite.
  - V2-16 Opciones → V2-17 «¿Eliminar esta cuenta?» (botón rojo «Sí, eliminar» + «Cancelar») → V2-18 Biometría → V2-19 Éxito «Listo, eliminamos la cuenta».
  - Casos que bloquean: V2-19b es tu cuenta seleccionada («Elegir otra cuenta») y V2-19c es tu única cuenta («Agregar otra cuenta»).

### Tablero para la PO (FigJam)
- **Archivo:** [Mi Perfil v2 · Flujo para PO](https://www.figma.com/board/NfeLrquB5RIrG4qpVmSjQg), en el equipo «Equipo UX».
- **Secciones:** 1 · Datos de contacto, 2 · Cambiar cuenta seleccionada, 3 · Agregar cuenta y 4 · Eliminar cuenta. Cada sección parte con una píldora de entrada y tiene una decisión en rombo donde el flujo se divide.
- **Conectores nativos de FigJam:** cada uno está anclado a la pantalla o al rombo, así que siguen pegados al mover los nodos.
  - Azul continuo: camino principal.
  - Rojo punteado: error o caso que bloquea.
  - Gris punteado: selectores.
- **Pantallas:** son imágenes exportadas desde el archivo de diseño (sección `756:12316`). Si cambia el diseño, hay que volver a exportarlas.
- **Notas de reglas:** arriba a la derecha (biometría, +56, hasta 3 cuentas, no eliminar la cuenta seleccionada ni la única).
- **Ejemplo de cuentas:** TAPP es la cuenta seleccionada.

### Flujo PO en el archivo de diseño (sección `756:12316`)
- La sección se renombró a «Flujo PO · Mi Perfil v2 (editar todo junto)» y se reordenó como el tablero de FigJam:
  - encabezado, leyenda y 5 reglas;
  - 4 carriles: datos de contacto, cambiar cuenta, agregar cuenta y eliminar cuenta;
  - una píldora de entrada en cada carril;
  - rombos de decisión en los 4 carriles, con el estilo de «Decisión · respuesta API» (`182:6915`): azul oscuro y texto blanco Figtree Bold 18.
    - Datos: ¿Datos completos y válidos? → ¿Cambiaste correo o celular? → ¿Se guardó bien?
    - Cambiar cuenta: ¿Cuántas cuentas tienes? (1 / 2 / 3) y ¿Biometría OK? (si no, vuelve sin cambios).
    - Agregar: ¿Tienes menos de 3 cuentas? → ¿Datos válidos? → ¿Está a tu nombre? (antes de pedir biometría).
    - Eliminar: ¿Qué cuenta quieres eliminar? (otra / la única / la seleccionada) y ¿Biometría OK?
- **Conectores reales:** son 41 copias del conector de FigJam que se pegó en el archivo (`775:13728`, ya eliminado). La API no permite crear conectores en archivos de diseño, pero sí copiar uno existente y anclarlo a frames. Están pegados a las pantallas, así que siguen a los nodos al moverlos.
  - Azul: camino principal.
  - Rojo punteado: error o caso que bloquea.
  - Gris punteado: selectores.
- Para agregar más conectores: copiar uno de la sección y cambiar `connectorStart` / `connectorEnd`.

### Regla: ningún dato de contacto es obligatorio
- En «Editar mis datos» se guarda lo que la persona cambie, aunque falte la dirección u otro dato. Por lo general el empleador ya entrega el teléfono y el correo, y lo que suele faltar es la dirección.
- Solo bloquea un dato mal escrito: correo inválido o celular incompleto (V2-04).
- «Guardar cambios» se deshabilita solo cuando no hay nada escrito o cambiado (V2-02b).
- V2-03 pasó de «Falta un dato» a «Sin dirección (igual guarda)»: cambió el correo, no tiene dirección y el CTA está habilitado, con el aviso «Puedes guardar aunque falte tu dirección. Agrégala cuando quieras.».
- En el flujo PO, la decisión ahora es «¿Algún dato mal escrito?». Si la respuesta es sí, lleva a V2-04; si es no, sigue a «¿Cambiaste correo o celular?».
- **Sin sello «Verificado»:** se quitó el sello de los campos. Los 12 campos que lo usaban pasaron a Default con la X para borrar, y la variante Verificado del componente Campo (`497:10193`) quedó sin el sello.
- **Sin aviso resumen de errores:** se quitó «Revisa los 2 datos marcados en rojo.» de V2-04 y de MP-27k D. Cada campo ya muestra su propio error.
- **Sin alias ni aviso de seguridad en Mi Perfil v2:** se quitó el chip «Te saludamos como María» de las 10 pantallas v2 en que aparecía. También se quitó el aviso «Por tu seguridad, si cambias tu correo o celular te pediremos tu huella o rostro.» de V2-01, V2-06 y V2-09. El flujo anterior («Flujo · Mi Perfil (desde drawer)») todavía tiene el alias.

### Navegación y fondo según «Mi perfil-navegacion» (`788:14107`)
- El componente `v2/Encabezado` (`419:8407`, 87 copias en todos los flujos de Mi Perfil) quedó como la referencia:
  - barra de estado con 9:41 (Figtree Bold 14) e íconos de señal, wifi y batería;
  - flecha simple para volver, sin el círculo blanco con sombra;
  - título en Figtree Bold 18, color `#131252`.
- El área táctil de «Volver» sigue siendo de 44 px y conserva sus enlaces de prototipo.
- Las 87 pantallas que usan ese encabezado tienen fondo sólido `#F4F4F8`.
- Fuente: la referencia usa Averta PE y Rawson Pro, que no cargan en el plugin. El zip «averta-alt» trae Muli (Mulish), no Averta. Se mantiene Figtree.

## Flujo v3 · editar todo junto, incluidas las cuentas (sección `870:14458`)

«Flujo PO · Mi Perfil v3 (edición unificada: contacto + cuentas)», bajo la sección v2 (que queda como respaldo). Ya no existe la pantalla aparte de Medio de pago: «Editar datos» abre una sola pantalla con contacto y cuentas.

- **U-01 Mi Perfil:** solo lectura, con un único «Editar datos».
- **U-02 Editar mis datos:** bloque «Datos de contacto» (correo, celular +56, dirección) y bloque «Medios de pago» a ancho completo (hasta 3 cuentas, radio para elegir dónde recibes los pagos, basurero para eliminar, «Agregar otra cuenta»). Aviso: «Si cambias tu correo, celular o tus cuentas, te pediremos tu huella o rostro una sola vez.»
- **U-03 Con cambios:** cambia la cuenta seleccionada y una cuenta queda «por eliminar» (tachada, borde punteado, «Se eliminará al guardar» + «Deshacer»). Nada se borra hasta guardar. La cuenta seleccionada no se puede eliminar (basurero deshabilitado).
- **U-04 Agregar cuenta (hoja):** misma hoja de siempre; «Agregar a mi lista» suma la cuenta sin pedir biometría (se confirma al guardar).
- **U-05 Cuenta nueva · 3 de 3:** la cuenta nueva aparece con «Nueva» en el detalle; «Agregar otra cuenta» deshabilitado con la nota del máximo.
- **U-06 Revisa tus cambios (hoja):** resumen de todo (cuenta de hoy → desde el próximo pago, correo nuevo, cuenta a eliminar, pago en curso, correo de confirmación) → «Confirmar con huella o rostro» / «Seguir editando».
- **U-07 Biometría una sola vez** → **U-08 Éxito** «¡Listo! Guardamos tus cambios», vuelve sola a Mi Perfil.
- **Rombos:** ¿Algún dato mal escrito? (sí → error por campo, como V2-04) → ¿Cambiaste correo, celular o cuentas? (solo dirección → guarda directo, como V2-08/09) → ¿Se guardó bien? (no → aviso de error con cambios conservados, como V2-07).
- **Componente `Cuenta bancaria` (`584:11531`):** nueva propiedad «Acción» = Menú (la de siempre, ⋮) · Eliminar (basurero; deshabilitado si está seleccionada) · Por eliminar (tachada + Deshacer). Las instancias anteriores siguen en «Menú».
- Pendiente: el fondo de la hoja U-04 todavía muestra la lista de cuentas de la v2.

### Ajuste v3.1 · contacto y medio de pago en una sola tarjeta
- En U-01 y U-08 (Mi Perfil), «Medio de pago» va dentro de la misma tarjeta que «Datos de contacto», separado por una línea y su propio título. «Editar datos» queda al final de esa tarjeta, porque edita todo lo que está arriba.
- En las pantallas de edición (U-02, U-03, U-05 y los fondos de U-04 y U-06) se aplicó lo mismo: un solo bloque con los campos y las cuentas.
- Componente `Cuenta bancaria` (584:11531): se ocultó el ícono de tarjeta (quedaba pegado al de eliminar y se confundía). Si el nombre del banco es largo, la etiqueta «Seleccionada» baja a una segunda línea y la fila crece en alto.
- Respaldo de la sección anterior: `878:14945`.

### Casos de error y limitaciones (v3, fila inferior de la sección `870:14458`)
- **U-09 Error en el campo** (`899:15458`): correo sin dominio y celular incompleto, cada uno con su mensaje en rojo bajo el campo; «Guardar cambios» deshabilitado hasta corregir.
- **U-10 Solo dirección** (`899:15594`): se guarda directo, sin resumen ni biometría; aviso «¡Listo! Guardamos tu dirección».
- **U-11 Error al guardar** (`899:15684`): aviso rojo «Ups, no pudimos guardar tus cambios · Siguen aquí. Inténtalo de nuevo.»; los cambios se conservan.
- **U-12 Límite · cuenta seleccionada** (`899:15745`): la cuenta donde recibes tus pagos no se puede eliminar; nota «Para eliminarla, primero elige otra.»
- **U-13 Borrar tu única cuenta** (`899:15860`): la única cuenta sí se puede eliminar. Queda «Se eliminará al guardar» con «Deshacer» y el aviso «Si la eliminas, no tendrás una cuenta para recibir tus pagos hasta que agregues otra.». Al guardar, Mi Perfil queda como U-15.
- **U-14 Agregar cuenta con errores** (`899:15975`): «Elige el tipo de cuenta.» y «Ingresa solo números, entre 8 y 12 dígitos.»; «Agregar a mi lista» deshabilitado.
- El máximo de 3 cuentas sigue en U-05. Las pastillas de caso del flujo ahora dicen «Caso · ver U-09/U-10/U-11».
- U-06 «Revisa tus cambios» se rediseñó como un resumen ordenado: correo, cuenta de pago (con «Antes: TAPP») y cuenta eliminada; CTA «Confirmar datos».
- **U-15 Mi Perfil sin cuentas** (`903:15834`) y **U-16 Editar sin cuentas** (`903:15917`): una persona puede no tener ninguna cuenta registrada. Se muestra «Aún no tienes una cuenta · Agrégala para recibir tus pagos y beneficios.»; en Mi Perfil con el enlace «Agregar cuenta» (abre Editar con la hoja U-04) y en Editar con el botón «Agregar cuenta». La primera cuenta que agregas queda seleccionada sola.
- **Regla de la cuenta seleccionada:** si tienes otras cuentas, no se puede eliminar; su papelero se ve gris y al tocarlo aparece la nota de U-12 («Para eliminarla, primero elige otra.»).

### Ajuste v3.2 · eliminar sin deshacer, biometría real y «Guardar cambios» fijo
- **Eliminar una cuenta siempre pide confirmación** («¿Eliminar Banco de Chile?» · «Sí, eliminar» / «Cancelar»). Al confirmar, la cuenta sale de la lista; **no hay «Deshacer»** (el servicio no lo permite). El cambio se confirma con biometría al guardar.
  - U-17 (`920:16615`): cuenta no seleccionada.
  - U-12 (`920:16393`): la seleccionada, con otras cuentas. Recomienda elegir dónde recibir los pagos: otra cuenta (la primera, «Recomendada») o **«Ninguna por ahora»** («No podremos depositarte hasta que elijas una.»).
  - U-13 (`920:16513`): tu única cuenta («no tendrás dónde recibir tus pagos hasta que agregues otra»).
  - Se quitó el estado «Por eliminar / Deshacer» de U-03 y U-11.
- **U-18 Mi Perfil sin cuenta elegida** (`920:16887`): «Aún no eliges dónde recibir tus pagos · Elegir cuenta».
- **Biometría real:** U-07 muestra la prueba de vida del rostro del flujo de crear clave (`920:17248`, copia de «Liveness»), sin cédula ni chip. «Confirmar datos» lleva directo a ella.
- **«Guardar cambios» siempre visible:** en las pantallas de edición va en un «Pie fijo» abajo (fijo al desplazar en el prototipo de Figma).
