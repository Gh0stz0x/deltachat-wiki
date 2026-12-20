---
title: Confronti
description: Come si confronta Autocrypt v2 con altri sistemi di crittografia end-to-end come Signal, PGP e Autocrypt v1.
category: autocrypt2
order: 6
---

# Confronti

Questa pagina confronta Autocrypt v2 con altri sistemi di crittografia end-to-end.

## Tabella di confronto rapido

| Funzionalità | Autocrypt v2 | Signal | PGP tradizionale | Autocrypt v1 |
|---------|-------------|--------|-----------------|-------------|
| **Post-quantistico** | ✅ ML-KEM-768+X25519 | ❌ Solo X25519 | ❌ RSA/ECDH | ❌ RSA/Curve25519 |
| **Forward Secrecy** | ✅ ~5-10 giorni | ✅ Per messaggio | ❌ Nessuna | ❌ Nessuna |
| **Funziona offline** | ✅ Completamente | ⚠️ Richiede setup iniziale | ✅ Completamente | ✅ Completamente |
| **Multi-dispositivo** | ✅ Senza coordinamento | ⚠️ Richiede sincronizzazione | ✅ Manuale | ✅ Manuale |
| **Rotazione delle chiavi** | ✅ Automatica | ✅ Per messaggio | ❌ Manuale | ❌ Manuale |
| **User ID** | ❌ Nessuno (privacy) | ❌ Numero di telefono | ✅ Nome + Email | ✅ Nome + Email |
| **Standard** | OpenPGP v6 | Protocollo personalizzato | OpenPGP (RFC 9580) | OpenPGP (RFC 4880) |

## Autocrypt v2 vs. Signal

Il Double Ratchet di Signal è lo standard di riferimento per la crittografia delle chat in tempo reale. Autocrypt v2 è progettato per le email.

**Forward Secrecy**: Signal esegue il ratcheting a ogni messaggio. Autocrypt v2 esegue il ratcheting ogni ~5 giorni. Signal offre una protezione più granulare ma richiede interazione in tempo reale.

**Rete**: Signal richiede che entrambe le parti siano online per il primo messaggio (X3DH). Autocrypt v2 funziona completamente offline — essenziale per le email, dove i messaggi possono subire ritardi di giorni.

**Multi-dispositivo**: Signal richiede la sincronizzazione dello stato di sessione tra i dispositivi. Autocrypt v2 usa un ratchet deterministico, quindi tutti i dispositivi calcolano indipendentemente le stesse chiavi — nessuna sincronizzazione necessaria.

**Compatibilità**: Autocrypt v2 usa OpenPGP standard. Qualsiasi app che supporti OpenPGP v6 può cifrare verso un certificato Autocrypt v2 senza codice speciale.

| Scenario | Scelta migliore |
|----------|--------------|
| Chat in tempo reale | Signal |
| Crittografia email | Autocrypt v2 |
| Multi-dispositivo senza coordinamento | Autocrypt v2 |
| Massima forward secrecy | Signal |
| Protezione post-quantistica | Autocrypt v2 |

## Autocrypt v2 vs. PGP tradizionale

**Rotazione delle chiavi**: gli utenti PGP tradizionali devono generare e distribuire manualmente nuove chiavi. La maggior parte non lo fa mai. Autocrypt v2 ruota le chiavi automaticamente ogni ~5 giorni.

**Forward Secrecy**: PGP tradizionale non ne ha. Se la tua chiave viene compromessa, tutti i messaggi passati sono esposti. Autocrypt v2 distrugge le vecchie chiavi.

**Post-quantistico**: PGP tradizionale usa RSA o ECDH, entrambi vulnerabili ai computer quantistici. Autocrypt v2 usa ML-KEM-768+X25519.

**User ID**: i certificati PGP tradizionali includono nome ed email, visibili sui keyserver. Autocrypt v2 non ha User ID — solo un fingerprint.

**Facilità d'uso**: PGP tradizionale richiede di comprendere la gestione delle chiavi, i modelli di fiducia e i keyserver. Autocrypt v2 è completamente automatico.

## Autocrypt v2 vs. Autocrypt v1

| Aspetto | Autocrypt v1 | Autocrypt v2 |
|--------|-------------|-------------|
| **Chiave di firma** | RSA-2048 o Ed25519 | Ed25519 |
| **Chiave di crittografia** | RSA-2048 o Curve25519 | ML-KEM-768+X25519 |
| **Versione OpenPGP** | v4 | v6 |
| **Crittografia messaggi** | SEIPD v1 (MDC) | SEIPD v2 (AEAD) |
| **Rotazione delle chiavi** | Nessuna | Automatica (~5 giorni) |
| **Forward secrecy** | Nessuna | Sì |
| **User ID** | Sì | Nessuno |

## Strategie di rotazione delle chiavi

### Consecutiva senza sovrapposizione (Back-to-Back)

```
      +----K0----+
                 +----K1----+
                            +----K2----+
```

Ogni chiave è valida solo finché non inizia la successiva. **Problema**: i mittenti con certificati obsoleti non possono cifrare.

### Sovrapposta (Autocrypt v2)

```
      +-------K0------+
                 +------K1-------+
                            +------K2-------+
```

Le chiavi si sovrappongono durante le transizioni. Funzionano sia la vecchia sia la nuova chiave. Questo approccio è **robusto** rispetto ai ritardi negli aggiornamenti dei certificati.

### Cumulativa (Superset)

```
      +----K0----+
      +---------K1----------+
      +---------------K2---------------+
```

Tutte le chiavi restano valide. **Problema**: nessuna forward secrecy, il certificato cresce all'infinito.

Autocrypt v2 usa la strategia **sovrapposta** per ottenere il miglior equilibrio tra forward secrecy, robustezza e dimensione limitata.
