import { useEffect, useState } from "react"
import { getAllTweets, clearAllTweets, getTweetCount } from "../src/lib/db"
import { exportCSV, exportJSON, exportJSONL } from "../src/lib/exporter"
import type { TweetSchema } from "../src/types/tweet"
import "../src/styles/dashboard.css"

export default function Dashboard() {
  const [tweets, setTweets] = useState<TweetSchema[]>([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [langFilter, setLangFilter] = useState("all")

  const load = async () => {
    setLoading(true)
    const all = await getAllTweets()
    setTweets(all)
    setCount(all.length)
    setLoading(false)
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleClear = async () => {
    if (!confirm("Hapus semua data? Tindakan ini tidak bisa dibatalkan.")) return
    await clearAllTweets()
    await load()
  }

  const filtered = langFilter === "all"
    ? tweets
    : tweets.filter((t) => t.lang === langFilter)

  const langs = ["all", ...Array.from(new Set(tweets.map((t) => t.lang))).sort()]

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-title">
          <span>🐦</span>
          <h1>TwitData-ML Dashboard</h1>
        </div>
        <div className="dash-stats">
          <span className="badge">{count.toLocaleString()} tweets</span>
        </div>
      </header>

      <div className="dash-toolbar">
        <div className="filter-group">
          <label>Language:</label>
          <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)}>
            {langs.map((l) => (
              <option key={l} value={l}>{l === "all" ? "All" : l}</option>
            ))}
          </select>
        </div>

        <div className="export-group">
          <button onClick={() => exportCSV(filtered)} className="btn-export">
            Export CSV
          </button>
          <button onClick={() => exportJSON(filtered)} className="btn-export">
            Export JSON
          </button>
          <button onClick={() => exportJSONL(filtered)} className="btn-export">
            Export JSONL
          </button>
          <button onClick={handleClear} className="btn-danger">
            Clear All
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <p>No tweets collected yet.</p>
          <p>Browse Twitter/X to start capturing data.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Author</th>
                <th>Content</th>
                <th>Lang</th>
                <th>Likes</th>
                <th>RT</th>
                <th>Views</th>
                <th>Words</th>
                <th>Source</th>
                <th>Label</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 200).map((t) => (
                <tr key={t.id}>
                  <td className="cell-author">@{t.author_username}</td>
                  <td className="cell-content" title={t.content_raw}>
                    {t.content_cleaned.slice(0, 80)}
                    {t.content_cleaned.length > 80 ? "…" : ""}
                  </td>
                  <td>{t.lang}</td>
                  <td>{t.metrics.likes.toLocaleString()}</td>
                  <td>{t.metrics.retweets.toLocaleString()}</td>
                  <td>{t.metrics.views.toLocaleString()}</td>
                  <td>{t.word_count}</td>
                  <td className="cell-source">{t.source_endpoint}</td>
                  <td>
                    <span className={`label-badge ${t.label || "unlabeled"}`}>
                      {t.label || "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 200 && (
            <p className="table-note">Showing first 200 of {filtered.length} rows. Export to see all.</p>
          )}
        </div>
      )}
    </div>
  )
}
