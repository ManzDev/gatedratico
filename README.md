# Gatedratico

Generador de presentaciones a partir de una estructura de carpetas con ficheros Markdown.

- **Marp Core** convierte Markdown en slides.
- **Bespoke** gestiona la navegación en el navegador.
- **Prism** resalta el código.
- **Web Components** extienden el comportamiento mediante plugins.
- **chokidar + live-server** reconstruyen y recargan en desarrollo.

## Requisitos

- Node.js 20 o superior.
- pnpm.

```bash
pnpm install
pnpm dev
```

`pnpm dev` genera `dist/`, arranca el servidor en `http://127.0.0.1:8080/` y observa cambios.

```bash
pnpm build   # build único
pnpm clean   # borra dist/
pnpm deploy  # publica dist/ con gh-pages
```

## Estructura

```text
slides/
└── 1/
    └── 0-ejemplo/
        ├── index.md
        └── demo.png
```

Cada carpeta de deck puede contener:

- Uno o varios `.md`.
- Imágenes, vídeos, JSON, ZIP y cualquier asset que necesite el deck.
- HTML auxiliar para iframes.

Los assets se copian a `dist/` conservando la ruta relativa. Los `.md` no se copian.

### Frontmatter

```md
---
paginate: true
title: Mi presentación
---

<!-- _class: cover -->

# Título

## Subtítulo
```

El tema se puede elegir con `theme: nombre-del-tema` en el frontmatter. El tema por defecto se configura en `gatedratico.config.js`.

Las slides con `_class: cover` usan `cover.jpg` de la carpeta del deck como fondo por defecto. Para cambiarlo, define `--cover` con otra imagen o gradiente.

## Plugins

Los plugins activos se configuran en `gatedratico.config.js`:

```js
plugins: {
  enabled: ['icon-logo', 'split-slide', 'interactive-step', 'paint-mode', 'preview-code', 'show-demo'],
}
```

Plugins incluidos:

- `icon-logo`: `<icon-logo id="css"></icon-logo>` usa `/icons.svg`.
- `split-slide`: `<split-slide size="60,40">...</split-slide>`.
- `interactive-step`: pasos internos navegables dentro de una slide.
- `paint-mode`: pinta sobre la presentación con `Ctrl + clic derecho`; `Esc` desactiva.
- `preview-code`: muestra una vista previa del código HTML.
- `show-demo`: ejecuta el bloque de código anterior en un iframe.

El contrato completo está en [docs/PLUGINS.md](docs/PLUGINS.md).

## Configuración

`gatedratico.config.js` centraliza:

- Rutas de contenido, temas, assets, cliente y salida.
- Tema Marp por defecto.
- Título, idioma, logo y `basePath`.
- Bespoke, sus plugins y el CSS de Prism se copian desde `node_modules` a `dist/runtime/vendor/`.
- Puerto y host del servidor.
- Plugins activos.

## Landing

`src/engine/landing.js` genera `dist/index.html` si no existe y la mantiene actualizada cuando se añaden, eliminan o renombran mazos.

Para personalizarla:

- Crea `public/index.html` con tu propio diseño. Se copia a `dist/` y Gatedratico no lo toca.
- O modifica `src/engine/landing.js`.

No edites `dist/index.html` a mano: si conserva el marcador de Gatedratico, se regenerará.

## Deuda técnica

Ver [TODO.md](TODO.md).
