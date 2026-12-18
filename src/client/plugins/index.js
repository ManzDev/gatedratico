import iconLogo from './icon-logo/index.js';
import interactiveStep from './interactive-step/index.js';
import paintMode from './paint-mode/index.js';
import pdfExport from './pdf-export/index.js';
import previewCode from './preview-code/index.js';
import showDemo from './show-demo/index.js';
import splitSlide from './split-slide/index.js';

export const plugins = [
  iconLogo,
  splitSlide,
  interactiveStep,
  paintMode,
  pdfExport,
  previewCode,
  showDemo,
];

export function installPlugins(context, enabled = null) {
  const allowed = enabled === null ? null : new Set(enabled);

  for (const plugin of plugins) {
    if (allowed && !allowed.has(plugin.name)) continue;

    if (Array.isArray(plugin.styles)) {
      for (const style of plugin.styles) context.addStyles(style);
    }

    try {
      plugin.install(context);
    } catch (error) {
      console.error(`[gatedratico] error instalando plugin "${plugin.name}"`, error);
    }
  }

  context.applyStyles();
}
