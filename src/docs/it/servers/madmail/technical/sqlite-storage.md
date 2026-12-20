---
title: Madmail e SQLite
description: Best practice e dettagli tecnici sull'utilizzo di SQLite come backend di archiviazione per le installazioni di Madmail.
category: Tecnico
---

# maddy e SQLite

SQLite è una scelta perfetta per le piccole installazioni perché non richiede alcuna configurazione aggiuntiva per iniziare. È consigliato nei casi in cui si disponga di meno di 10 account di posta.

**Nota: SQLite richiede il blocco dell'intero DB per la scrittura, il che significa che non è possibile accettare più messaggi in parallelo. Ciò non avviene con gli RDBMS basati su server, dove maddy può accettare più messaggi in parallelo anche per una singola casella di posta.**

## Modalità WAL

maddy forza la modalità di journaling WAL per SQLite. Questo rende le operazioni ragionevolmente veloci e riduce la contesa dei lock, un aspetto importante per un tipico server di posta.

maddy utilizza un intervallo di autocheckpoint WAL aumentato. Ciò significa che, pur mantenendo un elevato throughput in scrittura, maddy dovrà fermarsi brevemente (0,5-1 secondo) ogni volta che vengono scritti 78 MiB nel DB (con la configurazione predefinita sono 15 MiB).

Nota che quando sposti il database devi spostare anche i file di journal WAL (`-wal`) e di memoria condivisa (`-shm`), altrimenti alcune modifiche al DB andranno perse.

## Statistiche del query planner

maddy aggiorna le statistiche del query planner allo spegnimento e ogni 5 ore. Questo fornisce al query planner le informazioni necessarie per accedere al database in modo più efficiente, poiché lo schema go-imap-sql utilizza alcuni cosiddetti "indici di bassa qualità".

## Auto-vacuum

maddy attiva la funzionalità di auto-vacuum di SQLite. Ciò significa che la dimensione del file del database si riduce quando i dati vengono rimossi (rispetto al comportamento predefinito in cui lo spazio rimane inutilizzato).

## Vacuum manuale

L'auto-vacuum può portare alla frammentazione del database e quindi ridurre le prestazioni in lettura. Per eseguire un'operazione di vacuum manuale per ricompattare e deframmentare il file del database, installa l'utility da console SQLite3 ed esegui i seguenti comandi:
```
sqlite3 -cmd 'vacuum' database_file_path_here.db
sqlite3 -cmd 'pragma wal_checkpoint(truncate)' database_file_path_here.db
```

L'operazione richiederà un po' di tempo per essere completata; puoi chiudere l'utility quando compare il prompt `sqlite>`.
