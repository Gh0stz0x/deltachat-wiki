---
title: Checklist di sviluppo Desktop
description: Checklist delle funzionalità per il client desktop di Delta Chat — chat, media, gruppi e crittografia.
category: Sviluppo
order: 2
---

<script>
  import Checklist from '$lib/components/Checklist.svelte';
  import { loadChecklist } from '$lib/checklists/load';

  const checklist = loadChecklist('desktop');
</script>

# Checklist di sviluppo Desktop

Checklist delle funzionalità per implementare o effettuare il porting di un **client desktop Delta Chat** (Electron, Tauri o edizione browser). Le voci sono allineate alla [documentazione UI di deltachat-desktop](https://github.com/deltachat/deltachat-desktop/tree/main/docs/ui) — una casella per ciascuna funzionalità visibile all'utente.

Questa non è una guida a Node.js o al packaging — monitora le **funzionalità essenziali di messaggistica** costruite sopra il core condiviso.

Riferimenti: [Funzionalità di Delta Chat](/it/docs/general/features) · [Indice UI di deltachat-desktop](https://github.com/deltachat/deltachat-desktop/blob/main/docs/ui/README.md)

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
