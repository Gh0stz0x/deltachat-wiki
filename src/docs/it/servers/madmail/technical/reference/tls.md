---
title: Configurazione TLS
category: Riferimento
---

# Configurazione TLS

## Lato server

I certificati TLS vengono ottenuti tramite moduli chiamati "certificate loader". Gli argomenti della direttiva `tls` specificano il nome del loader da utilizzare e i relativi argomenti.

```
tls file cert.pem key.pem {
    protocols tls1.2 tls1.3
    curves X25519
    ciphers ...
}

tls {
    loader file cert.pem key.pem {
        # Options for loader go here.
    }
    protocols tls1.2 tls1.3
    curves X25519
    ciphers ...
}
```

### Certificate loader disponibili

- `file` – Accetta coppie di argomenti che specificano prima il certificato e poi la chiave. Ad es. `tls file certA.pem keyA.pem certB.pem keyB.pem`. Se vengono elencati più certificati, verrà utilizzato SNI.
- `acme` – Ottiene automaticamente un certificato tramite il protocollo ACME (Let's Encrypt).
- `off` – Disabilita esplicitamente TLS per gli endpoint.

## Configurazione TLS avanzata

**Nota:** Madmail utilizza impostazioni predefinite sicure e l'handshake TLS è resistente agli attacchi attivi di downgrade. Nella maggior parte dei casi non è necessario modificare nulla.

### `protocols [min-version] [max-version]`
Predefinito: `tls1.0 tls1.3`

Versione TLS minima/massima accettata. Se viene specificato un solo valore, sarà l'unica versione utilizzabile. Valori validi: `tls1.0`, `tls1.1`, `tls1.2`, `tls1.3`.

### `ciphers [ciphers...]`
Predefinito: insieme di cifrari sicuri definito da Go.

Elenco delle suite di cifratura supportate, in ordine di preferenza. Non utilizzato con TLS 1.3.

### `curves [curves...]`
Predefinito: curve definite da Go.

Le curve ellittiche utilizzate in un handshake ECDHE. Valori validi: `p256`, `p384`, `p521`, `X25519`.

## Configurazione lato client

La direttiva `tls_client` consente di personalizzare il comportamento del client TLS per le connessioni in uscita.

```
tls_client {
    protocols tls1.2 tls1.3
    ciphers ...
    curves X25519
    root_ca /etc/ssl/cert.pem

    cert /etc/ssl/private/madmail-client.pem
    key /etc/ssl/private/madmail-client.pem
}
```

### `protocols [min-version] [max-version]`
Predefinito: `tls1.0 tls1.3`

### `root_ca [paths...]`
Predefinito: pool CA di sistema.

Elenco di file con certificati CA in formato PEM da utilizzare durante la verifica dei certificati del server.

### `cert [path]` e `key [path]`
Predefinito: non specificato.

Presenta il certificato specificato quando un server richiede un certificato client.
