---
title: Informazioni per sviluppatori
description: Dettagli tecnici per gli sviluppatori di bot.
category: Bot
---

# Informazioni per sviluppatori

Creare il tuo bot per Delta Chat è semplice.
Continua a leggere per alcune informazioni di base e dai un'occhiata ai nostri [bot di esempio](https://deltachat-bot.github.io/public-bots/).

## API

I bot di Delta Chat utilizzano [chatmail core](https://github.com/chatmail/core), il motore che svolge la maggior parte del lavoro.

Il tuo compito come autore del bot è utilizzare l'output di questo motore e fornirgli istruzioni. Non dovrai analizzare alcun messaggio email, verificare connessioni né occuparti della crittografia: è tutto gestito dal motore.

Il motore core può essere utilizzato nativamente da Rust e tramite una [API JSON-RPC](https://jsonrpc.delta.chat/) da qualsiasi altro linguaggio.
(Nota che l'API è ancora soggetta a modifiche)

Se hai bisogno di un punto di partenza per il tuo bot, dai un'occhiata al [bot echo](https://github.com/deltachat-bot/echo), che contiene esempi per iniziare in diversi linguaggi.

(Se manca il tuo linguaggio preferito, valuta di scrivere dei binding per l'API!)


## Contesto

Il motore core di Delta Chat gestisce tutte le connessioni di rete e monitora le attività.
Fornisce inoltre strumenti per interagire con i dati esistenti (es. leggere messaggi) così come per creare nuovi dati (es. gestire contatti, inviare messaggi).

Avviare il motore core di Delta Chat significa avviare dei thread che si connettono al tuo server email ed eseguono attività come il monitoraggio di nuovi messaggi, il recupero dei messaggi e il loro invio.
Qualsiasi attività che il motore core ritiene rilevante viene trasmessa tramite eventi.
Per rimanere aggiornato su ciò che accade, il tuo bot deve mettersi in ascolto degli eventi che intende gestire.

#### Eventi

Ecco un [elenco di tutti gli eventi disponibili](./events) con le descrizioni del loro significato.

La maggior parte degli eventi trasporta un payload di uno o due argomenti, che contengono i dati associati. Può trattarsi di un messaggio in arrivo, ma anche di un numero che indica l'avanzamento di un'operazione.

Un esempio utile di evento e del relativo payload è [`DC_EVENT_INCOMING_MSG`](./events), l'evento emesso quando arriva un nuovo messaggio per una chat esistente.
Il suo payload contiene l'ID della chat per cui è arrivato il messaggio e l'ID del messaggio stesso.
Se un argomento del payload è 0, si è verificato un errore. Gli errori vengono trasmessi tramite eventi differenti.
Per ottenere la chat e il messaggio effettivi, il tuo codice dovrà quindi recuperarli dal database chiamando l'API.

> **Nota**: i framework di alto livello per bot gestiscono `DC_EVENT_INCOMING_MSG` al posto tuo e ti forniscono direttamente i dati del messaggio in arrivo; questo esempio è citato solo per spiegare il funzionamento di base.
