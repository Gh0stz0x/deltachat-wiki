---
title: Migrare verso una nuova macchina
description: Approccio passo dopo passo per migrare in sicurezza un relay Chatmail.
category: Server
---

<script>
    import Steps from '$lib/components/Steps.svelte';
    import Step from '$lib/components/Step.svelte';
</script>

# Migrare verso una nuova macchina

Questo tutorial di migrazione fornisce un approccio graduale per migrare in sicurezza un relay Chatmail da una macchina remota a un'altra.

## Note preliminari e presupposti

- Se la migrazione è pianificata, è consigliabile abbassare il Time To Live (TTL) dei tuoi record DNS a un valore come 300 (5 minuti), idealmente con largo anticipo rispetto alla migrazione effettiva. Questo velocizza la propagazione delle modifiche DNS su Internet al termine della migrazione.
- I passaggi della migrazione sono stati testati con un laptop Linux; potresti dover adattare alcuni passaggi al tuo ambiente locale.
- Il tuo `mail_domain` è `mail.example.org`.
- Tutte le macchine remote eseguono Debian 12.
- L'indirizzo IP versione 4 del vecchio sito è `$OLD_IP4`.
- Gli indirizzi IP del nuovo sito sono `$NEW_IP4` e `$NEW_IPV6`.

## I sei passaggi per la migrazione

Nota che durante alcuni dei passaggi seguenti potresti ricevere un avviso relativo alla modifica delle chiavi host SSH; in tal caso, esegui semplicemente `ssh-keygen -R "mail.example.org"` come consigliato.

<Steps>
<Step number="1" title="Trasferimento iniziale delle caselle di posta">

Accedi al vecchio sito inoltrando il tuo `ssh-agent` con `ssh -A` per poter usare SSH per copiare direttamente i file dal vecchio al nuovo sito.

```sh
ssh -A root@$OLD_IP4
tar c /home/vmail/mail | ssh root@$NEW_IP4 "tar x -C /"
```

</Step>
<Step number="2" title="Pre-configura il nuovo sito">

Pre-configura il nuovo sito ma mantienilo inattivo fino al passaggio 6:

```sh
CMDEPLOY_STAGES=install,configure scripts/cmdeploy run --ssh-host $NEW_IP4
```

</Step>
<Step number="3" title="Disabilita i servizi di posta sul vecchio sito">

Disabilita i servizi di posta sul vecchio sito. Gli utenti non potranno inviare o ricevere messaggi fino al completamento di tutti i passaggi. Gli altri relay e server di posta ritenteranno periodicamente la consegna dei messaggi, quindi non andrà perso nulla per gli utenti.

```sh
scripts/cmdeploy run --disable-mail --ssh-host $OLD_IP4
```

</Step>
<Step number="4" title="Sincronizzazione finale">

Sincronizzazione finale dei segreti TLS/DKIM, delle code di posta e delle caselle di posta. Usiamo nuovamente l'inoltro di `ssh-agent` (`-A`) per trasferire tutti i dati importanti direttamente dal vecchio al nuovo sito.

```sh
ssh -A root@$OLD_IP4
tar c /var/lib/acme /etc/dkimkeys /var/spool/postfix | ssh root@$NEW_IP4 "tar x -C /"
rsync -azH /home/vmail/mail root@$NEW_IP4:/home/vmail/
```

Accedi al nuovo sito e assicurati che la proprietà dei file sia impostata correttamente:

```sh
ssh root@$NEW_IP4
chown root: -R /var/lib/acme
chown opendkim: -R /etc/dkimkeys
chown vmail: -R /home/vmail/mail
```

</Step>
<Step number="5" title="Aggiorna le voci DNS">

Aggiorna le voci DNS affinché puntino al nuovo sito. Devi solo modificare i record `A` e `AAAA`, ad esempio:

```text
mail.example.org.    IN A    $NEW_IP4
mail.example.org.    IN AAAA $NEW_IP6
```

</Step>
<Step number="6" title="Attiva il relay sul nuovo sito" isLast={true}>

Attiva il relay Chatmail sul nuovo sito:

```sh
CMDEPLOY_STAGES=activate scripts/cmdeploy run --ssh-host $NEW_IP4
```

</Step>
</Steps>

Ecco fatto! Gli utenti potranno usare il relay non appena le modifiche DNS si saranno propagate.
