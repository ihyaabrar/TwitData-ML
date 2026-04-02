import { insertTweets, getTweetCount } from "./lib/db"

export {}

// Inject interceptor script into MAIN world when Twitter tab is opened/refreshed
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (
    changeInfo.status === "loading" &&
    tab.url &&
    (tab.url.includes("twitter.com") || tab.url.includes("x.com"))
  ) {
    chrome.scripting
      .executeScript({
        target: { tabId },
        files: ["interceptor.js"],
        world: "MAIN"
      })
      .catch(() => {
        // tab may not be ready yet, ignore
      })
  }
})

// Receive parsed tweet data from bridge content script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "TWEETS_CAPTURED") {
    const { tweets } = message.payload
    insertTweets(tweets).then((count) => {
      sendResponse({ success: true, count })
    })
    return true
  }

  if (message.type === "GET_COUNT") {
    getTweetCount().then((count) => sendResponse({ count }))
    return true
  }
})
