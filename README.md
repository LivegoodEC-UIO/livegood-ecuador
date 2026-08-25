# LIVEGOOD DESDE ECUADOR

**Tu asistente inteligente para conocer, entender y explorar LIVEGOOD**

---

## ¿Qué es esto?

Una aplicación web estilo ChatGPT especializada en LIVEGOOD. Funciona completamente en el navegador, sin costos de servidor ni APIs de pago.

## Características

- **Chat inteligente** con detección de intenciones por palabras clave
- **Base de conocimiento** en JSON fácil de editar
- **Captación de leads** con formulario integrado
- **Analítica local** de conversaciones y clics
- **PWA** instalable en móviles
- **Panel de administración** para gestionar prospectos
- **Código QR** para compartir
- **100% gratuito** y sin dependencias de pago

## Estructura de archivos

```
/
├── index.html              # Página principal (chat)
├── admin.html              # Panel de administración
├── manifest.json           # Configuración PWA
├── service-worker.js       # Service Worker para offline
├── css/
│   └── styles.css          # Estilos principales
├── js/
│   ├── config.js           # Configuración central
│   ├── knowledge-base.js   # Cargador de base de conocimiento
│   ├── chat-engine.js      # Motor conversacional
│   ├── leads.js            # Gestión de prospectos
│   ├── analytics.js        # Analítica
│   ├── pwa.js              # Funciones PWA
│   ├── app.js              # Aplicación principal
│   └── admin.js            # Panel admin
├── data/
│   └── livegood.json       # Base de conocimiento
├── assets/
│   ├── favicon.png         # Favicon (crear)
│   └── og-image.png        # Imagen para redes (crear)
└── icons/
    ├── icon-192.png        # Icono PWA 192x192 (crear)
    └── icon-512.png        # Icono PWA 512x512 (crear)
```

## Configuración rápida

1. Abre `js/config.js`
2. Modifica estos valores:
   - `nombre`: Nombre de tu marca
   - `whatsapp.numero`: Tu número de WhatsApp (sin + ni espacios)
   - `links.afiliacion`: Tu link de afiliado LIVEGOOD
   - `colores`: Paleta de colores si deseas

## Cómo probar localmente

### Opción 1: Abrir directamente (rápido)
1. Descarga la carpeta del proyecto
2. Haz doble clic en `index.html`
3. El chat funcionará, pero algunas funciones (como el Service Worker) requieren servidor

### Opción 2: Con servidor local (recomendado)
**Con VS Code:**
1. Instala la extensión "Live Server"
2. Haz clic derecho en `index.html` → "Open with Live Server"

**Con Python (si lo tienes instalado):**
```bash
cd livegood-ecuador
python -m http.server 8000
```
Luego abre: `http://localhost:8000`

**Con Node.js (si lo tienes instalado):**
```bash
npx serve livegood-ecuador
```

## Cómo publicar GRATIS en GitHub Pages

### Paso 1: Crear cuenta en GitHub
1. Ve a [github.com](https://github.com)
2. Haz clic en "Sign up" (Registrarse)
3. Completa el formulario con email, contraseña y nombre de usuario
4. Verifica tu email

### Paso 2: Crear un nuevo repositorio
1. Haz clic en el botón verde "New" o "+" → "New repository"
2. Nombre del repositorio: `livegood-ecuador`
3. Selecciona "Public" (público)
4. NO marques "Add a README" (ya lo tienes)
5. Haz clic en "Create repository"

### Paso 3: Subir los archivos
1. En tu nuevo repositorio, haz clic en "uploading an existing file"
2. Arrastra TODA la carpeta del proyecto (todos los archivos y carpetas)
3. Espera a que se carguen
4. En "Commit changes", escribe: `Primera versión`
5. Haz clic en "Commit changes"

### Paso 4: Activar GitHub Pages
1. Ve a la pestaña "Settings" (arriba del repositorio)
2. En el menú lateral izquierdo, haz clic en "Pages"
3. En "Source", selecciona "Deploy from a branch"
4. En "Branch", selecciona "main" y carpeta "/ (root)"
5. Haz clic en "Save"
6. Espera 2-5 minutos
7. Tu sitio estará en: `https://TU-USUARIO.github.io/livegood-ecuador/`

### Paso 5: Actualizar config.js
1. Abre `js/config.js` en GitHub
2. Haz clic en el lápiz (Edit)
3. Cambia las URLs en `links` si es necesario
4. Guarda los cambios (Commit)

## Cómo editar la base de conocimiento

1. Abre `data/livegood.json`
2. Cada categoría tiene:
   - `keywords`: palabras que activan esta respuesta
   - `sinonimos`: palabras alternativas
   - `respuesta`: el texto que dirá el bot
   - `preguntas_relacionadas`: sugerencias que aparecen después
   - `accion`: puede ser `"lead"` (muestra formulario) o `"whatsapp"`
3. Guarda el archivo y actualiza tu sitio

## Panel de Administración

1. Ve a: `https://TU-USUARIO.github.io/livegood-ecuador/admin.html`
2. Allí puedes ver:
   - Todos los leads registrados
   - Preguntas más frecuentes
   - Preguntas sin respuesta (para mejorar el bot)
   - Estadísticas de uso
   - Exportar datos a CSV

## Datos almacenados

Todo se guarda en el **navegador del usuario** (localStorage):
- Conversaciones
- Leads
- Eventos de analítica
- Preguntas sin respuesta

**Nota:** Los datos se pierden si el usuario borra el historial del navegador. Para persistencia real, considera conectar Supabase más adelante.

## Personalización avanzada

### Cambiar colores
Edita `js/config.js` → objeto `colores`

### Cambiar mensajes
Edita `js/config.js` → objeto `mensajes`

### Agregar más botones rápidos
Edita `js/app.js` → busca `quick-buttons` y agrega más `<button class="quick-btn">`

### Agregar más respuestas
Edita `data/livegood.json` siguiendo el formato existente

## Solución de problemas

**El chat no responde:**
- Verifica que `data/livegood.json` esté bien formateado (sin comas de más)
- Abre la consola del navegador (F12) para ver errores

**No se guardan los leads:**
- Asegúrate de que el navegador permita localStorage
- En modo privado/incógnito, localStorage puede estar bloqueado

**La PWA no se instala:**
- Debe estar en HTTPS (GitHub Pages lo tiene)
- El manifest.json debe ser válido
- Los iconos deben existir

## Licencia

Derechos Reservados - MUSIC SPORT MKT ECOSYSTEM
