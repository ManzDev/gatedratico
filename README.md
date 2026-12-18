# Gatedratico

![Gatedratico](docs/gatedratico.png)

Generador de presentaciones a partir de una estructura de carpetas con ficheros Markdown. En la carpeta `slides/` pueden existir varias carpetas que a su vez tengan subcarpeta por cada clase o contenido. Estas subcarpetas tendrán:

- Un fichero `index.md` con el contenido
- Imágenes, vídeos, JSON, ZIP y cualquier asset que necesite el deck.
- HTML auxiliar para iframes.

```text
slides/
└── 1/
    └── 0-ejemplo/
        ├── index.md
        └── demo.png
```

Los assets se copian a `dist/` conservando la ruta relativa. Los `.md` no se copian.

Si simplemente quieres usarlo para crear tus slides, puedes utilizar este comando que te clonará el proyecto sin el historial de git:

```bash
npx giget gh:ManzDev/gatedratico mySlides
```

## Requisitos

- Node 20+
- pnpm

```bash
pnpm install      # Instala dependencias
pnpm dev          # Genera dist/ y arranca servidor
pnpm build        # Creación del build
pnpm clean        # Elimina dist/
pnpm deploy       # Publica dist/ en GitHub Pages
```

### Sintaxis del frontmatter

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

## Presentación e interfaz

- La slide se escala manteniendo 16:9 dentro del viewport visible, sin barras de desplazamiento en escritorio.
- El panel lateral muestra título, slide actual e índice navegable. Se abre con el botón superior izquierdo o con `M`, y se cierra con `Esc`.
- El logo actúa como marca de agua superpuesta en la esquina superior derecha de la slide actual.
- En pantallas de hasta 720 px de ancho las slides se apilan en vertical; cada tarjeta conserva su marca de agua y la barra de progreso sigue el scroll.

## Plugins

Los plugins activos se configuran en `gatedratico.config.js`:

```js
plugins: {
  enabled: [
    'icon-logo',
    'split-slide',
    'interactive-step',
    'paint-mode',
    'pdf-export',
    'preview-code',
    'show-demo'
  ],
}
```

- `icon-logo`: `<icon-logo id="css"></icon-logo>` usa el pack `icons` (`/icons.svg`); `pack="otro"` carga `/otro.svg`.
- `split-slide`: `<split-slide size="60,40">...</split-slide>`.
- `interactive-step`: pasos internos navegables dentro de una slide.
- `paint-mode`: pinta sobre la presentación con `Ctrl + clic derecho`; `Esc` desactiva.
- `pdf-export`: añade un badge **PDF** al sidebar y usa `window.print()` con estilos `@page` y `@media print`; imprime todas las slides, una por página 16:9.
- `preview-code`: muestra una vista previa del código HTML.
- `show-demo`: ejecuta el bloque de código anterior en un iframe.

Más info en [docs/PLUGINS.md](docs/PLUGINS.md).

## Iconos

Los iconos fuente viven en `src/icons/<pack>/*.svg`. Con `vite-plugin-supersvg`, cada carpeta genera un sprite `public/<pack>.svg` al arrancar `pnpm dev` o `pnpm build`, y se regenera cuando cambian los SVG.

```md
<icon-logo id="js"></icon-logo>
<icon-logo pack="social" id="github"></icon-logo>
```

`pack` es opcional y por defecto es `icons` (`src/icons/icons/` → `public/icons.svg`). El atributo `id` elige el icono dentro del sprite.

## Configuración

`gatedratico.config.js` centraliza:

- Rutas de contenido, temas, assets, cliente, iconos y salida.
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

## Herramientas

Se utilizan varias herramientas:

- **Marp Core** para convertir Markdown en slides
- **Bespoke** gestiona la navegación de slides
- **Prism** resalta fragmentos de código
- **Web Components** para extender el comportamiento vía plugins
- **chokidar + live-server** servidor local con autoreload
