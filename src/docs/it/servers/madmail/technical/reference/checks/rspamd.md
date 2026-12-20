---
title: Riferimento Rspamd
description: Riferimento per il modulo check.rspamd, che integra Madmail con il server di filtraggio Rspamd tramite API HTTP.
category: Tecnico
---

# rspamd

Il modulo `rspamd` implementa il filtraggio dei messaggi contattando il server Rspamd tramite API HTTP.

```
check.rspamd {
	tls_client { ... }
	api_path http://127.0.0.1:11333
	settings_id whatever
	tag maddy
	hostname mx.example.org
	io_error_action ignore
	error_resp_action ignore
	add_header_action quarantine
	rewrite_subj_action quarantine
	flags pass_all
}

rspamd http://127.0.0.1:11333
```

## Direttive di configurazione

### tls_client 
Predefinito: non impostato

Configura il client TLS se viene utilizzato HTTPS. Consulta [Configurazione TLS / Client](/reference/tls/#client) per i dettagli.

---

### api_path _url_
Predefinito: `http://127.0.0.1:11333`

URL dell'endpoint API HTTP. Supporta sia HTTP sia HTTPS e può includere un percorso.

---

### settings_id _string_
Predefinito: non impostato

ID delle impostazioni da passare al server.

---

### tag _string_
Predefinito: `maddy`

Valore da inviare nel campo di intestazione `MTA-Tag`.

---

### hostname _string_ <br>
Predefinito: valore della direttiva globale

Valore da inviare nel campo di intestazione `MTA-Name`.

---

### io_error_action _action_
Predefinito: `ignore`

Azione da intraprendere in caso di impossibilità di contattare il server Rspamd.

---

### error_resp_action _action_
Predefinito: `ignore`

Azione da intraprendere in caso di risposta 5xx o 4xx ricevuta dal server Rspamd.

---

### add_header_action _action_
Predefinito: `quarantine`

Azione da intraprendere quando Rspamd richiede "add header".

`X-Spam-Flag` e `X-Spam-Score` vengono aggiunti all'intestazione indipendentemente dal valore.

---

### rewrite_subj_action _action_
Predefinito: `quarantine`

Azione da intraprendere quando Rspamd richiede "rewrite subject".

`X-Spam-Flag` e `X-Spam-Score` vengono aggiunti all'intestazione indipendentemente dal valore.

---

### flags _string-list..._
Predefinito: `pass_all`

Flag da passare al server Rspamd.
Consulta [https://rspamd.com/doc/architecture/protocol.html](https://rspamd.com/doc/architecture/protocol.html) per i dettagli.
