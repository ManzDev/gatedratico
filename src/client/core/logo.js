export function setupLogoWatermark() {
  const logo = document.querySelector('.gatedratico-stage > img.logo');
  const stage = logo?.closest('.gatedratico-stage');

  if (!logo || !stage) return;

  function syncLogoVariables() {
    const source = logo.currentSrc || logo.src;

    if (source) {
      stage.style.setProperty('--gatedratico-logo', `url("${source}")`);
    }

    if (logo.naturalWidth > 0 && logo.naturalHeight > 0) {
      stage.style.setProperty(
        '--gatedratico-logo-aspect',
        `${logo.naturalWidth} / ${logo.naturalHeight}`,
      );
    }
  }

  if (logo.complete) syncLogoVariables();
  else logo.addEventListener('load', syncLogoVariables, { once: true });
}
