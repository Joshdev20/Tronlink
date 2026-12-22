/**
 * Live chat settings.
 *
 * provider: "smartsupp" loads the Smartsupp widget on first click.
 * provider: "custom" loads any provider script (Tawk.to, Crisp, Intercom, Zendesk).
 * provider: "none" keeps the chat buttons on the page but shows a fallback notice.
 */
window.TRONLINK_SUPPORT = {
  provider: "none",

  // Smartsupp -> Dashboard > Settings > Chat widget > key
  smartsuppKey: "",

  // Any other provider -> full URL of the loader script
  customScriptUrl: "",

  // How long to wait for the provider to expose its API, in milliseconds
  openTimeout: 8000,

  helpCenterUrl: "https://support.tronlink.org/hc/en-us"
};
