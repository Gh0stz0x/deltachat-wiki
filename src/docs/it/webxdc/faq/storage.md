---
title: Domande sull'archiviazione dello stato dell'applicazione
description: Documentazione con domande frequenti sull'archiviazione dello stato dell'applicazione per webxdc.
category: FAQ
---

# Domande sull'archiviazione dello stato dell'applicazione

## Posso usare localStorage o IndexedDB nella mia app webxdc?

Sì, puoi usare sia [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
sia [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) nella tua app,
ma tieni presenti alcune limitazioni, [specialmente durante la simulazione e lo sviluppo dell'app webxdc](#simdb).

`localStorage` [ha un limite di 4-10 MB](https://stackoverflow.com/questions/2989284/what-is-the-max-size-of-localstorage-values/), che può riempirsi rapidamente se non si presta attenzione.
`IndexedDB` è un'alternativa che puoi usare senza questa limitazione di dimensione.

Nota che i browser potrebbero reclamare lo spazio di archiviazione sia di `localStorage` sia di `IndexedDB`
dopo un lungo periodo di inutilizzo di un'app webxdc.
Se vuoi salvare i dati in modo sicuro e persistente,
devi [inviare un aggiornamento dell'applicazione](../specification/sendUpdate.html),
che verrà salvato in modo sicuro dal messenger
e permetterà anche di usare l'app su più dispositivi.

## Perché localStorage/IndexedDB non funzionano con alcuni simulatori di sviluppo? {simdb}

Quando esegui la tua app webxdc con il [simulatore hello](https://github.com/webxdc/hello),
tutte le schede del browser condividono la stessa istanza di `localStorage` o `IndexedDB`,
a differenza di ciò che avviene quando la tua app webxdc viene eseguita dai messenger.
Al contrario, il [simulatore webxdc-dev](https://github.com/webxdc/webxdc-dev)
riesce a separare lo spazio di archiviazione per ogni istanza dell'app webxdc,
perché ogni app in esecuzione utilizza una porta `localhost` distinta per connettersi
al server del simulatore `webxdc-dev`.

## È garantita la consegna degli aggiornamenti dell'applicazione ai peer della chat?

No, non c'è garanzia di consegna dei messaggi né
alcun feedback sullo stato di consegna.
Esiste solo un approccio "best effort".
I messenger di solito mettono in coda i messaggi e tentano ripetutamente la consegna.

Le applicazioni dovrebbero assumere che gli aggiornamenti
possano arrivare fuori ordine e che alcuni aggiornamenti possano andare persi.

Per documenti piccoli, come una lista della spesa,
è opportuno inviare l'intero stato del documento
come aggiornamento ogni volta
e unire i documenti in arrivo al momento della ricezione.
In questo modo le modifiche possono andare perse solo
se il mittente originale non riesce a consegnare
l'aggiornamento a nessun altro nella chat
e smette di usare l'app.

Per documenti composti da parti indipendenti,
come un foglio di calcolo composto da celle,
un approccio simile può essere applicato
indipendentemente a ciascuna parte.

Per alcune applicazioni,
come i giochi che aggiornano la classifica,
va bene inviare i nuovi record
come singoli aggiornamenti,
perché se qualche aggiornamento va perso
non è critico.

Se hai documenti complessi e devi
ottimizzare la dimensione degli aggiornamenti
codificando solo la differenza tra gli stati del documento,
dovrai implementare tu stesso un protocollo di sincronizzazione.
Come per tutti gli argomenti di "sincronizzazione di rete", esistono limiti teorici.
In particolare è utile studiare e riflettere sul
[problema dei due generali](https://en.wikipedia.org/wiki/Two_Generals'_Problem)
e conoscere i protocolli esistenti di "livello di affidabilità"
prima di tentare di implementarne uno da zero.
