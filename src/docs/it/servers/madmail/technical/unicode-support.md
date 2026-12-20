---
title: Supporto Unicode
description: Informazioni sul supporto Unicode di prima classe in Madmail, email internazionalizzate e applicazione dei profili PRECIS.
category: Tecnico
---

# Supporto Unicode

maddy offre un supporto Unicode di prima classe in tutti i componenti (moduli). Non è necessario eseguire alcuna configurazione aggiuntiva per farlo funzionare con domini internazionalizzati, nomi di caselle di posta o intestazioni di messaggi non ASCII.

Internamente, tutti i campi di testo in maddy sono rappresentati in UTF-8 e gestiti tramite operazioni compatibili con Unicode per confronti, case-folding e altro ancora.

## Dati non ASCII nelle intestazioni e nel corpo dei messaggi

L'implementazione SMTP di maddy non dipende dalle codifiche utilizzate nelle intestazioni MIME o nel campo charset di `Content-Type text/*`.

Tuttavia, l'implementazione dell'archiviazione IMAP locale deve eseguire determinate operazioni sul contenuto delle intestazioni. Questo riguarda principalmente la funzionalità SEARCH. Affinché la ricerca IMAP funzioni correttamente, il corpo e le intestazioni del messaggio devono utilizzare una delle seguenti codifiche:

- ASCII
- UTF-8
- ISO-8859-1, 2, 3, 4, 9, 10, 13, 14, 15 o 16
- Windows-1250, 1251 o 1252 (note anche come Code Page 1250 e così via)
- KOI8-R
- ~~HZGB2312~~, GB18030
- GBK (nota anche come Code Page 936)
- Shift JIS (nota anche come Code Page 932 o Windows-31J)
- Big-5 (nota anche come Code Page 950)
- EUC-JP
- ISO-2022-JP

_Il supporto per HZGB2312 è attualmente disabilitato a causa di bug con implicazioni di sicurezza._

Se una casella di posta contiene un messaggio con una codifica non elencata qui, quel messaggio non verrà restituito nei risultati di ricerca per nessuna richiesta.

Il comportamento relativo alla gestione delle codifiche non Unicode non è considerato stabile e può cambiare tra le versioni (inclusa la rimozione di codifiche supportate). Se vuoi che tutto funzioni correttamente, inizia a usare UTF-8.

## File di configurazione

Si assume che i file di configurazione di maddy siano codificati in UTF-8. L'uso di qualsiasi altra codifica causerà malfunzionamenti: non farlo.

I nomi di dominio (ad esempio nella direttiva hostname o nelle regole della pipeline) possono essere rappresentati nella forma ACE (nota anche come Punycode). Verranno convertiti internamente nella forma Unicode.

## Credenziali locali

Il backend di archiviazione 'sql' e il provider di autenticazione impongono una serie di vincoli aggiuntivi sui nomi degli account utilizzati.

Per gli indirizzi email locali viene applicato il profilo PRECIS UsernameCaseMapped.
Questo limita l'uso di caratteri di controllo e bidirezionali (Bidi) per garantire che il valore utilizzato possa essere rappresentato in modo coerente in diversi contesti. Inoltre, l'indirizzo viene sottoposto a case-folding e normalizzato nella forma NFC per una gestione interna coerente.

Per le password viene applicato il profilo PRECIS OpaqueString, con regole meno restrittive. Le sequenze di caratteri di spaziatura Unicode vengono sostituite con un singolo spazio ASCII. Successivamente viene applicata la normalizzazione NFC. Se la stringa risultante è vuota, la password non viene accettata.

Entrambi i profili sono definiti nella RFC 8265; consultala per ulteriori dettagli.

## Supporto ai protocolli

### Estensione SMTPUTF8

L'implementazione SMTP di maddy include il supporto per l'estensione SMTPUTF8 come definita nella RFC 6531.

Ciò significa che maddy può gestire nomi di caselle di posta e domini internazionalizzati nei comandi MAIL FROM e RCPT TO sia per la consegna in uscita che per quella in entrata.

maddy non accetta messaggi con indirizzi di busta (envelope) non ASCII a meno che non venga richiesto il supporto SMTPUTF8. Se un messaggio con il flag SMTPUTF8 impostato viene inoltrato a un server privo di supporto SMTPUTF8, la consegna fallirà a meno che non sia possibile rappresentare gli indirizzi di busta in forma ASCII (ovvero solo i domini utilizzano Unicode e possono essere convertiti in Punycode). Il contenuto del corpo del messaggio (e delle intestazioni) non viene esaminato e viene sempre accettato e inviato così com'è, senza alcun downgrade o ricodifica automatica.

### Estensioni IMAP UTF8 e I18NLEVEL

Attualmente maddy non include il supporto per le estensioni IMAP UTF8 e I18NLEVEL. Tuttavia, questo non impedisce la corretta gestione dei messaggi UTF-8 (o anche dei messaggi in altre codifiche non ASCII menzionate sopra).

I client che desiderano implementare una gestione corretta delle stringhe Unicode possono presumere che maddy non le gestisca correttamente, ad esempio nei comandi SEARCH, e quindi scaricare i messaggi ed elaborarli localmente.
