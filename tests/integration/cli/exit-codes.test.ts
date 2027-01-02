import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { simpleConfigScenarios, pluginScenarios } from './exit-codes.scenarios.js'

const cli = fileURLToPath(new URL('../../../bin/shapit.js', import.meta.url))

describe('CLI exit codes', () => {
  it.each(simpleConfigScenarios)('$name', async ({ config, file, exitCode, args }) => {
    const cwd = mkdtempSync(join(tmpdir(), 'shapit-cli-'))
    try {
      await writeFile(join(cwd, 'shapit.yml'), config)
      if (file) {
        await writeFile(join(cwd, 'README.md'), '# README')
      }
      const result = spawnSync(process.execPath, [cli, ...args], {
        cwd,
        encoding: 'utf-8',
      })
      expect(result.status).toBe(exitCode)
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })

  it.each(pluginScenarios)('plugins: $name', async ({ config, plugin, file, exitCode, args }) => {
    const cwd = mkdtempSync(join(tmpdir(), 'shapit-cli-'))
    try {
      await writeFile(join(cwd, 'shapit.yml'), config)
      if (file) {
        await writeFile(join(cwd, 'README.md'), '# README')
      }
      if (plugin) {
        const pluginsDir = join(cwd, 'plugins')
        await mkdir(pluginsDir, { recursive: true })
        await writeFile(join(pluginsDir, 'test-plugin.js'), plugin)
      }
      const result = spawnSync(process.execPath, [cli, ...args], {
        cwd,
        encoding: 'utf-8',
      })
      expect(result.status).toBe(exitCode)
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })
})
