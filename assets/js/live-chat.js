/**
 * Live chat loader.
 *
 * Nothing is requested from the chat provider until a visitor clicks a chat
 * button, so the page stays free of third-party trackers on load. The one
 * exception is a pasted snippet with `snippetWhen: "load"`.
 */
(function () {
  "use strict";

  var config = window.TRONLINK_SUPPORT || {};
  var timeout = config.openTimeout || 8000;
  var loading = null;

  function isConfigured() {
    if (config.provider === "snippet") return Boolean(config.snippet);
    if (config.provider === "chaport") return Boolean(config.chaportAppId);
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

  /* Snippets arrive in whatever order the vendor wrote them, and later parts
     often depend on earlier ones, so each node waits for the previous. */
  function injectSnippet(html) {
    var template = document.createElement("template");
    template.innerHTML = html;
    var nodes = [].slice.call(template.content.childNodes);

    return nodes.reduce(function (chain, node) {
      return chain.then(function () {
        if (node.nodeName === "SCRIPT") return runSnippetScript(node);
        if (node.nodeName === "#text" && !node.textContent.trim()) return;
        document.body.appendChild(document.importNode(node, true));
      });
    }, Promise.resolve());
  }

  function runSnippetScript(node) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      [].forEach.call(node.attributes, function (attribute) {
        script.setAttribute(attribute.name, attribute.value);
      });
      if (node.src) {
        script.onload = function () {
          resolve();
        };
        script.onerror = function () {
          reject(new Error("live-chat: snippet script failed to load"));
        };
      } else {
        script.text = node.text;
        resolve();
      }
      document.head.appendChild(script);
    });
  }

  function loadSnippet() {
    return injectSnippet(config.snippet);
  }

  /* Chaport's snippet installs a queue stub before the widget boots, so a
     command issued while the script is still loading is replayed on ready. */
  function loadChaport() {
    var stub = (window.chaport = {});
    window.chaportConfig = { appId: config.chaportAppId };
    stub._q = [];
    stub._l = {};
    stub.q = function () {
      stub._q.push(arguments);
    };
    stub.on = function (event, handler) {
      (stub._l[event] = stub._l[event] || []).push(handler);
    };
    return injectScript("https://app.chaport.com/javascripts/insert.js");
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

  function openSnippetWidget() {
    try {
      config.openCall();
      return true;
    } catch (error) {
      return false;
    }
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

    var script;
    if (config.provider === "snippet") script = loadSnippet();
    else if (config.provider === "chaport") script = loadChaport();
    else if (config.provider === "smartsupp") script = loadSmartsupp();
    else script = injectScript(config.customScriptUrl);

    loading = script.catch(function (error) {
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
      if (config.provider === "snippet") {
        if (typeof config.openCall !== "function") {
          return Promise.reject(
            new Error("live-chat: add an openCall for this provider, or let visitors use its own bubble")
          );
        }
        return waitFor(openSnippetWidget);
      }
      if (config.provider === "chaport") {
        return waitFor(function () {
          return window.chaport && typeof window.chaport.open === "function";
        }).then(function () {
          window.chaport.q("open");
        });
      }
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

  if (config.provider === "snippet" && config.snippetWhen === "load" && isConfigured()) {
    var start = function () {
      load().catch(function () {});
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start);
    } else {
      start();
    }
  }
})();
