import Prism from 'prismjs';
import 'prismjs/components/prism-javascript.min.js';
import 'prismjs/components/prism-typescript.min.js';
import 'prismjs/components/prism-jsx.min.js';
import 'prismjs/components/prism-tsx.min.js';
import 'prismjs/components/prism-json.min.js';
import 'prismjs/components/prism-json5.min.js';
import 'prismjs/components/prism-css.min.js';
import 'prismjs/components/prism-yaml.min.js';
import 'prismjs/components/prism-css-extras.min.js';
import 'prismjs/components/prism-bash.min.js';
import 'prismjs/components/prism-markdown.min.js';
import 'prismjs/components/prism-nginx.js';
import './prism/astro.js';

export function getLanguageConfig(lang) {
  if (lang && Prism.languages[lang]) {
    return [Prism.languages[lang], lang];
  }

  return [Prism.languages.plaintext, 'plaintext'];
}

export { Prism };
