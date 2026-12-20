---
title: Struttura del certificato
description: Comprendi la struttura di un certificato OpenPGP Autocrypt v2 — le sue chiavi, sottochiavi e firme.
category: autocrypt2
order: 2
---

# Struttura del certificato

Un certificato Autocrypt v2 è un normale **certificato OpenPGP v6**. È composto da sei pacchetti (blocchi di dati) che lavorano insieme. Questa pagina spiega ciascuna parte e come si collegano tra loro.

## Panoramica

Ecco la struttura di base di un certificato Autocrypt v2:

```
.------------------------------------------------------.
| A. Primary Key (Ed25519)                              |
+-------------------------------------------------------+
|    B. Direct key sig (cert+sign, no expire)           |
| C. Fallback Subkey (ML-KEM-768+X25519)                |
|    D. Subkey binding sig (encrypt, no expire)         |
| E. Rotating Subkey (ML-KEM-768+X25519)                |
|    F. Subkey binding sig (encrypt, expires in max_rd) |
 '------------------------------------------------------'
```

Esaminiamo ogni pacchetto nel dettaglio.

## A. Chiave primaria (Ed25519)

La **chiave primaria** è la chiave di identità del certificato. Utilizza l'algoritmo di firma **Ed25519**.

- **Scopo**: firma e certifica tutte le altre parti del certificato.
- **Tipo**: OpenPGP v6 Public Key Packet.
- **Algoritmo**: Ed25519 (un algoritmo di firma su curva ellittica veloce e ampiamente testato).
- **Scadenza**: **Nessuna** — la chiave primaria non scade.
- **Flag della chiave**: Certify + Sign.

La chiave primaria è l'ancora di fiducia. Quando qualcuno si fida del tuo certificato, si fida di questa chiave. Tutte le sottochiavi e le firme sono vincolate ad essa.

> **Perché Ed25519?** Ed25519 offre chiavi ridotte (solo 32 byte) e firme rapide. È ampiamente supportato ed è stato analizzato a fondo dalla comunità crittografica.

## B. Firma diretta della chiave

La **firma diretta della chiave** (direct key signature) è un'autofirma sulla chiave primaria. Dichiara cosa può fare la chiave e quali algoritmi supporta.

- **Tipo**: Signature Type `0x1f` (Direct Key Signature).
- **Algoritmo di hash**: SHA-512.
- **Flag della chiave**: Certify + Sign (la chiave primaria può firmare e certificare).
- **Funzionalità**: annuncia il supporto per **SEIPDv2** (Symmetrically Encrypted Integrity Protected Data version 2) — il moderno formato di crittografia OpenPGP.
- **AEAD preferito**: AES-256 in modalità OCB.
- **Scadenza**: **Nessuna**.

### Che cos'è SEIPDv2?

SEIPDv2 è il modo moderno con cui OpenPGP cifra i messaggi. Utilizza **AEAD (Authenticated Encryption with Associated Data)**, che fornisce sia confidenzialità sia integrità in un unico passaggio. È più sicuro rispetto al vecchio approccio MDC (Modification Detection Code) usato nelle versioni precedenti di OpenPGP.

## C. Sottochiave di fallback (ML-KEM-768+X25519)

La **sottochiave di fallback** è una chiave di crittografia a lunga durata. Esiste come rete di sicurezza.

- **Scopo**: crittografia quando il mittente possiede una vecchia copia del tuo certificato (senza la sottochiave rotante più recente).
- **Algoritmo**: **ML-KEM-768+X25519** (crittografia ibrida post-quantistica).
- **Scadenza**: **Nessuna** — la sottochiave di fallback non scade.
- **Flag della chiave**: Encrypt Communications + Encrypt Storage.

### Quando viene usata la sottochiave di fallback?

La sottochiave di fallback viene usata solo quando un mittente non riesce a trovare una sottochiave rotante valida (non scaduta) nel tuo certificato. Ciò può accadere se:

- Il mittente possiede una copia molto vecchia del tuo certificato.
- Il software del mittente non supporta la rotazione delle chiavi.
- La rete non è riuscita a recapitare un certificato aggiornato.

Poiché la sottochiave di fallback non scade mai, è sempre possibile cifrare messaggi verso il tuo certificato, anche in queste situazioni.

### Che cos'è ML-KEM-768+X25519?

È un algoritmo di **crittografia ibrida** che combina due sistemi diversi:

| Componente | Tipo | Scopo |
|-----------|------|---------|
| **X25519** | Classico (Elliptic Curve Diffie-Hellman) | Crittografia collaudata, veloce e ampiamente testata. Sicura contro i computer classici. |
| **ML-KEM-768** | Post-quantistico (Module Lattice Key Encapsulation) | Sicuro sia contro i computer classici sia contro quelli quantistici. Basato sull'algoritmo FIPS 203 standardizzato dal NIST. |

Combinando entrambi, Autocrypt v2 rimane sicuro anche se uno dei due algoritmi dovesse rivelare una debolezza. È l'approccio crittografico **"cintura e bretelle"** (belt-and-suspenders).

## D. Firma di associazione della sottochiave di fallback

