---
title: Stato condiviso delle applicazioni web
description: Panoramica sulla gestione dello stato delle applicazioni in un ambiente decentralizzato.
category: webxdc
order: 4
---

# Stato condiviso delle applicazioni web

In una tipica applicazione web multi-utente,
i client scaricano il codice sorgente dell'app da un server HTTP centrale
e si affidano a esso per inoltrare i messaggi agli altri utenti.
In questo [modello client-server](https://en.wikipedia.org/wiki/Client%E2%80%93server_model),
il server può sfruttare la propria posizione centrale di autorità
per garantire che tutti i client connessi ricevano i messaggi nello stesso ordine.

Sebbene le _applicazioni webxdc_ possano essere usate in situazioni
in cui tutti i membri di una determinata chat sono ospitati da un unico server,
la specifica non presuppone che sia così
ed è anzi pensata per supportare sia modalità di funzionamento federate (multi-server)
sia completamente [peer-to-peer](https://en.wikipedia.org/wiki/Peer-to-peer).
Inoltre, i messenger che supportano webxdc e implementano la messaggistica offline-first
introducono ritardi arbitrari nella consegna dei messaggi.
Client diversi possono quindi ricevere aggiornamenti in ordini molto diversi
e di conseguenza applicare tali aggiornamenti in sequenze che producono risultati contrastanti.

Esistono diverse strategie e tecnologie
per evitare o risolvere tali conflitti.
La specifica webxdc è deliberatamente agnostica rispetto al loro utilizzo,
lasciando agli autori delle app la libertà di scegliere l'approccio
più adatto alle proprie esigenze.

Questo capitolo:

* descrive i modi comuni in cui lo stato può desincronizzarsi in un contesto peer-to-peer
* fornisce un'introduzione ai **CRDT** (Conflict-free Replicated Data Types)
e illustra in quali circostanze il loro uso è vantaggioso
* dimostra come adattare un'applicazione per usare i CRDT
al fine di sincronizzare in modo coerente lo stato condiviso
tra più utenti o dispositivi mediante esempi pratici
