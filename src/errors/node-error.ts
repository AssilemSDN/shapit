/** */
export const isNodeError = (error: unknown): error is NodeJS.ErrnoException => {
  return error instanceof Error && 'code' in error
}

/** */
export const hasErrorCode = (error: unknown, ...codes: string[]): boolean => {
  return isNodeError(error) && error.code !== undefined && codes.includes(error.code)
}

/** */
export const isMissingPathError = (error: unknown): boolean => {
  return hasErrorCode(error, 'ENOENT', 'ENOTDIR')
}

/** */
export const isPermissionError = (error: unknown): boolean => {
  return hasErrorCode(error, 'EACCES', 'EPERM')
}
