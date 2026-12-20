---
title: Checklist di sviluppo Core
description: Checklist per creare un nuovo core Delta Chat — monitora i progressi passo dopo passo.
category: Sviluppo
order: 1
---

<script>
  import Checklist from '$lib/components/Checklist.svelte';
  import { loadChecklist } from '$lib/checklists/load';

  const checklist = loadChecklist('core');
</script>

# Checklist di sviluppo Core

Questa checklist ti aiuta a creare un nuovo core Delta Chat. Procedi sezione per sezione e monitora i tuoi progressi mentre il punteggio di completamento si aggiorna.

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
