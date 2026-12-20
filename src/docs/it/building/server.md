---
title: Checklist di sviluppo Relay
description: Checklist delle funzionalità indipendente dal linguaggio per implementare un relay compatibile con Chatmail.
category: Sviluppo
order: 4
---

<script>
  import Checklist from '$lib/components/Checklist.svelte';
  import { loadChecklist } from '$lib/checklists/load';

  const checklist = loadChecklist('server');
</script>

# Checklist di sviluppo Relay

Questa checklist elenca le funzionalità che un relay Chatmail deve fornire — SMTP, IMAP, federazione, registrazione e compatibilità con i client Delta Chat — indipendentemente dal linguaggio di programmazione o dalla codebase. Monitora lo stato dell'implementazione man mano che il punteggio di completamento si aggiorna.

Le specifiche normative dei protocolli si trovano nella libreria [RFC di protocollo](/it/docs/building/rfcs) (copie offline in testo semplice su questo sito).

I progressi sono salvati localmente nel tuo browser.

<Checklist {checklist} />

## Come funziona il punteggio

| Punteggio | Valutazione |
|-----------|-------------|
| 0–25% | Appena iniziato |
| 26–50% | A buon punto |
| 51–75% | Ottimi progressi |
| 76–99% | Quasi pronto |
| 100% | Pronto al rilascio |
