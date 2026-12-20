---
title: Introduzione a Delta Chat
description: Cos'è Delta Chat, come funziona e perché dovresti provarlo?
category: Per iniziare
order: 1
---

<script>
  import DCFeatureCard from '$lib/components/DCFeatureCard.svelte';
  import ToolCard from '$lib/components/ToolCard.svelte';
  import ToolGrid from '$lib/components/ToolGrid.svelte';
</script>

# Cos'è Delta Chat?

Delta Chat è un'app di messaggistica istantanea affidabile, decentralizzata e sicura che assomiglia e funziona come WhatsApp o Signal. Puoi inviare messaggi di testo, foto, video, note vocali e file. Puoi creare gruppi e aggiungere reazioni con emoji. Risulta familiare fin dal primo istante.

Ma Delta Chat è **fondamentalmente diverso** da tutti gli altri messenger. Ecco perché:

**Delta Chat non ha server propri.** Al contrario, utilizza la rete email esistente — il sistema di messaggistica più grande e aperto al mondo. Chiunque abbia un indirizzo email può chattare con te.

<DCFeatureCard title="Nessun numero di telefono richiesto" icon="Smartphone">

Non ti serve un numero di telefono per usare Delta Chat. Apri l'app, crea un profilo e inizia a chattare. Utilizza [relay Chatmail](https://chatmail.at/relays) sicuri e interoperabili per farti iniziare all'istante.

</DCFeatureCard>

## Come funziona?

Quando invii un messaggio in Delta Chat, questo viaggia attraverso i server email. Ma non vedi mai nessuna email — l'app gestisce tutto automaticamente con una moderna interfaccia di chat.

- Se **entrambe le persone** usano Delta Chat, i messaggi sono **crittografati end-to-end** automaticamente utilizzando lo standard OpenPGP.
- Se l'altra persona **non usa** Delta Chat, riceve il tuo messaggio come una normale email. La sua risposta appare come un messaggio di chat nella tua app.

Questo significa che puoi raggiungere **chiunque abbia un indirizzo email**, anche se non ha mai sentito parlare di Delta Chat.

## Cosa rende Delta Chat speciale?

### Decentralizzato e standardizzato
Non c'è alcuna azienda centrale che controlla i tuoi messaggi. Nessun singolo server che possa essere chiuso. Delta Chat è costruito su [standard Internet](https://github.com/chatmail/core/blob/main/standards.md#standards-used-in-delta-chat), garantendo la compatibilità tra provider e app differenti.

### Multi-profilo e multi-dispositivo
Puoi usare lo stesso profilo su [più dispositivi](https://delta.chat/en/help#multiclient), e persino avere [più profili](https://delta.chat/en/help#multiple-accounts) sullo stesso dispositivo (ad esempio per lavoro, famiglia o attività politiche).

### I tuoi dati sono tuoi
I tuoi messaggi sono archiviati sul **tuo dispositivo**, non sul cloud di un'azienda. Nessuna società legge i tuoi messaggi, vende i tuoi dati o cambia le regole a tua insaputa.

### Open source e sottoposto ad audit
Tutto il codice di Delta Chat è [pubblicamente disponibile su GitHub](https://github.com/deltachat). L'app e la sua crittografia sono state sottoposte a [sei audit di sicurezza indipendenti](https://delta.chat/en/help#security-audits) tra il 2019 e il 2024 per garantire protezione contro attacchi di rete e ai server.

### Gratuito — in ogni senso
Delta Chat è completamente gratuito. Nessun abbonamento, nessun piano premium e nessuna pubblicità. Mai.

## Chi c'è dietro Delta Chat?

Delta Chat è stato avviato nel 2017 da Bjoern Petersen nel nord della Germania come fork di Telegram per Android, usando server email come backend al posto di server centralizzati. L'iniziativa si è evoluta in un ampio progetto comunitario radicato nella comunità hacker FOSS europea. Oggi, collaboratori in tutti i continenti realizzano le app Delta Chat su tutte le piattaforme, sviluppano i [relay Chatmail](https://chatmail.at) e l'ecosistema [Webxdc](/webxdc/overview). Esistono ben oltre 150 server relay email gestiti dalla comunità, una parte dei quali è elencata pubblicamente su [chatmail.at](https://chatmail.at).

## Pronto a provarlo?

Iniziare richiede meno di due minuti:

1. **Scarica** Delta Chat da [delta.chat](https://delta.chat/en) — disponibile per Android, iOS, Windows, macOS e Linux.
2. **Apri l'app** e tocca "Crea nuovo profilo".
3. **Inserisci un nome o soprannome** — nessun dato personale richiesto.
4. **Inizia a chattare!** Aggiungi contatti scansionando codici QR o condividendo link di invito.

Tutto qui. Sei dentro.

## Esplora la guida

<ToolGrid cols={2}>
  <ToolCard
    title="Installazione"
    description="Guida passo dopo passo per configurare Delta Chat su mobile e desktop."
    icon="Download"
    href="general/installation"
  />
  <ToolCard
    title="Funzionalità"
    description="Scopri tutto ciò che puoi fare, dai gruppi ai messaggi effimeri."
    icon="MessageSquare"
    href="general/features"
  />
  <ToolCard
    title="Privacy e sicurezza"
    description="Scopri come Delta Chat protegge i tuoi dati con la crittografia end-to-end."
    icon="Shield"
    href="general/privacy"
  />
  <ToolCard
    title="App Webxdc"
    description="Esplora il mondo delle mini-app che girano direttamente nelle tue chat."
    icon="Box"
    href="webxdc/overview"
  />
</ToolGrid>
