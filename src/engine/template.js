export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function withBasePath(basePath, path) {
  if (!path) return path;
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  return `${basePath}${path.replace(/^\/+/, '')}`;
}

export function rewriteCssUrls(css, basePath) {
  if (basePath === '/') return css;

  return css.replace(/url\(\s*(['"]?)\/(?!\/)/g, (_match, quote) => {
    return `url(${quote}${basePath}`;
  });
}

export function renderDocument({ html, css, config, title }) {
  const basePath = config.site.basePath;
  const runtimeDir = config.runtimeDir;
  const cdn = config.cdn;
  const plugins = Array.isArray(config.plugins?.enabled)
    ? config.plugins.enabled.join(',')
    : '';
  const logo = config.site.logo
    ? `<img class="logo" src="${escapeHtml(withBasePath(basePath, config.site.logo))}" alt="">`
    : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(config.site.lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="generator" content="Gatedratico">
  <meta name="gatedratico-base" content="${escapeHtml(basePath)}">
  <meta name="gatedratico-runtime" content="${escapeHtml(runtimeDir)}">
  <meta name="gatedratico-plugins" content="${escapeHtml(plugins)}">
  <title>${escapeHtml(title)}</title>
  <script src="https://cdn.jsdelivr.net/npm/bespoke@${cdn.bespoke}/dist/bespoke.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/bespoke-classes@${cdn.bespoke}/dist/bespoke-classes.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/bespoke-hash@${cdn.bespoke}/dist/bespoke-hash.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/bespoke-progress@${cdn.bespoke}/dist/bespoke-progress.min.js"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/prismjs@${cdn.prism}/themes/prism-okaidia.min.css">
  <style>
${rewriteCssUrls(css, basePath)}
  </style>
  <link rel="stylesheet" href="${escapeHtml(withBasePath(basePath, `${runtimeDir}/styles/runtime.css`))}">
</head>
<body>
${html}
  ${logo}
  <dialog></dialog>
  <script type="module" src="${escapeHtml(withBasePath(basePath, `${runtimeDir}/main.js`))}"></script>
</body>
</html>`;
}