Questa firma **vincola** la sottochiave di fallback alla chiave primaria. Dimostra che il proprietario della chiave primaria ha creato e approvato questa sottochiave.

- **Tipo**: Subkey Binding Signature (tipo `0x18`).
- **Flag della chiave**: Encrypt Communications + Encrypt Storage.
- **Scadenza**: **Nessuna**.
- **Emittente**: la chiave primaria.

## E. Sottochiave rotante (ML-KEM-768+X25519)

La **sottochiave rotante** è la chiave di crittografia principale che gli altri dovrebbero usare quando ti inviano messaggi. Cambia regolarmente attraverso un processo chiamato **ratcheting**.

- **Scopo**: crittografia a breve termine. Fornisce forward secrecy.
- **Algoritmo**: **ML-KEM-768+X25519** (lo stesso del fallback).
- **Scadenza**: impostata a **max_rd** (la durata massima di rotazione, predefinita: 10 giorni = 864000 secondi).
- **Flag della chiave**: solo Encrypt Communications (non Encrypt Storage).

### Perché solo "Encrypt Communications"?

La sottochiave rotante è contrassegnata solo come "Encrypt Communications", **non** come "Encrypt Storage". Questo è intenzionale:

- **Encrypt Communications** = usa questa chiave per i messaggi inviati in questo momento.
- **Encrypt Storage** = usa questa chiave per i dati archiviati per il futuro.

Poiché la sottochiave rotante verrà distrutta dopo un certo periodo di tempo, non dovrebbe essere usata per l'archiviazione a lungo termine. Solo la sottochiave di fallback ha il flag "Encrypt Storage".

### Come scelgono i mittenti quale chiave usare

Quando qualcuno vuole cifrare un messaggio per te, la sua app email esamina il tuo certificato e sceglie la migliore sottochiave di crittografia:

1. **Prima scelta**: la **sottochiave rotante** non scaduta più recente (Encrypt Communications).
2. **Fallback**: la **sottochiave di fallback** (se non viene trovata alcuna sottochiave rotante valida).

Tutto questo avviene automaticamente — il mittente non ha bisogno di sapere nulla sulla rotazione delle chiavi.

## F. Firma di associazione della sottochiave rotante

Questa firma vincola la sottochiave rotante alla chiave primaria e imposta una data di scadenza.

- **Tipo**: Subkey Binding Signature (tipo `0x18`).
- **Flag della chiave**: solo Encrypt Communications.
- **Scadenza**: **max_rd** (la durata di rotazione).
- **Emittente**: la chiave primaria.

## Cronologia del certificato

Ecco come si evolve il certificato nel tempo:

```
                Time
    max_rd       |
      |       .- +--+--------------------------------------.
      |      |   |  | primary key + fallback subkey created |
      |      |   |  | first rotating subkey created         |
       '-----+   |  | cert generated                        |
             |   |  | cert distribution begins              |
             |   |  +--------------------------------------'
             |   |
  min_rd    .--- +--+-------------------------------------------.
    |      | |   |  | new rotating subkey derived (AC2_Ratchet)  |
    |      | |   |  | new subkey deterministically bound to cert |
     '-----+ |   |  | cert redistribution begins                 |
           | |   |  +-------------------------------------------'
           | |   |
            '-+- +--+-----------------------------------------.
 max_latency |   |  | first rotating subkey expires            |
     |       |   |  | peers drop first subkey from merged cert |
      '------+   |  +-----------------------------------------'
             |   |
              '- +--+------------------------------------------.
                 |  | msgs recv'd+processed from all transports |
                 |  | destroy first rotating secret subkey      |
                 |  +------------------------------------------'
                 v
```

Questa pianificazione garantisce che ci sia sempre una sottochiave rotante valida disponibile. Le vecchie sottochiavi scadono e, dopo un periodo di tolleranza (`max_latency`) per la consegna di messaggi in ritardo, il relativo materiale della chiave segreta viene distrutto da tutti gli UMA.

## Nessun User ID

A differenza di molti certificati OpenPGP tradizionali, i certificati Autocrypt v2 non hanno **alcun User ID** (nessun nome, nessun indirizzo email). Questo è intenzionale:

- **Privacy**: mantenere il certificato privo di informazioni personali riduce la fuga di informazioni.
- **Semplicità**: gli User ID introducono complessità attorno alla certificazione dell'identità (il modello "Web of Trust"), che Autocrypt non utilizza.
- **Identificazione**: il certificato è identificato dal suo **fingerprint** (un hash della chiave primaria), non da un nome o da un indirizzo email.

## Dimensione del certificato

Un certificato Autocrypt v2 in uscita occupa **2938 ottetti** (circa 3 KB) in formato binario. È abbastanza piccolo da poter essere incluso negli header delle email, che è il modo in cui Autocrypt distribuisce i certificati.

Il certificato di un interlocutore dovrebbe essere unito al certificato memorizzato nella cache locale, che potrebbe quindi contenere più sottochiavi rotanti e crescere di conseguenza.

Gran parte delle dimensioni deriva dalle chiavi pubbliche ML-KEM-768, più grandi rispetto alle chiavi classiche. È il compromesso necessario per la sicurezza post-quantistica.
