---
title: selfAddr e selfName
description: Documentazione di selfAddr e selfName per webxdc.
category: Specifica
---

# selfAddr e selfName

## selfName

```js
window.webxdc.selfName
```

`selfName` è il nickname o il nome visualizzato dell'utente
che l'applicazione webxdc può mostrare nella propria interfaccia utente.


## selfAddr

```js
window.webxdc.selfAddr
```

Una stringa ("ID univoco") che identifica l'utente nell'applicazione webxdc corrente.
Ogni utente di un'applicazione webxdc deve ricevere un `selfAddr` diverso.
Il `selfAddr` deve rimanere lo stesso se l'app webxdc viene riavviata in seguito dallo stesso utente,
sullo stesso dispositivo o su un dispositivo diverso.
Tuttavia, lo stesso utente che apre una diversa applicazione webxdc
DOVREBBE avere un `selfAddr` diverso per evitare la correlabilità tra app:
anche se una web app induce gli utenti a condividere i valori di `selfAddr` tramite copia e incolla
verso un'altra web app, gli indirizzi tra le due web app non dovrebbero essere collegabili tra loro.

Nota che `selfAddr`:

- non ha alcun significato al di fuori dell'applicazione webxdc,

- non dovrebbe essere mostrato nell'interfaccia utente dell'applicazione webxdc
  (usa invece `selfName`).



## Esempio di utilizzo di selfAddr e selfName

Ecco una semplice app di chat che invia una risposta usando i nomi visualizzati,
ma utilizza gli indirizzi per le notifiche.

```js
// Riceve un messaggio da chiunque nella chat
let users = new Set();

window.webxdc.setUpdateListener((update) => {
    const prompt = `${update.payload.senderName} (${update.payload.senderAddr}):`;
    users.add(update.payload.senderAddr);
    console.log(`${prompt} ${update.message}`);
});

// avvia un'interfaccia utente che chiama la funzione seguente per
// l'invio dei messaggi

function sendMessage(text) {
    let payload = {
        senderAddr: window.webxdc.selfAddr,
        senderName: window.webxdc.selfName,
        message: text
    };

    // notifica tutti gli utenti che hanno mai inviato un messaggio nell'app di chat
    let notify = {};
    for (const addr of users) {
        notify[addr] = `new message from ${webxdc.selfName}`;
    }

    window.webxdc.sendUpdate({
        payload: payload,
        notify: notify
    });
})
```


[`sendUpdate()`]: ./sendUpdate.html
