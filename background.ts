import { insertTweets, getTweetCount } from "./src/lib/db"

export {}

// Receive parsed tweet data from content script (interceptor)
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "TWEETS_CAPTURED") {
    const { tweets } = message.payload
    insertTweets(tweets).then((count) => {
      sendResponse({ success: true, count })
    })
    return true // keep channel open for async
  }

  if (message.type === "GET_COUNT") {
    getTweetCount().then((count) => sendResponse({ count }))
    return true
  }
})
