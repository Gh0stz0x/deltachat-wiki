---
title: Riferimento controlli vari
description: Riferimento per vari controlli di sicurezza in Madmail, inclusi i requisiti di record MX, rDNS e TLS.
category: Tecnico
---

# Controlli vari

## Direttive di configurazione

Le seguenti direttive sono definite per tutti i moduli elencati di seguito.

### fail_action `ignore` | `reject` | `quarantine`
Predefinito: `quarantine`

Azione da intraprendere quando il controllo fallisce. Consulta [Azioni dei controlli](../actions/) per i dettagli.

---

### debug _boolean_
Predefinito: valore della direttiva globale

Registra nei log sia le esecuzioni riuscite sia quelle fallite del controllo, invece di registrare solo quelle fallite.

---

### require_mx_record

Verifica che il dominio nel comando MAIL FROM disponga di un record MX e che nessuno di essi sia "null" (contenga un singolo punto come host).

Per impostazione predefinita, mette in quarantena i messaggi provenienti da server privi di record MX; utilizza la direttiva `fail_action` per modificare questo comportamento.

---

### require_matching_rdns

Verifica che l'IP del server sorgente abbia un record PTR che punti al dominio specificato nel comando EHLO/HELO.

Per impostazione predefinita, mette in quarantena i messaggi provenienti da server con record PTR mancante o non corrispondente; utilizza la direttiva `fail_action` per modificare questo comportamento.

---

### require_tls

Verifica che il server sorgente sia connesso tramite TLS, direttamente o utilizzando il comando STARTTLS.

Per impostazione predefinita, rifiuta i messaggi provenienti da server non cifrati. Utilizza la direttiva `fail_action` per modificare questo comportamento.
