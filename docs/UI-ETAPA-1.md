# Etapa 1 — capa de interfaz

Qué se construyó, de dónde salió cada pantalla y en qué se aparta de los
mockups. El mapa de flujos y el inventario completo de pantallas viven en
`docs/FLUJOS-Y-PANTALLAS.md`; este archivo resume la implementación de la
interfaz y deja claro qué ya se ve hoy.

El cambio más visible de esta iteración ya está funcionando: el preview 3D
aparece en las fichas y el visor AR de `Pivot` ya coloca el objeto en Android.
La pantalla dejó de ser solo estructura.

## Mapa de rutas

```
src/app/
  _layout.tsx        carga Inter, monta la sesión y hace de guardia de rutas
  index.tsx          redirige a Library
  login.tsx          entrada con Google o sesión local
  role.tsx           "I teach" / "I am in class"
  privacy.tsx        aviso de ARCore y Cloud Anchors
  terms.tsx          términos de uso
  account.tsx        cuenta, rol y accesos
  admin.tsx          subida de modelos GLB
  poc.tsx            instrumento de medida de la Etapa 0
  (tabs)/
    _layout.tsx      barra inferior de cinco destinos
    library.tsx      catálogo, búsqueda y mezcla de modelos/módulos
    tienda.tsx       descubrimiento de experiencias
    pivot.tsx        visor AR y colocación local
    comunidad.tsx    feed de muestra
    escanear.tsx     código de sala, con hueco para QR
  model/[id].tsx     ficha del modelo con preview 3D
  module/[id].tsx    ficha del módulo AR con preview 3D
```

Los primitivos compartidos viven en `src/components/`: `pressable-scale`,
`search-field`, `model-card`, `experience-card`, `states`, `tab-bar`,
`orbit-preview`, `subnav`, `screen-header` y `action-button`.

## Assets

Los iconos de la copia open source son SVG propios en `assets/icons/`; los
assets exportados de Figma se retiraron porque no son del proyecto. Se importan como componentes gracias al
transformer declarado en `metro.config.js`, así que aceptan `color` y tamaño sin
perder nitidez.

## Dónde la implementación se aparta del mockup, y por qué

**El detalle ya muestra un objeto 3D.** `OrbitPreview` se usa en `/model/[id]`
y `/module/[id]`, así que la ficha deja de ser una pantalla de texto. No es el
visor AR completo, pero sí el primer punto donde el objeto ya aparece y se puede
rotar.

**El CTA principal del detalle cambió.** En lugar de un "Add To Library" de
marketplace, el modelo usa `Añadir a Pivot` y el módulo usa `Agregar a Pivot`.
La app todavía no tiene compra real, así que el CTA lleva al espacio de uso, no a
una tienda con precio.

**No existe `/ar/[projectId]` todavía.** El mockup ideal separa la cámara en una
ruta propia, pero hoy el visor AR vive dentro de `/(tabs)/pivot`. Es una
decisión temporal, no un olvido.

**El tab Pivot ya monta la vista AR nativa.** Antes era solo un placeholder de
arquitectura; ahora chequea soporte, pide permiso de cámara y coloca un modelo
en una superficie local en Android.

**La pantalla de rol no estaba en Figma.** La app necesita distinguir entre
quien da clase y quien asiste para los flujos de sala. Por eso existe
`/role`, aunque no tenga mockup.

**`Comunidad` y `Escanear` siguen siendo parciales.** La primera es un feed de
muestra y la segunda solo resuelve código manual. Ambas tienen el espacio
reservado para el flujo que falta, pero no la experiencia final.

**Todavía quedan textos en inglés.** `Login`, `Role`, `Terms` y parte del copy
legal aún no pasaron por la última vuelta de localización. La base visual ya está
en español, pero este último paso sigue pendiente.

## Estados que cubre cada pantalla

| Pantalla | loading | vacio | error |
|---|---|---|---|
| Login | botón con spinner | sesión local sin Firebase | error de inicio de sesión |
| Role | sin carga | — | — |
| Library | skeletons con el alto real de la card | sin catálogo y sin resultados de búsqueda | mensaje con reintento |
| Ficha de modelo | preview mientras resuelve | — | "ya no existe en el catálogo" |
| Ficha de módulo | preview mientras resuelve | — | "este módulo ya no está disponible" |
| Pivot | estado de soporte y permiso de cámara | la hoja del modelo sigue visible | error de ARCore o de colocación |
| Tienda | skeletons | sin resultados | mensaje con reintento |
| Comunidad | spinner de refresh | feed de muestra vacío no aplica | — |
| Escanear | campo listo | hueco del escáner QR | código inválido o Firebase ausente |
| Admin | botón en carga durante la subida | sin archivo seleccionado | tipo de archivo, tamaño o fallo de subida |

## Lo que falta de la Etapa 1

- Probar el flujo completo en dispositivo físico con cámara y ARCore.
- Configurar Firebase real en este entorno: `google-services.json` y
  `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
- Completar `EXPO_PUBLIC_ADMIN_EMAILS` y las reglas reales de Firestore y
  Storage.
- Generar miniaturas de catálogo en la subida.
- Montar la ruta dedicada de AR y, después, el flujo de sala.
- Terminar la traducción de Login, Role y textos legales que todavía están en
  inglés.
- Reemplazar los huecos de `Comunidad` y `Escanear` por sus flujos finales.

## Cómo se usa esto en la práctica

- `Library` elige.
- `model/[id]` y `module/[id]` muestran el objeto 3D y el contexto.
- `Pivot` lo coloca.
- `Account` controla rol y acceso a admin.
- `Admin` sube GLB al catálogo.

Ese es el corte real de la Etapa 1 hoy. Lo que viene después ya no es UI de
arranque: son sala, publicación y colaboración.
