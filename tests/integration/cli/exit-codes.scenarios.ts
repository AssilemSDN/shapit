const simpleConfig = `
version: 1
rules:
  - id: readme
    type: structure
    parameters:
      path: README.md
      kind: file
`

const pluginConfig = `
version: 1
plugins:
  - ./plugins/test-plugin.js
rules:
  - id: plugin-test
    type: test-plugin/check
    parameters: {}
`

const validPlugin = `
export default {
  name: 'test-plugin',
  rules: {
    check: {
      audit: async () => ({
        valid: true,
        message: 'Plugin check passed',
      }),
    },
  },
}
`

const failingPlugin = `
export default {
  name: 'test-plugin',
  rules: {
    check: {
      audit: async () => ({
        valid: false,
        message: 'Plugin check failed',
      }),
    },
  },
}
`
const invalidPlugin = `
export default {
  name: 'test-plugin',
  rules: {},
}
`

export const simpleConfigScenarios = [
  {
    name: 'successful audit',
    config: simpleConfig,
    file: true,
    exitCode: 0,
    args: ['audit'],
  },
  {
    name: 'failed audit',
    config: simpleConfig,
    file: false,
    exitCode: 1,
    args: ['audit'],
  },
  {
    name: 'invalid configuration',
    config: 'rules: [',
    file: false,
    exitCode: 2,
    args: ['audit'],
  },
  {
    name: 'unknown command',
    config: simpleConfig,
    file: true,
    exitCode: 2,
    args: ['unknown-command'],
  },
  {
    name: 'unknown option on a subcommand',
    config: simpleConfig,
    file: true,
    exitCode: 2,
    args: ['audit', '--unknown-option'],
  },
]

export const pluginScenarios = [
  {
    name: 'plugin configured without opt-in',
    config: pluginConfig,
    plugin: validPlugin,
    file: true,
    exitCode: 2,
    args: ['audit'],
  },
  {
    name: 'successful audit with an allowed plugin',
    config: pluginConfig,
    plugin: validPlugin,
    file: true,
    exitCode: 0,
    args: ['audit', '--allow-plugins'],
  },
  {
    name: 'failed audit with an allowed plugin',
    config: pluginConfig,
    plugin: failingPlugin,
    file: true,
    exitCode: 1,
    args: ['audit', '--allow-plugins'],
  },
  {
    name: 'invalid plugin',
    config: pluginConfig,
    plugin: invalidPlugin,
    file: true,
    exitCode: 2,
    args: ['audit', '--allow-plugins'],
  },
  {
    name: 'missing plugin',
    config: pluginConfig,
    plugin: undefined,
    file: true,
    exitCode: 2,
    args: ['audit', '--allow-plugins'],
  },
]
