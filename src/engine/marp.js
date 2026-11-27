import { Marp } from '@marp-team/marp-core';
import { log } from './logger.js';
import { getLanguageConfig, Prism } from './prism.js';

export function createMarp(config, themes) {
  const marp = new Marp({
    html: true,
    container: { tag: 'article', id: 'presentation' },
    slideContainer: { tag: 'section' },
    ...config.marp,
  });

  marp.highlighter = (code, lang) => Prism.highlight(code, ...getLanguageConfig(lang));

  for (const theme of themes) {
    try {
      marp.themeSet.add(theme.css);
    } catch (error) {
      log.error(`tema inválido: ${theme.file}`, error);
    }
  }

  const defaultTheme = marp.themeSet.get(config.defaultTheme);

  if (defaultTheme) {
    marp.themeSet.default = defaultTheme;
  } else if (themes.length > 0) {
    const fallback = marp.themeSet.get(themes[0].name);
    if (fallback) marp.themeSet.default = fallback;
    log.warn(`tema "${config.defaultTheme}" no encontrado; se usa "${themes[0].name}"`);
  } else {
    log.warn('no hay temas Marp; se usa el tema por defecto de Marp');
  }

  return marp;
}
