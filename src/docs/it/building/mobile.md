---
title: Checklist di sviluppo Mobile
description: Checklist delle funzionalità per i client Android e iOS di Delta Chat — chat, media, gruppi, crittografia e integrazione con il dispositivo.
category: Sviluppo
order: 3
---

<script>
  import Checklist from '$lib/components/Checklist.svelte';
  import { loadChecklist } from '$lib/checklists/load';

  const checklist = loadChecklist('mobile');
</script>

# Checklist di sviluppo Mobile

Checklist delle funzionalità per implementare o effettuare il porting di **client mobile Delta Chat** (Android e iOS). Una casella per ciascuna funzionalità visibile all'utente: lista chat, bolle dei messaggi, invio/risposta, visualizzatore di immagini, gruppi, crittografia, Webxdc, notifiche push ed esperienza utente mobile.

Questa non è una guida ad Android Studio, Xcode o alla pubblicazione sugli store — monitora le **funzionalità essenziali di messaggistica** che i client devono fornire sopra il core condiviso.

Riferimenti: [Funzionalità di Delta Chat](/it/docs/general/features) · [deltachat-android](https://github.com/deltachat/deltachat-android) · [deltachat-ios](https://github.com/deltachat/deltachat-ios)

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
