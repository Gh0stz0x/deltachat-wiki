---
title: Riferimento autorizzazione mittente
description: Riferimento per il modulo check.authorize_sender, che garantisce che gli indirizzi mittente appartengano all'utente autenticato.
category: Tecnico
---

# Autorizzazione MAIL FROM e From

Il modulo `check.authorize_sender` verifica che gli indirizzi mittente dell'envelope e delle intestazioni appartengano all'utente autenticato. La titolarità dell'indirizzo è stabilita tramite una tabella che associa ciascun account utente a un indirizzo email che è autorizzato a utilizzare.
Esistono alcuni casi speciali, consulta la descrizione di `user_to_email` qui sotto.

```
check.authorize_sender {
    prepare_email identity
    user_to_email identity
    check_header yes

    unauth_action reject
    no_match_action reject
    malformed_action reject
    err_action reject

    auth_normalize auto
    from_normalize auto
}
```
```
check {
    authorize_sender { ... }
}
```

## Direttive di configurazione

### user_to_email _table_
Predefinito: `identity`

Tabella che associa il nome utente di autorizzazione all'elenco degli indirizzi email mittente che l'utente è autorizzato a utilizzare.

Oltre agli indirizzi email, la tabella può contenere nomi di dominio o la stringa speciale "\*" come valore. Se il valore è un dominio, l'utente sarà autorizzato a utilizzare qualsiasi casella di posta al suo interno come indirizzo mittente.
Se è "\*", l'utente sarà autorizzato a utilizzare qualsiasi indirizzo.

Per impostazione predefinita viene utilizzata `table.identity`, il che significa che il nome utente deve coincidere con l'indirizzo email mittente.

Prima che il nome utente venga cercato nella tabella, gli viene applicato l'algoritmo di normalizzazione definito da `auth_normalize`.

---

### prepare_email _table_
Predefinito: `identity`

Tabella utilizzata per tradurre gli indirizzi email prima che vengano confrontati con i valori di `user_to_email`.

Tipicamente utilizzata per consentire agli utenti di usare i propri alias come indirizzi mittente: in questo caso `prepare_email` traduce gli alias in indirizzi "canonici". È così che viene configurata per impostazione predefinita.

Se la tabella non contiene alcuna mappatura per l'indirizzo mittente utilizzato, questo verrà usato così com'è.

---

### check_header _boolean_
Predefinito: `yes`

Indica se verificare il mittente nell'intestazione oltre a quello nell'envelope.

Il valore del campo `Sender` o `From` deve corrispondere all'identità di autorizzazione.

---

### unauth_action _action_
Predefinito: `reject`

Cosa fare se l'utente non è affatto autenticato.

---

### no_match_action _action_
Predefinito: `reject`

Cosa fare se l'utente non è autorizzato a utilizzare l'indirizzo mittente specificato.

---

### malformed_action _action_
Predefinito: `reject`

Cosa fare se i campi di intestazione `From` o `Sender` contengono valori malformati.

---

### err_action _action_
Predefinito: `reject`

Cosa fare se si verifica un errore durante la ricerca in `prepare_email` o `user_to_email`.

---

### auth_normalize _action_
Predefinito: `auto`

Funzione di normalizzazione da applicare al nome utente di autorizzazione prima di ulteriori elaborazioni.

Opzioni disponibili:

- `auto`                    `precis_casefold_email` per indirizzi email validi, `precis_casefold` altrimenti.
- `precis_casefold_email`   Profilo PRECIS UsernameCaseMapped + formato U-labels per il dominio
- `precis_casefold`         Profilo PRECIS UsernameCaseMapped per l'intera stringa
- `precis_email`            Profilo PRECIS UsernameCasePreserved + formato U-labels per il dominio
- `precis`                  Profilo PRECIS UsernameCasePreserved per l'intera stringa
- `casefold`                Conversione in minuscolo
- `noop`                    Nessuna operazione

I profili PRECIS sono definiti da RFC 8265. In breve, garantiscono che stringhe Unicode dall'aspetto identico vengano confrontate come se fossero uguali. I profili CaseMapped convertono anche le stringhe in minuscolo.

---

### from_normalize _action_
Predefinito: `auto`

Funzione di normalizzazione da applicare agli indirizzi email prima di ulteriori elaborazioni.

Le opzioni disponibili sono le stesse di `auth_normalize`.
