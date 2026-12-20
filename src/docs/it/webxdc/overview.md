---
title: App Webxdc
description: "Crea e condividi mini web app che funzionano dentro Delta Chat — private, offline e senza tracciamento."
category: webxdc
---

<script>
  import ToolCard from '$lib/components/ToolCard.svelte';
  import ToolGrid from '$lib/components/ToolGrid.svelte';
</script>

# App Webxdc

Le app Webxdc sono piccole applicazioni web che vengono eseguite direttamente all'interno delle conversazioni di Delta Chat. Vengono condivise come file `.xdc` — semplici archivi ZIP contenenti HTML, CSS e JavaScript. Nessun server, nessun tracciamento, nessun app store.

## Esplora la documentazione

<ToolGrid cols={2}>
  <ToolCard
    title="Primi passi"
    description="Crea la tua prima app webxdc in pochi minuti. Impara le basi di creazione, test e condivisione."
    icon="Rocket"
    href="webxdc/get-started"
  />
  <ToolCard
    title="Specifica API"
    description="Riferimento completo per le API webxdc — sendUpdate, setUpdateListener, sendToChat e altro."
    icon="FileCode"
    href="webxdc/specification/overview"
  />
  <ToolCard
    title="Stato condiviso"
    description="Scopri come sincronizzare i dati tra utenti con i CRDT, gestire i conflitti e usare pattern pratici."
    icon="RefreshCw"
    href="webxdc/shared-state/overview"
  />
  <ToolCard
    title="FAQ"
    description="Domande frequenti su compatibilità, debug, packaging, archiviazione e supporto TypeScript."
    icon="HelpCircle"
    href="webxdc/faq/overview"
  />
</ToolGrid>

## Cosa rende speciale Webxdc?

**Privacy fin dalla progettazione** — Le app Webxdc non hanno alcun accesso alla rete. Non possono contattare server esterni, tracciare gli utenti o far trapelare dati. Tutto rimane all'interno della chat.

**Funziona offline** — Poiché non c'è alcuna dipendenza da server, le app funzionano anche senza connessione a internet una volta ricevute.

**Multipiattaforma** — Le app Webxdc funzionano su ogni client Delta Chat: Android, iOS, Windows, macOS e Linux.

**Facile da condividere** — Basta inviare un file `.xdc` in qualsiasi chat. Il destinatario può aprirlo e usarlo immediatamente.

**Collaborazione in tempo reale** — Usando `sendUpdate` e `setUpdateListener`, le app possono sincronizzare lo stato tra tutti i partecipanti di una chat in tempo reale.

## Esempi

Esiste una raccolta in continua crescita di app webxdc disponibile nel [Webxdc App Store](https://webxdc.org/apps), tra cui:

- 🎮 **Giochi** — Scacchi, Tris, 2048 e altro ancora
- 📊 **Sondaggi** — Crea e vota sondaggi direttamente in chat
- 📝 **Editor** — Appunti collaborativi e liste di cose da fare
- 🗺️ **Mappe** — Condividi e visualizza posizioni
- 📅 **Pianificazione** — Coordina eventi e disponibilità
