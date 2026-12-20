---
title: ACME (Let's Encrypt)
category: Riferimento
---

# Gestione automatica dei certificati tramite ACME

Madmail supporta l'ottenimento di certificati tramite il protocollo ACME (ad esempio Let's Encrypt).

Per utilizzarlo, crea una configurazione con nome per `tls.loader.acme` e richiamala dagli endpoint:

```
tls.loader.acme local_tls {
    email put-your-email-here@example.org
    agreed # indicate your agreement with Let's Encrypt ToS
    challenge dns-01
}

smtp tcp://127.0.0.1:25 {
    tls &local_tls
    ...
}
```

Puoi anche utilizzare una direttiva globale `tls`:

```
tls {
    loader acme {
        email madmail-acme@example.org
        agreed
        challenge dns-01
    }
}
```

Attualmente l'unica challenge supportata è `dns-01`. Pertanto è necessario configurare un provider DNS:

```
tls.loader.acme local_tls {
    email madmail-acme@example.org
    agreed
    challenge dns-01
    dns PROVIDER_NAME {
        ...
    }
}
```

## Direttive di configurazione

### `debug [boolean]`
Predefinito: valore della direttiva globale.
Abilita il logging di debug per le operazioni ACME.

### `hostname [str]`
**Obbligatorio.**
Nome di dominio per cui emettere il certificato.

### `store_path [path]`
Predefinito: `state_dir/acme`
Percorso in cui archiviare i certificati emessi e i metadati (solo su filesystem).

### `ca [url]`
Predefinito: CA di produzione di Let's Encrypt.
URL della directory ACME.

### `test_ca [url]`
Predefinito: CA di staging di Let's Encrypt.
Utilizzata per i tentativi successivi in caso di errore della CA principale, per evitare i limiti di frequenza (rate limit).

### `override_domain [domain]`
Sovrascrive il dominio per il record TXT nella challenge `dns-01` (per la delega).

### `email [str]`
Email di registrazione dell'account.

### `agreed [boolean]`
Deve essere `true` per indicare l'accettazione dei Termini di servizio della CA.

## Provider DNS

Il supporto per alcuni provider richiede compilazioni personalizzate con il tag `libdns_PROVIDER`.

### Provider comuni

- **Cloudflare**
  ```
  dns cloudflare {
      api_token "..."
  }
  ```
- **DigitalOcean**
  ```
  dns digitalocean {
      api_token "..."
  }
  ```
- **Gandi**
  ```
  dns gandi {
      api_token "token"
  }
  ```
- **Hetzner**
  ```
  dns hetzner {
      api_token "..."
  }
  ```
- **Route53**
  ```
  dns route53 {
      secret_access_key "..."
      access_key_id "..."
  }
  ```

Sono supportati molti altri provider (Namecheap, Vultr, Google Cloud DNS, Alibaba Cloud, ecc.). Consulta [libdns](https://github.com/libdns) per i requisiti di configurazione specifici.
