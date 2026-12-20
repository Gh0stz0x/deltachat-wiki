---
title: Integrazione Iroh Relay
description: Come Madmail integra Iroh Relay per comunicazioni P2P ad alte prestazioni in tempo reale su WebXDC.
category: Tecnico
---

# Integrazione di Iroh Relay in Chatmail

Questo documento spiega come funziona l'integrazione di Iroh Relay (precedentemente DERP) in Madmail, coprendo la scoperta tramite IMAP, il server relay integrato e il coordinamento P2P lato client.

## Panoramica

Delta Chat utilizza lo stack di rete Iroh per comunicazioni Peer-to-Peer (P2P) ad alte prestazioni in tempo reale, in particolare per le applicazioni WebXDC. Poiché molti utenti si trovano dietro NAT o firewall che impediscono connessioni dirette, un **Iroh Relay** funge da fallback per instradare il traffico cifrato tra i peer.

Il sistema si compone di tre parti principali:
1.  **Estensione IMAP Metadata**: Fornisce ai client l'URL dell'Iroh Relay locale.
2.  **Iroh Relay integrato**: Un processo sidecar o servizio integrato che inoltra i pacchetti Iroh.
3.  **Chatmail Core**: Gestisce la logica dello swarm P2P, l'adesione ai topic di gossip e l'invio/ricezione di dati in tempo reale.

## Scoperta tramite IMAP

I client Delta Chat scoprono l'Iroh Relay interrogando il server IMAP per metadati specifici.

-   **Funzionalità IMAP**: Il server annuncia la funzionalità `METADATA` (RFC 5464).
-   **Chiave Metadata**: `/shared/vendor/deltachat/irohrelay`
-   **Richiesta**: `GETMETADATA "" /shared/vendor/deltachat/irohrelay`

Il server risponde con l'URL completo del relay, ad esempio: `http://mail.example.org:3340`.

## Iroh Relay integrato

Madmail include una versione specifica di `iroh-relay` (attualmente **v0.35.0** per allinearsi alla versione del core di Delta Chat) come sidecar integrato.

### Supporto dei protocolli
- **iroh-relay-v1**: Il relay implementa il protocollo standard Iroh relay.
- **Upgrade WebSocket**: Le connessioni vengono stabilite tramite HTTP/HTTPS e aggiornate a un protocollo relay basato su WebSocket utilizzando il sottoprotocollo `iroh-relay-v1`.

### Autenticazione
Nell'attuale implementazione di Chatmail/Madmail, il relay è configurato con `access = "everyone"`. Ciò consente a qualsiasi utente Delta Chat sul server di utilizzare il relay per il coordinamento P2P senza configurazioni aggiuntive.

## P2P in tempo reale (WebXDC)

Quando un'applicazione WebXDC richiede una connessione in tempo reale:
1.  Il client recupera l'URL del Relay tramite IMAP.
2.  Il client si connette al Relay e stabilisce una connessione persistente.
3.  Il client annuncia il proprio **Iroh Node ID** agli altri partecipanti tramite messaggi Delta Chat standard (annuncio in tempo reale).
4.  I peer utilizzano i Node ID annunciati e il Relay per stabilire uno swarm di gossip.
5.  I dati vengono inviati in P2P quando possibile, oppure tramite il Relay come fallback.

## Configurazione

Iroh Relay è abilitato per impostazione predefinita nelle nuove installazioni di Madmail. È configurato in `maddy.conf`:

```hcl
endpoint.imap imap {
    # ... altra configurazione ...
    iroh_relay_url http://$(public_ip):3340
}
```

Il relay stesso è gestito come servizio systemd (`iroh-relay.service`) con la sua configurazione in `/etc/maddy/iroh-relay.toml`:

```toml
enable_relay = true
http_bind_addr = "[::]:3340"
enable_stun = false
enable_metrics = false
access = "everyone"
```

> **Nota**: `enable_stun` è in genere impostato su `false` nella configurazione di Iroh Relay se il server fornisce già un servizio TURN/STUN dedicato, per evitare conflitti di porte.

## Test e verifica

Puoi verificare l'integrazione di Iroh utilizzando la suite di test E2E:

- **Test di scoperta**: `uv run python3 tests/deltachat-test/main.py --test-15`
- **Test P2P in tempo reale**: `uv run python3 tests/deltachat-test/main.py --test-16`

I log lato server possono essere ispezionati tramite:
```bash
journalctl -u iroh-relay.service -f
```
