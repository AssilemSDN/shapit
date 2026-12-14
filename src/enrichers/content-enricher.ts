import type { ContentInput, ContentObservedInput } from '../rules/content/types.js'
import type { Enricher } from './types.js'
import { readProjectFile } from '../utils/read-project-file.js'

/**
 * Enriches the content input by reading the file specified in the input path and adding its
 * content to the input object.
 * @param input The content input object containing the path to the file to be read.
 * @param context The context object containing the current working directory.
 * @returns A promise resolving to the enriched content input object.
 */
export const enrichContentInput: Enricher<ContentInput, ContentObservedInput> = async (
  input,
  context,
) => ({
  ...input,
  content: await readProjectFile(context.cwd, input.path),
})
