export class SplitSlide extends HTMLElement {
  connectedCallback() {
    const [left = '50', right = '50'] = (this.getAttribute('size') ?? '50,50')
      .split(',')
      .map((value) => value.trim());

    this.style.setProperty('--left', left.endsWith('%') ? left : `${left}%`);
    this.style.setProperty('--right', right.endsWith('%') ? right : `${right}%`);
  }
}
