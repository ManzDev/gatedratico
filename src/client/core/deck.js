export function createDeck(selector = '#presentation') {
  const bespoke = globalThis.bespoke;

  if (!bespoke) {
    throw new Error('Bespoke no está cargado. Revisa los scripts vendor del HTML.');
  }

  return bespoke.from(selector, [
    bespoke.plugins.classes(),
    bespoke.plugins.progress(),
    bespoke.plugins.hash(),
  ]);
}

/**
 * Aplica el hash antes del primer render.
 *
 * El plugin bespoke-hash resuelve el hash en un setTimeout(0), después de que
 * Bespoke active la slide 0. Sin esta aplicación síncrona se ve un flash de la
 * slide 1 al recargar una URL como index.html#2.
 */
export function applyInitialHash(deck) {
  const hash = window.location.hash.slice(1);
  if (!hash) return;

  const number = Number.parseInt(hash, 10);

  if (number > 0) {
    const index = number - 1;

    if (index < deck.slides.length) {
      deck.slide(index);
    }

    return;
  }

  const index = deck.slides.findIndex(
    (slide) =>
      slide.id === hash || slide.getAttribute('data-bespoke-hash') === hash,
  );

  if (index >= 0) {
    deck.slide(index);
  }
}
