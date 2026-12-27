/** Outside services can hang. Give up after a few seconds so the visitor gets an answer. */
export function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 10_000) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(ms) })
}
