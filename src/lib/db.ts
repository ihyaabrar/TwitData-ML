import Dexie, { type Table } from "dexie"
import type { TweetSchema } from "../types/tweet"

class TwitDataDB extends Dexie {
  tweets!: Table<TweetSchema, string>

  constructor() {
    super("TwitDataML")
    this.version(1).stores({
      tweets: "id, author_username, lang, timestamp, source_endpoint, label, collected_at"
    })
  }
}

export const db = new TwitDataDB()

export async function insertTweets(tweets: TweetSchema[]): Promise<number> {
  if (tweets.length === 0) return 0
  // putBulk uses primary key 'id' — auto-deduplicates
  await db.tweets.bulkPut(tweets)
  return tweets.length
}

export async function getTweetCount(): Promise<number> {
  return db.tweets.count()
}

export async function getAllTweets(): Promise<TweetSchema[]> {
  return db.tweets.orderBy("timestamp").reverse().toArray()
}

export async function clearAllTweets(): Promise<void> {
  await db.tweets.clear()
}
