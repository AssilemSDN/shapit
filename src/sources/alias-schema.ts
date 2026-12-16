import { z } from 'zod'

export const aliasSchema = z
  .string()
  .regex(/^[a-zA-Z_]\w*$/, 'Invalid source alias')
  .refine(
    (value) => !['__proto__', 'prototype', 'constructor'].includes(value),
    'Reserved source alias',
  )
