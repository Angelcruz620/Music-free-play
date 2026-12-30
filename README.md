# MusicPlayFree

Reproductor de música híbrido para computadora y móvil, diseñado con tema oscuro **glassmorphism**, acentos en cian (`#1bc4bc` / `#0becd5`), interfaz limpia sin banners y sin suscripciones.

🌐 **Acceso directo a la web:** [https://music-play-free.netlify.app/](https://music-play-free.netlify.app/)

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
- **Reproducción en streaming:** reproducción directa conforme a las políticas de la API de YouTube (sin descarga de pistas de audio).

## ¿Funciona solo en el navegador o se puede descargar?

Actualmente **MusicPlayFree es una aplicación web** (no incluye instaladores nativos `.exe`, `.dmg` ni `.apk`). Funciona directamente desde el navegador en **ordenador y móvil**.

### Usar en el ordenador
- **Desde el navegador:** abre [https://music-play-free.netlify.app/](https://music-play-free.netlify.app/) en Chrome, Edge, Firefox o Safari. En Chrome/Edge también puedes crear un acceso directo como ventana independiente desde el menú **⋮ → Guardar y compartir → Instalar página como app** (o **Crear acceso directo**).
- **Descargada en tu equipo (en local):** necesitas [Node.js](https://nodejs.org/) instalado. Clona o descarga el repositorio desde GitHub y ejecuta los comandos de la sección siguiente.

### Usar en el móvil (Android / iOS)
- Abre [https://music-play-free.netlify.app/](https://music-play-free.netlify.app/) en tu navegador móvil.
- **Android (Chrome):** pulsa el menú **⋮ → Añadir a pantalla de inicio**.
- **iPhone / iPad (Safari):** pulsa el botón **Compartir → Añadir a pantalla de inicio**.

*(Nota: el escaneo de carpetas locales MP3 mediante `showDirectoryPicker` tiene mejor soporte en navegadores de escritorio basados en Chromium como Chrome y Edge; en otros navegadores o móvil funciona el selector de archivos.)*

## Cómo acceder a la app

La forma más rápida y sencilla de usar **MusicPlayFree** es entrar directamente a la web oficial, sin instalar ni configurar nada:

- **Web oficial:** [https://music-play-free.netlify.app/](https://music-play-free.netlify.app/)

Solo haz clic en el enlace o cópialo y pégalo en tu navegador (PC o móvil).

### Opcional: ejecutar el código en tu computadora (para desarrolladores)
Si solo quieres usar la aplicación, no necesitas hacer estos pasos. En caso de querer revisar o ejecutar el proyecto en local desde GitHub, necesitas [Node.js](https://nodejs.org/):
```bash
git clone https://github.com/TU_USUARIO/MusicPlayFree.git
cd MusicPlayFree
npm install
npm run dev
```
Luego abre `http://localhost:3000` en tu navegador.

## Tecnologías

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **Lucide React** (iconografía)
- **music-metadata-browser** (lectura de metadatos MP3)
- **YouTube IFrame API** / **YouTube Data API v3** (opcional)
- **iTunes Search API**, **lrclib.net** y **lyrics.ovh**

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
