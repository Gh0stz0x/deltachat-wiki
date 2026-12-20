---
title: Supporto TypeScript
description: Documentazione sul supporto TypeScript per webxdc.
category: FAQ
---


# Supporto TypeScript

## Come ottenere il completamento automatico nel tuo IDE tramite TypeScript?

Installa il [pacchetto Node webxdc-types](https://www.npmjs.com/package/webxdc-types#types-for-webxdc) tramite `npm`
e segui [le istruzioni nel suo README](https://www.npmjs.com/package/webxdc-types#usage).

In alternativa, copia
[`webxdc.d.ts`](https://github.com/webxdc/webxdc-types/blob/main/webxdc.d.ts)
nella tua directory dei sorgenti e segui le istruzioni qui sotto.

### Come usare i tipi di webxdc?

Inizia importando il file.

In TypeScript:

```typescript
import type { Webxdc } from './webxdc.d.ts'
```

In JavaScript:

```javascript
/**
 * @typedef {import('./webxdc').Webxdc} Webxdc
 */
```

Questo funziona molto bene in VS Code insieme al commento `//@ts-check` all'inizio del file sorgente.

Se vuoi, puoi anche tipizzare le tue funzioni usando i [commenti JSDoc](https://jsdoc.app/).

> Se non usi VS Code, puoi comunque sfruttare il controllo dei tipi con il compilatore TypeScript:
>
> ```sh
> npm i -g typescript # -g indica l'installazione globale
> tsc --noEmit --allowJs --lib es2015,dom *.js
> ```

### Come aggiungere il tipo del tuo payload per gli aggiornamenti dell'applicazione?

Se hai definito un tipo per i **payload** degli aggiornamenti di stato, sostituisci `any` in `Webxdc<any>` con il tuo tipo di payload:

```typescript
declare global {
  interface Window {
    webxdc: Webxdc<any>;
  }
}
```
