---
title: Teoria dei Conflict-free Replicated Data Types (CRDT)
description: Documentazione sulla teoria dei Conflict-free Replicated Data Types (CRDT) per webxdc.
category: Stato condiviso
---

# Teoria dei Conflict-free Replicated Data Types (CRDT)

La sezione precedente ha descritto le circostanze
in cui gli aggiornamenti allo stato condiviso possono entrare in conflitto
e ha introdotto alcune tecniche utilizzate per identificare tali conflitti.
Questa sezione presenterà i [**Conflict-free Replicated Data Types**](https://en.wikipedia.org/wiki/Conflict-free_replicated_data_type) (CRDT),
una tecnologia che risolve automaticamente tali modifiche
senza bisogno di un'autorità centrale.
Definirà la terminologia specialistica
che spesso scoraggia l'adozione dei CRDT,
fornirà alcuni esempi di base,
chiarirà le aspettative su ciò che possono e non possono fare
e, si spera, ti preparerà a evitare bug legati alla concorrenza
e a sfruttare i vantaggi delle applicazioni offline-first.

## Terminologia

Proprio come nel senso convenzionale di
[tipo di dato](https://en.wikipedia.org/wiki/Data_type),
un CRDT può essere definito dall'insieme dei suoi possibili valori,
dall'insieme delle operazioni valide su tali valori
e dalla loro rappresentazione a basso livello.
Spesso esistono molti modi per rappresentare le stesse informazioni.
Conoscere l'intervallo dei valori possibili
e le operazioni esatte richieste dal tuo caso d'uso specifico
ti aiuterà a scegliere la progettazione più efficace per lo scopo.

I _CRDT_ vanno oltre i tipi di dato di base
inclusi in quasi tutti i linguaggi di programmazione,
poiché sono progettati per essere
[replicati](https://en.wikipedia.org/wiki/Replication_(computing))
su più processi.
Questi processi possono essere eseguiti sulla stessa macchina,
ma più comunemente sono distribuiti su una rete.
A tal fine, definiscono generalmente metodi aggiuntivi
per tenere traccia dello stato dei peer remoti,
consegnare l'insieme minimo di aggiornamenti che mancano a tali peer
e indicare quali aggiornamenti sono noti,
in modo che gli altri peer possano svolgere lo stesso servizio per noi.

Cosa ancora più importante, i CRDT sono **privi di conflitti** (**conflict-free**),
il che significa che sono progettati per gestire
ogni possibile combinazione di operazioni concorrenti per un dato tipo di dato
in modo [deterministico](https://en.wikipedia.org/wiki/Deterministic_system#In_computer_science).
Gli stati dei peer possono divergere temporaneamente,
ma un CRDT garantisce la [coerenza finale](https://en.wikipedia.org/wiki/Eventual_consistency) (*eventual consistency*):
due peer qualsiasi a conoscenza dello stesso insieme di aggiornamenti
convergeranno verso lo stesso stato.

## Esempi

Un [conteggio](https://www.merriam-webster.com/dictionary/tally) (o contatore)
è relativamente semplice da implementare rispetto a molti altri tipi di dato.
Se due persone vogliono contare il numero di libri su due scaffali,
possono contare ciascuna uno scaffale e poi sommare i risultati.
Potrebbero anche annunciare i numeri man mano,
aggiungendo sia le proprie scoperte
sia quelle sentite a una somma mentale.
Non importa in quale ordine vengano registrati i valori,
perché l'addizione è [commutativa](https://en.wikipedia.org/wiki/Commutative_property#Commutative_operations),
almeno per numeri semplici.
La cosa importante da capire è che, nonostante qualsiasi somiglianza superficiale,
un _conteggio_ differisce da un _numero_
perché un numero supporta molte operazioni che non possono essere applicate in _qualsiasi ordine_.
Scegliendo di supportare solo l'addizione,
si può garantire che i conteggi di tutti i peer convergeranno sullo stesso valore finale.

Per una versione leggermente più complessa di un conteggio,
possiamo considerare una situazione in cui gli organizzatori di un festival
devono assicurarsi che nessuna delle aree superi la capienza massima di sicurezza.
È possibile mantenere un conteggio del numero di partecipanti in ogni zona
registrando il numero di persone che attraversano gli ingressi e le uscite.
Invece di assumere che tutte le addizioni riguardino un singolo valore come nell'esempio precedente,
possiamo modificare la nostra operazione per specificare
sia _la zona interessata_ sia la _variazione di capienza_.
Così, quando tre persone si spostano dalla zona A alla zona B,
il punto di controllo può registrare due eventi (`update('A', -3); update('B', 3)`).
Finché tutti i punti di controllo di una determinata zona
sono in grado di comunicare tra loro con un ritardo relativamente basso,
dovrebbero essere in grado di usare le informazioni a loro disposizione
per decidere se ammettere ulteriori partecipanti attraverso il proprio varco.

Questi esempi descrivono CRDT molto semplici per problemi circoscritti.
Se hai un problema che si presta bene a un'operazione commutativa,
potrebbe valere la pena progettare un CRDT specializzato per risolverlo,
e può essere rassicurante sapere che
queste strutture dati non richiedono sempre grande complessità.

In pratica l'ordine delle operazioni conta,
specialmente quando si ha a che fare con strutture dati come liste o array.
Se due operazioni concorrenti aggiungono elementi alla fine di una lista,
è ragionevole inserirli in una sequenza arbitraria.
Ad esempio:

1. _Alice_ e _Bob_ provano entrambi ad aggiungere elementi alle loro copie locali di una lista vuota (`let list = []`)
    * Alice esegue `list.push(5)`
    * Bob esegue `list.push(7)`
2. Quando vengono a conoscenza delle modifiche reciproche, sarebbe valido risolvere automaticamente le modifiche concorrenti come `[5, 7]` oppure `[7, 5]`, almeno nella maggior parte dei casi.
3. Ora, se arriva _Charlie_, viene a conoscenza di entrambe le modifiche e prova ad aggiungere un altro elemento, la maggior parte delle persone si aspetterebbe che venga aggiunto alla fine:
    * Charlie esegue `list.push(11)`
4. I risultati validi sono quindi `[5, 7, 11]` oppure `[7, 5, 11]`.

Come descritto nella sezione precedente di questo capitolo,
esistono tecniche per distinguere tra questi due tipi di circostanze,
identificando quali operazioni sono concorrenti e quali consecutive.
Per risolvere automaticamente tali conflitti quando si verificano operazioni concorrenti,
questi tipi di dato devono anche definire strategie deterministiche
che permettano a tutti i partecipanti di scegliere lo stesso ordinamento tra tutte le opzioni possibili.
Librerie CRDT diverse possono usare strategie di risoluzione diverse,
ma nella maggior parte dei casi la scelta del meccanismo è sostanzialmente arbitraria,
purché soddisfi alcune condizioni di base.

## Aspettative

I CRDT sono una classe molto ampia di strutture dati con un'ampia varietà di possibili implementazioni,
anche per tipi superficialmente simili.
Ciò che li accomuna tutti è la garanzia di _coerenza finale_:
tutti i partecipanti a un sistema concorderanno sullo stato finale della struttura
purché siano tutti a conoscenza dello stesso insieme di aggiornamenti.
Tutti gli aggiornamenti verranno uniti _automaticamente_, indipendentemente dal loro ordine o dal grado in cui si sovrappongono.

Detto questo, se lo stato finale della struttura corrisponda o meno
alle aspettative di chi usa l'applicazione è una questione di _progettazione_.
Se due peer incrementano contemporaneamente un numero da `5` a `6`,
un sistema potrebbe decidere che i due peer concordano sul fatto che il nuovo stato debba essere `6`,
mentre un altro potrebbe ritenere appropriato incrementarlo due volte fino a `7`.

Nel caso in cui uno dei tipi di dato di base di un CRDT generico come
[Yjs](https://yjs.dev/) _non_ corrisponda alle tue aspettative, la libreria
potrebbe comunque essere adatta al tuo caso.
Comportamenti diversi possono essere ottenuti componendo i tipi integrati in strutture più complesse.
_Yjs_ tratterà le modifiche concorrenti a un numero come due assegnazioni.
Se preferisci che vengano trattate come incrementi, puoi invece
codificare ogni addizione come un nuovo elemento di un array di numeri da sommare.
Il valore di livello superiore può quindi essere derivato dall'array ogni volta che serve,
mentre la rappresentazione a basso livello funge da modo semplificato per ottenere coerenza.
È comune per le applicazioni collaborative basate su CRDT seguire questo tipo di pattern a _schema_,
in cui le azioni dell'utente vengono tradotte in operazioni sullo stato condiviso,
mentre le modifiche remote si propagano di ritorno verso l'interfaccia utente.

Un CRDT ben progettato gestirà tutti gli aspetti dell'ordinamento dei messaggi,
inclusa l'implementazione interna di un orologio logico,
il rilevamento della concorrenza
e la risoluzione delle modifiche sovrapposte.
Questo consente ai peer di accodare gli aggiornamenti mentre sono completamente offline
e di unire il proprio stato locale con quello degli altri quando tornano a poter comunicare.
Sebbene questo comportamento possa essere molto utile per gli sviluppatori,
potrebbe non liberarti completamente dal dover pensare alle condizioni della rete.
Lo stato di un'applicazione con _coerenza finale_ dovrebbe generalmente essere trattato come
soggettivo, il che può rappresentare un cambiamento significativo se sei abituato ad avere un server che funge da autorità.
Ciò significa che un comportamento condizionale che di solito tratteresti come _sì_ e _no_,
potrebbe invece comportarsi più come _attualmente_ e _non ancora_.

Questa sezione ha trattato gli aspetti dei CRDT che sono per lo più teorici.
La sezione successiva fornirà esempi più concreti usando **Yjs**,
con particolare attenzione a come può essere utilizzato per raggiungere obiettivi comuni
nelle applicazioni webxdc implementate sulle piattaforme webxdc esistenti.
