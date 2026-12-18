import chokidar from 'chokidar';
import { relative, sep } from 'node:path';
import { log } from './logger.js';

function isIgnoredPath(path) {
  return (
    path.includes(`${sep}node_modules${sep}`) ||
    path.includes(`${sep}.git${sep}`) ||
    path.includes(`${sep}dist${sep}`) ||
    /\.original\./.test(path) ||
    path.endsWith('.DS_Store')
  );
}

export function startWatcher({ builder, config }) {
  const paths = [
    config.paths.slides,
    config.paths.themes,
    config.paths.public,
    config.paths.client,
    config.paths.icons,
  ];

  const watcher = chokidar.watch(paths, {
    ignoreInitial: true,
    ignored: isIgnoredPath,
    awaitWriteFinish: {
      stabilityThreshold: 150,
      pollInterval: 25,
    },
  });

  let timer = null;
  const pending = new Map();

  async function flush() {
    timer = null;
    const entries = [...pending.entries()];
    pending.clear();

    for (const [file, event] of entries) {
      try {
        log.info(`cambio (${event}): ${relative(config.paths.root, file)}`);
        await builder.handleChange(file, event);
      } catch (error) {
        log.error(`error procesando ${relative(config.paths.root, file)}`);
        log.error(error);
      }
    }
  }

  function schedule(event, file) {
    if (event === 'addDir' || event === 'ready') return;
    if (isIgnoredPath(file)) return;

    pending.set(file, event);

    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, config.watcher.debounce ?? 120);
  }

  watcher.on('all', schedule);

  watcher.on('error', (error) => {
    log.error('error del watcher:', error);
  });

  return watcher;
}
