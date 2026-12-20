---
title: Rotazione delle chiavi e ratcheting
description: Scopri come Autocrypt v2 ruota automaticamente le chiavi di crittografia tramite un ratchet deterministico, garantendo la forward secrecy.
category: autocrypt2
order: 3
---

# Rotazione delle chiavi e ratcheting

Una delle funzionalità più importanti di Autocrypt v2 è la **rotazione automatica delle chiavi**. Le chiavi di crittografia vengono regolarmente sostituite con chiavi nuove e quelle vecchie vengono distrutte. È questo il meccanismo che abilita l'**[eliminazione affidabile](/autocrypt2/reliable-deletion)**: quando un utente elimina un messaggio e la vecchia chiave corrispondente viene distrutta, nemmeno un attaccante che ha registrato il messaggio cifrato in transito potrà mai recuperarlo.

## Che cos'è la rotazione delle chiavi?

La rotazione delle chiavi consiste nel creare regolarmente una nuova chiave di crittografia e smettere di usare quella vecchia. Pensala come cambiare periodicamente la serratura della porta: anche se qualcuno avesse copiato la tua vecchia chiave, non funzionerebbe più.

In Autocrypt v2:

1. Una nuova **sottochiave rotante** viene creata a intervalli regolari.
2. La vecchia sottochiave rotante **scade** e viene infine **distrutta**.
3. Il processo è **automatico** — gli utenti non devono fare nulla.

## Tempistiche di rotazione

La rotazione delle chiavi è regolata da due periodi di tempo:

| Parametro | Nome | Predefinito | Significato |
|-----------|------|---------|---------|
| **max_rd** | Durata massima di rotazione | 10 giorni (864000 secondi) | Per quanto tempo è valida una sottochiave rotante. |
| **min_rd** | Durata minima di rotazione | Metà di max_rd = 5 giorni (432000 secondi) | Quanto prima della scadenza della vecchia chiave ne viene creata una nuova. |

La sovrapposizione tra `min_rd` e `max_rd` garantisce che sia sempre disponibile una chiave valida:

```
      .          .
      +----K0----+
      '     .    '     .
            +----K1----+
            '     .    '     .
                  +----K2----+
                  '     .    '     .
                        +----K3----+
                        '     .    '
                              +--- ...

Time  +-------------------------------------------->
```

In questo diagramma:
- Ciascuna chiave (`K0`, `K1`, `K2`, ...) è valida per la durata `max_rd`.
- Una nuova chiave viene creata dopo `min_rd` (a metà della durata di vita della chiave precedente).
- C'è sempre un **periodo di sovrapposizione** in cui sono valide sia la chiave vecchia sia quella nuova.

### Perché la sovrapposizione?

La sovrapposizione è importante perché:

- **I mittenti potrebbero avere una vecchia copia** del tuo certificato. Durante la sovrapposizione funzionano sia la vecchia sia la nuova sottochiave rotante.
- **I ritardi di rete** fanno sì che i certificati aggiornati richiedano tempo per diffondersi.
- **Nessun messaggio va perso** — un messaggio cifrato verso una qualsiasi delle due chiavi può comunque essere decifrato.

## La funzione AC2_Ratchet

Il cuore della rotazione delle chiavi è la funzione **AC2_Ratchet**. Prende la sottochiave rotante corrente e crea la successiva in modo **deterministico**.

### Cosa significa "deterministico"

"Deterministico" significa che, a parità di input, la funzione produce sempre lo stesso output. Questo è fondamentale perché:

- **Più dispositivi** possono generare tutti la stessa chiave successiva in modo indipendente, senza comunicare tra loro.
- L'unica cosa di cui ogni dispositivo ha bisogno è il materiale segreto della sottochiave rotante corrente.
- Non è necessario alcun coordinamento, nessuna connessione a internet e nessun seed condiviso.

### Come funziona AC2_Ratchet

Ecco il processo passo dopo passo:

```
+------------------------+---------------------------+--------+
| "Autocrypt_v2_ratchet" | public primary key packet | max_rd |
+-+----------------------+---------------------------+--------+
  |
  | +-------+-------------------------------------+
  | | start | prior rotating public subkey packet |
  | +--+----+-------------------------------------+
  |    |
  |    | +---------------------------------------+
  |    | | prior rotating subkey secret material |
  |    | +-----------+---------------------------+
  |    |             |
  |    |             | normalize X25519 scalar
  |    |             |
  |    |      +------+-----+
  |    |      |    IKM     |
  +----+------+-----+------+
  |    |             |
  |    info          | HKDF-SHA512
  |            salt  |
  |                  |
  |            +-----+-----+
  |            |  ks (160)  |
  |            +--+------+--+
  |               |      |
  |        +------+  +---+-------+
  |        |ks 0:64| |ks 64:160  |
  |        +--+----+ +-----+-----+
  |           |             |
  |      SHA512         normalize
  |           |         X25519
  |     +-----+---+        |
  |     |first 32 |  +-----+------+
  |     | bytes   |  | new secret |
  |     +----+----+  +-----+------+
  |          |              |
  |       bssalt       make secret subkey
  |          |              |
  |          |        +-----+------+
  |          |        | new subkey |
  |          +--------+-----+------+
  |                         |
  |                   bind subkey
  |                         |
  |                +--------+----------+
  |                | new signed subkey |
  |                +-------------------+
```

### Spiegazione passo dopo passo

