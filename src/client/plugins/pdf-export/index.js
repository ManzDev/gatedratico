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
      label: 'Guardar a PDF',
      onSelect: printDeck,
    });
  },
};
