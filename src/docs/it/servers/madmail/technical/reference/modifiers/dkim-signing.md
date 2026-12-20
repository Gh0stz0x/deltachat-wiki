---
title: Riferimento firma DKIM
description: Riferimento per il modulo modify.dkim, che firma i messaggi in uscita utilizzando il protocollo DKIM in Madmail.
category: Tecnico
---

# Firma DKIM

Il modulo `modify.dkim` è un modificatore che firma i messaggi utilizzando il protocollo DKIM (RFC 6376).

Ogni blocco di configurazione specifica un singolo selettore e uno o più domini.

Per ciascun dominio verrà generata o letta una chiave; la chiave da utilizzare per ogni messaggio sarà selezionata in base al mittente della busta SMTP (envelope sender). Fanno eccezione l'indirizzo `postmaster` senza dominio e l'indirizzo nullo, per i quali verrà utilizzata la chiave del primo dominio. Se il dominio nel mittente della busta non corrisponde ad alcuna chiave caricata, il messaggio non verrà firmato.
Inoltre, per ciascun messaggio viene verificato che l'intestazione `From` corrisponda a `MAIL FROM` e all'identità di autorizzazione (il nome utente con cui il mittente ha effettuato l'accesso). Questo comportamento può essere controllato tramite la direttiva `require_sender_match`.

Le chiavi private generate vengono archiviate in formato PKCS#8 non cifrato in `state_directory/dkim_keys` (`/var/lib/maddy/dkim_keys`).
Nella stessa directory vengono generati file `.dns` contenenti la chiave pubblica di ciascun dominio formattata come record DNS.

## Argomenti

`domains` e `selector` possono essere specificati come argomenti, quindi l'uso effettivo di `modify.dkim` può essere abbreviato come segue:

```
modify {
    dkim example.org selector
}
```

## Direttive di configurazione

```
modify.dkim {
    debug no
    domains example.org example.com
    selector default
    key_path dkim-keys/{domain}-{selector}.key
    oversign_fields ...
    sign_fields ...
    header_canon relaxed
    body_canon relaxed
    sig_expiry 120h # 5 days
    hash sha256
    newkey_algo rsa2048
}
```

### debug _boolean_
Predefinito: valore della direttiva globale

Abilita il logging dettagliato.

---

### domains _string-list_
**Obbligatorio**. <br>
Predefinito: non specificato

Domini di gestione amministrativa (ADMD, *ADministrative Management Domains*) che si assumono la responsabilità dei messaggi.

Deve essere specificato come direttiva oppure come argomento.

---

### selector _string_
**Obbligatorio**. <br>
Predefinito: non specificato

Identificatore della chiave utilizzata all'interno dell'ADMD.
Deve essere specificato come direttiva oppure come argomento.

---

### key_path _string_
Predefinito: `dkim_keys/{domain}_{selector}.key`

Percorso della chiave privata. Deve essere in formato PKCS#8 incapsulato in codifica PEM.
Se la chiave non esiste, verrà generata utilizzando l'algoritmo specificato in `newkey_algo`.

I segnaposto `{domain}` e `{selector}` verranno sostituiti con i valori corrispondenti delle direttive `domains` e `selector`.

Inoltre, `modify.dkim` può leggere chiavi in formato PKCS#1 ("RSA PRIVATE KEY") e RFC 5915 ("EC PRIVATE KEY"). Nota tuttavia che le nuove chiavi generate sono sempre in formato PKCS#8.

---

### oversign_fields _list..._
Predefinito: vedi sotto

Campi di intestazione che devono essere firmati `n+1` volte, dove `n` è il numero di volte in cui sono presenti nel messaggio. Questo rende impossibile sostituire il valore di un campo anteponendo un altro campo con lo stesso nome al messaggio.

I campi specificati qui non devono essere specificati anche in `sign_fields`.

Insieme predefinito di campi con oversign:

- Subject
- To
- From
- Date
- MIME-Version
- Content-Type
- Content-Transfer-Encoding
- Reply-To
- Message-Id
- References
- Autocrypt
- Autocrypt-Setup-Message
- Openpgp

---

### sign_fields _list..._
Predefinito: vedi sotto

Campi di intestazione che devono essere firmati `n` volte, dove `n` è il numero di volte in cui sono presenti nel messaggio. Per questi campi, i relay intermedi possono anteporre valori aggiuntivi, ma i valori esistenti non possono essere modificati.

Insieme predefinito di campi firmati:

- List-Id
- List-Help
- List-Unsubscribe
- List-Post
- List-Owner
- List-Archive
- Resent-To
- Resent-Sender
- Resent-Message-Id
- Resent-Date
- Resent-From
- Resent-Cc

---

### header_canon `relaxed` | `simple`
Predefinito: `relaxed`

Algoritmo di canonicalizzazione da utilizzare per i campi di intestazione. Con `relaxed` gli spazi all'interno dei campi possono essere modificati senza invalidare la firma; con `simple` non è consentita alcuna modifica.

---

### body_canon `relaxed` | `simple`
Predefinito: `relaxed`

Algoritmo di canonicalizzazione da utilizzare per il corpo del messaggio. Con `relaxed` gli spazi possono essere modificati senza invalidare la firma; con `simple` non è consentita alcuna modifica.

---

### sig_expiry _duration_
Predefinito: `120h`

Periodo di tempo per cui la firma deve essere considerata valida. Utilizzato principalmente per impedire il reinvio non autorizzato di vecchi messaggi.

---

### hash _hash_
Predefinito: `sha256`

Algoritmo di hash da utilizzare per il calcolo dell'hash del corpo.

Attualmente `sha256` è l'unico algoritmo supportato.

---

### newkey_algo `rsa4096` | `rsa2048` | `ed25519`
Predefinito: `rsa2048`

Algoritmo da utilizzare per generare una nuova chiave.

Attualmente `ed25519` **non** è supportato dalla maggior parte delle piattaforme.

---

### require_sender_match _ids..._
Predefinito: `envelope auth`

Richiede che gli identificatori specificati corrispondano al campo di intestazione `From` e al dominio della chiave; in caso contrario, il messaggio non viene firmato.

Se il campo `From` contiene più indirizzi, il messaggio non verrà firmato a meno che non sia specificato anche `allow_multiple_from`. In quel caso verrà confrontato solo il primo indirizzo.

La corrispondenza non distingue tra maiuscole e minuscole.

Valori validi:

- `off` – Disabilita il controllo, firma sempre.
- `envelope` – Richiede che l'indirizzo `MAIL FROM` corrisponda all'intestazione `From`.
- `auth` – Se l'identità di autorizzazione contiene `@`, richiede che corrisponda esattamente all'intestazione `From`. Altrimenti verifica solo la parte locale (nome utente).

---

### allow_multiple_from _boolean_
Predefinito: `no`

Consente più indirizzi nel campo di intestazione `From` ai fini dei controlli di `require_sender_match`. Verrà comunque verificato solo il primo indirizzo.

---

### sign_subdomains _boolean_
Predefinito: `no`

Firma le email provenienti da sottodomini utilizzando la chiave del dominio principale.

Consente di specificare un solo dominio (è possibile aggirare il limite utilizzando `modify.dkim` più volte).
