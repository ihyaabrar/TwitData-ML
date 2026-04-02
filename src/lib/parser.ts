import { cleanText, wordCount } from "./cleaner"
import type { TweetSchema } from "../types/tweet"

// Twitter GraphQL endpoints we care about
export const TWITTER_GRAPHQL_ENDPOINTS = [
  "HomeTimeline",
  "HomeLatestTimeline",
  "SearchTimeline",
  "UserTweets",
  "UserTweetsAndReplies",
  "TweetDetail"
]

/**
 * Recursively walk a nested object and collect all tweet_results entries
 */
function extractTweetResults(obj: any, results: any[] = []): any[] {
  if (!obj || typeof obj !== "object") return results

  if (obj.tweet_results?.result) {
    results.push(obj.tweet_results.result)
  }

  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === "object") {
      extractTweetResults(obj[key], results)
    }
  }

  return results
}

/**
 * Parse a raw Twitter GraphQL JSON response into TweetSchema[]
 */
export function parseGraphQLResponse(
  json: any,
  sourceEndpoint: string
): TweetSchema[] {
  const rawTweets = extractTweetResults(json)
  const tweets: TweetSchema[] = []

  for (const raw of rawTweets) {
    try {
      const tweet = raw?.legacy ?? raw
      const user = raw?.core?.user_results?.result?.legacy

      if (!tweet?.full_text || !tweet?.id_str) continue

      const mediaEntities: string[] =
        tweet.extended_entities?.media?.map((m: any) => m.media_url_https) ?? []

      const rawText: string = tweet.full_text
      const cleaned = cleanText(rawText)

      tweets.push({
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
        has_media: mediaEntities.length > 0,
        media_urls: mediaEntities,
        timestamp: tweet.created_at
          ? new Date(tweet.created_at).toISOString()
          : new Date().toISOString(),
        word_count: wordCount(cleaned),
        char_length: rawText.length,
        source_endpoint: sourceEndpoint,
        label: "",
        collected_at: new Date().toISOString()
      })
    } catch {
      // skip malformed tweet silently
    }
  }

  return tweets
}
