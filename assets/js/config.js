/**
 * Live chat settings — pick one provider and leave the rest empty.
 *
 * provider: "snippet"    paste any provider's install snippet verbatim (easiest).
 * provider: "chaport"    built-in Chaport loader, appId only.
 * provider: "smartsupp"  built-in Smartsupp loader, key only.
 * provider: "custom"     providers that configure themselves from the script URL (Tawk.to).
 * provider: "none"       keeps the chat buttons and shows a fallback notice.
 */
window.TRONLINK_SUPPORT = {
  provider: "snippet",

  /* Paste the provider's install code here, unchanged. Script, style and
     noscript tags are all fine; they run in the order they appear. */
  snippet: `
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
  `,

  /* Optional. One line that opens the chat when someone clicks a chat button.
     Copy the command from the provider's JS API docs. Left out, the buttons
     click the provider's own launcher bubble instead. */
  openCall: function () {
    window.chaport.q("open");
  },

  /* "click" keeps third-party code off the page until someone asks for chat.
     Use "load" for providers that must start with the page. */
  snippetWhen: "click",

  // Chaport -> Dashboard > Install code
  chaportAppId: "",

  // Smartsupp -> Dashboard > Settings > Chat widget > key
  smartsuppKey: "",

  // Any provider that self-configures from its script URL
  customScriptUrl: "",

  // How long to wait for the provider to expose its API, in milliseconds
  openTimeout: 8000
};
