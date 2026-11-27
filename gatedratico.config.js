/**
 * Configuración de Gatedratico.
 *
 * Todas las rutas son relativas a la raíz del proyecto.
 * El CLI puede sobreescribir algunas opciones por línea de comandos.
 */
export default {
  slidesDir: 'slides',
  themesDir: 'themes',
  publicDir: 'public',
  clientDir: 'src/client',
  outDir: 'dist',
  runtimeDir: 'runtime',
  defaultTheme: 'manz',   // Default Marp Theme (un @theme de themes/*.css)

  site: {
    lang: 'es',
    title: 'Gatedratico',
    logo: 'assets/logo-bootcamp.png',
    // Usa '/' para desplegar en la raíz o '/repo/' para GitHub Pages.
    basePath: '/',
  },

  cdn: {
    bespoke: '1.0.0',
    prism: '1.30.0',
  },

  // Opciones extra para el constructor de Marp.
  marp: {},
  server: {
    port: 8080,
    host: '127.0.0.1',
    open: false,
  },
  watcher: {
    debounce: 120,
  },

  plugins: {
    // Solo se instalan los plugins incluidos aquí.
    enabled: [
      'icon-logo',
      'split-slide',
      'interactive-step',
      'paint-mode',
      'preview-code',
      'show-demo',
    ],
  },
};
