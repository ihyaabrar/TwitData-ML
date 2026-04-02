import { useEffect, useState } from "react"

const styles = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #0f1117; color: #e7e9ea; }
.popup-container { width: 260px; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.popup-header { display: flex; align-items: center; gap: 8px; }
.logo { font-size: 22px; }
h1 { font-size: 16px; font-weight: 700; color: #1d9bf0; }
.stat-box { background: #1a1f2e; border-radius: 10px; padding: 16px; text-align: center; border: 1px solid #2f3336; }
.stat-number { display: block; font-size: 32px; font-weight: 800; color: #1d9bf0; }
.stat-label { font-size: 12px; color: #71767b; margin-top: 2px; }
.status-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #71767b; }
.status-dot { width: 8px; height: 8px; border-radius: 50%; }
.status-dot.active { background: #00ba7c; box-shadow: 0 0 6px #00ba7c; }
.status-dot.inactive { background: #71767b; }
.btn-primary { background: #1d9bf0; color: white; border: none; border-radius: 20px; padding: 10px 16px; font-size: 14px; font-weight: 600; cursor: pointer; width: 100%; }
.btn-primary:hover { background: #1a8cd8; }
.hint { font-size: 11px; color: #536471; text-align: center; }
`

export default function Popup() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const fetchCount = () => {
      chrome.runtime.sendMessage({ type: "GET_COUNT" }, (res) => {
        if (res?.count !== undefined) setCount(res.count)
      })
    }
    fetchCount()
    const interval = setInterval(fetchCount, 2000)
    return () => clearInterval(interval)
  }, [])

  const openDashboard = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("tabs/dashboard.html") })
  }

  return (
    <>
      <style>{styles}</style>
      <div className="popup-container">
        <div className="popup-header">
          <span className="logo">🐦</span>
          <h1>TwitData-ML</h1>
        </div>

        <div className="stat-box">
          <span className="stat-number">{count.toLocaleString()}</span>
          <span className="stat-label">tweets collected</span>
        </div>

        <div className="status-row">
          <span className="status-dot active" />
          <span>Capturing...</span>
        </div>

        <button className="btn-primary" onClick={openDashboard}>
          Open Dashboard
        </button>

        <p className="hint">Browse Twitter normally to collect data</p>
      </div>
    </>
  )
}
