---
title: Integrazione con Dovecot
description: Come integrare Madmail con Dovecot per prestazioni migliori o funzionalità IMAP avanzate.
category: Tecnica
---

# Dovecot

Il server IMAP integrato in `maddy` potrebbe non soddisfare le tue esigenze in termini di prestazioni, affidabilità o altre funzionalità. Per questo motivo è possibile integrarlo con qualsiasi server IMAP esterno che implementi i protocolli necessari. Ecco come fare con Dovecot.

1. Rimuovi l'endpoint `imap` e i blocchi esistenti `local_authdb` e `local_mailboxes`.

2. Configura Dovecot per fornire un endpoint LMTP.

Ecco uno snippet di configurazione di esempio:
```
# /etc/dovecot/dovecot.conf
protocols = imap lmtp

# /etc/dovecot/conf.d/10-master.conf
service lmtp {
 unix_listener lmtp-maddy {
   mode = 0600
   user = maddy
  }
}
```

Aggiungi il blocco `local_mailboxes` alla configurazione di `maddy` usando il modulo `target.lmtp`:
```
target.lmtp local_mailboxes {
    targets unix:///var/run/dovecot/lmtp-maddy
}
```

### Autenticazione

Oltre al servizio MTA, `maddy` fornisce anche il servizio Submission, ma ha bisogno dei dati del provider di autenticazione per funzionare correttamente; `maddy` può utilizzare il protocollo di autenticazione Dovecot SASL a questo scopo.

Devi aggiungere quanto segue nel file `10-master.conf` di Dovecot:
```
service auth {
  unix_listener auth-maddy-client {
    mode = 0660
    user = maddy
  }
}
```

Quindi configura semplicemente il modulo `dovecot_sasl` per `submission`:
```
submission ... {
    auth dovecot_sasl unix:///var/run/dovecot/auth-maddy-client
    ... other configuration ...
}
```

## Altri server IMAP

L'integrazione con altri server IMAP potrebbe risultare più complessa perché non esiste un protocollo standard per la delega dell'autenticazione. Potresti dover configurare il server IMAP affinché implementi la funzionalità MSA inoltrando i messaggi a `maddy` per la consegna in uscita. Ciò potrebbe richiedere ulteriori modifiche alla configurazione lato `maddy`, poiché per impostazione predefinita non consente il relay sulla porta 25 nemmeno per gli indirizzi localhost. Il modo più semplice è creare un altro endpoint SMTP su una porta dedicata (probabilmente la porta Submission):
```
smtp tcp://127.0.0.1:587 {
    deliver_to &remote_queue
}
```
E configurare il servizio Submission del server IMAP affinché inoltri lì i messaggi in uscita.

A seconda di come è implementato il servizio Submission, potresti anche dover instradare nuovamente i messaggi destinati ai domini locali verso di esso tramite LMTP:
```
smtp tcp://127.0.0.1:587 {
    destination postmaster $(local_domains) {
        deliver_to &local_routing
    }
    default_destination {
        deliver_to &remote_queue
    }
}
```
