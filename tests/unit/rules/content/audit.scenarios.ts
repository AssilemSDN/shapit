import type { ContentObservedInput } from '../../../../src/rules/content/types.js'

interface AuditContentScenario {
  name: string
  input: ContentObservedInput
  expected: {
    valid: boolean
    message: string
  }
}

export const auditContentScenarios = [
  {
    name: 'passes when required content exists',
    input: {
      path: 'README.md',
      contains: 'Hello',
      content: 'Hello world',
    },
    expected: {
      valid: true,
      message: 'Expected content found: "Hello" in "README.md"',
    },
  },
  {
    name: 'fails when required content is missing',
    input: {
      path: 'README.md',
      contains: 'Missing',
      content: 'Hello world',
    },
    expected: {
      valid: false,
      message: 'Expected content not found: "Missing" in "README.md"',
    },
  },
  {
    name: 'passes when forbidden content is absent',
    input: {
      path: 'README.md',
      not_contains: 'TODO',
      content: 'Hello world',
    },
    expected: {
      valid: true,
      message: 'Forbidden content not found: "TODO" in "README.md"',
    },
  },
  {
    name: 'fails when forbidden content exists',
    input: {
      path: 'README.md',
      not_contains: 'TODO',
      content: 'Hello TODO',
    },
    expected: {
      valid: false,
      message: 'Forbidden content found: "TODO" in "README.md"',
    },
  },
  {
    name: 'passes when both conditions are satisfied',
    input: {
      path: 'README.md',
      contains: 'Hello',
      not_contains: 'TODO',
      content: 'Hello world',
    },
    expected: {
      valid: true,
      message:
        'Expected content found: "Hello"; Forbidden content not found: "TODO" in "README.md"',
    },
  },
  {
    name: 'fails when both conditions are violated',
    input: {
      path: 'README.md',
      contains: 'Missing',
      not_contains: 'TODO',
      content: 'Hello TODO',
    },
    expected: {
      valid: false,
      message:
        'Expected content not found: "Missing"; Forbidden content found: "TODO" in "README.md"',
    },
  },
  {
    name: 'uses case-sensitive matching',
    input: {
      path: 'README.md',
      contains: 'hello',
      content: 'Hello world',
    },
    expected: {
      valid: false,
      message: 'Expected content not found: "hello" in "README.md"',
    },
  },
  {
    name: 'uses substring matching',
    input: {
      path: 'README.md',
      contains: 'version',
      content: 'my_version_backup',
    },
    expected: {
      valid: true,
      message: 'Expected content found: "version" in "README.md"',
    },
  },
  {
    name: 'fails when file content is undefined',
    input: {
      path: 'README.md',
      contains: 'Hello',
      content: undefined,
    },
    expected: {
      valid: false,
      message: 'File "README.md" not found or not a regular file',
    },
  },
] satisfies AuditContentScenario[]
