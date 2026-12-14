import { describe, expect, it } from 'vitest'

import { auditContent } from '../../../../src/rules/content/audit.js'
import { auditContentScenarios } from './audit.scenarios.js'

describe('auditContent', () => {
  it.each(auditContentScenarios)('$name', ({ input, expected }) => {
    const result = auditContent(input)

    expect(result).toEqual({
      valid: expected.valid,
      message: expected.message,
    })
  })
})
