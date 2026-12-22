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

## Connecting live chat (Chaport)

Chaport is wired in and live: `assets/js/config.js` holds the `appId` from your
install snippet, and every `data-chat-open` element opens the widget.

```js
window.TRONLINK_SUPPORT = {
  provider: "chaport",
  chaportAppId: "6b2a95580f92bbd6dd407448", // Dashboard → Install code
  openTimeout: 8000
};
```

Your original snippet, for reference:

```html
<script type="text/javascript">
  (function (w, d, v3) {
    w.chaportConfig = { appId: "6b2a95580f92bbd6dd407448" };
    if (w.chaport) return;
    v3 = w.chaport = {};
    v3._q = [];
    v3._l = {};
    v3.q = function () { v3._q.push(arguments); };
    v3.on = function (e, fn) { (v3._l[e] = v3._l[e] || []).push(fn); };
    var s = d.createElement("script");
    s.type = "text/javascript";
    s.async = true;
    s.src = "https://app.chaport.com/javascripts/insert.js";
    var ss = d.getElementsByTagName("script")[0];
    ss.parentNode.insertBefore(s, ss);
  })(window, document);
</script>
```

`assets/js/live-chat.js` builds exactly that queue stub on the first click,
sets `chaportConfig`, injects `insert.js`, waits for `chaport.open` to exist and
then calls `chaport.q("open")`. The queue stub means the command is replayed if
the widget is still booting, so a fast click never gets swallowed.

What a visitor sees:

- On load: nothing. No Chaport script, cookie or iframe until someone asks for
  chat, so the page stays clean and fast.
- On click: the widget loads, the panel opens, and the launcher bubble stays
  bottom-right for the rest of the session.
- If the script fails or the API never appears within `openTimeout`, the page
  shows its own dismissible notice instead of a silent failure.

Prefer the raw snippet in `index.html`? Paste it before `</body>` and set
`provider: "none"` — the buttons then fall back to the notice, so keep the
`data-chat-open` wiring either way.

### Other providers

Smartsupp and any custom loader work through the same interface:

```js
window.TRONLINK_SUPPORT = {
  provider: "smartsupp",
  smartsuppKey: "YOUR_SMARTSUPP_KEY", // Dashboard → Settings → Chat widget
  openTimeout: 8000
};
```

```js
window.TRONLINK_SUPPORT = {
  provider: "custom",
  customScriptUrl: "https://embed.tawk.to/XXXX/default",
  openTimeout: 8000
};
```

On click the script loads `customScriptUrl`, then calls the first API it finds:

| Provider | Call made |
| --- | --- |
| Tawk.to | `Tawk_API.maximize()` |
| Crisp | `$crisp.push(['do', 'chat:show'])`, `['do', 'chat:open']` |
| Intercom | `Intercom('show')` |

For anything else, add a branch in `openCustomWidget()` inside
`assets/js/live-chat.js`.

### Content Security Policy

No CSP is set, because chat providers load scripts, styles, fonts, websockets
and frames from their own domains. If you add one, allow at minimum:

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
