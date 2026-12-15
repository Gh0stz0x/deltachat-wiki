---
title: "Cómo contribuir al directorio de clientes"
description: "Puedes corregir un dato o añadir un cliente desde GitHub. Incluye enlaces a la documentación o a las notas de la versión para que podamos verificar los cambios."
---

# Cómo contribuir al directorio de clientes

Puedes corregir un dato o añadir un cliente desde GitHub. Incluye enlaces a la documentación o a las notas de la versión para que podamos verificar los cambios.

## 1. Crea una copia del repositorio

[GitHub → Fork](https://github.com/themadorg/deltachat-wiki/fork)

En tu copia, crea una rama como `add-my-client` a partir de `main` y haz todos los cambios ahí.

## 2. Edita la ficha

Corrige el archivo JSON existente o copia el ejemplo en `src/lib/clients/my-client.json`. El valor de `slug` debe coincidir con el nombre sin extensión, `my-client`. La ficha y el directorio usan el mismo archivo.

[`src/lib/clients/`](https://github.com/themadorg/deltachat-wiki/tree/main/src/lib/clients) · [`aerogram.json`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients/aerogram.json)

Sustituye el nombre, responsable, plataformas, URL del código y datos técnicos. Usa claves de funciones existentes y un núcleo compatible. Omite campos opcionales desconocidos. Las estrellas y fechas se actualizan automáticamente.

[`Client`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients.ts) · [`clientCores.ts`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clientCores.ts) · [`client_*`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/i18n/en.json)

## 3. Añade imágenes y revisa el resultado

Guarda los logotipos en `static/clients/logos/` y las capturas en `static/clients/gallery/`. En el JSON usa rutas como `/clients/gallery/my-client.png`. La primera captura será la portada. Si no tienes capturas, usa `[]`. Elimina los datos privados.

Para probarlo en tu equipo, ejecuta `bun install`, `bun run check` y `bun run dev`. Revisa el directorio y la ficha.

## 4. Abre una solicitud de cambios

Guarda los cambios en tu rama. Pulsa **Compare & pull request** en GitHub. Elige `main` de `themadorg/deltachat-wiki` como destino, explica los cambios, enlaza tus fuentes y pulsa **Create pull request**.

[GitHub → Compare & pull request](https://github.com/themadorg/deltachat-wiki/compare)
