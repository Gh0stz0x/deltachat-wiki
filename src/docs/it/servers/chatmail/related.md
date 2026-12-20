---
title: Sviluppi della community
description: Progetti correlati e implementazioni alternative di Chatmail.
category: Server
---

# Sviluppi della community

Lo sviluppo attivo si svolge nel repository GitHub [chatmail/relay](https://github.com/chatmail/relay).

Puoi consultare il [tag 'chatmail' sul forum support.delta.chat](https://support.delta.chat/tag/chatmail) e chiedere di essere aggiunto a una chat di supporto non pubblica per il debug di eventuali problemi.

Conosciamo tre iniziative di implementazione alternativa in corso:

- **[Mox](https://github.com/mjl-/mox)**: Un server email scritto in Go. È in corso il lavoro per supportare tutte le funzionalità e le impostazioni di configurazione necessarie per operare come relay Chatmail.
- **[Madmail](https://github.com/omidz4t/madmail)**: Un fork sperimentale di [Maddy Mail Server](https://maddy.email/) ottimizzato per i deployment Chatmail. Offre una soluzione a singolo binario.
- **[Chatmail Cookbook](https://github.com/feld/chatmail-cookbook)**: Un Chef Cookbook per implementare un server relay. Supporta FreeBSD e utilizza DNS-01 per la convalida dei certificati.
