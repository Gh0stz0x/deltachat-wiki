---
title: Riferimento Dovecot SASL
description: Riferimento per il modulo auth.dovecot_sasl, che consente a Madmail di utilizzare Dovecot come sorgente di credenziali.
category: Tecnico
---

# Dovecot SASL

Il modulo `auth.dovecot_sasl` implementa il lato client del protocollo di autenticazione di Dovecot, consentendo a maddy di utilizzarlo come sorgente di credenziali.

Attualmente il supporto ai meccanismi SASL è limitato ai meccanismi supportati da maddy, quindi non è possibile ottenere ad esempio SCRAM-MD5 in questo modo.

```
auth.dovecot_sasl {
	endpoint unix://socket_path
}

dovecot_sasl unix://socket_path
```

## Direttive di configurazione

### endpoint _schema://address_
Predefinito: non impostato

Imposta l'indirizzo da utilizzare per contattare il server Dovecot SASL nel formato endpoint standard.

`tcp://10.0.0.1:2222` per TCP, `unix:///var/lib/dovecot/auth.sock` per i socket di dominio Unix.
