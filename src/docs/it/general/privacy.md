---
title: Privacy e sicurezza
description: Come Delta Chat protegge i tuoi messaggi, i tuoi dati e la tua identità.
---

<script>
  import DCFeatureCard from '$lib/components/DCFeatureCard.svelte';
  import ComparisonTable from '$lib/components/ComparisonTable.svelte';

  const messengerHeaders = ["Funzionalità", "Delta Chat", "WhatsApp", "Telegram", "Signal"];
  const messengerRows = [
    { feature: "Nessun numero di telefono richiesto", cols: [
      { status: 'yes' }, { status: 'no' }, { status: 'no' }, { status: 'no' }
    ]},
    { feature: "Metadati minimi", cols: [
      { status: 'yes' }, { status: 'no', text: 'Estesi' }, { status: 'no', text: 'Estesi' }, { status: 'warn', text: 'Alcuni' }
    ]},
    { feature: "Nessun messaggio sui server aziendali", cols: [
      { status: 'yes' }, { status: 'warn', text: 'Backup' }, { status: 'no' }, { status: 'yes' }
    ]},
    { feature: "Completamente open source", cols: [
      { status: 'yes' }, { status: 'no' }, { status: 'warn', text: 'Parziale' }, { status: 'yes' }
    ]},
    { feature: "Decentralizzato", cols: [
      { status: 'yes' }, { status: 'no' }, { status: 'no' }, { status: 'no' }
    ]},
    { feature: "Funziona senza app dall'altra parte", cols: [
      { status: 'yes' }, { status: 'no' }, { status: 'no' }, { status: 'no' }
    ]},
  ];

  const e2eeHeaders = ["Funzionalità", "Autocrypt v2", "Signal", "Matrix", "MLS"];
  const e2eeRows = [
    { feature: "Post-Quantum", cols: [
      { status: 'yes' }, { status: 'yes' }, { status: 'dev', text: 'In svil.' }, { status: 'yes' }
    ]},
    { feature: "Eliminazione affidabile", cols: [
      { status: 'yes' }, { status: 'yes' }, { status: 'yes', text: '+ UTD' }, { status: 'yes' }
    ]},
    { feature: "Metadati minimi", cols: [
      { status: 'yes' }, { status: 'warn', text: 'Binding' }, { status: 'warn', text: 'server' }, { status: 'warn', text: 'Binding' }
    ]},
    { feature: "Decentralizzato", cols: [
      { status: 'yes' }, { status: 'no' }, { status: 'yes' }, { status: 'dev', text: 'in svil.' }
    ]},
    { feature: "Specifica formale", cols: [
      { status: 'yes' }, { status: 'no' }, { status: 'yes' }, { status: 'yes' }
    ]},
    { feature: "Implementazione semplice", cols: [
      { status: 'yes' }, { status: 'no' }, { status: 'no' }, { status: 'no' }
    ]},
  ];
</script>

# Privacy e sicurezza

Delta Chat è progettato fin dalle fondamenta per rispettare la tua privacy e proteggere le tue comunicazioni. Ecco come.

## Nessun dato personale richiesto

<DCFeatureCard title="Anonimo per impostazione predefinita" icon="Shield">

Delta Chat non richiede il tuo numero di telefono, il tuo nome reale o alcuna informazione personale. Quando crei un profilo usando un server Chatmail, l'app genera un nome utente e una password casuali — senza alcun collegamento alla tua identità reale.

</DCFeatureCard>

Confrontalo con WhatsApp, che richiede il tuo numero di telefono. O con Telegram, che richiede anch'esso un numero di telefono e memorizza i tuoi contatti sui suoi server. Delta Chat non richiede **nulla**.

## Standard di crittografia end-to-end

Tutti i messaggi tra utenti Delta Chat sono crittografati utilizzando il consolidato standard **OpenPGP**.

