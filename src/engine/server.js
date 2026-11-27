import liveServer from 'live-server';
import { log } from './logger.js';

export function startServer(config) {
  liveServer.start({
    root: config.paths.out,
    port: config.server.port,
    host: config.server.host,
    open: config.server.open,
    logLevel: 1,
    wait: 150,
    watch: [config.paths.out],
  });

  const url = `http://${config.server.host}:${config.server.port}/`;
  log.info(`servidor: ${url}`);

  return {
    close: () => liveServer.shutdown(),
    url,
  };
}
