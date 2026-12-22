# Flujos y pantallas

Fuente de verdad de la UI actual y de lo que falta. El copy visible va en
español, aunque todavía quedan pantallas con texto provisional en inglés. Las
rutas siguen en inglés, como el resto de `src/app/`.

El dato importante del último cambio ya está reflejado en la app: el preview 3D
aparece en las fichas (`OrbitPreview`) y el objeto también se puede colocar
desde el tab `Pivot` con `PivotArView` en Android. La experiencia ya no es solo
una promesa en documentación.

Todavía no existe un `Project` unificado. Hoy la navegación real separa
`Model` y `Module`.

---

## Lo que ya funciona

- Acceso con Google o sesión local.
- Elección de rol una sola vez, con cambio posterior desde Cuenta.
- Library con búsqueda, filtros y catálogo de muestra/Firebase.
- Fichas de modelo y de módulo con preview 3D.
- Tab `Pivot` con visor AR, chequeo de soporte, permiso de cámara y anclaje
  local.
- Tienda como espacio de descubrimiento.
- Cuenta y panel de admin básicos.
- PoC de sala en `/poc` para prueba técnica.

---

## Reglas de flujo

1. **No se entra a Pivot vacío a la cámara.** Si `Pivot` no puede abrir AR,
   muestra estado de soporte, permiso o vista de emulación. No hay una pantalla
   negra como home.
2. **Library es anterior.** Elegir módulo o modelo ocurre ahí, o tocando una
   tarjeta ya visible en Tienda.
3. **Añadir a Pivot** es el CTA de la ficha de modelo. **Agregar a Pivot** es el
   CTA de la ficha de módulo.
4. **Un modelo, varias entradas.** El mismo GLB puede aparecer como experiencia
   de catálogo, como prueba AR o como muestra.
5. **Una sola superficie AR** a la vez. La vista nativa vive dentro de
   `/(tabs)/pivot`.
6. **La sala es efímera**. El proyecto o el modelo son permanentes; la sesión de
   aula no.
7. **En una sala en vivo** todavía no hay Library ni comunidad dentro del mismo
   flujo. Eso sigue pendiente.
8. **Guardar no es publicar.** Añadir a Pivot no mete el modelo en un catálogo
   público.
9. Arranque actual: primera vez -> `/login` -> `/role` -> `/(tabs)/library`.

---

## Mapa real de rutas

```
Entrada          Tabs / detalle                         Estado
───────          ──────────────                         ──────
login            /login                                 acceso
privacy          /privacy                               consentimiento ARCore
terms            /terms                                 aviso legal
role             /role                                  elección de rol
account          /account                               perfil
admin            /admin                                 curación / subida
poc              /poc                                   instrumento de Etapa 0

Tabs
----
library          /(tabs)/library                        catálogo y búsqueda
tienda           /(tabs)/tienda                         descubrimiento
pivot            /(tabs)/pivot                          visor AR / anclaje local
comunidad        /(tabs)/comunidad                      feed de muestra
escanear         /(tabs)/escanear                       código de sala

Detalle
-------
model            /model/[id]                            ficha de modelo
module           /module/[id]                           ficha de módulo AR
```

Lo que no existe todavía:

- `/project/[id]`
- `/ar/[projectId]`
- `/publish`
- `/publish/[id]`
- `/user/[id]`
- `/room/new`
- `/room/[code]`
- `/room/[code]/session`
- `/room/[code]/end`
- `/room/[code]/report`

---

## Inventario de pantallas

Leyenda de estado: **implementada** · **parcial** · **pendiente**.

### A. Acceso y legal

| ID | Pantalla | Ruta | Estado | Qué hace hoy |
|---|---|---|---|---|
| A1 | Login | `/login` | implementada | Google si hay Firebase, sesión local si no lo hay. Enlaces a Términos y Privacidad. |
| A2 | Privacidad ARCore | `/privacy` | implementada | Consentimiento de cámara y Cloud Anchors. |
| A3 | Términos | `/terms` | implementada | Uso de la app y límites del build actual. |
| A4 | Rol | `/role` | implementada | Profesora/profesor o estudiante. Se puede cambiar luego en Cuenta. |

### B. Descubrir y elegir

| ID | Pantalla | Ruta | Estado | Qué hace hoy |
|---|---|---|---|---|
| B1 | Library | `/(tabs)/library` | implementada | Catálogo con búsqueda, módulos AR y modelos. No es el visor. |
| B2 | Ficha de modelo | `/model/[id]` | implementada | Preview 3D, metadatos y CTA `Añadir a Pivot`. |
| B3 | Ficha de módulo AR | `/module/[id]` | implementada | Preview 3D, tracking, anclaje, superficie y dispositivo. CTA `Agregar a Pivot`. |
| B4 | Tienda | `/(tabs)/tienda` | implementada | Descubrir experiencias, filtrar por tipo y abrir detalle. |
| B5 | Comunidad | `/(tabs)/comunidad` | parcial | Feed de muestra y panel lateral. El tablero real aún no existe en el teléfono. |
| B6 | Escanear | `/(tabs)/escanear` | parcial | Entrada por código de 6 dígitos. El escáner QR sigue siendo un hueco. |

