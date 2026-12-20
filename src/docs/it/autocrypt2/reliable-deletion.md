---
title: Eliminazione affidabile
description: Come Autocrypt v2 consente l'eliminazione realmente permanente dei messaggi, anche contro attaccanti che hanno registrato tutto il traffico cifrato.
category: autocrypt2
order: 4
---

# Eliminazione affidabile

L'eliminazione affidabile è la capacità di **eliminare permanentemente un messaggio** in modo che nessun attaccante possa mai recuperarlo — nemmeno un attaccante che ha registrato il messaggio cifrato mentre transitava sulla rete e in seguito compromette il tuo dispositivo e le tue chiavi segrete.

Questa è la proprietà di sicurezza comunemente chiamata **forward secrecy**, ma la specifica di Autocrypt v2 utilizza deliberatamente il termine "eliminazione affidabile" (reliable deletion) per sottolineare che l'obiettivo riguarda i **messaggi**, non solo le chiavi.

## La minaccia: un attaccante che registra il traffico

Per capire perché l'eliminazione affidabile è importante, considera questo attaccante:

1. **Un attaccante registra tutto il traffico email cifrato** che transita attraverso un server (o qualsiasi punto della rete). Non può leggere i messaggi adesso, ma li archivia.
2. **Mesi o anni dopo**, l'attaccante compromette il tuo dispositivo — sottraendo sia il materiale delle tue chiavi segrete sia il tuo archivio messaggi.
3. **Senza eliminazione affidabile**, l'attaccante può ora tornare indietro e decifrare ogni messaggio registrato, inclusi i messaggi che credevi di aver eliminato molto tempo fa.

Con l'eliminazione affidabile:

1. **Elimini un messaggio** sul tuo dispositivo (rimuovendo il testo in chiaro dal tuo archivio).
2. La [rotazione delle chiavi](/autocrypt2/key-rotation) programmata **distrugge la vecchia chiave di crittografia** usata per decifrare quel messaggio.
3. Ora l'attaccante ha solo la copia cifrata che ha registrato — ma la chiave per decifrarla **non esiste più da nessuna parte**. Il messaggio è davvero sparito.

## Sono necessarie entrambe le parti

L'eliminazione affidabile non consiste solo nel distruggere le chiavi. Richiede **due cose**:

| Cosa deve essere distrutto | Perché |
|------------------------|-----|
| **Il testo in chiaro del messaggio** (dal tuo archivio) | Se l'attaccante compromette il tuo dispositivo, non deve trovare una copia leggibile del messaggio. |
| **La chiave di decifratura** (il materiale segreto della sottochiave rotante) | Se l'attaccante ha registrato il messaggio cifrato in transito, non deve poter decifrare la propria copia in seguito. |

Solo quando **entrambi** — il testo in chiaro e la chiave corrispondente — vengono distrutti, il messaggio è realmente irrecuperabile.

> La specifica IETF usa il termine "reliable deletion" (eliminazione affidabile) invece di "forward secrecy" per enfatizzare questo punto: **il testo in chiaro è la risorsa da proteggere**, non solo la chiave. Distruggere una chiave senza eliminare il messaggio (o eliminare un messaggio senza distruggere la chiave) non raggiunge l'obiettivo.

## Come la rotazione delle chiavi abilita l'eliminazione affidabile

Il meccanismo di [rotazione delle chiavi](/autocrypt2/key-rotation) è ciò che rende possibile l'eliminazione affidabile:

1. **Le chiavi di crittografia ruotano regolarmente** (~ogni 10 giorni per impostazione predefinita). Ciascuna sottochiave rotante è valida solo per una finestra limitata (`max_rd`).
2. **Il vecchio materiale di chiave viene distrutto** dopo la finestra di rotazione (più un periodo di tolleranza per i messaggi arrivati in ritardo).
3. **Qualsiasi messaggio cifrato verso una chiave distrutta** non potrà mai più essere decifrato — né da te, né dall'attaccante, né da nessun altro.

