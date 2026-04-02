import { parseGraphQLResponse, TWITTER_GRAPHQL_ENDPOINTS } from "../src/lib/parser"

export {}

/**
 * Intercept Twitter GraphQL responses by monkey-patching fetch and XHR.
 * This runs in the page context via content script.
 */

const GRAPHQL_BASE = "/i/api/graphql/"

function getEndpointFromUrl(url: string): string | null {
  const match = url.match(/\/i\/api\/graphql\/[^/]+\/([^?]+)/)
  return match ? match[1] : null
}

// Patch fetch
const originalFetch = window.fetch
window.fetch = async function (...args) {
  const response = await originalFetch.apply(this, args)

  const url = typeof args[0] === "string" ? args[0] : (args[0] as Request).url
  if (!url.includes(GRAPHQL_BASE)) return response

  const endpoint = getEndpointFromUrl(url)
  if (!endpoint || !TWITTER_GRAPHQL_ENDPOINTS.includes(endpoint)) return response

  try {
    const clone = response.clone()
    const json = await clone.json()
    const tweets = parseGraphQLResponse(json, endpoint)

    if (tweets.length > 0) {
      chrome.runtime.sendMessage({
        type: "TWEETS_CAPTURED",
        payload: { tweets, endpoint }
      })
    }
  } catch {
    // ignore parse errors
  }

  return response
}

// Patch XMLHttpRequest
const OriginalXHR = window.XMLHttpRequest
class PatchedXHR extends OriginalXHR {
  private _url = ""

  open(method: string, url: string, ...rest: any[]) {
    this._url = url
    return super.open(method, url, ...rest)
  }

  send(...args: any[]) {
    if (this._url.includes(GRAPHQL_BASE)) {
      this.addEventListener("load", () => {
        const endpoint = getEndpointFromUrl(this._url)
        if (!endpoint || !TWITTER_GRAPHQL_ENDPOINTS.includes(endpoint)) return

        try {
          const json = JSON.parse(this.responseText)
          const tweets = parseGraphQLResponse(json, endpoint)

          if (tweets.length > 0) {
            chrome.runtime.sendMessage({
              type: "TWEETS_CAPTURED",
              payload: { tweets, endpoint }
            })
          }
        } catch {
          // ignore
        }
      })
    }
    return super.send(...args)
  }
}

window.XMLHttpRequest = PatchedXHR as any
