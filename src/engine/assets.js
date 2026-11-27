import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import { basename, dirname, join, relative, sep } from 'node:path';
import { log } from './logger.js';

const IGNORED_FILES = new Set(['.DS_Store', 'Thumbs.db']);

function isInfraPath(path) {
  return (
    path.includes(`${sep}node_modules${sep}`) ||
    path.includes(`${sep}.git${sep}`) ||
    path.includes(`${sep}dist${sep}`)
  );
}

export function isIgnoredAsset(path) {
  const name = basename(path);
  return name.endsWith('.md') || name.includes('.original.') || IGNORED_FILES.has(name);
}

export async function copyTree(source, destination, { filter } = {}) {
  try {
    await cp(source, destination, {
      recursive: true,
      force: true,
      filter: (path) => {
        if (isInfraPath(path)) return false;
        return filter ? filter(path) : true;
      },
    });
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

export async function copyAsset(source, destination) {
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
}

export async function removeAsset(destination) {
  await rm(destination, { recursive: true, force: true });
}

export async function copyPublic(config) {
  await copyTree(config.paths.public, config.paths.out);
}

export async function copyClient(config) {
  await copyTree(config.paths.client, join(config.paths.out, config.runtimeDir));
}

export async function syncAsset({ source, sourceRoot, destinationRoot, event = 'change' }) {
  const relativePath = relative(sourceRoot, source);
  const destination = join(destinationRoot, relativePath);

  if (event === 'unlink' || event === 'unlinkDir') {
    await removeAsset(destination);
    log.info(`eliminado ${relative(sourceRoot, destination)}`);
    return;
  }

  await copyAsset(source, destination);
  log.info(`copiado ${relative(sourceRoot, source)}`);
}
