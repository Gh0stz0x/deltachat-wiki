---
title: Scelte progettuali
description: Perché sono stati scelti specifici algoritmi, parametri e strutture per Autocrypt v2.
category: autocrypt2
order: 8
---

# Scelte progettuali

Questa pagina spiega le motivazioni alla base delle principali decisioni progettuali di Autocrypt v2. Comprendere queste scelte aiuta a capire perché la specifica è fatta in questo modo.

## Perché nessun User ID?

I certificati OpenPGP tradizionali includono User ID (nome e indirizzo email). Autocrypt v2 li rimuove intenzionalmente.

**Motivi:**
- **Privacy**: gli User ID rivelano informazioni personali. Quando un certificato viene distribuito, lo User ID è visibile a chiunque lo osservi.
- **Semplicità**: gli User ID creano complessità intorno alla certificazione dell'identità (il "Web of Trust"). Autocrypt non utilizza il Web of Trust.
- **Identificazione tramite fingerprint**: il certificato è identificato univocamente dal suo fingerprint. L'app email associa internamente i fingerprint ai contatti.

Il collegamento tra un certificato e un indirizzo email avviene a livello applicativo (ad esempio tramite l'header email Autocrypt), non all'interno del certificato stesso.

## Perché la rotazione basata sul tempo invece che sui messaggi?

Sistemi come il Double Ratchet di Signal ruotano le chiavi a ogni messaggio. Autocrypt v2 usa la rotazione basata sul tempo (intervalli di ~5 giorni). Perché?

**L'email è asincrona**: i messaggi possono subire ritardi, restare in coda sui server o essere consegnati fuori ordine. Un ratchet basato sui messaggi richiederebbe un ordinamento rigoroso e un coordinamento in tempo reale impossibili con le email.

**Supporto multi-dispositivo**: con la rotazione basata sul tempo, tutti i dispositivi hanno bisogno solo di un orologio accurato per restare sincronizzati. Con la rotazione basata sui messaggi, i dispositivi dovrebbero concordare i contatori dei messaggi, richiedendo coordinamento.

**Semplicità**: la rotazione basata sul tempo dipende solo dall'orologio corrente e dal materiale della chiave attuale. Nessun contatore di messaggi, nessuno stato di sessione, nessun handshake.

## Perché ML-KEM-768 invece di ML-KEM-1024?

ML-KEM esiste in tre livelli di sicurezza:

| Variante | Livello di sicurezza | Dimensione chiave pubblica | Dimensione testo cifrato |
|---------|---------------|----------------|----------------|
| ML-KEM-512 | Livello 1 (~128 bit) | 800 byte | 768 byte |
| ML-KEM-768 | Livello 3 (~192 bit) | 1.184 byte | 1.088 byte |
| ML-KEM-1024 | Livello 5 (~256 bit) | 1.568 byte | 1.568 byte |

Autocrypt v2 utilizza **ML-KEM-768** come equilibrio tra sicurezza e dimensioni:

- **ML-KEM-512** è considerato troppo vicino al margine minimo di sicurezza per un sistema destinato a durare decenni.
- **ML-KEM-1024** renderebbe i certificati sensibilmente più grandi (~400 byte in più per sottochiave), aspetto importante per gli header delle email.
- **ML-KEM-768** offre un'ampia sicurezza (Livello 3) mantenendo i certificati intorno ai 3 KB.

## Perché la crittografia ibrida (ML-KEM + X25519)?

Usare solo ML-KEM sarebbe rischioso perché è relativamente recente. Usare solo X25519 non proteggerebbe dai computer quantistici. L'approccio ibrido li combina entrambi:

- Se ML-KEM venisse violato, X25519 continuerebbe a proteggere i messaggi.
- Se X25519 venisse violato dai computer quantistici, ML-KEM continuerebbe a proteggere.
- Sarebbe necessario violare entrambi contemporaneamente per compromettere un messaggio.

Questo è l'approccio conservativo **"cintura e bretelle"** (belt-and-suspenders) raccomandato dalla maggior parte dei crittografi per la transizione alla crittografia post-quantistica.

## Perché Ed25519 per la chiave primaria?

La chiave primaria utilizza Ed25519 (un algoritmo di firma) perché:

- **Chiavi compatte**: le chiavi Ed25519 sono di soli 32 byte.
- **Verifica veloce**: la verifica delle firme è molto rapida.
- **Ampio supporto**: Ed25519 è supportato praticamente da tutte le librerie crittografiche moderne.
- **Non cifra**: la chiave primaria firma e certifica soltanto, non cifra. Nel breve termine i computer quantistici minacciano la crittografia più della firma.

> **Nota**: le implementazioni di riferimento possono usare **Ed448** (che offre margini di sicurezza più elevati), ma la specifica definisce Ed25519 come algoritmo standard per una maggiore compatibilità.

## Perché un ratcheting senza seed?

Il ratchet di Autocrypt v2 utilizza come input solo il **materiale segreto della sottochiave rotante corrente**. Non usa alcun "seed" o "segreto condiviso" aggiuntivo.

**Perché non aggiungere un seed?**

- **Problema di coordinamento**: un seed dovrebbe essere condiviso tra tutti i dispositivi. Come trasmetterlo in sicurezza? Se memorizzato accanto alla TSK, gli strumenti legacy potrebbero esporlo accidentalmente.
- **Sicurezza hardware**: non dipendendo dalla chiave primaria o dalla chiave di fallback per il ratcheting, quelle chiavi a lungo termine possono risiedere su dispositivi di sicurezza hardware (come le YubiKey) che non espongono mai il proprio materiale segreto.
- **Semplicità**: il ratchet è completamente autonomo. Gli basta la sottochiave rotante corrente per produrre la successiva.

## Perché la sottochiave di fallback non viene mai distrutta?

La sottochiave di fallback viene intenzionalmente conservata per sempre, anche se questo limita la forward secrecy per i messaggi cifrati verso di essa.

**Motivi:**
- **Robustezza**: se un mittente possiede un certificato molto vecchio, può comunque cifrare verso la chiave di fallback.
- **Ripristino**: se qualcosa va storto nella catena di ratchet, la chiave di fallback fornisce una rete di sicurezza.
- **Uso raro**: in pratica, i mittenti conformi preferiscono sempre la sottochiave rotante. Il fallback viene usato solo quando non è disponibile alcuna sottochiave rotante valida.

Per la massima sicurezza, conserva il materiale segreto della chiave di fallback su un **dispositivo di sicurezza hardware** resistente all'estrazione fisica.

## Perché la validità sovrapposta delle chiavi?

Quando viene creata una nuova sottochiave rotante, la precedente rimane valida per un certo periodo (la sovrapposizione tra `min_rd` e `max_rd`). Ciò significa che c'è sempre almeno una sottochiave rotante valida, e spesso due.

**Vantaggi:**
- I mittenti con certificati leggermente datati possono comunque cifrare con successo.
- I ritardi di rete nella distribuzione dei certificati aggiornati non causano errori.
- Nessun messaggio va perso durante le transizioni delle chiavi.

**Compromesso:** il periodo di sovrapposizione riduce leggermente la forward secrecy, perché il vecchio materiale della chiave viene conservato più a lungo. La sovrapposizione predefinita del 50% (5 giorni di sovrapposizione in una rotazione di 10 giorni) rappresenta un compromesso pratico.

## Perché SEIPDv2 (AEAD)?

Autocrypt v2 richiede **SEIPDv2** (Symmetrically Encrypted Integrity Protected Data version 2), che usa AEAD (Authenticated Encryption with Associated Data).

**Vantaggi rispetto a SEIPDv1:**
- AEAD fornisce sia confidenzialità sia integrità in un'unica operazione.
- Nessuna vulnerabilità al tipo di attacchi che colpivano la vecchia crittografia basata su MDC.
- Prestazioni migliori grazie all'accelerazione hardware (AES-NI).
- Dimostrazioni di sicurezza più pulite.

L'algoritmo AEAD specifico è **AES-256 in modalità OCB**, che è veloce e ha solide basi teoriche.

## Perché nessun marcatore esplicito "Autocrypt v2"?

Un certificato Autocrypt v2 non contiene alcuna etichetta esplicita che dica "Sono Autocrypt v2". Viene invece riconosciuto dalla sua struttura:

- Chiave primaria Ed25519.
- Sottochiavi ML-KEM-768+X25519.
- Nessun User ID.
- Pattern specifici dei flag delle chiavi.

**Motivo:** l'obiettivo è l'interoperabilità. Qualsiasi implementazione OpenPGP v6 può cifrare verso un certificato Autocrypt v2 senza sapere nulla di Autocrypt v2. Un marcatore esplicito introdurrebbe complessità inutile e ridurrebbe l'interoperabilità con gli strumenti OpenPGP standard.

## Parametri predefiniti

| Parametro | Valore | Motivazione |
|-----------|-------|-----------|
| **max_rd** | 864.000 secondi (~10 giorni) | Abbastanza lungo per la consegna ritardata delle email, abbastanza breve per una forward secrecy significativa |
| **min_rd** | max_rd / 2 = 432.000 secondi (~5 giorni) | La sovrapposizione del 50% garantisce una transizione robusta delle chiavi |
| **Output HKDF** | 160 byte | 64 byte per la derivazione del salt di firma + 96 byte per il nuovo materiale della chiave |
| **Hash della firma** | SHA-512 | Ampiamente supportato, offre 256 bit di sicurezza |
| **Derivazione della chiave** | HKDF-SHA512 | Standard (RFC 5869), lunghezza dell'output sufficiente |
