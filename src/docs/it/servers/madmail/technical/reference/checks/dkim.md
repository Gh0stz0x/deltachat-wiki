---
title: Riferimento verifica DKIM
description: Riferimento per il modulo check.dkim, che esegue la verifica delle firme DKIM sui messaggi in ingresso in Madmail.
category: Tecnico
---

# DKIM

Questo è il modulo di controllo che esegue la verifica delle firme DKIM presenti nei messaggi in ingresso.

## Direttive di configurazione

```
check.dkim {
    debug no
    required_fields From Subject
    allow_body_subset no
    no_sig_action ignore
    broken_sig_action ignore
	fail_open no
}
```

### debug _boolean_
Predefinito: valore della direttiva globale

Registra nei log sia le esecuzioni riuscite sia quelle fallite del controllo, invece di registrare solo quelle fallite.

---

### required_fields _string..._
Predefinito: `From Subject`

Campi di intestazione che devono essere inclusi in ciascuna firma. Se la firma manca di uno qualsiasi dei campi elencati in questa direttiva, verrà considerata non valida.

Nota che `From` deve sempre essere firmato, anche se non è incluso in questa direttiva.

---

### no_sig_action _action_
Predefinito: `ignore` (raccomandato da RFC 6376)

Azione da intraprendere quando viene ricevuto un messaggio privo di qualsiasi firma.

Nota che la policy DMARC del dominio mittente può richiedere una gestione più restrittiva delle firme DKIM mancanti.

---

### broken_sig_action _action_
Predefinito: `ignore` (raccomandato da RFC 6376)

Azione da intraprendere quando non sono presenti firme valide in un messaggio.

Nota che la policy DMARC del dominio mittente può richiedere una gestione più restrittiva delle firme DKIM non valide.

---

### fail_open _boolean_
Predefinito: `no`

Indica se accettare il messaggio qualora si verifichi un errore temporaneo durante la verifica DKIM. Rifiutare il messaggio con un codice 4xx richiederà al mittente di inviarlo nuovamente più tardi nella speranza che il problema venga risolto.
