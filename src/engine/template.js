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
  const vendorDir = `${runtimeDir}/vendor`;
  const plugins = Array.isArray(config.plugins?.enabled)
    ? config.plugins.enabled.join(',')
    : '';
  const logo = config.site.logo
    ? `<img class="logo" src="${escapeHtml(withBasePath(basePath, config.site.logo))}" alt="">`
    : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(config.site.lang)}" class="gatedratico-booting">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="generator" content="Gatedratico">
  <meta name="theme-color" content="#000">
  <meta name="gatedratico-base" content="${escapeHtml(basePath)}">
  <meta name="gatedratico-runtime" content="${escapeHtml(runtimeDir)}">
  <meta name="gatedratico-plugins" content="${escapeHtml(plugins)}">
  <title>${escapeHtml(title)}</title>
  <link rel="preload" href="${escapeHtml(withBasePath(basePath, 'assets/fonts/jost-vf.woff2'))}" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${escapeHtml(withBasePath(basePath, 'assets/fonts/science-gothic-cond.woff2'))}" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${escapeHtml(withBasePath(basePath, 'assets/fonts/miriam-libre-vf.woff2'))}" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${escapeHtml(withBasePath(basePath, 'assets/fonts/helix-mono-400.woff2'))}" as="font" type="font/woff2" crossorigin>
  <style>
    html.gatedratico-booting body { background: #000; }
    html.gatedratico-booting #presentation { visibility: hidden; }
  </style>
  <script>
    setTimeout(function () {
      document.documentElement.classList.remove('gatedratico-booting');
    }, 3000);
  </script>
  <script src="${escapeHtml(withBasePath(basePath, `${vendorDir}/bespoke.min.js`))}"></script>
  <script src="${escapeHtml(withBasePath(basePath, `${vendorDir}/bespoke-classes.min.js`))}"></script>
  <script src="${escapeHtml(withBasePath(basePath, `${vendorDir}/bespoke-hash.min.js`))}"></script>
  <script src="${escapeHtml(withBasePath(basePath, `${vendorDir}/bespoke-progress.min.js`))}"></script>
  <link rel="stylesheet" href="${escapeHtml(withBasePath(basePath, `${vendorDir}/prism-okaidia.min.css`))}">
  <style>
${rewriteCssUrls(css, basePath)}
  </style>
  <link rel="stylesheet" href="${escapeHtml(withBasePath(basePath, `${runtimeDir}/styles/runtime.css`))}">
</head>
<body>
  <div class="gatedratico-app">
    <div class="gatedratico-viewport">
      <div class="gatedratico-stage${logo ? ' has-logo' : ''}">
${html}
${logo ? `        ${logo}\n` : ''}      </div>
    </div>
  </div>
  <dialog></dialog>
  <script type="module" src="${escapeHtml(withBasePath(basePath, `${runtimeDir}/main.js`))}"></script>
</body>
</html>`;
}
