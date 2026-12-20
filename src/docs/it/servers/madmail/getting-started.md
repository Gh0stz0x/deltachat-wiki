---
title: Guida introduttiva a Madmail
description: Come distribuire il tuo server Madmail per Delta Chat.
category: Server
---

<script>
    import Steps from '$lib/components/Steps.svelte';
    import Step from '$lib/components/Step.svelte';
</script>

# Configurare un server Madmail

Madmail è progettato per una distribuzione rapida, specialmente in ambienti di rete con restrizioni. Questa guida spiega come mettere online il tuo server in pochi minuti.

## Requisiti minimi

- Un server **Debian 12** o **Ubuntu** pulito.
- Un indirizzo IP pubblico (IPv4 o IPv6).
- Di solito sono sufficienti 1 GB di RAM e 5-10 GB di spazio di archiviazione.

## Distribuzione rapida (basata su IP)

Madmail supporta la distribuzione diretta basata su IP per aggirare i problemi legati al DNS.

<Steps>
<Step number="1" title="Installazione automatizzata">

Esegui il seguente comando sul tuo server per installare rapidamente Madmail utilizzando il tuo IP pubblico:

```bash
wget https://github.com/themadorg/madmail/releases/latest/download/madmail && \
chmod +x madmail && \
sudo ./madmail install --simple --ip [YOUR_PUBLIC_IP] && \
sudo systemctl start maddy
```

</Step>
<Step number="2" title="Installazione manuale del binario" isLast={true}>

Se disponi del binario `madmail` in locale:

1. **Carica il binario**:
   ```bash
   scp madmail root@[YOUR_SERVER_IP]:/root/
   ```
2. **Avvia l'installazione**:
   ```bash
   ssh root@[YOUR_SERVER_IP] "chmod +x /root/madmail && ./root/madmail install --simple --ip [YOUR_SERVER_IP] && systemctl start maddy"
   ```

</Step>
</Steps>

*Sostituisci `[YOUR_SERVER_IP]` con l'indirizzo IP effettivo del tuo server.*

## Configurazione avanzata

### Gestire la registrazione automatica (JIT)
La registrazione JIT (Just-In-Time) consente di creare automaticamente gli account al primo accesso dell'utente.

```bash
# Enable automatic account creation
sudo maddy --config /etc/maddy/maddy.conf creds jit enable

# Disable automatic account creation
sudo maddy --config /etc/maddy/maddy.conf creds jit disable

# Check status
sudo maddy --config /etc/maddy/maddy.conf creds jit status
```

### Porte richieste
Assicurati che le seguenti porte siano aperte nel tuo firewall:
- **80 / 443**: Interfaccia web di registrazione e onboarding.
- **25**: SMTP (federazione con altri server).
- **465 / 587**: SMTP Submission (invio dei messaggi).
- **143 / 993**: IMAP (ricezione dei messaggi).
- **3340**: Iroh Relay (richiesto per le funzionalità Webxdc in tempo reale).

## Aggiornare Madmail
Il comando `update` integrato verifica automaticamente le firme digitali:

```bash
sudo maddy update https://github.com/themadorg/madmail/releases/latest/download/madmail
```

## Supporto della community
Per gli ultimi binari e suggerimenti:
👉 [Canale Telegram di Madmail](https://t.me/the_madmail)
