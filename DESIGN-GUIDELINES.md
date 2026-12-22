# Pivot — Design Guidelines

> Síntesis permanente de skills de diseño adoptadas para **todo** el proyecto.  
> Fuentes: Emil Kowalski, Impeccable, Taste Skill, UI/UX Pro Max.  
> Stack: **React Native / Expo** (AR + 3D). Tokens base: **Figma file Pivot**.

Aplicar estas reglas **por defecto** en cada pantalla y componente, sin que el usuario tenga que pedirlo.

---

## 1. Design Read (obligatorio antes de construir UI)

Antes de escribir código visual, declarar en una línea:

> **"Reading this as:** [tipo de pantalla] for [audiencia], with a [vibe] language, leaning toward [stack/sistema]."

**Pivot default:** app móvil AR/3D para usuarios creativos, lenguaje dark-tech premium con acento verde, React Native + Reanimated + tokens de Figma.

---

## 2. Diales del proyecto (Taste Skill)

| Dial | Valor | Significado en Pivot |
|------|-------|----------------------|
| **DESIGN_VARIANCE** | **5 / 10** | Equilibrio: layouts simétricos donde la plataforma lo pide (nav, grids), asimetría solo con propósito |
| **MOTION_INTENSITY** | **5 / 10** | Micro-interacciones fluidas, sin coreografía excesiva; delight reservado para AR y onboarding |
| **VISUAL_DENSITY** | **4 / 10** | App diaria: espaciado generoso, no cockpit; Library en grid 2 col, no tablas densas |

---

## 3. Tokens de marca (Figma — fuente de verdad)

### Color

| Token | Hex | Uso |
|-------|-----|-----|
| `background` | `#030303` | Fondo raíz (tinte, no negro puro `#000`) |
| `content` | `#181818` | Nav, search bar, surfaces elevadas |
| `subContent` | `#373737` | Pills, botones flotantes AR, panel inferior |
| `primary` | `#8AFF3E` | Acento, selección, links, marca |
| `textBase` | `#FCF9FC` | Texto principal activo |
| `textBody` | `#A9A9A9` | Texto secundario |
| `separator` | `#4C4C4C` | Bordes inactivos |
| `white` | `#FFFFFF` | CTAs, botón Google |

**Reglas de color (Impeccable + Taste):**
- No negro/gris puro sin tinte — `#030303` ya cumple.
- Un solo acento (`#8AFF3E`) en toda la app; no introducir morado/azul gradiente genérico.
- Sombras tintadas al fondo, no halos de glow decorativos.
- Tema **dark locked** — no invertir secciones a light mid-scroll.

### Tipografía

| Rol | Figma | Tamaño | Peso |
|-----|-------|--------|------|
| Hero | Inter | 39px | Bold |
| Page title | Inter | 24px | Semi Bold |
| Button | Inter | 22px | Semi Bold |
| Card title | Inter | 16px | Medium |
| Body | Inter | 14–16px | Regular |
| Nav / meta | Inter | 12px | Light / Medium |

**Reglas tipográficas:**
- Figma define **Inter** — respetarlo para fidelidad al diseño.
- Tracking negativo en display grande (`-0.02em` max); body cerca de `0`.
- Leading: tight en headings (`1.05–1.2`), relaxed en body (`1.5`).
- Escala con Dynamic Type — spacing en tokens relativos, no px fijos para layout.
- Jerarquía por peso + color + tamaño, no solo escala gigante.

### Espaciado y forma

- Padding pantalla: **20px**, más insets del sistema (no un marco de artboard)
- Gap grid Library: **16px**; columnas 2–3 según ancho
- Border radius cards: **10px**
- Botones: mínimo **48dp**, CTA **56dp**
- Bottom sheet AR: **30px** top corners
- Ritmo: sistema **4/8dp** (React Native: 4, 8, 12, 16, 20, 24, 32, 48)

Figma es **referencia de marca y de qué hay en cada pantalla**. El layout se decide en código para Android (pantalla completa, recortes, nav de sistema).

---

## 4. Animación y motion (Emil Kowalski + Apple Design)

### Principios

1. **Cada animación tiene propósito** — feedback, consistencia espacial, estado, explicación, o delight (raro).
2. **Frecuencia manda:** tab switches, toggles frecuentes → sin animación o <150ms imperceptible.
3. **Ease-out** para entradas/salidas; **ease-in-out** para movimiento en pantalla.
4. **Nunca ease-in** en UI — se siente lento al inicio.
5. **Duraciones:** press 100–150ms | toggle 150–200ms | sheet ~300ms perceived | micro 140–220ms.
6. **Respetar `prefers-reduced-motion`** — menos motion, no cero; mantener opacity/color que expliquen estado.
7. **Nunca animar width/height/margin** — solo `transform` + `opacity` (UI thread).

### React Native / Expo (implementación)

| Necesidad | Herramienta |
|-----------|-------------|
| Estado simple (press, toggle) | Reanimated CSS transition |
| Mount/unmount, list reflow | Layout animations (`entering`/`exiting`) |
| Gestos, drag, scroll-linked | `useSharedValue` + Gesture Handler |
| Screen transitions | Native stack (Expo Router) — no hand-roll |
| Bottom sheet | `presentation: 'formSheet'` |
| Tab bar | NativeTabs |
| Keyboard | `react-native-keyboard-controller` |

**Springs (Reanimated 4):**
```js
// Default settle
{ duration: 400, dampingRatio: 1 }
// Drag release / sheet
{ duration: 300, dampingRatio: 0.8, velocity }
```

