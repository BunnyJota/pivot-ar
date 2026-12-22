# Etapa 0 — cierre

Objetivo del plan: *validar que la idea es técnicamente viable antes de construir
nada de UI*. Este documento registra el estado de los entregables y las
decisiones que la Etapa 1 hereda.

## Entregables

| Entregable del plan | Estado | Dónde |
|---|---|---|
| Interfaz "PivotAR" (contrato JS↔nativo) | Hecho | `modules/pivot-ar/`, especificado en `docs/PIVOTAR-SPEC.md` |
| Estructura de datos: módulo, sala, modelo 3D | Hecho | `src/lib/schema.ts`, explicado en `docs/DATA-SCHEMA.md` |
| PoC de Cloud Anchors entre 2 dispositivos | Implementado; **prueba de campo pendiente** | `src/app/poc.tsx`, protocolo en `docs/POC-RESULTS.md` |
| Documento de arquitectura técnica | Hecho | `docs/PIVOTAR-SPEC.md` + `docs/DATA-SCHEMA.md` |

Extras que el plan pedía más adelante y ya están:

- **Guía de estilo de UI/UX** (entregable de Etapa 1): `DESIGN-GUIDELINES.md`,
  con los tokens del archivo de Figma y el mapa de pantallas.
- **Flujo de consentimiento** (el plan lo pedía desde Etapa 1 por el uso escolar
  con menores): `src/app/privacy.tsx` y `docs/PRIVACY-ARCORE.md`.

## Lo único abierto

La prueba de campo con dos teléfonos físicos. Es una acción del usuario, no de
código: la app compila y el flujo está completo. El protocolo, las tablas y el
criterio de decisión están en `docs/POC-RESULTS.md`.

**Por qué importa antes de la Etapa 3:** si la tasa de resolución en interior con
luz normal no llega a ~70 %, la estrategia de anclaje hay que replantearla. La
Etapa 1 (login, Library, visor AR individual) no depende del resultado, así que
puede avanzar en paralelo sin riesgo de trabajo perdido.

## Decisiones técnicas que la Etapa 1 hereda

- **Expo SDK 57 con development build.** No Expo Go: el módulo nativo obliga a
  `expo prebuild` + `expo run:android`.
- **Las carpetas `android/` e `ios/` no se editan a mano** y están fuera de git.
  Todo cambio nativo va por config plugin en `plugins/`.
- **SceneView fijado en 2.3.0** por el tope de Kotlin de React Native. El detalle
  y cuándo revisarlo está en `docs/PIVOTAR-SPEC.md`.
- **La sesión de ARCore vive en `<PivotArView />`**, no en el módulo. Cualquier
  pantalla AR debe montar la vista antes de llamar a las funciones.
- **Dos bases de datos por diseño**: Firestore para lo persistente, Realtime
  Database para la sesión viva. Ver `docs/DATA-SCHEMA.md`.
- **Ningún hex ni px suelto en pantallas**: todo sale de `src/theme/tokens.ts`.

## Riesgos del plan revisados

| Riesgo | Estado tras Etapa 0 |
|---|---|
| Fiabilidad del Cloud Anchor con muchos dispositivos | Sin validar. Se mide con 2 equipos ahora y con 10–15 en Etapa 3. |
| Condiciones de luz y superficie del aula | El nativo ya expone `featureMapQuality` por evento, que es la señal para guiar al profesor en la UI. |
| Costo de assets 3D | Sin resolver. El PoC usa un cubo procedural para no depender de assets. |
| Privacidad de menores | Aviso y consentimiento implementados; lo que falta para uso real está listado en `docs/PRIVACY-ARCORE.md`. |
