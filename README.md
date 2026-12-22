# TronLink Support — customer service home page

A static, enterprise-grade support home page for TronLink Wallet, modelled on the
structure of a wallet help center but built as a marketing-style landing page:
hero, market overview, topic directory, readable answers, live chat hand-off,
security guidance and footer. Every guide is written into the page itself: there
are no article pages, no support-site links and no email addresses. Contact runs
through the embedded live chat only.

There is no build step and no framework. Plain HTML, CSS and JavaScript, ready
for Netlify or Vercel.

## What is on the page

| Section | Purpose |
| --- | --- |
| Top bar + header | Official-channel notice, system status, primary "Start live chat" action |
| Hero | Positioning, two calls to action, support-channel card, trust metrics |
| Market overview | Filterable table of major assets with indicative prices and the networks each one settles on |
| Supported networks | TRON, Ethereum, BNB Chain and BTTC cards |
| Browse by topic | Six support categories, each listing the guides inside it |
| Popular answers | Eight common questions, each expanding to a written answer |
| Live support | Chat hand-off panel, second chat entry point, privacy note |
| Security | Official-domain, seed-phrase and impersonation guidance |
| Download strip + footer | Platform availability, navigation, legal |

Deliberately **no form fields**: contact happens through the embedded live chat
provider, so there is nothing to submit, validate or store.

## Where everything points

There are no dead links and no email addresses in the markup.

| Trigger | Behaviour |
| --- | --- |
| Header, hero, channel row, chat card, "Ask a specialist", "Contact support", top-bar "Live chat" | Open the chat provider (`data-chat-open`) |
| "Browse knowledge base", "Knowledge base" nav item and footer link | Scroll to the on-page answers section (`#answers`) |
| Topic cards | Static content — title, summary and the guides inside the topic |
| Popular answers | Native `<details>` accordions holding the written answer |

The top bar, footer link and every other chat trigger carry `href="#live-chat"`
or an equivalent anchor as a fallback, so they still do something with
JavaScript disabled.

## Local preview

```bash
python3 -m http.server 12000
# http://localhost:12000
```

Any static server works — there are no server-side dependencies.

## Deploy to Vercel

```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production
```

