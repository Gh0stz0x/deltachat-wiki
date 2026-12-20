---
title: Formato
description: Documentazione sul formato per webxdc.
category: Specifica
---


## Formato del file contenitore Webxdc

- Un'app Webxdc è un **file ZIP** con estensione `.xdc`

- Il file ZIP DEVE usare i metodi di compressione predefiniti secondo la RFC 1950,
  ovvero "Deflate" o "Store"

- Il file ZIP DEVE contenere almeno il file `index.html`

- Il file ZIP PUÒ contenere un file `manifest.toml` e i file `icon.png` o
  `icon.jpg`


### Il file manifest.toml

Se il file ZIP contiene un `manifest.toml` nella sua directory radice,
le seguenti informazioni di base DEVONO essere lette da esso:

```toml
name = "My App Name"
source_code_url = "https://example.org/orga/repo"
```

- `name` — Il nome dell'app webxdc.
  Se non viene impostato alcun nome o se non è presente un manifest, viene usato il nome del file come nome dell'app webxdc.

- `source_code_url` — URL opzionale dove è possibile trovare il codice sorgente dell'app webxdc ed eventualmente altre informazioni.
  Chi implementa un messenger può rendere accessibile l'URL tramite un menu "Aiuto" nella finestra webxdc.


### File dell'icona

Se la radice del file ZIP contiene `icon.png` o `icon.jpg`,
questi file vengono usati come icona per l'app webxdc.
L'icona dovrebbe essere quadrata con dimensioni ragionevoli,
di solito tra 128 x 128 e 512 x 512 pixel.
Angoli arrotondati, ritagli circolari e simili verranno aggiunti dalle implementazioni secondo necessità;
pertanto non aggiungere bordi o forme all'icona.
Se non viene impostata alcuna icona, verrà usata un'icona predefinita.
