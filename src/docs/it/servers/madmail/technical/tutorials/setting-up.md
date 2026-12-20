---
title: Installazione e configurazione iniziale
description: Una guida pratica su come configurare un server di posta usando Madmail per uso personale.
category: Tutorial
---

# Installazione e configurazione iniziale

Questa è una guida pratica su come configurare un server di posta utilizzando `maddy` per uso personale. Omette gran parte dei dettagli tecnici per brevità e fornisce solo l'elenco minimo di ciò che devi sapere e fare affinché tutto funzioni.

Per chiarezza, in questo tutorial vengono usati i seguenti valori di esempio; ovunque li vedi, dovrai sostituirli con i tuoi valori reali:

- Dominio: `example.org`
- Dominio MX (hostname): `mx1.example.org`
- Indirizzo IPv4: `10.2.3.4`
- Indirizzo IPv6: `2001:beef::1`

## Ottenere un server

Dove procurarsi un server su cui eseguire `maddy` esula dallo scopo di questo articolo. Qualsiasi VPS (Virtual Private Server) andrà bene per piccole configurazioni. Tuttavia, ci sono alcuni aspetti da tenere a mente:

- Assicurati che il tuo provider non blocchi il traffico SMTP (porta TCP 25). La maggior parte dei provider VPS non lo fa, ma alcuni provider «cloud» (come Google Cloud) lo bloccano, impedendoti di ospitare lì la tua posta.

- È consigliato eseguire il proprio resolver DNS con la verifica DNSSEC abilitata.

## Installare maddy

Le opzioni disponibili sono:

