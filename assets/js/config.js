/**
 * Live chat settings.
 *
 * provider: "chaport"    loads the Chaport widget on first click.
 * provider: "smartsupp"  loads the Smartsupp widget on first click.
 * provider: "custom"     loads any provider script (Tawk.to, Crisp, Intercom, Zendesk).
 * provider: "none"       keeps the chat buttons on the page and shows a fallback notice.
 */
window.TRONLINK_SUPPORT = {
  provider: "chaport",

  // Chaport -> Dashboard > Install code. The appId from the snippet you were given.
  chaportAppId: "6b2a95580f92bbd6dd407448",

  // Smartsupp -> Dashboard > Settings > Chat widget > key
  smartsuppKey: "",

  // Any other provider -> full URL of the loader script
  customScriptUrl: "",

  // How long to wait for the provider to expose its API, in milliseconds
  openTimeout: 8000
};
