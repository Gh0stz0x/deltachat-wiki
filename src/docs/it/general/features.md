---
title: Funzionalità
description: Tutto ciò che Delta Chat può fare — messaggistica, gruppi, crittografia e altro ancora.
---

<script>
  import DCFeatureCard from '$lib/components/DCFeatureCard.svelte';
</script>

# Funzionalità di Delta Chat

Delta Chat offre tutto ciò che ti aspetti da un'app di messaggistica moderna — più alcune funzionalità uniche che nessun'altra app offre.

## Messaggistica

<DCFeatureCard title="Organizza le tue chat" icon="Layers">

Mantieni la tua lista chat pulita e organizzata:
- **Fissa** in alto le chat importanti per un accesso rapido.
- **Silenzia** le chat se non vuoi ricevere notifiche.
- **Archivia** le chat per nasconderle dalla lista principale. Ritorneranno visibili quando arriva un nuovo messaggio (a meno che non siano silenziate).

</DCFeatureCard>

<DCFeatureCard title="Messaggi salvati e note" icon="Bookmark">

Usa la chat **Messaggi salvati** per tenere traccia di informazioni importanti o prendere appunti personali. Puoi salvare messaggi da qualsiasi chat e saranno sincronizzati su tutti i tuoi dispositivi.

</DCFeatureCard>

<DCFeatureCard title="Testo, foto, video e file" icon="MessageSquare">

Invia foto, video, note vocali e documenti. Per impostazione predefinita, le immagini vengono ottimizzate per le prestazioni, ma puoi inviarle come "file" per preservarne la qualità originale.

</DCFeatureCard>

<DCFeatureCard title="Reazioni, risposte e modifiche" icon="Heart">

Reagisci con emoji, rispondi a messaggi specifici e persino **modifica i tuoi messaggi** dopo l'invio per correggere eventuali refusi.

</DCFeatureCard>

<DCFeatureCard title="Messaggi effimeri" icon="Clock">

Imposta i messaggi affinché vengano eliminati automaticamente dopo un tempo scelto (da 5 minuti a 1 anno). Il timer parte quando il destinatario visualizza il messaggio per la prima volta.

</DCFeatureCard>

## Gruppi

- **Chat di gruppo** — Crea gruppi con tutte le persone che vuoi.
- **Gruppi verificati** — Sicurezza extra con crittografia verificata. I membri si uniscono scansionando un codice QR, rendendo impossibile l'intrusione di estranei.
- **Aggiungi e presenta** — Aggiungi facilmente contatti a gruppi esistenti o condividi un contatto in una chat per presentare amici tra loro.

## Stato dei messaggi

Delta Chat utilizza semplici segni di spunta per mostrare lo stato dei tuoi messaggi:
- **Una spunta (✓)** — Messaggio inviato correttamente al server relay.
- **Due spunte (✓✓)** — Il destinatario ha letto il messaggio (richiede che entrambe le parti abbiano attivato le conferme di lettura).
- **Pallino verde** — Indica che un contatto è stato attivo di recente (negli ultimi 10 minuti).

## Crittografia

<DCFeatureCard title="Crittografia end-to-end" icon="Lock">

I messaggi tra utenti Delta Chat sono crittografati automaticamente utilizzando lo standard OpenPGP e il protocollo [Autocrypt](https://autocrypt.org). [Autocrypt v2](https://autocrypt2.org), previsto per il 2026, introdurrà la crittografia resistente al post-quantum e la forward secrecy. Solo tu e l'altra persona potete leggerli.

</DCFeatureCard>

La crittografia è completamente automatica. Non devi gestire chiavi. Per la massima sicurezza, puoi verificare i contatti scansionando i codici QR di persona.

## Funziona con chiunque

Questa è la caratteristica più unica di Delta Chat. Poiché utilizza la rete email:
- Puoi **scrivere a chiunque abbia un indirizzo email**, anche se non ha Delta Chat.
- Riceveranno il tuo messaggio come una normale email, e la loro risposta apparirà nella tua chat.

## App Webxdc

<DCFeatureCard title="App integrate nelle chat" icon="Box">

Delta Chat supporta **Webxdc** — piccole app web che girano direttamente dentro la tua chat. Gioca, condividi sondaggi e collabora su liste — tutto senza alcun tracciamento.

</DCFeatureCard>

Le app Webxdc sono piccoli file che puoi condividere in qualsiasi chat. Funzionano offline, non fanno tracciamento e i tuoi dati restano sul tuo dispositivo. C'è una raccolta in crescita di app nel [Webxdc App Store](https://webxdc.org/apps).

## Supporto multi-dispositivo

Usa Delta Chat su **più dispositivi contemporaneamente** (telefono, tablet, computer). I tuoi messaggi e i Messaggi salvati si sincronizzano senza interruzioni. Aggiungere un nuovo dispositivo è semplice come scansionare un codice QR.

## Server Chatmail

Quando crei un profilo con "Configurazione istantanea", Delta Chat ti connette a un **server Chatmail**. Si tratta di server speciali ottimizzati per la chat:

- **Registrazione anonima** — Nessuna informazione personale richiesta.
- **I messaggi non vengono archiviati permanentemente** — Vengono eliminati dal server non appena vengono consegnati al tuo dispositivo (di solito entro poche ore, al massimo 40 giorni).
- **Molto veloci** — Progettati specificamente per la messaggistica istantanea.
- **Estremamente efficienti** — Circa 100.000 utenti possono essere serviti con circa 500 € all'anno di costi operativi.

Puoi anche gestire il tuo server Chatmail se desideri il pieno controllo.

## Videochiamate

Sebbene Delta Chat non abbia videochiamate integrate, puoi facilmente integrare strumenti open source come **Jitsi Meet**. Ti basta aggiungere l'URL di un server Jitsi nelle impostazioni e potrai avviare videochiamate direttamente da qualsiasi chat.
