import { requestJsonAtBase } from './api-request'
import { getGiteaAuthConfig, giteaAuthHeadersForBaseUrl } from './auth-config'
import { listStoredGiteaInstances } from './instances/gitea-instance-store'

export type GiteaAuthStatus = {
  configured: boolean
  authenticated: boolean
  account: string | null
  baseUrl: string | null
  baseUrlFromEnv?: boolean
  tokenConfigured: boolean
}

export async function getGiteaAuthStatus(): Promise<GiteaAuthStatus> {
  const config = getGiteaAuthConfig()
  const tokenConfigured = config.token !== null
  const baseUrlFromEnv = config.apiBaseUrlFromEnv === true
  // Stored instances were verified at connect time; status must not decrypt (keychain prompt).
  const stored = await listStoredGiteaInstances()
  if (stored.length > 0 && !tokenConfigured) {
    return {
      configured: true,
      authenticated: true,
      account: stored.length === 1 ? stored[0].account : null,
      baseUrl: stored.length === 1 ? stored[0].webBaseUrl : null,
      baseUrlFromEnv,
      tokenConfigured: true
    }
  }
  if (!config.apiBaseUrl && !tokenConfigured) {
    return {
      configured: false,
      authenticated: false,
      account: null,
      baseUrl: null,
      baseUrlFromEnv,
      tokenConfigured: false
    }
  }
  if (!config.apiBaseUrl) {
    return {
      configured: false,
      authenticated: false,
      account: null,
      baseUrl: null,
      baseUrlFromEnv,
      tokenConfigured
    }
  }

  if (!tokenConfigured) {
    const version = await requestJsonAtBase<{ version?: string }>(
      { apiBaseUrl: config.apiBaseUrl, headers: {} },
      '/version',
      { timeoutMs: 4000 }
    )
    return {
      configured: version !== null,
      authenticated: false,
      account: null,
      baseUrl: config.apiBaseUrl,
      baseUrlFromEnv,
      tokenConfigured
    }
  }

  const user = await requestJsonAtBase<{
    login?: string | null
    username?: string | null
    full_name?: string | null
  }>(
    {
      apiBaseUrl: config.apiBaseUrl,
      headers: giteaAuthHeadersForBaseUrl(config.apiBaseUrl, config)
    },
    '/user',
    { timeoutMs: 4000 }
  )
  return {
    configured: true,
    authenticated: user !== null,
    account: user?.login ?? user?.username ?? user?.full_name ?? null,
    baseUrl: config.apiBaseUrl,
    baseUrlFromEnv,
    tokenConfigured
  }
}
