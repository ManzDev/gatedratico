import { getEnabledPlugins } from './core/base-path.js';
import { applyInitialHash, createDeck } from './core/deck.js';
import { setupImageDialog } from './core/image-dialog.js';
import { setupLogoWatermark } from './core/logo.js';
import { setupNavigation } from './core/navigation.js';
import { createPluginContext } from './core/plugin-context.js';
import { setupResponsiveDeck } from './core/responsive.js';
import { setupSidebar } from './core/sidebar.js';
import { installPlugins } from './plugins/index.js';

const context = createPluginContext();
const enabled = getEnabledPlugins();

installPlugins(context, enabled);

setupImageDialog();
setupLogoWatermark();

const deck = createDeck('#presentation');
const responsive = setupResponsiveDeck(deck);

setupSidebar(deck, {
  title: document.title,
  actions: context.getSidebarActions(),
  onNavigate: (index) => responsive.scrollToSlide(index, 'smooth'),
});

// El hash debe estar aplicado antes de mostrar la presentación.
applyInitialHash(deck);
setupNavigation(deck, context);

requestAnimationFrame(() => {
  document.documentElement.classList.remove('gatedratico-booting');
  responsive.reveal();
});
