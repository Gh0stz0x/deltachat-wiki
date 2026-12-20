---
title: Implementazioni di riferimento
description: Esplora le implementazioni di riferimento in Rust e Python per creare e gestire certificati Autocrypt v2.
category: autocrypt2
order: 7
---

# Implementazioni di riferimento

Autocrypt v2 dispone di implementazioni di riferimento in **Rust** e **Python**. Queste implementazioni mostrano come creare certificati, eseguire la rotazione delle chiavi e generare vettori di test.

## Implementazione Rust

L'implementazione Rust è il riferimento principale. Fornisce una libreria completa per creare e gestire certificati Autocrypt v2.

### Struttura

Il codice Rust è organizzato in questi moduli:

| Modulo | Scopo |
|--------|---------|
| `certificate.rs` | Creazione di certificati, generazione di sottochiavi, firme di associazione |
| `ratchet.rs` | La funzione AC2_Ratchet, derivazione delle chiavi HKDF, normalizzazione X25519 |
| `params.rs` | Parametri di configurazione (periodo di rotazione, data di creazione, materiale della chiave) |
| `main.rs` | Strumento CLI per generare certificati ed eseguire il ratcheting |
| `lib.rs` | API pubblica che riesporta tutte le funzioni |

### Funzioni principali

#### `create_autocrypt_v2_cert()`

