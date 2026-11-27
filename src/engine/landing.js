import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { log } from './logger.js';
import { escapeHtml, withBasePath } from './template.js';

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function groupDecks(decks) {
  const groups = new Map();

  for (const deck of decks) {
    const firstSegment = deck.dirRelative.split('/')[0];
    const group = !firstSegment || firstSegment === '.' ? 'General' : firstSegment;
    const current = groups.get(group) ?? [];
    current.push(deck);
    groups.set(group, current);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([name, items]) => ({
      name: /^\d+$/.test(name) ? `Fase ${name}` : name,
      items: items.sort((a, b) => a.relative.localeCompare(b.relative)),
    }));
}

function renderLanding({ decks, config }) {
  const basePath = config.site.basePath;
  const groups = groupDecks(decks);
  const sections = groups
    .map(
      (group) => `
      <section>
        <h2>${escapeHtml(group.name)}</h2>
        <ul>
          ${group.items
            .map(
              (deck) => `<li><a href="${escapeHtml(withBasePath(basePath, deck.url))}">
              <span>${escapeHtml(deck.title)}</span>
              <small>${escapeHtml(deck.relative.replace(/\.md$/, ''))}</small>
            </a></li>`,
            )
            .join('\n')}
        </ul>
      </section>`,
    )
    .join('\n');

  const empty = decks.length === 0 ? '<p class="empty">Todavía no hay presentaciones.</p>' : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(config.site.lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="generator" content="Gatedratico">
  <meta name="gatedratico-landing" content="generated">
  <title>${escapeHtml(config.site.title)}</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #101014;
      --panel: #18181f;
      --text: #f3f3f5;
      --muted: #9b9ba7;
      --accent: #d65cff;
      --border: #2a2a35;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      background:
        radial-gradient(circle at top left, #2a1140 0, transparent 35rem),
        var(--bg);
      color: var(--text);
      font-family: Outfit, system-ui, sans-serif;
    }

    main {
      width: min(72rem, calc(100% - 2rem));
      margin: 0 auto;
      padding: 4rem 0;
    }

    header { margin-bottom: 3rem; }

    .eyebrow {
      margin: 0;
      color: var(--accent);
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
    }

    h1 {
      margin: 0.35rem 0 0;
      font-size: clamp(2.5rem, 7vw, 5rem);
      line-height: 0.95;
    }

    .lead { color: var(--muted); font-size: 1.1rem; }

    section { margin-top: 2.5rem; }

    h2 {
      margin: 0 0 1rem;
      color: var(--muted);
      font-size: 0.85rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    ul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    a {
      display: grid;
      gap: 0.4rem;
      height: 100%;
      padding: 1rem;
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      background: var(--panel);
      color: var(--text);
      text-decoration: none;
      transition: border-color 0.2s, transform 0.2s;
    }

    a:hover {
      border-color: var(--accent);
      transform: translateY(-2px);
    }

    small { color: var(--muted); font-family: "Victor Mono", monospace; }

    .empty { color: var(--muted); }
  </style>
</head>
<body>
  <main>
    <header>
      <p class="eyebrow">Gatedratico</p>
      <h1>${escapeHtml(config.site.title)}</h1>
      <p class="lead">Presentaciones disponibles</p>
    </header>
    ${empty}
    ${sections}
  </main>
</body>
</html>`;
}

const LANDING_MARKER = '<meta name="gatedratico-landing" content="generated">';

function isLegacyGeneratedLanding(html) {
  return (
    html.includes('<meta name="generator" content="Gatedratico">') &&
    html.includes('<p class="eyebrow">Gatedratico</p>') &&
    html.includes('<p class="lead">Presentaciones disponibles</p>')
  );
}

export async function ensureLandingPage({ outDir, decks, config }) {
  const file = join(outDir, 'index.html');
  const html = renderLanding({ decks, config });

  if (await exists(file)) {
    const current = await readFile(file, 'utf8');

    // Un index propio (public/index.html) no lleva el marcador: no se toca.
    // Las landings generadas por versiones anteriores tampoco lo llevan.
    if (!current.includes(LANDING_MARKER) && !isLegacyGeneratedLanding(current)) {
      return { generated: false, file, reason: 'custom' };
    }

    if (current === html) {
      return { generated: false, file, reason: 'up-to-date' };
    }

    await writeFile(file, html, 'utf8');
    log.info(`landing actualizada: ${file}`);
    return { generated: true, file, reason: 'updated' };
  }

  await mkdir(outDir, { recursive: true });
  await writeFile(file, html, 'utf8');
  log.info(`landing generada: ${file}`);
  return { generated: true, file, reason: 'created' };
}