**Easing curves:**
```js
EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1)
EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1)
EASE_SHEET = Easing.bezier(0.32, 0.72, 0, 1)
```

**Press feedback:** `scale(0.97)` en 100–150ms, feedback en press-in (no en release).

**Haptics (expo-haptics):** selection en detents | light impact en snap | medium en acciones pesadas | notification en success/error. Una por acción, mismo frame que el visual.

**Prohibido:**
- `Animated` core para gestos
- `setState` por frame en handlers
- `scale(0)` en entrances — usar `scale(0.95)` + opacity
- Tab slides entre peers
- Bounce/elastic anticuados sin momentum del gesto
- Animar sin propósito claro

---

## 5. Apple Design — principios aplicados

- **Feedback inmediato** — responder en pointer-down, no en release.
- **Manipulación directa** — drag 1:1 con el dedo, rubber-band en bordes.
- **Interruptibilidad** — toda animación redirigible mid-flight; spring desde valor presente.
- **Consistencia espacial** — enter/exit mismo path; popovers desde su trigger.
- **Restricción** — menos es más; cada elemento gana su lugar.
- **Materiales** — nav/toolbar como capas translúcidas sobre contenido cuando aplique (BlurView estático + crossfade opacity, nunca animar blur intensity).
- **Tipografía cuidada** — tracking, leading, optical sizing por rol.

---

## 6. Anti "AI slop" (Impeccable + Taste)

### Prohibido por defecto

- Inter como elección *genérica* fuera de tokens Figma
- Negro `#000` / gris puro sin tinte
- Gradientes morado→azul genéricos
- Cards anidadas dentro de cards
- Grid de 3 cards idénticas (icon + title + text)
- Eyebrows/kickers sobre cada sección
- Glassmorphism decorativo sin propósito
- Gradient text, hard offset shadows, emoji como iconos
- Unicode glyphs en lugar de icon system
- Placeholder-as-label en forms
- Easing bounce/elastic en UI estática
- Em-dash (`—`) como adorno tipográfico
- Fake screenshots hechos con divs
- Animación idéntica en cada sección (fade genérico everywhere)

### Permitido / requerido

- Iconos vectoriales de librería (`@expo/vector-icons`, Phosphor)
- Estados completos: loading (skeleton), empty, error, disabled
- Touch targets ≥44pt iOS / 48dp Android (`hitSlop` si visual es menor)
- Safe areas respetadas (notch, home indicator)
- Contraste WCAG AA: body ≥4.5:1, large ≥3:1
- Copy específico del producto, no "Elevate your experience"
- Un momento de motion authored por pantalla, no scattered effects

---

## 7. UI/UX Pro Max — reglas React Native

### Prioridad CRITICAL

1. **Accessibility** — contrast, labels, keyboard/screen reader order
2. **Touch** — 44×44pt min, 8dp+ spacing, loading feedback
3. **Performance** — transform/opacity only, no layout thrashing, reservar espacio (CLS)

### Navegación (Pivot)

- Bottom nav: **Library** + **Pivot** (≤5 items)
- Tab switches: **sin slide** — peers, no jerarquía
- Back behavior predecible en detail screens
- Deep linking preparado para rutas AR/Library

### Layout móvil

- Mobile-first; probar 375px + landscape
- Safe-area insets en header, tab bar, CTAs fijos
- Scroll content no oculto detrás de nav fijo
- Grid Library: 2 columnas, gap 20, cards 185×246 ref

### Pre-delivery checklist (resumen)

- [ ] Reduced motion + Dynamic Type probados
- [ ] Dark mode contrast verificado independientemente
- [ ] Todos los touch targets ≥44pt
- [ ] Iconos de familia consistente, no emoji
- [ ] Press feedback sin layout shift
- [ ] Form labels visibles, errors inline
- [ ] Safe areas respetadas

---

## 8. Modo de trabajo del agente

### Al construir UI

1. Leer tokens Figma (sección 3) + estos guidelines.
2. Elegir herramienta de motion más barata que funcione (sección 4).
3. Implementar estados completos (loading, empty, error).
4. Auto-review contra secciones 6 y 7 antes de entregar.
5. Reportar score: **"X/10 — [qué falta]"** en pantallas importantes.

### Si detecto cliché de IA

Corregir proactivamente y explicar brevemente por qué (1 línea).

### Referencias externas

- Figma MCP para design-to-code (`get_design_context`)
- `motion` (web only) — **NO** en RN; usar Reanimated
- 21st.dev para referencias web cuando el usuario comparta links

### Impeccable en el proyecto

Instalado en `.cursor/skills/impeccable/`. Comandos útiles:
- `/impeccable init` — contexto de producto
- `/impeccable critique [target]` — review UX
- `/impeccable audit [target]` — a11y, perf, responsive
- `/impeccable polish [target]` — pass final

---

## 9. Pantallas Pivot (mapa Figma)

| Pantalla | Node ref | Notas motion |
|----------|----------|--------------|
| Onboarding / Login | `5:39` | Hero estático; button press 100ms |
| Library Home | `34:106` | Grid stagger opcional en first load only |
| Library Detail | `36:323` | Sheet-style CTA, shared element opcional |
| Pivot AR | `40:440` | Bottom sheet drag, spring, haptics en selección |
| Pivot Open | `39:102` | Sheet expand, rubber-band |

---

## 10. Changelog

| Fecha | Cambio |
|-------|--------|
| 2026-08-22 | Creación inicial — síntesis de 4 skill repos + tokens Figma + Impeccable install |
| 2026-08-24 | Layout Android-first: Figma y la marca son referencia; no se clonan medidas de artboard |
