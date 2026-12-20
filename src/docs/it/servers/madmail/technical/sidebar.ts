export const sidebarConfig = [
    {
        title: "Documentazione tecnica",
        items: [
            { title: "Logica di autenticazione", slug: "servers/madmail/technical/authentication" },
            { title: "Suite di test E2E", slug: "servers/madmail/technical/e2e-test" },
            { title: "Integrazione Iroh Relay", slug: "servers/madmail/technical/iroh-relay" },
            { title: "Politica No Log", slug: "servers/madmail/technical/no-log-policy" },
            { title: "Politica solo PGP", slug: "servers/madmail/technical/pgp-only-policy" },
            { title: "Database delle impostazioni", slug: "servers/madmail/technical/settings-database" },
            { title: "Server TURN", slug: "servers/madmail/technical/turn-server" },
        ]
    },
    {
        title: "Architettura interna",
        items: [
            { title: "Particolarità dell'implementazione", slug: "servers/madmail/technical/quirks" },
            { title: "Specifiche seguite", slug: "servers/madmail/technical/specifications" },
            { title: "Archiviazione SQLite", slug: "servers/madmail/technical/sqlite-storage" },
            { title: "Supporto Unicode", slug: "servers/madmail/technical/unicode-support" },
        ]
    },
    {
        title: "Riferimento moduli",
        items: [
            { title: "Introduzione ai moduli", slug: "servers/madmail/technical/reference/modules-intro" },
            { title: "Pipeline SMTP", slug: "servers/madmail/technical/reference/smtp-pipeline" },
            { title: "Configurazione TLS", slug: "servers/madmail/technical/reference/tls" },
            { title: "ACME (Let's Encrypt)", slug: "servers/madmail/technical/reference/tls-acme" },
            { title: "Sintassi di configurazione", slug: "servers/madmail/technical/reference/config-syntax" },
            { title: "Direttive globali", slug: "servers/madmail/technical/reference/global-config" },
            {
                title: "Autenticazione",
                items: [
                    { title: "Dovecot SASL", slug: "servers/madmail/technical/reference/auth/dovecot-sasl" },
                    { title: "LDAP BindDN", slug: "servers/madmail/technical/reference/auth/ldap" },
                    { title: "Helper esterno", slug: "servers/madmail/technical/reference/auth/external" },
                    { title: "File Shadow", slug: "servers/madmail/technical/reference/auth/shadow" },
                ]
            },
            {
                title: "Archiviazione Blob",
                items: [
                    { title: "Filesystem", slug: "servers/madmail/technical/reference/blob/fs" },
                    { title: "Amazon S3", slug: "servers/madmail/technical/reference/blob/s3" },
                ]
            },
            {
                title: "Controlli",
                items: [
                    { title: "Azioni di controllo", slug: "servers/madmail/technical/reference/checks/actions" },
                    { title: "Autorizzazione mittente", slug: "servers/madmail/technical/reference/checks/authorize-sender" },
                    { title: "Filtro comandi", slug: "servers/madmail/technical/reference/checks/command" },
                    { title: "Verifica DKIM", slug: "servers/madmail/technical/reference/checks/dkim" },
                    { title: "Ricerca DNSBL", slug: "servers/madmail/technical/reference/checks/dnsbl" },
                    { title: "Client Milter", slug: "servers/madmail/technical/reference/checks/milter" },
                    { title: "Controlli vari", slug: "servers/madmail/technical/reference/checks/misc" },
                    { title: "Integrazione Rspamd", slug: "servers/madmail/technical/reference/checks/rspamd" },
                    { title: "Verifica SPF", slug: "servers/madmail/technical/reference/checks/spf" },
                ]
            },
            {
                title: "Endpoint",
                items: [
                    { title: "IMAP4rev1", slug: "servers/madmail/technical/reference/endpoints/imap" },
                    { title: "OpenMetrics", slug: "servers/madmail/technical/reference/endpoints/openmetrics" },
                    { title: "SMTP/LMTP", slug: "servers/madmail/technical/reference/endpoints/smtp" },
                ]
            },
            {
                title: "Modificatori",
                items: [
                    { title: "Firma DKIM", slug: "servers/madmail/technical/reference/modifiers/dkim-signing" },
                    { title: "Riscrittura envelope", slug: "servers/madmail/technical/reference/modifiers/envelope-rewriting" },
                ]
            }
        ]
    },
    {
        title: "Tutorial",
        items: [
            { title: "Configurazione iniziale", slug: "servers/madmail/technical/tutorials/setting-up" },
            { title: "Integrazione Dovecot", slug: "servers/madmail/technical/third-party/dovecot" },
        ]
    }
];
