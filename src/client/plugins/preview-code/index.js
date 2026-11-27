import { PreviewCode } from './preview-code.js';

export default {
  name: 'preview-code',
  install(context) {
    context.registerComponent('preview-code', PreviewCode);
  },
};
