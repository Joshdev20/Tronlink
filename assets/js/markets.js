/**
 * Market prices.
 *
 * The table ships with indicative values so the page is complete without
 * JavaScript. When CoinGecko is reachable the rows are refreshed and the
 * status badge switches to "Live".
 */
(function () {
  "use strict";

  var ENDPOINT = "https://api.coingecko.com/api/v3/simple/price";
  var COINS = {
    trx: "tron",
    usdt: "tether",
    usdc: "usd-coin",
    eth: "ethereum",
    bnb: "binancecoin",
    sol: "solana",
    btc: "bitcoin",
    link: "chainlink",
    doge: "dogecoin",
    xrp: "ripple"
  };

  var badge = document.querySelector("[data-market-badge]");
  var label = document.querySelector("[data-market-label]");
  var time = document.querySelector("[data-market-time]");

  function formatPrice(value) {
    var digits = value >= 1 ? 2 : 4;
    return (
      "$" +
      value.toLocaleString("en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
      })
    );
  }

  function formatChange(value) {
    return (value > 0 ? "+" : "") + value.toFixed(2) + "%";
  }

  function setStatus(live) {
    if (!badge || !label || !time) return;
    var dot = badge.querySelector(".status__dot");
    if (dot) dot.classList.toggle("status__dot--muted", !live);
    label.textContent = live ? "Live · CoinGecko" : "Indicative prices";
    if (!live) {
      time.textContent = "";
      return;
    }
    time.textContent =
      "Updated " +
      new Date().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
        hour12: false
      }) +
      " UTC";
  }

  function updateRow(symbol, data) {
    var row = document.querySelector('[data-asset="' + symbol + '"]');
    if (!row || !data || typeof data.usd !== "number") return;

    var price = row.querySelector("[data-price]");
    if (price) price.textContent = formatPrice(data.usd);

    var change = row.querySelector("[data-change]");
    if (change && typeof data.usd_24h_change === "number") {
      var value = data.usd_24h_change;
      change.textContent = formatChange(value);
      change.classList.toggle("chg--up", value >= 0);
      change.classList.toggle("chg--down", value < 0);
    }
  }

  function refresh() {
    if (!window.fetch) return;

    var controller = new AbortController();
    var timer = setTimeout(function () {
      controller.abort();
    }, 6000);

    var url =
      ENDPOINT +
      "?ids=" +
      Object.keys(COINS)
        .map(function (key) {
          return COINS[key];
        })
        .join(",") +
      "&vs_currencies=usd&include_24hr_change=true";

    fetch(url, { signal: controller.signal, headers: { accept: "application/json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("market data: " + response.status);
        return response.json();
      })
      .then(function (payload) {
        Object.keys(COINS).forEach(function (symbol) {
          updateRow(symbol, payload[COINS[symbol]]);
        });
        setStatus(true);
      })
      .catch(function (error) {
        setStatus(false);
        if (window.console && console.info) {
          console.info("Market data unavailable, showing indicative prices.", error.message);
        }
      })
      .finally(function () {
        clearTimeout(timer);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh);
  } else {
    refresh();
  }
})();
