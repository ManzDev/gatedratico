import { createBuilder } from '../../engine/builder.js';
import { log } from '../../engine/logger.js';
import { startServer } from '../../engine/server.js';
import { startWatcher } from '../../engine/watcher.js';

export async function dev(config) {
  const builder = await createBuilder(config);
  await builder.init();
  await builder.buildAll();

  const server = startServer(config);
  const watcher = startWatcher({ builder, config });

  let closing = false;

  async function shutdown(signal) {
    if (closing) return;
    closing = true;

    log.info(`cerrando (${signal})...`);
    await watcher.close();
    server.close();
  }

  process.once('SIGINT', () => {
    shutdown('SIGINT').finally(() => process.exit(0));
  });
  process.once('SIGTERM', () => {
    shutdown('SIGTERM').finally(() => process.exit(0));
  });
}
