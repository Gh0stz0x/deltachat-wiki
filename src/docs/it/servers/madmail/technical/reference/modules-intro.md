---
title: Introduzione ai moduli
category: Riferimento
---

# Introduzione ai moduli

Madmail è composto da molti piccoli componenti chiamati "moduli". Ogni modulo svolge un singolo compito ben definito. I moduli possono essere collegati tra loro in modi arbitrari per ottenere la funzionalità desiderata. Il file di configurazione predefinito definisce un insieme di moduli che insieme implementano un tipico stack di server email.

Per specificare quale modulo deve essere utilizzato da un altro modulo per un determinato scopo, cerca le direttive di configurazione con un argomento di tipo "riferimento a modulo" (*module reference*). Quindi inserisci il nome del modulo come argomento. Facoltativamente, se il modulo richiamato lo richiede, aggiungi ulteriori argomenti dopo il nome. Puoi anche inserire un blocco di configurazione con direttive aggiuntive per specificare la configurazione del modulo.

Ecco alcuni esempi:

```
smtp ... {
    # Deliver messages to the 'dummy' module with the default configuration.
    deliver_to dummy

    # Deliver messages to the 'target.smtp' module with
    # 'tcp://127.0.0.1:1125' argument as a configuration.
    deliver_to smtp tcp://127.0.0.1:1125

    # Deliver messages to the 'queue' module with the specified configuration.
    deliver_to queue {
        target ...
        max_tries 10
    }
}
```

Inoltre, la configurazione di un modulo può essere inserita in un blocco separato con nome al livello principale e richiamata tramite il suo nome ovunque sia necessario.

Ecco un esempio:
```
storage.imapsql local_mailboxes {
    driver sqlite3
    dsn all.db
}

smtp ... {
    deliver_to &local_mailboxes
}
```

È consigliato usare questa sintassi per i moduli "costosi" da inizializzare, come i backend di archiviazione e i provider di autenticazione.

Per la definizione di un blocco di configurazione al livello principale, la sintassi è la seguente:
```
namespace.module_name config_block_name... {
    module_configuration
}
```
Se `config_block_name` viene omesso, coinciderà con `module_name`. È possibile specificare più nomi. Tutti i nomi devono essere univoci.

Nota il prefisso `storage.`. Questo è il nome effettivo del modulo e include il "namespace". È una scorciatoia per rendere i nomi più concisi e può essere omesso quando richiami il modulo nel punto in cui viene utilizzato, poiché può essere dedotto dal contesto (ad esempio, inserire un riferimento a modulo dentro `check{}` significa probabilmente che vuoi qualcosa con prefisso `check.`).

Con questa sintassi non è possibile specificare gli argomenti posizionali usuali del modulo; tuttavia, i moduli forniscono solitamente direttive esplicite per impostare i valori necessari. Ad esempio, `sql sqlite3 all.db` equivale a:
```
storage.imapsql {
    driver sqlite3
    dsn all.db
}
```
