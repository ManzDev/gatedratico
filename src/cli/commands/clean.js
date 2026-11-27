import { rm } from 'node:fs/promises';
import { log } from '../../engine/logger.js';

export async function clean(config) {
  await rm(config.paths.out, { recursive: true, force: true });
  log.info(`eliminado ${config.paths.out}`);
}
