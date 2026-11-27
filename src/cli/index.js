import { parseArgs } from 'node:util';
import { build } from './commands/build.js';
import { clean } from './commands/clean.js';
import { dev } from './commands/dev.js';
import { loadConfig } from '../engine/config.js';
import { log } from '../engine/logger.js';

const HELP = `
Gatedratico

Uso:
  gatedratico dev [opciones]
  gatedratico build [opciones]
  gatedratico clean [opciones]

Opciones:
  -p, --port <número>       Puerto del servidor (dev)
      --host <host>         Host del servidor (dev)
      --open                Abre el navegador al arrancar (dev)
      --out-dir <ruta>      Directorio de salida
      --slides-dir <ruta>   Directorio de slides
  -h, --help                Muestra esta ayuda
`.trim();

function createOverrides(values) {
  const overrides = {};

  if (values.port !== undefined) {
    const port = Number(values.port);

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error(`puerto inválido: ${values.port}`);
    }

    overrides.server = { ...(overrides.server ?? {}), port };
  }

  if (values.host !== undefined) {
    overrides.server = { ...(overrides.server ?? {}), host: values.host };
  }

  if (values.open !== undefined) {
    overrides.server = { ...(overrides.server ?? {}), open: values.open };
  }

  if (values['out-dir']) overrides.outDir = values['out-dir'];
  if (values['slides-dir']) overrides.slidesDir = values['slides-dir'];

  return overrides;
}

export async function run(argv = []) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      port: { type: 'string', short: 'p' },
      host: { type: 'string' },
      open: { type: 'boolean' },
      'out-dir': { type: 'string' },
      'slides-dir': { type: 'string' },
    },
  });

  if (values.help) {
    console.log(HELP);
    return;
  }

  const command = positionals[0] ?? 'dev';
  const config = await loadConfig(process.cwd(), createOverrides(values));

  switch (command) {
    case 'dev':
      await dev(config);
      break;
    case 'build':
      await build(config);
      break;
    case 'clean':
      await clean(config);
      break;
    default:
      log.error(`comando desconocido: ${command}`);
      console.log(HELP);
      process.exitCode = 1;
  }
}
