/**
 * Live chat loader.
 *
 * Nothing is requested from the chat provider until a visitor clicks a chat
 * button, so the page stays free of third-party trackers on load.
 */
(function () {
  "use strict";

  var config = window.TRONLINK_SUPPORT || {};
  var timeout = config.openTimeout || 8000;
  var loading = null;

  function isConfigured() {
    if (config.provider === "smartsupp") return Boolean(config.smartsuppKey);
    if (config.provider === "custom") return Boolean(config.customScriptUrl);
    return false;
  }

  function injectScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.charset = "utf-8";
      script.dataset.liveChat = "true";
      script.onload = function () {
        resolve();
      };
      script.onerror = function () {
        reject(new Error("live-chat: script failed to load"));
      };
      document.head.appendChild(script);
    });
  }

  function loadSmartsupp() {
    var settings = (window._smartsupp = window._smartsupp || {});
    settings.key = config.smartsuppKey;
    return injectScript("https://www.smartsuppchat.com/loader.js?");
  }

  function waitFor(check) {
    return new Promise(function (resolve, reject) {
      var started = Date.now();
      (function poll() {
        var result = check();
        if (result) return resolve(result);
        if (Date.now() - started > timeout) {
          return reject(new Error("live-chat: provider did not respond"));
        }
        setTimeout(poll, 120);
      })();
    });
  }

  function openCustomWidget() {
    if (window.Tawk_API && typeof window.Tawk_API.maximize === "function") {
      window.Tawk_API.maximize();
      return true;
    }
    if (window.$crisp) {
      window.$crisp.push(["do", "chat:show"]);
      window.$crisp.push(["do", "chat:open"]);
      return true;
    }
    if (window.Intercom) {
      window.Intercom("show");
      return true;
    }
    return false;
  }

  function load() {
    if (loading) return loading;
    if (!isConfigured()) {
      loading = Promise.reject(new Error("live-chat: not configured"));
      return loading;
    }
    loading = (config.provider === "smartsupp"
      ? loadSmartsupp()
      : injectScript(config.customScriptUrl)
    ).catch(function (error) {
      loading = null;
      throw error;
    });
    return loading;
  }

  function open() {
    if (!isConfigured()) {
      return Promise.reject(new Error("live-chat: not configured"));
    }

    return load().then(function () {
      if (config.provider === "smartsupp") {
        return waitFor(function () {
          return typeof window.smartsupp === "function";
        }).then(function () {
          window.smartsupp("chat:open");
        });
      }
      return waitFor(openCustomWidget);
    });
  }

  window.TronLinkLiveChat = {
    open: open,
    isConfigured: isConfigured
  };
})();
