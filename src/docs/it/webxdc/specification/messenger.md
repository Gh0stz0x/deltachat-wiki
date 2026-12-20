---
title: Messenger
description: Documentazione per i messenger su webxdc.
category: Specifica
---

## Implementazione nei messenger per le app Webxdc

Questa sezione descrive i requisiti e le linee guida per chi implementa un messenger
al fine di aggiungere il supporto che permette agli utenti di eseguire e interagire con le app webxdc.
Le app Webxdc vengono allegate a un messaggio di chat utilizzando il formato del [file contenitore](./format)
e possono essere "avviate" su tutti i dispositivi che ricevono il messaggio di chat.
Ogni messaggio di chat di questo tipo costituisce un'"app webxdc" separata.
Lo stesso file contenitore webxdc condiviso in due messaggi di chat distinti
verrà considerato come due "app webxdc" separate
e le due app non possono comunicare tra loro né sapere l'una dell'altra.

### Vincoli della WebView

Quando si avvia una webview per eseguire un'app webxdc, chi implementa il messenger:

- DEVE servire tutte le risorse dal [file contenitore webxdc](./format)
  all'applicazione webxdc.

- All'apertura iniziale, DEVE aprire l'URL radice della webview con `index.html` aggiunto in coda.
- DEVE implementare le [API JavaScript di Webxdc](api.md)
  e servire di conseguenza un file `webxdc.js`.

- DEVE negare ogni forma di accesso a Internet;
  se non si limita l'accesso a Internet,
  utenti ignari potrebbero eseguire app di terze parti
  che fanno trapelare dati di interazioni private verso terze parti esterne.
  Vedi ["Bringing E2E privacy to the web"](https://delta.chat/en/2023-05-22-webxdc-security),
  che contiene un'analisi approfondita delle garanzie di privacy uniche di webxdc.

- DEVE supportare `localStorage`, `sessionStorage` e `indexedDB`.

- DEVE isolare tutto lo spazio di archiviazione e lo stato di un'app webxdc da qualsiasi altra.

- DEVE supportare gli eventi `visibilitychange`.

- DEVE supportare `window.navigator.language`.

- DEVE supportare `window.location.href`, ma non è possibile specificare o fare assunzioni
  sullo schema di protocollo o sul dominio dell'URL.

- DEVE supportare i link HTML come `<a href="localfile.html">`.

- DEVE supportare i link `mailto`, come `<a href="mailto:addr@example.org?body=...">`.

- DEVE supportare `<meta name="viewport" ...>`, utile soprattutto perché le webview di piattaforme diverse hanno valori predefiniti diversi.

- DEVE supportare `<input type="file">` per consentire l'importazione di file;
  vedi [`sendToChat()`](../specification/sendToChat) per un modo di esportare file.


### Interazioni dell'interfaccia utente nelle chat

- Il testo di `update.info` DOVREBBE essere mostrato nelle chat
  e toccarlo DOVREBBE aprire direttamente l'app webxdc.
  Se è stato impostato `update.href`, l'app webxdc DEVE
  essere avviata con l'URL radice della webview seguito
  dal valore di `update.href`.

- Il testo più recente di `update.document`
  e `update.summary` DOVREBBE essere mostrato all'interno del messaggio webxdc,
  insieme al nome e all'icona.
  DOVREBBE essere mostrata una sola riga di testo e il troncamento è accettabile,
  poiché gli sviluppatori di app webxdc NON DOVREBBERO essere incoraggiati a inviare testi lunghi qui.

- DEVE essere offerto un pulsante "Avvia" che esegue l'app webxdc.
  Nota che non è necessario chiedere il consenso per la "privacy" o i "cookie" perché
  non esiste alcun modo in cui un'app webxdc possa trasferire implicitamente dati dell'utente su Internet.


### Esempi di implementazione nei messenger

- [Delta Chat Android in Java](https://github.com/deltachat/deltachat-android/blob/master/src/org/thoughtcrime/securesms/WebxdcActivity.java)

- [Delta Chat iOS in Swift](https://github.com/deltachat/deltachat-ios/blob/master/deltachat-ios/Controller/WebxdcViewController.swift)

- [Delta Chat Desktop in TypeScript](https://github.com/deltachat/deltachat-desktop/blob/786b7514d69ffb723bbe6e706494852a2641bfcd/src/main/deltachat/webxdc.ts)
