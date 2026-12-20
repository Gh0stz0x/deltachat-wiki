---
title: Suite di test E2E
description: Descrizione dettagliata della suite di test E2E di Delta Chat utilizzata per verificare il comportamento e i protocolli di Madmail.
category: Tecnico
---

# Suite di test E2E di Delta Chat per Madmail

Questo documento descrive la suite di test end-to-end (E2E) per il server Madmail, che utilizza il client RPC di Delta Chat per simulare interazioni reali degli utenti e verificare il comportamento del server.

## Esecuzione dei test

### Test End-to-End
La suite E2E principale utilizza Delta Chat per verificare il comportamento in scenari reali:

```bash
make test
```

Questo comando esegue il test runner tramite `uv`:
`uv run python3 tests/deltachat-test/main.py`

### Test unitari
Per la logica interna in Go, puoi eseguire i test unitari:

```bash
make test-unit
```

### Test E2E selettivi

Puoi eseguire test specifici o tutti i test utilizzando gli argomenti da riga di comando:

```bash
# Esegui tutti i test (predefinito)
uv run python3 tests/deltachat-test/main.py --all

# Esegui test specifici
uv run python3 tests/deltachat-test/main.py --test-1 --test-3
```

## Scenari di test

La suite è composta da diversi scenari situati in `tests/deltachat-test/scenarios/`:

### 1. Creazione dell'account (`test_01_account_creation.py`)
- Crea account di test casuali sui server di posta specificati.
- Utilizza il formato `dclogin` per impostare esplicitamente gli host IMAP/SMTP e aggirare le ricerche DNS.
- Verifica che l'account possa essere configurato correttamente e avviare l'I/O.

### 2. Rifiuto dei messaggi non cifrati (`test_02_unencrypted_rejection.py`)
- Tenta di inviare un'email in chiaro (non cifrata) tramite SMTP.
- Verifica che il server Madmail la rifiuti correttamente con il codice di errore **523 "Encryption Needed"**.
- Garantisce che il server applichi una politica "solo PGP".

### 3. Secure Join (`test_03_secure_join.py`)
- Esegue un handshake Secure Join tra due account.
- Verifica che entrambe le parti diventino "contatti verificati" e stabiliscano un canale sicuro cifrato con PGP.

### 4. Messaggio cifrato P2P
- Invia un messaggio peer-to-peer cifrato tra due account verificati.
- Verifica la corretta consegna e decifratura lato destinatario.

### 5. Creazione di un gruppo e invio di messaggi (`test_05_group_message.py`)
- Crea una nuova chat di gruppo multi-utente.
- Aggiunge un altro contatto verificato al gruppo.
- Verifica che i messaggi di gruppo vengano correttamente distribuiti e ricevuti dai membri.

### 6. Trasferimento file (`test_06_file_transfer.py`)
- Genera un file casuale da 1 MB.
- Invia il file tramite Delta Chat.
- Verifica l'integrità del file ricevuto confrontando il suo **hash SHA256** con l'originale.

### 7. Federazione (`test_07_federation.py`)
- Verifica la messaggistica cross-server tra account su istanze Madmail diverse.
- Verifica la messaggistica sullo stesso server tra due account sulla stessa istanza.
- Assicura che la cifratura PGP e la consegna funzionino correttamente tra server differenti.

### 8. Test assenza di log (`test_08_no_logging.py`)
- Verifica la natura "privacy-first" del server.
- Disabilita automaticamente il logging sui server remoti tramite SSH.
- Invia un grande volume di messaggi (30+) negli scenari P2P, Gruppo e Federazione.
- Controlla `journalctl` per assicurarsi che non vengano generati log (o che siano minimi) durante queste operazioni.
- Riabilita automaticamente il logging al termine del test.

### 9. Trasferimento di file di grandi dimensioni (`test_09_send_bigfile.py`)
- Sottopone a stress test la pipeline SMTP/IMAP con più allegati di grandi dimensioni.
- Verifica che `appendlimit` e `max_message_size` vengano applicati e gestiti correttamente.

### 10. Firma dei binari e aggiornamento (`test_10_upgrade_mechanism.py`)
- Verifica l'integrità del meccanismo di aggiornamento dei binari.
- Testa sia gli aggiornamenti firmati riusciti sia il rifiuto di binari non firmati o manomessi.
- Simula aggiornamenti sia da file locali sia da URL remoti.

### 11. Registrazione JIT (`test_11_jit_registration.py`)
- Verifica la creazione di account "Just-In-Time".
- Un account viene creato automaticamente la prima volta che riceve un'email o quando un utente tenta di accedere, senza registrazione manuale preventiva.

### 12. Test SMTP/IMAP IDLE (`test_12_smtp_imap_idle.py`)
- Verifica la reattività dell'implementazione IMAP IDLE.
- Testa la ricezione di messaggi in tempo reale senza polling.
- Assicura che la consegna SMTP attivi correttamente le notifiche IDLE.

### 14. Eliminazione dei messaggi (`test_14_purge_messages.py`)
- Verifica i comandi amministrativi per l'eliminazione dei dati utente.
- Testa `purge-read` (rimuove i messaggi contrassegnati come letti).
- Testa `purge-all` (svuota completamente la casella di posta di un account).
- Verifica lo spazio di archiviazione recuperato tramite le statistiche lato server.

### 15. Scoperta Iroh (`test_15_iroh_discovery.py`)
- Verifica che il server annunci correttamente l'URL di Iroh Relay tramite IMAP METADATA.
- Assicura che il client possa recuperare e interpretare l'indirizzo del relay per stabilire connessioni P2P.

### 16. WebXDC Realtime P2P (`test_16_webxdc_realtime.py`)
- Verifica la comunicazione P2P end-to-end in tempo reale tra due istanze WebXDC.
- Coordina l'handshake Iroh tramite l'Iroh Relay integrato.
- Verifica che i pacchetti di dati ad alta frequenza vengano consegnati con bassa latenza al di fuori del flusso standard IMAP/SMTP.

## Prerequisiti

- **Ambiente Python**: I test utilizzano `uv` per la gestione delle dipendenze.
- **Delta Chat RPC Server**: Il binario `deltachat-rpc-server` deve essere installato sul sistema.
- **Accesso SSH**: Per test come "No Logging" e per i comandi amministrativi (Purge), il runner richiede l'accesso SSH ai server remoti.
- **LXC (opzionale)**: Se si utilizza il flag `--lxc`, il runner creerà automaticamente container isolati per eseguire i test.

## Risultati e debug

I risultati dei test, inclusi i log lato client e i log raccolti lato server, vengono salvati in una directory con timestamp in `tmp/test_run_YYYYMMDD_HHMMSS/`:

- `client_debug.log`: Log dettagliati dal client RPC di Delta Chat.
- `server1_debug.log` / `server2_debug.log`: Registrazioni da `journalctl` sui server di posta.
- `error.txt`: Contiene i dettagli del traceback in caso di fallimento di un test.
