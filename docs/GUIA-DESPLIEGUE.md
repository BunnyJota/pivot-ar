# Pivot — Guía de Despliegue Rápido

App de **AR en el aula** (Expo + React Native + Firebase + ARCore Cloud Anchors). Toda la copia al usuario está en **español**; las rutas y archivos de código van en **inglés**.

> Si venís a editar UI/UX, empezá por [`docs/FLUJOS-Y-PANTALLAS.md`](FLUJOS-Y-PANTALLAS.md) y [`DESIGN-GUIDELINES.md`](../DESIGN-GUIDELINES.md).
> Invariantes de producto (no negociables): ver [`AGENTS.md`](../AGENTS.md).

---

## 1. Pre-requisitos

| Herramienta | Versión | Cómo verificar |
|---|---|---|
| Node.js | ≥ 18 | `node --version` |
| npm | ≥ 9 | `npm --version` |
| JDK | 17 o 21 | `java -version` |
| Android SDK + `adb` | API 33+ | `adb --version` |
| Android Emulator | API 33+ | `emulator -list-avds` |

**Ruta del SDK Android** (suele faltar en `PATH`):
- Windows: `C:\Users\<vos>\AppData\Local\Android\Sdk\platform-tools`
- macOS: `~/Library/Android/sdk/platform-tools`
- Linux: `~/Android/Sdk/platform-tools`

Setup detallado: [`docs/SETUP.md`](SETUP.md).

---

## 2. Despliegue en 5 minutos (Windows / PowerShell)

Hay **dos formas** de ver la app:

| Modo | Comando | Qué se ve | Cuándo usarlo |
|---|---|---|---|
| **Dev (Hot Reload)** | `npm run dev` | Metro + recargas instantáneas | Editar UI/JS, probar features |
| **Build nativo** | `npm run android` | APK nativo standalone | Ver compilación real, smoke test |

### 2.1 Modo dev (recomendado para iterar)

Abre **dos terminales**.

**Terminal A — Metro:**
```bash
npm run dev
```
Verás el QR de Expo. **Dejá esta terminal abierta.**

**Terminal B — Conectar emulador:**
```powershell
# (solo la primera vez) lanzar un AVD
npm run emu

# cuando el emulador ya esté corriendo:
adb reverse tcp:8081 tcp:8081
adb shell am start -n com.pivot.ar/.MainActivity
```

La app se abrirá y mostrará el **DevLauncher** (menú negro con tres botones: Home / Updates / Settings). Esto es normal — significa que está en modo dev.

**Cómo ver la UI real de Pivot (no el DevLauncher):**
- Toca **"Connect"**
- Escribí `http://localhost:8081`
- Toca **"Connect"** de nuevo
- Esperá 3-5 segundos mientras descarga el bundle JS

Ahora deberías ver las pantallas en español: `Library`, `Pivot`, `Comunidad`, `Escanear`, `Tienda`.

### 2.2 Modo build nativo (sin Metro)

```bash
npm run android
```

Esto compila un APK con el bundle JS embebido. **No necesitás Metro corriendo** — la app arranca directo en la UI de Pivot. Útil para probar el comportamiento real en un dispositivo.

---

## 3. Hot Reload (cambios en tiempo real)

Editá cualquier archivo en `src/app/`:

```tsx
// src/app/index.tsx
<Text style={{ color: 'red' }}>¡Hola en rojo!</Text>
```

**Guardá** (`Ctrl+S`) y el cambio aparece **instantáneamente** en el emulador.

**Atajos de teclado** (con foco en la ventana de Metro):

| Tecla | Acción |
|---|---|
| `r` | Recargar la app |
| `m` | Toggle del menú dev |
| `j` | Abrir Chrome DevTools |
| `?` | Ver todos los atajos |

Si no se actualiza, forzá reload desde la terminal:
```bash
adb shell input keyevent KEYCODE_MENU   # abre el menú dev
adb shell input keyevent KEYCODE_R      # o reiniciá la app
```

