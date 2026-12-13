import { readFile, stat } from 'node:fs/promises'

import { AppError } from '../errors/app-error.js'
import { ErrorCodes } from '../errors/error-codes.js'
import { resolveRealPathInside } from './resolve-project-path.js'
import { isNodeError, isPermissionError } from '../errors/node-error.js'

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
