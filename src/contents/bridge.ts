export {}

/**
 * Bridge content script (ISOLATED world - default).
 * Listens to CustomEvents dispatched by the injected MAIN world script,
 * then forwards to background via chrome.runtime.sendMessage.
 */

window.addEventListener("__twitdata_captured__", (e: Event) => {
  const { tweets, endpoint } = (e as CustomEvent).detail
  chrome.runtime.sendMessage({
    type: "TWEETS_CAPTURED",
    payload: { tweets, endpoint }
  })
})
