---
title: setUpdateListener
description: Documentazione di setUpdateListener per webxdc.
category: Specifica
---

# setUpdateListener

```js
let promise = window.webxdc.setUpdateListener((update) => {}, serial);
```

Con `setUpdateListener()` definisci una callback che riceve gli aggiornamenti
inviati tramite [`sendUpdate()`]. La callback viene chiamata per gli aggiornamenti inviati da te o da altri peer.
Il parametro `serial` specifica l'ultimo numero seriale a te noto (il valore predefinito è 0).
La Promise restituita si risolve quando il listener ha elaborato tutti i messaggi di aggiornamento noti al momento della chiamata a `setUpdateListener`.


## Oggetto di aggiornamento dell'applicazione

Ogni `update` passato alla callback include le seguenti proprietà:

- `update.payload`: corrisponde al payload passato a [`sendUpdate()`]

- `update.serial`: il numero seriale di questo aggiornamento.
  I numeri seriali sono maggiori di `0` e gli aggiornamenti più recenti hanno numeri più alti.
  Possono esserci buchi nella sequenza dei numeri seriali
  e non è garantito che il seriale successivo sia incrementato esattamente di uno.

- `update.max_serial`: il numero seriale massimo attualmente noto.
  Se `max_serial` è uguale a `serial`, questo aggiornamento è l'ultimo (fino all'arrivo di nuovi messaggi di rete).

- `update.info`: opzionale, breve messaggio informativo (vedi [`sendUpdate()`])

- `update.href`: riferimento "deep link" interno all'app
  che può essere opzionalmente fornito dal mittente dell'aggiornamento tramite [`SendUpdate()`].

- `update.document`: opzionale, nome del documento impostato dal mittente (vedi [`sendUpdate()`]).
  Le implementazioni mostrano il nome del documento, ad esempio accanto all'icona dell'app o nella barra del titolo.
  Non è necessario che il destinatario elabori ulteriormente questa informazione.

- `update.summary`: opzionale, breve testo mostrato accanto all'icona (vedi [`sendUpdate()`])

- `update.notify`: opzionale, elenco di indirizzi utente
  destinati a ricevere la notifica dal mittente

Chiamare `setUpdateListener()` più volte ha un comportamento indefinito: nelle implementazioni attuali funziona solo l'ultima invocazione.

[`sendUpdate()`]: ./sendUpdate.html
