# Repository notes

Static marketing/support page for TronLink Wallet. No build step, no framework,
no package manager.

## Run locally

```bash
python3 -m http.server 12000
```

## Layout of the code

- `index.html` — one page. All icons live in a hidden `<svg class="sprite">` at the
  top of `<body>` as `<symbol id="i-…">`; the TronLink lockup is the
  `#logo-tl` symbol. Reference with `<use href="#id"/>`.
- `assets/css/styles.css` — tokens in `:root`, then base, buttons, header, hero,
  sections, footer, motion, responsive blocks in that order.
- `assets/js/config.js` — live chat settings (provider, key, timeout).
- `assets/js/live-chat.js` — lazy chat loader; exposes `window.TronLinkLiveChat`.
- `assets/js/markets.js` — CoinGecko price refresh with static fallback.
- `assets/js/main.js` — mobile nav, asset filters, chat buttons, toast, reveals.

## Conventions and gotchas

- `.container` uses `padding-left` / `padding-right`, never the `padding`
  shorthand. Several blocks combine `.container` with their own vertical
  padding; the shorthand silently zeroed it on mobile once.
- Anything that opens chat is a button with `data-chat-open`. Do not add a
  floating chat launcher: Chaport injects its own bubble.
- Live chat is installed by pasting the vendor snippet at the top of
  `<head>` in `index.html`, under the "LIVE CHAT" marker. `live-chat.js` only
  maps `[data-chat-open]` clicks to the loaded provider's open command, so a new
  provider needs a snippet paste, nothing more.
- Contact is chat-only. No email addresses, no mailto links, no support-site
  links — every contact affordance is a `data-chat-open` trigger.
- Knowledge-base links resolve in-page to `#answers`; the article content lives
  in the topic cards and in the `<details class="answer">` accordions.
- No form fields by design — the live chat provider owns the conversation.
- Market rows are `<tr data-asset="…" data-networks="tron ethereum bnb">`; the
  filter chips in `.filter-row` match on those tokens.
- Prices in the HTML are fallbacks. `markets.js` overwrites them and flips the
  status badge to "Live · CoinGecko" only when the request succeeds.
- Brand palette: navy `#021C31`, action blue `#135DCD`, logo blue `#0D1FFF`,
  canvas `#F6F9FC`, hairline `#E3E9F1`.

## Deployment

`vercel.json` and `netlify.toml` are both present. Publishing directory is the
repository root. No environment variables are needed unless a chat provider key
is moved to build-time injection.
