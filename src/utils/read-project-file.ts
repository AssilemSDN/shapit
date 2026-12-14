import { readFile, stat } from 'node:fs/promises'

import { AppError } from '../errors/app-error.js'
import { ErrorCodes } from '../errors/error-codes.js'
import { resolveRealPathInside } from './resolve-project-path.js'
import { isNodeError, isPermissionError } from '../errors/node-error.js'

/**
 * Reads the content of a file located at the specified path relative to the current working directory.
 * If the file does not exist or is not a regular file, it returns undefined.
 * If there is a permission error while accessing the file, it throws an AppError with a specific error code.
 * @param cwd The current working directory.
 * @param filePath The path to the file to be read.
 * @returns A promise resolving to the file content or undefined.
 */
export const readProjectFile = async (
  cwd: string,
  filePath: string,
): Promise<string | undefined> => {
  try {
    const absolutePath = await resolveRealPathInside(cwd, filePath)

    // Check if the resolved path is a file
    const fileStats = await stat(absolutePath)
    if (!fileStats.isFile()) {
      return undefined
    }

    return await readFile(absolutePath, 'utf8')
  } catch (error) {
    if (
      isNodeError(error) &&
      (error.code === 'ENOENT' || error.code === 'ENOTDIR' || error.code === 'EISDIR')
    ) {
      return undefined
    }
    if (isNodeError(error) && error.code === 'ELOOP') {
      throw new AppError(`Symbolic link cycle: "${filePath}"`, {
        code: ErrorCodes.RULE_EXECUTION_ERROR,
        details: { path: filePath },
        cause: error,
      })
    }
    if (isPermissionError(error)) {
      throw new AppError(`Permission denied: "${filePath}"`, {
        code: ErrorCodes.PERMISSION_DENIED,
        details: { path: filePath },
        cause: error,
      })
    }
    throw error
  }
}
