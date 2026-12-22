# Contribuir a Pivot

Gracias por ayudar a construir AR educativa abierta para aulas hispanohablantes.

## Antes de empezar

- Lee `AGENTS.md`: contiene invariantes de producto que no se negocian en un PR.
- Lee el documento de `docs/` del área que vas a tocar. El chat no es memoria: si una decisión cambia, actualiza `docs/`.
- Copy visible para el usuario en español. Rutas y archivos de código en inglés.
- No subas secretos, `google-services.json`, datos de estudiantes, modelos 3D ni imágenes sin licencia clara de redistribución.

## Desarrollo local

```bash
npm install
cp .env.example .env.local
npm run typecheck
npm run dev
```

Sin Firebase, la app usa sesión local y catálogo de muestra. Para AR real necesitas un Android físico compatible con ARCore y un development build:

```bash
npx expo prebuild --clean
npm run android
```

Expo Go no sirve porque Pivot incluye un módulo nativo propio.

## Pull requests

- Un PR por feature o corrección. Explica el problema, el cambio y cómo lo probaste.
- Si tocas AR, di en qué dispositivo Android y versión lo probaste, o declara explícitamente que no pudiste probarlo en hardware real.
- Si tocas privacidad, consentimiento, autenticación, reglas de Firebase o subida de archivos, explica el impacto para docentes y menores.
- No inventes catálogo, métricas, usuarios ni funciones. Lo que no existe se muestra como vacío o muestra.
- Mantén una sola superficie AR montada a la vez y la sala como sesión efímera.
- Ejecuta `npm run typecheck` antes de enviar.

## Issues

Usa las plantillas de GitHub. Para fallos de anclaje incluye: dispositivo, versión de Android, luz, textura de la superficie, distancia, `cloudAnchorState` si aparece y si un reintento funcionó. Nunca pegues claves de API, tokens ni datos de estudiantes en un issue.

## Licencia de contribuciones

Al contribuir aceptas que tu contribución se publique bajo la licencia Apache 2.0 del proyecto, salvo que declares otra cosa de forma explícita y compatible.
