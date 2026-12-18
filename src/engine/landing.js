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
        <h2><span>${escapeHtml(group.name)}</span><small>${group.items.length} ${group.items.length === 1 ? 'presentación' : 'presentaciones'}</small></h2>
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
    @font-face {
      font-family: "Jost";
      src:
        url("assets/fonts/jost-vf.woff2") format("woff2"),
        url("assets/fonts/jost-vf.woff") format("woff");
      font-weight: 100 900;
      font-style: normal;
      font-display: swap;
    }

    @font-face {
      font-family: "Science Gothic";
      src:
        url("assets/fonts/science-gothic-cond.woff2") format("woff2"),
        url("assets/fonts/science-gothic-cond.woff") format("woff");
      font-weight: 100 900;
      font-stretch: 50% 200%;
      font-style: normal;
      font-display: swap;
    }

    @font-face {
      font-family: "Miriam Libre";
      src:
        url("assets/fonts/miriam-libre-vf.woff2") format("woff2"),
        url("assets/fonts/miriam-libre-vf.woff") format("woff");
      font-weight: 400 700;
      font-style: normal;
      font-display: swap;
    }

    :root {
      color-scheme: dark;
      --bg: #000;
      --ink: #fff;
      --muted: #c4c4cd;
      --dim: #82828e;
      --gatedratico-accent: #7d20dd;
      --purple: #a12bff;
      --red: #ff2b4d;
      --line: rgba(255, 255, 255, 0.09);
      --line-strong: rgba(255, 255, 255, 0.18);
      --pad: clamp(1.25rem, 4vw, 4rem);
      --radius: 18px;
      --display: "Jost", system-ui, sans-serif;
      --future: "Science Gothic", "Jost", sans-serif;
      --mono: "Miriam Libre", ui-monospace, monospace;
    }

    * { box-sizing: border-box; }

    html { background: var(--bg); }

    body {
      position: relative;
      min-height: 100svh;
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--display);
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }

    body::before {
      content: "";
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.028) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.028) 1px, transparent 1px);
      background-size: 64px 64px;
      mask-image: radial-gradient(circle at 50% 12%, #000 0%, transparent 72%);
      -webkit-mask-image: radial-gradient(circle at 50% 12%, #000 0%, transparent 72%);
    }

    body::after {
      content: "";
      position: fixed;
      inset: 0;
      z-index: 40;
      pointer-events: none;
      background: repeating-linear-gradient(
        to bottom,
        rgba(0, 0, 0, 0.075) 0,
        rgba(0, 0, 0, 0.075) 1px,
        rgba(0, 0, 0, 0) 1px,
        rgba(0, 0, 0, 0) 3px
      );
    }

    ::selection {
      background: var(--gatedratico-accent);
      color: #fff;
    }

    main {
      position: relative;
      z-index: 1;
      width: min(1440px, 100%);
      margin-inline: auto;
      padding: clamp(3rem, 8vw, 6rem) var(--pad) clamp(4rem, 8vw, 6rem);
    }

    header {
      position: relative;
      margin-bottom: clamp(2.5rem, 6vw, 4.5rem);
    }

    header::before {
      content: "";
      position: absolute;
      top: -3rem;
      left: -6rem;
      z-index: -1;
      width: 38rem;
      height: 22rem;
      pointer-events: none;
      background:
        radial-gradient(
          closest-side,
          color-mix(in srgb, var(--gatedratico-accent) 16%, transparent),
          transparent 72%
        ),
        radial-gradient(closest-side at 80% 70%, rgba(255, 43, 77, 0.1), transparent 72%);
      filter: blur(24px);
    }

    .eyebrow {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      margin: 0;
      color: var(--muted);
      font-family: var(--mono);
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
    }

    .eyebrow::before {
      content: "";
      flex: none;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--red);
      box-shadow: 0 0 14px rgba(255, 43, 77, 0.8);
      animation: pulse 2.4s infinite;
    }

    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(255, 43, 77, 0.55); }
      70% { box-shadow: 0 0 0 9px rgba(255, 43, 77, 0); }
      100% { box-shadow: 0 0 0 0 rgba(255, 43, 77, 0); }
    }

    h1 {
      margin: 1.2rem 0 0;
      font-family: var(--display);
      font-size: clamp(2.85rem, 7vw, 6rem);
      font-weight: 600;
      line-height: 0.92;
      letter-spacing: -0.035em;
      color: var(--ink);
    }

    .lead {
      max-width: 52ch;
      margin: 1.35rem 0 0;
      color: var(--muted);
      font-family: var(--mono);
      font-size: clamp(0.9rem, 1.3vw, 1.05rem);
      font-weight: 400;
      line-height: 1.7;
    }

    .stats {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-top: 1.6rem;
    }

    .stats span {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.48rem 0.85rem;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.025);
      color: var(--muted);
      font-family: var(--mono);
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    .stats strong {
      color: color-mix(in srgb, var(--gatedratico-accent) 60%, #fff);
      font-weight: 700;
    }

    section {
      margin-top: clamp(2.25rem, 5vw, 3.5rem);
    }

    section > h2 {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin: 0 0 1rem;
      padding: 0.85rem clamp(0.9rem, 2vw, 1.25rem);
      border: 1px solid var(--line);
      border-left: 0;
      border-radius: 12px;
      background:
        repeating-linear-gradient(
          135deg,
          color-mix(in srgb, var(--gatedratico-accent) 14%, transparent) 0 1px,
          transparent 1px 11px
        ),
        linear-gradient(
          90deg,
          color-mix(in srgb, var(--gatedratico-accent) 20%, transparent),
          color-mix(in srgb, var(--gatedratico-accent) 3%, transparent) 48%,
          transparent 78%
        ),
        rgba(8, 8, 8, 0.92);
      box-shadow: inset 2px 0 0 var(--gatedratico-accent);
      color: #e4e4ee;
      font-family: var(--mono);
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
    }

    section > h2 > span::before {
      content: "▸ ";
      color: var(--gatedratico-accent);
    }

    section > h2 > small {
      color: var(--dim);
      font-family: var(--mono);
      font-size: 0.6rem;
      font-weight: 400;
      letter-spacing: 0.14em;
    }

    ul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
      gap: 0.9rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
    }

    a {
      position: relative;
      display: grid;
      align-content: center;
      gap: 0.55rem;
      width: 100%;
      height: 100%;
      padding: 1.15rem 1.35rem 1.2rem;
      border: 1px solid var(--line);
      border-radius: 14px;
      background:
        radial-gradient(
          80% 120% at 0% 0%,
          color-mix(in srgb, var(--gatedratico-accent) 9%, transparent),
          transparent 60%
        ),
        linear-gradient(160deg, rgba(255, 255, 255, 0.035), transparent 70%);
      color: var(--ink);
      text-decoration: none;
      overflow: hidden;
      transition:
        border-color 0.25s ease,
        background 0.25s ease,
        box-shadow 0.25s ease,
        transform 0.25s ease;
    }

    a::before {
      content: "";
      position: absolute;
      inset: 0 0 auto;
      height: 2px;
      background: linear-gradient(
        90deg,
        var(--gatedratico-accent),
        var(--purple) 50%,
        var(--red)
      );
      opacity: 0.45;
      transition: opacity 0.25s ease;
    }

    a::after {
      content: "↗";
      position: absolute;
      top: 0.95rem;
      right: 1.1rem;
      color: var(--dim);
      font-family: var(--mono);
      font-size: 0.9rem;
      line-height: 1;
      transition: color 0.25s ease, transform 0.25s ease;
    }

    a:hover,
    a:focus-visible {
      border-color: color-mix(in srgb, var(--gatedratico-accent) 65%, transparent);
      background:
        radial-gradient(
          80% 120% at 0% 0%,
          color-mix(in srgb, var(--gatedratico-accent) 16%, transparent),
          transparent 62%
        ),
        radial-gradient(60% 120% at 100% 100%, rgba(255, 43, 77, 0.08), transparent 70%),
        linear-gradient(160deg, rgba(255, 255, 255, 0.045), transparent 70%);
      box-shadow:
        0 16px 34px rgba(0, 0, 0, 0.45),
        0 0 24px color-mix(in srgb, var(--gatedratico-accent) 22%, transparent);
      transform: translateY(-3px);
    }

    a:hover::before,
    a:focus-visible::before {
      opacity: 1;
    }

    a:hover::after,
    a:focus-visible::after {
      color: #fff;
      transform: translate(1px, -1px);
    }

    a:focus-visible {
      outline: 2px solid var(--gatedratico-accent);
      outline-offset: 3px;
    }

    a > span {
      padding-right: 1.4rem;
      font-family: var(--display);
      font-size: clamp(1.05rem, 1.5vw, 1.25rem);
      font-weight: 600;
      line-height: 1.2;
      letter-spacing: -0.015em;
    }

    a > small {
      color: var(--dim);
      font-family: var(--mono);
      font-size: 0.66rem;
      line-height: 1.4;
      letter-spacing: 0.03em;
      overflow-wrap: anywhere;
    }

    .empty {
      margin: 0;
      padding: 1.25rem;
      border: 1px dashed var(--line-strong);
      border-radius: 14px;
      color: var(--dim);
      font-family: var(--mono);
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <main>
    <header>
      <p class="eyebrow">Gatedratico</p>
      <h1>${escapeHtml(config.site.title)}</h1>
      <p class="lead">Presentaciones disponibles</p>
      ${decks.length > 0 ? `<div class="stats"><span><strong>${decks.length}</strong> ${decks.length === 1 ? 'presentación' : 'presentaciones'}</span><span><strong>${groups.length}</strong> ${groups.length === 1 ? 'grupo' : 'grupos'}</span></div>` : ''}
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
