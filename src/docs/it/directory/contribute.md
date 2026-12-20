---
title: "Aiuta a migliorare la directory dei client"
description: "Puoi suggerire una correzione di una riga o aggiungere un nuovo client direttamente su GitHub. Includi un link alla documentazione o alle note di rilascio del progetto affinché i revisori possano verificare le tue modifiche."
---

# Aiuta a migliorare la directory dei client

Puoi suggerire una correzione di una riga o aggiungere un nuovo client direttamente su GitHub. Includi un link alla documentazione o alle note di rilascio del progetto affinché i revisori possano verificare le tue modifiche.

## 1. Fai il fork del wiki e crea un branch

[GitHub → Fork](https://github.com/themadorg/deltachat-wiki/fork)

Nel tuo fork, crea un branch come `add-my-client` da `main`. Mantieni tutte le modifiche su quel branch.

## 2. Modifica il profilo del client

Per una correzione, modifica il file JSON esistente. Per un nuovo client, copia l'esempio in `src/lib/clients/my-client.json`. Imposta `slug` su `my-client` in modo che corrisponda al nome del file. La directory e la pagina di dettaglio utilizzano lo stesso file.

[`src/lib/clients/`](https://github.com/themadorg/deltachat-wiki/tree/main/src/lib/clients) · [`aerogram.json`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients/aerogram.json)

Sostituisci il nome, l'editore, l'elenco delle piattaforme, l'URL del codice sorgente e i dettagli tecnici dell'esempio. Usa le chiavi delle funzionalità esistenti e un core supportato. Ometti i campi opzionali sconosciuti. Il job giornaliero aggiorna automaticamente le stelle e le date dei commit.

[`Client`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients.ts) · [`clientCores.ts`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clientCores.ts) · [`client_*`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/i18n/en.json)

## 3. Aggiungi immagini e controlla il risultato

Inserisci i loghi in `static/clients/logos/` e gli screenshot in `static/clients/gallery/`. Nel JSON, usa percorsi come `/clients/gallery/my-client.png`. Il primo screenshot è la copertina. Usa `[]` se non ne hai. Rimuovi eventuali dettagli privati dagli screenshot.

Se stai lavorando in locale, esegui `bun install`, `bun run check`, poi `bun run dev`. Controlla l'elenco e apri il profilo del client.

## 4. Apri una pull request

Esegui il commit delle modifiche sul tuo branch. Su GitHub, seleziona **Compare & pull request**, scegli `themadorg/deltachat-wiki` e `main` come base, descrivi cosa è cambiato e linka le tue fonti. Seleziona **Create pull request**. Puoi apportare ulteriori modifiche sullo stesso branch durante la revisione.

[GitHub → Compare & pull request](https://github.com/themadorg/deltachat-wiki/compare)
