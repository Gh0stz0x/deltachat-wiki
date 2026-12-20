---
title: Riferimento endpoint IMAP
description: Riferimento per l'endpoint imap, che implementa il protocollo IMAP4rev1 in Madmail.
category: Tecnico
---

# Endpoint IMAP4rev1

Il modulo `imap` è un listener che implementa il protocollo IMAP4rev1 e fornisce accesso all'archivio locale dei messaggi specificato dalla direttiva `storage`.

Nella maggior parte dei casi, i moduli di archiviazione locale creano automaticamente gli account quando vi si accede tramite IMAP. Ciò si basa sul provider di autenticazione utilizzato dall'endpoint IMAP per fornire di fatto il controllo degli accessi. C'è però un'avvertenza: questa creazione automatica non avviene durante la consegna dei messaggi in entrata tramite SMTP, poiché non c'è autenticazione che confermi che l'account debba effettivamente essere creato.

## Direttive di configurazione

```
imap tcp://0.0.0.0:143 tls://0.0.0.0:993 {
    tls /etc/ssl/private/cert.pem /etc/ssl/private/pkey.key
    io_debug no
    debug no
    insecure_auth no
    sasl_login no
    auth pam
    storage &local_mailboxes
    auth_map identity
    auth_map_normalize auto
    storage_map identity
    storage_map_normalize auto
}
```

### tls _certificate-path_ _key-path_
Predefinito: valore della direttiva globale

Certificato e chiave TLS da utilizzare. È possibile regolare nel dettaglio altre proprietà TLS specificando un blocco di configurazione e le relative opzioni al suo interno:

```
tls cert.crt key.key {
    protocols tls1.2 tls1.3
}
```

Consulta [Configurazione TLS / Lato server](/reference/tls/#server-side) per i dettagli.

---

### proxy_protocol _trusted ips..._
Predefinito: non abilitato

Abilita l'uso del protocollo HAProxy PROXY. Supporta sia il protocollo v1 che v2.
Se viene fornito un elenco di indirizzi IP o subnet attendibili, verranno considerate attendibili solo le connessioni provenienti da tali indirizzi.

TLS per il canale tra i proxy e maddy può essere configurato utilizzando una direttiva `tls`:
```
proxy_protocol {
    trust 127.0.0.1 ::1 192.168.0.1/24
    tls &proxy_tls
}
```
Nota che la direttiva `tls` di livello principale non viene ereditata qui. Se hai bisogno di TLS sopra il protocollo PROXY, per proteggere l'intestazione del protocollo, devi dichiarare TLS esplicitamente.

---

### io_debug _boolean_
Predefinito: `no`

Scrive tutti i comandi e le risposte su stderr.

---

### io_errors _boolean_
Predefinito: `no`

Registra nei log gli errori di I/O.

---

### debug _boolean_
Predefinito: valore della direttiva globale

Abilita il logging dettagliato.

---

### insecure_auth _boolean_
Predefinito: `no` (`yes` se TLS è disabilitato)

Consente l'autenticazione in chiaro su connessioni non cifrate.

---

### sasl_login _boolean_
Predefinito: `no`

Abilita il supporto per il meccanismo di autenticazione SASL LOGIN utilizzato da alcuni client obsoleti.

---

### auth _module-reference_
**Obbligatorio.**

Utilizza il modulo specificato per l'autenticazione.

---

### storage _module-reference_
**Obbligatorio.**

Utilizza il modulo specificato per l'archiviazione dei messaggi.

---

### storage_map _module-reference_
Predefinito: `identity`

Utilizza la tabella specificata per mappare i nomi utente SASL ai nomi degli account di archiviazione.

Prima della ricerca, il nome utente viene normalizzato utilizzando la funzione definita da `storage_map_normalize`.

Questa direttiva è utile se vuoi che gli utenti `user@example.org` e `user@example.com` condividano lo stesso account di archiviazione chiamato `"user"`. In questo caso, utilizza:

```
    storage_map email_localpart
```

Nota che `storage_map` non influisce sul nome utente passato al provider di autenticazione.

Inoltre non influisce su come viene gestita la consegna dei messaggi; dovresti specificare `delivery_map` nel modulo di archiviazione per definire come mappare gli indirizzi email agli account di archiviazione. Ad esempio:

```
    storage.imapsql local_mailboxes {
        ...
        delivery_map email_localpart # deliver "user@*" to mailbox for "user"
    }
```

---

### storage_map_normalize _function_
Predefinito: `auto`

Uguale a `auth_map_normalize`, ma per `storage_map`.

---

### auth_map_normalize _function_
Predefinito: `auto`

Sovrascrive il valore globale di `auth_map_normalize` per questo endpoint.

Consulta [Configurazione globale](/reference/global-config) per i dettagli.
