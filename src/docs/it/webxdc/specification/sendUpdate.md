---
title: sendUpdate
description: Documentazione di sendUpdate per webxdc.
category: Specifica
---

# sendUpdate

```js
window.webxdc.sendUpdate(update, descr);
```

Invia un aggiornamento a tutti i peer.

Tutti i peer, incluso il mittente,
riceveranno l'aggiornamento tramite la callback fornita a [`setUpdateListener()`](./setUpdateListener.html).

Ci sono situazioni in cui l'utente non può inviare messaggi in una chat,
ad esempio se l'istanza webxdc arriva come richiesta di contatto o se l'utente ha abbandonato un gruppo.
In questi casi, un'app può comunque chiamare `sendUpdate()`,
ma l'aggiornamento non verrà inviato agli altri peer
e non verrà passato a [`setUpdateListener()`](./setUpdateListener.html).

L'oggetto `update` ha le seguenti proprietà:

- `update.payload`: stringa, numero, booleano, array, oggetto o `null`.
  NON DEVE essere `undefined`.
  Tutto ciò che non è serializzabile in JSON verrà saltato;
  questo riguarda in particolare i buffer di dati binari come quelli usati in `File`, `Blob`, `Int*Array`, ecc.;
  se necessario, usa ad esempio base64.

- `update.info`: opzionale, breve messaggio informativo che verrà aggiunto alla chat,
  ad esempio "Alice ha votato" o "Bob ha totalizzato 123 in MyGame".
  Non aggiungere interruzioni di riga; le implementazioni troncheranno il testo a circa 50 caratteri o meno.
  Se ci sono serie di messaggi informativi, quelli più vecchi potrebbero essere scartati.
  Usa questa opzione con parsimonia per non intasare la chat.

- `update.href`: stringa opzionale che specifica un URL relativo
  (per esempio `index.html#about`).
  Quando un destinatario avvia l'app webxdc a partire dall'oggetto update,
  l'app verrà aperta nella posizione `href` preceduta dall'URL radice dell'applicazione.

- `update.document`: opzionale, nome del documento in modifica
  (ad esempio il titolo di un sondaggio o il nome di un testo in un editor).
  Le implementazioni mostrano il nome del documento, ad esempio accanto all'icona dell'app o nella barra del titolo.
  NON DEVE essere usato se l'app webxdc non crea documenti, ad esempio nei giochi.
  Non aggiungere interruzioni di riga; le implementazioni troncheranno il testo a circa 20 caratteri o meno.

- `update.summary`: opzionale, breve testo mostrato accanto all'icona dell'app;
  si consiglia di usare un valore aggregato, ad esempio "8 voti", "Record: 123".
  Non aggiungere interruzioni di riga; le implementazioni troncheranno il testo
  a circa 20 caratteri o meno.

- `update.notify`: dizionario opzionale che associa un [indirizzo](./selfAddr_and_selfName)
  a un testo da mostrare come notifica visibile all'utente destinatario.
  La chiave speciale opzionale "\*" funge da indirizzo catch-all
  il cui testo verrà notificato se `selfAddr` non è presente nel dizionario.


L'argomento `descr` è deprecato, ma per retrocompatibilità
le app dovrebbero passare una stringa vuota.


## Usare `info` e `href` per fornire navigazione

Se un utente fa clic su un messaggio `info` che ha un `href` specificato,
l'app webxdc verrà avviata e navigherà alla posizione indicata.

Ad esempio, un'app calendario può inviare un aggiornamento per aggiungere un nuovo evento.
Il testo `info` verrà mostrato nella chat e, se l'utente lo tocca o vi fa clic,
l'app viene avviata (se non è già in esecuzione) e naviga
al nuovo `href` che può, ad esempio, mostrare direttamente il giorno ed evidenziare l'evento aggiunto.


## Limiti del livello di messaggistica per sendUpdate

Un livello di messaggistica DOVREBBE esporre i seguenti limiti alle applicazioni web:

- `webxdc.sendUpdateInterval` indica il numero di millisecondi
  da attendere dall'ultima chiamata prima di invocare nuovamente `sendUpdate()`.
  Se l'app webxdc chiama `sendUpdate` prima dell'intervallo specificato,
  il livello di messaggistica potrebbe ritardare gli aggiornamenti molto più a lungo
  rispetto all'intervallo indicato.

- `webxdc.sendUpdateMaxSize` è il numero massimo di byte che
  il livello di messaggistica accetterà per un oggetto `update` serializzato
  passato a un'invocazione di `sendUpdate`.

Se il livello di messaggistica non espone questi limiti,
le app webxdc dovrebbero assumere i seguenti valori predefiniti:

- `sendUpdateInterval = 10000`

- `sendUpdateMaxSize = 128000`

### Esempi di utilizzo dei limiti di sendUpdate

Usando i limiti predefiniti,
un'app editor webxdc potrebbe inviare modifiche combinate in un'unica chiamata `sendUpdate`
al massimo ogni 10 secondi,
in modo che il livello di messaggistica tenti di inviare ogni aggiornamento immediatamente.
Se invece l'app editor chiamasse `sendUpdate` ogni 2 secondi,
gli aggiornamenti potrebbero rimanere in coda più a lungo del solo `sendUpdateInterval`.

Inoltre, un editor può anche ispezionare `sendUpdateMaxSize`
e inviare aggiornamenti troppo grandi suddividendoli in blocchi più piccoli
per poi ricombinarli lato ricezione.
