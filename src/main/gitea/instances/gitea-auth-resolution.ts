import { CredentialDecryptionError } from '../../credentials/integration-credential-file'
import type { GiteaInstance } from '../../../shared/gitea/gitea-instance-types'
import { giteaApiBaseUrlForRepo, giteaAuthHeadersForBaseUrl } from '../auth-config'
import { listStoredGiteaInstances, readGiteaInstanceToken } from './gitea-instance-store'

export type GiteaRequestAuth = { apiBaseUrl: string; headers: Record<string, string> }

type RepoAuthTarget = {
  host: string
  apiBaseUrl: string
  webBaseUrl: string
  explicitHttpRemote?: boolean
}

function pathDepth(url: string): number {
  return new URL(url).pathname.split('/').filter(Boolean).length
}

/** Longest web-path prefix wins when several instances share a host. */
export function findGiteaInstanceForRepo(
  repo: RepoAuthTarget,
  instances: readonly GiteaInstance[]
): GiteaInstance | null {
  const repoPath = new URL(repo.webBaseUrl).pathname.replace(/\/+$/, '')
  const matches = instances.filter((instance) => {
    if (instance.host !== repo.host.toLowerCase()) {
      return false
    }
    const instancePath = new URL(instance.webBaseUrl).pathname.replace(/\/+$/, '')
    return repoPath === instancePath || repoPath.startsWith(`${instancePath}/`)
  })
  return matches.sort((a, b) => pathDepth(b.webBaseUrl) - pathDepth(a.webBaseUrl))[0] ?? null
}

/** A stored token is only ever paired with its own instance's API base URL. */
export async function resolveGiteaRequestAuth(repo: RepoAuthTarget): Promise<GiteaRequestAuth> {
  const instance = findGiteaInstanceForRepo(repo, await listStoredGiteaInstances())
  if (instance) {
    try {
      const token = await readGiteaInstanceToken(instance.id)
      if (token) {
        return { apiBaseUrl: instance.apiBaseUrl, headers: { Authorization: `token ${token}` } }
      }
    } catch (error) {
      if (!(error instanceof CredentialDecryptionError)) {
        throw error
      }
    }
  }
  const apiBaseUrl = giteaApiBaseUrlForRepo(repo)
  return { apiBaseUrl, headers: giteaAuthHeadersForBaseUrl(apiBaseUrl) }
}

export async function hasGiteaAuthForRepo(repo: RepoAuthTarget): Promise<boolean> {
  return Object.keys((await resolveGiteaRequestAuth(repo)).headers).length > 0
}
