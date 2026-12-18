import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { copyClient, copyPublic, copyTree, isIgnoredAsset, removeAsset, syncAsset } from './assets.js';
import { extractTitle, findDecks } from './deck.js';
import { copyIconSprites, generateIcons } from './icons.js';
import { ensureLandingPage } from './landing.js';
import { log } from './logger.js';
import { createMarp } from './marp.js';
import { renderDocument } from './template.js';
import { loadThemes } from './themes.js';
import { copyVendor } from './vendor.js';

function isInside(root, file) {
  const path = relative(root, file);
  return path !== '' && !path.startsWith('..') && !isAbsolute(path);
}

export async function createBuilder(config) {
  let themes = [];
  let marp;
  let decks = [];

  async function reloadThemes() {
    themes = await loadThemes(config.paths.themes);
    marp = createMarp(config, themes);
  }

  async function refreshDecks() {
    decks = await findDecks(config.paths.slides, config.paths.out);
    return decks;
  }

  async function buildDeck(deck) {
    await copyTree(deck.dir, deck.outputDir, {
      filter: (source) => !isIgnoredAsset(source),
    });

    const markdown = await readFile(deck.source, 'utf8');
    const title = extractTitle(markdown, deck);
    const { html, css } = marp.render(markdown);

    deck.title = title;

    await mkdir(dirname(deck.output), { recursive: true });
    await writeFile(
      deck.output,
      renderDocument({ html, css, config, title }),
      'utf8',
    );

    log.info(`deck ${deck.relative}`);
  }

  async function updateLanding() {
    await ensureLandingPage({ outDir: config.paths.out, decks, config });
  }

  async function buildAll({ copyStatic = true } = {}) {
    if (copyStatic) {
      await generateIcons(config);
      await copyPublic(config);
      await copyClient(config);
      await copyVendor(config);
    }

    await refreshDecks();

    for (const deck of decks) {
      await buildDeck(deck);
    }

    await updateLanding();
    log.info(`build: ${decks.length} deck(s)`);
  }

  async function rebuildAll() {
    await reloadThemes();
    await buildAll({ copyStatic: false });
  }

  async function buildDeckBySource(source) {
    let deck = decks.find((item) => item.source === source);

    if (!deck) {
      await refreshDecks();
      deck = decks.find((item) => item.source === source);
    }

    if (!deck) {
      log.warn(`deck no encontrado: ${source}`);
      return;
    }

    await buildDeck(deck);
    await updateLanding();
  }

  async function handleChange(file, event = 'change') {
    const absolute = resolve(file);

    if (isInside(config.paths.themes, absolute)) {
      await rebuildAll();
      return;
    }

    if (isInside(config.paths.icons, absolute)) {
      await generateIcons(config);
      await copyIconSprites(config);
      return;
    }

    if (isInside(config.paths.client, absolute)) {
      await syncAsset({
        source: absolute,
        sourceRoot: config.paths.client,
        destinationRoot: join(config.paths.out, config.runtimeDir),
        event,
      });
      return;
    }

    if (isInside(config.paths.public, absolute)) {
      await syncAsset({
        source: absolute,
        sourceRoot: config.paths.public,
        destinationRoot: config.paths.out,
        event,
      });
      return;
    }

    if (!isInside(config.paths.slides, absolute)) return;

    if (absolute.endsWith('.md')) {
      if (event === 'unlink') {
        const output = join(
          config.paths.out,
          relative(config.paths.slides, absolute).replace(/\.md$/, '.html'),
        );
        await removeAsset(output);
        await refreshDecks();
        await updateLanding();
        return;
      }

      await buildDeckBySource(absolute);
      return;
    }

    await syncAsset({
      source: absolute,
      sourceRoot: config.paths.slides,
      destinationRoot: config.paths.out,
      event,
    });

    if (event === 'unlinkDir') {
      await refreshDecks();
      await updateLanding();
    }
  }

  async function init() {
    await mkdir(config.paths.out, { recursive: true });
    await reloadThemes();
    await refreshDecks();
  }

  return {
    init,
    buildAll,
    rebuildAll,
    handleChange,
    getConfig: () => config,
    getDecks: () => decks,
    getThemes: () => themes,
  };
}
