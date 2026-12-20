---
title: Riferimento autenticazione LDAP
description: Riferimento per il modulo auth.ldap, che abilita l'autenticazione tramite LDAP utilizzando il binding DN in Madmail.
category: Tecnico
---

# LDAP BindDN

maddy supporta l'autenticazione tramite LDAP utilizzando il binding DN. Le password vengono verificate dal server LDAP.

maddy deve conoscere il DN da utilizzare per il binding. Questo può essere ottenuto tramite una ricerca nella directory oppure tramite un template.

Nota che i backend di archiviazione utilizzano convenzionalmente gli indirizzi email; se usi identificatori diversi dagli indirizzi email come nomi utente, dovresti mapparli su indirizzi email al momento della consegna tramite `auth_map` (consulta la pagina di documentazione del backend di archiviazione utilizzato).

`auth.ldap` può essere utilizzato anche come modulo tabella. In questo modo puoi verificare se l'account esiste. Funziona solo se non viene utilizzato il template DN.

```
auth.ldap {
    urls ldap://maddy.test:389

    # Specify initial bind credentials. Not required ('bind off')
    # if DN template is used.
    bind plain "cn=maddy,ou=people,dc=maddy,dc=test" "123456"

    # Specify DN template to skip lookup.
    dn_template "cn={username},ou=people,dc=maddy,dc=test"

    # Specify base_dn and filter to lookup DN.
    base_dn "ou=people,dc=maddy,dc=test"
    filter "(&(objectClass=posixAccount)(uid={username}))"

    tls_client { ... }
    starttls off
    debug off
    connect_timeout 1m
}
```
```
auth.ldap ldap://maddy.test.389 {
    ...
}
```

## Direttive di configurazione

### urls _servers..._

**Obbligatorio.**

URL dei server di directory da utilizzare. Viene utilizzato il primo server disponibile: non viene effettuato bilanciamento del carico.

Gli URL devono utilizzare gli schemi `ldap://`, `ldaps://` o `ldapi://`.

---

### bind `off` | `unauth` | `external` | `plain` _username_ _password_

Predefinito: `off`

Credenziali da utilizzare per il binding iniziale. Obbligatorio se viene utilizzata la ricerca del DN.

`unauth` esegue un bind non autenticato. `external` esegue un binding esterno, utile per le connessioni su socket Unix (`ldapi://`) o per l'autenticazione tramite certificato client TLS (il certificato viene impostato con la direttiva `tls_client`). `plain` esegue un bind semplice utilizzando le credenziali fornite.

---

### dn_template _template_

Template DN da utilizzare per il binding. `{username}` viene sostituito con il nome utente specificato dall'utente.

---

### base_dn _dn_

DN di base da utilizzare per la ricerca.

---

### filter _str_

Filtro di ricerca del DN. `{username}` viene sostituito con il nome utente specificato dall'utente.

Esempio:

```
(&(objectClass=posixAccount)(uid={username}))
```

Esempio (con ActiveDirectory):

```
(&(objectCategory=Person)(memberOf=CN=user-group,OU=example,DC=example,DC=org)(sAMAccountName={username})(!(UserAccountControl:1.2.840.113556.1.4.803:=2)))
```

Esempio:

```
(&(objectClass=Person)(mail={username}))
```

---

### starttls _bool_
Predefinito: `off`

Indica se aggiornare la connessione a TLS tramite STARTTLS.

---

### tls_client

Configurazione avanzata del client TLS. Consulta [Configurazione TLS / Client](/reference/tls/#client) per i dettagli.

---

### connect_timeout _duration_
Predefinito: `1m`

Timeout per la connessione iniziale al server di directory.

---

### request_timeout _duration_
Predefinito: `1m`

Timeout per ciascuna richiesta (binding, ricerca).
