import { ShowDemo } from './show-demo.js';

export default {
  name: 'show-demo',
  install(context) {
    context.registerComponent('show-demo', ShowDemo);
  },
};
