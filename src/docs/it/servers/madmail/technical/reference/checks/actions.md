---
title: Riferimento azioni dei controlli
description: "Panoramica delle azioni standard che i controlli di Madmail possono intraprendere quando un messaggio viene considerato \"non valido\"."
category: Tecnico
---

# Azioni dei controlli

Quando un modulo di controllo ritiene che un messaggio sia "non valido", intraprende alcune azioni in base alla propria configurazione. La maggior parte dei controlli segue la stessa struttura di configurazione e consente di eseguire le seguenti azioni in caso di fallimento del controllo:

- Non fare nulla (`action ignore`)

Utile per testare l'introduzione di nuovi controlli. I fallimenti dei controlli vengono comunque registrati nei log, ma non hanno alcun effetto sulla consegna del messaggio.

- Rifiuta il messaggio (`action reject`)

Rifiuta il messaggio al momento della connessione. Non viene generato alcun bounce localmente.

- Metti in quarantena il messaggio (`action quarantine`)

Contrassegna il messaggio come 'quarantined'. Se il messaggio viene poi consegnato allo storage locale, il backend di archiviazione può spostare il messaggio nella casella 'Junk'.
Un altro aspetto da tenere a mente è che il modulo 'target.remote' rifiuterà di inviare i messaggi in quarantena.
