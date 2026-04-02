import { insertTweets } from "./src/lib/db"
import { parseGraphQLResponse, TWITTER_GRAPHQL_ENDPOINTS } from "./src/lib/parser"

export {}

// Listen to Twitter GraphQL responses
chrome.webRequest.onCompleted.addListener(
  async (details) => {
    // Extract endpoint name from URL
    const urlParts = details.url.split("/")
    const endpoint = urlParts[urlParts.length - 1]?.split("?")[0] ?? ""

    if (!TWITTER_GRAPHQL_ENDPOINTS.includes(endpoint)) return

    // Fetch the response body via content script message
    // We use a workaround: re-fetch with same headers isn't reliable in MV3
    // Instead we rely on content script to forward response bodies
  },
  {
    urls: [
      "https://twitter.com/i/api/graphql/*",
      "https://x.com/i/api/graphql/*"
    ]
  }
)

// Receive parsed tweet data from content script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "TWEETS_CAPTURED") {
    const { tweets, endpoint } = message.payload
    insertTweets(tweets).then((count) => {
      sendResponse({ success: true, count })
    })
    return true // keep channel open for async
  }

  if (message.type === "GET_COUNT") {
    import("./src/lib/db").then(({ getTweetCount }) => {
      getTweetCount().then((count) => sendResponse({ count }))
    })
    return true
  }
})
