---
title: Sicurezza
description: Proprietà di sicurezza, modello di minaccia e protezioni offerte dai certificati Autocrypt v2.
category: autocrypt2
order: 5
---

# Sicurezza

Questa pagina spiega le proprietà di sicurezza di Autocrypt v2, da cosa protegge e quali sono i suoi limiti.

## Obiettivi di sicurezza

Autocrypt v2 è progettato per raggiungere i seguenti obiettivi di sicurezza:

### 1. Crittografia end-to-end

Tutti i messaggi sono cifrati dal mittente al destinatario. Nessuno nel mezzo (né il server email, né il provider internet, né gli stessi sviluppatori di Autocrypt) può leggere il contenuto del messaggio.

### 2. Sicurezza post-quantistica

Autocrypt v2 utilizza **ML-KEM-768+X25519** per la crittografia. Questo approccio ibrido garantisce:

- **Oggi**: X25519 offre una sicurezza classica ampiamente testata e diffusa.
- **Domani**: ML-KEM-768 offre sicurezza contro i computer quantistici.
- **Cintura e bretelle**: anche se uno dei due algoritmi venisse violato, l'altro continuerebbe a proteggere i tuoi messaggi.

### 3. Eliminazione affidabile (Forward Secrecy)

Quando un utente elimina un messaggio, dovrebbe diventare realmente irrecuperabile — anche contro un attaccante che ha registrato la copia cifrata mentre transitava sulla rete e in seguito compromette il dispositivo dell'utente. Grazie alla [rotazione delle chiavi](/autocrypt2/key-rotation) programmata, le vecchie chiavi di crittografia vengono distrutte automaticamente, rendendo le copie cifrate registrate permanentemente illeggibili. Vedi [Eliminazione affidabile](/autocrypt2/reliable-deletion) per i dettagli.

### 4. Nessun vincolo di identità

I certificati Autocrypt v2 non contengono **alcun User ID** — nessun nome, nessun indirizzo email, nessuna informazione personale. Questo riduce al minimo la fuga di informazioni dal certificato stesso.

### 5. Coordinamento minimo

Il sistema è progettato per funzionare con le **email**, che sono asincrone e decentralizzate. Tutte le operazioni crittografiche (inclusa la rotazione delle chiavi) possono avvenire in modo indipendente su ciascun dispositivo senza comunicazione in tempo reale.

## Modello di minaccia

### Da cosa protegge Autocrypt v2

| Minaccia | Protezione |
|--------|-----------|
| **Intercettazione passiva** | ✅ I messaggi sono cifrati end-to-end. Gli osservatori di rete vedono solo dati cifrati. |
| **Compromissione del server** | ✅ Il server email non ha mai accesso alle chiavi segrete. Può vedere solo le buste cifrate dei messaggi. |
| **Futuri attacchi quantistici** | ✅ ML-KEM-768 è progettato per essere sicuro contro i computer quantistici (NIST FIPS 203). |
| **Furto della chiave (messaggi passati)** | ✅ Eliminazione affidabile tramite rotazione delle chiavi. Le vecchie chiavi vengono distrutte; i messaggi eliminati le cui chiavi sono state ruotate sono irrecuperabili. |
| **Minimizzazione dei metadati** | ✅ L'assenza di User ID nel certificato riduce l'esposizione dell'identità. |

### Da cosa NON protegge Autocrypt v2

| Minaccia | Limite |
|--------|-----------|
| **Attacco man-in-the-middle (MITM) attivo** | ⚠️ Autocrypt v2 di per sé non fornisce protezione MITM. Questa deve essere gestita da un passaggio di verifica separato (es. confrontando i fingerprint fuori banda). Delta Chat usa il protocollo **SecureJoin** per questo scopo. |
| **Compromissione del dispositivo (periodo corrente)** | ⚠️ Se un attaccante ha accesso al tuo dispositivo in questo momento, può leggere i messaggi cifrati verso la sottochiave rotante corrente. La forward secrecy protegge solo i messaggi *passati*. |
| **Analisi dei metadati** | ⚠️ Gli header delle email (mittente, destinatario, oggetto, timestamp) non sono cifrati da OpenPGP. Gli osservatori di rete possono vedere chi comunica con chi. |
| **Software malevolo sul dispositivo** | ⚠️ Se il tuo dispositivo contiene malware, questo può leggere i messaggi dopo la decifratura. Ciò esula dall'ambito di qualsiasi protocollo di crittografia. |

## Algoritmi crittografici

Ecco l'elenco completo degli algoritmi crittografici usati in Autocrypt v2:

| Scopo | Algoritmo | Standard |
|---------|-----------|----------|
| **Chiave primaria (firma)** | Ed25519 | RFC 8032 |
| **Sottochiavi di crittografia** | ML-KEM-768+X25519 | NIST FIPS 203 + RFC 7748 |
| **Derivazione delle chiavi (ratchet)** | HKDF-SHA512 | RFC 5869 |
| **Crittografia messaggi** | AES-256-OCB (SEIPDv2) | RFC 9580 |
| **Hash (firme)** | SHA-512 | FIPS 180-4 |
| **Hash (ratchet)** | SHA-512 | FIPS 180-4 |

### Perché questi algoritmi?

