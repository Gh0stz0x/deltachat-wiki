---
title: Riferimento eventi
description: Elenco completo degli eventi di Delta Chat Core e del loro significato.
category: Bot
---

# Eventi di Delta Chat Core

Questo è un elenco completo degli eventi emessi dal motore Delta Chat Core. I bot dovrebbero ascoltare questi eventi per reagire alle varie attività come messaggi in arrivo, cambiamenti di connettività o aggiornamenti di configurazione.

| Nome evento | Descrizione |
| :--- | :--- |
| **DC_EVENT_ACCOUNTS_BACKGROUND_FETCH_DONE** | Indica che il recupero in background è stato completato (o è scaduto per timeout). |
| **DC_EVENT_ACCOUNTS_CHANGED** | Informa che l'elenco degli account è cambiato (un account è stato rimosso o aggiunto, oppure l'ordine degli account è cambiato). Questo evento viene emesso solo dal gestore account. |
| **DC_EVENT_ACCOUNTS_ITEM_CHANGED** | Informa che una proprietà dell'account come `is_configured`, `displayname`, `selfavatar` o `private_tag` è cambiata. |
| **DC_EVENT_CALL_ENDED** | Una chiamata in entrata o in uscita è terminata, oppure non è stata accettata entro 1 minuto. |
| **DC_EVENT_CHANNEL_OVERFLOW** | Informa che alcuni eventi sono stati saltati a causa di un overflow del canale degli eventi. |
| **DC_EVENT_CHAT_DELETED** | La chat è stata eliminata. |
| **DC_EVENT_CHAT_EPHEMERAL_TIMER_MODIFIED** | Il timer dei messaggi effimeri della chat è stato modificato. |
| **DC_EVENT_CHAT_MODIFIED** | La chat è stata modificata (es. titolo, avatar o membri). |
| **DC_EVENT_CHATLIST_CHANGED** | Informa che l'insieme delle chat o l'ordine delle chat nell'elenco è cambiato. |
| **DC_EVENT_CHATLIST_ITEM_CHANGED** | Informa che tutti o un singolo elemento dell'elenco chat sono cambiati e devono essere ridisegnati. Se `chat_id` è 0, tutte le chat visibili devono essere ridisegnate. |
| **DC_EVENT_CONFIG_SYNCED** | Un valore di configurazione sincronizzato tra più dispositivi è cambiato. |
| **DC_EVENT_CONFIGURE_PROGRESS** | Informa sull'avanzamento della configurazione avviata da `dc_configure()`. |
| **DC_EVENT_CONNECTIVITY_CHANGED** | La connettività verso il server è cambiata (es. connessione in corso, online, offline). |
| **DC_EVENT_CONTACTS_CHANGED** | Uno o più contatti sono stati creati, rinominati, verificati, bloccati o eliminati. |
| **DC_EVENT_DELETED_BLOB_FILE** | Emesso quando un file blob (immagine/allegato) è stato eliminato correttamente. |
| **DC_EVENT_ERROR** | L'utilizzatore della libreria dovrebbe segnalare un errore all'utente finale. |
| **DC_EVENT_ERROR_SELF_NOT_IN_GROUP** | Non è possibile eseguire un'azione perché richiede di essere membro del gruppo. |
| **DC_EVENT_IMAP_CONNECTED** | Emesso quando la connessione IMAP è stata stabilita e l'accesso è riuscito. |
| **DC_EVENT_IMAP_INBOX_IDLE** | Emesso prima di entrare in modalità IDLE sulla cartella Posta in arrivo (Inbox). |
| **DC_EVENT_IMAP_MESSAGE_DELETED** | Emesso quando un messaggio è stato contrassegnato con successo come eliminato sul server IMAP. |
| **DC_EVENT_IMAP_MESSAGE_MOVED** | Emesso quando un messaggio è stato spostato con successo su IMAP. |
| **DC_EVENT_IMEX_FILE_WRITTEN** | È stato esportato un file (es. durante backup/esportazione). |
| **DC_EVENT_IMEX_PROGRESS** | Informa sull'avanzamento dell'importazione/esportazione avviata da `dc_imex()`. |
| **DC_EVENT_INCOMING_CALL** | È stata ricevuta una chiamata in entrata. |
| **DC_EVENT_INCOMING_CALL_ACCEPTED** | Il destinatario ha accettato una chiamata in entrata su questo o un altro dispositivo. |
| **DC_EVENT_INCOMING_MSG** | Un nuovo messaggio è stato ricevuto e salvato nel database. |
| **DC_EVENT_INCOMING_MSG_BUNCH** | Il download di un gruppo di messaggi è appena terminato. |
| **DC_EVENT_INCOMING_REACTION** | È stata ricevuta una reazione a un proprio messaggio inviato. |
| **DC_EVENT_INCOMING_WEBXDC_NOTIFY** | Una Webxdc richiede la notifica di un messaggio informativo o di un riepilogo aggiornato. |
| **DC_EVENT_INFO** | Una stringa informativa è stata scritta nel log. |
| **DC_EVENT_LOCATION_CHANGED** | La posizione di uno o più contatti è cambiata. |
| **DC_EVENT_MSG_DELETED** | Un singolo messaggio è stato eliminato. |
| **DC_EVENT_MSG_DELIVERED** | Un singolo messaggio è stato inviato correttamente e ricevuto dal provider. |
| **DC_EVENT_MSG_FAILED** | Non è stato possibile inviare un singolo messaggio. |
| **DC_EVENT_MSG_READ** | Un singolo messaggio è stato contrassegnato come letto dal destinatario. |
| **DC_EVENT_MSGS_CHANGED** | Messaggi o chat sono cambiati; notifica generale per aggiornare l'interfaccia utente. |
| **DC_EVENT_MSGS_NOTICED** | I messaggi sono stati contrassegnati come notati o visualizzati dall'utente. |
| **DC_EVENT_NEW_BLOB_FILE** | Emesso quando un nuovo file blob (allegato/avatar) è stato scritto correttamente. |
| **DC_EVENT_OUTGOING_CALL_ACCEPTED** | Una chiamata effettuata tramite `dc_place_outgoing_call()` è stata accettata dal destinatario. |
| **DC_EVENT_REACTIONS_CHANGED** | Le reazioni ai messaggi (mi piace, risposte con emoji) sono cambiate. |
| **DC_EVENT_SECUREJOIN_INVITER_PROGRESS** | Avanzamento di un handshake SecureJoin dal punto di vista di chi invita. |
| **DC_EVENT_SECUREJOIN_JOINER_PROGRESS** | Avanzamento di un handshake SecureJoin dal punto di vista di chi si unisce. |
| **DC_EVENT_SELFAVATAR_CHANGED** | L'avatar dell'utente è cambiato. |
| **DC_EVENT_SMTP_CONNECTED** | Emesso quando la connessione SMTP è stata stabilita e l'accesso è riuscito. |
| **DC_EVENT_SMTP_MESSAGE_SENT** | Emesso quando un messaggio è stato inviato con successo al server SMTP. |
| **DC_EVENT_TRANSPORTS_MODIFIED** | Un relay di trasporto è stato aggiunto/eliminato o il predefinito è cambiato. |
| **DC_EVENT_WARNING** | Una stringa di avviso è stata scritta nel log. |
| **DC_EVENT_WEBXDC_INSTANCE_DELETED** | È stato eliminato un messaggio che conteneva un'istanza Webxdc. |
| **DC_EVENT_WEBXDC_REALTIME_ADVERTISEMENT** | È stato ricevuto un annuncio per la comunicazione su canale peer-to-peer effimero. |
| **DC_EVENT_WEBXDC_REALTIME_DATA** | Dati ricevuti su un canale peer-to-peer effimero. |
| **DC_EVENT_WEBXDC_STATUS_UPDATE** | Ricevuto un aggiornamento di stato Webxdc (per la sincronizzazione dello stato). |
