# Privacidad de Cloud Anchors y consentimiento en aula

Google **exige** una divulgación en la app antes del primer host de un Cloud
Anchor. No es una recomendación de estilo: está en los términos de uso de la
ARCore API y en la documentación de `CloudAnchorNode.host`. Incumplirlo pone en
riesgo la publicación en Play Store.

Pivot añade una segunda razón: se usa en colegios, con menores, y el centro va a
preguntar qué sale del aula.

## Qué se envía realmente

Cuando un dispositivo hostea un ancla, ARCore sube a los servidores de Google los
**puntos característicos** (*feature points*) de las superficies que la cámara ha
observado alrededor del punto de anclaje: una nube de coordenadas 3D con
descriptores visuales.

Lo que **no** se envía:

- Imágenes ni vídeo de la cámara.
- Audio.
- Identificadores del alumno.

Cuando un dispositivo *resuelve* un ancla, sube puntos característicos de lo que
está viendo para compararlos contra el mapa alojado. Es decir: **quien se une
también envía datos**, aunque menos y sin persistirlos. El texto de la pantalla
dice que los alumnos "solo descargan el anclaje"; eso es correcto en el sentido
de que no se almacena nada suyo en el servidor, pero conviene tenerlo claro
internamente y revisarlo si el asesor legal del centro lo pregunta.

## Retención

Con autorización por **API key** el ancla vive **24 horas** y se borra
automáticamente. No hay forma de reconstruir el aula después. Ese límite es una
ventaja de privacidad y por eso se mantiene en el PoC: el `ttlDays` mayor que 1
solo llega si en Etapa 8 hace falta persistencia real, y entonces el aviso tiene
que cambiar.

## Flujo implementado en Etapa 0

1. La app arranca en `/` y el guardia de sesión lleva a `/login`.
2. `/login` tiene enlace a `/privacy` y `/poc` sigue usando este aviso antes del
   primer host.
3. `/poc` comprueba el consentimiento con `getArcoreConsent()` antes de
   habilitar el botón de hostear.
4. Sin consentimiento, "Hostear sala" navega a `/privacy`.
5. `/privacy` explica qué se envía, cuánto se guarda y quién decide, con enlace a
   la [política de datos de ARCore](https://developers.google.com/ar/data-privacy)
   abierto en navegador in-app.
6. Aceptar guarda `{ acceptedAt, role }` bajo la clave
   `pivot.arcore-consent.v1` y vuelve a `/login`.
7. Rechazar vuelve atrás sin guardar nada.

La clave está versionada a propósito: si el texto del aviso cambia de forma
material, se sube el número y se vuelve a preguntar, en lugar de heredar un
consentimiento que era sobre otra cosa.

**Unirse a una sala no requiere el aviso** en esta etapa, porque el alumno no
hostea. Es una decisión consciente y discutible; ver los pendientes abajo.

## Lo que falta antes de entrar en un aula real

Etapa 0 valida la tecnología, no cierra el cumplimiento normativo. Pendiente:

- **Consentimiento del centro, no del dispositivo.** Hoy se guarda local. Cuando
  exista el modelo `users` de Firestore, el consentimiento debe colgar de la
  cuenta del docente y del centro, con fecha y versión del texto, auditable.
- **Aviso también al unirse.** El resolve sube datos transitorios. Un aviso más
  corto en el flujo de "Unirse con código" es lo prudente.
- **Consentimiento parental.** COPPA en EE. UU. y el RGPD en la UE tratan a los
  menores de forma específica. Lo habitual en EdTech es que el centro obtenga el
  consentimiento parental y la app registre que el centro lo declara. Hay que
  decidirlo con asesoría legal, no por defecto técnico.
- **Modo sin nube.** ARCore no tiene equivalente a `collaborationData` de ARKit,
  así que hoy no hay alternativa local para AR compartida. SceneView expone un
  transporte por Nearby Connections para el *estado* de la lección, pero el marco
  de coordenadas compartido sigue necesitando Cloud Anchors. Si un centro no
  acepta la nube, la respuesta honesta hoy es que Pivot no puede funcionar ahí.
- **Página pública de privacidad.** Play Store la pide en la ficha, y debe
  mencionar explícitamente la subida a la ARCore API.

## Referencias

- [Política de datos de ARCore](https://developers.google.com/ar/data-privacy)
- [Requisitos de divulgación de Cloud Anchors](https://developers.google.com/ar/develop/cloud-anchors)
