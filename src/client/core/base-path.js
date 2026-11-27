export function getBasePath() {
  return document.querySelector('meta[name="gatedratico-base"]')?.content || '/';
}

export function resolveAsset(path = '') {
  if (!path) return path;
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  return `${getBasePath()}${path.replace(/^\/+/, '')}`;
}

export function getEnabledPlugins() {
  const meta = document.querySelector('meta[name="gatedratico-plugins"]');
  if (!meta) return null;

  return meta.content
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
}
