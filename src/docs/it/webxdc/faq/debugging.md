---
title: Debug
description: Documentazione sul debug per webxdc.
category: FAQ
---


# Debug

## Debug con eruda.js

Quando non puoi usare il [debug dentro Delta Chat](#debug-dentro-delta-chat),
perché non hai un computer a cui collegarti o perché sei su iOS,
puoi provare [eruda.js](https://github.com/liriliri/eruda)
come alternativa agli strumenti di debug nativi del browser.

1. Scarica una copia [standalone di eruda.js](https://cdn.jsdelivr.net/npm/eruda)

1. Copia `eruda.js` accanto al tuo `index.html`

1. Aggiungi all'inizio della sezione `<head>` del tuo `index.html` il seguente snippet:

    ```html
    <script src="eruda.js"></script>
    <script>
      eruda.init();
    </script>
    ```

Quando la tua app webxdc viene avviata,
comparirà un pulsante fluttuante in un angolo.
Toccalo per aprire gli strumenti per sviluppatori.

## Debug dentro Delta Chat

### Debug di un'app webxdc su Android tramite Chrome DevTools

1. Abilita il debug WebView nelle impostazioni di Delta Chat:
   `Impostazioni` > `Avanzate` > `Modalità sviluppatore`:
   <img alt="schermata delle impostazioni avanzate" src="../images/android_remote_debug_enable.png" style="max-height:40vh" />

1. Abilita la modalità sviluppatore e il debug ADB sul tuo dispositivo
   _(vai nelle impostazioni di sistema, informazioni sul dispositivo, tocca 7 o più volte sul numero di build
   finché non compare un messaggio che ti avvisa che ora sei uno "Sviluppatore",
   poi entra nel nuovo menu Opzioni sviluppatore e abilita "Debug USB / ADB";
   vedi anche la [documentazione Android: Abilitare il debug ADB sul dispositivo](https://developer.android.com/studio/command-line/adb#Enabling))._

1. Collega il dispositivo al computer tramite USB

1. Apri Chromium (o Google Chrome) e vai su `chrome://inspect/#devices`

1. Avvia l'app webxdc di cui vuoi fare il debug

1. Fai clic su `inspect`:

<p>
<img
src="../images/android_remote_debug_list.png"
alt="screenshot della lista dei dispositivi nei Chrome DevTools"
style="max-height:40vh"
/>
</p>

| Ispezione HTML                                                      | Console JavaScript                                               |
| ---------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![ispettore dei dev tools](../images/android_remote_debug_inspector.png) | ![console js dei dev tools](../images/android_remote_debug_console.png) |

> Assicurati di **disabilitare nuovamente il debug ADB** quando hai finito il debug!


### Debug di un'app webxdc in Delta Chat Desktop

Prima abilita i DevTools per webxdc nelle Impostazioni:

  `Impostazioni` > `Avanzate` > Funzionalità sperimentali > `Abilita DevTools Webxdc`

> Nota che devi chiudere e riaprire qualsiasi app webxdc attiva affinché le modifiche abbiano effetto.

Avvia l'app webxdc di cui vuoi fare il debug e premi `F12` per aprire gli strumenti per sviluppatori:

<p>
<img
src="../images/desktop_debug_open.png"
alt="screenshot della finestra desktop webxdc con i devtools"
style="max-height:40vh"
/>
</p>

Un po' stretto, vero? Puoi risolvere ridimensionando la **larghezza** della finestra oppure **staccando** gli strumenti per sviluppatori:

<p>
<img
src="../images/desktop_debug_undock.png"
alt="staccare i devtools"
style="max-height:40vh"
/>
</p>

<p>
<img
src="../images/desktop_debug_extra_window.png"
alt="devtools in finestra separata"
style="max-height:40vh"
/>
</p>

## Non riesco a condividere variabili su iOS tra diversi script!

Il tuo codice:

`a.js`

```js
const CONFIG = { difficulty: "hard", hasCoins: true };
```

`b.js`

```js
if (CONFIG.difficulty == "hard") {
  /** make the game harder **/
}
```

`index.html`

```html
<html>
  <head>
    <!-- ... -->
  </head>
  <body>
    <!-- ... -->
    <script src="a.js"></script>
    <script src="b.js"></script>
  </body>
</html>
```

In sostanza ottieni molti errori nella console JS come questo:

```
Can't find variable: CONFIG
```

Ci sono diversi modi per risolvere questo problema:

- Usa un bundler per raggruppare tutto il tuo JS in un unico file (alcuni bundler: parcel, webpack, esbuild)
- Usa i moduli ESM (vedi <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules>)
- Definisci le tue variabili come script inline nel file HTML (script inline significa che lo script è nel file HTML tra i tag `<script>`: `<script>il mio codice</script>`)
- Aggiungi le tue variabili globali all'oggetto `window`: `window.myVar = 1;` e usale come `console.log(window.myVar)`
