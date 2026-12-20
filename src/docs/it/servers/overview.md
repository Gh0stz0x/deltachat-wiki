---
title: Server
description: Esplora le diverse opzioni server per Delta Chat — dai relay facili da gestire ai server di posta completi.
category: Server
---

<script>
  import CmrelayLinks from '$lib/components/CmrelayLinks.svelte';
  import ToolCard from '$lib/components/ToolCard.svelte';
  import ToolGrid from '$lib/components/ToolGrid.svelte';
</script>

# Server per Delta Chat

Delta Chat funziona con i normali server email, ma mettiamo a disposizione anche software server specializzati, progettati appositamente per offrire prestazioni di messaggistica, privacy e facilità d'uso.

## Opzioni server principali

<ToolGrid cols={2}>
  <ToolCard
    title="Chatmail Relay"
    description="Un relay email leggero e ultraveloce, progettato appositamente per Delta Chat. Perfetto per community e piccoli gruppi."
    logo="/servers/chatmail.svg"
    href="servers/chatmail/overview"
  />
  <ToolCard
    title="Madmail"
    description="Un server di posta completo a configurazione zero, pensato per semplicità, privacy e prestazioni."
    logo="/servers/madmail.png"
    href="servers/madmail/overview"
  />
</ToolGrid>

<CmrelayLinks />

<ToolGrid cols={1}>
  <ToolCard
    title="Provider email"
    description="Delta Chat funziona con quasi qualsiasi provider email esistente. Scopri come scegliere quello più adatto a te."
    icon="Globe"
    href="servers/providers"
  />
</ToolGrid>

## Perché scegliere un server specializzato?

Sebbene Delta Chat possa usare qualsiasi server email, soluzioni specializzate come Chatmail e Madmail offrono:

- **Prestazioni da messaggistica istantanea** — Ottimizzati per messaggi brevi e frequenti.
- **Privacy** — Nessun log, nessun tracciamento e archiviazione minima dei metadati.
- **Configurazione semplice** — Metti online il tuo server di messaggistica in pochi minuti.
- **Configurazione automatica** — I client Delta Chat possono spesso configurarsi automaticamente con questi server.
