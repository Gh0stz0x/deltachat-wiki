# Translation Guideline

This guide explains how to add a new language or update existing translations for **deltachat.wiki**. All translations—whether human-written or AI-assisted—must follow these rules so the site builds cleanly and reads naturally in every language.

## 1. Required Files for a New Language

Replace `{lang}` with the ISO 639-1 language code (for example, `it` for Italian).

1. **Register the language** in `src/lib/languages.ts`:
   ```ts
   { code: '{lang}', name: '<Native Language Name>', dir: 'ltr' } // or 'rtl'
   ```
   Use the language's native name (e.g., `Italiano`, `Español`, `Русский`, `فارسی`).
2. **Create UI translations** in `src/lib/i18n/{lang}.json`:
   - Must contain **every key** present in `src/lib/i18n/en.json`.
   - Keep JSON structure (including arrays such as `stories`) identical to `en.json`.
   - Preserve inline HTML markup inside strings where present (e.g., `hero_title`).
3. **Wire the translation map** in `src/lib/i18n.svelte.ts`:
   - Import `{lang}` from `./i18n/{lang}.json`.
   - Add `{lang}` to `translationMap`.
4. **Translate all documentation pages** under `src/docs/{lang}/`:
   - Mirror the complete directory and file structure of `src/docs/en/`.
   - Include every Markdown file (`.md`), sidebar configuration (`config.ts`, `sidebar.ts`), companion stylesheet or declaration file (`custom.css`, `webxdc.d.ts`), and local image asset (`images/*`) referenced by relative paths.

## 2. Translation Style & Quality Standards

- **Natural, idiomatic prose**: Translate for clarity and natural flow in the target language rather than literal word-for-word translation.
- **Consistent register**: Use a clear, helpful, technical documentation tone consistently across all pages (e.g., in Italian, use the informal/direct second person *"tu"* / imperative forms standard in modern Italian technical documentation, or consistent impersonal forms where appropriate).
- **Complete coverage**: Do not leave English paragraphs, headings, table cells, or UI strings untranslated unless they are proper nouns, code, or technical identifiers.

## 3. Terminology Rules

### Keep in English (Do Not Translate)

- **Product & project names**: Delta Chat, Chatmail, Madmail, Maddy, Webxdc, Autocrypt, OpenPGP, GnuPG, Postfix, Dovecot, Rspamd, Nginx, Iroh, ArcaneChat, DeltaTouch, SlothfulChat, Velta, etc.
- **Protocols, standards & technical acronyms**: IMAP, SMTP, LMTP, TLS, STARTTLS, ACME, Let's Encrypt, DKIM, SPF, DMARC, DNSBL, SASL, LDAP, Milter, TURN, STUN, WebRTC, WebAssembly, PWA, CRDT, JSON, YAML, SQLite, S3, OpenMetrics, RFC numbers.
- **Code & configuration**:
  - Fenced code blocks (` ``` `), shell commands, flags, environment variables, and configuration directives.
  - Inline code spans (`` `sendUpdate()` ``, `` `webxdc.js` ``, `` `/etc/maddy/maddy.conf` ``).
  - File names, API method/property names, TypeScript types, and URLs.
  - Inline code comments *may* be translated only when they explain conceptual examples, never altering executable syntax.

### Translate Consistently

- **Navigation & UI terms**: Translate headings, sidebar titles, button labels, tooltips, callouts, and table headers consistently with `src/lib/i18n/{lang}.json`.
- **Markdown prose**: Translate titles, descriptions, headings, paragraphs, list items, table content, blockquotes, and image `alt` text.

## 4. Markdown, Frontmatter & Svelte Components

### YAML Frontmatter

- Translate the values of `title`, `description`, and `category`.
- **Never translate YAML keys** (`title`, `description`, `category`, `order`, etc.).
- Quote string values containing colons (`:`), quotes, or special YAML characters so parsing never fails:
  ```yaml
  ---
  title: "Introduzione: cos'è Delta Chat"
  description: "Guida introduttiva a Delta Chat."
  category: Generale
  ---
  ```

### Svelte Components & HTML

- Documentation pages use **mdsvex** and may contain `<script>` imports and Svelte components (`<Steps>`, `<Step>`, `<DownloadGrid />`, `<ClientGallery />`, `<Checklist />`, `<ChecklistOverview />`, `<ComparisonTable />`, `<ToolGrid />`, `<VideoPlayer />`, `<CmrelayLinks />`, etc.).
- **Preserve all `<script>` blocks, import paths, component tag names, and prop names verbatim.**
- Only translate user-facing text inside component slots or string props (such as `title="..."` or `alt="..."`) where applicable.
- Do not break Markdown syntax, tables, admonitions, Mermaid diagrams (you may translate human-readable node labels inside quotes, keeping diagram syntax intact), or heading hierarchy.

### Links & Assets

- **Internal wiki links**: Rewrite `/en/docs/...` links to `/{lang}/docs/...`.
- **External links**: Keep external URLs unchanged (translate only the link text).
- **Relative links & anchors**: Keep relative paths intact; if a link points to an anchor `#...` on a translated page, ensure the anchor matches the translated heading slug or keep it valid.
- **Images**: Copy image directories (`images/`) from `src/docs/en/...` into `src/docs/{lang}/...` so relative image references resolve during build.

## 5. Sidebar Configuration Files (`config.ts` & `sidebar.ts`)

- Translate **only** the `title` fields in `config.ts` and `sidebar.ts`.
- **Never modify `slug` values** — slugs map directly to file paths and routes.
- Preserve TypeScript exports (`export const sidebarConfig = [...]`) and imports.

## 6. Verification Checklist

Before opening a pull request, verify every item below:

1. **JSON key parity**: `src/lib/i18n/{lang}.json` has the exact same keys as `src/lib/i18n/en.json` and is valid JSON.
2. **Documentation file parity**: Every file in `src/docs/en/` has a corresponding file in `src/docs/{lang}/`.
3. **Internal links**: No internal documentation links still point to `/en/docs/` inside `src/docs/{lang}/` (unless intentionally referencing an English-only external resource).
4. **Type & Svelte check**: Run `bun run check` and confirm zero errors.
5. **Production build**: Run `bun run build` and confirm all `/{lang}/...` routes prerender without errors.
6. **Commit convention**: Follow the Conventional Commits rules in `GEMINI.md` (use `feat(i18n):` for adding a full new language, `fix(i18n):` for translation updates or fixes, and `docs:` for guideline changes).
