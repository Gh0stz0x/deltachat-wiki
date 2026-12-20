---
title: Riferimento DNSBL
description: Riferimento per il modulo check.dnsbl, che abilita il controllo dell'IP sorgente e dei nomi host rispetto alle DNS-based Blackhole List (DNSBL) in Madmail.
category: Tecnico
---

# Ricerca DNSBL

Il modulo `check.dnsbl` implementa il controllo dell'IP sorgente e dei nomi host rispetto a un insieme di DNS-based Blackhole List (DNSBL).

La sua configurazione consiste in direttive di configurazione del modulo e in un insieme di blocchi che specificano le liste da utilizzare e il tipo di ricerche da eseguire su di esse.

```
check.dnsbl {
    debug no
    check_early no

    quarantine_threshold 1
    reject_threshold 1

    # Esempio di configurazione delle liste.
    dnsbl.example.org {
        client_ipv4 yes
        client_ipv6 no
        ehlo no
        mailfrom no
        score 1
    }
    hsrbl.example.org {
        client_ipv4 no
        client_ipv6 no
        ehlo yes
        mailfrom yes
        score 1
    }
}
```

## Argomenti

Gli argomenti specificano l'elenco delle BL basate su IP da utilizzare.

Le seguenti configurazioni sono equivalenti.

```
check {
    dnsbl dnsbl.example.org dnsbl2.example.org
}
```

```
check {
    dnsbl {
        dnsbl.example.org dnsbl2.example.org {
            client_ipv4 yes
            client_ipv6 no
            ehlo no
            mailfrom no
            score 1
        }
    }
}
```

## Direttive di configurazione

### debug _boolean_
Predefinito: valore della direttiva globale

Abilita il logging dettagliato.

---

### check_early _boolean_
Predefinito: `no`

Controlla le BL prima dell'inizio della consegna della posta e rifiuta silenziosamente i client presenti in blacklist.

Affinché funzioni correttamente, il controllo non deve essere utilizzato in un blocco pipeline source/destination.

In particolare, ciò significa che:

- Non viene effettuato alcun logging per i messaggi rifiutati.
- Non viene intrapresa alcuna azione se viene raggiunta `quarantine_threshold`, si applica solo `reject_threshold`.
- `defer_sender_reject` dalla configurazione SMTP non ha effetto.
- MAIL FROM non viene controllato, anche se specificato.

Se subisci spesso attacchi di spam, è consigliabile abilitare questa impostazione per risparmiare risorse del server.

---

### quarantine_threshold _integer_
Predefinito: `1`

Punteggio DNSBL necessario (uguale o superiore) per mettere in quarantena il messaggio.

---

### reject_threshold _integer_
Predefinito: `9999`

Punteggio DNSBL necessario (uguale o superiore) per rifiutare il messaggio.

## Configurazione delle liste

```
dnsbl.example.org dnsbl.example.com {
    client_ipv4 yes
    client_ipv6 no
    ehlo no
    mailfrom no
    responses 127.0.0.1/24
	score 1
}
```

Il nome della direttiva e gli argomenti specificano la zona DNS effettiva da interrogare durante il controllo della lista. L'utilizzo di più argomenti equivale a specificare la stessa configurazione separatamente per ciascuna lista.

### client_ipv4 _boolean_
Predefinito: `yes`

Indica se controllare l'indirizzo dei client IPv4 rispetto alla lista.

---

### client_ipv6 _boolean_
Predefinito: `yes`

Indica se controllare l'indirizzo dei client IPv6 rispetto alla lista.

---

### ehlo _boolean_
Predefinito: `no`

Indica se controllare il nome host specificato nel comando HELO/EHLO rispetto alla lista.

Funziona correttamente solo con DNSBL basate su dominio.

---

### mailfrom _boolean_
Predefinito: `no`

Indica se controllare la parte di dominio dell'indirizzo MAIL FROM rispetto alla lista.

Funziona correttamente solo con DNSBL basate su dominio.

---

### responses _cidr_ | _ip..._
Predefinito: `127.0.0.1/24`

Reti IP (in notazione CIDR) o indirizzi da consentire nei risultati della ricerca nella lista.
Gli indirizzi che non corrispondono ad alcuna voce in questa direttiva verranno ignorati.

---

### score _integer_
Predefinito: `1`

Valore del punteggio da aggiungere al messaggio se è presente nella lista.

Se la somma dei punteggi delle liste è uguale o superiore a `quarantine_threshold`, il messaggio verrà messo in quarantena.

Se la somma dei punteggi delle liste è uguale o superiore a `rejected_threshold`, il messaggio verrà rifiutato.

È possibile specificare un valore negativo per far agire una lista come whitelist e sovrascrivere i risultati di altre blocklist.
