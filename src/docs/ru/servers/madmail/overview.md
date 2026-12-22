---
title: Введение в Madmail
description: "Madmail v2 — ретранслятор Chatmail для Delta Chat, переписанный на Rust."
category: Servers
---

# Madmail

**Madmail v2** — полная переработка на Rust ретранслятора Chatmail для Delta Chat. Доставка, хранение сообщений и федерация работают в одном исполняемом файле.

**Madmail v1** был форком [почтового сервера Maddy](https://maddy.email/), написанным на Go. Исходная реализация доступна в [ветке v1](https://github.com/themadorg/madmail/tree/v1).

## Основные возможности

- **SMTP и IMAP** для отправки и получения почты в одном процессе.
- **Политика PGP-only** для отклонения незашифрованной почты.
- **Регистрация при первой аутентификации**, если она разрешена.
- **Федерация по HTTP с резервной доставкой по SMTP** между ретрансляторами.
- **Встроенные службы** включают TURN для звонков, управление сертификатами TLS и API администрирования.

## Ресурсы

- [Руководство пользователя](https://github.com/themadorg/madmail/tree/main/docs/project/user-guide)
- [Релизы](https://github.com/themadorg/madmail/releases)
- [Исходный код](https://github.com/themadorg/madmail)