- **Autocrypt** — Stabilisce automaticamente la crittografia tra contatti e membri dei gruppi.
- **[Autocrypt v2](https://autocrypt2.org)** — Previsto per l'implementazione completa nel 2026, introdurrà la crittografia resistente al post-quantum e la forward secrecy.
- **Secure-Join** — Utilizza codici QR o link di invito per scambiare in modo sicuro i dati di configurazione della crittografia.
- **[Condivisione di un contatto](https://github.com/chatmail/core/blob/main/spec.md#attaching-a-contact-to-a-message)** — Consente ai destinatari di usare immediatamente la crittografia con un contatto condiviso.
- **Sottoposto ad audit** — L'app e la sua crittografia hanno superato [sei audit di sicurezza indipendenti](https://delta.chat/en/help#security-audits) tra il 2019 e il 2024.

Dal rilascio di Delta Chat versione 2 (luglio 2025), la crittografia è così centrale che **non ci sono icone di lucchetto o indicatori** — tutto tra utenti Delta Chat è semplicemente crittografato per impostazione predefinita, e se usi [relay Chatmail](https://chatmail.at/relays), è tecnicamente impossibile inviare o ricevere messaggi non crittografati.

## Protezione dei metadati

A differenza della maggior parte dei messenger, Delta Chat non archivia sui server i metadati relativi ai tuoi contatti o gruppi. Al contrario, tutti i metadati dei gruppi sono crittografati end-to-end e salvati esclusivamente sui tuoi dispositivi.

I server possono vedere solo:
- Gli indirizzi del mittente e del destinatario (che sono casuali per impostazione predefinita).
- La dimensione del messaggio.

Tutto il resto — contenuto del messaggio, **allegati (inclusi i nomi dei file)**, nomi dei contatti e membri dei gruppi — è completamente crittografato.

## Sicurezza a prova di futuro (Roadmap 2026)

Stiamo lavorando attivamente all'implementazione di **Autocrypt v2**, che porterà:
- **Perfect Forward Secrecy (PFS)** — Rotazione automatica delle chiavi per proteggere i messaggi passati in caso di compromissione di una chiave.
- **Crittografia Post-Quantum (PQC)** — Protezione contro futuri attacchi con computer quantistici.

Queste funzionalità sono previste per l'implementazione completa nel 2026.

## Protezione dal sequestro del dispositivo

Delta Chat ti aiuta a proteggerti anche in caso di sequestro del dispositivo. Utilizzando [profili a breve durata](https://delta.chat/en/help#device-seizure) e indirizzi casuali, la tua identità e i tuoi contatti rimangono nascosti. Puoi anche impostare un timer di autodistruzione per tutti i messaggi sul tuo dispositivo.

## Il tuo indirizzo IP

Come la maggior parte delle app Internet, il server relay ha bisogno di conoscere il tuo indirizzo IP per consegnare i messaggi. Gli indirizzi IP vengono utilizzati solo per la connettività e non vengono conservati né esposti. Per la massima privacy, consigliamo di usare Delta Chat con una **VPN**.

## I tuoi messaggi, il tuo dispositivo

Delta Chat memorizza i messaggi crittografati **solo sul tuo dispositivo**. Non esiste alcun backup cloud controllato da un'azienda.

Sui server Chatmail, i messaggi sono conservati **solo temporaneamente** per la consegna — di solito per poche ore. Dopo la consegna, vengono rimossi dal server. Questo è fondamentalmente diverso da servizi come Telegram, dove tutti i messaggi e i gruppi normali sono archiviati permanentemente sui loro server.

## Contatti verificati

Per la massima sicurezza, Delta Chat supporta i **contatti verificati**. Quando incontri qualcuno di persona e scansionate i rispettivi codici QR, create un legame crittografico che protegge la vostra conversazione contro attacchi avanzati come l'intercettazione man-in-the-middle.

I gruppi verificati fanno un ulteriore passo avanti — ogni membro deve essere verificato, creando un canale di comunicazione davvero fidato.

## Decentralizzazione = Resilienza

Poiché Delta Chat utilizza la rete email, **non esiste un singolo punto di guasto**:

- Se un server va offline, solo i suoi utenti ne risentono. Tutti gli altri continuano a chattare.
- Nessuna azienda può chiudere l'intera rete con una sola decisione.
- Se un governo blocca un server, puoi passare a un altro o gestirne uno tuo.
- Anche configurare un proprio server è semplice e costa meno di 10 € al mese.

Questo rende Delta Chat estremamente **resistente alla censura e alle interruzioni**.

## Open source = Fiducia

Tutto il codice di Delta Chat è open source. Gli esperti di sicurezza possono **esaminare** il codice, e non ci sono **funzionalità nascoste** né raccolte segrete di dati. Non devi fidarti delle promesse di un'azienda — puoi verificare tutto personalmente.

## Come si confronta

<ComparisonTable 
  title="Delta Chat vs Altri messenger"
  headers={messengerHeaders}
  rows={messengerRows}
/>

<ComparisonTable 
  title="Confronto con altri sistemi E2EE" 
  headers={e2eeHeaders}
  rows={e2eeRows} 
/>
