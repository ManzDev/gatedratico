const IMAGE_LINK_SELECTOR =
  '#presentation a:is([href$=webp], [href$=jpg], [href$=jpeg], [href$=png], [href$=avif], [href$=gif])';

export function setupImageDialog() {
  const dialog = document.querySelector('dialog');
  if (!dialog) return;

  dialog.addEventListener('click', () => dialog.close());

  document.querySelectorAll(IMAGE_LINK_SELECTOR).forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();

      const image = new Image();
      image.src = link.href;
      image.alt = link.textContent?.trim() ?? '';

      dialog.replaceChildren(image);
      dialog.showModal();
    });
  });
}
