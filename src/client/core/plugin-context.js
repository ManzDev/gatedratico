import { getBasePath, resolveAsset } from './base-path.js';

function resolveRuntimeAsset(path) {
  if (!path) return path;
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('data:')) return path;

  const runtime =
    document.querySelector('meta[name="gatedratico-runtime"]')?.content || 'runtime';

  return `${getBasePath()}${runtime}/${path.replace(/^\/+/, '')}`;
}

export function createPluginContext() {
  const styles = [];
  const navigationHandlers = [];
  const sidebarActions = [];

  return {
    registerComponent(tag, Component) {
      if (customElements.get(tag)) return;
      customElements.define(tag, Component);
    },

    addStyles(url) {
      if (!url || styles.includes(url)) return;
      styles.push(url);
    },

    addNavigationHandler(handler) {
      if (handler && typeof handler === 'object') {
        navigationHandlers.push(handler);
      }
    },

    getNavigationHandlers() {
      return navigationHandlers;
    },

    addSidebarAction(action) {
      if (
        !action ||
        typeof action !== 'object' ||
        typeof action.label !== 'string' ||
        !action.label.trim()
      ) {
        return;
      }

      sidebarActions.push(action);
    },

    getSidebarActions() {
      return sidebarActions;
    },

    resolve: resolveAsset,

    applyStyles() {
      for (const url of styles) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = resolveRuntimeAsset(url);
        document.head.append(link);
      }
    },
  };
}
