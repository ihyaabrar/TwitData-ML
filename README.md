<div align="center">

<img src="assets/icon.png" width="80" alt="TwitData-ML Logo" />

# TwitData-ML

**Browser extension untuk mengumpulkan data Twitter/X sebagai dataset Machine Learning**

[![License](https://img.shields.io/badge/license-Custom%20Proprietary-red.svg)](./LICENSE)
[![Plasmo](https://img.shields.io/badge/built%20with-Plasmo-blueviolet)](https://github.com/PlasmoHQ/plasmo)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Manifest](https://img.shields.io/badge/Manifest-V3-green)](https://developer.chrome.com/docs/extensions/mv3/)

</div>

---

## Tentang Proyek

TwitData-ML adalah ekstensi browser yang bekerja secara **pasif** — cukup browsing Twitter/X seperti biasa, dan ekstensi ini akan menangkap data tweet secara otomatis di latar belakang.

Tidak perlu API key. Tidak perlu login terpisah. Tidak ada data yang dikirim ke server manapun.

Semua data tersimpan **lokal** di browser kamu, siap diekspor kapan saja sebagai dataset ML.

---

## Cara Kerja

Alih-alih DOM scraping yang rapuh, TwitData-ML menggunakan pendekatan **network intercept** — menangkap response GraphQL Twitter langsung sebelum dirender.

```
Kamu browsing Twitter
        ↓
Twitter kirim GraphQL response (JSON)
        ↓
Interceptor (MAIN world) menangkap data
        ↓
Bridge script meneruskan ke background
        ↓
Data disimpan ke IndexedDB (Dexie.js)
        ↓
Export kapan saja → CSV / JSON / JSONL
```

Endpoint yang didukung:
- `HomeTimeline` — timeline utama
- `HomeLatestTimeline` — timeline terbaru
- `SearchTimeline` — hasil pencarian
- `UserTweets` — tweet dari profil tertentu
- `UserTweetsAndReplies` — tweet + reply
- `TweetDetail` — detail tweet + thread

---

## Fitur

- **Zero-config capture** — aktif otomatis saat kamu buka Twitter/X
- **Auto-deduplication** — tidak ada tweet ganda, dijamin via primary key IndexedDB
- **Live text cleaning** — strip URL, normalisasi whitespace, lowercase
- **Language filter** — filter berdasarkan field `lang` dari Twitter (akurat)
- **Feature engineering** — `word_count`, `char_length`, `has_media`, `views` dihitung otomatis
- **Multi-format export** — CSV, JSON, JSONL (siap untuk LLM fine-tuning)
- **Dashboard** — preview tabel data dengan filter bahasa real-time

---

## Data Schema

Setiap tweet disimpan dalam format berikut:

```json
{
  "id": "1234567890",
  "author_username": "username",
  "author_display_name": "Display Name",
  "content_raw": "Teks asli tweet dengan URL https://t.co/xxx",
  "content_cleaned": "teks asli tweet dengan url",
  "lang": "in",
  "metrics": {
    "likes": 120,
    "retweets": 45,
    "replies": 12,
    "quotes": 3,
    "views": 5000
  },
  "has_media": false,
  "media_urls": [],
  "word_count": 6,
  "char_length": 44,
  "timestamp": "2026-04-02T10:00:00.000Z",
  "source_endpoint": "HomeTimeline",
  "label": "",
  "collected_at": "2026-04-02T10:05:00.000Z"
}
```

> Kolom `label` kosong by default — isi manual untuk sentiment labeling atau klasifikasi.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | [Plasmo](https://github.com/PlasmoHQ/plasmo) (React + MV3) |
| Language | TypeScript |
| Storage | [Dexie.js](https://dexie.org/) (IndexedDB wrapper) |
| Export | [PapaParse](https://www.papaparse.com/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) |
| Intercept | fetch + XHR monkey-patch (MAIN world) |

---

## Setup & Development

**Prasyarat:** Node.js 18+, npm

```bash
# Clone repo
git clone https://github.com/ihyaabrar/TwitData-ML.git
cd TwitData-ML/twitdata-ml

# Install dependencies
npm install

# Development mode (hot reload)
npm run dev
```

Load ekstensi di Chrome:
1. Buka `chrome://extensions`
2. Aktifkan **Developer mode** (pojok kanan atas)
3. Klik **Load unpacked**
4. Pilih folder `build/chrome-mv3-dev`

---

## Build Production

```bash
npm run build
```

Output tersedia di `build/chrome-mv3-prod/`.

---

## Struktur Project

```
src/
├── background.ts          # Service worker — inject interceptor & handle messages
├── popup.tsx              # Popup UI — counter tweet live
├── interceptor.ts         # MAIN world script — patch fetch & XHR
├── contents/
│   └── bridge.ts          # ISOLATED world — jembatan MAIN → background
├── tabs/
│   └── dashboard.tsx      # Dashboard — filter, preview, export
├── lib/
│   ├── db.ts              # Dexie.js schema & query helpers
│   ├── parser.ts          # GraphQL response parser
│   ├── cleaner.ts         # Text cleaning functions
│   └── exporter.ts        # CSV / JSON / JSONL export
└── types/
    └── tweet.ts           # TweetSchema interface
```

---

## Roadmap

- [x] Network interceptor (fetch + XHR)
- [x] GraphQL response parser
- [x] IndexedDB storage dengan auto-dedup
- [x] Popup counter live
- [x] Dashboard dengan filter bahasa & export
- [ ] Sentiment labeling overlay (👍/👎) langsung di atas tweet
- [ ] Session resume & pagination tracking
- [ ] Firefox support
- [ ] Keyword filter saat capture

---

## Disclaimer

Proyek ini dibuat untuk keperluan **riset dan edukasi**. Penggunaan data harus mematuhi Terms of Service Twitter/X dan regulasi privasi yang berlaku. Penulis tidak bertanggung jawab atas penyalahgunaan tools ini.

---

## Lisensi

Copyright © 2026 **Ihya' Nashirudin Abrar**. Semua hak dilindungi.

Lihat file [LICENSE](./LICENSE) untuk detail lengkap.

---

<div align="center">
  <sub>Dibuat dengan ☕ oleh <a href="https://github.com/ihyaabrar">Ihya' Nashirudin Abrar</a></sub>
</div>