1. **Estrai il materiale segreto (IKM)**: prendi i 96 byte di materiale della chiave segreta dalla sottochiave rotante corrente. Sono composti da:
   - 32 byte: chiave segreta X25519
   - 64 byte: seed ML-KEM-768

2. **Normalizza lo scalare X25519**: applica le regole standard di clamping X25519 definite in RFC 7748:
   - Azzera i tre bit meno significativi del primo byte.
   - Azzera il bit più significativo del 32º byte.
   - Imposta a 1 il secondo bit più significativo del 32º byte.

3. **Prepara gli input di HKDF**:
   - **Salt** = `timestamp di inizio (4 byte, big-endian)` + `pacchetto della sottochiave pubblica rotante corrente`
   - **Info** = `"Autocrypt_v2_ratchet"` + `pacchetto della chiave primaria pubblica` + `max_rd (4 byte, big-endian)`
   - **IKM** = il materiale segreto normalizzato dal passo 2.

4. **Esegui HKDF-SHA512**: espandi l'IKM in 160 byte di output (`ks`).

5. **Dividi l'output**:
   - `ks[0:64]` → usato per generare il **salt della firma di associazione** (`bssalt = SHA512(ks[0:64])[0:16]`).
   - `ks[64:160]` → il **nuovo materiale della chiave segreta** (96 byte), che viene poi normalizzato (clamping X25519).

6. **Crea la nuova sottochiave**: usa `ks[64:160]` per creare una nuova sottochiave segreta ML-KEM-768+X25519.

7. **Associa la sottochiave**: crea una firma di associazione usando la chiave primaria e il salt deterministico (`bssalt`), collegando la nuova sottochiave al certificato.

### Perché HKDF-SHA512?

**HKDF** (HMAC-Based Key Derivation Function) è un metodo standard per derivare nuove chiavi da materiale di chiave esistente. SHA-512 è usato come funzione di hash sottostante perché:

- Offre 256 bit di sicurezza (più che sufficienti per la protezione post-quantistica).
- È ben standardizzato e ampiamente implementato.
- Produce un output sufficiente per i 160 byte necessari.

## Quando eseguire il ratchet

Un dispositivo (chiamato UMA — User Messaging Agent) dovrebbe creare una nuova sottochiave rotante quando:

1. L'ora corrente (`now`) supera `base_start + max_rd - min_rd`, dove `base_start` è la data di creazione della sottochiave rotante corrente.
2. In termini più semplici: esegui il ratchet quando la chiave corrente è stata attiva per almeno metà della sua durata di vita.

### L'algoritmo di ratcheting

Ecco la procedura di ratcheting in pseudocodice:

```
function add_rotating_subkeys(tsk, R, now):
    // tsk = the full secret key (transferable secret key)
    // R = max_rd (rotation duration)
    // now = current time

    loop:
        base = most recent rotating subkey from tsk
        base_start = creation time of base

        if now < base_start:
            abort (clock is wrong)

        next_start = base_start + R - (R / 2)
        // next_start = base_start + half of max_rd

        if now < next_start:
            done (no need to ratchet yet)

        // Time to ratchet!
        (new_subkey, binding_sig) = AC2_Ratchet(
            primary_key, base, R, next_start
        )

        add new_subkey + binding_sig to tsk
        destroy secret material of base
```

## Ratchet multipli

Se un dispositivo è rimasto offline per molto tempo, potrebbe dover eseguire il ratchet **più volte** per mettersi in pari. L'algoritmo gestisce questa situazione tramite un ciclo:

1. Esegue il ratchet da `K0` → `K1`.
2. Distrugge il materiale segreto di `K0`.
3. Controlla se è necessario un altro ratchet.
4. Esegue il ratchet da `K1` → `K2`.
5. Continua finché non si è allineato all'ora corrente.

Questo è sicuro perché ogni passo di ratchet è deterministico: il dispositivo produrrà esattamente le stesse chiavi che avrebbe prodotto se fosse rimasto online per tutto il tempo.

## Distribuzione dei certificati aggiornati

Dopo il ratcheting, il dispositivo deve condividere il certificato aggiornato (con la nuova sottochiave rotante) con i propri contatti:

1. Crea un **certificato pubblico** dalla TSK aggiornata (rimuovendo tutto il materiale segreto).
2. Distribuisce il certificato pubblico nello stesso modo in cui era stato condiviso l'originale (es. tramite header email Autocrypt o altri metodi di distribuzione delle chiavi).
3. Gli interlocutori vedranno la nuova sottochiave rotante e inizieranno a cifrare verso di essa.

## Pianificazione della distruzione delle chiavi

Dopo il ratcheting:

| Evento | Quando | Cosa succede |
|-------|------|-------------|
| Creazione nuova chiave | A `next_start` | Viene generata una nuova sottochiave rotante e aggiunta al certificato. |
| Scadenza vecchia chiave | A `base_start + max_rd` | La firma di associazione della vecchia sottochiave rotante scade. Gli interlocutori smettono di cifrare verso di essa. |
| Distruzione vecchia chiave | Poco dopo la scadenza | Tutti i dispositivi eliminano dalla memoria il vecchio materiale della chiave segreta. |

L'intervallo tra la "scadenza della vecchia chiave" e la "distruzione della vecchia chiave" offre un breve periodo di tolleranza per decifrare eventuali messaggi arrivati in ritardo e cifrati con la vecchia chiave.
