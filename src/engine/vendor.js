import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { log } from './logger.js';

export const VENDOR_FILES = [
  { packageName: 'bespoke', file: 'dist/bespoke.min.js', output: 'bespoke.min.js' },
  {
    packageName: 'bespoke-classes',
    file: 'dist/bespoke-classes.min.js',
    output: 'bespoke-classes.min.js',
  },
  {
    packageName: 'bespoke-hash',
    file: 'dist/bespoke-hash.min.js',
    output: 'bespoke-hash.min.js',
  },
  {
    packageName: 'bespoke-progress',
    file: 'dist/bespoke-progress.min.js',
    output: 'bespoke-progress.min.js',
  },
  {
    packageName: 'prismjs',
    file: 'themes/prism-okaidia.min.css',
    output: 'prism-okaidia.min.css',
  },
];

export async function copyVendor(config) {
  const destination = join(config.paths.out, config.runtimeDir, 'vendor');
  await mkdir(destination, { recursive: true });

  for (const entry of VENDOR_FILES) {
    const source = join(
      config.paths.root,
      'node_modules',
      entry.packageName,
      entry.file,
    );

    try {
      await copyFile(source, join(destination, entry.output));
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(
          `No se encontró ${source}. Ejecuta "pnpm install" antes de compilar.`,
        );
      }

      throw error;
    }
  }

  log.info(`vendor copiado desde node_modules (${VENDOR_FILES.length} ficheros)`);
}
