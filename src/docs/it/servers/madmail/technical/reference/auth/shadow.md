---
title: Riferimento autenticazione Shadow
description: Riferimento per il modulo auth.shadow, che abilita l'autenticazione tramite /etc/shadow o un helper setuid in Madmail.
category: Tecnico
---

# /etc/shadow

Il modulo `auth.shadow` implementa l'autenticazione leggendo `/etc/shadow`. In alternativa può essere configurato per utilizzare un eseguibile helper, in modo analogo a `auth.external`.

```
auth.shadow {
    debug no
    use_helper no
}
```

## Direttive di configurazione

### debug _boolean_

Predefinito: `no`

Abilita il logging dettagliato per tutti i moduli. Non ti serve a meno che tu non stia segnalando un bug.

---

### use_helper _boolean_
Predefinito: `no`

Utilizza `LibexecDirectory/maddy-shadow-helper` invece di leggere direttamente `/etc/shadow`.
Devi utilizzarlo se maddy viene eseguito come utente privo di privilegi (ad esempio quando si usano account di sistema).

Devi rendere l'eseguibile `maddy-shadow-helper` setuid; consulta `cmd/maddy-shadow-helper/README.md` nel codice sorgente per i dettagli.

In breve (supponendo che esista il gruppo `maddy`):

```
chown root:maddy /usr/lib/maddy/maddy-shadow-helper
chmod u+xs,g+x,o-x /usr/lib/maddy/maddy-shadow-helper
```