* Tarball precompilato (Linux, amd64)

    Disponibile su [GitHub](https://github.com/foxcpp/maddy/releases) o
    [maddy.email/builds](https://maddy.email/builds/).

	Il tarball include l'eseguibile `maddy` che puoi copiare in `/usr/local/bin`, oltre al file di unità systemd utilizzabile sulle distribuzioni basate su systemd per l'avvio automatico e la supervisione del servizio. Dovresti anche creare l'utente e il gruppo `maddy`.
	Consulta di seguito le istruzioni più dettagliate.

* Immagine Docker (Linux, amd64)

    ```
    docker pull foxcpp/maddy:0.6
    ```

    Vedi [qui](../../docker) per le istruzioni specifiche per Docker.

* Compilazione da sorgenti

    Vedi [qui](../building-from-source) per le istruzioni.

* Pacchetti Arch Linux

	Per gli utenti Arch Linux, i PKGBUILD `maddy` e `maddy-git` sono disponibili su AUR. Inoltre, i pacchetti binari sono disponibili nel repository di terze parti all'indirizzo [https://maddy.email/archlinux/](https://maddy.email/archlinux/)

## Configurazione di sistema (distribuzione basata su systemd)

Se hai compilato `maddy` da sorgenti e hai usato `./build.sh install`, i file di unità systemd dovrebbero essere già installati. Se hai usato un tarball precompilato, copia manualmente `systemd/*.service` in `/etc/systemd/system`.

Devi ricaricare la configurazione del gestore di servizi affinché il servizio sia disponibile:

```
systemctl daemon-reload
```

Inoltre, dovresti creare l'utente e il gruppo `maddy`. A differenza della maggior parte degli altri server di posta Linux, `maddy` non viene mai eseguito come root.

```
useradd -mrU -s /sbin/nologin -d /var/lib/maddy -c "maddy mail server" maddy
```

## Hostname e dominio

Apri `/etc/maddy/maddy.conf` con il tuo editor preferito e modifica le righe seguenti in modo che corrispondano al nome del server e al dominio per cui vuoi gestire la posta.
Se stai configurando un server di posta molto piccolo puoi usare `example.org` in entrambi i campi.
Tuttavia, per facilitare una futura migrazione del servizio, è consigliato utilizzare una voce DNS separata a tale scopo, solitamente `mx1.example.org`, `mx2`, ecc.
Puoi naturalmente usare un altro sottodominio, ad esempio `smtp1.example.org`.
Un server email di failover diventerà possibile se inoltri `mx2.example.org` a un altro server (purché configurato per gestire il tuo dominio).

```
$(hostname) = mx1.example.org
$(primary_domain) = example.org
```

Se vuoi gestire più domini, devi comunque designarne uno come «primario». Aggiungi tutti gli altri domini alla riga `local_domains`:

```
$(local_domains) = $(primary_domain) example.com other.example.com
```

## Certificati TLS

Un elemento che non può essere configurato automaticamente sono i certificati TLS. Se li hai già da qualche parte, usali: apri `/etc/maddy/maddy.conf` e inserisci i percorsi corretti. Devi assicurarti che `maddy` possa leggerli pur girando come utente privo di privilegi (`maddy` non gira mai come root, nemmeno all'avvio); un modo per farlo è usare le ACL (sostituendo con i tuoi percorsi reali):
```
$ sudo setfacl -R -m u:maddy:rX /etc/ssl/mx1.example.org.crt /etc/ssl/mx1.example.org.key
```

`maddy` ricarica i certificati TLS dal disco una volta al minuto, quindi rileverà automaticamente il rinnovo. È possibile forzare il ricaricamento tramite `systemctl reload maddy` (oppure `killall -USR2 maddy`).

### Let's Encrypt e certbot

Se usi `certbot` per gestire i tuoi certificati, puoi semplicemente creare un collegamento simbolico da `/etc/maddy/certs` a `/etc/letsencrypt/live`. `maddy` sceglierà il certificato corretto in base al dominio specificato durante l'installazione.

Devi comunque rendere le chiavi leggibili da `maddy`:
```
$ sudo setfacl -R -m u:maddy:rX /etc/letsencrypt/{live,archive}
```

### ACME.sh

Se usi `acme.sh` per gestire i tuoi certificati, puoi semplicemente eseguire:

```
mkdir -p /etc/maddy/certs/mx1.example.org
acme.sh --force --install-cert -d mx1.example.org \
  --key-file       /etc/maddy/certs/mx1.example.org/privkey.pem  \
  --fullchain-file /etc/maddy/certs/mx1.example.org/fullchain.pem
```

## Primo avvio

```
systemctl start maddy
```

Il demone dovrebbe ora essere in esecuzione, anche se non è ancora utilizzabile perché non abbiamo configurato i record DNS.

## Record DNS

Il modo in cui configurarli dipende dal tuo provider DNS (o dal tuo server, se ne gestisci uno). Ecco come dovrebbe apparire la tua zona DNS:
```
; Basic domain->IP records, you probably already have them.
example.org.   A     10.2.3.4
example.org.   AAAA  2001:beef::1

; It says that "server mx1.example.org is handling messages for example.org".
example.org.   MX    10 mx1.example.org.
; Of course, mx1 should have A/AAAA entry as well:
mx1.example.org.   A     10.2.3.4
mx1.example.org.   AAAA  2001:beef::1

; Use SPF to say that the servers in "MX" above are allowed to send email
; for this domain, and nobody else.
example.org.     TXT   "v=spf1 mx ~all"
; It is recommended to server SPF record for both domain and MX hostname
mx1.example.org. TXT   "v=spf1 a ~all"

; Opt-in into DMARC with permissive policy and request reports about broken
; messages.
_dmarc.example.org.   TXT    "v=DMARC1; p=quarantine; ruf=mailto:postmaster@example.org"

; Mark domain as MTA-STS compatible (see the next section)
; and request reports about failures to be sent to postmaster@example.org
_mta-sts.example.org.   TXT    "v=STSv1; id=1"
_smtp._tls.example.org. TXT    "v=TLSRPTv1;rua=mailto:postmaster@example.org"
```

L'ultimo elemento, la chiave DKIM, richiede un passaggio in più. `maddy` ha generato una chiave al primo avvio: la trovi in `/var/lib/maddy/dkim_keys/example.org_default.dns`. Devi inserirla in un record TXT per il dominio `default._domainkey.example.org.`, in questo modo:
```
default._domainkey.example.org.    TXT   "v=DKIM1; k=ed25519; p=nAcUUozPlhc4VPhp7hZl+owES7j7OlEv0laaDEDBAqg="
```

## MTA-STS e DANE

Per impostazione predefinita SMTP non è protetto contro attacchi attivi. Una policy MTA-STS indica ai mittenti compatibili di utilizzare sempre TLS correttamente autenticato quando comunicano con il tuo server, offrendo un modo semplice da implementare per proteggere il server da attacchi MitM sulla porta 25.

In sostanza, devi creare un file con il seguente contenuto e renderlo disponibile all'indirizzo `https://mta-sts.example.org/.well-known/mta-sts.txt`:
```
version: STSv1
mode: enforce
max_age: 604800
mx: mx1.example.org
```

**Nota**: `mx1.example.org` nel file è il tuo hostname MX. In una configurazione semplice coinciderà con il tuo hostname `example.org`.
In configurazioni più complesse potresti avere più server MX — aggiungili tutti, uno per riga, così:

```
mx: mx1.example.org
mx: mx2.example.org
```

È inoltre consigliato impostare un record TLSA (DANE).
Usa [https://www.huque.com/bin/gen_tlsa](https://www.huque.com/bin/gen_tlsa) per generarne uno.
Imposta la porta su `25`, il protocollo di trasporto su `"tcp"` e il nome di dominio sull'**hostname MX**.
Esempio di record valido:
```
_25._tcp.mx1.example.org. TLSA 3 1 1 7f59d873a70e224b184c95a4eb54caa9621e47d48b4a25d312d83d96e3498238
```

## Account utente e comando maddy

Un server di posta è inutile senza caselle di posta, giusto? A differenza di software come Postfix e Dovecot, `maddy` utilizza per impostazione predefinita «utenti virtuali», il che significa che non gestisce né conosce gli utenti di sistema.

Le caselle IMAP («account») e le credenziali di autenticazione sono gestite separatamente.

Per registrare le credenziali di un utente, usa il comando `maddy creds create`:
```
$ maddy creds create postmaster@example.org
```

Nota che il nome utente è un indirizzo email. Questo è obbligatorio perché il nome utente viene usato per autorizzare l'accesso IMAP e SMTP (a meno che tu non configuri mappature personalizzate, non descritte qui).

Dopo aver registrato le credenziali dell'utente, devi anche creare un account di archiviazione locale:
```
$ maddy imap-acct create postmaster@example.org
```

Nota: per eseguire i comandi CLI di `maddy`, il tuo utente deve appartenere al gruppo `maddy`. In alternativa, usa semplicemente `sudo -u maddy`.

Tutto qui! Ora hai il tuo primo indirizzo email. Quando ti autentichi dal tuo client email, non dimenticare che il nome utente è `"postmaster@example.org"`, non solo `"postmaster"`.

Puoi eseguire `maddy creds --help` e `maddy imap-acct --help` per scoprire gli altri comandi disponibili. Ricorda che gli account IMAP e le credenziali vengono gestiti separatamente, ma per impostazione predefinita i nomi utente devono coincidere affinché tutto funzioni.
