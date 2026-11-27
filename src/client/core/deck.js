export function createDeck(selector = '#presentation') {
  const bespoke = globalThis.bespoke;

  if (!bespoke) {
    throw new Error('Bespoke no está cargado. Revisa los scripts CDN del HTML.');
  }

  return bespoke.from(selector, [
    bespoke.plugins.classes(),
    bespoke.plugins.progress(),
    bespoke.plugins.hash(),
  ]);
}
