---
title: Installazione e configurazione
description: Come installare Delta Chat sul telefono o sul computer e iniziare a chattare in pochi minuti.
category: Per iniziare
order: 2
---

<script>
  import DCFeatureCard from '$lib/components/DCFeatureCard.svelte';
  import Step from '$lib/components/Step.svelte';
  import DownloadCard from '$lib/components/DownloadCard.svelte';
  import DownloadGrid from '$lib/components/DownloadGrid.svelte';
</script>

# Installare Delta Chat

Delta Chat è disponibile su tutte le principali piattaforme. È scaricabile gratuitamente dagli app store ufficiali e direttamente dal sito degli sviluppatori. Le versioni desktop non richiedono che Delta Chat sia installato su un telefono.

## Dove scaricarlo

<DownloadGrid>
  <DownloadCard 
    platform="Android" 
    icon="Smartphone" 
    description="Telefoni e tablet"
    links={[
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=chat.delta", type: "primary" },
      { label: "Scarica APK", href: "https://download.delta.chat/android/deltachat-gplay-release-2.35.0.apk", type: "secondary" },
      { label: "F-Droid", href: "https://f-droid.org/en/packages/chat.delta/", type: "secondary" },
      { label: "Codice sorgente", href: "https://github.com/deltachat/deltachat-android", type: "code" }
    ]}
  />

  <DownloadCard 
    platform="iOS / iPhone" 
    icon="Smartphone" 
    description="iPhone e iPad"
    links={[
      { label: "App Store", href: "https://apps.apple.com/app/delta-chat/id1333069216", type: "primary" },
      { label: "Codice sorgente", href: "https://github.com/deltachat/deltachat-ios", type: "code" }
    ]}
  />

  <DownloadCard 
    platform="Windows" 
    icon="Monitor" 
    description="Desktop e portatili"
    links={[
      { label: "Scarica Setup.exe", href: "https://download.delta.chat/desktop/v2.35.0/DeltaChat-2.35.0-Setup.x64.exe", type: "primary" },
      { label: "Versione portatile", href: "https://download.delta.chat/desktop/v2.35.0/DeltaChat-2.35.0-Portable.x64.exe", type: "secondary" }
    ]}
    commands={["winget install 9PJTXX7HN3PK"]}
  />

  <DownloadCard 
    platform="macOS" 
    icon="Monitor" 
    description="Intel e Apple Silicon"
    links={[
      { label: "Universal .dmg", href: "https://download.delta.chat/desktop/v2.35.0/DeltaChat-2.35.0-universal.dmg", type: "primary" },
      { label: "Apple Silicon", href: "https://download.delta.chat/desktop/v2.35.0/DeltaChat-2.35.0-arm64.dmg", type: "secondary" }
    ]}
    commands={["brew install --cask deltachat"]}
  />

  <DownloadCard 
    platform="Linux" 
    icon="Monitor" 
    description="Flatpak, AppImage, DEB, RPM"
    links={[
      { label: "Scarica AppImage", href: "https://download.delta.chat/desktop/v2.35.0/DeltaChat-2.35.0-x86_64.AppImage", type: "primary" },
      { label: "Debian / Ubuntu", href: "https://download.delta.chat/desktop/v2.35.0/deltachat-desktop_2.35.0_amd64.deb", type: "secondary" },
      { label: "Fedora / RPM", href: "https://download.delta.chat/desktop/v2.35.0/deltachat-desktop-2.35.0.x86_64.rpm", type: "secondary" }
    ]}
    commands={["flatpak install flathub chat.delta.desktop"]}
  />
</DownloadGrid>

👉 Visita la [pagina di download ufficiale di Delta Chat](https://delta.chat/en/download) per tutti i link, i checksum e i dettagli tecnici.

## Configurare il tuo account

Ci sono due modi per iniziare a usare Delta Chat:

### Opzione 1: Configurazione istantanea (consigliata)

Questo è il modo più veloce e privato per iniziare. Non serve alcuna email esistente.

<Step number={1}>

  Apri l'app e tocca **"Crea nuovo profilo"**.

</Step>

<Step number={2}>

  Digita un **nome o soprannome**. È ciò che vedranno i tuoi contatti.

</Step>

<Step number={3} isLast={true}>

  Tocca **"Accetta e crea profilo"**. Fatto! L'app crea automaticamente un account casuale su un server Chatmail.

</Step>

Tutto qui — **nessuna email, nessun numero di telefono, nessuna password** da ricordare. L'app memorizza le tue credenziali in modo sicuro sul tuo dispositivo.

### Opzione 2: Usa la tua email esistente

Se hai già un indirizzo email e desideri usarlo:

<Step number={1}>

  Apri l'app e scegli **"Usa un altro server"** oppure **"Accedi con email"**.

</Step>

<Step number={2}>

  Inserisci il tuo **indirizzo email** e la **password**.

</Step>

<Step number={3} isLast={true}>

  L'app rileverà automaticamente il tuo server email. Alcuni provider (come Gmail) richiedono una **Password per le app** al posto della tua password normale.

</Step>

> **Consiglio degli sviluppatori:** *"Consigliamo di creare un indirizzo email separato per chattare con Delta Chat, poiché mescolare le email tradizionali con la chat istantanea può creare confusione."*

## Aggiungere contatti

Dopo la configurazione, puoi connetterti con le persone in diversi modi:

- **Scansiona un codice QR** — Il modo più sicuro. Incontratevi di persona e scansionate i rispettivi codici QR. Questo scambia direttamente le chiavi di crittografia.
- **Condividi un link di invito** — Invia il tuo link attraverso qualsiasi canale (un altro messenger, email, social media).
- **Inserisci un indirizzo email** — Se conosci l'email di qualcuno, puoi scrivergli direttamente. Riceverà il tuo messaggio anche se non usa Delta Chat.

## Usare più dispositivi

Vuoi Delta Chat sul telefono E sul computer? Aggiungere un secondo dispositivo è semplice:

1. Sul nuovo dispositivo, scegli **"Aggiungi come secondo dispositivo"**.
2. Sul dispositivo esistente, vai in **Impostazioni → Aggiungi secondo dispositivo**.
3. **Scansiona il codice QR** mostrato sullo schermo.

I tuoi messaggi e contatti verranno sincronizzati sul nuovo dispositivo.
