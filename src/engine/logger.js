const LABEL = '[gatedratico]';

export const log = {
  info: (...args) => console.log(LABEL, ...args),
  warn: (...args) => console.warn(LABEL, ...args),
  error: (...args) => console.error(LABEL, ...args),
};
