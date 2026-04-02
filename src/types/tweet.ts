export interface TweetMetrics {
  likes: number
  retweets: number
  replies: number
  quotes: number
  views: number
}

export interface TweetSchema {
  id: string
  author_id: string
  author_username: string
  author_display_name: string
  content_raw: string
  content_cleaned: string
  lang: string
  metrics: TweetMetrics
  has_media: boolean
  media_urls: string[]
  timestamp: string
  word_count: number
  char_length: number
  source_endpoint: string
  label: string
  collected_at: string
}
