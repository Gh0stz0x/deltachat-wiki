---
title: Specifica di autenticazione
description: Dettagli tecnici della logica di registrazione Just-In-Time (JIT) e autenticazione di Madmail.
category: Tecnico
---

# Specifica di autenticazione di Chatmail

## Panoramica
Chatmail implementa un modello di registrazione "just-in-time" (JIT). A differenza dei server di posta tradizionali che richiedono il provisioning manuale degli account, Chatmail consente la creazione automatica degli account durante il primo tentativo di autenticazione riuscito (IMAP o SMTP Submission).

## Logica di autenticazione
La logica principale risiede nel modulo `auth.pass_table` (`internal/auth/pass_table/table.go`).

### Scenario: Accesso utente (IMAP/SMTP)
1.  **Normalizzazione**: Il nome utente viene normalizzato (case-folding e pulizia) utilizzando PRECIS.
2.  **Ricerca delle credenziali**: Il sistema tenta di trovare l'utente nella tabella `passwords`.
3.  **Logica condizionale**:
    *   **L'utente esiste**: Viene eseguita la verifica standard della password (confronto dell'hash Bcrypt).
    *   **L'utente non esiste**:
        *   Il sistema interroga lo stato della registrazione JIT (`__JIT_REGISTRATION_ENABLED__`).
        *   Se `__JIT_REGISTRATION_ENABLED__` è `true`:
            *   Viene creata immediatamente una nuova voce utente.
            *   Viene calcolato e salvato l'hash della password fornita.
            *   Il tentativo di accesso viene autorizzato.
        *   Se `__JIT_REGISTRATION_ENABLED__` è `false`:
            *   Il tentativo di accesso viene rifiutato con `Invalid Credentials`.

## Dettagli tecnici di implementazione

### Architettura dei moduli
- **Provider di autenticazione**: `internal/auth/pass_table`
- **Backend di archiviazione**: `internal/storage/imapsql`
- **Gestione dei flag**: `internal/table/sql_table`

### Configurazione dinamica (tabella delle impostazioni)
I flag di sistema sono separati dalle credenziali utente per garantire le prestazioni ed evitare conflitti di schema:
- **Nome tabella**: `settings` (o come configurato in `maddy.conf` tramite `settings_table`).
- **Coppia chiave-valore**: `__REGISTRATION_OPEN__` -> `"true"`/`"false"`.
- **Precedenza**: Se la chiave non è presente nella tabella, il sistema ricorre al valore statico `auto_create` definito in `maddy.conf`.

Il flag di registrazione JIT (`__JIT_REGISTRATION_ENABLED__`) controlla la creazione automatica degli account. Se non impostato esplicitamente, assume come valore predefinito quello di `__REGISTRATION_OPEN__`.

### Provisioning della casella di posta
Quando un utente viene registrato automaticamente durante l'accesso, la sua casella IMAP viene creata in modo differito (lazy) al primo accesso o alla prima consegna di posta.
- **Hook di consegna**: `internal/storage/imapsql/delivery.go` verifica anche lo stato della registrazione JIT per determinare se un destinatario inesistente debba essere creato automaticamente durante la consegna della posta in ingresso.

## Registrazione JIT vs registrazione tramite API

Chatmail supporta due modalità principali per la creazione degli account:

1.  **JIT (Just-In-Time)**: Attivata da un tentativo di accesso.
    - **Pro**: Nessun attrito per gli utenti.
    - **Contro**: Può portare ad "address squatting" o alla creazione accidentale di account se la password non corrisponde a una policy prevista.
2.  **Basata su API (`/new`)**: Attivata da una richiesta POST all'endpoint web.
    - **Pro**: Consente al server di controllare la generazione dei nomi utente e garantirne l'univocità prima che il client tenti l'accesso.
    - **Flusso controllato**: Anche se `__JIT_REGISTRATION_ENABLED__` è `false`, l'API `/new` continua a funzionare finché `__REGISTRATION_OPEN__` è `true`. Questo permette agli operatori di disabilitare la creazione automatica al login pur consentendo ai nuovi utenti di registrarsi tramite la pagina web ufficiale.

## CLI di gestione
Lo stato della registrazione può essere modificato senza riavviare il server:
```bash
maddy creds registration open   # Imposta __REGISTRATION_OPEN__ su true
maddy creds registration close  # Imposta __REGISTRATION_OPEN__ su false
```

La registrazione JIT può essere gestita in modo indipendente:
```bash
maddy creds jit enable   # Abilita la creazione automatica degli account
maddy creds jit disable  # Disabilita la creazione automatica degli account
maddy creds jit status   # Mostra lo stato attuale della registrazione JIT
```
