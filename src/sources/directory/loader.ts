import { readdir } from 'node:fs/promises'
import { resolvePathInside, resolveRealPathInside } from '../../utils/resolve-project-path.js'
import type { SourceLoader } from '../types.js'
import type { DirectorySource } from './schema.js'
import { AppError } from '../../errors/app-error.js'
import { ErrorCodes } from '../../errors/error-codes.js'
import { hasErrorCode } from '../../errors/node-error.js'

interface Entry {
  name: string
  kind: 'file' | 'directory'
}

/**
 * Loads and extracts values from a directory, returning the names of files and subdirectories.
 * No recursive traversal is performed. Symbolic links are ignored.
 */
export const directorySourceLoader: SourceLoader<DirectorySource> = {
  key: (config, baseDir) => `directory:${resolvePathInside(baseDir, config.path)}`,

  async read(config, baseDir) {
    const details = { path: config.path }
    try {
      const directoryPath = await resolveRealPathInside(baseDir, config.path)
      const entries = await readdir(directoryPath, { withFileTypes: true })
      // The filter by kind is applied in select() so the cached data can be shared
      return entries
        .flatMap((entry): Entry[] => {
          if (entry.isFile()) return [{ name: entry.name, kind: 'file' }]
          if (entry.isDirectory()) return [{ name: entry.name, kind: 'directory' }]
          return []
        })
        .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    } catch (error) {
      if (error instanceof AppError && error.code === ErrorCodes.PATH_OUTSIDE_BASE_DIRECTORY) {
        throw error
      }
      if (hasErrorCode(error, 'ENOENT')) {
        throw new AppError(`Source directory not found: "${config.path}"`, {
          code: ErrorCodes.SOURCE_RESOLUTION_ERROR,
          details,
          cause: error,
        })
      }
      if (hasErrorCode(error, 'ENOTDIR')) {
        throw new AppError(`Source path is not a directory: "${config.path}"`, {
          code: ErrorCodes.SOURCE_RESOLUTION_ERROR,
          details,
          cause: error,
        })
      }
      throw new AppError(`Cannot read source directory "${config.path}"`, {
        code: ErrorCodes.SOURCE_RESOLUTION_ERROR,
        details,
        cause: error,
      })
    }
  },

  select: (data, config) =>
    (data as Entry[])
      .filter((entry) => config.kind === undefined || entry.kind === config.kind)
      .map((entry) => entry.name),
}
