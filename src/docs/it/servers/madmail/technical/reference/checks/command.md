---
title: Riferimento filtro comandi
description: Riferimento per il modulo check.command, che esegue comandi di sistema come parte del processo di convalida dei messaggi in Madmail.
category: Tecnico
---

# Filtro comandi di sistema

Questo modulo esegue un comando di sistema arbitrario durante una fase specificata dell'esecuzione dei controlli.

```
command executable_name arg0 arg1 ... {
	run_on body

	code 1 reject
	code 2 quarantine
}
```

## Argomenti

Gli argomenti del modulo specificano il comando da eseguire. Se il primo argomento non è un percorso assoluto, viene cercato nella directory Libexec (`/usr/lib/maddy` su Linux) e in `$PATH` (in quest'ordine). Nota che non viene eseguita alcuna elaborazione aggiuntiva sugli argomenti; in particolare, il comando viene eseguito direttamente e non tramite la shell di sistema.

Esiste un insieme di stringhe speciali che vengono sostituite con i corrispondenti valori specifici del messaggio:

- `{source_ip}` – Indirizzo IPv4/IPv6 dell'MTA mittente.
- `{source_host}` – Nome host dell'MTA mittente, dal comando HELO/EHLO.
- `{source_rdns}` – Record PTR dell'indirizzo IP dell'MTA mittente.
- `{msg_id}` – Identificatore interno del messaggio. Univoco per ogni consegna.
- `{auth_user}` – Nome utente del client, se autenticato tramite SASL PLAIN.
- `{sender}` – Indirizzo mittente del messaggio, come specificato nel comando SMTP MAIL FROM.
- `{rcpts}` – Elenco degli indirizzi destinatari accettati, incluso quello attualmente gestito.
- `{address}` – Indirizzo attualmente gestito. È un indirizzo destinatario se il comando viene chiamato durante la gestione del comando RCPT TO (`run_on rcpt`) oppure un indirizzo mittente se il comando viene chiamato durante la gestione del comando MAIL FROM (`run_on sender`).

Se il valore non è definito (ad es. `{source_ip}` per un messaggio accettato tramite un socket Unix) o non è disponibile (il comando viene eseguito troppo presto), il segnaposto viene sostituito con una stringa vuota. Nota che non può rimuovere l'argomento: ad esempio `-i {source_ip}` non diventerà semplicemente `-i`, ma `-i ""`.

I segnaposto non definiti non vengono sostituiti.

## Stdout del comando

Lo stdout del comando deve essere vuoto oppure contenere un'intestazione RFC 5322 valida.
Se contiene uno stream di byte che non sembra un'intestazione valida, il messaggio verrà rifiutato con un errore temporaneo.

L'intestazione proveniente dallo stdout verrà **anteposta** all'intestazione del messaggio.

## Direttive di configurazione

### run_on `conn` | `sender` | `rcpt` | `body`
Predefinito: `body`

Quando eseguire il comando. Questa direttiva influisce anche sulle informazioni visibili per il messaggio.

- `conn`<br>
    Eseguito prima che venga gestito l'indirizzo mittente (MAIL FROM).<br>
    **Stdin**: Vuoto <br>
    **Segnaposto disponibili**: `{source_ip}`, `{source_host}`, `{msg_id}`, `{auth_user}`.

- `sender`<br>
    Eseguito durante la gestione dell'indirizzo mittente (MAIL FROM).<br>
    **Stdin**: Vuoto <br>
    **Segnaposto disponibili**: segnaposto di `conn` + `{sender}`, `{address}`.
    Il segnaposto `{address}` contiene l'indirizzo MAIL FROM.

- `rcpt`<br>
    Eseguito durante la gestione dell'indirizzo destinatario (RCPT TO). Il comando viene eseguito una volta per ogni comando RCPT TO, anche se lo stesso destinatario viene specificato più volte.<br>
    **Stdin**: Vuoto <br>
    **Segnaposto disponibili**: segnaposto di `sender` + `{rcpts}`.
    Il segnaposto `{address}` contiene l'indirizzo del destinatario.

- `body`<br>
    Eseguito durante la gestione del corpo del messaggio.<br>
    **Stdin**: Intestazione + corpo del messaggio <br>
    **Segnaposto disponibili**: tutti tranne `{address}`.

---

### code _integer_ ignore <br>code _integer_ quarantine <br>code _integer_ reject _smtp-code_ _smtp-enhanced-code_ _smtp-message_

Questa direttiva specifica la mappatura dal codice di uscita _integer_ del comando all'azione nella pipeline dei messaggi.

Due codici sono definiti implicitamente: il codice di uscita 1 provoca il rifiuto del messaggio con un errore permanente, mentre il codice di uscita 2 mette il messaggio in quarantena. Entrambe le azioni possono essere sovrascritte utilizzando la direttiva `code`.
