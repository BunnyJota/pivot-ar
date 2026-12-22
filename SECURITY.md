# Seguridad

Pivot se usa en contextos educativos y puede involucrar cuentas de menores. Trata cualquier fallo de autenticación, reglas de Firebase, subida de archivos, privacidad ARCore o exposición de datos como sensible.

## Reportar una vulnerabilidad

No abras un issue público con detalles explotables, claves, tokens ni datos de usuarios.

Reporta de forma privada al maintainer del repositorio mediante el canal privado de seguridad de GitHub del proyecto, si está habilitado. Incluye:

- Qué componente afecta: app, módulo nativo, Firestore, Realtime Database, Storage o configuración.
- Pasos mínimos de reproducción con cuentas y datos de prueba, nunca datos reales de estudiantes.
- Impacto esperado y si requiere una cuenta docente, estudiante o admin.
- Versión o commit probado y dispositivo Android si aplica.

## Alcance

Especialmente relevantes:

- Acceso a documentos de otros usuarios o centros educativos.
- Escritura en salas por personas que no son el docente anfitrión ni el participante dueño del nodo.
- Subida o lectura no autorizada de modelos GLB y miniaturas.
- Bypass del consentimiento ARCore o divulgación insuficiente antes de hostear/resolver anclas.
- Secretos en el repositorio o en builds.

## Buenas prácticas del proyecto

- `ARCORE_API_KEY`, `.env*` y `google-services.json` nunca se versionan.
- `EXPO_PUBLIC_ADMIN_EMAILS` solo controla qué interfaz se muestra; la autorización real debe vivir en reglas de Firebase y custom claims.
- Las reglas en `firebase/` son borradores hasta probarse contra un proyecto real con cuentas de prueba.
