# Pivot — instrucciones del Agent

App Expo/React Native de AR en el aula. Copy de la app **en español**.
Rutas y archivos **en inglés**, como el resto de `src/app/`.

El chat no es memoria. Si una decisión de producto o flujo cambia,
actualizá `docs/` (no este archivo, salvo invariantes).

## Dónde está la verdad

Leé el doc concreto; no copies su contenido a reglas ni al chat.

| Tema | Doc |
|---|---|
| Flujos, destinos, inventario de pantallas | `docs/FLUJOS-Y-PANTALLAS.md` |
| Esquema (Firestore vs Realtime) | `docs/DATA-SCHEMA.md` — formas en `src/lib/schema.ts` |
| Contrato AR (JS ↔ nativo) | `docs/PIVOTAR-SPEC.md` — código en `modules/pivot-ar/` |
| UI Etapa 1 (rutas hoy vs mockups) | `docs/UI-ETAPA-1.md` |
| Tokens y estilo | `DESIGN-GUIDELINES.md` |
| Privacidad / consentimiento ARCore | `docs/PRIVACY-ARCORE.md` |
| Setup local y secretos | `docs/SETUP.md` |
| PoC Cloud Anchors | `docs/POC-RESULTS.md`, ruta `src/app/poc.tsx` |

Arranque típico de un chat de producto o UI: `@docs/FLUJOS-Y-PANTALLAS.md`.

## Invariantes

1. **No se entra a Pivot vacío a la cámara.** Sin proyectos: vacío + CTA a Library. Nunca montar `<PivotArView />` como home.
2. **Library es anterior.** Elegir módulo/proyecto ocurre ahí (o tocando uno ya en un estante). CTA de ficha: **Añadir a Pivot**. “Abrir en AR” solo si ya está en Pivot, o justo después de añadirlo.
3. **Una sola superficie AR** a la vez. El visor vive en `/ar/[projectId]`, no en un tab. Montar `<PivotArView />` **antes** de llamar funciones del módulo.
4. **Cinco destinos, Pivot al centro:** Inicio (Library), Tienda, Pivot (FAB), Comunidad, Escanear. Perfil = avatar arriba a la derecha (`/account`). `poc` no es producto: no va en la barra.
5. **La sala es efímera** (45–60 min). El proyecto es permanente. Guardar ≠ publicar.
6. **En una sala en vivo** no hay Library ni comunidad: ancla, pasos y dashboard.
7. **Datos:** Realtime Database = lo que cambia en clase (`rooms/`). Firestore = lo que sobrevive. No invertir eso.
8. **Iconos y logo:** iconos propios en `assets/icons/` y marca en `assets/brand/`; no reintroducir assets de Figma sin derechos de redistribución.
9. **Secretos:** `ARCORE_API_KEY` en `.env.local` / env. Nunca en `app.config.ts` ni en el manifest a mano.
10. **iOS AR** es stub (`unsupported`) hasta Etapa 6. No fingir paridad.

## Qué no construir (todavía)

Chat, feed, stories o DMs en el teléfono. Editor 3D. Tienda con precios.
Comunidad en el teléfono es un hueco; el tablero de hilos es web.

## Cómo trabajar aquí

Un chat por feature. Al cerrar, persistí lo estable en `docs/` o en código.
No pegues el repo entero: indexá y leé bajo demanda.
