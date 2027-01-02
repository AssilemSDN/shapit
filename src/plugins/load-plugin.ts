import { pathToFileURL } from 'node:url'

import { z } from 'zod'

import { AppError } from '../errors/app-error.js'
import { ErrorCodes } from '../errors/error-codes.js'
import type { RuleExecutor } from '../rules/types.js'
import { resolveRealPathInside } from '../utils/resolve-project-path.js'

import type { ShapitPlugin } from './types.js'
import type { PluginRule } from './types.js'

const nameSchema = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'Use lowercase letters, digits and "-"')

const functionSchema = <T>() =>
  z.custom<T>((value) => typeof value === 'function', 'Expected a function')

/**
 * Plugin schema used to validate the structure of imported plugins
 */
const pluginSchema = z
  .object({
    name: nameSchema,
    rules: z
      .record(
        nameSchema,
        z
          .object({
            validate: functionSchema<NonNullable<PluginRule['validate']>>().optional(),
            audit: functionSchema<PluginRule['audit']>(),
          })
          .strict(),
      )
      .refine((rules) => Object.keys(rules).length > 0, 'Plugin must define at least one rule'),
  })
  .strict()

const validationSchema = z.string().optional()
const resultSchema = z.object({ valid: z.boolean(), message: z.string().optional() })

/**
 * Defines a rule executor that wraps the plugin rule's validate and audit functions.
 * @param type - The type of the rule, in the format "<plugin name>/<rule name>"
 * @param rule - The plugin rule to be executed
 * @returns A RuleExecutor that validates the parameters and executes the audit function of the plugin rule.
 * @throws {AppError} If the validate function returns an invalid result or if the audit function returns an invalid result.  
 */
const createPluginExecutor = (type: string, rule: PluginRule): RuleExecutor => ({
  async execute(parameters = {}, { cwd }) {
    const invalid = validationSchema.safeParse(await rule.validate?.(parameters))
    if (!invalid.success) {
      throw new AppError(`"validate" of rule "${type}" must return a string or nothing`, {
        code: ErrorCodes.RULE_EXECUTION_ERROR,
        details: invalid.error.issues,
      })
    }
    if (invalid.data !== undefined) {
      throw new AppError('Invalid rule parameters', {
        code: ErrorCodes.INVALID_RULE_CONFIG,
        details: [{ path: [], message: invalid.data }],
      })
    }
    const result = resultSchema.safeParse(await rule.audit(parameters, { cwd }))
    if (!result.success) {
      throw new AppError(`Rule "${type}" must return { valid: boolean, message?: string }`, {
        code: ErrorCodes.RULE_EXECUTION_ERROR,
        details: result.error.issues,
      })
    }
    return result.data
  },
})

/**
 * Imports a plugin from the specified path and validates its structure.
 * @param pluginPath - The path to the plugin file, relative to the project directory
 * @param cwd - The current working directory where the plugin file is located
 * @returns A promise resolving to the imported plugin
 */
const importPlugin = async (pluginPath: string, cwd: string): Promise<ShapitPlugin> => {
  const fail = (reason: string, options: { details?: unknown; cause?: unknown } = {}) =>
    new AppError(`Unable to load plugin "${pluginPath}": ${reason}`, {
      code: ErrorCodes.PLUGIN_LOAD_ERROR,
      ...options,
    })

  if (!/\.[cm]?js$/.test(pluginPath)) {
    throw fail('only .js, .mjs and .cjs files are supported')
  }

  let module: { default?: unknown }
  try {
    const absolutePath = await resolveRealPathInside(cwd, pluginPath)
    module = await import(pathToFileURL(absolutePath).href)
  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }
    throw fail('import failed', { cause: error })
  }
  const plugin = pluginSchema.safeParse(module.default)
  if (!plugin.success) {
    throw fail('invalid default export', { details: plugin.error.issues })
  }
  return plugin.data
}

/**
 * Imports local plugins and turns their rules into rule executors.
 *
 * Importing a plugin executes its code: callers must have been authorized to do so.
 *
 * @param paths - Plugin paths, relative to the project directory.
 * @param cwd - The project directory.
 * @returns The executors, keyed by rule type (`<plugin name>/<rule name>`).
 * @throws {AppError} If a plugin cannot be loaded, is malformed or reuses a plugin name.
 */
export const loadPluginRules = async (
  paths: string[],
  cwd: string,
): Promise<Record<string, RuleExecutor>> => {
  const executors: Record<string, RuleExecutor> = {}
  const names = new Set<string>()

  for (const path of paths) {
    const { name, rules } = await importPlugin(path, cwd)
    if (names.has(name)) {
      throw new AppError(`Duplicate plugin name: "${name}"`, {
        code: ErrorCodes.PLUGIN_LOAD_ERROR,
        details: { path },
      })
    }
    names.add(name)

    for (const [ruleName, rule] of Object.entries(rules)) {
      const type = `${name}/${ruleName}`
      executors[type] = createPluginExecutor(type, rule)
    }
  }

  return executors
}
