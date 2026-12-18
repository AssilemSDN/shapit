import path from 'node:path'
import { readdir, realpath } from 'node:fs/promises'

import { beforeEach, describe, expect, it, vi } from 'vitest'

import { readScenarios, selectData, selectScenarios } from './loader.scenarios.js'
import { directorySourceLoader } from '../../../../src/sources/directory/loader.js'
import { ErrorCodes } from '../../../../src/errors/error-codes.js'

vi.mock('node:fs/promises', () => ({
  readdir: vi.fn(),
  realpath: vi.fn(),
}))

const source = {
  type: 'directory' as const,
  path: 'rules',
}

const baseDir = path.resolve('project')

const dirent = (name: string, kind: string) => ({
  name,
  isFile: () => kind === 'file',
  isDirectory: () => kind === 'directory',
  isSymbolicLink: () => kind === 'symlink',
})

describe('Directory source loader - key()', () => {
  it('should resolve the key from the base directory', () => {
    expect(directorySourceLoader.key(source, baseDir)).toBe(
      `directory:${path.join(baseDir, 'rules')}`,
    )
  })

  it('should reject a path escaping the project', () => {
    expect(() => directorySourceLoader.key({ ...source, path: '../outside' }, baseDir)).toThrow(
      expect.objectContaining({ code: ErrorCodes.PATH_OUTSIDE_BASE_DIRECTORY }),
    )
  })
})

describe('Directory source loader - read()', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(realpath).mockImplementation(async (path) => String(path))
  })

  it.each(readScenarios)('$name', async ({ entries, expected }) => {
    vi.mocked(readdir).mockResolvedValue(
      entries.map(({ name, kind }) => dirent(name, kind)) as never,
    )
    const result = await directorySourceLoader.read(source, baseDir)
    expect(result).toEqual(expected)
  })

  it('should not traverse subdirectories', async () => {
    vi.mocked(readdir).mockResolvedValue([dirent('content', 'directory')] as never)
    await directorySourceLoader.read(source, baseDir)
    expect(readdir).toHaveBeenCalledTimes(1)
    expect(readdir).toHaveBeenCalledWith(path.join(baseDir, 'rules'), { withFileTypes: true })
  })

  it('should wrap a missing source directory', async () => {
    const error = Object.assign(new Error('ENOENT'), { code: 'ENOENT' })
    vi.mocked(realpath).mockRejectedValue(error)
    await expect(directorySourceLoader.read(source, baseDir)).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCodes.SOURCE_RESOLUTION_ERROR,
      cause: error,
    })
  })

  it('should wrap a path that is not a directory', async () => {
    const error = Object.assign(new Error('ENOTDIR'), { code: 'ENOTDIR' })
    vi.mocked(readdir).mockRejectedValue(error)
    await expect(directorySourceLoader.read(source, baseDir)).rejects.toMatchObject({
      code: ErrorCodes.SOURCE_RESOLUTION_ERROR,
      cause: error,
    })
  })

  it('should wrap permission errors', async () => {
    const error = Object.assign(new Error('EACCES'), { code: 'EACCES' })
    vi.mocked(readdir).mockRejectedValue(error)
    await expect(directorySourceLoader.read(source, baseDir)).rejects.toMatchObject({
      code: ErrorCodes.SOURCE_RESOLUTION_ERROR,
      cause: error,
    })
  })

  it('should reject a path escaping the project', async () => {
    await expect(
      directorySourceLoader.read({ ...source, path: '../outside' }, baseDir),
    ).rejects.toMatchObject({
      code: ErrorCodes.PATH_OUTSIDE_BASE_DIRECTORY,
    })
    expect(readdir).not.toHaveBeenCalled()
  })

  it('should reject a symbolic link escaping the project', async () => {
    vi.mocked(realpath).mockImplementation(async (target) => {
      const resolvedPath = String(target)
      if (resolvedPath.endsWith('rules')) {
        return path.resolve(baseDir, '..', 'outside', 'rules')
      }
      return resolvedPath
    })
    await expect(directorySourceLoader.read(source, baseDir)).rejects.toMatchObject({
      code: ErrorCodes.PATH_OUTSIDE_BASE_DIRECTORY,
    })
    expect(readdir).not.toHaveBeenCalled()
  })

  it('should read a symbolic link inside the project', async () => {
    vi.mocked(realpath).mockImplementation(async (target) => {
      const resolvedPath = String(target)
      if (resolvedPath.endsWith('rules')) {
        return path.join(baseDir, 'internal')
      }
      return resolvedPath
    })
    vi.mocked(readdir).mockResolvedValue([dirent('content', 'directory')] as never)
    await expect(directorySourceLoader.read(source, baseDir)).resolves.toEqual([
      { name: 'content', kind: 'directory' },
    ])
    expect(readdir).toHaveBeenCalledWith(path.join(baseDir, 'internal'), { withFileTypes: true })
  })
})

describe('Directory source loader - select()', () => {
  it.each(selectScenarios)('$name', ({ kind, expected }) => {
    expect(directorySourceLoader.select(selectData, { ...source, kind })).toEqual(expected)
  })
})
