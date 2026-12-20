---
title: Panoramica tecnica
description: Architettura tecnica e dettagli operativi di un relay Chatmail.
category: Server
---

# Panoramica tecnica

## Directory del repository del relay

Il [repository del relay Chatmail](https://github.com/chatmail/relay/tree/main/) ha quattro directory principali.

### scripts
[scripts](https://github.com/chatmail/relay/tree/main/scripts) offre due strumenti di utilità per chi inizia:
- `initenv.sh` installa un ambiente Python virtualenv locale e le dipendenze necessarie.
- Lo script `scripts/cmdeploy` consente di eseguire lo strumento da riga di comando `cmdeploy` nell'ambiente virtuale Python locale.

### cmdeploy
La directory `cmdeploy` contiene il pacchetto Python e lo strumento da riga di comando per configurare un relay Chatmail da remoto tramite SSH:
- `cmdeploy init` crea localmente il file di configurazione `chatmail.ini`.
- `cmdeploy run` utilizza [pyinfra](https://pyinfra.com) per installare o aggiornare automaticamente tutti i componenti Chatmail su un relay.

I componenti di sistema distribuiti di un relay Chatmail sono:
- **Postfix**: il Mail Transport Agent (MTA).
- **Dovecot**: il Mail Delivery Agent (MDA).
- **filtermail**: impedisce alle email non crittografate di uscire o entrare nel servizio.
- **Nginx**: serve la pagina web e l'informativa sulla privacy.
- **acmetool**: gestisce i certificati TLS.
- **OpenDKIM**: firma i messaggi e convalida quelli in entrata.
- **mtail**: raccoglie metriche anonimizzate.
- **Iroh relay**: aiuta i dispositivi client a stabilire connessioni P2P.
- **TURN**: abilita le chiamate WebRTC quando il P2P non riesce.

### chatmaild
[chatmaild](https://github.com/chatmail/relay/tree/main/chatmaild) è un pacchetto Python contenente piccoli servizi per:
- **doveauth**: implementa la creazione degli indirizzi al primo accesso.
- **chatmail-metadata**: gestisce i token per le notifiche push e le impostazioni utente.
- **chatmail-expire**: elimina gli utenti inattivi.
- **lastlogin**: tiene traccia delle date dell'ultimo accesso.
- **metrics**: mostra le metriche del relay.

### www
[www](https://github.com/chatmail/relay/tree/main/www) contiene i file del sito web.

## Diagramma delle dipendenze del relay Chatmail

```mermaid
graph LR;
    letsencrypt --- |80|acmetool-redirector;
    acmetool-redirector --- |443|nginx-right(["nginx (external)"]);
    nginx-external --- |465|postfix;
    nginx-external(["nginx (external)"]) --- |8443|nginx-internal["nginx (internal)"];
    nginx-internal --- website["Website /var/www/html"];
    nginx-internal --- newemail.py;
    nginx-internal --- autoconfig.xml;
    certs-nginx[("TLS certs /var/lib/acme")] --> nginx-internal;
    systemd-timer --- chatmail-metrics;
    systemd-timer --- acmetool;
    systemd-timer --- chatmail-expire-daily;
    systemd-timer --- chatmail-fsreport-daily;
    chatmail-metrics --- website;
    acmetool --> certs[("TLS certs /var/lib/acme")];
    nginx-external --- |993|dovecot;
    postfix --- |SASL|dovecot;
    autoconfig.xml --- postfix;
    autoconfig.xml --- dovecot;
    postfix --- |10080|filtermail-outgoing;
    postfix --- |10081|filtermail-incoming;
    filtermail-outgoing --- |10025 reinject|postfix;
    filtermail-incoming --- |10026 reinject|postfix;
    dovecot --- |doveauth.socket|doveauth;
    dovecot --- |message delivery|maildir["maildir /home/vmail/.../user"];
    dovecot --- |lastlogin.socket|lastlogin;
    dovecot --- chatmail-metadata;
    lastlogin --- maildir;
    doveauth --- maildir;
    chatmail-expire-daily --- maildir;
    chatmail-fsreport-daily --- maildir;
    chatmail-metadata --- iroh-relay;
    chatmail-metadata --- |encrypted device token| notifications.delta.chat;
    certs-nginx --> postfix;
    certs-nginx --> dovecot;
```

## Dettagli operativi di un relay Chatmail

### Struttura della directory delle caselle di posta
Gli indirizzi Chatmail appena creati hanno una directory della casella di posta contenente:
- `password`: file della password con salt.
- `enforceE2EEincoming`: se presente, rifiuta i messaggi in chiaro.
- `dovecot*`, `cur`, `new`, `tmp`: stato standard Maildir / Dovecot.

### Porte attive
- 25 (SMTP), 587 (SUBMISSION), 465 (SUBMISSIONS)
- 143 (IMAP), 993 (IMAPS)
- 80 (HTTP), 443 (HTTPS), 8443 (HTTPS-ALT)
- 3478 UDP (STUN/TURN)

### Autenticazione del dominio email (DKIM)
I relay Chatmail impongono **DKIM** (RFC 6376) per le email in entrata. Viene applicato un allineamento **DMARC** rigoroso (`adkim=s`). I messaggi in entrata senza firma DKIM valida vengono rifiutati con un errore `"5.7.1 No valid DKIM signature found"`.

### Requisiti TLS
Postfix è configurato per richiedere un certificato TLS valido. Se le email non arrivano, assicurati che il tuo relay disponga di una catena di certificati TLS valida.

## Architettura di `cmdeploy`
`cmdeploy` utilizza [pyinfra](https://pyinfra.com) per il deployment. Esegue tre fasi:
1. **Installazione**: installazione del software su tutti i deployment.
2. **Configurazione**: personalizzazioni specifiche del deployment.
3. **Attivazione**: abilitazione dei servizi.
