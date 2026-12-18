# Plugins

Un plugin es un módulo ESM que exporta un descriptor:

```js
export default {
  name: 'mi-plugin',
  styles: ['./plugins/mi-plugin/mi-plugin.css'],
  install(ctx) {
    ctx.registerComponent('mi-componente', MiComponente);
    ctx.addNavigationHandler({
      onPrev(slide, deck) {
        // Devuelve true si consume el evento.
        return false;
      },
      onNext(slide, deck) {
        return false;
      },
    });
  },
};
```

## API de contexto

| Método | Descripción |
|---|---|
| `ctx.registerComponent(tag, Class)` | Registra un custom element. Evita duplicados. |
| `ctx.addStyles(url)` | Añade una hoja de estilos global. La URL es relativa a `dist/runtime/`. |
| `ctx.addNavigationHandler(handler)` | Añade un interceptor de navegación. |
| `ctx.addSidebarAction(action)` | Añade un botón al final del sidebar, antes de los atajos. |
| `ctx.resolve(path)` | Resuelve una ruta con `basePath`. |
| `ctx.applyStyles()` | Inyecta las hojas registradas. Lo llama el instalador. |

## Activación

Los plugins se importan en `src/client/plugins/index.js` y se activan desde `config.plugins.enabled`.

Si un plugin está en la lista, se ejecuta su `install()`. Si no, no se registra, aunque su código ya esté cargado.

La carga dinámica está pendiente en [TODO.md](../TODO.md).

## Estilos

- Estilos globales: fichero CSS + `ctx.addStyles()`.
- Estilos de Shadow DOM: dentro del propio componente.

## Navegación

`core/navigation.js` recorre los handlers en orden. El primero que devuelve `true` consume la tecla.

Esto permite que `interactive-step` avance sus pasos antes de que Bespoke cambie de slide.

## Acciones del sidebar

`ctx.addSidebarAction(action)` registra un botón en el panel lateral, en el orden de instalación:

```js
ctx.addSidebarAction({
  id: 'mi-accion',
  label: 'Mi acción',
  title: 'Descripción opcional',
  icon: '<svg>...</svg>',
  onSelect({ deck, close }) {
    // close() cierra el panel.
  },
});
```

El botón se renderiza como badge a la derecha del atajo de navegación. `icon` es opcional. Si no hay acciones, no se muestra el bloque.

## Ejemplo mínimo

```js
class MiComponente extends HTMLElement {
  connectedCallback() {
    this.textContent = 'Hola desde un plugin';
  }
}

export default {
  name: 'mi-plugin',
  install(ctx) {
    ctx.registerComponent('mi-componente', MiComponente);
  },
};
```

Después:

1. Crea `src/client/plugins/mi-plugin/index.js`.
2. Impórtalo en `src/client/plugins/index.js`.
3. Añade `'mi-plugin'` a `plugins.enabled` en `gatedratico.config.js`.
