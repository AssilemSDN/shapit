import type { RuleExecutor } from './types.js'

import { structureRule } from './structure/index.js'
import { contentRule } from './content/index.js'
import { AppError } from '../errors/app-error.js'
import { ErrorCodes } from '../errors/error-codes.js'

export type RuleRegistry = Map<string, RuleExecutor>

export const createRuleRegistry = (
  pluginRules: Record<string, RuleExecutor> = {},
): RuleRegistry => {
  const registry: RuleRegistry = new Map([
    ['structure', structureRule],
    ['content', contentRule],
  ])
  for (const [type, executor] of Object.entries(pluginRules)) {
    if (registry.has(type)) {
      throw new AppError(`Duplicate rule type "${type}"`, {
        code: ErrorCodes.DUPLICATE_RULE_TYPE,
        details: { ruleType: type },
      })
    }
    registry.set(type, executor)
  }
  return registry
}
