import { useEffect, useState } from "react"
import "./src/styles/popup.css"

export default function Popup() {
  const [count, setCount] = useState(0)
  const [capturing, setCapturing] = useState(true)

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
        <span className={`status-dot ${capturing ? "active" : "inactive"}`} />
        <span>{capturing ? "Capturing..." : "Paused"}</span>
      </div>

      <button className="btn-primary" onClick={openDashboard}>
        Open Dashboard
      </button>

      <p className="hint">Browse Twitter normally to collect data</p>
    </div>
  )
}
