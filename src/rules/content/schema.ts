import { z } from 'zod'

import type { ContentInput } from './types.js'

const textSchema = z
  .union([z.string(), z.number(), z.boolean()])
  .transform(String)
  .pipe(z.string().min(1))

/**
 * Defines the schema for validating the input of the "content" rule.
 *
 * This schema ensures that the input adheres to the expected structure, including:
 * - `path`: A non-empty string representing the file path.
 * - `contains`: An optional string, number, or boolean that must be present in the file content.
 * - `not_contains`: An optional string, number, or boolean that must not be present in the file content.
 *
 * At least one of `contains` or `not_contains` must be provided.
 */
export const contentInputSchema = z
  .object({
    path: z.string().min(1),
    contains: textSchema.optional(),
    not_contains: textSchema.optional(),
  })
  .strict()
  .refine((value) => value.contains !== undefined || value.not_contains !== undefined, {
    message: 'At least one of "contains" or "not_contains" must be provided',
  })
  .transform((value): ContentInput => ({
    path: value.path,
    ...(value.contains !== undefined ? { contains: value.contains } : {}),
    ...(value.not_contains !== undefined ? { not_contains: value.not_contains } : {}),
  }))
