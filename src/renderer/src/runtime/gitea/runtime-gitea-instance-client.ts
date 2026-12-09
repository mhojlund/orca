import { callRuntimeRpc } from '../rpc/calls/runtime-rpc-call'
import type { RuntimeClientTarget } from '../../../../shared/remote-runtime/host-catalog/runtime-client-target'
import type {
  GiteaConnectArgs,
  GiteaConnectResult,
  GiteaConnectionStatus
} from '../../../../shared/gitea/gitea-instance-types'

// Gitea instances on a host named by the caller (the Settings Host menu); each host keeps its own tokens.

export async function giteaInstancesStatusOfHost(
  target: RuntimeClientTarget
): Promise<GiteaConnectionStatus> {
  return target.kind === 'environment'
    ? callRuntimeRpc<GiteaConnectionStatus>(target, 'gitea.instances.status', undefined, {
        timeoutMs: 15_000
      })
    : window.api.gitea.instances.status()
}

export async function giteaConnectForTarget(
  target: RuntimeClientTarget,
  args: GiteaConnectArgs
): Promise<GiteaConnectResult> {
  return target.kind === 'environment'
    ? callRuntimeRpc<GiteaConnectResult>(target, 'gitea.instances.connect', args, {
        timeoutMs: 30_000
      })
    : window.api.gitea.instances.connect(args)
}

export async function giteaDisconnectForTarget(
  target: RuntimeClientTarget,
  instanceId: string
): Promise<void> {
  if (target.kind === 'environment') {
    await callRuntimeRpc(
      target,
      'gitea.instances.disconnect',
      { instanceId },
      { timeoutMs: 15_000 }
    )
    return
  }
  await window.api.gitea.instances.disconnect(instanceId)
}
