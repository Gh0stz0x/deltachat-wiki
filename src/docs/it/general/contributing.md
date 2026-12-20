---
title: Contribuire a deltachat.wiki
description: Come contribuire al wiki di Delta Chat — correggi errori, aggiungi contenuti e aiuta a tradurre la documentazione in più lingue.
category: Per iniziare
order: 6
---

# Contribuire a deltachat.wiki

Grazie per il tuo interesse a contribuire a **deltachat.wiki**! Questo è un progetto di documentazione non ufficiale e guidato dalla comunità per [Delta Chat](https://delta.chat), e ogni contributo aiuta a migliorarlo per tutti.

Puoi scrivere autonomamente, usare l'IA per aiutarti nella revisione o inviare contenuti generati dall'IA. Prima di inviare, verifica i fatti, segui personalmente i passaggi e assicurati che i link funzionino.

Questo progetto è distribuito con licenza **GNU GPLv3 (Copyleft)** — sei libero di usarlo, modificarlo e condividerlo.

---

## Come contribuire

### 1. Fai il fork del repository

Tutti i contributi passano attraverso **Pull Request**. Inizia facendo il fork del progetto:

1. Visita [github.com/themadorg/deltachat-wiki](https://github.com/themadorg/deltachat-wiki)
2. Clicca sul pulsante **Fork** nell'angolo in alto a destra
3. Clona il tuo fork in locale:
   ```sh
   git clone https://github.com/YOUR_USERNAME/deltachat-wiki.git
   cd deltachat-wiki
   ```
4. Installa le dipendenze:
   ```sh
   bun install
   ```
5. Avvia il server di sviluppo:
   ```sh
   bun run dev
   ```

### 2. Apporta le tue modifiche

Crea un nuovo branch, apporta le modifiche ed esegui il commit:

```sh
git checkout -b my-contribution
# ... make your changes ...
git add .
git commit -m "docs: describe what you changed"
```

### 3. Invia una Pull Request

Fai il push del tuo branch e apri una PR verso il branch `main`:

```sh
git push origin my-contribution
```

Poi vai al tuo fork su GitHub e clicca su **"Compare & pull request"**.

---

## Segnalare e correggere errori

### Errori fattuali o concettuali

Se trovi contenuti **fattualmente errati** o che descrivono un concetto in modo sbagliato:

1. **Correggilo prima nella versione inglese (`en`)** — l'inglese è la lingua sorgente principale
2. Nella descrizione della PR, **spiega chiaramente cosa c'era di sbagliato e cosa hai corretto**
3. **Richiedi che la correzione venga applicata a tutte le altre lingue** aggiungendo una nota come:

> ⚠️ Questa PR corregge un errore fattuale in `src/docs/en/general/privacy.md`. La stessa correzione deve essere applicata alle versioni `fa`, `ru` ed `es` di questa pagina.

Questo garantisce che informazioni errate non rimangano nelle versioni tradotte.

### Errori di traduzione

Se noti che una **traduzione non corrisponde al significato** della sorgente inglese:

1. **Apri una issue** o invia una PR
2. Specifica chiaramente:
   - Quale file è interessato
   - Quale lingua contiene l'errore
   - Cosa dice attualmente il testo
   - Cosa dovrebbe dire invece

**Esempio di issue:**

> 🌐 Errore di traduzione in `src/docs/fa/general/privacy.md`  
> Il paragrafo sulla crittografia end-to-end attualmente dice "..." ma la sorgente inglese dice "...". La traduzione persiana corretta dovrebbe essere "..."

### Refusi e grammatica

- **Refusi in inglese:** correggili direttamente e invia una PR
- **Altre lingue:** se parli la lingua, correggili direttamente. Altrimenti, apri una issue descrivendo cosa sembra errato e in quale file/lingua

---

## Scrivere documentazione

### Struttura dei file

Le pagine di documentazione sono file Markdown con frontmatter YAML:

```markdown
---
title: Titolo della pagina
description: Breve descrizione del contenuto della pagina
category: Nome della categoria
order: 1
---

Il tuo contenuto va qui...
```

### Dove posizionare i file

```
src/docs/
├── en/          ← Inglese (sorgente principale)
│   ├── general/
│   ├── webxdc/
│   ├── bot/
│   └── servers/
├── fa/          ← Traduzioni in persiano
├── ru/          ← Traduzioni in russo
└── es/          ← Traduzioni in spagnolo
```

### Navigazione della barra laterale

Ogni sezione ha un file `config.ts` che definisce l'ordine delle pagine nella barra laterale:

```typescript
export const sidebarConfig = [
    { title: "Introduction", slug: "general/introduction" },
    { title: "Features", slug: "general/features" },
    // Add your new page here
];
```

**Non dimenticare di aggiornare `config.ts`** quando aggiungi una nuova pagina!

---

## Linee guida per la traduzione

Questo wiki è disponibile in **Inglese**, **Persiano (فارسی)**, **Russo (Русский)** e **Spagnolo (Español)**.

### Regole per i traduttori

1. **Traduci sempre dalla sorgente inglese** — non tradurre mai da un'altra traduzione
2. **Mantieni lo stesso percorso del file** — `en/general/features.md` → `fa/general/features.md`
3. **Traduci i valori del frontmatter** — traduci `title` e `description`, mantieni le altre chiavi invariate
4. **Non tradurre i blocchi di codice** — gli esempi di codice restano nella loro forma originale
5. **Mantieni i termini tecnici** nella loro forma originale a meno che non esista un equivalente locale ampiamente accettato
6. **Mantieni gli slug URL in inglese** — i percorsi devono rimanere coerenti tra tutte le lingue
7. **Aggiorna le stringhe dell'interfaccia** — se aggiungi nuove chiavi a `en.json`, aggiungile anche ai file delle altre lingue

### File di traduzione dell'interfaccia

L'interfaccia del sito (navigazione, pulsanti, footer, ecc.) è tradotta tramite file JSON:

```
src/lib/i18n/
├── en.json    ← Sorgente
├── fa.json
├── ru.json
└── es.json
```

---

## Aggiungere una nuova lingua

Vuoi aggiungere il supporto per una nuova lingua? Ecco come fare:

1. Aggiungi la lingua in `src/lib/languages.ts`:
   ```typescript
   { code: 'de', name: 'Deutsch', dir: 'ltr' }
   ```
2. Crea `src/lib/i18n/de.json` — copia da `en.json` e traduci
3. Registra la traduzione in `src/lib/i18n.svelte.ts`
4. Inizia a tradurre i documenti sotto `src/docs/de/`
5. Crea i file `config.ts` della barra laterale per ogni sezione

Il sistema di build rileverà automaticamente la nuova lingua per il routing, il prerendering e il selettore della lingua.

---

## Linee guida per le Pull Request

### Convenzione per i titoli delle PR

Usa prefissi chiari e convenzionali:

| Prefisso | Uso |
|----------|-----|
| `docs:` | Aggiunta o aggiornamento di contenuti della documentazione |
| `fix:` | Correzione di errori fattuali o bug |
| `i18n:` | Aggiunta di nuove traduzioni |
| `i18n-fix:` | Correzione di errori di traduzione |
| `feat:` | Aggiunta di nuove funzionalità |

### Checklist prima dell'invio

- [ ] Le modifiche vengono compilate senza errori (`bun run build`)
- [ ] Il contenuto è accurato e ben scritto
- [ ] Il frontmatter (`title`, `description`, `category`, `order`) è corretto
- [ ] Il file `config.ts` della barra laterale è aggiornato (se stai aggiungendo una nuova pagina)
- [ ] Se stai correggendo un errore di contenuto, le altre lingue sono state segnalate per l'aggiornamento
- [ ] La descrizione della PR spiega cosa è cambiato e perché

---

## Domande?

- Apri una [issue su GitHub](https://github.com/themadorg/deltachat-wiki/issues)
- Unisciti al [Forum di supporto di Delta Chat](https://support.delta.chat/)

Grazie per aiutarci a rendere la documentazione di Delta Chat accessibile a tutti! ❤️
