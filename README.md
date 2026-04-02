# TwitData-ML Scraper Extension

Browser extension (Chrome/Firefox) untuk mengumpulkan data Twitter/X sebagai dataset Machine Learning — tanpa API key, cukup browsing seperti biasa.

## Cara Kerja

Ekstensi ini **mengintersepi response GraphQL** dari Twitter secara lokal di browser, bukan DOM scraping. Ini jauh lebih stabil karena tidak bergantung pada class name HTML yang sering berubah.

```
User browsing Twitter → GraphQL response → Background Script → IndexedDB → Export
```

## Features

- Intercept otomatis dari `HomeTimeline`, `SearchTimeline`, `UserTweets`, dll
- Deduplication otomatis via primary key `tweet_id`
- Live cleaning: strip URL, normalisasi whitespace
- Filter berdasarkan bahasa (`lang` field dari Twitter)
- Export ke **CSV**, **JSON**, **JSONL** (siap untuk LLM fine-tuning)
- Dashboard dengan preview tabel data

## Data Schema

```json
{
  "id": "tweet_id",
  "author_username": "username",
  "content_raw": "Teks asli...",
  "content_cleaned": "teks asli",
  "lang": "in",
  "metrics": { "likes": 0, "retweets": 0, "replies": 0, "quotes": 0, "views": 0 },
  "has_media": false,
  "word_count": 5,
  "char_length": 30,
  "source_endpoint": "HomeTimeline",
  "label": "",
  "timestamp": "2026-04-02T10:00:00.000Z"
}
```

## Setup & Development

```bash
npm install
npm run dev
```

Load ekstensi di Chrome:
1. Buka `chrome://extensions`
2. Enable **Developer mode**
3. Klik **Load unpacked** → pilih folder `build/chrome-mv3-dev`

## Build Production

```bash
npm run build
npm run package
```

## Tech Stack

- [Plasmo Framework](https://github.com/PlasmoHQ/plasmo) — React + MV3
- [Dexie.js](https://dexie.org/) — IndexedDB wrapper
- [PapaParse](https://www.papaparse.com/) — CSV export
- TypeScript

## Roadmap

- [x] Network interceptor (fetch + XHR patch)
- [x] GraphQL response parser
- [x] IndexedDB storage dengan Dexie.js
- [x] Popup counter
- [x] Dashboard dengan filter & export
- [ ] Sentiment labeling overlay (👍/👎)
- [ ] Session resume / pagination tracking
- [ ] Firefox support testing
