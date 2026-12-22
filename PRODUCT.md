# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Profesores y estudiantes de colegios en República Dominicana y LatAm. **Ambos
roles tienen cuenta propia con Google.**

El profesor prepara una lección y la dirige desde su teléfono: crea una sala,
ancla el objeto en el aula y controla el paso activo. El estudiante entra a esa
sala con un código y observa el mismo objeto en la misma posición física real,
desde su propio dispositivo.

Un tercer rol operativo, por ahora una sola persona (el dueño del proyecto):
sube y cura los modelos 3D del catálogo.

## Product Purpose

Pivot lleva objetos 3D educativos al espacio físico del aula de forma que toda
la clase los vea en el mismo sitio a la vez. El éxito no es que la app se vea
bien: es que en una clase de 45–60 minutos el profesor pueda anclar un objeto y
que la mayoría de los estudiantes lo resuelvan en su dispositivo sin que la
lección se caiga.

## Positioning

AR **colaborativa real**: un ancla física compartida vía ARCore Cloud Anchors,
no AR individual sincronizada solo por estado. Sin pre-escaneo del aula y sin
hardware especial: funciona en teléfonos Android que los colegios ya tienen.

## Operating Context

- Un salón de clases con 10–15 estudiantes y sus teléfonos, en una sesión de
  45–60 minutos. La sala es efímera: dura la clase.
- La calidad del anclaje depende de la luz y de la textura de las superficies.
  Un escritorio o un piso con textura funciona; una pared lisa y vacía no. El
  profesor necesita saber esto **dentro de la app**, no en un manual.
- El profesor tiene poco tiempo y la clase esperando: cualquier flujo que
  dependa de que todo salga bien a la primera es un flujo roto.
- Conectividad de colegio, no de oficina: hostear y resolver anclas pasa por
  internet.

## Capabilities and Constraints

- **Etapa 1 (en construcción):** login con Google, biblioteca de modelos con
  búsqueda, visor AR individual (un usuario, un modelo) y un panel de subida de
  modelos 3D. La sala compartida llega en la Etapa 3.
- El panel de administración vive **dentro de la app**, accesible solo para la
  cuenta del dueño. No es una herramienta aparte.
- Requiere un *development build* de Expo, no Expo Go: hay un módulo nativo.
- Requiere un Android compatible con ARCore. La app se declara `required` para
  AR: sin ARCore no se instala.
- Solo una superficie AR (`<PivotArView />`) montada a la vez.
- Con autorización por API key, un Cloud Anchor vive 1 día. TTL mayor exige
  autorización *keyless* con servidor propio (Etapa 8).
- Copy de la app en español.

## Brand Commitments

- Nombre: **Pivot**.
- El archivo de Figma "Pivot" es la fuente de verdad de los tokens visuales.
  Están destilados en `DESIGN-GUIDELINES.md` e implementados en
  `src/theme/tokens.ts`.
- Tema oscuro fijo y un solo acento (`#8AFF3E`). No se invierte a claro.
- Navegación inferior de cinco destinos, con **Pivot** al centro en un
  círculo grande: **Inicio**, **Tienda**, **Pivot**, **Comunidad**,
  **Escanear**. El perfil no va en la barra: queda arriba a la derecha,
  como en Library. Tienda es donde se descubren (y más adelante se compran)
  proyectos. Escanear es el QR / código de sala, como en Assemblr y
  JigSpace. Comunidad es el hilo social (tablero en la web). El visor AR
  no es un tab. Mapa: `docs/FLUJOS-Y-PANTALLAS.md`.

## Evidence on Hand

- Mockups reales en Figma: Login `5:39`, Library Home `34:106`, Library Detail
  `36:323`, Pivot AR `40:440`, Pivot Open `39:102`.
- PoC de Cloud Anchors implementado y compilando; su prueba de campo con dos
  teléfonos está **pendiente** y sus números aún no existen (`docs/POC-RESULTS.md`).
- **No hay modelos 3D reales todavía.** El catálogo se puebla con contenido de
  muestra explícitamente marcado como tal, listo para sustituir. No inventar un
  catálogo de módulos, autores ni descargas que no existen.
- El módulo educativo "La llegada de Colón a La Española" es el primero
  planificado (Etapa 2), no un contenido existente.

## Product Principles

1. **La clase no se cae.** Todo flujo AR necesita una salida cuando el anclaje
   falla; degradar es mejor que bloquear.
2. **El profesor va contra el reloj.** Menos pasos, estado siempre visible, y
   nunca dejarlo adivinando si algo está cargando o fallando.
3. **Enseñar la condición física, no esconderla.** La calidad del entorno
   (luz, textura) es parte de la interfaz, no un detalle técnico.
4. **Contenido honesto.** Lo que no existe todavía se muestra como vacío o
   muestra, nunca como catálogo lleno de humo.
5. **Una sola base de código.** Todo lo que no sea la capa nativa de AR se
   escribe una vez y sirve para iOS en la Etapa 6.

## Accessibility & Inclusion

- El público incluye **menores de edad con cuenta propia**. El consentimiento y
  el manejo de datos deben cumplir las políticas de Play Store para entornos
  educativos; lo implementado y lo pendiente está en `docs/PRIVACY-ARCORE.md`.
- Objetivos base: contraste WCAG AA (body ≥4.5:1), objetivos táctiles ≥48dp en
  Android, y soporte de Dynamic Type y reduced motion.