Ciò significa che una volta eliminato un messaggio e completato il ciclo di rotazione della chiave corrispondente, il messaggio è irrecuperabile in modo permanente:

```
Time →

     Message received,        Message deleted       Key destroyed
     decrypted, archived      from archive          (rotation cycle)
           |                       |                       |
           v                       v                       v
   [ You can read it ]   [ Cleartext gone ]   [ Even recorded copy
                                                 is now unrecoverable ]
```

## Come gestire i messaggi per l'eliminazione affidabile

Quando la tua app riceve un messaggio cifrato, deve elaborarlo in modo da consentirne in seguito l'eliminazione affidabile. La specifica descrive tre approcci:

### 1. Archiviare il testo in chiaro

L'approccio più semplice: la tua app decifra il messaggio e conserva solo il testo in chiaro, scartando completamente la forma cifrata originale.

- **Per leggere in seguito**: leggi semplicemente il testo in chiaro archiviato.
- **Per eliminare**: elimina il file del testo in chiaro. Una volta distrutta la chiave, la copia cifrata registrata diventa inutile.
- **Presupposto**: l'attaccante non ha normalmente accesso al tuo archivio messaggi. (Se ce l'avesse, potrebbe semplicemente leggere il testo in chiaro direttamente.)

### 2. Conservare le chiavi di sessione

La tua app mantiene il messaggio cifrato originale, ma memorizza separatamente la chiave di sessione OpenPGP (in una tabella sicura dedicata).

- **Per leggere in seguito**: decifra usando la chiave di sessione conservata, anche dopo la distruzione della chiave asimmetrica.
- **Per eliminare**: elimina la chiave di sessione conservata. Senza di essa o la sottochiave rotante, il messaggio cifrato è illeggibile.
- **Vantaggio**: funziona anche quando l'attaccante ha accesso regolare all'archivio messaggi (es. un server IMAP), perché l'archivio contiene solo messaggi cifrati. Le chiavi di sessione sono memorizzate separatamente in una posizione più sicura.

### 3. Ricifrare

La tua app ricifra il messaggio verso una chiave di archiviazione a lungo termine separata sotto il tuo controllo.

