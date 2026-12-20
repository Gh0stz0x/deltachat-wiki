---
title: "Guida rapida - Scrivi un bot"
description: Crea un bot echo in Python usando deltabot-cli.
category: Bot
---

# Scrivi un bot

Per iniziare, costruiamo un bot "echo" in Python. Per ogni messaggio che gli invii, risponderà con lo stesso testo.
Puoi consultare questo [repository di esempio](https://github.com/deltachat-bot/echo) per soluzioni in diversi linguaggi di programmazione!

## Configurazione dell'ambiente virtuale

Prima creiamo un ambiente virtuale Python dove possiamo installare e testare in sicurezza le dipendenze necessarie:

```sh
pip install virtualenv
virtualenv .venv
source .venv/bin/activate
```

## Installazione delle dipendenze

Ora che abbiamo un ambiente virtuale attivo per i test, installiamo `deltabot-cli`, un framework di alto livello che semplifica la scrittura dei bot e velocizza lo sviluppo:

```sh
pip install deltabot-cli
```

## Creazione del file di script Python

Ora crea un file chiamato `echobot.py` dove inserirai il codice del tuo bot. Per prima cosa importiamo le dipendenze che useremo:

```python
from deltabot_cli import BotCli
from deltachat2 import MsgData, events
```

## Configurazione della CLI del bot

Ora impostiamo l'interfaccia a riga di comando del bot:

```python
cli = BotCli("echobot")
```

Questo crea un oggetto `cli` che userà `echobot` come nome predefinito per la cartella di configurazione del bot (es. `~/.config/echobot/` su Linux).

## Gestione dei messaggi in arrivo

Con l'oggetto `cli` possiamo ora registrare i gestori di eventi:

```python
@cli.on(events.NewMessage)
def echo(bot, accid, event):
    msg = event.msg
    reply = MsgData(text=msg.text)
    bot.rpc.send_msg(accid, msg.chat_id, reply)
```

La riga `@cli.on(events.NewMessage)` indica che la funzione seguente verrà chiamata quando viene ricevuto un nuovo messaggio. La funzione riceve questi parametri:
- `bot`: l'istanza del bot,
- `accid`: l'ID dell'account su cui è stato ricevuto il messaggio (rilevante per un bot che utilizza più account)
- `event`: l'oggetto evento. Poiché stiamo ascoltando `NewMessage`, `event` offre informazioni sul messaggio ricevuto:
  - `event.msg` è un oggetto che descrive il messaggio ricevuto
  - `event.command` e `event.payload` sono stringhe contenenti il comando inviato dall'utente e il relativo payload. Ad esempio, se l'utente ha inviato un messaggio con testo `/uppercase hello`, allora `event.command == "/uppercase"` e `event.payload == "hello"`.

  Per il nostro bot echo non abbiamo bisogno di comandi, quindi accediamo direttamente all'oggetto del messaggio in arrivo tramite `event.msg`.

Con `reply = MsgData(text=msg.text)` creiamo un oggetto di risposta con lo stesso testo del messaggio in arrivo.

Usiamo `bot.rpc.send_msg(accid, msg.chat_id, reply)` per inviare il messaggio di risposta nella stessa chat in cui è stato ricevuto il messaggio originale. L'oggetto `bot.rpc` permette di interagire con l'[API di chatmail core](https://github.com/chatmail/core/blob/main/deltachat-jsonrpc/src/api.rs).

## Avvio della CLI

Quando eseguiamo lo script `echobot.py`, dobbiamo avviare la CLI del bot in modo che gli eventi vengano elaborati:

```python
if __name__ == "__main__":
    cli.start()
```

Questo dota il nostro bot di una CLI completa con opzioni per configurarlo ed eseguirlo!

## Codice sorgente completo

Ecco fatto! Abbiamo un bot echo perfettamente funzionante; ecco il codice sorgente completo dello script `echobot.py`:

```python
from deltabot_cli import BotCli
from deltachat2 import MsgData, events

cli = BotCli("echobot")

@cli.on(events.NewMessage)
def echo(bot, accid, event):
    msg = event.msg
    reply = MsgData(text=msg.text)
    bot.rpc.send_msg(accid, msg.chat_id, reply)

if __name__ == "__main__":
    cli.start()
```

## Testare il bot

Ora è il momento di mettere alla prova il nostro nuovo bot!

### Configurazione

Prima creiamo il profilo Chatmail del bot:

```sh
python ./echobot.py init DCACCOUNT:https://nine.testrun.org/new
```

**SUGGERIMENTO:** Useremo il relay Chatmail `nine.testrun.org`, ma puoi registrare un nuovo account su molti altri [relay Chatmail](https://chatmail.at/relays) esistenti.

Dopo aver creato il profilo, possiamo personalizzare il nome visualizzato, l'avatar e il messaggio di stato/descrizione del bot:

```sh
python ./echobot.py config displayname "My Echo Bot"
python ./echobot.py config selfstatus "Hi, I am an echo-bot"
python ./echobot.py config selfavatar "./bot-avatar.png"
```

### Ottenere il link di invito alla chat del bot

Per entrare in contatto con il bot dobbiamo ottenere il suo link di invito:

```sh
python ./echobot.py link
```

Il link di invito del bot verrà stampato nel terminale: aprilo con il tuo client Delta Chat oppure nel browser e scansiona il codice QR. L'invito alla chat verrà accettato dal bot non appena gli permetterai di elaborare i messaggi in arrivo; continua al passaggio successivo.

### Avviare il bot

Finalmente è arrivato il momento di iniziare a chattare con il tuo bot!
Indichiamo al bot di andare online ed elaborare i messaggi usando il comando:

```sh
python ./echobot.py serve
```

Ora apri Delta Chat: dovresti già avere una chat con il bot. Prova a inviargli "ciao" o qualsiasi altro messaggio di testo!

### Prossimi passi

Congratulazioni! Hai imparato le basi per creare ed eseguire un bot di Delta Chat!

Approfondimenti:

* [Riferimento eventi](./events)
* [Pagina di deltabot-cli](https://github.com/deltachat-bot/deltabot-cli-py)
* [Libreria deltachat2 usata da deltabot-cli](https://github.com/adbenitez/deltachat2)
* [Esempi di implementazione del bot echo in diversi linguaggi](https://github.com/deltachat-bot/echo)
* [Documentazione TypeScript generata](https://js.jsonrpc.delta.chat/classes/RawClient.html)
  (Non esiste una documentazione generata automaticamente per l'API Python, ma l'API TypeScript è molto simile alle funzioni richiamabili su `event.rpc`)

**NOTA:** Le librerie `deltabot-cli` e `deltachat2` sono in fase di sviluppo e manca ancora una documentazione completa; per ora dovrai fare riferimento agli esempi forniti e al loro codice sorgente.
Per un elenco dei metodi JSON-RPC disponibili [clicca qui](https://github.com/chatmail/core/blob/main/deltachat-jsonrpc/src/api.rs)
