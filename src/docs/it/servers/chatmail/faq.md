---
title: Domande frequenti
description: Domande comuni sui relay Chatmail e sul loro funzionamento.
category: Server
---

# Domande frequenti

## Qual è la differenza tra i relay Chatmail e i server email classici?

Un relay Chatmail è una configurazione minimale di Mail Transport Agent (MTA) che va oltre ciò che offrono i server email classici:

- **Zero State:** Nessuna raccolta di dati privati o metadati, i messaggi vengono eliminati automaticamente, utilizzo ridotto del disco.
- **Istantaneo/In tempo reale:** Consegna dei messaggi in meno di un secondo, streaming P2P in tempo reale, notifiche push rispettose della privacy per Apple, Google e [Ubuntu Touch](https://docs.ubports.com/en/latest/appdev/guides/pushnotifications.html).
- **Sicurezza rigorosa:** Accetta solo TLS rigoroso, DKIM e OpenPGP con metadati ridotti al minimo.
- **Federazione affidabile e decentralizzazione:** Nessun filtro antispam né controlli sulla reputazione IP; la federazione si basa su standard e protocolli IETF consolidati.

## Come funziona l'interoperabilità con i server email classici?

In generale, i relay Chatmail interoperano bene con i server email classici. Tuttavia, alcuni relay Chatmail possono essere bloccati dai provider email delle Big Tech che utilizzano tecniche proprietarie e poco trasparenti per analizzare le email in chiaro, oppure perché si affidano a discutibili sistemi di reputazione IP.

**I relay Chatmail, invece, usano e richiedono una crittografia robusta, permettendo a chiunque di partecipare senza doversi sottoporre alle restrizioni delle Big Tech.**

## Come vengono gestiti i relay Chatmail? Posso gestirne uno io stesso?

I relay Chatmail sono progettati per essere molto economici da gestire e sono generalmente autofinanziati. Tutti i relay vengono distribuiti e aggiornati automaticamente usando il [repository chatmail/relay](https://github.com/chatmail/relay). Sono composti da componenti standard (Postfix, Dovecot) e pensati per funzionare in autonomia. Possono girare anche su hardware modesto come un Raspberry Pi.

## Quanto sono affidabili i relay Chatmail?

I relay Chatmail impongono la crittografia end-to-end e client come [Delta Chat](https://delta.chat) la applicano autonomamente. La protezione include file multimediali allegati, nomi visualizzati degli utenti, avatar e nomi dei gruppi. Ciò che resta visibile agli operatori sono la data del messaggio e gli indirizzi del mittente e del destinatario.

Per ulteriori informazioni, consulta le [FAQ di Delta Chat su crittografia e sicurezza](https://delta.chat/en/help#e2ee).
