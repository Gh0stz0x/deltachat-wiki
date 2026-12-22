---
title: Introduction to Madmail
description: "Madmail v2 is a single-binary Chatmail relay for Delta Chat, rewritten in Rust."
category: Servers
---

# Madmail

**Madmail v2** is a complete Rust rewrite of Madmail, a Chatmail relay for Delta Chat. It handles message delivery, storage, and federation in a single binary.

**Madmail v1** was a Go fork of the [Maddy Mail Server](https://maddy.email/). The original implementation is available on the [v1 branch](https://github.com/themadorg/madmail/tree/v1).

## Key Features

- **SMTP and IMAP** for sending and receiving mail in one process.
- **PGP-only policy** to reject unencrypted mail.
- **Just-in-time registration** to create accounts on first authentication when enabled.
- **HTTP federation with SMTP fallback** for delivery between relays.
- **Integrated services** include TURN for calls, TLS certificate management, and an administration API.

## Resources

- [User guide](https://github.com/themadorg/madmail/tree/main/docs/project/user-guide)
- [Releases](https://github.com/themadorg/madmail/releases)
- [Source code](https://github.com/themadorg/madmail)
