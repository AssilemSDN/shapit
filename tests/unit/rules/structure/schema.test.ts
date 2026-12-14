import { describe, expect, it } from 'vitest'

import { structureInputSchema } from '../../../../src/rules/structure/schema.js'

describe('structureInputSchema', () => {
  it('should accept a valid input', () => {
    const result = structureInputSchema.safeParse({
      path: 'README.md',
      kind: 'file',
      must: 'exist',
    })

    expect(result.success).toBe(true)

    if (result.success) {
      expect(result.data).toEqual({
        path: 'README.md',
        kind: 'file',
        must: 'exist',
      })
    }
  })

  it('should apply default values', () => {
    const result = structureInputSchema.safeParse({
      path: 'README.md',
    })

    expect(result.success).toBe(true)

    if (result.success) {
      expect(result.data).toEqual({
        path: 'README.md',
        kind: 'any',
        must: 'exist',
      })
    }
  })

  it.each(['file', 'directory', 'symlink', 'any'])('should accept kind "%s"', (kind) => {
    expect(
      structureInputSchema.safeParse({
        path: 'README.md',
        kind,
      }).success,
    ).toBe(true)
  })

  it.each(['exist', 'not_exist'])('should accept must "%s"', (must) => {
    expect(
      structureInputSchema.safeParse({
        path: 'README.md',
        must,
      }).success,
    ).toBe(true)
  })

  it('should reject an empty path', () => {
    expect(
      structureInputSchema.safeParse({
        path: '',
      }).success,
    ).toBe(false)
  })

  it('should reject a missing path', () => {
    expect(
      structureInputSchema.safeParse({
        kind: 'file',
      }).success,
    ).toBe(false)
  })

  it('should reject an invalid kind', () => {
    expect(
      structureInputSchema.safeParse({
        path: 'README.md',
        kind: 'invalid',
      }).success,
    ).toBe(false)
  })

  it('should reject an invalid must value', () => {
    expect(
      structureInputSchema.safeParse({
        path: 'README.md',
        must: 'invalid',
      }).success,
    ).toBe(false)
  })

  it('should reject unknown properties', () => {
    expect(
      structureInputSchema.safeParse({
        path: 'README.md',
        unknown: true,
      }).success,
    ).toBe(false)
  })
})
