---
title: Primi passi
description: Scopri come creare e condividere app webxdc.
category: webxdc
order: 2
---

# Primi passi

<script>
    import VideoPlayer from '$lib/components/VideoPlayer.svelte';
</script>

Webxdc porta le web app nelle chat dei messenger,
in un semplice formato di file contenente HTML5, CSS, JavaScript e altri asset.
Tutta l'autenticazione, la gestione delle identità, la scoperta sociale e il trasporto dei messaggi
sono delegati al messenger ospitante, che esegue il file contenitore dell'app webxdc
e inoltra i messaggi di aggiornamento dell'applicazione tra gli utenti dell'app,
permettendo a ogni app di ereditare le funzionalità offline-first e di crittografia end-to-end
implementate dal messenger ospitante.

<VideoPlayer src="https://webxdc.org/assets/just-web-apps.mp4" />

[guarda "just web apps" su YouTube](https://www.youtube.com/watch?v=I1K4pBvb2pI)

## Un semplice esempio

I messenger [Delta Chat](https://delta.chat) (basato su e-mail)
e [Cheogram](https://cheogram.com) (basato su XMPP)
supportano le [app webxdc](https://webxdc.org/apps), che funzionano su entrambi i messenger senza alcuna modifica.

Il seguente `index.html` mostra un'app webxdc completa, con un campo di input visualizzato su tutti i peer. I dati inviati dal campo di input vengono consegnati a tutti i membri della chat.

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8"/>
    <script src="webxdc.js"></script>
  </head>
  <body>
    <input id="input" type="text"/>
    <a href="" onclick="sendMsg(); return false;">Send</a>
    <p id="output"></p>
    <script>
      function sendMsg() {
        msg = document.getElementById("input").value;
        window.webxdc.sendUpdate({payload: msg}, 'Someone typed "'+msg+'".');
      }
    
      function receiveUpdate(update) {
        document.getElementById('output').innerHTML += update.payload + "<br>";
      }
      window.webxdc.setUpdateListener(receiveUpdate, 0);
    </script>
  </body>
</html>
```

Per impacchettare l'app come file `.xdc`, comprimi in formato ZIP la directory che contiene `index.html` e tutti i file correlati:

```shell
(cd PATH_TO_DIR && zip -9 --recurse-paths - *) > myapp.xdc
```

Ora è possibile condividere il file `myapp.xdc` in qualsiasi chat: i destinatari possono premere "Avvia" per iniziare a usare l'app, inserire testo nel campo di input e inviarsi aggiornamenti a vicenda.

Per simulare più partecipanti alla chat nel browser, prova [Hello](https://github.com/webxdc/hello) come esempio minimale; include tutto il necessario per eseguire l'app e non richiede alcun sistema di build.

Lo [strumento di simulazione webxdc-dev](https://github.com/webxdc/webxdc-dev) è lo strumento consigliato
per sviluppare app webxdc, poiché consente la simulazione multi-utente
e permette di osservare i messaggi di rete tra le istanze dell'app.
Tuttavia, non è necessario alcun messenger per sviluppare un'app webxdc con lo strumento `webxdc-dev`.

## Altri esempi

[webxdc su Codeberg](https://codeberg.org/webxdc) e [webxdc su GitHub](https://github.com/webxdc)
contengono esempi curati di app webxdc.

Il [webxdc store](https://webxdc.org/apps) contiene app webxdc funzionanti che puoi usare fin da subito.
Ogni app include un link al "codice sorgente" così da poter imparare e farne un fork liberamente.
Puoi [inviare la tua app FOSS](https://codeberg.org/webxdc/xdcget/src/branch/main/SUBMIT.md) per l'inclusione nello store curato.

## Nozioni utili per lo sviluppo di app webxdc

Sviluppare e distribuire un'app webxdc è fondamentalmente più semplice rispetto a
sviluppare e mantenere un server HTTP dedicato sempre online.
Tuttavia, esistono indubbiamente delle complessità nel mantenere uno stato coerente della web app
tra i dispositivi degli utenti, un problema tipico di qualsiasi sistema di rete Peer-to-Peer (P2P).
Anche se non approfondisci l'argomento nei dettagli, leggere [Stato condiviso delle applicazioni web](./shared-state/)
ti introduce alla terminologia e ad alcune considerazioni essenziali,
con un'attenzione particolare a webxdc e consigli pratici.


## Partecipare allo sviluppo

- [Forum di supporto](https://support.delta.chat/c/webxdc/20): la categoria webxdc sul forum di Delta Chat è uno spazio dove fare domande e annunciare i tuoi progetti di app. Accedi al [forum](https://support.delta.chat) tramite Delta Chat, GitHub o creando un nome utente e una password.

- Se hai domande sul supporto Webxdc nel messenger Cheogram basato su XMPP, visita
  il [canale del forum di Cheogram](https://anonymous.cheogram.com/discuss@conference.soprani.ca).

- Annunci: gli sviluppi relativi a Delta Chat e Webxdc possono essere
  seguiti sul [Fediverso](https://chaos.social/@delta).
