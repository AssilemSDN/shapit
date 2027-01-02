import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { ErrorCodes } from '../../../src/errors/error-codes.js'
import { loadPluginRules } from '../../../src/plugins/load-plugin.js'
import { loadPluginScenarios } from './load-plugin.scenarios.js'

let cwd: string

const writePlugin = async (file: string, source: string) => {
  const target = path.join(cwd, file)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, source)
}

const writePlugins = (files: Record<string, string>) =>
  Promise.all(Object.entries(files).map(([file, source]) => writePlugin(file, source)))

describe('loadPluginRules()', () => {
  beforeEach(async () => {
    cwd = await mkdtemp(path.join(os.tmpdir(), 'shapit-plugins-'))
  })

  afterEach(() => rm(cwd, { recursive: true, force: true }))

  it('should return an empty registry when no plugins are configured', async () => {
    await expect(loadPluginRules([], cwd)).resolves.toEqual({})
  })

  it('should reject a plugin path escaping the project directory', async () => {
    await expect(loadPluginRules(['../outside.mjs'], cwd)).rejects.toMatchObject({
      code: ErrorCodes.PATH_OUTSIDE_BASE_DIRECTORY,
    })
  })

  it.each(loadPluginScenarios)('$name', async ({ files, plugins, expectedKeys, execution }) => {
    await writePlugins(files)
    const rules = await loadPluginRules(plugins, cwd)

    expect(Object.keys(rules)).toEqual(expectedKeys)

    if (execution) {
      const [type, parameters, expected] = execution
      await expect(rules[type]?.execute(parameters, { cwd })).resolves.toEqual(expected)
    }
  })
})
