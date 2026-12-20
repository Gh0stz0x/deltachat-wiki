---
title: Integrazione server TURN
description: Come Madmail integra un server TURN per le chiamate WebRTC e fornisce la scoperta automatica tramite IMAP.
category: Tecnico
---

# Integrazione del server TURN in Chatmail

Questo documento spiega come funziona l'integrazione del server TURN (Traversal Using Relays around NAT) in Madmail, coprendo la scoperta tramite IMAP, l'autenticazione basata su token e l'implementazione interna del server TURN.

## Panoramica

Delta Chat utilizza WebRTC per le chiamate audio e video. Poiché molti utenti si trovano dietro NAT o firewall, spesso è necessario un server TURN per inoltrare il traffico multimediale. Madmail fornisce un server TURN integrato e un meccanismo di scoperta per i client.

Il sistema si compone di tre parti principali:
1.  **Estensione IMAP Metadata**: Fornisce ai client i dettagli del server TURN e le credenziali temporanee.
2.  **Endpoint TURN**: Un server TURN integrato che convalida le credenziali tramite un segreto condiviso.
3.  **Chatmail Core**: Gestisce la logica lato client per l'analisi delle informazioni del server ICE e la risoluzione dei nomi host.

## Scoperta tramite IMAP

I client Delta Chat scoprono il server TURN interrogando il server IMAP per metadati specifici.

-   **Funzionalità IMAP**: Il server annuncia la funzionalità `METADATA` (RFC 5464).
-   **Chiave Metadata**: `/shared/vendor/deltachat/turn`
-   **Richiesta**: `GETMETADATA "" /shared/vendor/deltachat/turn`

### Generazione delle credenziali temporanee

Quando un client richiede i metadati TURN, il server IMAP genera credenziali temporanee tramite un meccanismo a **segreto condiviso** (Shared Secret):

1.  **Username**: Un timestamp Unix che indica l'orario di scadenza (ad es. `current_time + 24h`).
2.  **Password**: Una firma HMAC-SHA1 dello username, calcolata utilizzando `turn_secret`.
3.  **Formato di output**: `hostname:port:username:password`

Questo consente al server di emettere credenziali valide per un periodo limitato senza memorizzarle in un database.

## Server TURN integrato

Il server TURN è implementato in `internal/endpoint/turn/turn.go` utilizzando la libreria `pion/turn`.

### Flusso di autenticazione

Quando un client si connette al server TURN:
1.  Il client fornisce `username` (timestamp di scadenza) e `password` (firma HMAC).
2.  Il server TURN verifica che il `realm` corrisponda.
3.  Il server TURN ricalcola l'HMAC-SHA1 dello `username` fornito utilizzando la propria copia di `turn_secret`.
4.  Se la firma calcolata corrisponde alla `password` fornita, l'autenticazione ha successo.

### Allocazione del relay
Il server utilizza un `MinimalRelayGenerator` per allocare gli indirizzi di relay. Supporta sia listener **UDP** sia **TCP**. La configurazione `relay_ip` determina l'indirizzo IP che il server TURN indica ai client di utilizzare per il relaying.

## Logica del core client (Rust)

Il core Rust (`chatmail-core/src/calls.rs`) gestisce l'elenco dei server ICE:

-   **Parsing**: Analizza la stringa di metadati ricevuta da IMAP.
-   **Risoluzione**: Risolve i nomi host TURN/STUN in indirizzi IP. Questo è fondamentale per Delta Chat Desktop, che può operare in ambienti in cui la risoluzione DNS è inaffidabile o non disponibile per l'applicazione.
-   **Fallback**: Se i metadati IMAP non forniscono alcun server TURN, utilizza server di fallback predefiniti nel codice (ad es. `turn.delta.chat`).

## Configurazione

In `maddy.conf` (o configurazione equivalente), l'integrazione TURN e TURNS viene configurata come segue:

```hcl
endpoint.imap imap {
    # ... altra configurazione ...
    turn_enable yes
    turn_server turn.example.com
    turn_port 443
    turn_secret "your-shared-secret"
    turn_ttl 86400
    turn_prefer_tls yes  # Annuncia TURNS come predefinito
}

endpoint.turn turn {
    realm example.com
    secret "your-shared-secret"
    relay_ip 1.2.3.4
    
    # TLS opzionale per TURNS
    tls {
        cert /path/to/cert.pem
        key /path/to/key.pem
    }
}
```

### Supporto dei protocolli

-   **TURN**: TURN standard su UDP/TCP (di solito porta 3478).
-   **TURNS**: TURN su TLS (di solito porta 443 o 5349). Per abilitare TURNS, utilizza il prefisso `tls://` negli indirizzi dell'endpoint `turn` e fornisci un blocco `tls`.

I metadati IMAP ora supportano sia la chiave `/shared/vendor/deltachat/turn` sia `/shared/vendor/deltachat/turns` per la scoperta da parte dei client.
