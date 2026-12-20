---
title: Riferimento endpoint SMTP/LMTP/Submission
description: Riferimento per i moduli smtp, submission e lmtp, che implementano i protocolli di trasferimento e invio della posta in Madmail.
category: Tecnico
---

# Endpoint SMTP/LMTP/Submission

Il modulo `smtp` è un listener che implementa il protocollo ESMTP con autenticazione opzionale e supporto LMTP e Submission. I messaggi in entrata vengono elaborati secondo le regole della pipeline (spiegate nella sezione dedicata alla pipeline dei messaggi).

```
smtp tcp://0.0.0.0:25 {
    hostname example.org
    tls /etc/ssl/private/cert.pem /etc/ssl/private/pkey.key
    io_debug no
    debug no
    insecure_auth no
    sasl_login no
    read_timeout 10m
    write_timeout 1m
    max_message_size 32M
    max_header_size 1M
    auth pam
    defer_sender_reject yes
    dmarc yes
    smtp_max_line_length 4000
    limits {
        endpoint rate 10
        endpoint concurrency 500
    }

    # Example pipeline ocnfiguration.
    destination example.org {
        deliver_to &local_mailboxes
    }
    default_destination {
        reject
    }
}
```

## Direttive di configurazione

### hostname _string_
Predefinito: valore della direttiva globale

Nome del server da utilizzare nel banner SMTP.

```
220 example.org ESMTP Service Ready
```

---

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

---

### io_debug _boolean_
Predefinito: `no`

Scrive tutti i comandi e le risposte su stderr.

---

### debug _boolean_
Predefinito: valore della direttiva globale

Abilita il logging dettagliato.

---

### insecure_auth _boolean_
Predefinito: `no` (`yes` se TLS è disabilitato)

Consente l'autenticazione in chiaro su connessioni non cifrate. Sconsigliato!

---

### sasl_login _boolean_
Predefinito: `no`

Abilita il supporto per il meccanismo di autenticazione SASL LOGIN utilizzato da alcuni client obsoleti.

---

### read_timeout _duration_
Predefinito: `10m`

Timeout di lettura I/O.

---

### write_timeout _duration_
Predefinito: `1m`

Timeout di scrittura I/O.

---

### max_message_size _size_
Predefinito: `32M`

Limita la dimensione dei messaggi in entrata a `size`.

---

### max_header_size _size_
Predefinito: `1M`

Limita la dimensione delle intestazioni dei messaggi in entrata a `size`.

---

### auth _module-reference_
Predefinito: non specificato

Utilizza il modulo specificato per l'autenticazione.

---

### defer_sender_reject _boolean_
Predefinito: `yes`

Applica i controlli basati sul mittente e la logica di instradamento quando viene ricevuto il primo comando `RCPT TO`. Ciò consente a maddy di registrare nei log l'indirizzo del destinatario del messaggio rifiutato e migliora anche l'interoperabilità con client (implementati in modo non corretto) che non si aspettano un errore all'inizio della sessione.

---

### max_logged_rcpt_errors _integer_
Predefinito: `5`

Numero massimo di errori in fase `RCPT` da registrare nei log. Gli errori successivi verranno gestiti silenziosamente. Questo serve a prevenire il flooding dei log durante attacchi a dizionario sugli indirizzi email (address probing).

---

### max_received _integer_
Predefinito: `50`

Numero massimo di campi `Received` nell'intestazione del messaggio. Se il messaggio in entrata contiene più campi di questo limite, verrà rifiutato con l'errore permanente 5.4.6 ("Routing loop detected").

---

### buffer `ram`<br>buffer `fs` _path_ <br>buffer `auto` _max-size_ _path_
Predefinito: `auto 1M StateDirectory/buffer`

Archiviazione temporanea da utilizzare per il corpo dei messaggi accettati.

- `ram` – Archivia il corpo in RAM.
- `fs` – Scrive il messaggio sul filesystem e lo rilegge quando necessario.
_path_ può essere omesso e assume come valore predefinito `StateDirectory/buffer`.
- `auto` – Archivia interamente in RAM i corpi dei messaggi più piccoli di `_max_size_`, altrimenti li scrive sul filesystem. _path_ può essere omesso e assume come valore predefinito `StateDirectory/buffer`.

