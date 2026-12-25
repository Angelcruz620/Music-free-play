# CyanPulse Reproductor de Música

Reproductor de música híbrido para computadora y móvil, diseñado con tema oscuro **glassmorphism**, acentos en cian (`#1bc4bc` / `#0becd5`), sin anuncios y sin suscripciones.

## Características principales

- **Búsqueda híbrida:** reproduce canciones en línea mediante el reproductor integrado de YouTube (con soporte opcional para **YouTube Data API v3**) y escanea automáticamente carpetas locales de archivos MP3 (`File System Access API`, selector de carpeta o arrastrar y soltar).
- **Recomendaciones inteligentes:**
  - **Selección rápida:** cuadrícula paginada adaptada al ritmo, BPM y género de la canción actual sin duplicados.
  - **Explorar y Tendencias:** mezcla balanceada de múltiples géneros (Indie/Acoustic, Rock, Latin/Urbano, Pop, Synthwave, Electronic, Hip-Hop, Lo-Fi, Jazz y Classical).
  - **Música Similar:** sugiere pistas distintas con ritmo, tempo y estilo afines.
- **Reproductor completo:** controles de play/pause, siguiente, anterior, aleatorio, repetición, barra de progreso interactiva y control de volumen.
- **Letras en tiempo real (Karaoke):** sincronización automática con la reproducción mediante `lrclib.net` y `lyrics.ovh`, con resaltado palabra por palabra, ajuste de desfase (`-0.5s` / `+0.5s`), salto por verso y auto-scroll.
- **Gestión de listas:** lista predeterminada de **Favoritos**, listas personalizadas, almacenamiento local e importación/exportación en formato **JSON**.
- **Metadatos locales:** lectura de etiquetas ID3 y carátulas incrustadas con `music-metadata-browser`.
- **Descarga directa:** permite guardar las pistas disponibles directamente en el almacenamiento del equipo.

## Tecnologías

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **Lucide React** (iconografía)
- **music-metadata-browser** (lectura de metadatos MP3)
- **YouTube IFrame API** / **YouTube Data API v3** (opcional)
- **iTunes Search API**, **lrclib.net** y **lyrics.ovh**

## Instalación y uso local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo (puerto 3000)
npm run dev

# 3. Compilar para producción
npm run build

# 4. Previsualizar compilación
npm run preview
```

## Variables de entorno (opcional)

Revisa `.env.example` si deseas configurar variables locales. Para la búsqueda ampliada en línea puedes ingresar tu propia **YouTube Data API Key** directamente desde el botón de configuración dentro de la aplicación (se guarda localmente en el navegador).

## Estructura del proyecto

```text
src/
├── components/   # Barra de reproducción, letras karaoke, búsqueda, listas y secciones
├── services/     # YouTube/catálogo, letras, escaneo local MP3 y almacenamiento JSON
├── types/        # Definiciones TypeScript
├── App.tsx       # Vista principal y estado del reproductor
└── main.tsx      # Punto de entrada
```
