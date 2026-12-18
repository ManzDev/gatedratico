import { resolveAsset } from '../../core/base-path.js';

const styles = new CSSStyleSheet();
styles.replaceSync(/* css */ `
  svg {
    width: var(--size, 25px);
    height: var(--size, 25px);
    vertical-align: bottom;
  }
`);

export class IconLogo extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.adoptedStyleSheets.push(styles);
  }

  connectedCallback() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    const pack = this.getAttribute('pack') || 'icons';
    const id = this.getAttribute('id') ?? 'js';

    use.setAttribute('href', `${resolveAsset(`${pack}.svg`)}#${id}`);
    svg.append(use);
    svg.classList.add('small');

    this.shadowRoot.replaceChildren(svg);
  }
}
