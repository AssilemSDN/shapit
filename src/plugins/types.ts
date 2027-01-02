import type { RuleResult } from '../core/types.js'

/**
 * The context Shapit provides to a plugin rule
 */
export interface PluginRuleContext {
  /** The project directory. */
  cwd: string
}

/**
 * A rule written by a plugin author
 */
export interface PluginRule {
  /** Returns an error message if the parameters are invalid */
  validate?: (parameters: unknown) => string | undefined | Promise<string | undefined>

  /** Executes the rule */
  audit: (parameters: unknown, context: PluginRuleContext) => RuleResult | Promise<RuleResult>
}

/**
 * A local Shapit plugin
 */
export interface ShapitPlugin {
  name: string
  rules: Record<string, PluginRule>
}
