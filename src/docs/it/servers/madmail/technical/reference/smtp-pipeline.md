---
title: Pipeline SMTP
category: Riferimento
---

# Instradamento dei messaggi SMTP (pipeline)

Una pipeline di messaggi è un insieme di riferimenti a moduli e regole associate che descrivono come gestire i messaggi.

La pipeline è responsabile di:

- Eseguire i filtri sui messaggi (chiamati "check"), ad esempio verifica della firma DKIM, ricerca DNSBL, ecc.
- Eseguire i modificatori di messaggi (ad esempio creazione della firma DKIM).
- Associare ciascun destinatario del messaggio a una o più destinazioni di consegna (*delivery target*).

Una destinazione di consegna è un modulo che esegue l'elaborazione finale (consegna) del messaggio.

## Flusso di gestione dei messaggi

1. Esegue i check referenziati nei blocchi `check` di livello principale (se presenti).
2. Esegue i modificatori referenziati nei blocchi `modify` di livello principale (se presenti).
3. Se sono presenti blocchi `source`, seleziona quello che corrisponde al mittente del messaggio (come specificato in `MAIL FROM`). Se non sono presenti blocchi `source`, l'intera configurazione viene considerata come blocco `default_source`.
4. Esegue i check referenziati nei blocchi `check` all'interno del blocco `source` selezionato (se presenti).
5. Esegue i modificatori referenziati nei blocchi `modify` all'interno del blocco `source` selezionato (se presenti).

**Poi, per ciascun destinatario:**

1. Seleziona il blocco `destination` che corrisponde al destinatario. Se non sono presenti blocchi `destination`, l'intero blocco `source` utilizzato viene interpretato come se fosse un blocco `default_destination`.
2. Esegue i check referenziati nel blocco `check` all'interno del blocco `destination` selezionato (se presenti).
3. Esegue i modificatori referenziati nel blocco `modify` all'interno del blocco `destination` selezionato (se presenti).
4. Se il blocco utilizzato contiene la direttiva `reject`, rifiuta il destinatario con il codice di stato SMTP specificato.
5. Se il blocco utilizzato contiene la direttiva `deliver_to`, passa il messaggio al modulo di destinazione specificato. Solo i destinatari gestiti dal blocco utilizzato sono visibili al modulo di destinazione.

Ogni destinatario viene gestito solo da un singolo blocco `destination`; in caso di regole `destination` sovrapposte, la prima ha la priorità.

```
destination example.org {
    deliver_to targetA
}
destination example.org { # ambiguous and thus not allowed
    deliver_to targetB
}
```

Lo stesso vale per i blocchi `source`: ogni messaggio viene gestito solo da un singolo blocco.

Ogni blocco destinatario dovrebbe contenere almeno una direttiva `deliver_to` o una direttiva `reject`. Se vengono utilizzati blocchi `destination`, dovrebbe essere utilizzato anche un blocco `default_destination` per specificare il comportamento per i destinatari che non corrispondono ad alcuna regola. Lo stesso vale per i blocchi sorgente: se si usa `source`, dovrebbe essere usato anche `default_source`.

La configurazione della pipeline deve specificare esplicitamente il comportamento per ogni possibile combinazione mittente/destinatario.

Le direttive che specificano decisioni finali di gestione (`deliver_to`, `reject`) non possono essere utilizzate allo stesso livello delle regole `source`/`destination`.

## Direttive

### `check { ... }`
**Contesto:** configurazione della pipeline, blocco source, blocco destination

Elenco dei riferimenti ai moduli per i check da eseguire sui messaggi gestiti dal blocco in cui è posizionato `check`.

I check sul corpo del messaggio inseriti nei blocchi destination sono attualmente ignorati. Per come è definito il protocollo SMTP, causerebbero il rifiuto del messaggio per tutti i destinatari, il che di solito non è desiderato in queste configurazioni.

```
check {
    # Reference implicitly defined default configuration for check.
    spf

    # Inline definition of custom config.
    spf {
         permerr_action reject
    }
}
```

### `modify { ... }`
**Contesto:** configurazione della pipeline, blocco source, blocco destination

Elenco dei riferimenti ai moduli per i modificatori da eseguire sui messaggi gestiti dal blocco in cui è posizionato `modify`.

I modificatori elaborano il messaggio e i suoi metadati prima della consegna finale. Ad esempio, un modificatore può sostituire gli indirizzi dei destinatari o aggiungere una firma DKIM.

**Nota:** I modificatori che agiscono sull'indirizzo sorgente possono essere usati solo globalmente o per singolo blocco source; all'interno dei blocchi destination non hanno effetto (no-op).

```
modifiers local_modifiers {
    replace_rcpt file /etc/maddy/aliases
}

# ... somewhere else ...
{
    modify &local_modifiers
}
```

### `reject [code] [enhanced-code] [description]`
**Contesto:** blocco destination

Rifiuta il messaggio con l'errore SMTP specificato. Se gli argomenti vengono omessi, il valore predefinito è "message is rejected due to policy reasons."

```
reject 541 5.4.0 "We don't like example.org, go away"
```

### `deliver_to [target]`
**Contesto:** configurazione della pipeline, blocco source, blocco destination

Consegna il messaggio alla destinazione di consegna referenziata. All'interno di un blocco `destination`, vengono passati solo i destinatari corrispondenti.

### `source_in [table] { ... }`
**Contesto:** configurazione della pipeline

Gestisce i messaggi con mittenti di busta (envelope) presenti nella tabella specificata. Ha precedenza rispetto alle direttive `source`.

### `source [rules...] { ... }`
**Contesto:** configurazione della pipeline

Gestisce i messaggi che corrispondono alle regole sull'indirizzo del mittente. Le regole possono essere un dominio o un indirizzo completo. La corrispondenza non distingue tra maiuscole e minuscole.

```
source example.org {
    deliver_to &local_mailboxes
}
default_source {
    reject 521 5.0.0 "Forbidden"
}
```

### `reroute { ... }`
**Contesto:** pipeline, source, destination

Consente di prendere decisioni di instradamento in base al risultato dei modificatori (ad esempio dopo l'espansione degli alias).

```
destination example.org {
    modify {
        replace_rcpt file /etc/maddy/aliases
    }
    reroute {
        destination example.org {
            deliver_to &local_mailboxes
        }
        default_destination {
            deliver_to &remote_queue
        }
    }
}
```

### `destination_in [table] { ... }`
**Contesto:** pipeline, source

Gestisce i destinatari di busta (envelope) presenti in una tabella. Ha precedenza rispetto alle regole `destination`.

### `destination [rules...] { ... }`
**Contesto:** pipeline, source

Gestisce i destinatari che corrispondono alle regole (dominio o indirizzo completo).

## Snippet riutilizzabili (`msgpipeline`)

La pipeline dei messaggi può essere utilizzata indipendentemente dal modulo SMTP tramite il modulo `msgpipeline`.

```
msgpipeline local_routing {
    destination whatever.com {
        deliver_to dummy
    }
}

# ... somewhere else ...
deliver_to &local_routing
```
