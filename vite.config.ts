import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

const ENTRY_HTML = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Carlos — Editor de Video. Portafolio audiovisual con edición de video dinámico y contenido comercial." />
    <meta name="keywords" content="editor de video, CapCut, Canva, portafolio audiovisual, reels, contenido comercial" />
    <meta property="og:title" content="Carlos — Editor de Video" />
    <meta property="og:description" content="Portafolio audiovisual: edición dinámica de video y producción de contenido digital." />
    <meta property="og:type" content="website" />
    <meta name="theme-color" content="#0a0a0a" />
    <title>Carlos — Editor de Video Profesional</title>
    <script>
      (function () {
        try {
          var t = localStorage.getItem('portfolio-theme');
          if (t === 'light' || t === 'dark') {
            document.documentElement.dataset.theme = t;
            document.documentElement.style.colorScheme = t;
          }
        } catch (e) {}
      })();
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./src/main.tsx"></script>
  </body>
</html>`

/**
 * Keeps root index.html as the runnable single-file bundle on disk while
 * providing the clean Vite entry template to dev and build pipelines without
 * creating extra folders or extra HTML files.
 */
function rootEntryHtmlPlugin(): Plugin {
  let rootIndexPath = ''
  return {
    name: 'root-entry-html',
    enforce: 'pre',
    configResolved(config) {
      rootIndexPath = `${config.root.replace(/\\/g, '/')}/index.html`
    },
    load(id) {
      if (id.replace(/\\/g, '/') === rootIndexPath) {
        return ENTRY_HTML
      }
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(
          '<meta charset="UTF-8" />',
          '<meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="./public/icons/favicon.svg" />'
        )
      },
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0]
        if (url === '/' || url === '/index.html') {
          const html = await server.transformIndexHtml(req.url || '/', ENTRY_HTML)
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
          return
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [rootEntryHtmlPlugin(), react(), viteSingleFile({ removeViteModuleLoader: true })],
  publicDir: false,
  base: './',
  build: {
    outDir: '.',
    emptyOutDir: false,
    copyPublicDir: false,
    assetsInlineLimit: 100000000,
  },
})
