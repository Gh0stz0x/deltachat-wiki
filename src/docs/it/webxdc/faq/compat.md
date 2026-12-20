---
title: Compatibilità
description: Documentazione sulla compatibilità per webxdc.
category: FAQ
---


# Compatibilità

### Pratiche sconsigliate

- `document.cookie` notoriamente non funziona su desktop e iOS — usa invece `localStorage`
- Gli eventi `unload`, `beforeunload` e `pagehide` notoriamente non funzionano su iOS e sono inaffidabili su altri sistemi
  (inoltre in parte sconsigliati da [Mozilla](https://developer.mozilla.org/en-US/docs/Web/API/Window/unload_event)) — usa invece `visibilitychange`
- `<title>` e `document.title` vengono ignorati da Webxdc;
  usa invece la proprietà `name` in `manifest.toml`
- Le funzionalità JavaScript più recenti potrebbero non funzionare su tutte le webview;
  potrebbe essere utile effettuare il transpiling del codice verso una versione precedente di JS,
  ad esempio con <https://babeljs.io>
- `<a href="https://example.org/foo">` e altri link esterni sono bloccati per definizione;
  incorpora invece i contenuti o usa un link `mailto:` per offrire un modo per contattarti
- Non è garantito che `<a href="data: ...">` o altri link interni aprano una finestra di download;
  usa invece [`sendToChat()`](../specification/sendToChat) per esportare file.
- Le funzionalità che richiedono autorizzazioni utente
  o che sono abilitate tramite la [Permissions Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Permissions_Policy) potrebbero non funzionare
  (geolocalizzazione, fotocamera, microfono, ecc.).
- `window.open()`, `alert()`, `prompt()`, `confirm()` notoriamente non funzionano in alcune implementazioni.



## Transpiling del JavaScript moderno con Babel.js

I dispositivi più vecchi potrebbero non supportare le funzionalità o la sintassi JavaScript più recenti nella loro webview; potresti voler fare il transpiling del tuo codice verso una versione precedente di JavaScript, ad esempio con [Babel](https://babeljs.io).

Target di riferimento:

- Desktop (Electron -> Chrome 91)
- iOS (iOS 11 -> WebKit 604.1.38)
- Android (Android 5 -> il componente di sistema WebView può essere aggiornato dall'utente: <https://play.google.com/store/apps/details?id=com.google.android.webview>)

Se vuoi usare una nuova API assicurati di verificarla su <https://caniuse.com>. Se invece vuoi semplicemente usare la sintassi JavaScript più recente, babel.js è lo strumento giusto per te: traduce il JS moderno in JS più vecchio che può essere interpretato.
