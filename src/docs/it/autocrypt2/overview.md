---
title: Autocrypt v2
description: Scopri Autocrypt v2 — la nuova generazione di crittografia email automatica con sicurezza post-quantistica ed eliminazione affidabile delle chiavi.
category: autocrypt2
---

<script>
  import ToolCard from '$lib/components/ToolCard.svelte';
  import ToolGrid from '$lib/components/ToolGrid.svelte';
</script>

# Autocrypt v2

Autocrypt v2 è la nuova versione dello standard di crittografia email Autocrypt. Introduce la **crittografia post-quantistica**, la **rotazione automatica delle chiavi** e l'**eliminazione affidabile** dei messaggi — i messaggi eliminati dall'utente diventano realmente irrecuperabili grazie alla distruzione programmata delle chiavi. È progettato affinché qualsiasi app email possa usarlo — persino app che supportano solo OpenPGP di base.

## Che cos'è Autocrypt?

Autocrypt è un sistema che rende automatica la crittografia email end-to-end. Con Autocrypt non hai bisogno di conoscere chiavi, fingerprint o keyserver. La tua app email gestisce tutto al posto tuo.

- **Autocrypt v1** utilizza chiavi OpenPGP classiche (RSA o Curve25519). Funziona bene ma non protegge contro i futuri computer quantistici.
- **Autocrypt v2** passa alla **crittografia ibrida post-quantistica** (ML-KEM-768 combinato con X25519) e aggiunge la **rotazione automatica delle chiavi** per limitare i danni nel caso in cui una chiave venga sottratta.

## Perché Autocrypt v2?

### Sicurezza post-quantistica

I computer quantistici potrebbero un giorno violare la crittografia odierna. Autocrypt v2 utilizza **ML-KEM-768+X25519** — un algoritmo ibrido che combina un algoritmo resistente ai computer quantistici (ML-KEM) con un algoritmo classico ampiamente collaudato (X25519). Ciò significa che i tuoi messaggi sono protetti sia oggi sia in futuro.

### Eliminazione affidabile

Quando elimini un messaggio, dovrebbe restare eliminato — per sempre. Autocrypt v2 rende tutto questo possibile tramite la rotazione programmata delle chiavi: le vecchie chiavi di crittografia vengono distrutte automaticamente dopo un periodo di tempo prestabilito. Ciò significa che anche se un attaccante ha registrato i tuoi messaggi cifrati mentre transitavano sulla rete e in seguito compromette il tuo dispositivo, i messaggi che hai eliminato sono davvero scomparsi — le chiavi necessarie per decifrare le copie registrate non esistono più. Questa proprietà è comunemente chiamata **forward secrecy**.

### Nessun coordinamento aggiuntivo

Il sistema di rotazione delle chiavi è **deterministico** — tutti i tuoi dispositivi possono generare le stesse nuove chiavi in modo indipendente, senza dover comunicare tra loro. Questo lo rende semplice e affidabile, anche quando i dispositivi sono offline.

### Compatibile con OpenPGP esistente

I certificati Autocrypt v2 sono normali certificati OpenPGP v6. Qualsiasi app email che supporti OpenPGP v6 può già cifrare verso una chiave Autocrypt v2, anche senza sapere nulla di specifico su Autocrypt v2.

## Esplora la documentazione

<ToolGrid cols={2}>
  <ToolCard
    title="Struttura del certificato"
    description="Comprendi com'è fatto un certificato Autocrypt v2 e come interagiscono le sue parti."
    icon="Key"
    href="autocrypt2/certificate-structure"
  />
  <ToolCard
    title="Rotazione delle chiavi e ratcheting"
    description="Scopri come le chiavi di crittografia vengono ruotate automaticamente e come le vecchie chiavi vengono distrutte in sicurezza."
    icon="RefreshCw"
    href="autocrypt2/key-rotation"
  />
  <ToolCard
    title="Eliminazione affidabile"
    description="Scopri come Autocrypt v2 rende realmente irrecuperabili i messaggi eliminati dall'utente, anche contro attaccanti che hanno registrato tutto il traffico cifrato."
    icon="Trash2"
    href="autocrypt2/reliable-deletion"
  />
  <ToolCard
    title="Sicurezza"
    description="Esamina le proprietà di sicurezza, il modello di minaccia e le protezioni di Autocrypt v2."
    icon="Shield"
    href="autocrypt2/security"
  />
  <ToolCard
    title="Confronti"
    description="Scopri come si confronta Autocrypt v2 con Signal, il Double Ratchet e altri sistemi di crittografia E2E."
    icon="GitCompare"
    href="autocrypt2/comparisons"
  />
  <ToolCard
    title="Implementazioni di riferimento"
    description="Esplora le implementazioni di riferimento in Rust e Python per creare certificati Autocrypt v2."
    icon="Code"
    href="autocrypt2/implementations"
  />
  <ToolCard
    title="Scelte progettuali"
    description="Scopri perché sono stati scelti specifici algoritmi, parametri e strutture per Autocrypt v2."
    icon="Lightbulb"
    href="autocrypt2/design-choices"
  />
</ToolGrid>

## Concetti chiave in sintesi

| Concetto | Significato |
|---------|--------------|
| **Chiave primaria** | La chiave di firma principale (Ed25519). Firma tutto il resto e non scade mai. |
| **Sottochiave di fallback** | Una chiave di crittografia a lunga durata (ML-KEM-768+X25519). Usata quando il mittente possiede una copia datata del tuo certificato. |
| **Sottochiave rotante** | Una chiave di crittografia a breve durata che cambia regolarmente. Fornisce forward secrecy. |
| **Ratcheting** | Il processo di generazione di una nuova sottochiave rotante da quella vecchia, seguito dalla distruzione della vecchia. |
| **Forward Secrecy** | La garanzia che i messaggi passati restino al sicuro anche se le chiavi attuali vengono compromesse. |
| **Post-quantistico** | Protezione contro gli attacchi da parte di futuri computer quantistici. |

## Stato

Autocrypt v2 è attualmente un **Internet-Draft** sottoposto all'IETF (Internet Engineering Task Force). Il documento di specifica è:

- **Titolo**: *Autocrypt v2 OpenPGP Certificates and Transferable Secret Keys*
- **Autori**: Daniel Kahn Gillmor (ACLU), Holger Krekel (merlinux gmbh), Friedel Ziegelmayer (n0 Inc.)
- **Documento**: `draft-autocrypt-openpgp-v2-cert-02`
- **Link**: [Copia dell'editor](https://autocrypt2.codeberg.page/autocrypt-v2-cert/) · [IETF Datatracker](https://datatracker.ietf.org/doc/draft-autocrypt-openpgp-v2-cert/)
