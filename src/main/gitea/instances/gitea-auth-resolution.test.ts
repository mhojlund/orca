import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GiteaInstance } from '../../../shared/gitea/gitea-instance-types'

const instances: GiteaInstance[] = []
const tokens = new Map<string, string>()

vi.mock('./gitea-instance-store', () => ({
  listStoredGiteaInstances: async () => instances,
  readGiteaInstanceToken: async (id: string) => tokens.get(id) ?? null
}))

import { resolveGiteaRequestAuth } from './gitea-auth-resolution'

function instance(webBaseUrl: string): GiteaInstance {
  const url = new URL(webBaseUrl)
  return {
    id: webBaseUrl,
    host: url.hostname,
    webBaseUrl,
    apiBaseUrl: `${webBaseUrl}/api/v1`,
    account: null,
    serverKind: 'forgejo',
    serverVersion: null,
    updatedAt: ''
  }
}

function repo(webBaseUrl: string) {
  return {
    host: new URL(webBaseUrl).hostname,
    webBaseUrl,
    apiBaseUrl: `${webBaseUrl}/api/v1`
  }
}

describe('resolveGiteaRequestAuth', () => {
  beforeEach(() => {
    instances.length = 0
    tokens.clear()
    delete process.env.ORCA_GITEA_TOKEN
    delete process.env.ORCA_GITEA_API_BASE_URL
  })
  afterEach(() => {
    delete process.env.ORCA_GITEA_TOKEN
    delete process.env.ORCA_GITEA_API_BASE_URL
  })

  it('never sends a stored token to a different host', async () => {
    instances.push(instance('https://codeberg.org'))
    tokens.set('https://codeberg.org', 'codeberg-secret')
    expect(await resolveGiteaRequestAuth(repo('https://git.example.com'))).toEqual({
      apiBaseUrl: 'https://git.example.com/api/v1',
      headers: {}
    })
  })

  it('prefers the instance with the longest matching path prefix', async () => {
    instances.push(instance('https://git.example.com'), instance('https://git.example.com/forge'))
    tokens.set('https://git.example.com', 'root')
    tokens.set('https://git.example.com/forge', 'sub')
    expect(
      (await resolveGiteaRequestAuth(repo('https://git.example.com/forge'))).headers.Authorization
    ).toBe('token sub')
  })

  it('prefers a stored token over the environment token', async () => {
    instances.push(instance('https://codeberg.org'))
    tokens.set('https://codeberg.org', 'stored')
    process.env.ORCA_GITEA_TOKEN = 'env'
    process.env.ORCA_GITEA_API_BASE_URL = 'https://other.example'
    expect(
      (await resolveGiteaRequestAuth(repo('https://codeberg.org'))).headers.Authorization
    ).toBe('token stored')
    expect(
      (await resolveGiteaRequestAuth(repo('https://other.example'))).headers.Authorization
    ).toBe('token env')
  })
})
