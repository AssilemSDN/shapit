type PluginScenario = {
  name: string
  files: Record<string, string>
  plugins: string[]
  expectedKeys: string[]
  execution?: [type: string, parameters: Record<string, unknown>, expected: unknown]
}

const valid = (name: string, rules: string) => `export default { name: '${name}', rules: ${rules} }`

export const loadPluginScenarios = [
  {
    name: 'should load rules with fully qualified types',
    files: {
      'sample.mjs': valid('sample-plugin', `{ 'has-readme': { audit: () => ({ valid: true }) } }`),
    },
    plugins: ['sample.mjs'],
    expectedKeys: ['sample-plugin/has-readme'],
    execution: ['sample-plugin/has-readme', {}, { valid: true }],
  },
  {
    name: 'should pass parameters and context to audit',
    files: {
      'context.mjs': `export default { name: 'context', rules: { inspect: { audit: (p, c) => ({ valid: p.enabled && c.cwd.includes('shapit-plugins-') }) } } }`,
    },
    plugins: ['context.mjs'],
    expectedKeys: ['context/inspect'],
    execution: ['context/inspect', { enabled: true }, { valid: true }],
  },
  {
    name: 'should accept validate returning undefined',
    files: {
      'valid.mjs': valid(
        'valid',
        `{ check: { validate: () => undefined, audit: () => ({ valid: true }) } }`,
      ),
    },
    plugins: ['valid.mjs'],
    expectedKeys: ['valid/check'],
    execution: ['valid/check', {}, { valid: true }],
  },
  {
    name: 'should merge multiple plugins',
    files: {
      'one.mjs': valid('one', `{ first: { audit: () => ({ valid: true }) } }`),
      'two.mjs': valid('two', `{ second: { audit: () => ({ valid: false, message: 'failed' }) } }`),
    },
    plugins: ['one.mjs', 'two.mjs'],
    expectedKeys: ['one/first', 'two/second'],
    execution: ['two/second', {}, { valid: false, message: 'failed' }],
  },
] as PluginScenario[]
