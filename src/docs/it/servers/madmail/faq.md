---
title: FAQ su Madmail
description: Domande frequenti sulla gestione di un server Madmail.
category: Server
---

# Domande frequenti

## Qual è il consumo di risorse di Madmail?
Per un piccolo server personale non serve molto più di **1 GiB di RAM** e pochissimo spazio su disco. È estremamente leggero e può funzionare anche su un Raspberry Pi.

## Come si confronta Madmail con MailCow o Mail-In-The-Box?
MailCow e MIAB sono raccolte di molti componenti software separati (Dovecot, Postfix, ecc.) gestiti insieme. Madmail è un **singolo binario** che implementa un sottoinsieme di quelle funzionalità. È molto più semplice da distribuire e non dipende da Docker.

## Esiste un'interfaccia web per l'amministrazione?
La maggior parte dell'amministrazione avviene tramite l'interfaccia a riga di comando (comando `maddy`). Tuttavia, Madmail include una semplice interfaccia web per l'onboarding e la registrazione.

## Posso usare un dominio personalizzato?
Sì, puoi usare un dominio personalizzato. Durante l'installazione, indica semplicemente il tuo dominio al posto dell'indirizzo IP.

## Perché le mie email finiscono nello spam su Gmail/Outlook?
I provider delle Big Tech utilizzano sistemi di reputazione opachi. Assicurati di avere:
1. **rDNS (Reverse DNS)** configurato correttamente per il tuo IP.
2. Record **DKIM/SPF/DMARC validi** (Madmail gestisce DKIM automaticamente).
3. Un IP pulito che non sia presente in alcuna blacklist.

## Madmail supporta il filtraggio antispam?
Per impostazione predefinita, Madmail è un relay minimale focalizzato sull'applicazione delle politiche del mittente (DKIM/TLS). Tuttavia, puoi integrare [rspamd](https://rspamd.com/) per un filtraggio più avanzato.

## È pronto per la produzione?
Madmail è considerato «beta», ma è abbastanza stabile per molti server personali e di community. È utilizzato attivamente da centinaia di utenti Delta Chat in tutto il mondo.
