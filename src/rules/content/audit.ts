import type { RuleResult } from '../../core/types.js'
import type { ContentObservedInput } from './types.js'

/**
 * Audits a content rule against the observed file content.
 *
 * The audit checks for the presence of required text and the absence of forbidden text in the file content.
 *
 * @param input - The content rule enriched with file system observations.
 * @returns A RuleResult indicating whether the rule is satisfied.
 */
export const auditContent = ({
  path,
  contains,
  not_contains,
  content,
}: ContentObservedInput): RuleResult => {
  if (content === undefined) {
    return {
      valid: false,
      message: `File "${path}" not found or not a regular file`,
    }
  }

  const normalize = (value: string): string => value.replace(/\r\n?/g, '\n')
  const text = normalize(content)
  const successes: string[] = []
  const violations: string[] = []

  if (contains !== undefined) {
    if (text.includes(normalize(contains))) {
      successes.push(`Expected content found: ${JSON.stringify(contains)}`)
    } else {
      violations.push(`Expected content not found: ${JSON.stringify(contains)}`)
    }
  }

  if (not_contains !== undefined) {
    if (!text.includes(normalize(not_contains))) {
      successes.push(`Forbidden content not found: ${JSON.stringify(not_contains)}`)
    } else {
      violations.push(`Forbidden content found: ${JSON.stringify(not_contains)}`)
    }
  }

  const messages = [...successes, ...violations]

  return {
    valid: violations.length === 0,
    message: `${messages.join('; ')} in "${path}"`,
  }
}
