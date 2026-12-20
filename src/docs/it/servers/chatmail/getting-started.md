---
title: Configurare un relay Chatmail
description: Tutto il necessario per configurare un relay Chatmail pronto all'uso.
category: Server
---

<script>
    import Steps from '$lib/components/Steps.svelte';
    import Step from '$lib/components/Step.svelte';
</script>

# Configurare un relay Chatmail

Questa sezione contiene tutto il necessario per configurare un relay Chatmail pronto all'uso.
La configurazione automatizzata è progettata e ottimizzata per fornire indirizzi Chatmail per un accesso immediato e senza permessi tramite app di chat e bot.
Gli indirizzi Chatmail vengono creati automaticamente al primo accesso, dopodiché la password specificata inizialmente è richiesta per inviare e ricevere messaggi.

## Requisiti minimi e prerequisiti

Ti servirà quanto segue:

- **Controllo su un dominio** tramite un provider DNS di tua scelta.
- Un **server di distribuzione Debian 12** con porte SMTP/SUBMISSIONS/IMAPS/HTTPS raggiungibili. IPv6 è consigliato se disponibile. I server relay Chatmail richiedono solo 1 GB di RAM, una CPU e circa 10 GB di spazio su disco per alcune migliaia di indirizzi Chatmail attivi.
- Una **macchina di build Linux o Unix** con accesso SSH basato su chiave all'utente root del server di distribuzione. Devi aggiungere una chiave privata protetta da passphrase al tuo `ssh-agent` locale perché non puoi digitare la passphrase durante il deployment. (È richiesta una chiave privata ed25519 a causa di un [bug upstream in paramiko](https://github.com/paramiko/paramiko/issues/2191))

## Configurazione con scripts/cmdeploy

Nei passaggi seguenti usiamo `chat.example.org` come dominio Chatmail. Sostituiscilo con il tuo dominio.

<Steps>
<Step number="1" title="Configura i record DNS iniziali">

Configura i record DNS iniziali per il tuo server di distribuzione. Quello che segue è un esempio nel consueto formato di file di zona BIND con un TTL di 1 ora (3600 secondi). Sostituisci il tuo dominio e i tuoi indirizzi IP.

```text
chat.example.org. 3600 IN A 198.51.100.5
chat.example.org. 3600 IN AAAA 2001:db8::5
www.chat.example.org. 3600 IN CNAME chat.example.org.
mta-sts.chat.example.org. 3600 IN CNAME chat.example.org.
```

</Step>
<Step number="2" title="Clona il repository">

Clona il repository e prepara l'ambiente virtuale Python sul tuo PC locale:

```sh
git clone https://github.com/chatmail/relay
cd relay
scripts/initenv.sh
```

</Step>
<Step number="3" title="Crea un file di configurazione">

Crea un file di configurazione Chatmail `chatmail.ini` sulla tua macchina di build locale:

```sh
scripts/cmdeploy init chat.example.org  # <-- use your domain
```

</Step>
<Step number="4" title="Verifica l'accesso SSH come root">

Verifica che l'accesso SSH come root al server di distribuzione funzioni:

```sh
ssh root@chat.example.org  # <-- use your domain
```

</Step>
<Step number="5" title="Installa e configura" isLast={true}>

Installa e configura il server di distribuzione remoto:

```sh
scripts/cmdeploy run
```

Questo script verificherà anche che tu abbia tutti i record DNS necessari. Se mancano dei record DNS, ti indicherà quali configurare presso il tuo provider DNS.

</Step>
</Steps>

## Altri comandi utili

Per controllare lo stato del tuo server di distribuzione:
```sh
scripts/cmdeploy status
```

Per visualizzare e controllare tutti i record DNS consigliati:
```sh
scripts/cmdeploy dns
```

Per verificare se il tuo servizio Chatmail funziona correttamente:
```sh
scripts/cmdeploy test
```

Per misurare le prestazioni del tuo servizio Chatmail:
```sh
scripts/cmdeploy bench
```

## Modificare la home page

`cmdeploy run` crea anche pagine web statiche predefinite e le distribuisce su un server web Nginx:
- `index.html`: home page predefinita con un codice QR per facilitare la registrazione.
- `info.html`: collegata dalla home page.
- `policy.html`: pagina dell'informativa sulla privacy.

Tutti i file `.html` vengono generati dai corrispondenti file markdown `.md` nella directory `www/src`.

## Perfezionare le pagine web

```sh
scripts/cmdeploy webdev
```
Questo avvia un ciclo di sviluppo locale in tempo reale per le pagine web Chatmail, consentendoti di vedere l'anteprima delle modifiche istantaneamente.

## Pagine web personalizzate

Puoi evitare di caricare una pagina web impostando `www_folder=disabled` in `chatmail.ini`.
Per usare una directory personalizzata per le tue pagine web, imposta `www_folder` su quella directory. `cmdeploy run` la caricherà come home page del server.

## Disabilitare la creazione automatica degli indirizzi

Se devi interrompere la creazione di nuovi indirizzi, accedi via SSH alla macchina di distribuzione ed esegui:
```sh
touch /etc/chatmail-nocreate
```

## Migrare verso una nuova macchina di build

Per spostare o aggiungere una macchina di build, clona il repository sulla nuova macchina e copia il file `chatmail.ini` da quella vecchia. Assicurati che `rsync` sia installato, quindi esegui:

```sh
./scripts/initenv.sh
./scripts/cmdeploy dns
./scripts/cmdeploy status
```
