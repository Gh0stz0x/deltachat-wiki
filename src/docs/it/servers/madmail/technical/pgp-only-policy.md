---
title: Politica email solo PGP
description: Come Madmail impone comunicazioni esclusivamente cifrate tramite PGP/MIME e gestisce gli handshake Secure Join.
category: Tecnico
---

# Politica email solo PGP

Madmail/Chatmail applica una politica "solo PGP" (PGP-Only) per garantire che tutte le comunicazioni siano sicure e private per impostazione predefinita. Questo documento descrive quali richieste email vengono accettate e quali vengono rifiutate dal server.

## Panoramica

Il server convalida ogni messaggio che lo attraversa, sia che venga inviato tramite **SMTP** sia che venga caricato tramite **IMAP APPEND**. La regola predefinita prevede che siano consentiti solo messaggi **PGP/MIME** correttamente cifrati.

## Richieste accettate

Il server accetta i seguenti tipi di messaggi:

### 1. Messaggi cifrati PGP/MIME
I messaggi devono seguire rigorosamente lo standard [RFC 3156](https://tools.ietf.org/html/rfc3156) per la cifratura PGP/MIME:
- **Content-Type**: `multipart/encrypted; protocol="application/pgp-encrypted"`
- **Struttura**:
  - La prima parte deve essere `application/pgp-encrypted` con il contenuto `Version: 1`.
  - La seconda parte deve essere `application/octet-stream` contenente dati OpenPGP validi.

#### L'algoritmo di verifica
Il server esegue un'ispezione approfondita del payload OpenPGP senza decifrarlo:
- **Gestione ASCII armor**: Se è in formato ASCII armored, il server estrae il contenuto Base64 rimuovendo l'intestazione `-----BEGIN PGP MESSAGE-----`, le intestazioni PGP opzionali e il **checksum CRC24** (righe che iniziano con `=`).
- **Formato dei pacchetti**: Sono accettati solo pacchetti in **New Format** (secondo RFC 4880, indicati dai bit `0xC0`).
- **Codifica della lunghezza**: L'algoritmo gestisce correttamente:
  - Codifiche di lunghezza a uno, due e cinque ottetti.
  - **Partial Body Lengths**: Elabora iterativamente le lunghezze parziali (224-254) per calcolare con precisione i confini dei pacchetti.
- **Sequenza dei pacchetti**:
  - Verifica che il payload consista in uno o più pacchetti **PKESK** (Public-Key Encrypted Session Key, Tipo 1) o **SKESK** (Symmetric-Key Encrypted Session Key, Tipo 3).
  - La sequenza **deve** terminare con esattamente un pacchetto **SEIPD** (Symmetrically Encrypted and Integrity Protected Data, Tipo 18).

### 2. Handshake Secure Join
Per consentire agli utenti di stabilire una connessione verificata (avvio della fiducia), le richieste iniziali di Secure Join sono accettate non cifrate:
- **Intestazioni**: Contengono `Secure-Join: vc-request` oppure `Secure-Join: vg-request`.
- **Corpo**: È uguale a `secure-join: vc-request` o `secure-join: vg-request` (senza distinzione tra maiuscole e minuscole).

### 3. Messaggi di sistema automatici (Bounce)
Alcuni messaggi automatici sono consentiti per il corretto funzionamento del sistema:
- **Mittente**: L'envelope from deve essere `mailer-daemon@`.
- **Content-Type**: `multipart/report`.
- **Auto-Submitted**: Deve essere presente e non impostato su `no`.

### 4. Eccezioni in whitelist (Passthrough)
Gli amministratori possono configurare eccezioni specifiche:
- **Mittenti passthrough**: Configurati tramite `passthrough_senders`.
- **Destinatari passthrough**: Configurati tramite `passthrough_recipients` (supporta indirizzi completi o interi domini come `@example.com`).

---

## Richieste rifiutate

Qualsiasi messaggio che non soddisfi i criteri sopra indicati verrà rifiutato:

### 1. Testo in chiaro non cifrato
Le normali email non cifrate vengono rifiutate con il codice di errore **523**.
- **Errore SMTP**: `523 Encryption Needed: Invalid Unencrypted Mail`
- **Errore IMAP**: `Encryption Needed: Invalid Unencrypted Mail`

### 2. Struttura PGP non valida
- Assenza di `Version: 1` nella prima parte di `multipart/encrypted`.
- Tipi di pacchetto imprevisti (ad es. pacchetti di dati letterali in chiaro o firme senza cifratura).
- Codifiche di lunghezza corrotte o Base64 non valido.
- Più di due parti nella struttura MIME.

### 3. Mancata corrispondenza delle intestazioni
Per prevenire lo spoofing:
- L'indirizzo **MIME From** deve corrispondere esattamente all'**Envelope Sender** (MAIL FROM).
- In caso di mancata corrispondenza si ottiene: `554 From header does not match envelope sender`.

### 4. Formato destinatario non valido
Gli indirizzi malformati vengono rifiutati con il codice **554** prima della convalida della cifratura.

## Dettagli di implementazione

La logica di questi controlli è implementata nei seguenti componenti:
- `internal/check/pgp_encryption/`: Il modulo di controllo SMTP.
- `internal/pgp_verify/`: Logica principale di convalida PGP e Secure Join.
- `internal/endpoint/imap/`: Il wrapper IMAP che applica questi controlli sui comandi `APPEND`.
- `internal/endpoint/chatmail/`: L'endpoint di consegna HTTP (MX-Deliv).
