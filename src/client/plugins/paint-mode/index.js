const COLORS = ['white', 'gold', 'deeppink', 'red', 'indigo'];

export default {
  name: 'paint-mode',
  install() {
    let paintMode = false;
    let canvas;
    let context;
    let colorIndex = 0;
    let history = [];

    function stop() {
      canvas?.remove();
      canvas = undefined;
      context = undefined;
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

      document.body.append(canvas);
      context = canvas.getContext('2d');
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
