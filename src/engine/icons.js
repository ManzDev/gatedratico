import { access, copyFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { generateSprites } from 'vite-plugin-supersvg/generateSprites.js';
import { log } from './logger.js';

function getIconOptions(config) {
  return {
    srcDir: config.paths.icons,
    destDir: config.paths.public,
  };
}

export async function generateIcons(config) {
  try {
    await access(config.paths.icons);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }

  await generateSprites(getIconOptions(config));
  log.info('iconos generados');
}

async function getGeneratedSprites(config) {
  const sprites = new Set();

  try {
    const entries = await readdir(config.paths.icons, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory()) sprites.add(`${entry.name}.svg`);
      if (entry.isFile() && entry.name.endsWith('.svg')) sprites.add('default.svg');
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  return [...sprites];
}

export async function copyIconSprites(config) {
  const sprites = await getGeneratedSprites(config);
  if (sprites.length === 0) return;

  await mkdir(config.paths.out, { recursive: true });

  for (const sprite of sprites) {
    try {
      await copyFile(
        join(config.paths.public, sprite),
        join(config.paths.out, sprite),
      );
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
}
