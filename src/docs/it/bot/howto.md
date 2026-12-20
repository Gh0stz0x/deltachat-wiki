---
title: Come eseguire un bot
description: Guida su come eseguire un bot di Delta Chat.
category: Bot
---

# Come eseguire un bot di Delta Chat

Per eseguire un bot di Delta Chat non serve essere un programmatore né un amministratore di sistema esperto.
In pratica va bene qualsiasi computer, purché possa connettersi al tuo provider email.
Per fare delle prove, va benissimo anche il tuo computer locale. :)

### Requisiti
I dettagli dipendono dal bot che scegli.
Leggi la sua documentazione (vedi i link qui sotto).

In generale ti servono:
* una connessione a internet,
* un'installazione del linguaggio di programmazione usato dal bot (es. Python o NodeJS),
* e alcuni pacchetti software aggiuntivi (niente paura, l'installazione non è complicata).

Alcuni bot hanno queste dipendenze già impacchettate in un'immagine container: in quel caso ti serve solo la possibilità di eseguire un container (es. con Docker o Podman).

### Configurazione
Ogni bot di Delta Chat richiede almeno un indirizzo email e una password: dopotutto un bot di Delta Chat è sostanzialmente un client email per scopi specifici.

Potrebbero esserci passaggi di preparazione aggiuntivi descritti nella documentazione del bot, quindi non dimenticare di leggerla.

> **Suggerimento**: scegli un provider email che non filtri, blocchi o ritardi le email in entrata o in uscita. Con un buon provider email i messaggi raggiungono gli interlocutori in pochi secondi; provider scadenti possono causare lunghi ritardi.

### Esecuzione
Se non usi un'immagine container, avvierai il bot eseguendo un comando. Per mantenerlo attivo anche dopo aver chiuso la sessione, puoi usare uno strumento come [tmux](https://github.com/tmux/tmux/).

## Bot

Abbiamo iniziato a raccogliere bot pronti all'uso [nel nostro forum](https://support.delta.chat/c/bots): dai un'occhiata!

Il forum è anche il posto giusto per fare domande o chiedere aiuto in caso di problemi. Non esitare a scrivere :)

## Riferimenti
* [Riferimento eventi](./events)
