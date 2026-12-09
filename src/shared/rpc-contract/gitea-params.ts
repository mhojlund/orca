import { z } from 'zod'
import { lazyZodSchema } from '../schema/lazy-zod-schema'
import { requiredString } from './rpc-param-primitives'

export const GiteaInstanceConnect = lazyZodSchema(() =>
  z.object({
    baseUrl: requiredString('Missing instance URL'),
    token: requiredString('Missing token')
  })
)

export const GiteaInstanceDisconnect = lazyZodSchema(() =>
  z.object({
    instanceId: requiredString('Missing instance id')
  })
)
