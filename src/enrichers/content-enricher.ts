import type { ContentInput, ContentObservedInput } from '../rules/content/types.js'
import type { Enricher } from './types.js'
import { readProjectFile } from '../utils/read-project-file.js'

export const enrichContentInput: Enricher<ContentInput, ContentObservedInput> = async (
  input,
  context,
) => ({
  ...input,
  content: await readProjectFile(context.cwd, input.path),
})
