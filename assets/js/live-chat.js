/**
 * Live chat bridge.
 *
 * The widget is installed by the snippet at the top of index.html. This script
 * only connects the page's own chat buttons to it: it recognises the provider
 * that loaded and calls that provider's "open" command, retrying while the
 * widget finishes booting.
 */
(function () {
  "use strict";

  var config = window.TRONLINK_SUPPORT || {};
  var timeout = config.openTimeout || 8000;

  /* Every provider this build can open on its own. Adding one here makes it
     work for the whole page: paste the vendor snippet in index.html and the
     buttons follow. */
  var PROVIDERS = [
    {
      name: "Chaport",
      ready: function (w) { return w.chaport && typeof w.chaport.open === "function"; },
      open: function (w) { w.chaport.q("open"); }
    },
    {
      name: "Smartsupp",
      ready: function (w) { return typeof w.smartsupp === "function"; },
      open: function (w) { w.smartsupp("chat:open"); }
    },
    {
      name: "Tawk.to",
      ready: function (w) { return w.Tawk_API && typeof w.Tawk_API.maximize === "function"; },
      open: function (w) { w.Tawk_API.maximize(); }
    },
    {
      name: "Crisp",
      ready: function (w) { return w.$crisp && typeof w.$crisp.push === "function"; },
      open: function (w) {
        w.$crisp.push(["do", "chat:show"]);
        w.$crisp.push(["do", "chat:open"]);
      }
    },
    {
      name: "Intercom",
      ready: function (w) { return typeof w.Intercom === "function"; },
      open: function (w) { w.Intercom("show"); }
    },
    {
      name: "Tidio",
      ready: function (w) { return w.tidioChatApi && typeof w.tidioChatApi.open === "function"; },
      open: function (w) { w.tidioChatApi.open(); }
    },
    {
      name: "Zendesk",
      ready: function (w) { return typeof w.zE === "function"; },
      open: function (w) { w.zE("messenger", "open"); }
    },
    {
      name: "LiveChat",
      ready: function (w) { return w.LiveChatWidget && typeof w.LiveChatWidget.call === "function"; },
      open: function (w) { w.LiveChatWidget.call("maximize"); }
    },
    {
      name: "HubSpot",
      ready: function (w) { return w.HubSpotConversations && w.HubSpotConversations.widget; },
      open: function (w) { w.HubSpotConversations.widget.open(); }
    },
    {
      name: "Olark",
      ready: function (w) { return w.olark && typeof w.olark === "function"; },
      open: function (w) { w.olark("api.chat.expand"); }
    }
  ];

  /* A widget script on the page that has not booted yet still counts as
     installed, so a fast click waits for it instead of showing the notice. */
  var WIDGET_SCRIPTS =
    'script[src*="chaport"], script[src*="smartsupp"], script[src*="tawk"],' +
    'script[src*="crisp"], script[src*="intercom"], script[src*="tidio"],' +
    'script[src*="zendesk"], script[src*="zdassets"], script[src*="livechat"],' +
    'script[src*="hs-scripts"], script[src*="olark"], script[src*="zopim"]';

  function detect() {
    for (var i = 0; i < PROVIDERS.length; i++) {
      try {
        if (PROVIDERS[i].ready(window)) return PROVIDERS[i];
      } catch (error) {
        /* a half-initialised provider should not stop the scan */
      }
    }
    return null;
  }

  function installed() {
    if (detect()) return true;
    if (typeof config.openCall === "function") return true;
    return Boolean(document.querySelector(WIDGET_SCRIPTS));
  }

  function open() {
    if (!installed()) {
      return Promise.reject(new Error("live-chat: no widget script found on the page"));
    }

    return new Promise(function (resolve, reject) {
      var started = Date.now();
      (function attempt() {
        var provider = detect();
        try {
          if (provider) {
            provider.open(window);
            return resolve(provider.name);
          }
          if (typeof config.openCall === "function") {
            config.openCall();
            return resolve("openCall");
          }
        } catch (error) {
          /* widget not ready yet, keep polling */
        }
        if (Date.now() - started > timeout) {
          return reject(new Error("live-chat: the widget never answered"));
        }
        setTimeout(attempt, 120);
      })();
    });
  }

  window.TronLinkLiveChat = {
    open: open,
    isConfigured: installed,
    provider: function () {
      var provider = detect();
      return provider ? provider.name : null;
    }
  };
})();
