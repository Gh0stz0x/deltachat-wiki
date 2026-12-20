---
title: Uso pratico dei CRDT
description: Documentazione sull'uso pratico dei CRDT per webxdc.
category: Stato condiviso
---

# Uso pratico dei CRDT

Se hai letto i due capitoli precedenti,
dovresti già avere una buona comprensione di cosa sia un CRDT
e delle circostanze in cui può essere uno strumento utile.
Altrimenti, se non ti interessa la teoria
e preferisci passare subito a esempi concreti, questa pagina fa per te.
Ci concentreremo su [Yjs](https://github.com/yjs/yjs/)
e in particolare su come può essere integrato in un'app webxdc.

## Cos'è Yjs?

**Yjs** è una libreria CRDT molto diffusa scritta in JavaScript
che supporta diversi tipi di dato complessi,
tra cui Array, Map, Text (incluso testo formattato, non solo stringhe) e XML.
È altamente efficiente rispetto a molti altri CRDT
in termini di spazio (utilizzo di disco e memoria),
tempo (lo sforzo computazionale necessario per generare un nuovo aggiornamento o applicarne uno creato da un client remoto)
e costo di trasmissione di rete (la dimensione degli aggiornamenti inviati ad altri client su internet).

Yjs è progettato per essere agnostico rispetto alla rete,
il che significa che non si preoccupa se la connessione è stabilmente online
o come il dispositivo di un client si connetta
a quello di un altro quando è disponibile una connessione di rete.
Normalmente ciò significherebbe che spetta all'autore dell'app
fornire la connettività tra la libreria e i client remoti,
ma Yjs supporta l'uso di [_Provider_](https://github.com/yjs/yjs/#providers)
che gestiscono i dettagli complessi di questo processo.
Per gli autori di app webxdc esiste già
un [provider Yjs per webxdc](https://codeberg.org/webxdc/y-webxdc).
Oltre a semplificare lo sviluppo iniziale dell'app,
l'uso dei provider rende più facile fare il porting delle app verso altre piattaforme,
o adattare a webxdc app esistenti basate su Yjs.

La libreria è disponibile sotto i termini della
molto permissiva [licenza MIT](https://choosealicense.com/licenses/mit/),
il che significa che può essere facilmente inclusa in qualsiasi app webxdc,
che il codice sorgente sia pubblico o meno.

## Come funziona?

Il cuore di ogni applicazione basata su Yjs è il suo _documento_:

```javascript
import * as Y from 'yjs';

const ydoc = new Y.Doc();
```

Ogni volta che questo documento cambia, emette eventi `update`.
Prima di apportare qualsiasi modifica locale,
è importante configurare un event listener per gestire questi aggiornamenti.

```javascript
ydoc.on('update', (update) => {
    console.log(update);
    /* invia l'aggiornamento emesso ai client remoti */
});
```

### Codifica degli aggiornamenti e gestione della consegna

Gli aggiornamenti sono codificati come
[Uint8Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array),
una forma di [TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)
che può contenere solo interi senza segno a 8 bit
(numeri interi compresi tra `0` e `255`) come elementi:

```javascript
Uint8Array(20) [
    1,   1, 253, 161, 163, 244,  12,
    0,   8,   1,   5, 111, 114, 100,
  101, 114,   1, 125,   5,   0
]
```

In alcune circostanze questo potrebbe essere inviato in rete in formato binario,
ma gli [aggiornamenti webxdc](../specification/sendUpdate.html)
non consentono dati binari nei loro payload.
Questo rende necessario convertirlo in un formato stringa serializzabile
come [Base64](https://developer.mozilla.org/en-US/docs/Glossary/Base64).
La conversione può essere eseguita con un modulo npm come [js-base64](https://www.npmjs.com/package/js-base64),
oppure tramite i seguenti snippet tratti dalla documentazione web MDN:


```javascript
function base64ToBytes(base64) {
    const binString = atob(base64);
    return Uint8Array.from(binString, (m) => m.codePointAt(0));
}

function bytesToBase64(bytes) {
    const binString = String.fromCodePoint(...bytes);
    return btoa(binString);
}
```

Quindi, un aggiornamento può essere gestito in questo modo:

```javascript
ydoc.on('update', (update) => {
    const base64 = bytesToBase64(update);
    webxdc.sendUpdate({
        payload: base64,
        info: 'A new update for your Yjs app',
    }, 'Yjs update');
});
```

L'app avrà anche bisogno di un listener corrispondente per caricare gli aggiornamenti passati
e gestire in tempo reale gli eventi in arrivo dagli altri client.

```javascript
webxdc.setUpdateListener((update) => {
    const decoded = base64ToBytes(update.payload);
    Y.applyUpdate(ydoc, decoded);
});
```

Il trasporto sottostante per le app webxdc introduce tipicamente un certo overhead di dimensione,
e Yjs è in grado di risparmiare spazio quando più aggiornamenti vengono raggruppati insieme in uno solo,
quindi inviare un aggiornamento per ogni minima modifica è inefficiente.
Questi snippet sono forniti come esempi per aiutare a capire come funzionano le app webxdc basate su Yjs,
ma per un uso pratico probabilmente vorrai usare
il [provider y-webxdc](https://codeberg.org/webxdc/y-webxdc),
che mantiene una coda di aggiornamenti raggruppati periodicamente
e inviati come un unico aggiornamento.

### Uso dei tipi condivisi

Un documento Yjs è essenzialmente una raccolta di tutti i tipi condivisi
che la tua app dovrà replicare tra i peer.
Una volta istanziato il documento
e collegato a webxdc, puoi iniziare ad aggiungervi dati.

#### Array

Lo snippet seguente crea uno [Yjs Array](https://docs.yjs.dev/api/shared-types/y.array),
che è simile ma non identico a un normale array JavaScript.

```javascript
// myList è un riferimento a una parte con nome del documento Yjs di primo livello
const myList = ydoc.getArray('myList');

// il push sull'array lo modifica e attiva un aggiornamento
myList.push(['a', 'b']);
```

Supponiamo che le modifiche precedenti siano state eseguite da un client (_Alice_),
mentre un altro (_Bob_) ha inserito nello stesso momento altri valori nell'array:

```javascript
const myList = ydoc.getArray('myList');
myList.push(['c']);
```

Entrambi i client hanno tentato di aggiungere le proprie modifiche alla fine di un array vuoto.
Alice ha inserito le sue due stringhe come un'unica azione,
quindi è chiaro che intende mantenere quei due elementi adiacenti.
Bob ha inserito solo un singolo elemento.

È possibile applicare entrambe le operazioni, tuttavia
è ambiguo quale debba essere applicata per prima.
Yjs risolve tali modifiche utilizzando gli ID client dei rispettivi client
(interi auto-assegnati casualmente) per risolvere la parità.
A seconda dei loro ID client, il risultato sarà:

1. `['a', 'b', 'c']`

...oppure

2. `['c', 'a', 'b']`

#### Mappe

Yjs è descritto dal suo autore come un _Sequence CRDT_,
il che significa che tutti i suoi tipi condivisi
sono rappresentati internamente come sequenze di valori.
Questo può sembrare relativamente intuitivo per gli _Array_,
ma è molto meno ovvio come una Map possa essere implementata
con tale rappresentazione sottostante.
La spiegazione è che ogni valore in una mappa è memorizzato come _una propria sequenza_,
con il valore superficiale derivato dall'elemento finale della sequenza.

Le [Yjs Map](https://docs.yjs.dev/api/shared-types/y.map) sono definite in modo simile agli array:

```javascript
const mymap = ydoc.getMap('mymap');
```

...da qui, Alice e Bob possono apportare modifiche concorrenti alle proprie mappe locali:

```javascript
// Alice effettua due modifiche consecutive

mymap.set('value', 'a');
mymap.set('value', 'b');
```

```javascript
// Bob effettua una singola modifica allo stesso attributo sulla sua mappa
mymap.set('value', 'c');
```

Come nell'esempio precedente con gli _array_,
Yjs può determinare dal contesto che
i due valori successivi di Alice hanno una relazione significativa,
ovvero che lei intendeva che `"b"` sostituisse il valore precedente `"a"`.
Nel disporre questi valori in una sequenza,
si assicurerà quindi che rimangano adiacenti
e che il loro ordine venga preservato.
Come prima, ci sono quindi due disposizioni ugualmente valide,
e Yjs può decidere arbitrariamente quale scegliere
in base agli ID client dei rispettivi autori:

1. `['a', 'b', 'c']`

...oppure

2. `['c', 'a', 'b']`

Il valore finale di `mymap.value` sarà quindi l'ultimo elemento
di una di queste due sequenze (`'c'` o `'b'`).

#### Testo

Il [tipo Text di Yjs](https://docs.yjs.dev/api/shared-types/y.text)
differisce ancora una volta dal
[tipo String nativo di JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String).
È pensato per rappresentare non solo testo semplice,
ma testo formattato (*rich text*) con formattazione molto complessa.

Come tutti gli altri tipi,
gli elementi _Text_ vengono creati come parte del documento Yjs
e sono rappresentati internamente come sequenze.
Ogni nodo di testo può opzionalmente avere informazioni di formattazione associate,
e a meno che tu non abbia esperienza con i meccanismi interni degli editor di testo,
l'API per gestire tutto ciò può risultare piuttosto intimidatoria.
Fortunatamente esistono già diversi editor open-source basati su Yjs,
quindi, invece di dover gestire direttamente nodi di testo
e stili, è più pratico scegliere
uno degli [editor binding](https://docs.yjs.dev/ecosystem/editor-bindings) esistenti
e adattare i loro esempi alle tue esigenze.

L'[app editor webxdc](https://codeberg.org/webxdc/editor)
può servire da esempio su come usare sia ProseMirror
sia il provider Yjs per webxdc semplicemente passando l'intero documento Yjs.
In alternativa, il [binding y-quill](https://github.com/yjs/y-quill/)
si collega a una singola istanza di un tipo Text,
il che potrebbe essere più adatto se la tua app richiede
diversi campi di testo collaborativi invece di un singolo editor condiviso.

#### XML

Yjs supporta diversi altri tipi relativi a XML:

* [XmlElements](https://docs.yjs.dev/api/shared-types/y.xmlelement)
* [XmlFragments](https://docs.yjs.dev/api/shared-types/y.xmlfragment)
* [XmlText](https://docs.yjs.dev/api/shared-types/y.xmltext)

Come Text, questi tipi sono molto potenti,
ma possono anche essere piuttosto difficili da usare.
Permettono di replicare una struttura complessa di documenti XML
composta da tag con attributi arbitrari e nodi di testo annidati.
Oltre alla complessità di lavorare con
una struttura ad albero arbitrariamente complessa,
esistono anche possibili implicazioni di sicurezza,
poiché altri utenti potrebbero riuscire a iniettare script in tali documenti
e innescare l'esecuzione di codice su dispositivi remoti a seconda di come li utilizzi.

## Test

Nella maggior parte dei casi non sarà necessario considerare
esattamente come verranno risolte le operazioni concorrenti; tuttavia,
avere una comprensione di base di questi principi può aiutare a evitare casi limite sorprendenti.
Yjs fa un ottimo lavoro nel soddisfare le aspettative della maggior parte delle persone
su come gestire i conflitti,
ma nel dubbio è meglio testare esplicitamente le proprie ipotesi.

È possibile testare diverse situazioni istanziando
due o più documenti in un unico script
e applicando manualmente le operazioni in ordini diversi
per verificare che vengano prodotti i risultati attesi.


```javascript
import * as Y from 'yjs';

const docA = new Y.Doc();
const docB = new Y.Doc();

// definisce array per memorizzare le operazioni in sospeso di ciascun documento
const aOperations = [];
const bOperations = [];

// ascolta gli eventi di aggiornamento e li memorizza nell'array
docA.on('update', (update) => aOperations.push(update));
docB.on('update', (update) => bOperations.push(update));

// copia i riferimenti a entrambi gli array locali
const aList = docA.getArray('list');
const bList = docB.getArray('list');

// esegue modifiche concorrenti sovrapposte su entrambi gli array
aList.push([5]);
bList.push([7]);

// applica gli aggiornamenti di A a B
aOperations.forEach(update => {
    Y.applyUpdate(docB, update);
});

// applica gli aggiornamenti di B ad A
bOperations.forEach(update => {
    Y.applyUpdate(docA, update);
});

// ci aspettiamo che A e B siano uguali
// la serializzazione in stringa è un modo economico per confrontare l'uguaglianza tra oggetti
// se sappiamo che le loro chiavi saranno nello stesso ordine
if (JSON.stringify(aList) !== JSON.stringify(bList)) {
    throw new Error("A and B did not converge!");
}

// non è facile sapere quale dei due risultati si verificherà,
// ma possiamo preparare un array di risultati validi
// e verificare che il risultato finale sia in quell'array
const expected = [
    [5,7],
    [7,5]
].map(array => JSON.stringify(array));

// solleva un errore se si verifica un risultato inatteso
[
    aList,
    bList
].forEach(array => {
    const stringified = JSON.stringify(array);
    if (!expected.includes(stringified)) {
        throw new Error("CRDT output did not match expected values");
    }
});
```

Casi di test minimali come questo possono
confermare o smentire la tua intuizione su come Yjs
o qualsiasi CRDT si comporterà nella pratica.
Questo diventa sempre più importante
man mano che la struttura del tuo documento diventa più complessa.

## Strutture annidate

La documentazione di Yjs descrive un altro modo di dichiarare i tipi condivisi
non mostrato negli esempi precedenti:

```javascript
// il modo base

// Metodo 1: definisce un tipo di primo livello
const ymap = ydoc.getMap('my map type')
// Metodo 2: definisce una Y.Map che può essere inclusa nel documento Yjs
const ymapNested = new Y.Map()

// I tipi annidati possono essere inclusi come contenuto in qualsiasi altro tipo condiviso
ymap.set('my nested map', ymapNested)
```

Questa è un'area in cui può essere particolarmente importante
verificare che diverse operazioni concorrenti si comportino come previsto.
Ad esempio, se un client aggiunge un campo a una mappa annidata
mentre un altro client elimina quella mappa,
l'aggiunta del nuovo campo non avrà effetto.
Nella maggior parte dei casi questo corrisponde all'intuizione comune,
ma ci sono alcuni casi limite sorprendenti da considerare.

Un caso limite notevole si verifica perché
Yjs non fornisce un meccanismo per esprimere l'intenzione di _spostare_
un valore da una posizione a un'altra,
costringendo invece gli sviluppatori a eliminarlo dalla posizione originale
e a inserirne una copia nella nuova posizione.
Nelle applicazioni in cui questa procedura si verifica frequentemente,
diventa più probabile che la modifica di un client
venga silenziosamente scartata perché un altro client ha spostato un elemento.

## Progettare le strutture dati

Una struttura del documento ben definita può rendere meno probabili comportamenti sorprendenti in un'applicazione.
Considera un'applicazione multi-utente di lista di cose da fare,
in cui gli utenti possono creare, spostare ed eliminare schede in modo collaborativo
con diversi dati, come titoli, descrizioni, date di completamento previste
e una casella di spunta per indicarne il completamento.

Un modo per rappresentare questi dati è un array di Map.

```json
[
    {
        title: "wash dishes",
        description: "don't forget the thermos in your bag",
        complete: false
    },
    {
        title: "water houseplants",
        description: "don't overwater the aloe or it will get mites",
        complete: false
    }
]
```

Come menzionato nella sezione precedente,
spostare _"water houseplants"_ in prima posizione
significherebbe eliminare l'elemento e ricrearlo all'inizio dell'array.
Se qualcuno avesse annaffiato le piante
e aggiornato la scheda contemporaneamente a quello spostamento,
la sua modifica verrebbe ignorata
e la scheda rimarrebbe in uno stato incompleto,
rendendo probabile che le piante ricevano troppa acqua.

Una struttura alternativa che evita questo problema potrebbe essere simile a questa:

```json
{
    order: [
        "025322791196985772",
        "34064380536730887"
    ],
    cards: {
        "025322791196985772": {
            title: "wash dishes",
            description: "don't forget the thermos in your bag",
            complete: false
        },
        "34064380536730887": {
            title: "water houseplants",
            description: "don't overwater the aloe or it will get mites",
            complete: false
        }
    }
}
```

Questa struttura assegna a ogni scheda un ID casuale,
memorizza i valori dei suoi campi in una mappa
a cui si può fare riferimento tramite il suo ID
e indica l'ordinamento delle schede
tramite la posizione dell'ID nell'array `order`.
Rimuovere un ID dall'array `order`
e reinserirlo altrove non influirà sui dati sottostanti della scheda,
consentendo modifiche concorrenti e operazioni di spostamento.

Un effetto collaterale di questo approccio è che
rimuovere un ID dall'array `order`
non eliminerà automaticamente i dati associati.
Se questo aspetto viene trascurato, i dati delle vecchie schede
potrebbero accumularsi nel tempo.
Questo può essere gestito con un'opzione per visualizzare le schede _archiviate_,
magari con la possibilità di eliminarle.

Questo approccio introduce la possibilità di alcuni nuovi problemi.
Due client potrebbero creare schede distinte che condividono lo stesso ID,
nel qual caso i dati dell'una potrebbero sovrascrivere quelli dell'altra.
Allo stesso modo, lo stesso ID potrebbe essere inserito in due posizioni dell'array `order`.

È difficile garantire una probabilità zero di collisione,
ma nella pratica è incredibilmente improbabile che si verifichi
se gli ID casuali sono sufficientemente lunghi.
La probabilità può essere ridotta ulteriormente anteponendo all'ID
un valore specifico per utente o per dispositivo,
insieme ad alcuni controlli per assicurarsi
che un ID non sia già noto come in uso da altri client prima di adottarlo.

Per quanto riguarda la questione degli ID duplicati nell'array `order`,
il codice di rendering che costruisce l'interfaccia utente dell'app a partire da questi dati
può semplicemente ignorare gli elementi ripetuti durante l'iterazione.

## Approfondimenti

Molti altri esempi sono disponibili nella
[documentazione di Yjs](https://docs.yjs.dev/)
oppure esaminando i [progetti che utilizzano Yjs](https://docs.yjs.dev/)
(anche se non tutti sono open-source).

Esiste anche [un forum](https://discuss.yjs.dev/)
dove utenti e collaboratori di Yjs possono fare domande o condividere approfondimenti.

L'autore di Yjs ha [scritto](https://blog.kevinjahns.de/are-crdts-suitable-for-shared-editing/)
e [parlato](https://youtu.be/0l5XgnQ6rB4?si=TyPzJ1A0EQl8o1Zq)
ampiamente della progettazione e dell'implementazione della libreria.

Per dettagli implementativi specifici di webxdc,
consulta l'[elenco delle discussioni su webxdc nel forum di delta.chat](https://support.delta.chat/c/webxdc/20).

Esistono inoltre diverse app webxdc basate su CRDT che possono essere usate come riferimento:

* [webxdc/editor](https://codeberg.org/webxdc/editor)
(menzionata sopra) dimostra l'uso di Yjs
con [ProseMirror](https://prosemirror.net/)
e il [y-webxdc-provider](https://npmjs.org/package/y-webxdc)
* [webxdc/checklist](https://codeberg.org/webxdc/checklist/)
usa il [CRDT Automerge](https://automerge.org/)
per implementare una checklist collaborativa
* [webxdc/pixel](https://codeberg.org/webxdc/pixel/)
implementa un tipo di dato bitmap a dimensione fissa
senza dipendenze esterne,
usando i [timestamp di Lamport](https://en.wikipedia.org/wiki/Lamport_timestamp)
per risolvere le modifiche concorrenti
