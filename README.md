# Creative Motion Portfolio — Carlos

> Portafolio audiovisual cinematográfico interactivo con Motion Design, animaciones 3D en Three.js, GSAP ScrollTrigger y optimizado para **GitHub Pages**.

---

## 🚀 Tecnologías Utilizadas

- **React 18** + **TypeScript**
- **Vite 5** (compilación optimizada con rutas relativas para GitHub Pages)
- **Motion for React** (`motion/react`) para micro-interacciones, modales, transiciones de tarjetas y estados reactivos
- **GSAP 3** + **ScrollTrigger** para secuencias cinematográficas sincronizadas con el scroll y parallax
- **Three.js** para el elemento 3D interactivo en el Hero (reacciona con lerp a la posición del cursor)
- **CSS Modules + Custom Properties** para composición visual oscura, diseño responsive y efectos de profundidad

---

## 📁 Estructura del Proyecto

```text
portfolio-editor/
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD automático con GitHub Actions a GitHub Pages
├── public/
│   ├── .nojekyll               # Evita el procesamiento Jekyll de GitHub Pages
│   ├── audio/                  # Pistas de música ambiental (.mp3)
│   ├── icons/                  # Favicons y logotipos vectoriales
│   ├── images/                 # Fotografías (avatar del editor, etc.)
│   └── thumbnails/             # Miniaturas de los proyectos de video
├── src/
│   ├── assets/                 # Recursos gráficos estáticos
│   ├── components/
│   │   ├── Footer/             # Pie de página con enlaces y botón scroll top
│   │   ├── MotionElements/     # Escena interactiva Three.js
│   │   ├── MusicPlayer/        # Reproductor ambiental flotante con ecualizador
│   │   ├── Navbar/             # Barra de navegación flotante con glassmorphism
│   │   ├── ProjectCard/        # Tarjetas 3D con tilt y preview
│   │   └── ProjectModal/       # Modal cinematográfico con reproductor de video
│   ├── data/
│   │   ├── music.ts            # Lista de reproducción configurable
│   │   ├── profile.ts          # Datos personales, biografía, redes y software
│   │   └── projects.ts         # Catálogo centralizado de proyectos y categorías
│   ├── hooks/
│   │   ├── useMusicPlayer.ts   # Hook personalizado de control de audio y ducking
│   │   └── useScrollAnimation.ts # Hook GSAP ScrollTrigger
│   ├── styles/
│   │   └── globals.css         # Variables de color, fuentes, reset y keyframes
│   ├── utils/
│   │   └── animationHelpers.ts # Funciones auxiliares de animación
│   ├── App.tsx                 # Ensamblador principal de secciones
│   └── main.tsx                # Punto de entrada de React
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🛠️ Instalación y Ejecución Local

### Prerrequisitos
- **Node.js** v18 o superior
- **npm** v9 o superior

### Pasos
1. Clona el repositorio o abre la carpeta del proyecto:
   ```bash
   cd "Portafolio - Carlos"
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   Abre la dirección local indicada (usualmente `http://localhost:5173`).

4. Para compilar a producción:
   ```bash
   npm run build
   ```
   Los archivos estáticos generados se ubicarán en `dist/`.

---

## 🎬 Cómo Personalizar el Contenido

### 1. Administrar Proyectos Audiovisuales
Edita el archivo `src/data/projects.ts`. Puedes añadir, modificar o eliminar proyectos:
```typescript
{
  id: 'mi-proyecto',
  title: 'Título del Video',
  category: 'cinematic', // 'cinematic' | 'corporate' | 'motion-graphics' | 'advertising' | 'social-media' | 'vfx' | 'personal'
  description: 'Descripción del trabajo realizado...',
  thumbnail: './thumbnails/mi-miniatura.jpg',
  videoUrl: 'https://www.youtube.com/embed/TU_VIDEO_ID', // o enlace directo .mp4 o Vimeo
  videoType: 'youtube', // 'youtube' | 'vimeo' | 'direct'
  date: '2024',
  duration: '2:15',
  tags: ['Edición', 'Color Grading'],
  featured: true,
}
```

### 2. Cambiar Miniaturas e Imágenes
- Coloca tus miniaturas en `public/thumbnails/`
- Coloca tu foto de perfil en `public/images/profile.jpg`

### 3. Configurar Música Ambiental
- Coloca tus canciones en `public/audio/` (ej. `ambient-01.mp3`)
- Actualiza `src/data/music.ts` con los nombres y artistas correspondientes.
- *Nota:* Por accesibilidad y políticas de navegadores, el reproductor inicia siempre en pausa y a un volumen inicial suave (10%).

### 4. Actualizar Datos de Perfil y Redes Sociales
Edita `src/data/profile.ts`:
- Tu nombre artístico y titular.
- Tu biografía.
- Enlace directo de correo `mailto:`.
- Enlaces a Instagram, YouTube, Behance, LinkedIn, etc.
- Herramientas de software utilizadas y nivel de dominio.

---

## 🌐 Despliegue en GitHub Pages

El proyecto incluye el flujo de trabajo automatizado `.github/workflows/deploy.yml`.

### Activación paso a paso:
1. Sube tu repositorio a GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Creative Motion Portfolio"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
   git push -u origin main
   ```
2. En GitHub, ve a tu repositorio:
   **Settings** ➔ **Pages**
3. En la sección **Build and deployment**:
   - **Source**: Selecciona **GitHub Actions**.
4. ¡Listo! Cada vez que hagas `git push` a la rama `main` o `master`, GitHub Actions compilará la aplicación estática y la publicará automáticamente.
5. Tu portafolio estará disponible en:
   `https://TU_USUARIO.github.io/TU_REPOSITORIO/` (o en la raíz si es un repositorio de usuario).
