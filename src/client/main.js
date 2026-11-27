import { getEnabledPlugins } from './core/base-path.js';
import { applyInitialHash, createDeck } from './core/deck.js';
import { setupImageDialog } from './core/image-dialog.js';
import { setupNavigation } from './core/navigation.js';
import { createPluginContext } from './core/plugin-context.js';
import { installPlugins } from './plugins/index.js';

const context = createPluginContext();
const enabled = getEnabledPlugins();

installPlugins(context, enabled);

setupImageDialog();

const deck = createDeck('#presentation');

// El hash debe estar aplicado antes de mostrar la presentación.
applyInitialHash(deck);
setupNavigation(deck, context);

requestAnimationFrame(() => {
  document.documentElement.classList.remove('gatedratico-booting');
});
