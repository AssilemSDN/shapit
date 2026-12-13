import { enrichContentInput } from '../../enrichers/content-enricher.js'
import { createRuleExecutor } from '../types.js'

import { auditContent } from './audit.js'
import { contentInputSchema } from './schema.js'

/**
 * Executor for the content rule.
 */
export const contentRule = createRuleExecutor({
  schema: contentInputSchema,
  enricher: enrichContentInput,
  audit: auditContent,
})