---

### smtp_max_line_length _integer_
Predefinito: `4000`

Lunghezza massima della riga consentita nel flusso di input SMTP. Se il client invia una riga più lunga, la connessione viene chiusa e l'eventuale messaggio viene rifiutato con un errore permanente.

La RFC 5321 raccomanda un limite di 998 byte. I server non sono tenuti a gestire correttamente righe più lunghe, ma alcuni mittenti possono produrle.

A meno che il mittente non utilizzi l'estensione BDAT, questa limitazione si applica anche al corpo del messaggio.

---

### dmarc _boolean_
Predefinito: `yes`

Applica la policy DMARC del mittente. A causa di limitazioni implementative, non è un modulo di tipo check.

**Nota**: La generazione dei report non è attualmente implementata.

**Nota**: DMARC richiede i controlli SPF e DKIM per funzionare correttamente. Senza di essi, il controllo DMARC non verrà eseguito.

---

## Limitazione di frequenza e concorrenza

### limits
Predefinito: nessun limite

Consente di configurare un insieme di restrizioni sul flusso dei messaggi, incluse la concorrenza massima e la frequenza per endpoint, per sorgente e per destinazione.

I limiti vengono specificati come direttive all'interno del blocco:

```
limits {
	all rate 20
	destination concurrency 5
}
```

Limiti supportati:

### _scope_ rate _burst_ _period_

Limite di frequenza (rate limit). Limita il numero di messaggi elaborati in _period_ a _burst_ messaggi. Se _period_ non è specificato, viene utilizzato 1 secondo.

### _scope_ concurrency _max_
Limite di concorrenza. Limita il numero di messaggi elaborati in parallelo a _max_.

Per ciascuna limitazione supportata, _scope_ determina se deve essere applicata a tutti i messaggi (`all`), per IP del mittente (`ip`), per dominio del mittente (`source`) o per dominio del destinatario (`destination`). Un ambito diverso da `all` indica che la restrizione verrà applicata indipendentemente per ciascun gruppo determinato dall'ambito. Ad esempio, `ip rate 20` significa che lo stesso IP non può inviare più di 20 messaggi al secondo; `destination concurrency 5` significa che non possono essere inviati più di 5 messaggi in parallelo a un singolo dominio.

**Nota**: Al momento l'endpoint SMTP da solo non supporta limiti per destinatario: vengono ignorati (no-op). Se vuoi applicare una restrizione per destinatario sui messaggi in uscita, fallo utilizzando la direttiva `limits` per il modulo `table.remote`.

È possibile condividere i contatori dei limiti tra più endpoint (o altri moduli). Per farlo, definisci un blocco di configurazione di livello principale per il modulo `limits` e richiamalo dove necessario usando la sintassi standard `&`. Ad esempio:

```
limits inbound_limits {
	all rate 20
}

smtp smtp://0.0.0.0:25 {
	limits &inbound_limits
	...
}

submission tls://0.0.0.0:465 {
	limits &inbound_limits
	...
}
```

Utilizzare una restrizione `all rate` in questo modo significa che non possono entrare nel server più di 20 messaggi al secondo attraverso entrambi gli endpoint.

# Modulo Submission (submission)

Il modulo `submission` implementa tutte le funzionalità del modulo `smtp` e aggiunge una pre-elaborazione dei messaggi; inoltre l'autenticazione è sempre obbligatoria.

Il modulo `submission` verifica che gli indirizzi nei campi di intestazione `From`, `Sender`, `To`, `Cc`, `Bcc` e `Reply-To` siano corretti e aggiunge `Message-ID` e `Date` se mancanti.

```
submission tcp://0.0.0.0:587 tls://0.0.0.0:465 {
    # ... same as smtp ...
}
```

# Modulo LMTP (lmtp)

Il modulo `lmtp` implementa tutte le funzionalità del modulo `smtp`, ma utilizza il protocollo LMTP (RFC 2033).

```
lmtp unix://lmtp.sock {
    # ... same as smtp ...
}
```

## Limitazioni dell'implementazione LMTP

- Non può essere utilizzato con TCP.
- La consegna all'archiviazione del modulo `sql` è sempre atomica: o riesce per tutti i destinatari oppure fallisce per tutti.