Or import the repository at [vercel.com/new](https://vercel.com/new). Vercel
detects a static site automatically; `vercel.json` adds security headers,
clean URLs and long-lived caching for `/assets`.

## Deploy to Netlify

```bash
npm i -g netlify-cli
netlify deploy --prod --dir .
```

Or drag the project folder onto [app.netlify.com/drop](https://app.netlify.com/drop),
or connect the repository — `netlify.toml` sets `publish = "."` plus the same
headers.

Both platforms serve the page as-is: `index.html` at the root, assets under
`/assets`. No environment variables are required.

## Adding live chat: paste the snippet

Setup is copy and paste. Open `assets/js/config.js`, drop the provider's install
code between the backticks, and add one line that opens the chat from the page
buttons.

```js
window.TRONLINK_SUPPORT = {
  provider: "snippet",

  snippet: `
    <script type="text/javascript">
      /* the vendor's install code, pasted unchanged */
    </script>
  `,

  openCall: function () {
    window.chaport.q("open"); // the command from the provider's JS API docs
  },

  snippetWhen: "click",
  openTimeout: 8000
};
```

| Field | What it does |
| --- | --- |
| `snippet` | The vendor's install code, pasted verbatim. Script, style and noscript tags run in the order they appear, so a later part can rely on an earlier one. |
| `openCall` | One line that opens the chat when someone clicks a chat button. Called inside a try/catch and retried until the widget answers or `openTimeout` expires. Leave it out and visitors can still use the provider's own bubble, but the page buttons show the notice instead of opening anything. |
| `snippetWhen` | `"click"` keeps the provider off the page until someone asks for chat. `"load"` injects it with the page, for providers that need to boot early. |

The snippet in this build is the Chaport code you supplied, so the page opens a
real conversation today. To swap providers, replace the snippet and the
`openCall` line; nothing else changes.

### openCall for common providers

| Provider | `openCall` |
| --- | --- |
| Chaport | `window.chaport.q("open")` |
| Smartsupp | `window.smartsupp("chat:open")` |
| Tawk.to | `window.Tawk_API.maximize()` |
| Crisp | `window.$crisp.push(["do", "chat:open"])` |
| Intercom | `window.Intercom("show")` |
| Tidio | `window.tidioChatApi.open()` |
| Zendesk | `window.zE("messenger", "open")` |
| LiveChat | `window.LiveChatWidget.call("maximize")` |

These commands change between vendors and versions. If one of them throws, the
browser console shows `live-chat: provider did not respond` — the vendor's JS
API reference is the source of truth.

### Built-in providers

Three named providers skip the snippet and let `live-chat.js` load the vendor
script itself:

```js
{ provider: "chaport",   chaportAppId: "APP_ID" }
{ provider: "smartsupp", smartsuppKey: "KEY" }
{ provider: "custom",    customScriptUrl: "https://embed.tawk.to/PROPERTY_ID/1abcdefg" }
{ provider: "none" }     // buttons stay, clicks show the notice
```

`custom` only injects a URL, so it suits providers that configure themselves
from that URL (Tawk.to). Providers that need a global set first — Crisp,
Intercom, Zendesk — are simpler through `snippet` mode, since the snippet
already contains those lines.

### How the buttons are wired

Nine elements on the page carry `data-chat-open`: the top bar link, the header
button, the hero button, the channel row, the chat card button, its second row,
"Ask a specialist", "Report it in live chat" and the footer "Contact support".
`main.js` binds them all to `window.TronLinkLiveChat.open()`, which returns a
promise:

```js
window.TronLinkLiveChat.isConfigured(); // false when the snippet or key is empty
window.TronLinkLiveChat.open();         // rejects if the provider never answers
```

To add another trigger, add the attribute to any element:

```html
<button class="btn btn--primary" type="button" data-chat-open>Talk to support</button>
```

### Testing a provider

1. Paste the snippet and `openCall`, then hard-reload with DevTools open.
2. Network tab on load: with `snippetWhen: "click"` there should be no request to
   the provider yet.
3. Click "Start live chat": the vendor script appears, then its widget.
4. A clean console means the wiring is right. The page's own notice means the
   snippet failed, the key is wrong, or `openCall` does not match the vendor API.
5. Check a 390px viewport — most widgets take over the screen there.
6. Branding, colours, greeting and agent avatars live in the provider dashboard,
   not in this repo.

### Content Security Policy

No CSP is set, because chat providers load scripts, styles, fonts, websockets
and frames from their own domains. If you add one, allow the provider's domains
plus Google Fonts:

```
script-src 'self' https://app.chaport.com https://assets.chaport.com;
connect-src 'self' https://*.chaport.com wss://*.chaport.com;
img-src 'self' data: https://*.chaport.com;
frame-src https://*.chaport.com;
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://assets.chaport.com;
font-src 'self' https://fonts.gstatic.com https://assets.chaport.com;
```

## Market data

`assets/js/markets.js` refreshes the table from the public CoinGecko endpoint
(`/api/v3/simple/price`) once per page load.

- On success the badge reads **Live · CoinGecko** with a UTC timestamp.
- On failure, or if the visitor is offline, the table keeps the values written
  in the HTML and the badge reads **Indicative prices**.
- The table is fully readable without JavaScript.

To change the tracked assets, edit the `COINS` map in `markets.js` and the
matching `<tr data-asset="…">` rows in `index.html`. `data-networks` drives the
filter chips (space-separated: `tron`, `ethereum`, `bnb`, `solana`, …).

For a production deployment, consider proxying the request through your own
endpoint to avoid public rate limits, or replace the `fetch` with your data
vendor.

## Editing content

| Change | File |
| --- | --- |
| Copy, sections, links, table rows | `index.html` |
| Colours, spacing, type scale | `assets/css/styles.css` (tokens at the top) |
| Chat provider | `assets/js/config.js` |
| Filters, nav, toast, reveals | `assets/js/main.js` |
| Prices | `assets/js/markets.js` |

Design tokens live in `:root` — brand navy `#021C31`, action blue `#135DCD`,
the logo's electric blue `#0D1FFF`, canvas `#F6F9FC`, hairline `#E3E9F1`.
Typography is Inter (Google Fonts) with a system and CJK fallback stack.

Icons are a single inline SVG sprite at the top of `index.html`
(`<symbol id="i-…">`). Reuse them with `<svg class="icon"><use href="#i-chat"/></svg>`.

## File structure

```
index.html                  single page, inline SVG sprite
assets/css/styles.css       design tokens, components, responsive rules
assets/js/config.js         live chat configuration
assets/js/live-chat.js      lazy loader for Chaport / Smartsupp / Tawk.to / Crisp / Intercom
assets/js/markets.js        CoinGecko refresh with static fallback
assets/js/main.js           nav, filters, chat buttons, reveals, scroll spy
assets/img/logo.svg         TronLink lockup (mark + wordmark)
assets/img/favicon.svg      mark
assets/img/coins/*.svg      asset logos
vercel.json                 headers, clean URLs, asset caching
netlify.toml                headers, publish directory
```

## Accessibility and performance

- Semantic landmarks, one `h1`, table with `caption`/`scope`, skip link.
- Chat buttons are real `<button>` elements; filters expose `aria-pressed`.
- Focus rings are visible; the mobile menu reports `aria-expanded` and closes on
  `Escape`.
- Motion respects `prefers-reduced-motion`.
- No fonts, images or scripts are required for first paint beyond the CSS and
  Inter; coin logos are lazy-loaded SVGs; the page is a few tens of kilobytes.

## Branding note

TronLink names, the logo and coin marks belong to their respective owners. The
logo lockup in `assets/img/logo.svg` is reconstructed from the official
`tronlink/assets` and `tronlink-extension` artwork so it stays crisp at any
size; coin icons come from the MIT-licensed
[cryptocurrency-icons](https://github.com/spothq/cryptocurrency-icons) set and
brand icon paths from [Simple Icons](https://simpleicons.org). Replace them with
your own licensed assets if this page is deployed commercially, and confirm the
copy (metrics, response times, languages) with the support team before launch.
