const COLORS = ['white', 'gold', 'deeppink', 'red', 'indigo'];

export default {
  name: 'paint-mode',
  install() {
    let paintMode = false;
    let canvas;
    let context;
    let colorDot;
    let colorIndex = 0;
    let history = [];

    function updateColorDot() {
      if (colorDot) colorDot.style.background = COLORS[colorIndex];
    }

    function stop() {
      canvas?.remove();
      colorDot?.remove();
      canvas = undefined;
      context = undefined;
      colorDot = undefined;
      paintMode = false;
      history = [];
    }

    function start() {
      paintMode = true;
      canvas = document.createElement('canvas');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      Object.assign(canvas.style, {
        position: 'fixed',
        inset: '0',
        cursor: 'crosshair',
        zIndex: '9999',
        pointerEvents: 'auto',
      });

      colorDot = document.createElement('div');
      colorDot.className = 'gatedratico-paint-color';
      colorDot.setAttribute('aria-hidden', 'true');
      Object.assign(colorDot.style, {
        position: 'fixed',
        top: '0.75rem',
        right: '0.75rem',
        zIndex: '10000',
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        pointerEvents: 'none',
      });

      document.body.append(canvas, colorDot);
      context = canvas.getContext('2d');
      updateColorDot();
      context.strokeStyle = COLORS[colorIndex];
      context.lineWidth = 3;
      context.lineCap = 'round';
      history = [context.getImageData(0, 0, canvas.width, canvas.height)];

      let drawing = false;

      canvas.addEventListener('mousedown', (event) => {
        if (event.button === 0) {
          drawing = true;
          context.beginPath();
          context.moveTo(event.clientX, event.clientY);
        } else if (event.button === 1) {
          event.preventDefault();
          colorIndex = (colorIndex + 1) % COLORS.length;
          context.strokeStyle = COLORS[colorIndex];
          updateColorDot();
        }
      });

      canvas.addEventListener('mousemove', (event) => {
        if (!drawing) return;

        context.lineTo(event.clientX, event.clientY);
        context.stroke();
      });

      canvas.addEventListener('mouseup', () => {
        if (!drawing) return;

        drawing = false;
        history.push(context.getImageData(0, 0, canvas.width, canvas.height));
      });
    }

    document.addEventListener('contextmenu', (event) => {
      if (!event.ctrlKey) return;

      event.preventDefault();

      if (paintMode) {
        stop();
      } else {
        start();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && paintMode) {
        stop();
      }

      if (event.ctrlKey && event.key === 'z' && paintMode) {
        event.preventDefault();

        if (history.length > 1) {
          history.pop();
          context.clearRect(0, 0, canvas.width, canvas.height);
          context.putImageData(history[history.length - 1], 0, 0);
        }
      }
    });
  },
};
