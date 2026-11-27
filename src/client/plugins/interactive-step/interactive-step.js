export class InteractiveStep extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    requestAnimationFrame(() => this.init());
  }

  init() {
    const childSteps = this.querySelectorAll(':scope > interactive-step');

    if (childSteps.length > 0) {
      this.setupAsContainer(childSteps);
    } else {
      this.setupAsStep();
    }
  }

  get isFirst() {
    return this.currentIndex === 0;
  }

  get isLast() {
    return this.currentIndex === this.steps.length - 1;
  }

  setupAsContainer(childSteps) {
    this.currentIndex = 0;
    this.steps = Array.from(childSteps);

    this.shadowRoot.innerHTML = /* html */ `
      <style>
        :host {
          display: block;
          position: relative;
        }

        .wrapper {
          position: relative;
        }

        .controls {
          position: absolute;
          top: 8px;
          right: 8px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 6px;
          z-index: 10;
          pointer-events: none;
        }

        .indicator {
          color: rgba(255, 255, 255, 0.5);
          font-size: 11px;
          font-family: monospace;
          background: rgba(0, 0, 0, 0.3);
          padding: 2px 6px;
          border-radius: 3px;
          backdrop-filter: blur(4px);
        }

        .nav-buttons {
          display: flex;
          gap: 8px;
          pointer-events: auto;
        }

        button {
          background: rgba(0, 0, 0, 0.3);
          backdrop-filter: blur(4px);
          border: none;
          color: rgba(255, 255, 255, 0.6);
          cursor: pointer;
          font-size: 16px;
          transition: all 0.2s;
          padding: 4px 8px;
          line-height: 1;
          border-radius: 3px;
        }

        button:hover:not(:disabled) {
          color: rgba(255, 255, 255, 1);
          background: rgba(0, 0, 0, 0.5);
        }

        button:disabled {
          opacity: 0.2;
          cursor: not-allowed;
        }

        .content-wrapper {
          position: relative;
          display: contents;
        }

        ::slotted(*) {
          position: relative;
        }
      </style>

      <div class="wrapper">
        <div class="controls">
          <div class="indicator">Step 1 / ${this.steps.length}</div>
          <div class="nav-buttons">
            <button class="prev" disabled title="Anterior">◄</button>
            <button class="next" title="Siguiente">►</button>
          </div>
        </div>
        <div class="content-wrapper">
          <slot></slot>
        </div>
      </div>
    `;

    this.prevBtn = this.shadowRoot.querySelector('.prev');
    this.nextBtn = this.shadowRoot.querySelector('.next');
    this.indicator = this.shadowRoot.querySelector('.indicator');
    this.wrapper = this.shadowRoot.querySelector('.wrapper');

    this.prevBtn.addEventListener('click', () => this.prevStep());
    this.nextBtn.addEventListener('click', () => this.nextStep());

    this.steps.forEach((step, index) => {
      this.applyStepStyles(step, index === 0);
    });

    this.adjustWrapperSize();

    const resizeObserver = new ResizeObserver(() => this.adjustWrapperSize());
    this.steps.forEach((step) => resizeObserver.observe(step));
  }

  applyStepStyles(step, visible = true) {
    const isRow = step.hasAttribute('row');
    const gap = step.style.getPropertyValue('--gap') || '1rem';

    step.style.display = visible ? (isRow ? 'flex' : 'block') : 'none';
    step.style.gap = `var(--gap, ${gap})`;
  }

  adjustWrapperSize() {
    requestAnimationFrame(() => {
      const visibleStep = this.steps?.[this.currentIndex];
      if (!visibleStep) return;

      this.wrapper.style.width = this.hasAttribute('fit-content') ? 'fit-content' : '100%';
    });
  }

  setupAsStep() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
        }
      </style>
      <slot></slot>
    `;
  }

  async showStep(index) {
    if (!this.steps || index < 0 || index >= this.steps.length) return;

    const transition = () => {
      this.steps.forEach((step) => this.applyStepStyles(step, false));
      this.applyStepStyles(this.steps[index], true);
      this.currentIndex = index;

      this.indicator.textContent = `Step ${index + 1} / ${this.steps.length}`;
      this.prevBtn.disabled = index === 0;
      this.nextBtn.disabled = index === this.steps.length - 1;

      this.adjustWrapperSize();
    };

    if ('startViewTransition' in document) {
      await document.startViewTransition(transition).finished;
    } else {
      transition();
    }
  }

  nextStep() {
    if (this.currentIndex < this.steps.length - 1) {
      this.showStep(this.currentIndex + 1);
    }
  }

  prevStep() {
    if (this.currentIndex > 0) {
      this.showStep(this.currentIndex - 1);
    }
  }

  next() {
    if (this.steps && this.currentIndex < this.steps.length - 1) {
      this.showStep(this.currentIndex + 1);
    }
  }

  prev() {
    if (this.steps && this.currentIndex > 0) {
      this.showStep(this.currentIndex - 1);
    }
  }
}
