import { SplitSlide } from './split-slide.js';

export default {
  name: 'split-slide',
  styles: ['plugins/split-slide/split-slide.css'],
  install(context) {
    context.registerComponent('split-slide', SplitSlide);
  },
};
