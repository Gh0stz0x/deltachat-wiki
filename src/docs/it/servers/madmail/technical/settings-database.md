---
title: Database delle impostazioni
description: Panoramica tecnica delle tabelle di configurazione dinamica e dell'archiviazione dei metadati di Madmail.
category: Tecnico
---

# Database delle impostazioni di Madmail

Madmail utilizza tabelle SQL dedicate per archiviare la configurazione dinamica e i metadati utente. Ciò consente al server di modificare il proprio comportamento (ad esempio aprire le registrazioni o disabilitare i log) senza richiedere un riavvio o una modifica del file di configurazione.

## Tabella delle impostazioni (`settings`)

La tabella `settings` è un semplice archivio chiave-valore utilizzato per i flag a livello di server. In `maddy.conf`, è in genere configurata tramite la direttiva `settings_table` sia in `auth.pass_table` sia in `storage.imapsql`.

| Chiave | Tipo di valore | Descrizione |
| :--- | :--- | :--- |
| `__REGISTRATION_OPEN__` | Booleano (`true`/`false`) | Controlla se i nuovi account vengono creati automaticamente durante la consegna SMTP o tramite l'endpoint di registrazione chatmail. |
| `__TURN_ENABLED__` | Booleano (`true`/`false`) | Controlla se la funzionalità del server TURN è attiva per gli utenti. |
| `__LOG_DISABLED__` | Booleano (`true`/`false`) | Se impostato su `true`, il server disabilita dinamicamente il logging su standard error/file (utilizza `log.NopOutput`). |

## Tabella delle quote (`quota`)

La tabella `quota` gestisce i limiti di archiviazione per gli utenti e i valori predefiniti globali.

| Nome utente | Descrizione |
| :--- | :--- |
| `__GLOBAL_DEFAULT__` | Una voce speciale che imposta la quota predefinita per tutti gli utenti sul server se non è definita alcuna quota specifica per loro. |
| *[username]* | Archivia il limite `MaxStorage` (in byte) per un utente specifico. |

## Altre tabelle

- **`contacts`**: Archivia i link di condivisione dei contatti Delta Chat (slug, URL, nome).
- **`passwords`**: Archivia le credenziali utente e gli hash delle password.
- **`msgs` / `mboxes` / `users`**: Tabelle IMAP principali gestite dal motore di archiviazione.
