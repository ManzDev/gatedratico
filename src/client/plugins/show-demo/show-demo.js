export class ShowDemo extends HTMLElement {
  connectedCallback() {
    this.render();
  }

  render() {
    const searchAfter = this.hasAttribute('after');
    const code = this.findCode(searchAfter);

    if (!code) {
      console.warn('ShowDemo: no se encontró ningún elemento <pre><code>');
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.srcdoc = code.textContent;
    iframe.style.width = '100%';
    iframe.style.border = '1px solid #ccc';
    iframe.style.borderRadius = '4px';
    iframe.style.minHeight = '200px';

    this.replaceChildren(iframe);
  }

  findCode(searchAfter) {
    const anchor = this.getBlockAnchor();
    let sibling = searchAfter ? anchor.nextElementSibling : anchor.previousElementSibling;

    while (sibling) {
      const pre = sibling.matches?.('pre') ? sibling : sibling.querySelector?.('pre');
      const code = pre?.querySelector('code');

      if (code) return code;

      sibling = searchAfter ? sibling.nextElementSibling : sibling.previousElementSibling;
    }

    return null;
  }

  getBlockAnchor() {
    const parent = this.parentElement;

    if (
      parent?.tagName === 'P' &&
      parent.children.length === 1 &&
      parent.firstElementChild === this &&
      parent.textContent.trim() === ''
    ) {
      return parent;
    }

    return this;
  }
}
