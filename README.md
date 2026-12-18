# La Correspondencia de Santa

Aplicación web en Next.js (App Router) desplegada en Google Cloud Run, conectada a Gemini para responder cartas y a Cloud Firestore para persistirlas.

## URL en producción
- https://correspondencia-santa-210476699268.us-central1.run.app

## Arquitectura y datos
- **Proyecto GCP:** `gdp-event-fr3ayg` (`us-central1`)
- **Base de datos:** Cloud Firestore (`(default)`, modo Native), colección `cartas`
- **Endpoints principales:** `POST /api/carta` y `GET /api/cartas`
- **Autenticación:** Application Default Credentials (ADC), sin API keys ni archivos JSON de credenciales en el repo

## Prompt del sistema (resumen)
Responde como Santa Claus desde el Polo Norte con tono cálido, breve y festivo, manteniendo el contexto de la carta y la ciudad del remitente.

## Desarrollo local
Ejecuta `npm install` y luego `npm run dev`.