- **Per leggere in seguito**: decifra usando la chiave di archiviazione.
- **Per eliminare**: elimina la copia ricifrata. La copia cifrata originale (registrata dall'attaccante) è ancora cifrata verso la sottochiave rotante distrutta e resta illeggibile.
- **Presupposto**: l'attaccante non ha normalmente accesso all'archivio. Altrimenti potrebbe registrare il messaggio ricifrato e decifrarlo in seguito se compromette la chiave di archiviazione.

### Confronto

| Strategia | Mantiene il messaggio cifrato originale? | Richiede archiviazione sicura oltre l'archivio? | Eliminabile se l'attaccante accede all'archivio? |
|----------|----------------------------------|-------------------------------------|----------------------------------------|
| **Archivia testo in chiaro** | No | No | No |
| **Conserva chiavi di sessione** | Sì | Sì (per le chiavi di sessione) | Sì |
| **Ricifra** | No | No | No |

## La finestra di recuperabilità

Esiste sempre un periodo di tempo durante il quale un messaggio **non può** ancora essere eliminato in modo affidabile. Questo è chiamato **finestra di recuperabilità** (window of recoverability):

- Un messaggio che è **ancora in transito** (non ancora consegnato) non può essere eliminato in modo affidabile — il mittente potrebbe averlo già affidato alla rete.
- Un messaggio cifrato verso una **sottochiave rotante ancora attiva** non può ancora essere eliminato in modo affidabile — la chiave esiste ancora.
- In una **conversazione di gruppo**, l'eliminazione è affidabile solo quanto il membro più lento e disconnesso del gruppo.

I parametri predefiniti di Autocrypt v2 creano una finestra di recuperabilità di al massimo circa **20 giorni** (`max_rd` di 10 giorni + periodo di tolleranza `max_latency` di 10 giorni). Trascorsa questa finestra, un messaggio eliminato è realmente irrecuperabile.

## Eliminazione affidabile su più dispositivi

Quando usi più dispositivi (telefono, portatile, tablet), l'eliminazione affidabile richiede che tutti i dispositivi distruggano il vecchio materiale di chiave allo stesso tempo.

Poiché il ratchet è **deterministico** (vedi [Rotazione delle chiavi](/autocrypt2/key-rotation)):

1. Tutti i dispositivi (UMA) calcolano in modo indipendente quando eseguire il ratchet.
2. Tutti i dispositivi generano la **stessa identica** nuova sottochiave rotante.
3. Tutti i dispositivi distruggono allo stesso tempo il materiale segreto della vecchia sottochiave rotante.

Non è necessaria alcuna comunicazione tra i dispositivi. Ciascun dispositivo ha bisogno solo di:
- Il materiale segreto della sottochiave rotante corrente.
- Un orologio accurato.

## Il limite della sottochiave di fallback

I messaggi cifrati verso la **sottochiave di fallback** non possono **mai** essere eliminati in modo affidabile. La sottochiave di fallback non viene intenzionalmente mai distrutta (è la rete di sicurezza per quando i mittenti hanno certificati datati), quindi un attaccante che ha registrato un tale messaggio potrebbe sempre decifrarlo in seguito.

Ecco perché i mittenti conformi preferiscono sempre la sottochiave rotante: è l'unico percorso per l'eliminazione affidabile. Il fallback viene usato solo quando non è disponibile alcuna sottochiave rotante valida.

Per la massima sicurezza, conserva il materiale segreto della chiave di fallback su un **dispositivo di sicurezza hardware** (come una YubiKey) resistente all'estrazione fisica.

## Riepilogo del modello di minaccia

| Minaccia | Protezione |
|--------|-----------|
| **Il server registra i messaggi cifrati e in seguito compromette il dispositivo** | ✅ I messaggi eliminati sono irrecuperabili — sia il testo in chiaro sia la chiave sono distrutti |
| **L'attaccante compromette il dispositivo durante il periodo di rotazione attivo** | ⚠️ I messaggi del periodo di rotazione corrente potrebbero essere esposti |
| **L'attaccante registra un messaggio cifrato verso la sottochiave di fallback** | ⚠️ Nessuna eliminazione affidabile — la chiave di fallback non viene mai distrutta |
| **Obbligo legale di consegnare le vecchie chiavi** | ✅ Le vecchie chiavi rotanti non esistono davvero — sono state distrutte come programmato |
| **Futuro computer quantistico + messaggi registrati** | ✅ ML-KEM-768 fornisce sicurezza post-quantistica per le copie cifrate |

## Buone pratiche per le implementazioni

1. **Elimina il testo in chiaro quando l'utente elimina un messaggio**: non limitarti a nasconderlo — rimuovilo effettivamente da archiviazione, indici, cache ed eventuali database di ricerca.
2. **Usa la cancellazione sicura della memoria**: quando distruggi materiale di chiave, sovrascrivi la memoria con zeri o dati casuali prima di liberarla.
3. **Elimina da tutti i livelli di archiviazione**: chiavi e testo in chiaro possono essere memorizzati nella cache in RAM, scritti su disco o salvati in un database. Tutte le copie devono essere distrutte.
4. **Considera il journaling del filesystem**: alcuni filesystem (come ext4) conservano copie nel journal dei dati scritti. Usa tecniche di eliminazione sicura adeguate al tuo supporto di archiviazione.
5. **Moduli di sicurezza hardware**: dove possibile, genera e conserva le chiavi a lungo termine (primaria e di fallback) in moduli di sicurezza hardware resistenti all'estrazione fisica.
6. **Verifica eventuali conservazioni indesiderate**: controlla regolarmente che il vecchio materiale di chiave e il testo in chiaro dei messaggi eliminati non restino in backup, log, dump di debug o indici di ricerca.
