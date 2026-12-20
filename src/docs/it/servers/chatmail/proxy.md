---
title: Configurare un reverse proxy
description: Come eseguire un relay Chatmail dietro un reverse proxy.
category: Server
---

# Configurare un reverse proxy

Un MTA di un relay Chatmail non traccia né dipende dall'indirizzo IP del client per funzionare, quindi può essere eseguito dietro un reverse proxy. Questo non influisce nemmeno sull'autenticazione della posta in entrata, poiché DKIM verifica solo la firma crittografica del messaggio e non utilizza l'indirizzo IP come input.

Ad esempio, puoi ospitare il tuo relay Chatmail in self-hosting e usare un VPS solo per fornire un indirizzo IP pubblico per le connessioni dei client e la posta in entrata. Puoi collegare il relay Chatmail al VPS tramite un protocollo di tunneling come [WireGuard](https://www.wireguard.com/) e configurare un reverse proxy sul VPS per inoltrare le connessioni al relay Chatmail attraverso il tunnel. Puoi anche configurare più reverse proxy per il tuo relay Chatmail su reti diverse per garantire che il relay resti raggiungibile anche se uno degli IP diventa inaccessibile a causa di problemi di hosting o di routing.

Tieni presente che il tuo relay Chatmail deve comunque poter effettuare connessioni in uscita sulla porta 25 per inviare messaggi all'esterno.

Per configurare un reverse proxy (o meglio, Destination NAT, DNAT) per il tuo relay Chatmail, segui queste istruzioni:

## Linux

Inserisci la seguente configurazione in `/etc/nftables.conf`:

```text
#!/usr/sbin/nft -f

flush ruleset

define wan = eth0

# Which ports to proxy.
#
# Note that SSH is not proxied
# so it is possible to log into the proxy server
# and not the original one.
define ports = { smtp, http, https, imap, imaps, submission, submissions }

# The host we want to proxy to.
define ipv4_address = AAA.BBB.CCC.DDD
define ipv6_address = [XXX::1]

table ip nat {
        chain prerouting {
                type nat hook prerouting priority dstnat; policy accept;
                iif $wan tcp dport $ports dnat to $ipv4_address
        }

        chain postrouting {
                type nat hook postrouting priority 0;

                oifname $wan masquerade
        }
}

table ip6 nat {
        chain prerouting {
                type nat hook prerouting priority dstnat; policy accept;
                iif $wan tcp dport $ports dnat to $ipv6_address
        }

        chain postrouting {
                type nat hook postrouting priority 0;

                oifname $wan masquerade
        }
}

table inet filter {
        chain input {
                type filter hook input priority filter; policy drop;

                # Accept ICMP.
                # It is especially important to accept ICMPv6 ND messages,
                # otherwise IPv6 connectivity breaks.
                icmp type { echo-request } accept
                icmpv6 type { echo-request, nd-neighbor-solicit, nd-router-advert, nd-neighbor-advert } accept

                # Allow incoming SSH connections.
                tcp dport { ssh } accept

                ct state established accept
        }
        chain forward {
                type filter hook forward priority filter; policy drop;

                ct state established accept
                ip daddr $ipv4_address counter accept
                ip6 daddr $ipv6_address counter accept
        }
        chain output {
                type filter hook output priority filter;
        }
}
```

Esegui `systemctl enable nftables.service` per assicurarti che la configurazione venga ricaricata al riavvio del server proxy.

Decommenta in `/etc/sysctl.conf` le seguenti due righe:

```text
net.ipv4.ip_forward=1
net.ipv6.conf.all.forwarding=1
```

Quindi riavvia il proxy oppure esegui `sysctl -p` e `nft -f /etc/nftables.conf`.

## FreeBSD / pf

Inserisci la seguente configurazione in `/etc/pf.conf`:

```text
ext_if = "em0"
forward_ports = "{ 25, 80, 143, 443, 465, 587, 993 }"
chatmail_ipv4 = "AAA.BBB.CCC.DDD"
icmp_types = "{ echoreq, echorep, unreach, timex }"
chatmail_ipv6 = "XXX::1"
icmp6_types = "{ echorep, echoreq, neighbradv, neighbrsol, routeradv, routersol, unreach, toobig, timex }"

set skip on lo0

nat on $ext_if inet from any to any -> ($ext_if:0)
nat on $ext_if inet6 from any to any -> ($ext_if:0)

# Define the redirect rules
rdr on $ext_if inet proto tcp from any to ($ext_if:0) port $forward_ports -> $chatmail_ipv4
rdr on $ext_if inet6 proto tcp from any to ($ext_if:0) port $forward_ports -> $chatmail_ipv6

# Accept the incoming traffic to the specified ports we will NAT redirect
pass in quick on $ext_if inet proto tcp from any to any port $forward_ports flags S/SA modulate state
pass in quick on $ext_if inet6 proto tcp from any to any port $forward_ports flags S/SA modulate state

# Allow incoming SSH for host mgmt
pass in quick on $ext_if proto tcp from any to ($ext_if) port 22 flags S/SA modulate state

# Allow ICMP
pass in quick on $ext_if inet proto icmp all icmp-type $icmp_types keep state
pass in quick on $ext_if inet6 proto ipv6-icmp all icmp6-type $icmp6_types keep state

# Allow traffic from anyone to go through the NAT
pass on $ext_if inet proto tcp from any to $chatmail_ipv4 flags S/SA modulate state
pass on $ext_if inet6 proto tcp from any to $chatmail_ipv6 flags S/SA modulate state

# Default allow out
pass out quick on $ext_if from any to any

# Default block
block drop in log all
```

Inserisci in `/etc/sysctl.conf.local` le seguenti due righe:

```text
net.inet.ip.forwarding=1
net.inet6.ip6.forwarding=1
```

Attiva i sysctl con `service sysctl onestart`.
Abilita il firewall pf con `service pf enable`.
Applica le regole del firewall con `service pf start` oppure `pfctl -f /etc/pf.conf`.
Nota: l'abilitazione del firewall potrebbe interrompere la tua sessione SSH, ma potrai riconnetterti.

Una volta configurato il reverse proxy, puoi aggiungere il suo indirizzo IP al DNS.