Crea un nuovo certificato Autocrypt v2 con:
- Una chiave primaria Ed25519 (l'implementazione di riferimento Rust utilizza Ed448 per margini di sicurezza più elevati).
- Una sottochiave di fallback ML-KEM-768+X25519 (senza scadenza).
- Una sottochiave rotante ML-KEM-768+X25519 (con scadenza).

```rust
use autocrypt_v2_cert::{create_autocrypt_v2_cert, CertParams};

let mut rng = rand::rngs::OsRng;
let params = CertParams::default();
let signed_key = create_autocrypt_v2_cert(&mut rng, &params).unwrap();
```

#### `ac2_ratchet()`

Deriva la successiva sottochiave rotante da quella corrente:

```rust
use autocrypt_v2_cert::ac2_ratchet;
use std::time::Duration;

let rotation_period = Duration::from_secs(864000); // 10 days (spec default)
let new_subkey = ac2_ratchet(
    &primary_key,
    &current_rotating_subkey,
    rotation_period,
    next_start_time,
).unwrap();
```

Il ratchet è **deterministico** — chiamarlo due volte con gli stessi input produce sempre lo stesso output. Questo è verificato dai test.

#### `should_ratchet()`

Verifica se è arrivato il momento di creare una nuova sottochiave rotante:

```rust
use autocrypt_v2_cert::should_ratchet;

if should_ratchet(&cert, rotation_period, now) {
    // Time to ratchet!
}
```

#### `add_subkey_to_certificate()`

Aggiunge una nuova sottochiave derivata dal ratchet a un certificato esistente:

```rust
use autocrypt_v2_cert::add_subkey_to_certificate;

let updated_cert = add_subkey_to_certificate(cert, new_signed_subkey);
```

### Parametri di configurazione

La struct `CertParams` controlla la creazione del certificato:

| Parametro | Predefinito | Descrizione |
|-----------|---------|-------------|
| `creation_time` | Ora corrente | Momento di creazione del certificato |
| `rotation_period` | 864.000 secondi (~10 giorni, predefinito dalla specifica) | Durata di validità di ciascuna sottochiave rotante |
| `primary_key_material` | Casuale | Opzionale: chiave primaria fissa per i vettori di test |
| `fallback_subkey_material` | Casuale | Opzionale: chiave di fallback fissa per i vettori di test |
| `rotating_subkey_material` | Casuale | Opzionale: chiave rotante fissa per i vettori di test |
| `direct_key_salt` | Casuale | Opzionale: salt fisso per firme deterministiche |
| `fallback_key_salt` | Casuale | Opzionale: salt fisso per la firma di associazione di fallback |
| `rotating_key_salt` | Casuale | Opzionale: salt fisso per la firma di associazione rotante |

### Dipendenze

L'implementazione Rust utilizza questi crate principali:

- **`pgp`** — Libreria OpenPGP per la creazione delle chiavi e la gestione dei pacchetti.
- **`hkdf`** — Derivazione delle chiavi HKDF (RFC 5869).
- **`sha2`** — Funzione di hash SHA-512.
- **`chrono`** — Gestione del tempo.
- **`rand`** — Generazione crittografica di numeri casuali.
- **`hex-literal`** — Letterali esadecimali per i vettori di test.

## Implementazione Python

L'implementazione Python viene utilizzata principalmente per generare **vettori di test** — certificati deterministici che possono essere usati per verificare altre implementazioni.

### Cosa fa

Lo script `generate.py`:

1. Accetta materiale di chiave fisso come input (non casuale).
2. Crea un certificato Autocrypt v2 con chiavi note e riproducibili.
3. Esegue un passo di ratchet per generare la successiva sottochiave rotante.
4. Esporta i certificati e i valori intermedi per i test.

### Parametri dei vettori di test

Lo script Python usa questi valori fissi:

| Parametro | Valore |
|-----------|-------|
| **Data di creazione** | `2025-11-01T17:33:45Z` |
| **Periodo di rotazione** | `5,242,880 seconds` (usato per i vettori di test; il valore predefinito della specifica è 864.000 secondi = 10 giorni) |
| **Sovrapposizione** | `0.5` (sovrapposizione del 50% tra chiavi consecutive) |

### Come funzionano i vettori di test

I vettori di test assicurano che implementazioni diverse producano lo stesso output:

1. Lo script Python genera un certificato con materiale di chiave fisso.
2. L'implementazione Rust utilizza lo stesso materiale di chiave fisso.
3. Entrambe devono produrre certificati e chiavi derivate dal ratchet **identici byte per byte**.
4. Se non coincidono, c'è un bug in una delle implementazioni.

I vettori di test includono:
- `initial.key` — La chiave segreta iniziale (TSK).
- `initial.cert` — Il certificato pubblico iniziale.
- `ikm.hexdump` — Il materiale della chiave di input (IKM) estratto e usato nel ratchet.
- `ks.hexdump` — L'output HKDF usato per derivare la nuova sottochiave.

## Esecuzione delle implementazioni

### Rust

```bash
cd rust/
cargo build
cargo test        # Run all tests including test vector verification
cargo run         # Generate a certificate and perform ratcheting
```

### Python

```bash
cd python/
pip install -r requirements.txt  # Install dependencies
python generate.py               # Generate test vectors
```

## Verifica della struttura dei pacchetti

La suite di test Rust verifica che i certificati generati abbiano la struttura dei pacchetti corretta:

```
Expected packets for a basic Autocrypt v2 certificate:
- 1 primary key (packet A)
- 1 direct key signature (packet B)
- 2 subkeys (packets C and E)
- 2 subkey binding signatures (packets D and F)
- 0 user IDs
- 0 revocations
Total: 6 packets
```

I test verificano inoltre che:
- La chiave primaria utilizzi l'algoritmo Ed448 (scelta dell'implementazione di riferimento; la specifica definisce Ed25519 come standard).
- Entrambe le sottochiavi utilizzino ML-KEM-768+X25519.
- Tutte le chiavi siano OpenPGP v6.
- La sottochiave di fallback abbia i flag Encrypt Storage + Encrypt Communications.
- La sottochiave rotante abbia solo Encrypt Communications.
- La funzionalità SEIPDv2 sia abilitata.
- Il certificato pubblico sia di circa 2.938 byte in formato binario (più grande se si usa Ed448 come nell'implementazione di riferimento).
- Il ratcheting sia deterministico (stessi input → stessi output).