- **Ed25519** è l'algoritmo predefinito specificato per la chiave primaria per mantenere più piccoli i certificati. Ed25519 fornisce 128 bit di sicurezza contro gli attacchi classici, un livello ampiamente considerato sufficiente. Le implementazioni di riferimento possono usare Ed448 per margini di sicurezza più elevati.
- **ML-KEM-768** fornisce il livello di sicurezza NIST 3 (equivalente a circa 192 bit classici). ML-KEM-1024 è stato preso in considerazione ma renderebbe i certificati sensibilmente più grandi.
- **X25519** è la funzione Diffie-Hellman su curva ellittica più diffusa. È veloce, a tempo costante e ben analizzata.
- **AES-256-OCB** è una modalità AEAD efficiente che fornisce sia confidenzialità sia integrità. OCB è particolarmente veloce e dispone di una dimostrazione di sicurezza pulita.
- **HKDF-SHA512** è la funzione standard di derivazione delle chiavi definita in RFC 5869, usata qui perché ben consolidata e in grado di fornire una lunghezza di output sufficiente.

## Sicurezza del materiale delle chiavi

### Normalizzazione dello scalare X25519

Quando il ratchet deriva nuovo materiale di chiave X25519, applica lo **scalar clamping** come specificato nella Sezione 5 di RFC 7748:

1. Azzera i tre bit meno significativi del primo byte (garantisce che lo scalare sia un multiplo di 8).
2. Azzera il bit più significativo del byte 32 (garantisce che lo scalare sia minore di 2^255).
3. Imposta a 1 il secondo bit più significativo del byte 32 (garantisce che lo scalare abbia un bit alto fisso).

Questa normalizzazione garantisce che le chiavi X25519 derivate siano valide e sicure, evitando chiavi deboli o canali laterali temporali (timing side-channel).

### Gestione del seed ML-KEM-768

Il componente ML-KEM-768 utilizza un seed di 64 byte. Questo seed viene usato per generare deterministicamente l'intera coppia di chiavi ML-KEM. Il seed è trattato come materiale segreto sensibile e deve essere distrutto insieme al resto del materiale segreto della sottochiave rotante durante la rotazione delle chiavi.

## Firme deterministiche

Autocrypt v2 utilizza **firme di associazione deterministiche** per le sottochiavi rotanti. Ciò significa che:

- Il salt della firma (casualità) è derivato dall'output del ratchet, non da un generatore di numeri casuali.
- A parità di input, viene sempre prodotta la stessa firma.
- Questo consente a tutti i dispositivi di generare certificati identici in modo indipendente.

Il salt della firma di associazione è calcolato come:

```
bssalt = SHA512(ks[0:64])[0:16]
```

dove `ks[0:64]` sono i primi 64 byte dell'output HKDF. Questo fornisce 128 bit di entropia per il salt della firma.

## Trasferimento sicuro delle chiavi segrete

Quando si configura un nuovo dispositivo, l'utente deve trasferire la **Transferable Secret Key (TSK)** sul nuovo dispositivo. La TSK include:

- Il materiale segreto della chiave primaria.
- Il materiale segreto della sottochiave di fallback.
- Il materiale segreto della sottochiave rotante corrente.

Questo trasferimento dovrebbe avvenire in modo sicuro:

- **Su un canale diretto e autenticato** (es. scansionando un codice QR di persona).
- **Cifrato** (se trasmesso su una rete).
- **Non via email** (i server email avrebbero accesso alla TSK non cifrata).

Delta Chat utilizza il **Messaggio di configurazione Autocrypt** (Autocrypt Setup Message) e il protocollo **SecureJoin** per il trasferimento sicuro delle chiavi tra dispositivi.

## Sicurezza della catena di ratchet

Il ratchet offre una **sicurezza unidirezionale**:

- **In avanti**: data la chiave corrente, puoi derivare tutte le chiavi future (è intenzionale, così qualsiasi dispositivo può avanzare nel ratchet).
- **All'indietro**: data una chiave derivata dal ratchet, **non puoi** recuperare le chiavi precedenti. La funzione HKDF è unidirezionale.

Ciò significa che:

- Se un attaccante ottiene accesso al tuo dispositivo al tempo T, può potenzialmente derivare le future sottochiavi rotanti (se possiede anche la chiave primaria per firmare le nuove associazioni). Tuttavia, **non può** recuperare alcuna sottochiave rotante precedente al tempo T.
- Per mitigare il rischio di derivazione in avanti, un dispositivo compromesso dovrebbe attivare un **reset della chiave** — generando una chiave primaria completamente nuova e avviando una nuova catena di ratchet.

## Confronto dei livelli di sicurezza

| Sistema | Post-quantistico | Forward Secrecy | Funziona offline | Nessun coordinamento |
|--------|-------------|----------------|----------------|----------------|
| **Autocrypt v2** | ✅ ML-KEM-768 | ✅ Rotazione ~5-10 giorni | ✅ Sì | ✅ Sì |
| **Signal (Double Ratchet)** | ❌ Solo X25519 | ✅ Per messaggio | ❌ Richiede primo messaggio online | ❌ Richiede coordinamento |
| **PGP (tradizionale)** | ❌ RSA/ECDH | ❌ Nessuna rotazione | ✅ Sì | ✅ Sì |
| **Autocrypt v1** | ❌ RSA/Curve25519 | ❌ Nessuna rotazione | ✅ Sì | ✅ Sì |
