# Reglas de Firebase — borradores, no desplegar a ciegas

Estas reglas son un punto de partida para cerrar el hueco que hoy tiene Pivot: la app decide quién ve el panel admin con `EXPO_PUBLIC_ADMIN_EMAILS`, pero eso solo controla la interfaz. La autorización real tiene que vivir en el servidor.

**No las despliegues en producción sin probarlas** con el emulador de Firebase y cuentas de prueba docente, estudiante y admin. Pivot puede involucrar menores; un error aquí expone datos de un aula.

## Archivos

- `firestore.rules`: usuarios solo acceden a su documento; modelos y módulos públicos o propios; subida de modelos solo con custom claim `admin`.
- `storage.rules`: lectura autenticada de modelos/miniaturas; escritura solo con custom claim `admin`, con límite de tamaño y tipos permitidos.
- `database.rules.json`: salas legibles solo por anfitrión o participantes; cada participante escribe solo su nodo; solo el anfitrión publica ancla, cambia paso o cierra la sala.

## Cambios de código necesarios antes de activarlas

1. **Participante = cuenta autenticada.** Hoy `src/app/poc.tsx` usa un ID de dispositivo (`getParticipantId`) como `participantId` y como `hostId`. Las reglas de Realtime Database exigen que ambos sean `auth.uid`. Hay que pasar el UID de Firebase Auth en el flujo de sala real.
2. **Unirse antes de leer.** Hoy `joinRoom` lee la sala antes de escribir el participante. Con lectura restringida a participantes, primero hay que escribir `rooms/{code}/participants/{uid}` y después leer la sala. Si el código no existe, esa escritura debe fallar porque la sala no existe.
3. **Crear sin leer existencia.** Hoy `createRoom` hace `get` para evitar colisión de código. Con lectura restringida, la creación debe intentarse con una escritura que solo tenga éxito si el nodo no existe, y reintentar con otro código si falla.
4. **Admin por custom claim.** Asigna `admin: true` solo a la cuenta curadora del catálogo mediante Admin SDK o una función segura. No uses una lista de correos dentro de las reglas públicas.
5. **Visibilidad `school`.** El esquema de `Model` y `Module` no guarda `schoolId`, así que las reglas tratan `school` como no legible por terceros hasta añadir ese campo y probar la comparación con el centro del lector.
6. **Limpieza de salas.** Falta el trabajo programado que borra salas de más de 24 horas, alineado con la caducidad del Cloud Anchor.

## Pruebas mínimas antes de un aula real

- Un estudiante no puede leer el documento `users` de otro.
- Un estudiante no puede crear ni editar modelos.
- Un admin sin custom claim no puede subir GLB aunque vea el panel.
- Un participante no puede cambiar `cloudAnchorId`, `activeStep` ni el nodo de otro participante.
- Una cuenta autenticada que no está en la sala no puede leerla.
- Una sala cerrada o inexistente no acepta participantes.
- Archivos que no sean GLB/imagen o que superen el límite son rechazados en Storage.
