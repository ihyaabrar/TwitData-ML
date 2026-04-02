/**
 * Standalone script injected into MAIN world via chrome.scripting.
 * Patches window.fetch and XHR to intercept Twitter GraphQL responses.
 */

const GRAPHQL_BASE = "/i/api/graphql/"

const ENDPOINTS = [
  "HomeTimeline",
  "HomeLatestTimeline",
  "SearchTimeline",
  "UserTweets",
  "UserTweetsAndReplies",
  "TweetDetail"
]

function getEndpoint(url: string): string | null {
  const match = url.match(/\/i\/api\/graphql\/[^/]+\/([^?]+)/)
  return match ? match[1] : null
}

function cleanText(raw: string): string {
  return raw.replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim().toLowerCase()
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function parseTweets(json: any, sourceEndpoint: string): any[] {
  const results: any[] = []

  function walk(obj: any) {
    if (!obj || typeof obj !== "object") return
    if (obj.tweet_results?.result) results.push(obj.tweet_results.result)
    for (const key of Object.keys(obj)) {
      if (typeof obj[key] === "object") walk(obj[key])
    }
  }

  walk(json)

  return results.flatMap((raw) => {
    try {
      const tweet = raw?.legacy ?? raw
      const user = raw?.core?.user_results?.result?.legacy
      if (!tweet?.full_text || !tweet?.id_str) return []

      const mediaUrls: string[] =
        tweet.extended_entities?.media?.map((m: any) => m.media_url_https) ?? []
      const rawText: string = tweet.full_text
      const cleaned = cleanText(rawText)

      return [{
        id: tweet.id_str,
        author_id: tweet.user_id_str ?? user?.id_str ?? "",
        author_username: user?.screen_name ?? "",
        author_display_name: user?.name ?? "",
        content_raw: rawText,
        content_cleaned: cleaned,
        lang: tweet.lang ?? "und",
        metrics: {
          likes: tweet.favorite_count ?? 0,
          retweets: tweet.retweet_count ?? 0,
          replies: tweet.reply_count ?? 0,
          quotes: tweet.quote_count ?? 0,
          views: parseInt(raw?.views?.count ?? "0", 10)
        },
        has_media: mediaUrls.length > 0,
        media_urls: mediaUrls,
        timestamp: tweet.created_at ? new Date(tweet.created_at).toISOString() : new Date().toISOString(),
        word_count: wordCount(cleaned),
        char_length: rawText.length,
        source_endpoint: sourceEndpoint,
        label: "",
        collected_at: new Date().toISOString()
      }]
    } catch {
      return []
    }
  })
}

function dispatch(tweets: any[], endpoint: string) {
  if (tweets.length === 0) return
  window.dispatchEvent(new CustomEvent("__twitdata_captured__", {
    detail: { tweets, endpoint }
  }))
}

// Patch fetch
const _fetch = window.fetch
window.fetch = async function (...args) {
  const res = await _fetch.apply(this, args)
  const url = typeof args[0] === "string" ? args[0] : (args[0] as Request).url
  if (!url.includes(GRAPHQL_BASE)) return res
  const endpoint = getEndpoint(url)
  if (!endpoint || !ENDPOINTS.includes(endpoint)) return res
  try {
    const tweets = parseTweets(await res.clone().json(), endpoint)
    dispatch(tweets, endpoint)
  } catch { /* ignore */ }
  return res
}

// Patch XHR
const _XHR = window.XMLHttpRequest
class PatchedXHR extends _XHR {
  private _url = ""
  open(method: string, url: string, ...rest: any[]) {
    this._url = url
    return super.open(method, url, ...rest)
  }
  send(...args: any[]) {
    if (this._url.includes(GRAPHQL_BASE)) {
      this.addEventListener("load", () => {
        const endpoint = getEndpoint(this._url)
        if (!endpoint || !ENDPOINTS.includes(endpoint)) return
        try {
          const tweets = parseTweets(JSON.parse(this.responseText), endpoint)
          dispatch(tweets, endpoint)
        } catch { /* ignore */ }
      })
    }
    return super.send(...args)
  }
}
window.XMLHttpRequest = PatchedXHR as any
