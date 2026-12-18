export function setupNavigation(deck, context) {
  if (!deck) return;

  const handlers = context.getNavigationHandlers();

  function runHandlers(direction, slide) {
    return handlers.some((handler) => {
      const callback = direction === 'prev' ? handler.onPrev : handler.onNext;
      if (typeof callback !== 'function') return false;

      try {
        return callback(slide, deck) === true;
      } catch (error) {
        console.error('[gatedratico] error en handler de navegación', error);
        return false;
      }
    });
  }

  addEventListener('keydown', (event) => {
    const activeElement = document.activeElement;
    const isEditable =
      activeElement &&
      (activeElement.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(activeElement.nodeName));

    if (isEditable) return;

    const isOwnUi = activeElement?.closest?.(
      '.gatedratico-sidebar, .gatedratico-sidebar-toggle',
    );

    if (activeElement && activeElement.nodeName !== 'BODY' && !isOwnUi) return;

    const slide = document.querySelector('section.bespoke-active');

    switch (event.key) {
      case 'Home':
        event.preventDefault();
        deck.slide(0);
        break;
      case 'End':
        event.preventDefault();
        deck.slide(deck.slides.length - 1);
        break;
      case 'ArrowLeft':
      case 'PageUp':
        event.preventDefault();
        if (!runHandlers('prev', slide)) deck.prev();
        break;
      case 'ArrowRight':
      case 'PageDown':
        event.preventDefault();
        if (!runHandlers('next', slide)) deck.next();
        break;
      default:
        break;
    }
  });
}
