import Papa from "papaparse"
import { saveAs } from "file-saver"
import type { TweetSchema } from "../types/tweet"

export function exportJSON(tweets: TweetSchema[]): void {
  const blob = new Blob([JSON.stringify(tweets, null, 2)], {
    type: "application/json"
  })
  saveAs(blob, `twitdata-${Date.now()}.json`)
}

export function exportJSONL(tweets: TweetSchema[]): void {
  const lines = tweets.map((t) => JSON.stringify(t)).join("\n")
  const blob = new Blob([lines], { type: "application/jsonl" })
  saveAs(blob, `twitdata-${Date.now()}.jsonl`)
}

export function exportCSV(tweets: TweetSchema[]): void {
  const flat = tweets.map((t) => ({
    id: t.id,
    author_username: t.author_username,
    author_display_name: t.author_display_name,
    content_raw: t.content_raw,
    content_cleaned: t.content_cleaned,
    lang: t.lang,
    likes: t.metrics.likes,
    retweets: t.metrics.retweets,
    replies: t.metrics.replies,
    quotes: t.metrics.quotes,
    views: t.metrics.views,
    has_media: t.has_media,
    word_count: t.word_count,
    char_length: t.char_length,
    timestamp: t.timestamp,
    source_endpoint: t.source_endpoint,
    label: t.label,
    collected_at: t.collected_at
  }))

  const csv = Papa.unparse(flat)
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  saveAs(blob, `twitdata-${Date.now()}.csv`)
}
