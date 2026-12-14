import { describe, expect, it } from 'vitest'

import { contentInputSchema } from '../../../../src/rules/content/schema.js'

describe('contentInputSchema', () => {
  it('accepts contains', () => {
    expect(
      contentInputSchema.safeParse({
        path: 'README.md',
        contains: 'Hello',
      }).success,
    ).toBe(true)
  })

  it('accepts not_contains', () => {
    expect(
      contentInputSchema.safeParse({
        path: 'README.md',
        not_contains: 'TODO',
      }).success,
    ).toBe(true)
  })

  it('accepts both conditions', () => {
    expect(
      contentInputSchema.safeParse({
        path: 'README.md',
        contains: 'Hello',
        not_contains: 'TODO',
      }).success,
    ).toBe(true)
  })

  it('rejects when no condition is provided', () => {
    expect(
      contentInputSchema.safeParse({
        path: 'README.md',
      }).success,
    ).toBe(false)
  })

  it('rejects empty contains', () => {
    expect(
      contentInputSchema.safeParse({
        path: 'README.md',
        contains: '',
      }).success,
    ).toBe(false)
  })

  it('rejects empty not_contains', () => {
    expect(
      contentInputSchema.safeParse({
        path: 'README.md',
        not_contains: '',
      }).success,
    ).toBe(false)
  })

  it('accepts whitespace-only content', () => {
    expect(
      contentInputSchema.safeParse({
        path: 'README.md',
        contains: ' ',
      }).success,
    ).toBe(true)
  })

  it('converts numeric values to strings', () => {
    const result = contentInputSchema.safeParse({
      path: 'package.json',
      contains: 123,
    })

    expect(result.success).toBe(true)

    if (result.success) {
      expect(result.data.contains).toBe('123')
    }
  })

  it('converts boolean values to strings', () => {
    const result = contentInputSchema.safeParse({
      path: 'config.txt',
      contains: true,
    })

    expect(result.success).toBe(true)

    if (result.success) {
      expect(result.data.contains).toBe('true')
    }
  })

  it('rejects unknown properties', () => {
    expect(
      contentInputSchema.safeParse({
        path: 'README.md',
        contains: 'Hello',
        unknown: true,
      }).success,
    ).toBe(false)
  })

  it('rejects an empty path', () => {
    expect(
      contentInputSchema.safeParse({
        path: '',
        contains: 'Hello',
      }).success,
    ).toBe(false)
  })
})
