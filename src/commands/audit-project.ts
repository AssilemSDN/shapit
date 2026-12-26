import { resolve } from 'node:path'

import { loadConfig } from '../config/load-config.js'
import { audit } from '../core/audit.js'
import { ExitCodes } from '../utils/exit-codes.js'
import { logger } from '../utils/logger.js'
import { safeRun } from '../utils/safe-run.js'
import { createRuleRegistry } from '../rules/registry.js'
import { loadPluginRules } from '../plugins/load-plugin.js'
import { AppError, ErrorCodes } from '../index.js'

export interface AuditProjectOptions {
  projectDir: string
  configFile: string
  allowPlugins: boolean
}

/**
 * Audits a project based on the provided configuration file and project directory.
 *
 * @param options - The options for auditing the project, including the project directory and configuration file path.
 * @returns A promise that resolves to an object containing the audit results, including success status, exit code, warnings, and detailed audit data.
 */
export const auditProject = safeRun(
  async ({ projectDir, configFile, allowPlugins }: AuditProjectOptions) => {
    const cwd = resolve(projectDir)
    const configPath = resolve(cwd, configFile)

    logger.debug('Project directory:', cwd)
    logger.debug('Configuration file:', configPath)

    const { config, warnings } = await loadConfig(configPath)

    if (config.plugins.length > 0 && !allowPlugins) {
      throw new AppError(
        `The configuration uses plugins, which executes code. To execute the audit with plugins, review them and use the "--allow-plugins" option.`,
        { code: ErrorCodes.PLUGIN_NOT_ALLOWED },
      )
    }

    const pluginRules = await loadPluginRules(config.plugins, cwd)

    // Create a rule registry from the loaded plugin rules and the built-in rules
    const registry = createRuleRegistry(pluginRules)

    const results = await audit(config, { cwd }, registry)
    const failed = results.filter((result) => !result.valid)
    const success = failed.length === 0

    return {
      success,
      exitCode: success ? ExitCodes.SUCCESS.code : ExitCodes.AUDIT_FAILED.code,
      warnings,
      data: {
        total: results.length,
        passed: results.length - failed.length,
        failed: failed.length,
        results,
      },
    }
  },
)
