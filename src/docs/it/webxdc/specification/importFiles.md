---
title: importFiles
description: Documentazione di importFiles per webxdc.
category: Specifica
---

# importFiles

```js
let files = await window.webxdc.importFiles(filter);
```

`importFiles()` consente a un'app webxdc di importare file.
A seconda del supporto della piattaforma, apre semplicemente il selettore di file di sistema oppure uno personalizzato.
Questo selettore personalizzato dovrebbe mostrare gli allegati recenti ricevuti e inviati,
per rendere più semplice importare un file appena ricevuto da qualcuno
(senza doverlo prima salvare nel filesystem),
mostrando comunque anche un pulsante per aprire il selettore di file di sistema.

- `filter`: un oggetto con le seguenti proprietà:
  - `filter.extensions`: opzionale — array di estensioni a cui limitare l'elenco dei file.
    Le estensioni devono iniziare con un punto e avere il formato `.ext`.
    Se non specificato, vengono mostrati tutti i file.
  - `filter.mimeTypes`: opzionale — array di tipi MIME
    che possono essere usati come suggerimento aggiuntivo, ad esempio nel caso in cui un file non abbia estensione.
    **Vengono mostrati i file che corrispondono a `filter.mimeTypes` oppure a `filter.extensions`**.
    Specificare un tipo MIME richiede di elencare anche tutte le estensioni tipiche;
    altrimenti alcuni file potrebbero non essere inclusi.
    Vedi <https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/accept#unique_file_type_specifiers>
    per i dettagli sul formato.
  - `filter.multiple`: indica se consentire la selezione di più file (`false` per impostazione predefinita).

Il metodo restituisce una `Promise` che si risolve in un array di oggetti `File`.

Esempio:
```js
// then/catch
window.webxdc.importFiles({
  mimeTypes: ["text/calendar"],
  extensions: [".ics"],
}).then((files) => {
  /* esegui operazioni sui file */
}).catch((error) => {
    console.log(error);
});
// async/await
try {
  let files = await window.webxdc.importFiles({
    mimeTypes: ["text/calendar"],
    extensions: [".ics"],
  })
  /* esegui operazioni sui file */
} catch (error) {
  console.log(error);
}
```
