---
title: Politica No Log
description: "Dettagli tecnici su come Madmail applica la propria politica \"No Log\" orientata alla privacy."
category: Tecnico
---

# Politica No Log

## Panoramica
Chatmail è progettato con un forte approccio orientato alla privacy. Questa politica garantisce che nessun log persistente contenente metadati sensibili (indirizzi di mittente/destinatario, timestamp, tentativi di autenticazione) venga archiviato sul server quando la politica è attiva.

## Applicazione tecnica

### Configurazione globale
Il logging può essere disabilitato globalmente in `maddy.conf` usando la direttiva `log`:
```hcl
log off
```
Quando è impostata su `off`, il server utilizza un backend `NopOutput`, che scarta immediatamente tutti gli eventi di log. Non viene creato alcun file di log e nessun output viene inviato a `stderr` o `syslog`.

### Attivazione/disattivazione dinamica del logging
Il logging può essere attivato o disattivato dinamicamente anche tramite il database delle impostazioni. Ciò consente agli amministratori di sopprimere il logging senza riavviare il servizio.

- **Cambio di stato**:
  ```bash
  maddy creds logging off  # Disabilita il logging immediatamente
  maddy creds logging on   # Abilita il logging (richiede il riavvio del servizio per avere pieno effetto)
  ```
- **Backend database**: Lo stato è salvato nella tabella `settings` sotto la chiave `__LOG_DISABLED__`.

### Salvaguardie per la privacy
1.  **Zero persistenza**: Quando il logging è disabilitato, il sistema non apre alcun file handle a scopo di logging.
2.  **Protezione dei metadati**: Impedisce l'accumulo di tracce di audit a lungo termine che potrebbero essere utilizzate per ricostruire i pattern di comunicazione degli utenti.
3.  **Fase di avvio**: Solo gli errori critici di inizializzazione che impediscono l'avvio del server vengono segnalati al journal di sistema (stdout/stderr) durante la fase di boot. Una volta completata l'inizializzazione, entra in vigore la politica "No Log".

## Verifica
Per verificare che non vengano generati log:
- Controlla che `/var/log/maddy/` (o la directory di log configurata) rimanga vuota.
- Esegui `journalctl -u maddy` e conferma che non compaiano nuovi log di eventi dopo il messaggio "Listening for incoming connections...".
