---
title: joinRealtimeChannel (sperimentale)
description: Documentazione di joinRealtimeChannel (sperimentale) per webxdc.
category: Specifica
---

# joinRealtimeChannel (sperimentale)

```js
const realtimeChannel = window.webxdc.joinRealtimeChannel();
```

Configura e restituisce il canale in tempo reale per questa app,
con metodi per ascoltare e inviare dati nonché per lasciare il canale.
I canali in tempo reale per singola app sono:

- **privati**: nessuno al di fuori della chat può partecipare ai canali in tempo reale.

- **isolati**: le app non possono partecipare ai canali in tempo reale di altre app.

- **effimeri**: qualsiasi dato inviato verrà ricevuto solo dai peer attualmente
  connessi e non dai peer che si connetteranno in seguito.

Chiamare `joinRealtimeChannel` una seconda volta senza aver prima lasciato il canale precedente
genererà un errore.

## Verificare se l'API è disponibile

Questa API è sperimentale e potrebbe non essere ancora implementata da ogni messenger.
Verifica se è disponibile con `window.webxdc.joinRealtimeChannel !== undefined`
(per Delta Chat, l'API è disponibile e abilitata per impostazione predefinita dalla versione 1.48).

## `realtimeChannel.setListener((data) => {})`

Inizia ad ascoltare sul canale in tempo reale usando la callback specificata.
La callback riceve elementi di dati `Uint8Array` inviati dai peer connessi.
Chiamare `setListener` una seconda volta sostituirà il listener precedente.


## `realtimeChannel.send(data)`

Invia un elemento di dati `Uint8Array` ai peer connessi.
La dimensione dell'array non deve superare i 128000 byte.

Non c'è alcuna garanzia che qualcuno riceva i dati inviati,
poiché potrebbero non esserci peer attualmente in ascolto
oppure le connessioni di rete potrebbero fallire.
Spetta all'app determinare lo stato di connettività con gli altri peer
monitorando e generando messaggi di dati.


## `realtimeChannel.leave()`

Lascia il canale in tempo reale.
Successivamente, `realtimeChannel` non è più valido e
non può più essere usato per inviare o ricevere dati.
Devi chiamare nuovamente `window.webxdc.joinRealtimeChannel()`
per rientrare nel canale in tempo reale dell'app.

## Esempio

```js
const realtimeChannel = window.webxdc.joinRealtimeChannel();
realtimeChannel.setListener((data) => {
    console.log("Received realtime data: ", data);
    const msg = new TextDecoder().decode(data);
    console.log("decoded message: ", msg);
})

let numMsgs = 0
const refreshIntervalId = setInterval(() => {
    const myId = window.webxdc.selfAddr;
    const data = new TextEncoder().encode(`[${numMsgs}] hello from ${myId}`);
    numMsgs += 1
    console.log("Sending message", data);
    realtimeChannel.send(data);
    if (numMsgs >= 100) {
        realtimeChannel.leave();
        clearInterval(refreshIntervalId);
    }

}, 1000)
```
