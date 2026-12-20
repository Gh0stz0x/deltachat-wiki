---
title: Changelog
description: Documentazione del changelog per webxdc.
category: Specifica
---

# Changelog

## [1.2] - 2024-12-15

### Nuove API

- Modificato `webxdc.selfAddr` per restituire un identificatore per singola app
  che può essere utilizzato nella nuova lista "notify"

- Aggiunto il nuovo attributo `update.notify` per consentire di generare
  una notifica di sistema visibile all'utente per segnalare
  che qualcosa nell'app è cambiato

- Aggiunto il nuovo attributo `update.href` in modo che cliccare sui messaggi informativi
  fornisca un "deep link" all'interno dell'app per facilitare la navigazione

- Aggiunti i nuovi limiti di frequenza `webxdc.sendUpdateMaxInterval` e `webxdc.sendUpdateMaxSize`
  che aiutano le app ad adattarsi alle caratteristiche e ai limiti del trasporto


### Deprecazioni

- `webxdc.sendUpdate` non accetta più un argomento "descr".


### Altre modifiche

- Spostate le funzionalità DOM/JavaScript "supportate" dalle FAQ
  nella sezione della specifica dedicata ai messenger

- Migliorata la formulazione in diversi punti
