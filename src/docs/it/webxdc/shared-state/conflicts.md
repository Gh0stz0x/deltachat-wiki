---
title: Rilevamento dei conflitti
description: Documentazione sul rilevamento dei conflitti per webxdc.
category: Stato condiviso
---

# Rilevamento dei conflitti

Le modifiche allo stato condiviso possono essere considerate in conflitto quando si verificano due condizioni:

1. Interessano una parte sovrapposta di una struttura dati, ad esempio quando due utenti provano entrambi a impostare il titolo dello stesso elemento in una lista di cose da fare.

2. Sono [concorrenti](https://en.wikipedia.org/wiki/Concurrency_(computer_science)),
nel senso che i partecipanti al sistema non possono
determinare in modo conclusivo l'ordine in cui sono avvenute.

_Gli aggiornamenti concorrenti che interessano dati non correlati_
possono essere risolti senza problemi, così come
_gli aggiornamenti sequenziali a dati correlati_.

La concorrenza può essere di fatto ignorata dal punto di vista del client
negli schemi che utilizzano un server centrale con client online.
Le web app centralizzate che usano un server HTTP centrale sempre online
sono un esempio molto diffuso di questo modello.
I server HTTP centralizzati non solo possono garantire un
[ordine totale](https://en.wikipedia.org/wiki/Total_order) dei messaggi,
ma possono anche risolvere autorevolmente i conflitti
e fornire un'unica "fonte di verità"
per tutte le web app associate in esecuzione sui dispositivi client.
In un modello di messaggistica decentralizzato, e in particolare con la messaggistica crittografata end-to-end,
non si possono dare per scontati né un ordine totale dei messaggi né un'unica "fonte di verità".

## Risoluzione dei conflitti nelle applicazioni webxdc

Molte applicazioni webxdc non possono produrre conflitti,
o perché non usano le API di comunicazione di rete,
o perché ogni singola struttura dati può avere un solo scrittore.
Ad esempio, molti dei [giochi webxdc](https://webxdc.org/apps/) disponibili offrono una classifica dei punteggi migliori
e il punteggio ottenuto dagli utenti viene tipicamente riportato nella chat.
Un'app di gioco di questo tipo pubblicherà semplicemente il record del proprio utente
e tutti raccoglieranno tutti i punteggi in arrivo
per mostrarli ai propri utenti in una lista ordinata.
Non c'è praticamente alcun problema se un messaggio va perso o se i messaggi arrivano fuori ordine:
alla fine tutti vedranno approssimativamente la stessa classifica.
Vale la pena considerare che l'applicazione host webxdc
potrebbe consentire a un singolo utente di utilizzare più dispositivi.
Ad esempio, un'app webxdc di gestione password potrebbe essere usata in una chat "Messaggi salvati"
o "Note personali", in modo che solo i dispositivi di un singolo utente condividano lo stato dell'applicazione.
Un'impostazione multi-dispositivo di questo tipo costituisce già un sistema P2P minimale
in cui l'ordinamento totale dei messaggi non può essere garantito
e non esiste un'unica fonte di verità.

Le applicazioni webxdc possono usare [`webxdc.sendUpdate()`](../specification/sendUpdate.html#sendupdate)
e [`setUpdateListener`](https://docs.webxdc.org/spec/setUpdateListener.html)
per inviare e ricevere dati da e verso altri dispositivi.
È quindi necessario prevedere un meccanismo
attraverso il quale tutti i client possano determinare un ordine totale per tutti gli aggiornamenti,
oppure arrivare comunque a una vista condivisa e coerente sui diversi dispositivi,
una volta consegnati tutti i messaggi.
Una soluzione completa a questo problema non è banale,
ma esistono meccanismi relativamente semplici che possono fornire
un [ordinamento parziale](https://en.wikipedia.org/wiki/Partially_ordered_set) per gli aggiornamenti.

## Ordinamento parziale

Può sembrare allettante aggiungere un timestamp a ogni aggiornamento
e ordinarli in base a questo valore.
Tuttavia, i computer possono avere orologi fisici imprecisi,
quindi fare affidamento su di essi per ordinare i messaggi può essere problematico,
portando potenzialmente a messaggi che sembrano
provenire da un passato o un futuro impossibilmente remoti.
A un livello più teorico,
[il tempo è una misura interamente soggettiva](https://en.wikipedia.org/wiki/Time_dilation),
quindi questo approccio presenta difetti fondamentali
persino con orologi atomici perfettamente affidabili.

Gli [orologi logici](https://en.wikipedia.org/wiki/Logical_clock) sono un'opzione più affidabile
che consente di ordinare la maggior parte degli eventi in circostanze normali.
Ad esempio, i [timestamp di Lamport](https://en.wikipedia.org/wiki/Lamport_timestamp)
includono un numero di sequenza in ogni aggiornamento
e incrementano il contatore a uno in più rispetto al valore più alto conosciuto.
Più messaggi con lo stesso numero di sequenza
possono quindi essere interpretati come un'indicazione di concorrenza.

Questo metodo è popolare sia per la sua relativa semplicità
sia per il minimo overhead che introduce.
Ad esempio, è utilizzato da [Yjs](https://yjs.dev/),
che verrà approfondito più avanti in questo capitolo.

Un altro approccio molto diffuso, più esplicito
ma meno compatto, prevede l'uso di
[funzioni di hash crittografiche](https://en.wikipedia.org/wiki/Cryptographic_hash_function).
Invece di un singolo contatore,
i messaggi includono un elenco di hash dei messaggi precedenti
che erano noti al momento della creazione del messaggio.
Questo permette di rilevare se un messaggio non è stato consegnato
o se la cronologia dei messaggi è stata in qualche modo alterata
(anche se quest'ultimo caso probabilmente non è un problema per le app webxdc).
Varianti di questa tecnica sono applicate in [Git](https://git-scm.com/),
[BitTorrent](https://en.wikipedia.org/wiki/BitTorrent),
[Bitcoin](https://en.wikipedia.org/wiki/Bitcoin),
[Matrix](https://en.wikipedia.org/wiki/Matrix_(protocol)),
[Secure Scuttlebutt](https://en.wikipedia.org/wiki/Secure_Scuttlebutt),
[IPFS](https://en.wikipedia.org/wiki/InterPlanetary_File_System)
e molti altri protocolli progettati per risolvere una varietà di problemi.

Entrambe queste tecniche generali esprimono una nozione di _causalità_.
Le tecniche per risolvere i conflitti possono essere computazionalmente costose
o richiedere l'intervento umano manuale.
Tracciare la causalità ed escludere i conflitti
costituisce un'efficace prima linea di difesa nei sistemi peer-to-peer
in cui non è garantito che i messaggi arrivino in ordine.

Con la consapevolezza di come possono verificarsi i conflitti nei sistemi distribuiti
e di alcune tecniche di base per ridurne la frequenza,
possiamo ora procedere e introdurre una tecnologia in evoluzione
progettata per eliminarli completamente.
