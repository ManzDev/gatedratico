# TODO

## Pendiente de revisar

- [x] **Bespoke desde npm**: Bespoke y sus plugins se copian desde `node_modules` a `dist/runtime/vendor/`; ya no se cargan desde CDN.
- [x] **Prism desde npm**: el CSS de Prism se copia desde `node_modules` a `dist/runtime/vendor/`. El resaltado sigue ejecutándose en el build con el paquete `prismjs`.
- [ ] **Carga dinámica de plugins**: `config.plugins.enabled` filtra qué plugins se instalan, pero todos los módulos se importan igualmente. Valorar `import()` dinámico y activación por deck/frontmatter.
- [ ] **Diseño de la landing**: `src/engine/landing.js` genera y actualiza `dist/index.html` cuando cambian los mazos. Rediseñar la página y valorar más metadatos (portada, descripción, orden manual).
- [ ] **Migrar los mazos reales**: este repo arranca con un deck de ejemplo. Copiar el contenido definitivo a `slides/`.
- [ ] **Tests automatizados**: no hay tests del motor, del watcher ni de los plugins.
- [ ] **Errores de build en navegador**: los errores solo salen en consola. Valorar un overlay o una página de error.
- [ ] **Optimización de assets**: imágenes grandes, AVIF/WebP, lazy loading y limpieza de assets no usados.
- [ ] **Build incremental más fino**: un cambio de tema recompila todos los decks. Valorar cache de renders.
- [ ] **Rutas absolutas en Markdown**: `basePath` reescribe CSS y rutas de plantilla, pero no enlaces escritos a mano como `/icons.svg`.
- [ ] **Recarga de configuración**: cambiar `gatedratico.config.js` requiere reiniciar el proceso.
- [ ] **Documentar y probar `basePath`**: pensado para desplegar en subcarpeta, pero no está validado en un despliegue real.
- [ ] **Workflow de despliegue**: existe `pnpm deploy` con `gh-pages`, pero no hay CI.

## Problemas detectados en el proyecto anterior

- [x] Copia de assets con whitelist de `rsync` que olvidaba `.avif` y otras extensiones.
- [x] `rsync` lanzado dos veces por cada Markdown dentro de `forEach(async)`.
- [x] Instancia de Marp recreada para cada deck.
- [x] `index.html` generados y obsoletos dentro de `src/slides`.
- [x] `PreviewCode` y `ShowDemo` existían pero no se importaban.
- [x] Tema, título, logo y versiones CDN hardcodeados.
- [x] Watcher que reconstruía todo ante cualquier cambio.
- [x] Servidor lanzado con `pnpx`.
- [x] `themes/bespoke.css` mezclado con el tema Marp.
- [x] `*.original.*` trackeados pese a estar en `.gitignore`.
- [x] Import de highlight.js sin uso en el tema Marp.
- [ ] Migración completa del contenido real (intencionalmente no copiado).
- [ ] Tests de regresión visual entre la versión antigua y Gatedratico.
