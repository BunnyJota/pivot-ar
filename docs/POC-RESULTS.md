# PoC Cloud Anchors — resultados de la prueba de campo

> Estado: **pendiente de ejecutar**. La app compila y está lista; falta correr la
> prueba con los dos teléfonos físicos y rellenar las tablas.

## Objetivo

Validar la hipótesis de la Etapa 0: dos dispositivos pueden compartir un ancla
por Cloud Anchors con una tasa de resolución utilizable en un aula. Si la tasa
de éxito en interior con luz normal baja del ~70 %, hay que replantear la
estrategia de anclaje antes de construir encima.

## Cómo ejecutar la prueba

1. `ARCORE_API_KEY` definida en el entorno y `google-services.json` en la raíz
   (ver `docs/SETUP.md`). Si cambió la clave, volver a correr
   `npx expo prebuild -p android --clean`.
2. Conectar el teléfono A por USB y correr `npm run android`; repetir con el
   teléfono B (o instalar el mismo APK de `android/app/build/outputs/apk/debug`).
3. En el teléfono A: aceptar el aviso de privacidad, esperar `tracking` con
   calidad `sufficient/good` (barrer el suelo o la mesa despacio), pulsar
   **Hostear sala** y anotar el código de 6 dígitos.
4. En el teléfono B: **Unirse con código**, introducir el código y apuntar la
   cámara a la misma zona que mapeó A.
5. Éxito = el cubo verde aparece en B en el mismo sitio físico que en A.
6. Repetir 10 veces por condición, moviendo el ancla de sitio entre intentos.
7. La pantalla del PoC muestra `elapsedMs` de host y resolve en el log inferior;
   ahí están los segundos que piden las tablas.

## Resultados

### Tasa de éxito al resolver

| Condición | Intentos | Resueltos | Tasa | Mediana s hasta resolver |
|---|---|---|---|---|
| Interior, luz de día, suelo con textura | | | | |
| Interior, luz artificial, mesa con textura | | | | |
| Interior, luz baja | | | | |
| Superficie lisa sin textura (peor caso) | | | | |

### Tiempos de host

| Condición | Mediana s hasta hostear | featureMapQuality al hostear |
|---|---|---|
| Interior, luz de día | | |
| Interior, luz artificial | | |

### Condiciones donde falla

Anotar cada fallo con: condición de luz, textura de la superficie, distancia y
ángulo del teléfono B respecto a la zona mapeada, `cloudAnchorState` del error
(lo imprime el log del PoC) y si un reintento inmediato funcionó.

- (pendiente)

## Dispositivos usados

| Rol | Modelo | Android | ARCore |
|---|---|---|---|
| Host (A) | | | |
| Resolve (B) | | | |

## Conclusión

(pendiente: ¿la hipótesis se sostiene? ¿qué límites aparecieron?)
