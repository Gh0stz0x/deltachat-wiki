# Tutorial (Delta Chat University) Guidelines

How we build the interactive lessons under `/tutorial`. Follow these rules when you add or change a slide.

## Where things live

| What | Path |
|------|------|
| Routes | `src/routes/tutorial/` (`/tutorial`, `/tutorial/university`, `/tutorial/university/[lesson]`, `/tutorial/start/*`) |
| Components and logic | `src/lib/tutorial/` |
| Course and lesson list | `src/lib/tutorial/university-lessons.js` |
| Slides (intro + custom server courses) | `src/lib/tutorial/Presentation.svelte` |
| Slide styles | `src/lib/tutorial/presentation.css` |
| University page and shared styles | `src/lib/tutorial/University.svelte`, `shared-demo.css` |
| Completion tracking | `src/lib/tutorial/progress.js` (localStorage) |
| Screenshots and illustrations | `static/screens/` |
| Server logos (Chatmail, Madmail) | `static/servers/` |

The tutorial uses its own full-screen dark UI. It doesn't show the wiki header, footer or SEO tags, and its routes have no language prefix.

## Writing text

- **Short and plain.** One idea per paragraph. Prefer two short sentences over one long one.
- **Say what to tap.** Put UI labels in bold, exactly as they appear: **Create New Profile**, **Agree & Create Profile**.
- **No em dashes.** Use a comma, a period or a colon instead.
- **List the options.** When there are several ways to do something, list them as bullets, e.g. *Tap Open DeltaChat* / *Scan the QR code* / *Copy the link*.
- **Reassure; don't alarm.** Random chatmail addresses and setup links are normal and harmless. Messages are end-to-end encrypted and the keys stay on the phone. Don't tell people to keep setup links secret.
- **Explain jargon on hover.** Wrap technical terms in a term popup instead of explaining them inline (see below).
- **Titles describe the outcome**, e.g. "Three ways to join Madmail", not "Get your setup details".

## Adding a slide

1. Add a `<section class="slide …" id="your-id" data-page="…" hidden>` in `Presentation.svelte`.
   - Use `class="slide with-phone"` for text + phone screenshot slides.
   - Use `data-page="3"` for account steps, which get step dots and the sliding phone transition.
   - Use `data-optional=""` for slides that only appear inside a specific course.
2. Add `['your-id', 'Title']` to the right course in `university-lessons.js`. The lesson route is generated from this list.
3. If the user should tap something, add the spot to `tapTargets` as `[x%, y%]` of the screenshot. This also drives the phone auto-zoom on small screens.
4. To highlight part of a screenshot (for example a server address), add an entry to `addressBoxes`.

## Term popups (Wikipedia style)

```html
<span class="flow-term" data-term="ChatmailRelay" tabindex="0"><strong>chatmail relays</strong></span>
```

Then add the explanation to `flowTerms` in `Presentation.svelte` (`title`, `subtitle`, `body`). Popups work on hover and keyboard focus, and they pause any running animation while open.

## Motion

- Reveal content in order: title first, then the paragraphs one by one, then the animation or demo.
- Delay automatic demos (for example the 4 second wait on "What is Delta Chat?") so people can read first.
- Status bars slide up from behind the control bar; they don't fade in on top of it.
- Scale every duration with `var(--motion-scale, 1)` (CSS) or `motionScale` (JS).
- Always respect `prefers-reduced-motion: reduce`: show the final state with no animation.

## Phones and small screens (≤ 660px)

- The slide must not need scrolling. The phone may run under the control bar instead. Use a negative bottom margin so the hidden part doesn't add scroll height.
- Zoom the **whole phone frame** toward the tap spot. Don't zoom only the screenshot inside it.
- Keep the phone horizontally centered. Shift it vertically so the tap spot clears the text.
- Text sits on a full-width black backdrop, so a zoomed phone slides underneath it.
- On multi-step demos (for example "Talk with another person"), show one step at a time with a "Step N of M" label.
- Two phones side by side zoom outward from the gap between them, so they never overlap each other or the text.

## Visual style

- Dark theme only: black background, `#eff5ff` text, `#c3d2e5` body copy.
- Accents: mint/emerald (`#6ee7b7`, `#34d399`) for success, encryption and custom servers; blue (`#91ddff`, `#8fd7f0`) for links and default relays.
- Relays use the same icons as the main page: a mint disc with the Chatmail mark or the Madmail logo. People are small dots.
- Course cards: the icon is a large faded watermark; finished courses get the green check (`/screens/course-completed.png`).
- Scope base element styles with `:where(.tutorial-root)` so they never override component classes.

## University page

- Each course is a card. Set `locked: true` on a course to show it gray with a "Soon to come" badge. Locked lessons can't be opened, even by direct link.
- The dashed "More soon" card always stays last.
- A course counts as finished when the learner reaches its last slide.

## Before you commit

```bash
bun run check   # must report 0 errors and 0 warnings
bun run build   # all /tutorial pages must prerender
```

Check the slide at desktop width and at a narrow phone width (about 380px). Use the commit types from `GEMINI.md`: `fix(...)` for slide and text changes, and `feat` only for a whole new course or feature.

## Invite guide creator (`/i/create` → `/i?x=…`)

A small tool for sending someone a personal "join me on Delta Chat" guide. It's linked from the wiki footer as **Invite Guide Creator**.

1. The sender pastes their Delta Chat invite link (`https://i.delta.chat/#…` or the raw `OPENPGP4FPR:…` QR text).
2. They pick the guide language. They can add their name, and they can turn on a custom server with an address and a **Madmail** checkbox.
3. They get a link like `deltachat.wiki/i?x=eyJ2Ijox…` to send to their friend.

| What | Path |
|------|------|
| Payload format, encode/decode, invite and server parsing | `src/lib/guide/config.ts` |
| Steps and all guide text (en, fa, ru, es, it) | `src/lib/guide/steps.ts` |
| Styles | `src/lib/guide/guide.css` |
| Routes | `src/routes/i/+page.svelte` (guide), `src/routes/i/create/+page.svelte` (creator) |

**Payload** (`x` = base64url JSON). Only the important parts are kept:

```json
{ "v": 1, "l": "en", "i": "<invite fragment after #>", "n": "Alice", "s": "chat.example.org", "m": 1, "e": ["…"] }
```

- `v` is the format version. Bump it only for breaking changes, and keep decoding old versions.
- `n`, `s`, `m` and `e` are optional. The sender's name falls back to the `n=` field inside the invite.

**Extending the guide:**

- To add a step, add an entry to `guideSteps` in `steps.ts` with an `id`, a `when(config)` rule and an optional `image`. Then add `<id>_title` and `<id>_body` strings to **every** language dictionary.
- For a step that only some links should get, make `when` return `false` and enable it per link by adding its id to `e`.
- To add an option, add an optional field to `GuideConfig`, validate it in `decodeGuide`, and add a control in the creator.
- Keep guide text short and simple, following the writing rules above.
