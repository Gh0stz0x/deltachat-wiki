---
title: Riferimento riscrittura della busta SMTP
description: Riferimento per i moduli replace_sender e replace_rcpt, utilizzati per riscrivere gli indirizzi della busta SMTP in Madmail.
category: Tecnico
---

# Riscrittura di mittente e destinatario della busta

I moduli `replace_sender` e `replace_rcpt` sostituiscono gli indirizzi della busta SMTP (envelope) in base alla mappatura definita dal modulo tabella (maddy-tables(5)). È possibile specificare mappature 1:N, il che permette ad esempio di implementare mailing list.

L'indirizzo viene normalizzato prima della ricerca (il Punycode nella parte del dominio viene decodificato, Unicode viene normalizzato in NFC e l'intera stringa viene sottoposta a case-folding).

Prima viene cercato l'intero indirizzo. Se non esiste alcuna sostituzione, viene cercata separatamente la parte locale dell'indirizzo, che viene sostituita mantenendo intatta la parte del dominio. Le sostituzioni non vengono applicate ricorsivamente, ovvero la ricerca non viene ripetuta sul risultato della sostituzione.

I destinatari non vengono deduplicati dopo l'espansione, quindi un messaggio può essere consegnato più volte a un singolo destinatario. Tuttavia, la destinazione di consegna utilizzata può applicare tale deduplicazione (l'archiviazione `imapsql` lo fa).

Definizione:

```
replace_rcpt <table> [table arguments] {
	[extended table config]
}
replace_sender <table> [table arguments] {
	[extended table config]
}
```

Esempi d'uso:

```
modify {
	replace_rcpt file /etc/maddy/aliases
	replace_rcpt static {
		entry a@example.org b@example.org
		entry c@example.org c1@example.org c2@example.org
	}
	replace_rcpt regexp "(.+)@example.net" "$1@example.org"
	replace_rcpt regexp "(.+)@example.net" "$1@example.org" "$1@example.com"
}
```

Possibile contenuto di `/etc/maddy/aliases` nell'esempio precedente:

```
# Replace 'cat' with any domain to 'dog'.
# E.g. cat@example.net -> dog@example.net
cat: dog

# Replace cat@example.org with cat@example.com.
# Takes priority over the previous line.
cat@example.org: cat@example.com

# Using aliases in multiple lines
cat2: dog
cat2: mouse
cat2@example.org: cat@example.com
cat2@example.org: cat@example.net
# Comma-separated aliases in multiple lines
cat3: dog , mouse
cat3@example.org: cat@example.com , cat@example.net
```
