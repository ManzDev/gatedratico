import { resolveAsset } from './base-path.js';

const CLOSE_ICON = /* svg */ `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
  <path d="M6 6l12 12M18 6L6 18"/>
</svg>`;

const SHORTCUTS = /* html */ `
  <span><kbd>←</kbd><kbd>→</kbd> navegar</span>
  <span><kbd>M</kbd> panel</span>
  <span><kbd>Home</kbd><kbd>End</kbd> inicio / final</span>
`;

function getSlideTitle(slide, index) {
  const heading = slide.querySelector('h1, h2, h3, h4');
  const text = heading?.textContent?.replace(/\s+/g, ' ').trim();

  return text || `Slide ${index + 1}`;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export function setupSidebar(
  deck,
  { title = document.title, actions = [], onNavigate } = {},
) {
  const app = document.querySelector('.gatedratico-app') ?? document.body;
  const slides = deck.slides ?? [];
  const slideTitles = slides.map(getSlideTitle);
  const mobileMedia = window.matchMedia('(max-width: 720px)');

  const backdrop = createElement('div', 'gatedratico-sidebar-backdrop');
  backdrop.setAttribute('aria-hidden', 'true');

  const aside = createElement('aside', 'gatedratico-sidebar');
  aside.id = 'gatedratico-sidebar';
  aside.setAttribute('aria-label', 'Panel de diapositivas');
  aside.setAttribute('aria-hidden', 'true');
  aside.inert = true;

  const header = createElement('header', 'gatedratico-sidebar__header');
  const heading = createElement('div');
  heading.append(
    createElement('p', 'gatedratico-sidebar__eyebrow', 'Presentación'),
    createElement('h2', 'gatedratico-sidebar__title', title),
  );

  const closeButton = createElement('button', 'gatedratico-sidebar__close');
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Cerrar panel de diapositivas');
  closeButton.innerHTML = CLOSE_ICON;
  header.append(heading, closeButton);

  const current = createElement('div', 'gatedratico-sidebar__current');
  current.setAttribute('aria-live', 'polite');
  const counter = createElement('span', 'gatedratico-sidebar__counter', '1 / 1');
  const currentTitle = createElement(
    'strong',
    'gatedratico-sidebar__current-title',
    slideTitles[0] ?? '',
  );
  current.append(counter, currentTitle);

  const nav = createElement('nav', 'gatedratico-sidebar__nav');
  nav.setAttribute('aria-label', 'Diapositivas');
  const outline = createElement('ol', 'gatedratico-outline');
  const buttons = slideTitles.map((slideTitle, index) => {
    const item = createElement('li', 'gatedratico-outline__item');
    const button = createElement('button');
    button.type = 'button';
    button.dataset.index = String(index);
    button.setAttribute('aria-current', index === 0 ? 'true' : 'false');
    button.append(
      createElement(
        'span',
        'gatedratico-outline__number',
        String(index + 1).padStart(2, '0'),
      ),
      createElement('span', 'gatedratico-outline__label', slideTitle),
    );
    button.addEventListener('click', () => {
      deck.slide(index);

      if (onNavigate) {
        onNavigate(index);
      } else if (mobileMedia.matches) {
        slides[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (mobileMedia.matches) setOpen(false, { restoreFocus: false });
    });
    item.append(button);
    outline.append(item);
    return button;
  });
  nav.append(outline);

  const actionGroup = createElement('div', 'gatedratico-sidebar__actions');
  const validActions = Array.isArray(actions) ? actions : [];

  for (const action of validActions) {
    if (!action || typeof action.label !== 'string' || !action.label.trim()) {
      continue;
    }

    const button = createElement('button', 'gatedratico-sidebar__action');
    button.type = 'button';
    button.title = action.title || action.label;
    if (action.id) button.dataset.action = String(action.id);

    if (typeof action.icon === 'string' && action.icon.trim()) {
      const icon = createElement('span', 'gatedratico-sidebar__action-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = action.icon;
      button.append(icon);
    }

    button.append(createElement('span', 'gatedratico-sidebar__action-label', action.label));

    button.addEventListener('click', () => {
      setOpen(false);
      action.onSelect?.({ deck, close: () => setOpen(false) });
    });

    actionGroup.append(button);
  }

  const footer = createElement('footer', 'gatedratico-sidebar__footer');
  footer.innerHTML = SHORTCUTS;

  if (actionGroup.childElementCount > 0) {
    const shortcutRow = createElement('div', 'gatedratico-sidebar__footer-row');
    const firstShortcut = footer.firstElementChild;

    if (firstShortcut) shortcutRow.append(firstShortcut);
    shortcutRow.append(actionGroup);
    footer.prepend(shortcutRow);
  }

  aside.append(header, current, nav, footer);

  const toggleButton = createElement('button', 'gatedratico-sidebar-toggle');
  toggleButton.type = 'button';
  toggleButton.setAttribute('aria-controls', aside.id);
  toggleButton.setAttribute('aria-expanded', 'false');
  toggleButton.setAttribute('aria-label', 'Mostrar panel de diapositivas');
  toggleButton.title = 'Panel de diapositivas (M)';

  const toggleIcon = document.createElement('img');
  toggleIcon.className = 'gatedratico-sidebar-toggle-icon';
  toggleIcon.src = resolveAsset('assets/gatedratico.png');
  toggleIcon.alt = '';
  toggleButton.append(toggleIcon);

  app.append(backdrop, aside, toggleButton);

  let isOpen = false;

  function setOpen(nextOpen, { restoreFocus = true } = {}) {
    isOpen = Boolean(nextOpen);

    document.body.classList.toggle('gatedratico-sidebar-open', isOpen);
    toggleButton.setAttribute('aria-expanded', String(isOpen));
    toggleButton.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar panel de diapositivas' : 'Mostrar panel de diapositivas',
    );
    aside.setAttribute('aria-hidden', String(!isOpen));
    aside.inert = !isOpen;

    if (isOpen) {
      closeButton.focus({ preventScroll: true });
    } else if (restoreFocus) {
      toggleButton.focus({ preventScroll: true });
    }
  }

  function setCurrent(index) {
    if (slides.length === 0) return;

    const safeIndex = Math.min(Math.max(index, 0), slides.length - 1);

    counter.textContent = `${safeIndex + 1} / ${slides.length}`;
    currentTitle.textContent = slideTitles[safeIndex];

    buttons.forEach((button, buttonIndex) => {
      button.setAttribute(
        'aria-current',
        buttonIndex === safeIndex ? 'true' : 'false',
      );
    });
  }

  toggleButton.addEventListener('click', () => setOpen(!isOpen));
  closeButton.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false, { restoreFocus: false }));

  window.addEventListener('keydown', (event) => {
    const target = event.target;
    const isEditable =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

    if (isEditable || event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key.toLowerCase() === 'm') {
      event.preventDefault();
      setOpen(!isOpen);
      return;
    }

    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setOpen(false);
    }
  });

  deck.on('activate', (event) => {
    setCurrent(event.index);
  });

  setCurrent(deck.slide());

  return {
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!isOpen),
  };
}
