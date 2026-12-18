---
paginate: true
title: Ejemplo de funcionalidades
---

<!-- _class: cover -->

# Gatedratico

## Ejemplo de funcionalidades

- Markdown + Marp
- Bespoke + Prism
- Plugins con Web Components

---

## Código con Prism

```js
const languages = ["js", "css", "html", "bash", "json"];

languages.forEach((language) => {
  console.log(`Prism resalta ${language}`);
});
```

```css
.card {
  color: oklch(70% 0.2 330);
  border: 1px solid currentColor;
}
```

---

## Split slide

<split-slide size="55,45">

```html
<article class="card">
  <h2>Hola</h2>
  <p>Columna izquierda con código.</p>
</article>
```

<div>

### Columna derecha

Puede contener HTML normal, imágenes o cualquier otro bloque.

</div>

</split-slide>

---

## Interactive step

<interactive-step>
<interactive-step>

```js
const first = "Paso 1";
console.log(first);
```

</interactive-step>
<interactive-step>

```js
const second = "Paso 2";
console.log(second);
```

</interactive-step>
<interactive-step>

```js
const third = "Paso 3";
console.log(third);
```

</interactive-step>
</interactive-step>

---

## Iconos

- <icon-logo id="js"></icon-logo> Icono cargado desde `icons.svg`
- <icon-logo pack="icons" id="css"></icon-logo> Icono de CSS con pack explícito
- <icon-logo id="html"></icon-logo> Icono de HTML

---

## Imagen ampliable

[Ver imagen](demo.png)

El enlace abre la imagen en el diálogo. También puede cerrarse con clic o `Esc`.

---

## PreviewCode

<preview-code>

```html
<style>
  body {
    background: #181818;
    color: white;
    font-family: system-ui, sans-serif;
    display: grid;
    place-content: center;
    min-height: 100vh;
  }
</style>

<h1>Vista previa</h1>
<button onclick="alert('Hola')">Pulsa</button>
```

</preview-code>

---

## ShowDemo

<split-slide size="40">

```html
<style>
  button {
    background: deeppink;
    border: 0;
    border-radius: 6px;
    color: white;
    cursor: pointer;
    font-size: 18px;
    padding: 10px 18px;
  }
</style>

<button onclick="this.textContent = 'Funciona'">Pulsa</button>
```

<show-demo></show-demo>

</split-slide>

---

## Paint mode

- `Ctrl + clic derecho`: activa el modo pintura.
- `Esc`: desactiva.
- Clic central: cambia de color.
- `Ctrl + Z`: deshace el último trazo.

---

<!-- _class: cover -->

# Fin del ejemplo

## Siguiente paso

- Copia tus mazos reales a `slides/`
- Añade plugins en `src/client/plugins/`
- Ajusta el tema en `themes/manz.css`
