# SPEC — La Correspondencia de Santa

## 1. Objetivo
**La Correspondencia de Santa** es una aplicación web navideña donde cualquier persona puede escribir una carta dirigida a Santa Claus (indicando su nombre, ciudad y mensaje) y recibir al instante una respuesta cálida y festiva en formato de postal del Polo Norte, además de consultar las cartas enviadas recientemente en un buzón compartido.

---

## 2. Stack técnico
- **Framework**: Next.js 16 (App Router) con `output: "standalone"`
- **Lenguaje**: TypeScript
- **Estilos y UI**: Tailwind CSS v4 + Google Fonts (`Playfair Display` y `Plus Jakarta Sans`)
- **Runtime / Contenedor**: Node.js 22 (imagen `node:22-alpine` en Docker), puerto `8080`, host `0.0.0.0`
- **Despliegue objetivo**: Google Cloud Run

---

## 3. Funcionalidades

### Disposición y estética general
- **Disposición en dos columnas de pantalla completa**: panel izquierdo de escritura y panel derecho del buzón/postal, responsivos en dispositivos móviles.
- **Fondo nocturno azul profundo / índigo** con destellos suaves y nieve cayendo sutilmente en el fondo.
- **Insignias superiores**: `"12 días Gemini"` y `"Edición Polo Norte"`.
- **Pie de página**: `"Powered by Google Gemini. Using para Google Cloud Run"`.

### Formulario de envío (Panel izquierdo)
- Ubicado en el panel izquierdo (`src/components/CorrespondenciaApp.tsx`).
- Incluye 3 campos obligatorios: **"TU NOMBRE"**, **"TU CIUDAD"** y **"TU CARTA PARA SANTA"** (con contador en vivo y límite máximo de `1000` caracteres).
- Incluye **accesos rápidos** para rellenar o complementar el texto de la carta con un clic: **"App con Gemini"**, **"Deseo navideño"** y **"Write in English"**.
- Botón **"Enviar carta al Polo Norte"** con validación en cliente y servidor y mensajes de error claros.
- Al enviar, muestra el estado de carga animado: *"Los elfos están entregando tu carta..."*.

### Buzón y Postal de Santa (Panel derecho)
- Cabecera superior roja: **"Santa AI - Buzón Postal Navideño en Vivo"**.
- Pestañas **"Postal de Santa"** y **"Cartas recientes"**.
- **Postal de Santa**: presenta la respuesta de Santa con borde tipo sello postal, matasellos del Polo Norte (`Polo Norte ★ 25 Dic`), estampilla navideña, tipografía manuscrita (`Caveat`) y la firma **"Santa Claus, Polo Norte"**, además de un extracto de la carta original.
- **Cartas recientes**: consulta `GET /api/carta` al cargar la página y se actualiza automáticamente tras cada envío exitoso. Muestra tarjetas con el remitente, la ciudad, la fecha formateada, la carta y respuesta de Santa, y el botón **"Ver postal"** para abrir nuevamente la postal correspondiente.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts          # Endpoints GET y POST /api/carta
│   │   ├── globals.css               # Estilos globales y borde de correo aéreo (.airmail-border)
│   │   ├── layout.tsx                # Layout raíz, idioma "es" y fuentes tipográficas
│   │   └── page.tsx                  # Página principal con cabecera y layout de dos paneles
│   ├── components/
│   │   └── CorrespondenciaApp.tsx    # Interfaz interactiva (formulario + buzón postal)
│   └── lib/
│       ├── santa.ts                  # Función generarRespuesta({ nombre, ciudad, carta })
│       ├── store.ts                  # Almacén en memoria (guardarCarta, obtenerCartasRecientes)
│       └── types.ts                  # Interfaces CartaInput y CartaRegistro
├── public/                           # Recursos estáticos
├── next.config.ts                    # Configuración de Next.js con output: "standalone"
├── Dockerfile                        # Build multi-etapa para Cloud Run (0.0.0.0:8080)
├── .dockerignore                     # Exclusiones para Docker (node_modules, .next, .git, .env*)
├── .gcloudignore                     # Exclusiones para Google Cloud Build/Run
├── .gitignore                        # Exclusiones estándar de Next.js y .env*
├── package.json
└── SPEC.md
```

---

## 5. Cómo correr en local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir `http://localhost:3000` en el navegador.

Para probar la compilación de producción (`standalone`) en local:
```bash
npm run build
PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
```
*(Nota: para servir archivos estáticos y `public/` desde `.next/standalone` directamente en local, copia `public` y `.next/static` dentro de `.next/standalone`, tal como hace el `Dockerfile`).*

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"`, `Dockerfile` (escuchando en `0.0.0.0:8080`), `.dockerignore` y `.gcloudignore`.

Despliegue directo desde el código fuente con Google Cloud CLI:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

O construyendo la imagen con Docker/Cloud Build:

```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

---

## 7. Decisiones tomadas
- **Respuestas prediseñadas sin IA por ahora**: `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre 5 plantillas cálidas en español que personalizan el saludo y mencionan a los elfos, a Rodolfo y al trineo. Está aislada en una única función para facilitar su reemplazo futuro.
- **Almacenamiento en memoria**: `src/lib/store.ts` guarda hasta `50` cartas recientes en `globalThis.__cartasSanta`. Esto evita configurar una base de datos en esta primera versión y mantiene el arranque rápido en Cloud Run, aunque los datos se reinician si el contenedor se recicla o escala a cero.
- **Validación en cliente y servidor**: El formulario valida en el navegador para dar feedback inmediato y `POST /api/carta` vuelve a validar que `nombre`, `ciudad` y `carta` no estén vacíos y que `carta` no exceda `1000` caracteres.
- **Next.js `standalone`**: Se configuró `output: "standalone"` en `next.config.ts` para reducir el tamaño final de la imagen Docker en Cloud Run.

---

## 8. Pendientes
- **Conectar un modelo de IA para las respuestas de Santa**: Reemplazar el cuerpo de `generarRespuesta` en `src/lib/santa.ts` (pasándola a `async`) por una llamada a un LLM (por ejemplo, Gemini API) que responda de forma dinámica al contenido específico de cada carta manteniendo un tono festivo y seguro.
- **Persistencia permanente de las cartas**: Sustituir el almacén en memoria (`src/lib/store.ts`) por una base de datos persistente (como Cloud Firestore, Cloud SQL o Supabase) para conservar el historial entre reinicios y múltiples instancias de Cloud Run.
- **Moderación y rate limiting**: Añadir filtrado de contenido inapropiado y limitación de peticiones por IP antes de abrir el buzón público en producción.
