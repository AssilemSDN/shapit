import { z } from 'zod'
import { aliasSchema } from '../alias-schema.js'

/**
 * The schema for the directory source configuration.
 */
export const directorySourceSchema = z.strictObject({
  type: z.literal('directory'),
  path: z.string().min(1).describe('The path to the directory to list.'),
  kind: z
    .enum(['file', 'directory'])
    .optional()
    .describe('Optional filter to apply to keep only files or directories.'),
  as: aliasSchema.optional().describe('An optional alias for each entry name.'),
})

export type DirectorySource = z.infer<typeof directorySourceSchema>
