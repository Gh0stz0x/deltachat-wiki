# Client profiles

Each JSON file supplies one directory card, hover preview and detail page. Copy an existing profile and match the filename to its unique `slug`. For example, `deltagram.json` supplies `/en/docs/directory/clients/deltagram`. The site discovers files automatically.

- Follow the `Client` interface in [clients.ts](../clients.ts). Omit optional fields when unknown.
- Put image files under `static/clients/` and use paths starting with `/clients/`. The first entry in `screenshots` is the cover. Use an empty array if no screenshots are available.
- Use keys from [clientCores.ts](../clientCores.ts) for `core`. Feature keys resolve to `client_<key>` in each language under `src/lib/i18n/`.
- Run `bun scripts/update-client-stars.ts` with an authenticated GitHub CLI to refresh repository activity. Run `bun run check` and `bun run build` to verify the site.

All profiles use the [shared page layout](../../routes/%5Blang%5D/%28docs%29/docs/directory/clients/%5Bclient%5D/+page.svelte).
