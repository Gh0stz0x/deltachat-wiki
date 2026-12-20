---
title: Riferimento verifica SPF
description: Riferimento per il modulo check.spf, che verifica se l'IP di un client è autorizzato per il dominio del mittente in Madmail.
category: Tecnico
---

# SPF

`check.spf` è il modulo di controllo che verifica se l'indirizzo IP del client è autorizzato a inviare messaggi per il dominio presente nell'indirizzo MAIL FROM.

Gli stati SPF vengono mappati alle azioni di controllo di maddy nel modo specificato dalle direttive `*_action`. Per impostazione predefinita, un fallimento SPF comporta la messa in quarantena del messaggio, mentre gli errori (sia permanenti sia temporanei) ne causano il rifiuto.
Il campo `Authentication-Results` viene generato indipendentemente dallo stato.

## Sovrascrittura DMARC

Lo standard DMARC raccomanda di non rifiutare la consegna basandosi esclusivamente sulla policy SPF, ma di controllare sempre la policy DMARC e agire in base a essa.

Se `enforce_early` è `no`, il modulo `check.spf` non intraprenderà alcuna azione in caso di fallimento della policy SPF se il dominio mittente possiede un record DMARC con policy `quarantine` o `reject`. Si affiderà invece al supporto DMARC per intraprendere le azioni necessarie utilizzando i risultati SPF come input.

Disabilitare `enforce_early` senza abilitare il supporto DMARC rende le policy SPF inefficaci ed è considerato insicuro.

## Direttive di configurazione

```
check.spf {
    debug no
    enforce_early no
    fail_action quarantine
    softfail_action ignore
    permerr_action reject
    temperr_action reject
}
```

### debug _boolean_
Predefinito: valore della direttiva globale

Abilita il logging dettagliato per `check.spf`.

---

### enforce_early _boolean_
Predefinito: `no`

Prende la decisione sulla policy nella fase MAIL FROM (prima che venga ricevuto il corpo del messaggio).
Ciò rende impossibile applicare la sovrascrittura DMARC (vedi sopra).

---

### none_action `reject` | `quarantine` | `ignore`
Predefinito: `ignore`

Azione da intraprendere quando la policy SPF restituisce un risultato `none`.

Consulta [https://tools.ietf.org/html/rfc7208#section-2.6](https://tools.ietf.org/html/rfc7208#section-2.6) per il significato dei risultati SPF.

---

### neutral_action `reject` | `quarantine` | `ignore`
Predefinito: `ignore`

Azione da intraprendere quando la policy SPF restituisce un risultato `neutral`.

Consulta [https://tools.ietf.org/html/rfc7208#section-2.6](https://tools.ietf.org/html/rfc7208#section-2.6) per il significato dei risultati SPF.

---

### fail_action `reject` | `quarantine` | `ignore`
Predefinito: `quarantine`

Azione da intraprendere quando la policy SPF restituisce un risultato `fail`.

---

### softfail_action `reject` | `quarantine` | `ignore`
Predefinito: `ignore`

Azione da intraprendere quando la policy SPF restituisce un risultato `softfail`.

---

### permerr_action `reject` | `quarantine` | `ignore`
Predefinito: `reject`

Azione da intraprendere quando la policy SPF restituisce un risultato `permerror`.

---

### temperr_action `reject` | `quarantine` | `ignore`
Predefinito: `reject`

Azione da intraprendere quando la policy SPF restituisce un risultato `temperror`.
