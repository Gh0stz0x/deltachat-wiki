---
title: API
description: Documentazione delle API per webxdc.
category: Specifica
---


## API JavaScript di Webxdc

Le app Webxdc vengono condivise in una chat e ogni dispositivo esegue la propria istanza sul dispositivo del destinatario quando questo fa clic su "Avvia". Le app sono isolate dalla rete, ma possono condividere lo stato tramite [`sendUpdate()`](./sendUpdate) e [`setUpdateListener()`](./setUpdateListener).

Le implementazioni dei messenger espongono l'API tramite un modulo `webxdc.js`. Per attivare l'API webxdc devi includere un riferimento allo script `webxdc.js` nella tua app HTML5:

```html
<script src="webxdc.js"></script>
```

`webxdc.js` non deve essere aggiunto al tuo file `.xdc` poiché viene fornito dal messenger. Per simulare webxdc in un browser,
puoi usare il file `webxdc.js` di [Hello](https://github.com/webxdc/hello)
oppure usare lo [strumento webxdc-dev](https://github.com/webxdc/webxdc-dev), che
consentono entrambi di simulare e fare il debug di app webxdc senza alcun messenger.
