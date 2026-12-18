const MOBILE_QUERY = '(max-width: 720px)';

export function setupResponsiveDeck(deck) {
  const media = window.matchMedia(MOBILE_QUERY);
  let ready = false;
  let frame = null;

  function getProgressBar() {
    return document.querySelector('.bespoke-progress-bar');
  }

  function updateMobileProgress() {
    if (!media.matches) return;

    const bar = getProgressBar();
    if (!bar) return;

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const ratio =
      maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 1;

    bar.style.width = `${ratio * 100}%`;
  }

  function updateDesktopProgress() {
    if (media.matches) return;

    const bar = getProgressBar();
    if (!bar) return;

    const total = deck.slides.length - 1;
    const width = total > 0 ? (deck.slide() * 100) / total : 100;

    bar.style.width = `${width}%`;
  }

  function updateProgress() {
    if (media.matches) updateMobileProgress();
    else updateDesktopProgress();
  }

  function scrollToSlide(index, behavior = 'smooth') {
    if (!media.matches) return;

    const slide = deck.slides[index];
    if (!slide) return;

    slide.scrollIntoView({ behavior, block: 'start' });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!media.matches || frame) return;

      frame = requestAnimationFrame(() => {
        frame = null;
        updateMobileProgress();
      });
    },
    { passive: true },
  );

  window.addEventListener('resize', updateProgress, { passive: true });

  media.addEventListener('change', updateProgress);

  deck.on('activate', (event) => {
    if (!ready || !media.matches) return;
    scrollToSlide(event.index, 'smooth');
  });

  return {
    isMobile: () => media.matches,
    scrollToSlide,
    updateProgress,
    reveal() {
      ready = true;

      if (media.matches) {
        scrollToSlide(deck.slide(), 'auto');
        updateMobileProgress();
      } else {
        updateDesktopProgress();
      }
    },
  };
}
