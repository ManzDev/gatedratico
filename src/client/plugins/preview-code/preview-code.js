const EYE_ICON = /* svg */ `<svg
  width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
  <circle cx="12" cy="12" r="3"/>
</svg>`;

const CODE_ICON = /* svg */ `<svg
  width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <polyline points="16 18 22 12 16 6"/>
  <polyline points="8 6 2 12 8 18"/>
</svg>`;

export class PreviewCode extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.mode = 'code';

    this.shadowRoot.innerHTML = /* html */ `
      <style>
        :host { display: block; position: relative; }
        #container { display: flex; gap: 16px; }
        #code { flex: 1; position: relative; }
        #visual { flex: 1; display: none; }
        button {
          position: absolute;
          bottom: 8px;
          right: 8px;
          border: 0;
          background: none;
          padding: 6px;
          cursor: pointer;
          z-index: 10;
          color: white;
        }
        button:hover { color: deeppink; }
        iframe { width: 100%; min-height: 400px; border-radius: 4px; }
      </style>
      <div id="container">
        <div id="code">
          <button id="btn" type="button" title="Alternar vista previa">${EYE_ICON}</button>
          <slot></slot>
        </div>
        <div id="visual"></div>
      </div>
    `;

    this.shadowRoot.getElementById('btn').addEventListener('click', () => this.toggle());
  }

  toggle() {
    const button = this.shadowRoot.getElementById('btn');
    const visual = this.shadowRoot.getElementById('visual');
    const code = this.querySelector('code');

    if (!code) {
      console.warn('PreviewCode: no se encontró ningún elemento <code>');
      return;
    }

    if (this.mode === 'code') {
      this.mode = 'visual';
      visual.style.display = 'block';
      button.innerHTML = CODE_ICON;

      const iframe = document.createElement('iframe');
      iframe.srcdoc = code.textContent;
      visual.replaceChildren(iframe);
    } else {
      this.mode = 'code';
      visual.style.display = 'none';
      button.innerHTML = EYE_ICON;
    }
  }
}
