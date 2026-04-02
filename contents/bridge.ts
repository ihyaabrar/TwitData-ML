export {}

/**
 * Bridge: runs in ISOLATED world.
 * Listens to CustomEvents from the MAIN world interceptor,
 * then forwards to background script via chrome.runtime.sendMessage.
 */
export const config = {
  matches: ["https://twitter.com/*", "https://x.com/*"],
  world: "ISOLATED",
  run_at: "document_start"
}

window.addEventListener("__twitdata_captured__", (e: Event) => {
  const { tweets, endpoint } = (e as CustomEvent).detail
  chrome.runtime.sendMessage({
    type: "TWEETS_CAPTURED",
    payload: { tweets, endpoint }
  })
})
