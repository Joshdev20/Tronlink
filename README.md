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

## Adding live chat: paste it once

1. Open `index.html`.
2. Find the marker near the top of `<head>`:

```html
<!-- LIVE CHAT — paste your provider's install code on the next line. -->
```

3. Replace the Chaport script that sits there with the vendor's install code,
   exactly as the vendor gives it.

That is the whole setup. No JavaScript file needs editing, and no keys are
duplicated anywhere.

What happens after the paste:

- The widget loads with the page and draws its own bubble in the corner.
- The bubble is pinned with `position: fixed` in `assets/css/styles.css`, so it
  stays in place while the page scrolls and cannot be trapped in a scrolling
  container.
- Every chat button on the page opens the widget: the top bar link, the header
  button, the hero button, the "Support at a glance" channel row, the chat card
  button, its second row, "Ask a specialist", "Report it in live chat" and the
  footer "Contact support".

### How the buttons know which widget is there

`assets/js/live-chat.js` holds a short table of providers and lets the page
buttons open whichever one loaded. These work with no configuration:

| Provider | Open command it calls |
| --- | --- |
| Chaport | `chaport.q("open")` |
| Smartsupp | `smartsupp("chat:open")` |
| Tawk.to | `Tawk_API.maximize()` |
| Crisp | `$crisp.push(["do", "chat:open"])` |
| Intercom | `Intercom("show")` |
| Tidio | `tidioChatApi.open()` |
| Zendesk | `zE("messenger", "open")` |
| LiveChat | `LiveChatWidget.call("maximize")` |
| HubSpot | `HubSpotConversations.widget.open()` |
| Olark | `olark("api.chat.expand")` |

The commands run in a try/catch and are retried every 120 ms for `openTimeout`,
so a click that lands while the widget is still booting waits instead of failing.

A provider outside that table still shows its own bubble and works for visitors.
To make the page buttons open it too, do one of two things:

```js
// assets/js/config.js — one line, no other edits
openCall: function () { window.myWidget.open(); }
```

or add the provider to `PROVIDERS` in `assets/js/live-chat.js`:

```js
{
  name: "MyWidget",
  ready: function (w) { return w.myWidget && typeof w.myWidget.open === "function"; },
  open: function (w) { w.myWidget.open(); }
}
```

### The bubble position

Corner, offset, colour and greeting are set in the provider dashboard. The
stylesheet only guarantees the widget cannot scroll away:

```css
.chaport-launcher-button,
#smartsupp-widget-container,
#tawk-bubble-container,
#tidio-chat,
.crisp-client .crisp-chatbox,
#intercom-container [class*="launcher"],
#livechat-eye-catcher-frame {
  position: fixed !important;
}
```

If you switch to a provider that is not in that list and its bubble drifts, add
its bubble selector — that one line is the fix. Keep the selector on the bubble,
not the full-screen panel.

### Optional knobs

`assets/js/config.js` is now two lines long:

```js
window.TRONLINK_SUPPORT = {
  openTimeout: 8000, // how long a button waits for the widget to answer
  openCall: null     // only for providers this script does not know
};
```

### Keeping the widget off the critical path

Paste the snippet at the end of `<body>` instead of the top of `<head>`. The
bubble still appears, the buttons still open it, the page just renders first.

### Testing after a paste

1. Load the page: the bubble should be there, and DevTools should show the
   vendor script.
2. Click "Start live chat": the panel opens. No page notice, no console error.
3. Scroll: the bubble stays in the corner.
4. Check 390px width: most widgets take over the screen there.
5. If you see the page notice instead, `window.TronLinkLiveChat.provider()`
   returns `null` — the snippet did not run, or the vendor is missing from
   `PROVIDERS`.

Branding, greeting, agent avatars and the "Powered by" line live in the provider
dashboard, not in this repo.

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
assets/js/config.js         optional live chat knobs (timeout, custom open call)
assets/js/live-chat.js      opens whichever widget the head snippet installed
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
