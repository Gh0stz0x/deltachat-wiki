---
title: Particolarità di implementazione
description: Documentazione dei comportamenti insoliti o non standard nelle implementazioni dei protocolli di Madmail.
category: Tecnico
---

# Particolarità di implementazione

Questa pagina documenta i comportamenti insoliti delle implementazioni dei protocolli di maddy.
Alcuni di questi problemi violano gli standard, mentre altri non li violano ma possono comunque compromettere l'interoperabilità.

## SMTP

- Il campo `for` non viene mai incluso nel campo di intestazione `Received`.

  Ciò è consentito da [RFC 2821].

## IMAP

### `sql`

- Il flag `\Recent` non viene reimpostato in tutti i casi.

  Ciò _non_ viola [RFC 3501]. I client che fanno affidamento su questo flag funzioneranno in modo (molto) meno efficiente.

[RFC 2821]: https://tools.ietf.org/html/rfc2821
[RFC 3501]: https://tools.ietf.org/html/rfc3501
