---
title: "Help improve the client directory"
description: "You can suggest a one-line correction or add a new client directly on GitHub. Include a link to the project’s documentation or release notes so reviewers can check your changes."
---

# Help improve the client directory

You can suggest a one-line correction or add a new client directly on GitHub. Include a link to the project’s documentation or release notes so reviewers can check your changes.

## 1. Fork the wiki and create a branch

[GitHub → Fork](https://github.com/themadorg/deltachat-wiki/fork)

In your fork, create a branch such as `add-my-client` from `main`. Keep all your changes on that branch.

## 2. Edit the client profile

For a correction, edit the existing JSON file. For a new client, copy the example to `src/lib/clients/my-client.json`. Set `slug` to `my-client` so it matches the filename. The directory and detail page use the same file.

[`src/lib/clients/`](https://github.com/themadorg/deltachat-wiki/tree/main/src/lib/clients) · [`aerogram.json`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients/aerogram.json)

Replace the example’s name, publisher, platform list, source URL, and technical details. Use existing feature keys and a supported core. Omit unknown optional fields. The daily job updates stars and commit dates automatically.

[`Client`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients.ts) · [`clientCores.ts`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clientCores.ts) · [`client_*`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/i18n/en.json)

## 3. Add images and check the result

Put logos in `static/clients/logos/` and screenshots in `static/clients/gallery/`. In the JSON, use paths like `/clients/gallery/my-client.png`. The first screenshot is the cover. Use `[]` if you have none. Remove private details from screenshots.

If you’re working locally, run `bun install`, `bun run check`, then `bun run dev`. Check the listing and open the client profile.

## 4. Open a pull request

Commit your changes to your branch. On GitHub, select **Compare & pull request**, choose `themadorg/deltachat-wiki` and `main` as the base, describe what changed, and link your sources. Select **Create pull request**. You can make further edits on the same branch during review.

[GitHub → Compare & pull request](https://github.com/themadorg/deltachat-wiki/compare)
