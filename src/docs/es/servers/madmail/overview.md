---
title: Introducción a Madmail
description: "Madmail v2 es un relé Chatmail para Delta Chat reescrito en Rust y distribuido como un único binario."
category: Servers
---

# Madmail

**Madmail v2** es una reescritura completa en Rust de Madmail, un relé Chatmail para Delta Chat. Gestiona la entrega, el almacenamiento y la federación en un único binario.

**Madmail v1** era un fork en Go del [servidor de correo Maddy](https://maddy.email/). La implementación original está disponible en la [rama v1](https://github.com/themadorg/madmail/tree/v1).

## Funciones principales

- **SMTP e IMAP** para enviar y recibir correo en un solo proceso.
- **Política de solo PGP** para rechazar correo sin cifrar.
- **Registro bajo demanda** al autenticarse por primera vez, si está habilitado.
- **Federación por HTTP con SMTP como respaldo** para la entrega entre relés.
- **Servicios integrados** como TURN para llamadas, gestión de certificados TLS y una API de administración.

## Recursos

- [Guía de usuario](https://github.com/themadorg/madmail/tree/main/docs/project/user-guide)
- [Versiones](https://github.com/themadorg/madmail/releases)
- [Código fuente](https://github.com/themadorg/madmail)
