export class HostedReviewApiRequestError extends Error {
  readonly status: number | null
  // The request may have written remotely: it timed out or its JSON success body was unreadable.
  readonly unconfirmed: boolean

  constructor(message: string, options: { status?: number | null; unconfirmed?: boolean } = {}) {
    super(message)
    this.name = 'HostedReviewApiRequestError'
    this.status = options.status ?? null
    this.unconfirmed = options.unconfirmed ?? false
  }
}

async function readResponseText(response: Response): Promise<string> {
  try {
    return await response.text()
  } catch {
    return ''
  }
}

export type HostedReviewApiResponse<T> = { data: T | null; headers: Headers }

/** Like requestHostedReviewJson, but keeps headers (pagination totals) and allows empty 204 bodies. */
export async function requestHostedReviewResponse<T>(
  url: URL,
  init: Omit<RequestInit, 'signal'>,
  timeoutMs: number
): Promise<HostedReviewApiResponse<T>> {
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) })
    if (!response.ok) {
      const body = await readResponseText(response)
      throw new HostedReviewApiRequestError(body || response.statusText, {
        status: response.status
      })
    }
    const text = await readResponseText(response)
    if (!text) {
      return { data: null, headers: response.headers }
    }
    try {
      // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: callers name the provider's documented response shape; this layer only transports it.
      return { data: JSON.parse(text) as T, headers: response.headers }
    } catch (error) {
      // A non-JSON success (an SSO, proxy or sign-in HTML page) never reached the provider's API.
      if (!response.headers.get('content-type')?.includes('json')) {
        throw error
      }
      throw new HostedReviewApiRequestError('Could not read the successful response body', {
        status: response.status,
        unconfirmed: true
      })
    }
  } catch (error) {
    if (error instanceof HostedReviewApiRequestError) {
      throw error
    }
    // AbortSignal.timeout() rejects with a TimeoutError, not an AbortError.
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new HostedReviewApiRequestError('Request timed out', { unconfirmed: true })
    }
    throw error
  }
}

export async function requestHostedReviewJson<T>(
  url: URL,
  init: Omit<RequestInit, 'signal'>,
  timeoutMs: number
): Promise<T> {
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: preserves this helper's prior contract, where callers expect a JSON body.
  return (await requestHostedReviewResponse<T>(url, init, timeoutMs)).data as T
}
