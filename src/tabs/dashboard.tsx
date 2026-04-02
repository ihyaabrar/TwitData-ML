import { useEffect, useState } from "react"
import { getAllTweets, clearAllTweets } from "../lib/db"
import { exportCSV, exportJSON, exportJSONL } from "../lib/exporter"
import type { TweetSchema } from "../types/tweet"

const styles = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #0f1117; color: #e7e9ea; min-height: 100vh; }
.dashboard { max-width: 1200px; margin: 0 auto; padding: 24px; }
.dash-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.dash-title { display: flex; align-items: center; gap: 10px; }
.dash-title h1 { font-size: 20px; font-weight: 700; color: #1d9bf0; }
.badge { background: #1a1f2e; border: 1px solid #2f3336; border-radius: 20px; padding: 6px 14px; font-size: 14px; font-weight: 600; color: #1d9bf0; }
.dash-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 12px; flex-wrap: wrap; }
.filter-group { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #71767b; }
.filter-group select { background: #1a1f2e; border: 1px solid #2f3336; color: #e7e9ea; border-radius: 6px; padding: 6px 10px; font-size: 13px; }
.export-group { display: flex; gap: 8px; flex-wrap: wrap; }
.btn-export { background: #1a1f2e; border: 1px solid #1d9bf0; color: #1d9bf0; border-radius: 6px; padding: 7px 14px; font-size: 13px; cursor: pointer; }
.btn-export:hover { background: #1d9bf020; }
.btn-danger { background: #1a1f2e; border: 1px solid #f4212e; color: #f4212e; border-radius: 6px; padding: 7px 14px; font-size: 13px; cursor: pointer; }
.btn-danger:hover { background: #f4212e20; }
.loading, .empty { text-align: center; padding: 60px; color: #536471; }
.empty p { margin-bottom: 8px; }
.table-wrapper { overflow-x: auto; border-radius: 10px; border: 1px solid #2f3336; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
thead tr { background: #1a1f2e; }
th { padding: 10px 12px; text-align: left; color: #71767b; font-weight: 600; border-bottom: 1px solid #2f3336; white-space: nowrap; }
td { padding: 9px 12px; border-bottom: 1px solid #1a1f2e; vertical-align: top; }
tr:hover td { background: #1a1f2e; }
.cell-author { color: #1d9bf0; white-space: nowrap; }
.cell-content { max-width: 320px; }
.cell-source { color: #71767b; font-size: 11px; }
.label-badge { font-size: 11px; padding: 2px 8px; border-radius: 10px; background: #2f3336; color: #71767b; }
.table-note { text-align: center; padding: 12px; font-size: 12px; color: #536471; }
`

export default function Dashboard() {
  const [tweets, setTweets] = useState<TweetSchema[]>([])
  const [loading, setLoading] = useState(true)
  const [langFilter, setLangFilter] = useState("all")

  const load = async () => {
    setLoading(true)
    const all = await getAllTweets()
    setTweets(all)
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
    <>
      <style>{styles}</style>
      <div className="dashboard">
        <header className="dash-header">
          <div className="dash-title">
            <span>🐦</span>
            <h1>TwitData-ML Dashboard</h1>
          </div>
          <span className="badge">{tweets.length.toLocaleString()} tweets</span>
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
            <button onClick={() => exportCSV(filtered)} className="btn-export">Export CSV</button>
            <button onClick={() => exportJSON(filtered)} className="btn-export">Export JSON</button>
            <button onClick={() => exportJSONL(filtered)} className="btn-export">Export JSONL</button>
            <button onClick={handleClear} className="btn-danger">Clear All</button>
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
                      {t.content_cleaned.slice(0, 80)}{t.content_cleaned.length > 80 ? "…" : ""}
                    </td>
                    <td>{t.lang}</td>
                    <td>{t.metrics.likes.toLocaleString()}</td>
                    <td>{t.metrics.retweets.toLocaleString()}</td>
                    <td>{t.metrics.views.toLocaleString()}</td>
                    <td>{t.word_count}</td>
                    <td className="cell-source">{t.source_endpoint}</td>
                    <td><span className="label-badge">{t.label || "—"}</span></td>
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
    </>
  )
}
