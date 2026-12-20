---
title: Sintassi di configurazione
category: Riferimento
---

# Sintassi dei file di configurazione

**Nota:** Questo file è un documento tecnico che descrive come Madmail analizza i file di configurazione.

La configurazione è composta da "direttive" delimitate da interruzioni di riga. Ogni direttiva può avere zero o più argomenti.

```
directive0
directive1 arg0 arg1
```

Qualsiasi riga che inizia con `#` viene ignorata. Anche le righe vuote vengono ignorate.

## Virgolette

Le stringhe contenenti spazi devono essere racchiuse tra virgolette doppie affinché vengano interpretate come un singolo argomento.

```
directive0 two arguments
directive1 "one argument"
```

Una stringa racchiusa tra virgolette può contenere interruzioni di riga, che non verranno interpretate come separatori di direttiva.

```
directive0 "one long big
argument for directive0"
```

All'interno dei letterali stringa è possibile effettuare l'escape solo delle virgolette: `\"`

Il backslash può essere usato alla fine di una riga per continuare la direttiva sulla riga successiva.

## Blocchi

Una direttiva può avere diverse sotto-direttive, scritte all'interno di un blocco racchiuso tra parentesi graffe `{}` come segue:
```
directive0 arg0 arg1 {
    subdirective0 arg0 arg1
    subdirective1 etc
}
```

Anche le sotto-direttive possono contenere blocchi.

```
directive0 {
    subdirective0 {
        subdirective2 {
            a
            b
            c
        }
    }
    subdirective1 { }
}
```

Il livello di annidamento è limitato, ma con una configurazione corretta non dovresti mai raggiungere tale limite.

Nella maggior parte dei casi, un blocco vuoto equivale all'assenza di blocco:
```
directive { }
directive2 # same as above
```

## Variabili d'ambiente

È possibile fare riferimento alle variabili d'ambiente nella configurazione usando la sintassi `$VARIABLE` oppure `{env:VARIABLENAME}`.

Le variabili inesistenti vengono espanse come stringhe vuote e non vengono rimosse dall'elenco degli argomenti. Nell'esempio seguente, `directive0` avrà un argomento indipendentemente dal fatto che `VAR` sia definita o meno.

```
directive0 {env:VAR}
```

Il parser è tollerante e un segnaposto di variabile incompleto (ad es. `{env:VAR`) viene lasciato invariato. Le variabili vengono espanse anche all'interno delle virgolette.

## Snippet e importazioni

Puoi riutilizzare blocchi di configurazione definendoli come "snippet". Uno snippet è semplicemente una direttiva con un blocco, dichiarata al livello principale (non dentro altri blocchi) e con il nome della direttiva racchiuso tra parentesi tonde.

```
(snippetname) {
    a
    b
    c
}
```

Lo snippet può poi essere richiamato tramite la meta-direttiva `import`.

```
unrelated0
unrelated1
import snippetname
```

L'esempio precedente verrà espanso nella seguente configurazione:

```
unrelated0
unrelated1
a
b
c
```

L'istruzione `import` può essere usata anche per includere contenuti da altri file. Funziona esattamente come gli snippet, ma usando il percorso del file. Il percorso può essere relativo alla posizione del file di configurazione attualmente in elaborazione oppure assoluto. Se esistono sia uno snippet che un file con lo stesso nome, verrà utilizzato lo snippet.

```
# /etc/maddy/tls.conf
tls long_path_to_certificate long_path_to_private_key

# /etc/maddy/maddy.conf
smtp tcp://0.0.0.0:25 {
    import tls.conf
}
```

```
# Expanded into:
smtp tcp://0.0.0.0:25 {
    tls long_path_to_certificate long_path_to_private_key
}
```

Il file importato può introdurre nuovi snippet che potranno essere richiamati in qualsiasi file di configurazione elaborato.

## Valori di durata

Le direttive che accettano una durata utilizzano il seguente formato: una sequenza di cifre decimali con una parte frazionaria opzionale e un suffisso di unità (lo zero può essere specificato senza suffisso). Se vengono specificati più valori, vengono sommati.

Suffissi di unità validi: `h` (ore), `m` (minuti), `s` (secondi), `ms` (millisecondi).
L'implementazione accetta anche `us` e `ns` per microsecondi e nanosecondi, ma questi valori non sono utili nella pratica.

Esempi:
```
1h
1h 5m
1h5m
0
```

## Valori di dimensione dei dati

Simili ai valori di durata, ma non sono consentite frazioni e i suffissi sono diversi.

Suffissi di unità validi: `G` (gibibyte, 1.024³ byte), `M` (mebibyte, 1.024² byte), `K` (kibibyte, 1.024 byte), `B` o `b` (byte).

Esempi:
```
32M
3M 5K
5b
```

Nota inoltre che, a differenza della sintassi dei valori di durata, quanto segue non è valido:
```
32M5K
```

## Definizioni di indirizzi

La configurazione di Madmail utilizza una sintassi simile a un URL per specificare gli indirizzi di rete.

- `unix://file_path` – Socket di dominio Unix. I percorsi relativi si intendono relativi alla directory di runtime (`/run/maddy`).
- `tcp://ADDRESS:PORT` – Socket TCP/IP.
- `tls://ADDRESS:PORT` – Socket TCP/IP con TLS.

## Modulo Dummy

Modulo no-op (nessuna operazione). Non richiede una configurazione esplicita e può essere richiamato con il nome "dummy". Può fungere da destinazione di consegna o da provider di autenticazione.
Nel secondo caso accetterà qualsiasi credenziale, consentendo a qualsiasi client di autenticarsi con qualunque nome utente e password (usare con cautela!).
