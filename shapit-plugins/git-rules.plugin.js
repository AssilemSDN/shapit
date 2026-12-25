import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const exec = promisify(execFile)

/**
 * Executes a git command in the specified working directory
 * @param {string} cwd - The current working directory where the git command will be executed
 * @param {string[]} args - The arguments to pass to the git command
 * @returns {Promise<string>} - A promise that resolves with the trimmed stdout of the git command
 * @throws {Error} - Throws an error if the git command fails
 */
async function git(cwd, args) {
  try {
    const { stdout } = await exec('git', args, {
      cwd,
      encoding: 'utf8',
      timeout: 5000,
      maxBuffer: 1024 * 1024,
    })
    return stdout.trim()
  } catch (error) {
    throw new Error(`Git command failed: ${args.join(' ')}`, {
      cause: error,
    })
  }
}

// Export the plugin with its name and rules
export default {
  name: 'git',
  // Local custom rules to check conformity of git repositories
  rules: {
    // Rule to check if the repository has a tag matching the specified pattern
    'has-tag': {
      validate({ pattern }) {
        if (typeof pattern !== 'string' || !pattern) {
          return '"pattern" must be a non-empty string'
        }
        try {
          new RegExp(pattern)
        } catch {
          return '"pattern" must be a valid regular expression'
        }
      },
      /**
       * Audits the git repository for tags matching the specified pattern
       * @param {*} pattern - The pattern to match against git tags
       * @param {*} cwd - The current working directory where the git command will be executed
       * @returns
       */
      async audit({ pattern }, { cwd }) {
        const tags = await git(cwd, ['tag', '--list'])
        const regex = new RegExp(pattern)
        const matchingTags = tags ? tags.split('\n').filter((tag) => regex.test(tag)) : []
        return {
          valid: matchingTags.length > 0,
          message:
            matchingTags.length > 0
              ? `Matching tags found: ${matchingTags.join(', ')}`
              : `No tag matching "${pattern}" found`,
        }
      },
    },
  },
}
