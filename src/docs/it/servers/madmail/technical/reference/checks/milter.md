---
title: Riferimento client Milter
description: Riferimento per il modulo check.milter, che consente l'integrazione di software esterno tramite il protocollo milter di Sendmail in Madmail.
category: Tecnico
---

# Client Milter

Il modulo `milter` implementa un sottoinsieme del protocollo milter di Sendmail che può essere utilizzato per integrare software esterno con maddy.
maddy implementa la versione 6 del protocollo; le versioni precedenti non sono supportate.

Le limitazioni principali dell'implementazione del protocollo in maddy includono:
1. Le modifiche all'indirizzo mittente dell'envelope non sono supportate
2. La rimozione e l'aggiunta di destinatari dell'envelope non sono supportate
3. La rimozione e la sostituzione dei campi di intestazione non sono supportate
4. I campi di intestazione possono essere inseriti solo in cima
5. Milter non riceve alcune "macro" fornite da sendmail.

Le restrizioni 1 e 2 sono intrinseche all'interfaccia dei controlli di maddy e non possono essere rimosse senza modifiche sostanziali. Le restrizioni 3, 4 e 5 sono temporanee e dovute a un'implementazione incompleta.

```
check.milter {
	endpoint <endpoint>
	fail_open false
}

milter <endpoint>
```

## Argomenti

Quando definito inline, il primo argomento specifica l'endpoint tramite cui accedere a milter. Vedi sotto.

## Direttive di configurazione

### endpoint _scheme://path_
Predefinito: non impostato

Specifica l'endpoint del protocollo milter da utilizzare.
L'endpoint è specificato in un formato standard simile a un URL:
`tcp://127.0.0.1:6669` oppure `unix:///var/lib/milter/filter.sock`

---

### fail_open _boolean_
Predefinito: `false`

Controlla il comportamento in caso di errori I/O di milter. Se `false` ("fail closed"), il messaggio viene rifiutato con un codice di errore temporaneo. Se `true` ("fail open"), il controllo viene saltato.
