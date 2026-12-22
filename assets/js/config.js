/**
 * Live chat settings.
 *
 * The provider itself is installed at the top of index.html, under the
 * "LIVE CHAT" marker — paste the vendor's snippet there and nothing else is
 * required. This file holds two optional knobs for edge cases.
 */
window.TRONLINK_SUPPORT = {
  // How long a chat button waits for the widget to answer, in milliseconds.
  openTimeout: 8000,

  // Only needed when this script does not already know how to open the widget.
  // See PROVIDERS in live-chat.js, then supply the call yourself:
  //   openCall: function () { window.myWidget.open(); }
  openCall: null
};
