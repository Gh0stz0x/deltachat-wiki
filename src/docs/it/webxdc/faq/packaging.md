---
title: Packaging
description: Documentazione sul packaging per webxdc.
category: FAQ
---


# Packaging

## Ottimizzare l'icona della tua app

Ci sono diversi accorgimenti per ridurre la dimensione della tua icona:

- salva senza l'immagine di anteprima (in GIMP si può fare nella finestra di esportazione)
- riduci la risoluzione dell'immagine (`256px` sono sufficienti; in alcuni casi bastano `128px` o persino `64px`)
- cambia i colori del PNG da `RGB` a `Indicizzato` (in GIMP: `Immagine` -> `Modalità` -> `Indicizzata`, vedi <https://docs.gimp.org/en/gimp-image-convert-indexed.html>)


> Per i file `png` puoi anche usare lo strumento `oxipng` (<https://github.com/shssoichiro/oxipng>), che ottimizza automaticamente la dimensione del file della tua icona senza perdita di qualità:
> ```
> oxipng icon.png -s -o max
> ```
> 
> Se hai altri file PNG nel tuo progetto, dovresti fare lo stesso anche con quelli per risparmiare ancora più byte.
>
> Parametri degni di nota:
> - `--pretend` calcola solo il risparmio
> - `-Z` offre una compressione ancora maggiore, ma richiede più tempo
> - per maggiori informazioni vedi `oxipng --help`
