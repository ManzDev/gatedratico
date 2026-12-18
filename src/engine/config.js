import { access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { log } from './logger.js';

export const DEFAULT_CONFIG = {
  slidesDir: 'slides',
  themesDir: 'themes',
  publicDir: 'public',
  clientDir: 'src/client',
  iconsDir: 'src/icons',
  outDir: 'dist',
  runtimeDir: 'runtime',
  defaultTheme: 'manz',
  site: {
    lang: 'es',
    title: 'Gatedratico',
    logo: 'assets/logo-bootcamp.png',
    basePath: '/',
  },
  marp: {},
  server: {
    port: 8080,
    host: '127.0.0.1',
    open: false,
  },
  watcher: {
    debounce: 120,
  },
  plugins: {
    enabled: [],
  },
};

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function merge(base, ...sources) {
  const result = { ...base };

  for (const source of sources) {
    if (!isPlainObject(source)) continue;

    for (const [key, value] of Object.entries(source)) {
      if (value === undefined) continue;

      if (isPlainObject(value)) {
        result[key] = merge(isPlainObject(result[key]) ? result[key] : {}, value);
      } else {
        result[key] = value;
      }
    }
  }

  return result;
}

function normalizeBasePath(basePath) {
  if (!basePath || basePath === '/') return '/';
  return `/${String(basePath).replace(/^\/+|\/+$/g, '')}/`;
}

export async function loadConfig(root = process.cwd(), overrides = {}) {
  const configPath = join(root, 'gatedratico.config.js');
  let userConfig = {};

  if (await exists(configPath)) {
    const module = await import(pathToFileURL(configPath).href);
    userConfig = module.default ?? {};
  } else {
    log.warn(`no se encontró ${configPath}; se usa la configuración por defecto`);
  }

  const config = merge(DEFAULT_CONFIG, userConfig, overrides);
  config.site.basePath = normalizeBasePath(config.site.basePath);

  return {
    ...config,
    paths: {
      root,
      slides: resolve(root, config.slidesDir),
      themes: resolve(root, config.themesDir),
      public: resolve(root, config.publicDir),
      client: resolve(root, config.clientDir),
      icons: resolve(root, config.iconsDir),
      out: resolve(root, config.outDir),
    },
  };
}