---

## 4. Estructura del repo

```
src/app/                  ← Rutas de Expo Router (EN INGLÉS)
  (tabs)/
    library.tsx          ← Library (ES)
    pivot.tsx             ← Pivot (ES)
    comunidad.tsx         ← Comunidad (ES)
    escanear.tsx          ← Esc

####
Tienda (ES)
  login.tsx, account.tsx, admin.tsx, role.tsx, privacy.tsx, terms.tsx
  model/[id].tsx          ← Detalle de modelo 3D
  poc.tsx                 ← PoC de Cloud Anchors
  index.tsx               ← Home / redirección
  _layout.tsx             ← Root layout (Expo Router)

src/lib/                   ← Lógica
  auth.ts, catalog.ts, schema.ts, ...

src/theme/                 ← Design tokens
  tokens.ts

modules/pivot-ar/         ← Módulo nativo Android (ARCore + SceneView)
  android/
  src/                    ← Interfaz JS ↔ nativo

docs/                      ← Documentación de producto
  PIVOTAR-SPEC.md         ← Contrato JS ↔ ARCore
  DATA-SCHEMA.md          ← Firestore vs Realtime DB
  FLUJOS-Y-PANTALLAS.md   ← Inventario de pantallas
  UI-ETAPA-1.md           ← Estado actual vs mockups
  SETUP.md, PRIVACY-ARCORE.md, POC-RESULTS.md
```

---

## 5. Troubleshooting

| Problema | Solución |
|---|---|
| `adb: command not found` | Agregar `platform-tools` al PATH |
| `Could not connect to development server` | `adb reverse tcp:8081 tcp:8081` (rehacer) |
| Solo se ve el **DevLauncher** (pantalla negra) | Tocar "Connect" → `http://localhost:8081` → Connect |
| Pantalla blanca / error rojo | En Metro: `r` para recargar |
| Puerto 8081 ocupado | `adb -s emulator-5554 reverse tcp:8082 tcp:8082` y `npx expo start --dev-client --port 8082` |
| Emulador no detectado | `adb devices` para verificar; reiniciar con `adb kill-server && adb start-server` |
| Cambios no se reflejan | Hard refresh: en el emulador, `r` en Metro, o matar y reabrir la app |
| `gradlew assembleDebug` tarda mucho | **No usar este comando** — usá `npm run android` que es lo correcto |

---

## 6. Documentación adicional

| Tema | Doc |
|---|---|
| Setup local y secretos | [`docs/SETUP.md`](SETUP.md) |
| Flujos y pantallas (Etapa 1) | [`docs/FLUJOS-Y-PANTALLAS.md`](FLUJOS-Y-PANTALLAS.md) |
| Estado de UI hoy vs mockups | [`docs/UI-ETAPA-1.md`](UI-ETAPA-1.md) |
| Tokens y estilo | [`DESIGN-GUIDELINES.md`](../DESIGN-GUIDELINES.md) |
| Esquema Firestore vs Realtime | [`docs/DATA-SCHEMA.md`](DATA-SCHEMA.md) |
| Contrato AR (módulo nativo) | [`docs/PIVOTAR-SPEC.md`](PIVOTAR-SPEC.md) |
| PoC Cloud Anchors | [`docs/POC-RESULTS.md`](POC-RESULTS.md) |

---

## 7. Notas para IAs / próximos agentes

- **No hacer**: correr `gradlew assembleDebug` directo. Genera APK sin bundle JS y solo muestra el DevLauncher.
- **No hacer**: usar `--no-bundler` (mismo problema).
- **Hacer**: `npm run dev` + `adb reverse tcp:8081 tcp:8081` + `am start` (ver §2.1).
- **Hacer**: leer [`AGENTS.md`](../AGENTS.md) y [`docs/FLUJOS-Y-PANTALLAS.md`](FLUJOS-Y-PANTALLAS.md) antes de proponer cambios de producto o UI.
