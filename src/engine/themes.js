import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { log } from './logger.js';

const THEME_PATTERN = /@theme\s+([^\s;{]+)/;

export async function loadThemes(themesDir) {
  let entries;

  try {
    entries = await readdir(themesDir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') {
      log.warn(`no existe el directorio de temas: ${themesDir}`);
      return [];
    }
    throw error;
  }

  const themes = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.css')) continue;

    const file = join(themesDir, entry.name);
    const css = await readFile(file, 'utf8');
    const name = css.match(THEME_PATTERN)?.[1];

    if (!name) {
      log.warn(`tema sin @theme: ${entry.name}`);
      continue;
    }

    themes.push({ name, file, css });
  }

  return themes.sort((a, b) => a.name.localeCompare(b.name));
}
