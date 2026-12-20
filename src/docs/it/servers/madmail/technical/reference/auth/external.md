---
title: Riferimento autenticazione esterna
description: Riferimento per il modulo auth.external, che consente a Madmail di utilizzare eseguibili helper esterni per l'autenticazione.
category: Tecnico
---

# Comando di sistema

Il modulo `auth.external` gestisce l'autenticazione tramite un eseguibile helper esterno. Cerca un eseguibile chiamato `maddy-auth-helper` in `$PATH` e in `libexecdir` e lo utilizza per l'autenticazione tramite coppia nome utente/password.

Il protocollo è molto semplice:
Il programma viene avviato per ogni autenticazione. Nome utente e password vengono scritti su stdin, aggiungendo `\n` alla fine. Se l'eseguibile termina con codice di uscita 0, l'autenticazione è considerata riuscita. Se il codice di uscita è 1, l'autenticazione è fallita. Se il codice di uscita è 2, si è verificato un altro errore non correlato. Eventuali informazioni aggiuntive dovrebbero essere scritte su stderr.

```
auth.external {
    helper /usr/bin/ldap-helper
    perdomain no
    domains example.org
}
```

## Direttive di configurazione

### helper _file_path_

**Obbligatorio.** <br>
Percorso dell'eseguibile helper.

---

### perdomain _boolean_
Predefinito: `no`

Non rimuove la parte del dominio dal nome utente durante l'autenticazione e ne richiede la presenza. Può essere utilizzato se vuoi che `user@domain1` e `user@domain2` siano account diversi.

---

### domains _domains..._
Predefinito: non specificato

Domini consentiti nel nome utente durante l'autenticazione.

Ad esempio, se `domains` è impostato su `"domain1 domain2"`, allora `username`, `username@domain1` e `username@domain2` saranno accettati come nomi di login validi oltre al semplice `username`.

Se utilizzato senza `perdomain`, la parte del dominio verrà rimossa dal login prima della verifica con il meccanismo di autenticazione sottostante. Se `perdomain` è impostato, deve essere impostato anche `domains` e la parte del dominio **non verrà** rimossa prima della verifica.