### C. Pivot y AR

| ID | Pantalla | Ruta | Estado | Qué hace hoy |
|---|---|---|---|---|
| C1 | Pivot | `/(tabs)/pivot` | implementada | Visor AR, control de soporte, permiso de cámara y colocación local del modelo. |
| C2 | Estado de soporte | misma C1 | implementada | Muestra si falta cámara, ARCore o hardware compatible. |
| C3 | Vista de emulación | misma C1 | implementada | En emulador no hay AR real; muestra estado y permite probar la UI. |
| C4 | Detalle AR dedicado | `/ar/[projectId]` | pendiente | Aún no existe como ruta separada; hoy la sesión vive dentro del tab Pivot. |

### D. Cuenta y curación

| ID | Pantalla | Ruta | Estado | Qué hace hoy |
|---|---|---|---|---|
| D1 | Cuenta | `/account` | implementada | Identidad, rol, términos, privacidad, salida y acceso a admin si corresponde. |
| D2 | Admin | `/admin` | implementada | Subida de GLB al catálogo. Solo curación básica por ahora. |
| D3 | Cola de moderación | `/admin/queue` | pendiente | Todavía no existe la cola de aprobación/rechazo. |
| D4 | Compartir | sheet del sistema | pendiente | Falta compartir el modelo o proyecto con link y QR. |

### E. Sala

| ID | Pantalla | Ruta | Estado | Qué hace hoy |
|---|---|---|---|---|
| E1 | Crear sala | `/room/new` | pendiente | Todavía no hay flujo producto de sala. |
| E2 | Lobby | `/room/[code]` | pendiente | Falta esperar participantes y mostrar el código a tamaño pizarra. |
| E3 | Sesión host | `/room/[code]/session` | pendiente | Falta anclar, publicar ancla y avanzar pasos. |
| E4 | Sesión alumno | `/room/[code]/session` | pendiente | Falta resolver ancla y mostrar el estado de "no lo veo". |
| E5 | Cierre | `/room/[code]/end` | pendiente | Falta cerrar entradas a la sala. |
| E6 | Informe | `/room/[code]/report` | pendiente | Falta el resumen postclase. |

---

## Flujos actuales

### 1. Primera vez

`/login -> /role -> /(tabs)/library`

Si la persona toca Privacidad desde Login o se llega a `/poc`, se pide el
consentimiento de ARCore antes de hostear una sala.

### 2. Elegir y guardar

`/(tabs)/library -> /model/[id] o /module/[id] -> Añadir/Agregar a Pivot -> /(tabs)/pivot`

Este es el flujo que ya deja ver el objeto 3D y lo lleva al visor AR.

### 3. Probar AR

`/(tabs)/pivot -> soporte/cámara/modelo -> colocación local`

Si el dispositivo no soporta ARCore, si falta la cámara o si se usa un
emulador, la app degrada a estado informativo en vez de fingir que todo está
listo.

### 4. Descubrir experiencias

`/(tabs)/tienda -> filtro -> ficha -> Pivot`

Tienda hoy descubre. La compra todavía no existe.

### 5. Comunidad

`/(tabs)/comunidad`

Es un feed de muestra con panel lateral. Falta el tablero web y falta el flujo
de hilos real en el teléfono.

### 6. Escanear

`/(tabs)/escanear`

Hoy se entra con código manual de 6 dígitos. El hueco del QR está preparado,
pero la cámara de escaneo todavía no está montada.

### 7. Publicar

No existe todavía como pantalla producto.

Hoy la subida está concentrada en `/admin` y solo sirve para curar el catálogo,
no para publicar libremente desde cualquier cuenta.

### 8. Sala

Solo existe como PoC en `/poc`.

El flujo de producto de sala, lobby, anclaje compartido, dashboard del docente y
reporte final sigue pendiente.

---

## Qué falta

- Unificar la nomenclatura de `Model` y `Module` en una experiencia de
  `Project`, si se decide ese camino de producto.
- Ruta dedicada `/ar/[projectId]`.
- Flujo real de salas.
- Publicación desde cualquier cuenta.
- Perfil público de autor.
- Cola de moderación.
- QR de cámara en `Escanear`.
- Tablero real de Comunidad.
- Traducción completa del copy que todavía está en inglés en Login, Role y
  algunos textos legales.

---

## Relación con lo ya construido

| Hoy | Mañana |
|---|---|
| `/(tabs)/pivot` = visor AR y anclaje local | `/(tabs)/pivot` = centro visual, con AR más completo |
| `/model/[id]` y `/module/[id]` separados | Una ficha unificada si se adopta `Project` |
| `Library` mezcla módulos y modelos | `Library` como catálogo más rico, sin perder el filtro actual |
| `/admin` sube GLB | `/admin` cura y `/publish` crea contenido |
| Comunidad es un feed de muestra | Comunidad web + tablero real |
| Escanear es código manual | Escanear con cámara y QR |
