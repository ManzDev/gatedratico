const PDF_ICON = /* svg */ `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
  <path fill="currentColor" d="M5 20h14v-2H5m14-9h-4V3H9v6H5l7 7z"/>
</svg>`;

async function printDeck() {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  window.print();
}

export default {
  name: 'pdf-export',
  styles: ['plugins/pdf-export/pdf-export.css'],
  install(context) {
    context.addSidebarAction({
      id: 'save-pdf',
      label: 'PDF',
      title: 'Guardar a PDF',
      icon: PDF_ICON,
      onSelect: printDeck,
    });
  },
};
