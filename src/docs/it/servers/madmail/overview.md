---
title: Introduzione a Madmail
description: Panoramica del progetto Madmail, un fork di Maddy ottimizzato per Delta Chat.
category: Server
---

# Madmail

**Madmail** è un fork specializzato di [Maddy Mail Server](https://maddy.email/), ottimizzato appositamente per funzionare come server **Chatmail** ad alte prestazioni e facile da distribuire per Delta Chat.

A differenza del relay Chatmail standard (che utilizza una combinazione di Postfix, Dovecot e script Python), Madmail offre una **soluzione a singolo binario** che integra tutti i componenti necessari.

## Funzionalità principali

- **Singolo binario**: Non è necessario gestire installazioni separate di Dovecot, Postfix e Nginx.
- **Registrazione automatica**: Creazione dell'account «just-in-time» durante il primo accesso.
- **TURN integrato**: Supporto integrato per le chiamate WebRTC.
- **Proxy Shadowsocks**: Proxy ristretto integrato per migliorare la connettività.
- **Politica No Log**: Meccanismi per la privacy profondamente integrati per ridurre al minimo l'archiviazione dei metadati.
- **Politica solo PGP**: Imposizione opzionale della crittografia end-to-end per tutta la posta in entrata e in uscita.

## Perché scegliere Madmail?

Madmail è progettato per chi desidera un server **«tutto incluso»**, estremamente facile da installare e mantenere, soprattutto su hardware con risorse limitate come Raspberry Pi o piccoli VPS.

## Risorse
- [Repository GitHub](https://github.com/themadorg/madmail)
- [Release e binari](https://github.com/themadorg/madmail/releases)
